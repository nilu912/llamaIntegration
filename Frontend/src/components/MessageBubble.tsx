import { User, Bot, Copy, Check } from "lucide-react";
import { useState } from "react";
import type { Message } from "../types";
import { getModelDef } from "../types";

interface Props {
  message: Message;
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* Minimal markdown-like renderer: bold, inline code, code blocks */
function renderContent(text: string): React.ReactNode {
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={key++}>
          {renderInline(text.slice(lastIndex, match.index))}
        </span>
      );
    }
    parts.push(
      <pre key={key++} className="code-block">
        {match[2] && (
          <span className="code-lang">{match[1] || "code"}</span>
        )}
        <code>{match[2]}</code>
      </pre>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(
      <span key={key++}>{renderInline(text.slice(lastIndex))}</span>
    );
  }

  return <>{parts}</>;
}

function renderInline(text: string): React.ReactNode {
  // split by inline code `...`
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    // bold **...**
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((bp, j) => {
      if (bp.startsWith("**") && bp.endsWith("**")) {
        return <strong key={j}>{bp.slice(2, -2)}</strong>;
      }
      return bp;
    });
  });
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      <div className="message-avatar">
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div className="message-body">
        <div className="message-header">
          <span className="message-sender">{isUser ? "You" : "Assistant"}</span>
          {message.model && (() => {
            const def = getModelDef(message.model);
            const isOpenAI = def?.provider === "openai";
            return (
              <span
                className="message-model"
                style={isOpenAI ? {
                  color: "var(--openai-color)",
                  background: "rgba(16,163,127,0.1)",
                  borderColor: "rgba(16,163,127,0.3)",
                } : undefined}
              >
                {def?.label ?? message.model}
              </span>
            );
          })()}
          <span className="message-time">{formatTime(message.timestamp)}</span>
        </div>

        <div className="message-content">
          {renderContent(message.content)}
        </div>

        <button className="copy-btn" onClick={copy} title="Copy message">
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>
    </div>
  );
}
