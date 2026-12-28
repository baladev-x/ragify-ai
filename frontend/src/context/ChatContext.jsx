
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

const ChatContext = createContext(null);

// Get conversations belonging to a specific user
function loadConversations(userId) {
  if (!userId) return [];

  try {
    const saved = localStorage.getItem(
      `ragify_conversations_${userId}`
    );

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to load conversations:", error);
    return [];
  }
}

export function ChatProvider({ children }) {
  const { user } = useAuth();

  const userId = user?.id || null;

  const [chatData, setChatData] = useState({
    ownerId: null,
    conversations: [],
  });

  const [activeChatId, setActiveChatId] = useState(null);

  // Load conversations whenever authenticated user changes
  useEffect(() => {
    setActiveChatId(null);

    if (!userId) {
      setChatData({
        ownerId: null,
        conversations: [],
      });

      return;
    }

    setChatData({
      ownerId: userId,
      conversations: loadConversations(userId),
    });
  }, [userId]);

  // Save conversations only for their owner
  useEffect(() => {
    if (!userId || chatData.ownerId !== userId) {
      return;
    }

    try {
      localStorage.setItem(
        `ragify_conversations_${userId}`,
        JSON.stringify(chatData.conversations)
      );
    } catch (error) {
      console.error("Failed to save conversations:", error);
    }
  }, [userId, chatData]);

  // Prevent displaying previous user's conversations
  const conversations =
    chatData.ownerId === userId
      ? chatData.conversations
      : [];

  // Create new chat
  const createChat = () => {
    if (!userId || chatData.ownerId !== userId) {
      return null;
    }

    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      isPinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setChatData((previous) => {
      if (previous.ownerId !== userId) {
        return previous;
      }

      return {
        ...previous,
        conversations: [
          newChat,
          ...previous.conversations,
        ],
      };
    });

    setActiveChatId(newChat.id);

    return newChat.id;
  };

  // Select chat
  const selectChat = (chatId) => {
    if (!conversations.some((chat) => chat.id === chatId)) {
      return;
    }

    setActiveChatId(chatId);
  };

  // Add message
  const addMessageToChat = (chatId, message) => {
    if (!chatId || !userId) return;

    setChatData((previous) => {
      if (previous.ownerId !== userId) {
        return previous;
      }

      return {
        ...previous,
        conversations: previous.conversations.map((chat) => {
          if (chat.id !== chatId) return chat;

          const messages = [
            ...chat.messages,
            message,
          ];

          const firstUserMessage = messages.find(
            (item) => item.role === "user"
          );

          return {
            ...chat,
            messages,
            title:
              chat.title === "New Chat" && firstUserMessage
                ? firstUserMessage.content.slice(0, 40)
                : chat.title,
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    });
  };

  // Update message (regenerate / feedback)
  const updateMessageInChat = (
    chatId,
    messageIndex,
    updatedMessage
  ) => {
    if (!chatId || !userId) return;

    setChatData((previous) => {
      if (previous.ownerId !== userId) {
        return previous;
      }

      return {
        ...previous,
        conversations: previous.conversations.map((chat) => {
          if (chat.id !== chatId) return chat;

          const messages = [...chat.messages];

          if (
            messageIndex < 0 ||
            messageIndex >= messages.length
          ) {
            return chat;
          }

          messages[messageIndex] = {
            ...messages[messageIndex],
            ...updatedMessage,
          };

          return {
            ...chat,
            messages,
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    });
  };

  // Pin / Unpin chat
  const togglePin = (chatId) => {
    if (!userId) return;

    setChatData((previous) => {
      if (previous.ownerId !== userId) return previous;

      return {
        ...previous,
        conversations: previous.conversations.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                isPinned: !chat.isPinned,
              }
            : chat
        ),
      };
    });
  };

  // Rename chat
  const renameChat = (chatId, newTitle) => {
    const title = newTitle.trim();

    if (!title || !userId) return;

    setChatData((previous) => {
      if (previous.ownerId !== userId) return previous;

      return {
        ...previous,
        conversations: previous.conversations.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                title,
                updatedAt: new Date().toISOString(),
              }
            : chat
        ),
      };
    });
  };

  // Delete chat
  const deleteChat = (chatId) => {
    if (!userId) return;

    setChatData((previous) => {
      if (previous.ownerId !== userId) return previous;

      return {
        ...previous,
        conversations: previous.conversations.filter(
          (chat) => chat.id !== chatId
        ),
      };
    });

    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  // Get active chat
  const activeChat =
    conversations.find(
      (chat) => chat.id === activeChatId
    ) || null;

  const value = {
    conversations,
    activeChat,
    activeChatId,
    createChat,
    selectChat,
    addMessageToChat,
    updateMessageInChat,
    togglePin,
    renameChat,
    deleteChat,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error(
      "useChat must be used inside ChatProvider"
    );
  }

  return context;
}
