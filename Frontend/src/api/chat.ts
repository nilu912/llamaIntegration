import apiClient from "./client";
import type {
  AIResponse,
  OllamaResponse,
  OpenAIResponse,
  Message,
  OpenAIChatRequest,
  OllamaChatRequest,
} from "../types";
import { getModelDef } from "../types";

/**
 * Send a message to the correct backend endpoint based on the model's provider.
 *
 * @param prompt      - The latest user message text
 * @param model       - Model id (e.g. "gpt-4o" or "llama3.2")
 * @param history     - Full conversation history (user + assistant turns) for context
 */
export async function sendMessage(
  prompt: string,
  model: string,
  history: Message[] = []
): Promise<AIResponse> {
  const def = getModelDef(model);
  const provider = def?.provider ?? "ollama";

  if (provider === "openai") {
    return sendOpenAI(prompt, model, history);
  }
  return sendOllama(prompt, model);
}

/* ─── OpenAI ─────────────────────────────────────────────── */
async function sendOpenAI(
  prompt: string,
  model: string,
  history: Message[]
): Promise<AIResponse> {
  // Build the full message history including the new prompt
  const messages: OpenAIChatRequest["messages"] = [
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: prompt },
  ];

  const body: OpenAIChatRequest = { model, messages };
  const res = await apiClient.post<OpenAIResponse>("/api/openai", body);

  return {
    model: res.data.model,
    response: res.data.response,
    provider: "openai",
  };
}

/* ─── Ollama ─────────────────────────────────────────────── */
async function sendOllama(prompt: string, model: string): Promise<AIResponse> {
  const body: OllamaChatRequest = { prompt, model, stream: false };
  const res = await apiClient.post<OllamaResponse>("/api/ollama", body);

  return {
    model: res.data.model,
    response: res.data.response,
    provider: "ollama",
  };
}
