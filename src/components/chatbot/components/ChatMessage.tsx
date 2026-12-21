import {
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { motion } from "framer-motion";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import {
  Bot,
  Check,
  Copy,
  Volume2,
  Square,
  UserRound,
  Sparkles,
} from "lucide-react";

import type { ChatMessage as ChatMessageData } from "../utils/chatHelpers";

import "highlight.js/styles/github-dark.css";

interface ChatMessageProps {
  message: ChatMessageData;
  onSpeak?: (text: string) => void;
  onStop?: () => void;
  isSpeaking?: boolean;
  isSpeechSupported?: boolean;
}

/* =========================================================
   TIME FORMAT
========================================================= */

function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(timestamp);
}

/* =========================================================
   EXTRACT CODE TEXT
========================================================= */

function extractText(children: ReactNode): string {
  if (typeof children === "string") return children;

  if (typeof children === "number") {
    return String(children);
  }

  if (Array.isArray(children)) {
    return children.map(extractText).join("");
  }

  if (
    typeof children === "object" &&
    children !== null &&
    "props" in children
  ) {
    return extractText(
      (children.props as { children?: ReactNode }).children
    );
  }

  return "";
}

/* =========================================================
   CLIPBOARD HELPER
========================================================= */

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (
      navigator.clipboard &&
      window.isSecureContext
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continue to fallback.
  }

  try {
    const textarea = document.createElement("textarea");

    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const successful = document.execCommand("copy");

    document.body.removeChild(textarea);

    return successful;
  } catch (error) {
    console.error("Clipboard operation failed:", error);
    return false;
  }
}

/* =========================================================
   CHAT MESSAGE
========================================================= */

export default function ChatMessage({
  message,
  onSpeak,
  onStop,
  isSpeaking = false,
  isSpeechSupported = false,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const isUser = message.role === "user";

  /* =======================================================
     COPY COMPLETE MESSAGE
  ======================================================= */

  const copyText = async (text: string) => {
    const success = await writeToClipboard(text);

    if (!success) {
      console.error("Unable to copy message.");
      return;
    }

    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  /* =======================================================
     COPY CODE BLOCK
  ======================================================= */

  const copyCode = async (code: string, id: string) => {
    const success = await writeToClipboard(code);

    if (!success) {
      console.error("Unable to copy code.");
      return;
    }

    setCopiedCode(id);

    window.setTimeout(() => {
      setCopiedCode((current) =>
        current === id ? null : current
      );
    }, 1800);
  };

  /* =======================================================
     VOICE ACTION
  ======================================================= */

  const handleVoiceAction = () => {
    if (isSpeaking) {
      onStop?.();
      return;
    }

    onSpeak?.(message.content);
  };

  /* =======================================================
     MARKDOWN COMPONENTS
  ======================================================= */

  const components = {
    pre: ({ children, ...props }: ComponentProps<"pre">) => {
      const codeElement = Array.isArray(children)
        ? children.find(
            (child) =>
              typeof child === "object" &&
              child !== null &&
              "props" in child
          )
        : children;

      const codeProps =
        typeof codeElement === "object" &&
        codeElement !== null &&
        "props" in codeElement
          ? (codeElement.props as {
              className?: string;
              children?: ReactNode;
            })
          : undefined;

      const language =
        codeProps?.className
          ?.match(/language-(\w+)/)?.[1] || "code";

      const codeText = extractText(
        codeProps?.children ?? children
      ).replace(/\n$/, "");

      const codeId = `${message.id}-${language}-${codeText.length}`;

      return (
        <div className="archit-ai-code-wrapper">

          <div className="archit-ai-code-toolbar">

            <div className="archit-ai-code-language">
              <span className="archit-ai-code-language-dot" />
              {language.toUpperCase()}
            </div>

            <button
              type="button"
              onClick={() => void copyCode(codeText, codeId)}
              aria-label="Copy code"
              title="Copy code"
            >
              {copiedCode === codeId ? (
                <>
                  <Check size={13} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={13} />
                  Copy code
                </>
              )}
            </button>

          </div>

          <pre {...props}>{children}</pre>

        </div>
      );
    },

    a: ({
      children,
      ...props
    }: ComponentProps<"a">) => (
      <a
        {...props}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),

    table: ({
      children,
    }: {
      children?: ReactNode;
    }) => (
      <div className="archit-ai-table-wrapper">
        <table>{children}</table>
      </div>
    ),
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <motion.article
      className={`archit-ai-message ${
        isUser ? "user" : "assistant"
      }`}
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
      }}
      layout
    >

      {/* MESSAGE AVATAR */}

      <div className="archit-ai-message-avatar">

        {isUser ? (
          <div className="archit-ai-user-avatar">
            <UserRound size={16} />
          </div>
        ) : (
          <div className="archit-ai-assistant-avatar">
            <Bot size={17} />
          </div>
        )}

      </div>

      {/* MESSAGE CONTENT */}

      <div className="archit-ai-message-content">

        {/* MESSAGE HEADER */}

        <div className="archit-ai-message-meta">

          <span className="archit-ai-message-author">
            {isUser ? "You" : "AERIX"}
          </span>

          {!isUser && (
            <span className="archit-ai-message-ai-badge">
              <Sparkles size={9} />
              AI
            </span>
          )}

          <span className="archit-ai-message-time">
            {formatTime(message.timestamp)}
          </span>

        </div>

        {/* MESSAGE BODY */}

        <div className="archit-ai-bubble">

          {isUser ? (
            <p className="archit-ai-user-text">
              {message.content}
            </p>
          ) : (
            <div className="archit-ai-markdown">

              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={components}
              >
                {message.content}
              </ReactMarkdown>

            </div>
          )}

        </div>

        {/* MESSAGE ACTIONS */}

        {!isUser && (
          <div className="archit-ai-message-actions">

            {/* COPY RESPONSE */}

           <button
  type="button"
  onClick={() => void copyText(message.content)}
  aria-label={copied ? "Copied response" : "Copy response"}
  title={copied ? "Copied!" : "Copy response"}
  className={`archit-ai-copy-icon-button ${
    copied ? "copied" : ""
  }`}
>
  {copied ? (
    <Check size={15} />
  ) : (
    <Copy size={15} />
  )}
</button>

            {/* VOICE CONTROL */}

            {isSpeechSupported && onSpeak && (
              <motion.button
                type="button"
                onClick={handleVoiceAction}
                aria-label={
                  isSpeaking
                    ? "Stop speaking"
                    : "Read response aloud"
                }
                title={
                  isSpeaking
                    ? "Stop voice"
                    : "Read aloud"
                }
                className={`archit-ai-voice-icon-button ${
                  isSpeaking ? "speaking" : ""
                }`}
                whileHover={{
                  scale: 1.12,
                }}
                whileTap={{
                  scale: 0.9,
                }}
              >

                {isSpeaking ? (
                  <Square
                    size={12}
                    fill="currentColor"
                    strokeWidth={2}
                  />
                ) : (
                  <Volume2
                    size={15}
                    strokeWidth={2}
                  />
                )}

              </motion.button>
            )}

          </div>
        )}

      </div>

    </motion.article>
  );
}