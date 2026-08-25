import { useRef, useState, type KeyboardEvent } from "react";
import { SendHorizonal, Square } from "lucide-react";
import { useChat } from "../context/ChatContext";
import ModelSelector from "./ModelSelector";

export default function InputBar() {
  const { sendPrompt, isLoading } = useChat();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    setValue("");
    // reset height
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    await sendPrompt(trimmed);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  };

  return (
    <div className="input-area">
      <div className="input-bar">
        <textarea
          ref={textareaRef}
          className="chat-input"
          placeholder="Message NexusAI… (Shift+Enter for new line)"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          rows={1}
          disabled={isLoading}
        />
        <div className="input-actions">
          <ModelSelector />
          <button
            className={`send-btn ${isLoading ? "loading" : ""}`}
            onClick={handleSubmit}
            disabled={!value.trim() && !isLoading}
            title={isLoading ? "Generating…" : "Send message"}
          >
            {isLoading ? <Square size={16} /> : <SendHorizonal size={16} />}
          </button>
        </div>
      </div>
      <p className="input-hint">
        AI can make mistakes. Verify important info.
      </p>
    </div>
  );
}
