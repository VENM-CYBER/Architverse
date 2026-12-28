import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  createConversation,
  createMessage,
  generateConversationTitle,
  getApiReply,
  buildApiHistory,
  getErrorMessage,
  type ChatMessage,
  type ChatConversation,
  type ChatApiResponse,
} from "../utils/chatHelpers";

import {
  loadConversations,
  saveConversations,
  getActiveConversationId,
  setActiveConversationId,
} from "../utils/chatStorage";

/* =========================================================
   TYPES
========================================================= */

interface FailedRequest {
  conversationId: string;
  message: string;
  history: ChatMessage[];
  userMessageId: string;
}

interface UseChatReturn {
  conversations: ChatConversation[];
  activeChatId: string;
  messages: ChatMessage[];

  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;

  isTyping: boolean;
  error: string | null;

  sendMessage: (text?: string) => Promise<void>;
  retryLastMessage: () => Promise<void>;

  startNewChat: () => void;
  switchChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  removeChat: (id: string) => void;

  clearError: () => void;
}

/* =========================================================
   INITIALIZE CONVERSATIONS
========================================================= */

const initializeChats = (): ChatConversation[] => {
  const saved = loadConversations();

  if (saved.length > 0) {
    return saved;
  }

  const initialChat = createConversation();

  saveConversations([initialChat]);

  setActiveConversationId(initialChat.id);

  return [initialChat];
};

/* =========================================================
   INITIALIZE ACTIVE CHAT
========================================================= */

const initializeActiveChat = (
  conversations: ChatConversation[]
): string => {
  const savedId = getActiveConversationId();

  const exists = conversations.some(
    (chat) => chat.id === savedId
  );

  if (exists && savedId) {
    return savedId;
  }

  const firstChat = conversations[0];

  setActiveConversationId(firstChat.id);

  return firstChat.id;
};

/* =========================================================
   GENERATE REQUEST ID
========================================================= */

const generateRequestId = (): string => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
};

/* =========================================================
   HOOK
========================================================= */

export const useChat = (): UseChatReturn => {
  /* =======================================================
     STATE
  ======================================================= */

  const [conversations, setConversations] =
    useState<ChatConversation[]>(initializeChats);

  const [activeChatId, setActiveChatId] =
    useState<string>(() =>
      initializeActiveChat(conversations)
    );

  const [input, setInput] = useState("");

  const [isTyping, setIsTyping] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  /* =======================================================
     REFS
  ======================================================= */

  const abortControllerRef =
    useRef<AbortController | null>(null);

  const requestIdRef =
    useRef<string | null>(null);

  const failedRequestRef =
    useRef<FailedRequest | null>(null);

  const activeChatIdRef =
    useRef(activeChatId);

  const mountedRef = useRef(true);

  /* =======================================================
     ACTIVE MESSAGES
  ======================================================= */

  const activeConversation = conversations.find(
    (chat) => chat.id === activeChatId
  );

  const messages =
    activeConversation?.messages ?? [];

  /* =======================================================
     KEEP ACTIVE CHAT REF UPDATED
  ======================================================= */

  useEffect(() => {
    activeChatIdRef.current = activeChatId;

    setActiveConversationId(activeChatId);
  }, [activeChatId]);

  /* =======================================================
     PERSIST CONVERSATIONS
  ======================================================= */

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  /* =======================================================
     ABORT CURRENT REQUEST
  ======================================================= */

  const abortCurrentRequest = useCallback(() => {
    const controller = abortControllerRef.current;

    // Invalidate the previous request immediately.
    requestIdRef.current = null;

    abortControllerRef.current = null;

    failedRequestRef.current = null;

    if (controller) {
      controller.abort();
    }

    if (mountedRef.current) {
      setIsTyping(false);
    }
  }, []);

  /* =======================================================
     UPDATE CONVERSATION
  ======================================================= */

  const updateConversation = useCallback(
    (
      conversationId: string,
      updater: (
        conversation: ChatConversation
      ) => ChatConversation
    ) => {
      setConversations((previous) =>
        previous
          .map((conversation) =>
            conversation.id === conversationId
              ? updater(conversation)
              : conversation
          )
          .sort(
            (a, b) => b.updatedAt - a.updatedAt
          )
      );
    },
    []
  );

  /* =======================================================
     ADD MESSAGE
  ======================================================= */

  const addMessage = useCallback(
    (
      conversationId: string,
      message: ChatMessage
    ) => {
      updateConversation(
        conversationId,
        (conversation) => ({
          ...conversation,

          messages: [
            ...conversation.messages,
            message,
          ],

          updatedAt: Date.now(),
        })
      );
    },
    [updateConversation]
  );

  /* =======================================================
     EXECUTE GEMINI REQUEST
  ======================================================= */

  const executeRequest = useCallback(
    async (
      request: FailedRequest
    ): Promise<void> => {
      // Cancel any previous request.
      abortCurrentRequest();

      const controller = new AbortController();

      const requestId = generateRequestId();

      abortControllerRef.current = controller;

      requestIdRef.current = requestId;

      failedRequestRef.current = request;

      setIsTyping(true);

      setError(null);

      try {
        const response = await fetch(
          "https://architverse-aerix-backend.onrender.com/api/chat",
          {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            message: request.message,

            history: buildApiHistory(
              request.history,
              12
            ),
          }),

          signal: controller.signal,
        });

        /* =============================================
           VALIDATE RESPONSE
        ============================================= */

        let data: ChatApiResponse;

        try {
          data =
            (await response.json()) as ChatApiResponse;
        } catch {
          throw new Error(
            "The AI server returned an invalid response."
          );
        }

        if (!response.ok) {
          throw new Error(
            data.error ||
              `AI server error (${response.status}).`
          );
        }

        /* =============================================
           GET AI REPLY
        ============================================= */

        const reply = getApiReply(data);

        if (!reply || !reply.trim()) {
          throw new Error(
            "AERIX returned an empty response. Please try again."
          );
        }

        /* =============================================
           CHECK REQUEST VALIDITY
        ============================================= */

        if (
          requestIdRef.current !== requestId ||
          controller.signal.aborted
        ) {
          return;
        }

        /* =============================================
           CREATE ASSISTANT MESSAGE
        ============================================= */

        const assistantMessage = createMessage(
          "assistant",
          reply
        );

        addMessage(
          request.conversationId,
          assistantMessage
        );

        failedRequestRef.current = null;
      } catch (err) {
        if (
          controller.signal.aborted ||
          requestIdRef.current !== requestId
        ) {
          return;
        }

        console.error(
          "AERIX chat request failed:",
          err
        );

        setError(getErrorMessage(err));

        // Keep the request available for retry.
        failedRequestRef.current = request;
      } finally {
        if (requestIdRef.current === requestId) {
          requestIdRef.current = null;

          abortControllerRef.current = null;

          if (mountedRef.current) {
            setIsTyping(false);
          }
        }
      }
    },
    [abortCurrentRequest, addMessage]
  );

  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const sendMessage = useCallback(
    async (text?: string) => {
      const messageText = (
        text ?? input
      ).trim();

      // Ignore empty messages.
      if (!messageText) {
        return;
      }

      // Prevent duplicate submissions.
      if (requestIdRef.current !== null) {
        return;
      }

      const conversationId =
        activeChatIdRef.current;

      const conversation = conversations.find(
        (chat) => chat.id === conversationId
      );

      if (!conversation) {
        return;
      }

      /* =============================================
         SAVE PREVIOUS MESSAGES
      ============================================= */

      const previousMessages = [
        ...conversation.messages,
      ];

      /* =============================================
         CREATE USER MESSAGE
      ============================================= */

      const userMessage = createMessage(
        "user",
        messageText
      );

      const isFirstMessage =
        previousMessages.length === 0;

      /* =============================================
         UPDATE CONVERSATION
      ============================================= */

      updateConversation(
        conversationId,
        (current) => ({
          ...current,

          title: isFirstMessage
            ? generateConversationTitle(messageText)
            : current.title,

          messages: [
            ...current.messages,
            userMessage,
          ],

          updatedAt: Date.now(),
        })
      );

      /* =============================================
         RESET INPUT
      ============================================= */

      setInput("");

      setError(null);

      /* =============================================
         PREPARE REQUEST
      ============================================= */

      const request: FailedRequest = {
        conversationId,

        message: messageText,

        history: previousMessages,

        userMessageId: userMessage.id,
      };

      await executeRequest(request);
    },
    [
      input,
      conversations,
      updateConversation,
      executeRequest,
    ]
  );

  /* =======================================================
     RETRY FAILED MESSAGE
  ======================================================= */

  const retryLastMessage = useCallback(
    async () => {
      const failedRequest =
        failedRequestRef.current;

      if (!failedRequest) {
        return;
      }

      if (requestIdRef.current !== null) {
        return;
      }

      if (
        failedRequest.conversationId !==
        activeChatIdRef.current
      ) {
        return;
      }

      setError(null);

      await executeRequest(failedRequest);
    },
    [executeRequest]
  );

  /* =======================================================
     START NEW CHAT
  ======================================================= */

  const startNewChat = useCallback(() => {
    abortCurrentRequest();

    const newConversation = createConversation();

    setConversations((previous) => [
      newConversation,
      ...previous,
    ]);

    setActiveChatId(newConversation.id);

    activeChatIdRef.current =
      newConversation.id;

    setActiveConversationId(newConversation.id);

    setInput("");

    setError(null);
  }, [abortCurrentRequest]);

  /* =======================================================
     SWITCH CHAT
  ======================================================= */

  const switchChat = useCallback(
    (id: string) => {
      const exists = conversations.some(
        (chat) => chat.id === id
      );

      if (
        !exists ||
        id === activeChatIdRef.current
      ) {
        return;
      }

      abortCurrentRequest();

      setActiveChatId(id);

      activeChatIdRef.current = id;

      setActiveConversationId(id);

      setInput("");

      setError(null);
    },
    [conversations, abortCurrentRequest]
  );

  /* =======================================================
     RENAME CHAT
  ======================================================= */

  const renameChat = useCallback(
    (id: string, title: string) => {
      const cleanTitle = title.trim();

      if (!cleanTitle) {
        return;
      }

      updateConversation(
        id,
        (conversation) => ({
          ...conversation,

          title: cleanTitle.slice(0, 60),

          updatedAt: Date.now(),
        })
      );
    },
    [updateConversation]
  );

  /* =======================================================
     DELETE CHAT
  ======================================================= */

  const removeChat = useCallback(
    (id: string) => {
      const isActive =
        id === activeChatIdRef.current;

      if (isActive) {
        abortCurrentRequest();
      }

      const remaining = conversations.filter(
        (chat) => chat.id !== id
      );

      /* =============================================
         CREATE NEW CHAT IF NONE REMAIN
      ============================================= */

      if (remaining.length === 0) {
        const newConversation = createConversation();

        setConversations([newConversation]);

        setActiveChatId(newConversation.id);

        activeChatIdRef.current =
          newConversation.id;

        setActiveConversationId(newConversation.id);
      } else {
        setConversations(remaining);

        /* =========================================
           SWITCH IF ACTIVE CHAT WAS DELETED
        ========================================= */

        if (isActive) {
          const nextChat = remaining[0];

          setActiveChatId(nextChat.id);

          activeChatIdRef.current = nextChat.id;

          setActiveConversationId(nextChat.id);
        }
      }

      setError(null);

      setInput("");
    },
    [conversations, abortCurrentRequest]
  );

  /* =======================================================
     CLEAR ERROR
  ======================================================= */

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =======================================================
     COMPONENT CLEANUP
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      requestIdRef.current = null;

      failedRequestRef.current = null;

      const controller = abortControllerRef.current;

      abortControllerRef.current = null;

      controller?.abort();
    };
  }, []);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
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
  };
};

export default useChat;