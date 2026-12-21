import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/* =========================================================
   SPEECH RECOGNITION TYPES
========================================================= */

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;

  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;

  onresult:
    | ((event: SpeechRecognitionEventLike) => void)
    | null;

  onerror:
    | ((event: SpeechRecognitionErrorLike) => void)
    | null;

  onend: (() => void) | null;
  onstart: (() => void) | null;

  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

/* =========================================================
   HOOK RETURN TYPE
========================================================= */

interface UseVoiceInputReturn {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  error: string | null;

  startListening: () => void;
  stopListening: () => void;
  clearTranscript: () => void;
}

/* =========================================================
   ERROR MESSAGES
========================================================= */

const VOICE_ERROR_MESSAGES: Record<string, string> = {
  "not-allowed":
    "Microphone permission was denied. Allow microphone access in your browser settings.",

  "service-not-allowed":
    "Voice recognition service is unavailable.",

  "no-speech":
    "No speech detected. Please try again.",

  "audio-capture":
    "No microphone was detected. Check your microphone connection.",

  network:
    "Voice recognition network error. Check your internet connection.",

  aborted:
    "Voice recognition was stopped.",

  "language-not-supported":
    "Indian English recognition is not supported by this browser.",
};

/* =========================================================
   HOOK
========================================================= */

export const useVoiceInput = (
  onTranscript: (text: string) => void
): UseVoiceInputReturn => {
  const [isListening, setIsListening] =
    useState(false);

  const [transcript, setTranscript] =
    useState("");

  const [error, setError] =
    useState<string | null>(null);

  const recognitionRef =
    useRef<SpeechRecognitionLike | null>(null);

  const onTranscriptRef =
    useRef(onTranscript);

  const mountedRef = useRef(true);

  const submittedRef = useRef(false);

  /* =======================================================
     KEEP CALLBACK UPDATED
  ======================================================= */

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  /* =======================================================
     CHECK BROWSER SUPPORT
  ======================================================= */

  const recognitionWindow =
    typeof window !== "undefined"
      ? (window as SpeechRecognitionWindow)
      : null;

  const SpeechRecognitionConstructor =
    recognitionWindow?.SpeechRecognition ??
    recognitionWindow?.webkitSpeechRecognition;

  const isSupported =
    Boolean(SpeechRecognitionConstructor);

  /* =======================================================
     STOP LISTENING
  ======================================================= */

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      setIsListening(false);
      return;
    }

    try {
      recognition.stop();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
    }
  }, []);

  /* =======================================================
     START LISTENING
  ======================================================= */

  const startListening = useCallback(() => {
    if (!SpeechRecognitionConstructor) {
      setError(
        "Voice recognition is not supported in this browser. Try Chrome or Edge."
      );

      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Recognition may already have stopped.
      }

      recognitionRef.current = null;
    }

    setTranscript("");
    setError(null);
    setIsListening(false);

    submittedRef.current = false;

    try {
      const recognition =
        new SpeechRecognitionConstructor();

      recognition.lang = "en-IN";

      recognition.continuous = false;

      recognition.interimResults = true;

      recognition.onstart = () => {
        if (!mountedRef.current) return;

        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        if (!mountedRef.current) return;

        let finalTranscript = "";
        let interimTranscript = "";

        for (
          let index = event.resultIndex;
          index < event.results.length;
          index++
        ) {
          const result = event.results[index];

          const recognizedText =
            result[0].transcript;

          if (result.isFinal) {
            finalTranscript += recognizedText;
          } else {
            interimTranscript += recognizedText;
          }
        }

        const currentTranscript =
          finalTranscript || interimTranscript;

        setTranscript(currentTranscript.trim());

        /*
         * Submit only once when final recognition
         * is available.
         */

        if (
          finalTranscript.trim() &&
          !submittedRef.current
        ) {
          submittedRef.current = true;

          onTranscriptRef.current(
            finalTranscript.trim()
          );
        }
      };

      recognition.onerror = (event) => {
        if (!mountedRef.current) return;

        /*
         * Ignore normal user-initiated aborts.
         */

        if (event.error === "aborted") {
          setIsListening(false);
          return;
        }

        setError(
          VOICE_ERROR_MESSAGES[event.error] ??
            "Voice recognition failed. Please try again."
        );

        setIsListening(false);
      };

      recognition.onend = () => {
        if (!mountedRef.current) return;

        setIsListening(false);

        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
      };

      recognitionRef.current = recognition;

      recognition.start();
    } catch (err) {
      console.error(
        "AERIX voice input error:",
        err
      );

      recognitionRef.current = null;

      setIsListening(false);

      setError(
        "Unable to start microphone recognition. Please check your microphone permissions."
      );
    }
  }, [SpeechRecognitionConstructor]);

  /* =======================================================
     CLEAR TRANSCRIPT
  ======================================================= */

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setError(null);

    submittedRef.current = false;
  }, []);

  /* =======================================================
     CLEANUP
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      const recognition = recognitionRef.current;

      if (recognition) {
        try {
          recognition.abort();
        } catch {
          // Ignore cleanup errors.
        }
      }

      recognitionRef.current = null;
    };
  }, []);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
    isListening,
    isSupported,

    transcript,
    error,

    startListening,
    stopListening,

    clearTranscript,
  };
};

export default useVoiceInput;