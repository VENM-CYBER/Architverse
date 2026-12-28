import {
  Sparkles,
  PanelLeftOpen,
  PanelLeftClose,
  MessageSquarePlus,
  X,
} from "lucide-react";

import { motion } from "framer-motion";

import AIAvatar from "./AIAvatar";

/* =========================================================
   PROPS
========================================================= */

interface ChatHeaderProps {
  title?: string;
  isHistoryOpen: boolean;
  onNewChat: () => void;
  onToggleHistory: () => void;
  onClose: () => void;
}

/* =========================================================
   CHAT HEADER
========================================================= */

export default function ChatHeader({
  title = "AERIX",
  isHistoryOpen,
  onNewChat,
  onToggleHistory,
  onClose,
}: ChatHeaderProps) {

  return (
    <header className="archit-ai-header">

      {/* HEADER BACKGROUND EFFECTS */}

      <div className="archit-ai-header-glow" />

      <div className="archit-ai-header-line" />

      {/* BRAND */}

      <div className="archit-ai-brand">

        <div className="archit-ai-brand-avatar">

          <AIAvatar size="small" />

          <span className="archit-ai-brand-online" />

        </div>

        <div className="archit-ai-brand-info">

          <div className="archit-ai-title-row">

            <h3>{title}</h3>

            <motion.span
              className="archit-ai-title-badge"
              animate={{
                opacity: [0.65, 1, 0.65],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles size={10} />

              <span>AI</span>

            </motion.span>

          </div>

          <div className="archit-ai-subtitle">

            <span className="archit-ai-online" />

            <span>ONLINE</span>

            <span className="archit-ai-subtitle-divider">
              ·
            </span>

            <span>
              INTELLIGENCE BY ARCHITVERSE
            </span>

          </div>

        </div>

      </div>

      {/* HEADER ACTIONS */}

      <div className="archit-ai-header-actions">

        {/* NEW CONVERSATION */}

        <motion.button
          type="button"
          className="archit-ai-header-button"
          onClick={onNewChat}
          title="New conversation"
          aria-label="Start a new conversation"
          whileHover={{
            scale: 1.06,
          }}
          whileTap={{
            scale: 0.94,
          }}
        >
          <MessageSquarePlus size={15} />

        </motion.button>

        {/* CHAT HISTORY */}

        <motion.button
          type="button"
          className={`archit-ai-header-button ${
            isHistoryOpen ? "active" : ""
          }`}
          onClick={onToggleHistory}
          title={
            isHistoryOpen
              ? "Back to chat"
              : "Chat history"
          }
          aria-label={
            isHistoryOpen
              ? "Return to chat"
              : "Open chat history"
          }
          aria-pressed={isHistoryOpen}
          whileHover={{
            scale: 1.06,
          }}
          whileTap={{
            scale: 0.94,
          }}
        >

          {isHistoryOpen ? (
            <PanelLeftClose size={15} />
          ) : (
            <PanelLeftOpen size={15} />
          )}

        </motion.button>

        {/* SEPARATOR */}

        <span className="archit-ai-header-separator" />

        {/* CLOSE ASSISTANT */}

        <motion.button
          type="button"
          className="archit-ai-header-button archit-ai-close"
          onClick={onClose}
          title="Close AERIX"
          aria-label="Close AERIX assistant"
          whileHover={{
            scale: 1.06,
            rotate: 90,
          }}
          whileTap={{
            scale: 0.94,
          }}
        >
          <X size={16} />

        </motion.button>

      </div>

    </header>
  );
}