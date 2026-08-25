import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Conversation, Message, ModelId } from "../types";
import { sendMessage } from "../api/chat";

/* ─── helpers ─────────────────────────────────────────── */
function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function buildTitle(content: string): string {
  return content.length > 40 ? content.slice(0, 40) + "…" : content;
}

/* ─── context shape ────────────────────────────────────── */
interface ChatContextValue {
  conversations: Conversation[];
  activeId: string | null;
  activeConversation: Conversation | null;
  isLoading: boolean;
  error: string | null;
  selectedModel: ModelId;
  setSelectedModel: (model: ModelId) => void;
  createConversation: () => string;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  sendPrompt: (prompt: string) => Promise<void>;
  clearError: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

/* ─── provider ─────────────────────────────────────────── */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelId>("llama3.2");

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  /* create a new blank conversation and return its id */
  const createConversation = useCallback((): string => {
    const newConv: Conversation = {
      id: makeId(),
      title: "New Chat",
      messages: [],
      model: selectedModel,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newConv.id);
    return newConv.id;
  }, [selectedModel]);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
    setError(null);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
      }
    },
    [activeId]
  );

  const sendPrompt = useCallback(
    async (prompt: string) => {
      if (!prompt.trim()) return;

      /* make sure there's an active conversation */
      let convId = activeId;
      if (!convId) {
        convId = makeId();
        const newConv: Conversation = {
          id: convId,
          title: buildTitle(prompt),
          messages: [],
          model: selectedModel,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(convId);
      }

      const userMsg: Message = {
        id: makeId(),
        role: "user",
        content: prompt,
        timestamp: new Date(),
      };

      /* append user message */
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                title: c.messages.length === 0 ? buildTitle(prompt) : c.title,
                messages: [...c.messages, userMsg],
                updatedAt: new Date(),
              }
            : c
        )
      );

      setIsLoading(true);
      setError(null);

      try {
        // grab history before the user message we just appended
        const history = conversations
          .find((c) => c.id === convId)
          ?.messages.slice(0, -1) ?? [];

        const data = await sendMessage(prompt, selectedModel, history);

        const assistantMsg: Message = {
          id: makeId(),
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
          model: data.model,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: [...c.messages, assistantMsg],
                  updatedAt: new Date(),
                }
              : c
          )
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [activeId, selectedModel]
  );

  const clearError = useCallback(() => setError(null), []);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeId,
        activeConversation,
        isLoading,
        error,
        selectedModel,
        setSelectedModel,
        createConversation,
        selectConversation,
        deleteConversation,
        sendPrompt,
        clearError,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

/* ─── hook ─────────────────────────────────────────────── */
export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
