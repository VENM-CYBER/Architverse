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
  maxAlternatives: number;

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

interface SpeechRecognitionWindow {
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
    "Microphone permission was denied. Allow microphone access in browser settings.",

  "service-not-allowed":
    "Voice recognition service is unavailable.",

  "no-speech":
    "No speech detected. Please try again.",

  "audio-capture":
    "No microphone was detected. Check your microphone connection.",

  network:
    "Voice recognition network error. Check your internet connection.",

  aborted:
    "Voice recognition was interrupted.",

  "language-not-supported":
    "Indian English recognition is not supported by this browser.",
};

/* =========================================================
   HOOK
========================================================= */

export const useVoiceInput = (
  onTranscript: (text: string) => void
): UseVoiceInputReturn => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef =
    useRef<SpeechRecognitionLike | null>(null);

  const onTranscriptRef = useRef(onTranscript);
  const mountedRef = useRef(false);
  const submittedRef = useRef(false);
  const manuallyStoppedRef = useRef(false);
  const sessionRef = useRef(0);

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
      ? (window as unknown as SpeechRecognitionWindow)
      : null;

  const SpeechRecognitionConstructor =
    recognitionWindow?.SpeechRecognition ??
    recognitionWindow?.webkitSpeechRecognition;

  const isSupported = Boolean(
    SpeechRecognitionConstructor
  );

  /* =======================================================
     STOP LISTENING
  ======================================================= */

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;

    manuallyStoppedRef.current = true;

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
        "Voice recognition is not supported. Try Chrome or Edge."
      );
      return;
    }

    const previousRecognition = recognitionRef.current;

    if (previousRecognition) {
      try {
        previousRecognition.abort();
      } catch {
        // Previous session may already have stopped.
      }

      recognitionRef.current = null;
    }

    const currentSession = ++sessionRef.current;

    setTranscript("");
    setError(null);
    setIsListening(false);

    submittedRef.current = false;
    manuallyStoppedRef.current = false;

    try {
      const recognition =
        new SpeechRecognitionConstructor();

      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (
          !mountedRef.current ||
          sessionRef.current !== currentSession
        ) {
          return;
        }

        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        if (
          !mountedRef.current ||
          sessionRef.current !== currentSession
        ) {
          return;
        }

        let finalTranscript = "";
        let interimTranscript = "";

        for (
          let index = event.resultIndex;
          index < event.results.length;
          index++
        ) {
          const result = event.results[index];

          const recognizedText =
            result[0]?.transcript || "";

          if (result.isFinal) {
            finalTranscript += recognizedText;
          } else {
            interimTranscript += recognizedText;
          }
        }

        const displayTranscript = (
          finalTranscript || interimTranscript
        ).trim();

        if (displayTranscript) {
          setTranscript(displayTranscript);
        }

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
        if (
          !mountedRef.current ||
          sessionRef.current !== currentSession
        ) {
          return;
        }

        if (
          event.error === "aborted" &&
          manuallyStoppedRef.current
        ) {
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
        if (
          !mountedRef.current ||
          sessionRef.current !== currentSession
        ) {
          return;
        }

        setIsListening(false);

        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
      };

      recognitionRef.current = recognition;

      recognition.start();
    } catch (err) {
      console.error("AERIX voice input error:", err);

      if (sessionRef.current === currentSession) {
        recognitionRef.current = null;
        setIsListening(false);

        setError(
          "Unable to start microphone recognition. Check microphone permissions."
        );
      }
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
     COMPONENT CLEANUP
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      sessionRef.current += 1;

      const recognition = recognitionRef.current;

      if (recognition) {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.onstart = null;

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