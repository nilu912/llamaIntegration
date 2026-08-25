import { useState, useRef, useEffect } from "react";
import { ChevronDown, Cpu, Sparkles, Server } from "lucide-react";
import { AVAILABLE_MODELS, type ModelId, type Provider } from "../types";
import { useChat } from "../context/ChatContext";

const PROVIDER_META: Record<Provider, { label: string; icon: React.ReactNode; color: string }> = {
  openai: {
    label: "OpenAI",
    icon: <Sparkles size={11} />,
    color: "var(--openai-color)",
  },
  ollama: {
    label: "Local · Ollama",
    icon: <Server size={11} />,
    color: "var(--ollama-color)",
  },
};

const groupedModels = AVAILABLE_MODELS.reduce<Record<Provider, typeof AVAILABLE_MODELS>>(
  (acc, m) => {
    acc[m.provider].push(m);
    return acc;
  },
  { openai: [], ollama: [] }
);

export default function ModelSelector() {
  const { selectedModel, setSelectedModel } = useChat();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = AVAILABLE_MODELS.find((m) => m.id === selectedModel);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div className="model-selector" ref={ref}>
      <button
        className="model-trigger"
        onClick={() => setOpen((o) => !o)}
        title="Select model"
      >
        <Cpu size={14} />
        <span>{current?.label ?? selectedModel}</span>
        {current && (
          <span
            className="trigger-badge"
            style={{ color: PROVIDER_META[current.provider].color }}
          >
            {PROVIDER_META[current.provider].icon}
          </span>
        )}
        <ChevronDown size={13} className={open ? "rotate-180" : ""} />
      </button>

      {open && (
        <div className="model-dropdown">
          {(Object.keys(groupedModels) as Provider[]).map((provider) => (
            <div key={provider} className="model-group">
              {/* Group header */}
              <div
                className="model-group-header"
                style={{ color: PROVIDER_META[provider].color }}
              >
                {PROVIDER_META[provider].icon}
                <span>{PROVIDER_META[provider].label}</span>
              </div>

              {/* Models in group */}
              {groupedModels[provider].map((m) => (
                <button
                  key={m.id}
                  className={`model-option ${m.id === selectedModel ? "active" : ""}`}
                  onClick={() => {
                    setSelectedModel(m.id as ModelId);
                    setOpen(false);
                  }}
                >
                  <span className="model-option-label">{m.label}</span>
                  <span className="model-option-desc">{m.description}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
