import { MessageSquarePlus, Trash2, MessageSquare, Bot } from "lucide-react";
import { useChat } from "../context/ChatContext";
import type { Conversation } from "../types";

function formatTime(date: Date): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

interface ConvItemProps {
  conv: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function ConvItem({ conv, isActive, onSelect, onDelete }: ConvItemProps) {
  return (
    <div
      className={`conv-item ${isActive ? "active" : ""}`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
    >
      <MessageSquare size={15} className="conv-icon" />
      <div className="conv-info">
        <span className="conv-title">{conv.title}</span>
        <span className="conv-meta">
          {conv.messages.length} msg · {formatTime(conv.updatedAt)}
        </span>
      </div>
      <button
        className="conv-delete"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        title="Delete conversation"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

export default function Sidebar() {
  const { conversations, activeId, createConversation, selectConversation, deleteConversation } =
    useChat();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <Bot size={22} className="logo-icon" />
        <span className="logo-text">NexusAI</span>
      </div>

      {/* New chat button */}
      <button className="new-chat-btn" onClick={createConversation}>
        <MessageSquarePlus size={16} />
        New Chat
      </button>

      {/* Conversation list */}
      <div className="conv-list">
        {conversations.length === 0 ? (
          <p className="conv-empty">No conversations yet</p>
        ) : (
          conversations.map((conv) => (
            <ConvItem
              key={conv.id}
              conv={conv}
              isActive={conv.id === activeId}
              onSelect={() => selectConversation(conv.id)}
              onDelete={() => deleteConversation(conv.id)}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <span className="footer-text">Powered by Ollama</span>
      </div>
    </aside>
  );
}
