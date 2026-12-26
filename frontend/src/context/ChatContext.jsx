
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ChatContext = createContext(null);

const STORAGE_KEY = "ragify_conversations";

function loadConversations() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(loadConversations);
  const [activeChatId, setActiveChatId] = useState(null);

  // Persist conversations
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(conversations)
    );
  }, [conversations]);

  // Create new chat
  const createChat = () => {
    const newChat = {
      id: crypto.randomUUID(),
      title: "New Chat",
      messages: [],
      isPinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setConversations((previous) => [
      newChat,
      ...previous,
    ]);

    setActiveChatId(newChat.id);

    return newChat.id;
  };

  // Select chat
  const selectChat = (chatId) => {
    setActiveChatId(chatId);
  };

  // Add message
  const addMessageToChat = (chatId, message) => {
    if (!chatId) return;

    setConversations((previous) =>
      previous.map((chat) => {
        if (chat.id !== chatId) return chat;

        const messages = [...chat.messages, message];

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
      })
    );
  };

  // Update an existing message (used for regenerate and feedback)
  const updateMessageInChat = (chatId, messageIndex, updatedMessage) => {
    if (!chatId) return;

    setConversations((previous) =>
      previous.map((chat) => {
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
      })
    );
  };

  // Pin / Unpin chat
  const togglePin = (chatId) => {
    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              isPinned: !chat.isPinned,
            }
          : chat
      )
    );
  };

  // Rename chat
  const renameChat = (chatId, newTitle) => {
    const title = newTitle.trim();

    if (!title) return;

    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? { ...chat, title }
          : chat
      )
    );
  };

  // Delete chat
  const deleteChat = (chatId) => {
    setConversations((previous) =>
      previous.filter((chat) => chat.id !== chatId)
    );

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
