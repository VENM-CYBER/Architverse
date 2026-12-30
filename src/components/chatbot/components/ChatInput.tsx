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
  const submitLockRef = useRef(false);

  const canSend = Boolean(value.trim()) && !disabled;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";

    const maxHeight = 120;
    const newHeight = Math.min(textarea.scrollHeight, maxHeight);

    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [value]);

  useEffect(() => {
    if (!disabled) {
      submitLockRef.current = false;
    }
  }, [disabled]);

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus();
    }
  }, [disabled]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSend || submitLockRef.current) return;

    submitLockRef.current = true;

    try {
      onSend();
    } finally {
      // Release the lock so the next message can be submitted.
      submitLockRef.current = false;
    }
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

      if (!canSend || submitLockRef.current) return;

      submitLockRef.current = true;

      try {
        onSend();
      } finally {
        submitLockRef.current = false;
      }
    }
  };

  const handleVoiceToggle = () => {
    if (disabled || !onVoiceToggle) return;
    onVoiceToggle();
  };

  return (
    <div className="archit-ai-input-area">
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

      {voiceError && (
        <div className="archit-ai-voice-error" role="alert">
          {voiceError}
        </div>
      )}

      <form
        className={`archit-ai-input-box ${
          isListening ? "listening" : ""
        }`}
        onSubmit={handleSubmit}
      >
        <div className="archit-ai-textarea-wrapper">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? "Listening to your voice..."
                : "Message AERIX..."
            }
            rows={1}
            aria-label="Message AERIX"
            autoComplete="off"
            spellCheck
            disabled={disabled}
          />
        </div>

        <div className="archit-ai-input-controls">
          {isVoiceSupported && (
            <button
              type="button"
              className={`archit-ai-microphone ${
                isListening ? "active" : ""
              }`}
              onClick={handleVoiceToggle}
              title={
                isListening ? "Stop listening" : "Start voice input"
              }
              aria-label={
                isListening ? "Stop voice input" : "Start voice input"
              }
              aria-pressed={isListening}
              disabled={disabled}
            >
              {isListening ? (
                <Square size={15} fill="currentColor" />
              ) : (
                <Mic size={18} />
              )}
            </button>
          )}

          <button
            type="submit"
            className={`archit-ai-send ${
              canSend ? "ready" : ""
            }`}
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
          >
            <ArrowUp size={19} strokeWidth={2.5} />
          </button>
        </div>
      </form>

      <div className="archit-ai-footer">
        <span
          className="archit-ai-footer-dot"
          aria-hidden="true"
        />
        <span>Enter to send · Shift + Enter for a new line</span>
      </div>
    </div>
  );
}