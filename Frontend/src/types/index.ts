export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  model?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: Date;
  updatedAt: Date;
}

/* ─── Ollama response shape ───────────────────────────────── */
export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  eval_count?: number;
}

/* ─── OpenAI response shape (from our backend) ───────────── */
export interface OpenAIResponse {
  model: string;
  response: string;
  role: string;
  finish_reason: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/* Unified response the frontend works with */
export interface AIResponse {
  model: string;
  response: string;
  provider: "ollama" | "openai";
}

/* ─── Request body shapes ─────────────────────────────────── */
export interface OllamaChatRequest {
  prompt: string;
  model: string;
  stream: boolean;
}

export interface OpenAIChatRequest {
  model: string;
  messages: { role: "user" | "assistant"; content: string }[];
  systemPrompt?: string;
}

/* ─── Model registry ──────────────────────────────────────── */
export type Provider = "ollama" | "openai";

export interface ModelDefinition {
  id: string;
  label: string;
  description: string;
  provider: Provider;
}

export const AVAILABLE_MODELS: ModelDefinition[] = [
  /* ── OpenAI ── */
  { id: "gpt-4o",            label: "GPT-4o",         description: "Most capable, multimodal",   provider: "openai"  },
  { id: "gpt-4o-mini",       label: "GPT-4o Mini",    description: "Fast & affordable",           provider: "openai"  },
  { id: "gpt-4-turbo",       label: "GPT-4 Turbo",    description: "High intelligence",           provider: "openai"  },
  { id: "gpt-3.5-turbo",     label: "GPT-3.5 Turbo",  description: "Quick & cost-efficient",      provider: "openai"  },
  /* ── Ollama (local) ── */
  { id: "llama3.2",          label: "Llama 3.2",      description: "Fast & efficient",            provider: "ollama"  },
  { id: "llama3.1",          label: "Llama 3.1",      description: "Balanced performance",        provider: "ollama"  },
  { id: "mistral",           label: "Mistral 7B",     description: "Great for coding",            provider: "ollama"  },
  { id: "codellama",         label: "Code Llama",     description: "Code generation",             provider: "ollama"  },
];

export type ModelId = (typeof AVAILABLE_MODELS)[number]["id"];

export function getModelDef(id: string): ModelDefinition | undefined {
  return AVAILABLE_MODELS.find((m) => m.id === id);
}
