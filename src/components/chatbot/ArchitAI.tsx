import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { AnimatePresence, motion } from "framer-motion";

import {
  Bot,
  User,
  Send,
  X,
  Plus,
  Trash2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  BrainCircuit,
  Zap,
  MessageCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";

import "./ArchitAI.css";

/* =========================================================
   TYPES
========================================================= */

type MessageRole = "user" | "assistant";

type Message = {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
};

type ApiHistoryItem = {
  role: MessageRole;
  content: string;
};

type SpeechRecognitionResultLike = {
  transcript: string;
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<SpeechRecognitionResultLike>>;
};

type SpeechRecognitionErrorLike = {
  error: string;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult:
    | ((event: SpeechRecognitionEventLike) => void)
    | null;
  onerror:
    | ((event: SpeechRecognitionErrorLike) => void)
    | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

/* =========================================================
   CONFIGURATION
========================================================= */

const CHAT_STORAGE_KEY = "archit-ai-conversation";

const QUICK_QUESTIONS = [
  {
    title: "AI & ML Projects",
    description: "Explore my work",
    icon: BrainCircuit,
    prompt: "Tell me about Archit's AI and machine learning projects.",
  },
  {
    title: "Technical Skills",
    description: "Explore expertise",
    icon: Zap,
    prompt: "What are Archit's technical skills and technologies?",
  },
  {
    title: "About Archit",
    description: "Get to know me",
    icon: User,
    prompt: "Tell me about Archit, his education and career goals.",
  },
  {
    title: "Contact",
    description: "Let's connect",
    icon: MessageCircle,
    prompt: "How can someone contact Archit?",
  },
];

/* =========================================================
   HELPERS
========================================================= */

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const getSavedMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (message): message is Message =>
        typeof message.id === "string" &&
        (message.role === "user" ||
          message.role === "assistant") &&
        typeof message.content === "string"
    );
  } catch {
    return [];
  }
};

const getApiReply = (data: unknown): string => {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid response from AI server.");
  }

  const result = data as Record<string, unknown>;

  const reply =
    result.reply ??
    result.response ??
    result.message ??
    result.text;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("The AI returned an empty response.");
  }

  return reply.trim();
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ArchitAI() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>(
    getSavedMessages
  );

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const recognitionRef =
    useRef<SpeechRecognitionLike | null>(null);

  const messagesRef = useRef<Message[]>(messages);

  const hasConversation = messages.some(
    (message) => message.role === "user"
  );

  /* =======================================================
     KEEP MESSAGE REF UPDATED
  ======================================================= */

  useEffect(() => {
    messagesRef.current = messages;

    try {
      localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages)
      );
    } catch {
      // Storage may be unavailable or full.
    }
  }, [messages]);

  /* =======================================================
     AUTO SCROLL
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isTyping, isOpen]);

  /* =======================================================
     INPUT FOCUS
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  /* =======================================================
     STOP SPEECH ON UNMOUNT
  ======================================================= */

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  /* =======================================================
     ADD MESSAGE
  ======================================================= */

  const addMessage = useCallback(
    (role: MessageRole, content: string) => {
      const message: Message = {
        id: createId(),
        role,
        content,
        timestamp: Date.now(),
      };

      setMessages((previous) => [
        ...previous,
        message,
      ]);

      return message;
    },
    []
  );

  /* =======================================================
     TEXT TO SPEECH
  ======================================================= */

  const speakResponse = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) {
      setError("Speech output is not supported by this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const preferredVoice =
      voices.find((voice) =>
        voice.lang.toLowerCase().includes("en-in")
      ) ??
      voices.find((voice) =>
        voice.lang.toLowerCase().includes("en")
      );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);

    utterance.onend = () => setIsSpeaking(false);

    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  /* =======================================================
     SEND MESSAGE — REAL BACKEND API
  ======================================================= */

  const handleSend = useCallback(
    async (text?: string) => {
      const messageText = (text ?? input).trim();

      if (!messageText || isTyping) return;

      setError("");
      stopSpeaking();

      setInput("");

      const previousHistory: ApiHistoryItem[] =
        messagesRef.current.map((message) => ({
          role: message.role,
          content: message.content,
        }));

      addMessage("user", messageText);

      setIsTyping(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            message: messageText,
            history: previousHistory,
          }),
        });

        if (!response.ok) {
          let serverMessage = "";

          try {
            const errorData = await response.json();

            serverMessage =
              errorData.error ??
              errorData.message ??
              "";
          } catch {
            // Ignore non-JSON error bodies.
          }

          throw new Error(
            serverMessage ||
              `AI server returned an error (${response.status}).`
          );
        }

        const data: unknown = await response.json();

        const reply = getApiReply(data);

        addMessage("assistant", reply);
      } catch (err) {
        console.error("ArchitAI API error:", err);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(errorMessage);

        addMessage(
          "assistant",
          "I'm having trouble connecting to my AI server right now. Please check the backend and try again."
        );
      } finally {
        setIsTyping(false);

        window.setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }
    },
    [
      input,
      isTyping,
      addMessage,
      stopSpeaking,
    ]
  );

  /* =======================================================
     FORM SUBMISSION
  ======================================================= */

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void handleSend();
    }
  };

  /* =======================================================
     VOICE INPUT
  ======================================================= */

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const speechWindow =
      window as SpeechRecognitionWindow;

    const Recognition =
      speechWindow.SpeechRecognition ??
      speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setError(
        "Voice input is not supported. Please use a compatible browser."
      );
      return;
    }

    try {
      recognitionRef.current?.abort();

      const recognition = new Recognition();

      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let transcript = "";

        for (
          let index = 0;
          index < event.results.length;
          index++
        ) {
          transcript +=
            event.results[index][0].transcript;
        }

        setInput(transcript);
      };

      recognition.onerror = (event) => {
        setIsListening(false);

        if (
          event.error !== "aborted" &&
          event.error !== "no-speech"
        ) {
          setError(
            `Voice input error: ${event.error}`
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;

      setError("");
      setIsListening(true);

      recognition.start();
    } catch (err) {
      console.error("Speech recognition error:", err);
      setIsListening(false);
      setError("Unable to start voice recognition.");
    }
  };

  /* =======================================================
     NEW CHAT
  ======================================================= */

  const startNewChat = () => {
    recognitionRef.current?.abort();
    window.speechSynthesis?.cancel();

    setIsListening(false);
    setIsSpeaking(false);
    setIsTyping(false);

    setMessages([]);
    setInput("");
    setError("");

    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }

    inputRef.current?.focus();
  };

  /* =======================================================
     CLEAR CHAT
  ======================================================= */

  const clearChat = () => {
    startNewChat();
  };

  /* =======================================================
     MESSAGE SPEAKER
  ======================================================= */

  const handleSpeakMessage = (content: string) => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakResponse(content);
    }
  };

  /* =======================================================
     QUICK PROMPT
  ======================================================= */

  const handleQuickQuestion = (prompt: string) => {
    void handleSend(prompt);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="archit-ai">

      {/* FLOATING ASSISTANT BUTTON */}

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            className="archit-ai-trigger"
            type="button"
            aria-label="Open ArchitAI assistant"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.06, y: -4 }}
            whileTap={{ scale: 0.94 }}
          >
            <Bot size={29} />

            <span className="archit-ai-online" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* CHAT WINDOW */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="archit-ai-window"
            role="dialog"
            aria-label="ArchitAI assistant"
            aria-modal="false"
            initial={{
              opacity: 0,
              y: 25,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 20,
              scale: 0.97,
            }}
            transition={{
              duration: 0.28,
              ease: "easeOut",
            }}
          >

            {/* HEADER */}

            <header className="archit-ai-header">

              <div className="archit-ai-brand">

                <div className="archit-ai-logo">
                  <Bot />
                </div>

                <div>
                  <div className="archit-ai-title">
                    ArchitAI <span style={{
                      color: "#22d3ee",
                      fontSize: "11px",
                      marginLeft: "3px",
                    }}>AI</span>
                  </div>

                  <div className="archit-ai-status">
                    PERSONAL AI ASSISTANT
                  </div>
                </div>

              </div>

              <div className="archit-ai-header-actions">

                <button
                  type="button"
                  title="New chat"
                  aria-label="Start new chat"
                  onClick={startNewChat}
                >
                  <Plus />
                </button>

                <button
                  type="button"
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  onClick={clearChat}
                >
                  <Trash2 />
                </button>

                <button
                  type="button"
                  title="Close assistant"
                  aria-label="Close assistant"
                  onClick={() => setIsOpen(false)}
                >
                  <X />
                </button>

              </div>

            </header>

            {/* MESSAGES */}

            <main
              className="archit-ai-messages"
              aria-live="polite"
            >

              {/* WELCOME SCREEN */}

              {!hasConversation && messages.length === 0 && (
                <motion.section
                  className="archit-ai-welcome"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >

                  <div
                    style={{
                      color: "#8297b2",
                      fontSize: "10px",
                      fontWeight: 700,
                      letterSpacing: "3px",
                      marginBottom: "15px",
                    }}
                  >
                    <Sparkles
                      size={15}
                      style={{
                        display: "inline",
                        verticalAlign: "middle",
                        color: "#22d3ee",
                        marginRight: "9px",
                      }}
                    />
                    YOUR PERSONAL AI EXPERIENCE
                  </div>

                  <div className="archit-ai-welcome-icon">
                    <BrainCircuit />
                  </div>

                  <h1>
                    How can I help you?
                  </h1>

                  <p>
                    Ask me about Archit's work, projects,
                    technical expertise, or anything
                    you'd like to explore.
                  </p>

                </motion.section>
              )}

              {/* QUICK QUESTIONS */}

              {!hasConversation && messages.length === 0 && (
                <motion.section
                  className="archit-ai-quick"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.12,
                  }}
                >

                  <div className="archit-ai-quick-title">
                    EXPLORE ARCHIT
                  </div>

                  <div className="archit-ai-quick-list">

                    {QUICK_QUESTIONS.map((question) => {
                      const Icon = question.icon;

                      return (
                        <motion.button
                          key={question.title}
                          type="button"
                          onClick={() =>
                            handleQuickQuestion(
                              question.prompt
                            )
                          }
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <Icon />

                          <strong>
                            {question.title}
                          </strong>

                          <span>
                            {question.description}
                          </span>
                        </motion.button>
                      );
                    })}

                  </div>

                </motion.section>
              )}

              {/* CONVERSATION MESSAGES */}

              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  className={`archit-ai-message ${
                    message.role === "user" ? "user" : ""
                  }`}
                  initial={{
                    opacity: 0,
                    y: 12,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{ duration: 0.25 }}
                >

                  {message.role === "assistant" && (
                    <div className="archit-ai-avatar">
                      <Bot />
                    </div>
                  )}

                  <div className="archit-ai-bubble">
                    {message.content}
                  </div>

                  {message.role === "assistant" && (
                    <button
                      type="button"
                      className="archit-ai-listen"
                      title="Read response aloud"
                      aria-label="Read response aloud"
                      onClick={() =>
                        handleSpeakMessage(message.content)
                      }
                    >
                      {isSpeaking ? (
                        <VolumeX />
                      ) : (
                        <Volume2 />
                      )}
                    </button>
                  )}

                </motion.div>
              ))}

              {/* TYPING INDICATOR */}

              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    className="archit-ai-message"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >

                    <div className="archit-ai-avatar">
                      <Bot />
                    </div>

                    <div
                      className="archit-ai-typing"
                      aria-label="ArchitAI is thinking"
                    >
                      <span />
                      <span />
                      <span />
                    </div>

                  </motion.div>
                )}
              </AnimatePresence>

              {/* ERROR NOTICE */}

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                      padding: "9px 12px",
                      borderRadius: "11px",
                      border: "1px solid rgba(251,113,133,0.2)",
                      background: "rgba(251,113,133,0.06)",
                      color: "#fda4af",
                      fontSize: "11px",
                      lineHeight: 1.6,
                    }}
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />

            </main>

            {/* INPUT AREA */}

            <form
              className="archit-ai-input-area"
              onSubmit={handleSubmit}
            >

              <div className="archit-ai-input-box">

                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value)
                  }
                  onKeyDown={handleKeyDown}
                  placeholder="Message ArchitAI..."
                  rows={1}
                  disabled={isTyping}
                  aria-label="Message ArchitAI"
                />

                <button
                  type="button"
                  className={`archit-ai-microphone ${
                    isListening ? "listening" : ""
                  }`}
                  onClick={toggleVoiceInput}
                  title={
                    isListening
                      ? "Stop voice input"
                      : "Start voice input"
                  }
                  aria-label={
                    isListening
                      ? "Stop voice input"
                      : "Start voice input"
                  }
                >
                  {isListening ? (
                    <MicOff />
                  ) : (
                    <Mic />
                  )}
                </button>

                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  title="Send message"
                >
                  {isTyping ? (
                    <Loader2 className="ai-send-loader" />
                  ) : (
                    <Send />
                  )}
                </button>

              </div>

              {/* FOOTER */}

              <div className="archit-ai-footer">

                <span>
                  <Sparkles />
                  Powered by AI
                </span>

                <span>
                  {isListening
                    ? "LISTENING..."
                    : isSpeaking
                      ? "SPEAKING..."
                      : "ENTER TO SEND"}
                </span>

              </div>

            </form>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}