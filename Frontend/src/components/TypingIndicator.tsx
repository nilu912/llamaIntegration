import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="message-row assistant">
      <div className="message-avatar">
        <Bot size={16} />
      </div>
      <div className="message-body">
        <div className="message-header">
          <span className="message-sender">Assistant</span>
        </div>
        <div className="typing-indicator">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
