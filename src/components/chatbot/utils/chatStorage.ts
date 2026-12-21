/* =========================================================
   ARCHITAI — CHAT STORAGE
   Multiple Conversations | Persistence | Migration
========================================================= */

import {
  createConversation,
  createId,
  isValidChatMessage,
  type ChatConversation,
  type ChatMessage,
} from "./chatHelpers";

/* =========================================================
   STORAGE KEYS
========================================================= */

export const CHAT_STORAGE_KEY =
  "archit-ai-conversations";

export const LEGACY_CHAT_STORAGE_KEY =
  "archit-ai-conversation";

export const ACTIVE_CHAT_KEY =
  "archit-ai-active-conversation";

/* =========================================================
   STORAGE AVAILABILITY
========================================================= */

const isStorageAvailable = (): boolean => {
  try {
    return typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
};

/* =========================================================
   SAFE JSON PARSER
========================================================= */

const parseJSON = <T>(
  value: string | null,
  fallback: T
): T => {
  if (!value) return fallback;

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

/* =========================================================
   VALIDATE CONVERSATION
========================================================= */

const isValidConversation = (
  value: unknown
): value is ChatConversation => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const conversation =
    value as Partial<ChatConversation>;

  return (
    typeof conversation.id === "string" &&
    typeof conversation.title === "string" &&
    Array.isArray(conversation.messages) &&
    typeof conversation.createdAt === "number" &&
    typeof conversation.updatedAt === "number" &&
    conversation.messages.every(isValidChatMessage)
  );
};

/* =========================================================
   NORMALIZE CONVERSATION
========================================================= */

const normalizeConversation = (
  conversation: ChatConversation
): ChatConversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => ({
    ...message,
    content: message.content.trim(),
  })),
});

/* =========================================================
   LEGACY DATA MIGRATION
========================================================= */

const migrateLegacyChat = (): ChatConversation | null => {
  if (!isStorageAvailable()) return null;

  try {
    const legacyData = localStorage.getItem(
      LEGACY_CHAT_STORAGE_KEY
    );

    if (!legacyData) return null;

    const parsed = parseJSON<unknown>(
      legacyData,
      null
    );

    if (!Array.isArray(parsed)) {
      return null;
    }

    const validMessages: ChatMessage[] = parsed
      .filter(isValidChatMessage)
      .map((message) => ({
        ...message,
        content: message.content.trim(),
      }));

    if (validMessages.length === 0) {
      return null;
    }

    const firstUserMessage = validMessages.find(
      (message) => message.role === "user"
    );

    const title = firstUserMessage
      ? firstUserMessage.content
          .replace(/\s+/g, " ")
          .slice(0, 38)
      : "Previous conversation";

    const timestamps = validMessages.map(
      (message) => message.timestamp
    );

    const conversation: ChatConversation = {
      id: createId(),
      title:
        title.length >= 38
          ? `${title.slice(0, 35)}...`
          : title,
      messages: validMessages,
      createdAt: Math.min(...timestamps),
      updatedAt: Math.max(...timestamps),
    };

    return conversation;
  } catch (error) {
    console.error(
      "ArchitAI: Legacy migration failed.",
      error
    );

    return null;
  }
};

/* =========================================================
   SAVE CONVERSATIONS
========================================================= */

export const saveConversations = (
  conversations: ChatConversation[]
): boolean => {
  if (!isStorageAvailable()) return false;

  try {
    localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify(conversations)
    );

    return true;
  } catch (error) {
    console.error(
      "ArchitAI: Unable to save conversations.",
      error
    );

    return false;
  }
};

/* =========================================================
   LOAD CONVERSATIONS
========================================================= */

export const loadConversations = (): ChatConversation[] => {
  if (!isStorageAvailable()) return [];

  try {
    const savedData = localStorage.getItem(
      CHAT_STORAGE_KEY
    );

    if (savedData) {
      const parsed = parseJSON<unknown>(
        savedData,
        []
      );

      if (Array.isArray(parsed)) {
        return parsed
          .filter(isValidConversation)
          .map(normalizeConversation)
          .sort(
            (a, b) => b.updatedAt - a.updatedAt
          );
      }
    }

    /* Migrate existing conversation */

    const legacyConversation = migrateLegacyChat();

    if (legacyConversation) {
      const conversations = [legacyConversation];

      saveConversations(conversations);

      localStorage.setItem(
        ACTIVE_CHAT_KEY,
        legacyConversation.id
      );

      return conversations;
    }

    return [];
  } catch (error) {
    console.error(
      "ArchitAI: Unable to load conversations.",
      error
    );

    return [];
  }
};

/* =========================================================
   DELETE A CONVERSATION
========================================================= */

export const deleteConversation = (
  conversationId: string
): ChatConversation[] => {
  const conversations = loadConversations();

  const updatedConversations = conversations.filter(
    (conversation) => conversation.id !== conversationId
  );

  saveConversations(updatedConversations);

  const activeId = getActiveConversationId();

  if (activeId === conversationId) {
    setActiveConversationId(
      updatedConversations[0]?.id ?? null
    );
  }

  return updatedConversations;
};

/* =========================================================
   ACTIVE CONVERSATION
========================================================= */

export const getActiveConversationId = (): string | null => {
  if (!isStorageAvailable()) return null;

  try {
    return localStorage.getItem(ACTIVE_CHAT_KEY);
  } catch {
    return null;
  }
};

export const setActiveConversationId = (
  conversationId: string | null
): void => {
  if (!isStorageAvailable()) return;

  try {
    if (conversationId) {
      localStorage.setItem(
        ACTIVE_CHAT_KEY,
        conversationId
      );
    } else {
      localStorage.removeItem(ACTIVE_CHAT_KEY);
    }
  } catch (error) {
    console.error(
      "ArchitAI: Unable to update active conversation.",
      error
    );
  }
};

/* =========================================================
   CREATE NEW CONVERSATION
========================================================= */

export const createNewConversation = (): ChatConversation => {
  return createConversation();
};

/* =========================================================
   UPDATE CONVERSATION
========================================================= */

export const updateConversation = (
  conversationId: string,
  updates: Partial<
    Pick<ChatConversation, "title" | "messages">
  >
): ChatConversation[] => {
  const conversations = loadConversations();

  const updatedConversations = conversations.map(
    (conversation) => {
      if (conversation.id !== conversationId) {
        return conversation;
      }

      return {
        ...conversation,
        ...updates,
        updatedAt: Date.now(),
      };
    }
  );

  saveConversations(updatedConversations);

  return updatedConversations.sort(
    (a, b) => b.updatedAt - a.updatedAt
  );
};

/* =========================================================
   CLEAR ALL CONVERSATIONS
========================================================= */

export const clearAllConversations = (): void => {
  if (!isStorageAvailable()) return;

  try {
    localStorage.removeItem(CHAT_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_CHAT_KEY);

    /* Keep legacy data intact until migration is verified. */
  } catch (error) {
    console.error(
      "ArchitAI: Unable to clear conversations.",
      error
    );
  }
};