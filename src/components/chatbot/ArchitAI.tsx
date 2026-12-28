import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  Bot,
  Check,
  ChevronDown,
  Clock3,
  Crown,
  History,
  LayoutGrid,
  MessageCircle,
  MessageSquarePlus,
  Pencil,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
  Box,
} from "lucide-react";

import ChatHeader from "./components/ChatHeader";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";
import QuickPrompts from "./components/QuickPrompts";
import TypingIndicator from "./components/TypingIndicator";

import useChat from "./hooks/useChat";
import useVoiceInput from "./hooks/useVoiceInput";
import useTextToSpeech from "./hooks/useTextToSpeech";

import {
  formatConversationDate,
} from "./utils/chatHelpers";

import "./ArchitAI.css";

type DashboardTab = "chat" | "history";

/* =========================================================
   AERIX WELCOME MESSAGE
========================================================= */

const AERIX_WELCOME_MESSAGE =
  "Hey! I'm AERIX. How can I help you today?";

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ArchitAI() {
  const [isOpen, setIsOpen] = useState(false);

  const [activeTab, setActiveTab] =
    useState<DashboardTab>("chat");

  const [editingChatId, setEditingChatId] =
    useState<string | null>(null);

  const [editingTitle, setEditingTitle] =
    useState("");

  const [
    currentlySpeakingMessageId,
    setCurrentlySpeakingMessageId,
  ] = useState<string | null>(null);

  const messageEndRef =
    useRef<HTMLDivElement>(null);

  const welcomeTimerRef =
    useRef<number | null>(null);

  const mountedRef = useRef(true);

  /* =======================================================
     CHAT SYSTEM
  ======================================================= */

  const {
    conversations,
    activeChatId,
    messages,
    input,
    setInput,
    isTyping,
    error,
    sendMessage,
    retryLastMessage,
    startNewChat,
    switchChat,
    renameChat,
    removeChat,
    clearError,
  } = useChat();

  /* =======================================================
     VOICE INPUT
  ======================================================= */

  const handleTranscript = useCallback(
    (transcript: string) => {
      setInput((previous) =>
        previous.trim()
          ? `${previous.trim()} ${transcript}`
          : transcript
      );
    },
    [setInput]
  );

  const {
    isListening,
    isSupported: isVoiceSupported,
    error: voiceError,
    startListening,
    stopListening,
  } = useVoiceInput(handleTranscript);

  /* =======================================================
     TEXT TO SPEECH
  ======================================================= */

  const {
    isSpeaking,
    isSupported: isSpeechSupported,
    speak,
    stop: stopSpeaking,
  } = useTextToSpeech();

  const speakRef = useRef(speak);

  const stopSpeakingRef = useRef(stopSpeaking);

  useEffect(() => {
    speakRef.current = speak;
    stopSpeakingRef.current = stopSpeaking;
  }, [speak, stopSpeaking]);

  /* =======================================================
     CENTRAL SPEECH STOP FUNCTION

     Stops current speech and cancels pending welcome speech.
  ======================================================= */

  const stopAERIXSpeech = useCallback(() => {
    if (welcomeTimerRef.current !== null) {
      window.clearTimeout(welcomeTimerRef.current);
      welcomeTimerRef.current = null;
    }

    stopSpeakingRef.current();

    setCurrentlySpeakingMessageId(null);
  }, []);

  /* =======================================================
     MANUAL MESSAGE SPEECH

     Gemini responses only speak when the visitor
     clicks the speaker button.
  ======================================================= */

  const handleSpeak = useCallback(
    (messageId: string, text: string) => {
      stopAERIXSpeech();

      setCurrentlySpeakingMessageId(messageId);

      speakRef.current(text);
    },
    [stopAERIXSpeech]
  );

  /* =======================================================
     AUTOMATIC WELCOME SPEECH

     This is the ONLY automatic speech in AERIX.

     It plays when the visitor opens AERIX.
     Gemini responses never automatically speak.
  ======================================================= */

  useEffect(() => {
    if (!isOpen || !isSpeechSupported) {
      return;
    }

    welcomeTimerRef.current =
      window.setTimeout(() => {
        welcomeTimerRef.current = null;

        if (
          !isOpen ||
          !mountedRef.current
        ) {
          return;
        }

        // Do not interrupt microphone input.
        if (isListening) {
          return;
        }

        stopSpeakingRef.current();

        setCurrentlySpeakingMessageId(null);

        speakRef.current(AERIX_WELCOME_MESSAGE);

      }, 700);

    return () => {
      if (welcomeTimerRef.current !== null) {
        window.clearTimeout(
          welcomeTimerRef.current
        );

        welcomeTimerRef.current = null;
      }
    };
  }, [
    isOpen,
    isSpeechSupported,
    isListening,
  ]);

  /* =======================================================
     CHAT STATUS
  ======================================================= */

  const hasMessages = messages.length > 0;

  /* =======================================================
     AUTO SCROLL
  ======================================================= */

  const scrollToBottom = useCallback(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(
      scrollToBottom,
      100
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    messages,
    isTyping,
    isOpen,
    scrollToBottom,
  ]);

  /* =======================================================
     COMPONENT CLEANUP
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (welcomeTimerRef.current !== null) {
        window.clearTimeout(
          welcomeTimerRef.current
        );

        welcomeTimerRef.current = null;
      }

      stopSpeakingRef.current();

      stopListening();
    };
  }, [stopListening]);

  /* =======================================================
     INPUT CHANGE
  ======================================================= */

  const handleInputChange = useCallback(
    (value: string) => {
      if (isSpeaking) {
        stopAERIXSpeech();
      }

      setInput(value);
    },
    [
      isSpeaking,
      stopAERIXSpeech,
      setInput,
    ]
  );

  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const handleSend = useCallback(() => {
    if (!input.trim() || isTyping) {
      return;
    }

    stopListening();

    stopAERIXSpeech();

    sendMessage();

  }, [
    input,
    isTyping,
    sendMessage,
    stopListening,
    stopAERIXSpeech,
  ]);

  /* =======================================================
     QUICK PROMPTS
  ======================================================= */

  const handleQuickPrompt = useCallback(
    (prompt: string) => {
      stopListening();

      stopAERIXSpeech();

      setInput(prompt);

      window.setTimeout(() => {
        sendMessage(prompt);
      }, 50);

    },
    [
      sendMessage,
      setInput,
      stopAERIXSpeech,
      stopListening,
    ]
  );

  /* =======================================================
     NEW CONVERSATION
  ======================================================= */

  const handleNewChat = useCallback(() => {
    stopAERIXSpeech();

    stopListening();

    clearError();

    setEditingChatId(null);

    setEditingTitle("");

    setActiveTab("chat");

    startNewChat();

  }, [
    startNewChat,
    stopAERIXSpeech,
    stopListening,
    clearError,
  ]);

  /* =======================================================
     SWITCH CONVERSATION
  ======================================================= */

  const handleSwitchChat = (id: string) => {
    stopAERIXSpeech();

    stopListening();

    switchChat(id);

    setActiveTab("chat");

    setEditingChatId(null);

    setEditingTitle("");
  };

  /* =======================================================
     DELETE CONVERSATION
  ======================================================= */

  const handleDeleteChat = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    stopAERIXSpeech();

    removeChat(id);

    setEditingChatId(null);

    setEditingTitle("");
  };

  /* =======================================================
     RENAME CONVERSATION
  ======================================================= */

  const handleRename = (id: string) => {
    if (!editingTitle.trim()) {
      setEditingChatId(null);

      return;
    }

    renameChat(
      id,
      editingTitle.trim()
    );

    setEditingChatId(null);

    setEditingTitle("");
  };

  /* =======================================================
     VOICE CONTROL
  ======================================================= */

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();

    } else {
      stopAERIXSpeech();

      startListening();
    }
  };

  /* =======================================================
     CLOSE DASHBOARD
  ======================================================= */

  const handleClose = () => {
    setIsOpen(false);

    stopListening();

    stopAERIXSpeech();
  };

  /* =======================================================
     SIDEBAR NAVIGATION
  ======================================================= */

  const handleNavigation = (
    tab: DashboardTab
  ) => {
    setActiveTab(tab);

    if (tab === "chat") {
      setEditingChatId(null);

      setEditingTitle("");
    }
  };

  /* =======================================================
     DASHBOARD
  ======================================================= */

  return (
    <div className="archit-ai">

      {/* FLOATING LAUNCHER */}

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            className="archit-ai-trigger"
            onClick={() => setIsOpen(true)}
            initial={{
              opacity: 0,
              scale: 0.7,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.7,
            }}
            whileHover={{
              scale: 1.07,
            }}
            whileTap={{
              scale: 0.94,
            }}
            aria-label="Open AERIX AI assistant"
            aria-expanded={isOpen}
            title="Open AERIX"
          >
            <span className="archit-ai-trigger-glow" />

            <Bot
              size={27}
              strokeWidth={1.8}
            />

            <span className="archit-ai-trigger-indicator" />

          </motion.button>
        )}
      </AnimatePresence>

      {/* AERIX CHAT DASHBOARD */}

      <AnimatePresence>
        {isOpen && (
          <motion.section
            className="archit-ai-window archit-ai-dashboard"
            initial={{
              opacity: 0,
              scale: 0.97,
              y: 15,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.97,
              y: 15,
            }}
            transition={{
              duration: 0.3,
              ease: "easeOut",
            }}
            aria-label="AERIX AI dashboard"
          >

            {/* LEFT SIDEBAR */}

            <aside className="archit-ai-sidebar">

              <div className="archit-ai-sidebar-brand">

                <div className="archit-ai-sidebar-logo">
                  <Sparkles size={36} />
                </div>

                <div className="archit-ai-sidebar-brand-text">
                  <h1>AERIX</h1>

                  <span>
                    ARCHITVERSE
                  </span>
                </div>

              </div>

              {/* NAVIGATION */}

              <nav className="archit-ai-sidebar-nav">

                <button
                  className={`archit-ai-sidebar-nav-button ${
                    activeTab === "chat" ? "active" : ""
                  }`}
                  onClick={() =>
                    handleNavigation("chat")
                  }
                >
                  <MessageCircle size={21} />
                  <span>Chat</span>
                </button>

                <button
                  className={`archit-ai-sidebar-nav-button ${
                    activeTab === "history" ? "active" : ""
                  }`}
                  onClick={() =>
                    handleNavigation("history")
                  }
                >
                  <History size={21} />
                  <span>History</span>

                  {conversations.length > 0 && (
                    <span className="archit-ai-sidebar-count">
                      {conversations.length}
                    </span>
                  )}
                </button>

                <button
                  className="archit-ai-sidebar-nav-button"
                  type="button"
                  disabled
                  title="Tools coming soon"
                >
                  <LayoutGrid size={21} />
                  <span>Tools</span>

                  <span className="archit-ai-coming-soon">
                    Soon
                  </span>
                </button>

                <button
                  className="archit-ai-sidebar-nav-button"
                  type="button"
                  disabled
                  title="Settings coming soon"
                >
                  <Settings size={21} />
                  <span>Settings</span>
                </button>

              </nav>

              {/* NEW CHAT */}

              <button
                className="archit-ai-sidebar-new-chat"
                onClick={handleNewChat}
              >
                <MessageSquarePlus size={18} />
                <span>New conversation</span>
              </button>

              {/* CHAT HISTORY */}

              <AnimatePresence>
                {activeTab === "history" && (
                  <motion.div
                    className="archit-ai-sidebar-history"
                    initial={{
                      opacity: 0,
                      height: 0,
                    }}
                    animate={{
                      opacity: 1,
                      height: "auto",
                    }}
                    exit={{
                      opacity: 0,
                      height: 0,
                    }}
                  >

                    <div className="archit-ai-sidebar-history-heading">
                      <span>RECENT CONVERSATIONS</span>
                      <span>{conversations.length}</span>
                    </div>

                    <div className="archit-ai-sidebar-history-list">

                      {conversations.length === 0 ? (
                        <div className="archit-ai-sidebar-history-empty">
                          <Clock3 size={19} />
                          <span>No conversations yet</span>
                        </div>
                      ) : (
                        conversations.map((conversation) => (
                          <div
                            key={conversation.id}
                            className={`archit-ai-history-item ${
                              activeChatId === conversation.id
                                ? "active"
                                : ""
                            }`}
                          >

                            <button
                              className="archit-ai-history-select"
                              onClick={() =>
                                handleSwitchChat(
                                  conversation.id
                                )
                              }
                            >
                              <MessageCircle size={15} />

                              <span className="archit-ai-history-text">
                                <strong>
                                  {conversation.title}
                                </strong>

                                <small>
                                  {formatConversationDate(
                                    conversation.updatedAt
                                  )}
                                </small>
                              </span>

                            </button>

                            {editingChatId === conversation.id ? (
                              <div className="archit-ai-rename">

                                <input
                                  value={editingTitle}
                                  onChange={(event) =>
                                    setEditingTitle(
                                      event.target.value
                                    )
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      handleRename(
                                        conversation.id
                                      );
                                    }

                                    if (event.key === "Escape") {
                                      setEditingChatId(null);
                                      setEditingTitle("");
                                    }
                                  }}
                                  autoFocus
                                  aria-label="Conversation title"
                                />

                                <button
                                  onClick={() =>
                                    handleRename(
                                      conversation.id
                                    )
                                  }
                                  aria-label="Save title"
                                >
                                  <Check size={14} />
                                </button>

                              </div>
                            ) : (
                              <div className="archit-ai-history-actions">

                                <button
                                  onClick={() => {
                                    setEditingChatId(
                                      conversation.id
                                    );

                                    setEditingTitle(
                                      conversation.title
                                    );
                                  }}
                                  aria-label="Rename conversation"
                                  title="Rename"
                                >
                                  <Pencil size={13} />
                                </button>

                                <button
                                  onClick={() =>
                                    handleDeleteChat(
                                      conversation.id
                                    )
                                  }
                                  aria-label="Delete conversation"
                                  title="Delete"
                                >
                                  <Trash2 size={13} />
                                </button>

                              </div>
                            )}

                          </div>
                        ))
                      )}

                    </div>

                  </motion.div>
                )}
              </AnimatePresence>

              {/* PRO CARD */}

              <div className="archit-ai-sidebar-pro">

                <div className="archit-ai-sidebar-pro-heading">
                  <Crown size={21} />
                  <span>AERIX PRO</span>
                </div>

                <p>
                  Unlock more possibilities with AERIX.
                </p>

                <button
                  type="button"
                  disabled
                  title="Upgrade options coming soon"
                >
                  Explore Pro
                  <Zap size={14} />
                </button>

              </div>

              {/* PROFILE */}

              <div className="archit-ai-sidebar-profile">

                <div className="archit-ai-sidebar-profile-avatar">
                  AD
                  <span />
                </div>

                <div className="archit-ai-sidebar-profile-info">
                  <strong>Archit Deep</strong>

                  <span>
                    <i />
                    Online
                  </span>
                </div>

                <ChevronDown size={15} />

              </div>

            </aside>

            {/* MAIN DASHBOARD CONTENT */}

            <main className="archit-ai-dashboard-content">

              <ChatHeader
                title="AERIX"
                isHistoryOpen={activeTab === "history"}
                onNewChat={handleNewChat}
                onToggleHistory={() =>
                  setActiveTab((previous) =>
                    previous === "history"
                      ? "chat"
                      : "history"
                  )
                }
                onClose={handleClose}
              />

              {/* STATUS */}

              <div className="archit-ai-dashboard-status">

                <span className="archit-ai-dashboard-online">
                  <i />
                  Online
                </span>

                <span className="archit-ai-dashboard-status-divider" />

                <span className="archit-ai-dashboard-powered">
                  <Sparkles size={19} />
                  Powered by Gemini AI
                </span>

              </div>

              {/* CHAT AREA */}

              <div className="archit-ai-main">

                <div className="archit-ai-message-list">

                  {!hasMessages ? (

                    <div className="archit-ai-welcome">

                      <motion.div
                        className="archit-ai-welcome-avatar"
                        initial={{
                          opacity: 0,
                          scale: 0.8,
                          y: 15,
                        }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: 0,
                        }}
                        transition={{
                          duration: 0.5,
                        }}
                      >

                        <div className="archit-ai-welcome-avatar-inner">
                          <Bot size={48} />
                        </div>

                        <span className="archit-ai-welcome-avatar-glow" />

                      </motion.div>

                      <div className="archit-ai-welcome-status">
                        <span className="archit-ai-status-dot" />
                        INTELLIGENCE ONLINE
                      </div>

                      <h2>
                        Welcome to{" "}

                        <span className="archit-ai-gradient-text">
                          Architverse!
                        </span>
                      </h2>

                      <p className="archit-ai-welcome-description">
                        I'm AERIX, Archit's personal AI assistant.
                        Ask me about his projects, skills, education
                        and professional journey.
                      </p>

                      <QuickPrompts
                        onSelect={handleQuickPrompt}
                      />

                    </div>

                  ) : (

                    <div className="archit-ai-active-conversation">

                      <div className="archit-ai-date-divider">
                        <span>Conversation</span>
                      </div>

                      {messages.map((message) => (
                        <ChatMessage
                          key={message.id}
                          message={message}
                          onSpeak={(text) =>
                            handleSpeak(
                              message.id,
                              text
                            )
                          }
                          onStop={stopAERIXSpeech}
                          isSpeaking={
                            isSpeaking &&
                            message.id ===
                              currentlySpeakingMessageId
                          }
                          isSpeechSupported={isSpeechSupported}
                        />
                      ))}

                      {isTyping && (
                        <TypingIndicator />
                      )}

                      {error && (
                        <div className="archit-ai-error">

                          <div className="archit-ai-error-content">

                            <span className="archit-ai-error-icon">
                              <RefreshCw size={16} />
                            </span>

                            <div>
                              <strong>
                                Something went wrong
                              </strong>

                              <p>{error}</p>
                            </div>

                          </div>

                          <button
                            onClick={retryLastMessage}
                            className="archit-ai-retry"
                          >
                            <RefreshCw size={14} />
                            Try again
                          </button>

                        </div>
                      )}

                    </div>
                  )}

                  <div ref={messageEndRef} />

                </div>

                {/* MESSAGE COMPOSER */}

                <div className="archit-ai-input-container">

                  <ChatInput
                    value={input}
                    onChange={handleInputChange}
                    onSend={handleSend}
                    disabled={false}
                    isListening={isListening}
                    isVoiceSupported={isVoiceSupported}
                    onVoiceToggle={handleVoiceToggle}
                    voiceError={voiceError}
                  />

                  <div className="archit-ai-input-disclaimer">

                    <span className="archit-ai-footer-dot" />

                    <ShieldCheck size={14} />

                    <span>Secure & Private</span>

                    <span className="archit-ai-disclaimer-separator">
                      |
                    </span>

                    <Zap size={14} />

                    <span>Powered by Gemini</span>

                    <span className="archit-ai-disclaimer-separator">
                      |
                    </span>

                    <Box size={14} />

                    <span>Architverse AI</span>

                  </div>

                </div>

              </div>

            </main>

          </motion.section>
        )}
      </AnimatePresence>

    </div>
  );
}