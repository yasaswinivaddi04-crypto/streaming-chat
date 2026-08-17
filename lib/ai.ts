/**
 * AI configuration
 *
 * This module is intentionally kept separate from the chat UI and
 * API route so the model, system prompt, and future provider
 * configuration have one clear home.
 *
 * Claude connection can be added here once approved API access
 * is available.
 */

export const systemPrompt = `
You are a helpful AI assistant.
Give clear, concise, and friendly answers.
`;

export const modelConfig = {
  provider: "anthropic",
  model: "claude",
};