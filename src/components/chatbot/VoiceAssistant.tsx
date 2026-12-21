import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  AudioLines,
  X,
} from "lucide-react";

/* =========================================================
   SPEECH RECOGNITION TYPES
========================================================= */

type RecognitionResult = {
  transcript: string;
  confidence?: number;
};

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<
    ArrayLike<RecognitionResult> & {
      isFinal?: boolean;
    }
  >;
};

type RecognitionErrorEvent = {
  error?: string;
};

type RecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionConstructor = new () => RecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

/* =========================================================
   COMPONENT PROPS
========================================================= */

interface VoiceAssistantProps {
  onTranscript?: (text: string) => void;
  response?: string;
  autoSpeak?: boolean;
  className?: string;
  language?: string;
}

type VoiceStatus =
  | "idle"
  | "listening"
  | "speaking"
  | "unsupported"
  | "error";

/* =========================================================
   ANIMATION CONFIGURATION
========================================================= */

const WAVEFORM_BARS = Array.from({ length: 15 }, (_, index) => ({
  id: index,
  height: 8 + ((index * 7) % 17),
  duration: 0.45 + ((index % 5) * 0.1),
  delay: index * 0.04,
}));

/* =========================================================
   VOICE ASSISTANT
========================================================= */

export default function VoiceAssistant({
  onTranscript,
  response,
  autoSpeak = false,
  className = "",
  language = "en-IN",
}: VoiceAssistantProps) {
  const [status, setStatus] = useState<VoiceStatus>("idle");

  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");

  const [showVoiceOptions, setShowVoiceOptions] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const recognitionRef = useRef<RecognitionInstance | null>(null);

  const onTranscriptRef = useRef(onTranscript);
  const mountedRef = useRef(false);

  const lastSpokenResponseRef = useRef("");
  const speechIdRef = useRef(0);

  const isListening = status === "listening";
  const isSpeaking = status === "speaking";
  const isActive = isListening || isSpeaking;

  /* =======================================================
     KEEP CALLBACK REFERENCE UPDATED
  ======================================================= */

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  /* =======================================================
     MOUNT STATUS
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* =======================================================
     LOAD AVAILABLE SYSTEM VOICES
  ======================================================= */

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      return;
    }

    const loadVoices = () => {
      const availableVoices =
        window.speechSynthesis.getVoices();

      if (!mountedRef.current) return;

      setVoices(availableVoices);

      setSelectedVoice((currentVoice) => {
        if (currentVoice) {
          const existingVoice = availableVoices.find(
            (voice) => voice.name === currentVoice
          );

          if (existingVoice) {
            return currentVoice;
          }
        }

        const preferredVoice =
          availableVoices.find((voice) =>
            voice.lang.toLowerCase().includes("en-in")
          ) ||
          availableVoices.find((voice) =>
            voice.lang.toLowerCase().startsWith("en")
          ) ||
          availableVoices[0];

        return preferredVoice?.name || "";
      });
    };

    loadVoices();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );
    };
  }, []);

  /* =======================================================
     INITIALIZE SPEECH RECOGNITION
  ======================================================= */

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus("unsupported");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalText = "";
      let temporaryText = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        const result = event.results[index];
        const resultText = result[0]?.transcript || "";

        if (result.isFinal) {
          finalText += resultText;
        } else {
          temporaryText += resultText;
        }
      }

      if (!mountedRef.current) return;

      if (temporaryText) {
        setInterimTranscript(temporaryText);
      }

      if (finalText.trim()) {
        const cleanText = finalText.trim();

        setTranscript((previous) =>
          previous ? `${previous} ${cleanText}` : cleanText
        );

        setInterimTranscript("");

        onTranscriptRef.current?.(cleanText);
      }
    };

    recognition.onerror = (event) => {
      if (!mountedRef.current) return;

      setStatus("error");
      setInterimTranscript("");

      const messages: Record<string, string> = {
        "not-allowed":
          "Microphone permission was denied.",

        "service-not-allowed":
          "Speech recognition service is not allowed.",

        "no-speech":
          "No speech detected. Please try again.",

        "audio-capture":
          "No microphone was found.",

        network:
          "Speech recognition network error.",

        aborted:
          "Voice recognition was interrupted.",
      };

      setErrorMessage(
        messages[event.error || ""] ||
          "Something went wrong with voice recognition."
      );
    };

    recognition.onend = () => {
      if (!mountedRef.current) return;

      setStatus((current) =>
        current === "listening" ? "idle" : current
      );

      setInterimTranscript("");
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;

      recognition.abort();

      recognitionRef.current = null;
    };
  }, [language]);

  /* =======================================================
     STOP SPEECH OUTPUT
  ======================================================= */

  const stopSpeaking = useCallback(() => {
    speechIdRef.current += 1;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setStatus((current) =>
      current === "speaking" ? "idle" : current
    );
  }, []);

  /* =======================================================
     STOP MICROPHONE
  ======================================================= */

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();

    setStatus("idle");
    setInterimTranscript("");
  }, []);

  /* =======================================================
     START MICROPHONE
  ======================================================= */

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      setErrorMessage(
        "Voice recognition is not available."
      );

      setStatus("error");
      return;
    }

    stopSpeaking();

    setErrorMessage("");
    setTranscript("");
    setInterimTranscript("");

    try {
      recognition.start();
      setStatus("listening");
    } catch (error) {
      console.error(
        "AERIX voice recognition error:",
        error
      );

      setStatus("error");

      setErrorMessage(
        "Unable to start the microphone. Please try again."
      );
    }
  }, [stopSpeaking]);

  /* =======================================================
     TEXT TO SPEECH
  ======================================================= */

  const speak = useCallback(
    (text: string) => {
      const cleanText = text?.trim();

      if (
        !cleanText ||
        !("speechSynthesis" in window)
      ) {
        return;
      }

      recognitionRef.current?.abort();

      window.speechSynthesis.cancel();

      const currentSpeechId = ++speechIdRef.current;

      const utterance = new SpeechSynthesisUtterance(
        cleanText
      );

      utterance.lang = language;
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;

      const voice = voices.find(
        (item) => item.name === selectedVoice
      );

      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        if (
          mountedRef.current &&
          speechIdRef.current === currentSpeechId
        ) {
          setStatus("speaking");
          setErrorMessage("");
        }
      };

      utterance.onend = () => {
        if (
          mountedRef.current &&
          speechIdRef.current === currentSpeechId
        ) {
          setStatus("idle");
        }
      };

      utterance.onerror = (event) => {
        if (
          mountedRef.current &&
          speechIdRef.current === currentSpeechId &&
          event.error !== "canceled" &&
          event.error !== "interrupted"
        ) {
          setStatus("error");

          setErrorMessage(
            "Unable to play the voice response."
          );
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [language, selectedVoice, voices]
  );

  /* =======================================================
     AUTOMATIC RESPONSE SPEAKING
  ======================================================= */

  useEffect(() => {
    const cleanResponse = response?.trim();

    if (
      autoSpeak &&
      cleanResponse &&
      cleanResponse !== lastSpokenResponseRef.current
    ) {
      lastSpokenResponseRef.current = cleanResponse;

      speak(cleanResponse);
    }
  }, [response, autoSpeak, speak]);

  /* =======================================================
     CLEANUP SPEECH SYNTHESIS
  ======================================================= */

  useEffect(() => {
    return () => {
      speechIdRef.current += 1;

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /* =======================================================
     CLEAR TRANSCRIPT
  ======================================================= */

  const clearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    setErrorMessage("");
  };

  /* =======================================================
     STATUS TEXT
  ======================================================= */

  const statusText: Record<VoiceStatus, string> = {
    idle: "AERIX Voice Interface",
    listening: "Listening...",
    speaking: "AERIX is speaking...",
    unsupported: "Voice not supported",
    error: "Voice connection issue",
  };

  const description: Record<VoiceStatus, string> = {
    idle: "Talk naturally with your AI assistant.",

    listening:
      "I'm listening. Speak clearly...",

    speaking:
      "Your AI response is being spoken aloud.",

    unsupported:
      "Your browser does not support voice recognition.",

    error:
      errorMessage || "Please try again.",
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`relative flex w-full flex-col items-center gap-6 ${className}`}
    >
      {/* Ambient background */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={{
            scale: isActive ? [1, 1.35, 1] : 1,

            opacity: isActive
              ? [0.12, 0.25, 0.12]
              : 0.1,
          }}
          transition={{
            duration: 3,
            repeat: isActive ? Infinity : 0,
          }}
          className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/20 blur-3xl"
        />
      </div>

      {/* Advanced voice orb */}

      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Outer rotating ring */}

        <motion.div
          animate={{
            rotate: isActive ? 360 : 0,

            scale: isActive
              ? [1, 1.08, 1]
              : 1,
          }}
          transition={{
            rotate: {
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            },

            scale: {
              duration: 1.5,
              repeat: isActive ? Infinity : 0,
            },
          }}
          className="absolute inset-1 rounded-full border border-dashed border-cyan-400/30"
        />

        {/* Pulse rings */}

        <AnimatePresence>
          {isActive &&
            [0, 1, 2].map((item) => (
              <motion.div
                key={item}
                initial={{
                  opacity: 0,
                  scale: 0.7,
                }}
                animate={{
                  opacity: [0.45, 0],
                  scale: [1, 1.75],
                }}
                exit={{
                  opacity: 0,
                }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  delay: item * 0.65,
                  ease: "easeOut",
                }}
                className="absolute inset-5 rounded-full border border-cyan-400/60"
              />
            ))}
        </AnimatePresence>

        {/* Main orb */}

        <motion.div
          animate={{
            scale: isActive
              ? [1, 1.09, 1]
              : [1, 1.025, 1],

            rotate: isActive
              ? [0, 3, -3, 0]
              : 0,
          }}
          transition={{
            duration: isActive ? 1.3 : 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-cyan-200/40 bg-gradient-to-br from-cyan-300 via-blue-600 to-indigo-800 text-white shadow-[0_0_55px_rgba(34,211,238,0.35)]"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/30" />

          <motion.div
            animate={{
              opacity: isActive
                ? [0.3, 0.8, 0.3]
                : 0.35,
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
            className="absolute inset-0 rounded-full bg-cyan-300/20 blur-xl"
          />

          <AudioLines
            size={42}
            className="relative z-10"
          />
        </motion.div>

        {/* Orb particles */}

        {[0, 1, 2, 3].map((item) => (
          <motion.div
            key={item}
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 5 + item * 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0"
            style={{
              transform: `rotate(${item * 90}deg)`,
            }}
          >
            <motion.span
              animate={{
                opacity: isActive
                  ? [0.4, 1, 0.4]
                  : 0.45,

                scale: isActive
                  ? [1, 1.5, 1]
                  : 1,
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: item * 0.2,
              }}
              className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]"
            />
          </motion.div>
        ))}
      </div>

      {/* Assistant status */}

      <div className="text-center">
        <motion.h3
          key={statusText[status]}
          initial={{
            opacity: 0,
            y: 5,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="text-xl font-bold tracking-tight text-white"
        >
          {statusText[status]}
        </motion.h3>

        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
          {description[status]}
        </p>

        {/* Listening waveform */}

        {isListening && (
          <div
            className="mt-3 flex items-center justify-center gap-1"
            aria-label="Microphone is listening"
          >
            {WAVEFORM_BARS.map((bar) => (
              <motion.span
                key={bar.id}
                animate={{
                  height: [
                    4,
                    bar.height,
                    4,
                  ],
                }}
                transition={{
                  duration: bar.duration,
                  repeat: Infinity,
                  delay: bar.delay,
                }}
                className="w-1 rounded-full bg-cyan-400"
              />
            ))}
          </div>
        )}
      </div>

      {/* Controls */}

      <div className="flex items-center justify-center gap-5">
        <motion.button
          type="button"
          whileHover={{
            scale: 1.08,
          }}
          whileTap={{
            scale: 0.94,
          }}
          onClick={
            isListening
              ? stopListening
              : startListening
          }
          disabled={status === "unsupported"}
          aria-label={
            isListening
              ? "Stop listening"
              : "Start listening"
          }
          className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
            isListening
              ? "border-red-400/50 bg-red-500 text-white shadow-[0_0_25px_rgba(239,68,68,0.4)]"
              : "border-cyan-400/30 bg-cyan-400/10 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-400/20"
          }`}
        >
          {isListening ? (
            <MicOff size={23} />
          ) : (
            <Mic size={23} />
          )}
        </motion.button>

        <motion.button
          type="button"
          whileHover={{
            scale: 1.08,
          }}
          whileTap={{
            scale: 0.94,
          }}
          onClick={() => {
            if (isSpeaking) {
              stopSpeaking();
            } else if (response) {
              speak(response);
            }
          }}
          disabled={!response && !isSpeaking}
          aria-label={
            isSpeaking
              ? "Stop speaking"
              : "Speak response"
          }
          className="flex h-14 w-14 items-center justify-center rounded-full border border-blue-400/30 bg-blue-400/10 text-blue-300 transition-all duration-300 hover:border-blue-300 hover:bg-blue-400/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSpeaking ? (
            <VolumeX size={23} />
          ) : (
            <Volume2 size={23} />
          )}
        </motion.button>
      </div>

      {/* Voice selection */}

      {voices.length > 0 && (
        <div className="relative w-full max-w-xs">
          <button
            type="button"
            onClick={() =>
              setShowVoiceOptions((value) => !value)
            }
            aria-expanded={showVoiceOptions}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-xs text-slate-300 transition hover:border-cyan-400/30 hover:bg-white/[0.07]"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="truncate">
                Voice:{" "}
                {selectedVoice ||
                  "Default system voice"}
              </span>

              <span className="text-cyan-400">
                {showVoiceOptions ? "−" : "+"}
              </span>
            </span>
          </button>

          <AnimatePresence>
            {showVoiceOptions && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                }}
                className="absolute bottom-full z-30 mb-2 max-h-48 w-full overflow-y-auto rounded-xl border border-white/10 bg-slate-950 p-2 shadow-2xl"
              >
                {voices.map((voice) => (
                  <button
                    type="button"
                    key={voice.name}
                    onClick={() => {
                      setSelectedVoice(voice.name);
                      setShowVoiceOptions(false);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-xs transition hover:bg-cyan-400/10 ${
                      selectedVoice === voice.name
                        ? "bg-cyan-400/10 text-cyan-300"
                        : "text-slate-300"
                    }`}
                  >
                    <span className="block truncate">
                      {voice.name}
                    </span>

                    <span className="mt-1 block text-[10px] text-slate-500">
                      {voice.lang}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Transcript panel */}

      <AnimatePresence>
        {(transcript || interimTranscript) && (
          <motion.div
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: 12,
            }}
            className="w-full rounded-2xl border border-cyan-400/15 bg-white/[0.04] p-4 backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                Your message
              </span>

              <button
                type="button"
                onClick={clearTranscript}
                aria-label="Clear transcript"
                className="rounded-lg p-1 text-slate-500 transition hover:bg-white/10 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-sm leading-6 text-slate-200">
              {transcript}

              {interimTranscript && (
                <span className="text-slate-500">
                  {" "}
                  {interimTranscript}
                </span>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message */}

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{
              opacity: 0,
              y: 6,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: 6,
            }}
            className="w-full rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-center text-xs text-red-300"
          >
            {errorMessage}

            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setStatus("idle");
              }}
              className="ml-2 underline underline-offset-2"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Browser support note */}

      {status === "unsupported" && (
        <p className="text-center text-xs text-slate-500">
          Try Chrome or Edge and allow microphone access.
        </p>
      )}

      {/* Footer */}

      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

        AERIX · INTELLIGENCE BY ARCHITVERSE
      </div>
    </div>
  );
}