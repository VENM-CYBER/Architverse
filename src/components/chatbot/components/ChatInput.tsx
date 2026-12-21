import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type FormEvent,
} from "react";

import {
  ArrowUp,
  Mic,
  Square,
} from "lucide-react";

import VoiceVisualizer from "./VoiceVisualizer";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;

  disabled?: boolean;

  isListening?: boolean;
  isVoiceSupported?: boolean;
  onVoiceToggle?: () => void;

  voiceError?: string | null;
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  isListening = false,
  isVoiceSupported = false,
  onVoiceToggle,
  voiceError,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* =====================================================
     COMPACT TEXTAREA AUTO RESIZE
  ===================================================== */

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "22px";

    const newHeight = Math.min(
      textarea.scrollHeight,
      100
    );

    textarea.style.height = `${newHeight}px`;
  }, [value]);

  /* =====================================================
     SEND MESSAGE
  ===================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!value.trim() || disabled) return;

    onSend();

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = "22px";
      }
    });
  };

  /* =====================================================
     KEYBOARD SHORTCUTS
  ===================================================== */

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (value.trim() && !disabled) {
        onSend();
      }
    }
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="archit-ai-input-area">

      {/* VOICE LISTENING */}

      {isListening && (
        <div
          className="archit-ai-listening-banner"
          role="status"
          aria-live="polite"
        >
          <VoiceVisualizer active />

          <span>Listening... Speak now</span>
        </div>
      )}

      {/* VOICE ERROR */}

      {voiceError && (
        <div
          className="archit-ai-voice-error"
          role="alert"
        >
          {voiceError}
        </div>
      )}

      {/* SLIM INPUT */}

      <form
        className="archit-ai-input-box"
        onSubmit={handleSubmit}
      >

        {/* MESSAGE FIELD */}

        <div className="archit-ai-textarea-wrapper">

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) =>
              onChange(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Message AERIX..."
            rows={1}
            aria-label="Message AERIX"
            autoComplete="off"
            spellCheck
            disabled={disabled}
          />

        </div>

        {/* ACTION BUTTONS */}

        <div className="archit-ai-input-controls">

          {/* MICROPHONE */}

          {isVoiceSupported && (
            <button
              type="button"
              className={`archit-ai-microphone ${
                isListening ? "active" : ""
              }`}
              onClick={onVoiceToggle}
              title={
                isListening
                  ? "Stop listening"
                  : "Voice input"
              }
              aria-label={
                isListening
                  ? "Stop voice input"
                  : "Start voice input"
              }
              aria-pressed={isListening}
              disabled={disabled}
            >
              {isListening ? (
                <Square size={16} />
              ) : (
                <Mic size={18} />
              )}
            </button>
          )}

          {/* SEND */}

          <button
            type="submit"
            className="archit-ai-send"
            disabled={!value.trim() || disabled}
            aria-label="Send message"
            title="Send message"
          >
            <ArrowUp
              size={19}
              strokeWidth={2.5}
            />
          </button>

        </div>

      </form>

      {/* MINIMAL FOOTER */}

      <div className="archit-ai-footer">
        <span className="archit-ai-footer-dot" />

        <span>
          Enter to send · Shift + Enter for a new line
        </span>
      </div>

    </div>
  );
}