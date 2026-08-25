import { useEffect, useRef } from "react";
import { Sparkles, Zap, Code2, BookOpen } from "lucide-react";
import { useChat } from "../context/ChatContext";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import InputBar from "./InputBar";

const SUGGESTIONS = [
  {
    icon: <Sparkles size={18} />,
    title: "Creative writing",
    prompt: "Write a short story about an astronaut who discovers a hidden world inside a black hole.",
  },
  {
    icon: <Code2 size={18} />,
    title: "Code review",
    prompt: "Review this TypeScript function and suggest improvements for readability and performance.",
  },
  {
    icon: <Zap size={18} />,
    title: "Quick summary",
    prompt: "Explain quantum entanglement in simple terms a 12-year-old would understand.",
  },
  {
    icon: <BookOpen size={18} />,
    title: "Study help",
    prompt: "Create a 7-day study plan for learning React with TypeScript from scratch.",
  },
];

function EmptyState() {
  const { sendPrompt } = useChat();

  return (
    <div className="empty-state">
      <div className="empty-glow" />
      <h1 className="empty-title">
        What can I help you with?
      </h1>
      <p className="empty-sub">
        Powered by local LLMs — your data stays private.
      </p>

      <div className="suggestions-grid">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            className="suggestion-card"
            onClick={() => sendPrompt(s.prompt)}
          >
            <span className="suggestion-icon">{s.icon}</span>
            <span className="suggestion-title">{s.title}</span>
            <span className="suggestion-prompt">{s.prompt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ChatWindow() {
  const { activeConversation, isLoading, error, clearError } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = activeConversation?.messages ?? [];

  /* auto-scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <span className="chat-header-title">
            {activeConversation?.title ?? "NexusAI"}
          </span>
          {activeConversation && (
            <span className="chat-header-sub">
              {messages.length} message{messages.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="status-dot" title="Backend connected" />
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
          </>
        )}

        {/* Error toast */}
        {error && (
          <div className="error-toast">
            <span>⚠ {error}</span>
            <button onClick={clearError}>✕</button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <InputBar />
    </div>
  );
}
