import {
  Sparkles,
  PanelLeftOpen,
  PanelLeftClose,
  MessageSquarePlus,
  X,
} from "lucide-react";

import { motion } from "framer-motion";
import AIAvatar from "./AIAvatar";

interface ChatHeaderProps {
  title?: string;
  isHistoryOpen: boolean;
  onNewChat: () => void;
  onToggleHistory: () => void;
  onClose: () => void;
}

export default function ChatHeader({
  title = "AERIX",
  isHistoryOpen,
  onNewChat,
  onToggleHistory,
  onClose,
}: ChatHeaderProps) {
  return (
    <header className="archit-ai-header">
      <div className="archit-ai-header-glow" />
      <div className="archit-ai-header-line" />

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
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles size={9} />
              AI
            </motion.span>
          </div>

          <div className="archit-ai-subtitle">
            <span className="archit-ai-online" />
            <span>ONLINE</span>
            <span className="archit-ai-subtitle-divider">·</span>
            <span>INTELLIGENCE BY ARCHITVERSE</span>
          </div>
        </div>
      </div>

      <div className="archit-ai-header-actions">
        <motion.button
          type="button"
          className="archit-ai-header-button"
          onClick={onNewChat}
          title="New conversation"
          aria-label="Start a new conversation"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
        >
          <MessageSquarePlus size={14} />
        </motion.button>

        <motion.button
          type="button"
          className={`archit-ai-header-button ${
            isHistoryOpen ? "active" : ""
          }`}
          onClick={onToggleHistory}
          title="Chat history"
          aria-label={
            isHistoryOpen ? "Close history" : "Open chat history"
          }
          aria-pressed={isHistoryOpen}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
        >
          {isHistoryOpen ? (
            <PanelLeftClose size={14} />
          ) : (
            <PanelLeftOpen size={14} />
          )}
        </motion.button>

        <span className="archit-ai-header-separator" />

        <motion.button
          type="button"
          className="archit-ai-header-button archit-ai-close"
          onClick={onClose}
          title="Close AERIX"
          aria-label="Close AERIX assistant"
          whileHover={{ scale: 1.05, rotate: 90 }}
          whileTap={{ scale: 0.94 }}
        >
          <X size={15} />
        </motion.button>
      </div>
    </header>
  );
}