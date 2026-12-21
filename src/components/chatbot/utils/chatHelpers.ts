/* =========================================================
   ARCHITAI — CHAT HELPERS
   IDs | Formatting | API | Message Utilities
========================================================= */

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
}

export interface ApiHistoryItem {
  role: MessageRole;
  content: string;
}

export interface ChatApiResponse {
  success?: boolean;
  reply?: string;
  response?: string;
  message?: string;
  text?: string;
  error?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

/* =========================================================
   ID GENERATOR
========================================================= */

export const createId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

/* =========================================================
   MESSAGE CREATOR
========================================================= */

export const createMessage = (
  role: MessageRole,
  content: string
): ChatMessage => ({
  id: createId(),
  role,
  content: content.trim(),
  timestamp: Date.now(),
});

/* =========================================================
   CONVERSATION CREATOR
========================================================= */

export const createConversation = (
  title = "New conversation"
): ChatConversation => {
  const now = Date.now();

  return {
    id: createId(),
    title,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
};

/* =========================================================
   GENERATE CONVERSATION TITLE
========================================================= */

export const generateConversationTitle = (
  message: string
): string => {
  const cleaned = message
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "New conversation";

  const maxLength = 38;

  return cleaned.length > maxLength
    ? `${cleaned.slice(0, maxLength).trim()}...`
    : cleaned;
};

/* =========================================================
   FORMAT TIMESTAMP
========================================================= */

export const formatMessageTime = (
  timestamp: number
): string => {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(timestamp));
};

/* =========================================================
   FORMAT CONVERSATION DATE
========================================================= */

export const formatConversationDate = (
  timestamp: number
): string => {
  const date = new Date(timestamp);
  const today = new Date();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

/* =========================================================
   EXTRACT GEMINI RESPONSE
========================================================= */

export const getApiReply = (
  data: ChatApiResponse
): string => {
  const possibleReply =
    data.reply ??
    data.response ??
    data.message ??
    data.text;

  if (
    typeof possibleReply !== "string" ||
    !possibleReply.trim()
  ) {
    throw new Error(
      data.error || "ArchitAI returned an empty response."
    );
  }

  return possibleReply.trim();
};

/* =========================================================
   API HISTORY BUILDER
========================================================= */

export const buildApiHistory = (
  messages: ChatMessage[],
  limit = 12
): ApiHistoryItem[] => {
  return messages
    .filter(
      (message) =>
        (message.role === "user" ||
          message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
    )
    .slice(-limit)
    .map((message) => ({
      role: message.role,
      content: message.content,
    }));
};

/* =========================================================
   VALIDATE MESSAGE
========================================================= */

export const isValidMessage = (
  value: unknown
): value is string => {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
};

/* =========================================================
   SAFE MESSAGE VALIDATION
========================================================= */

export const isValidChatMessage = (
  value: unknown
): value is ChatMessage => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const message = value as Partial<ChatMessage>;

  return (
    typeof message.id === "string" &&
    (message.role === "user" ||
      message.role === "assistant") &&
    typeof message.content === "string" &&
    typeof message.timestamp === "number"
  );
};

/* =========================================================
   ERROR MESSAGE
========================================================= */

export const getErrorMessage = (
  error: unknown
): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};