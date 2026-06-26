import type { AgentConfig } from './types';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionResponse {
  choices: { message: { content: string } }[];
  usage?: { total_tokens: number };
}

export function createProvider(config: AgentConfig) {
  async function chat(messages: ChatMessage[]): Promise<string> {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.3,
        max_tokens: 4096,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI provider error (${res.status}): ${text}`);
    }

    const data: ChatCompletionResponse = await res.json();
    return data.choices[0].message.content;
  }

  async function chatJSON<T>(messages: ChatMessage[]): Promise<T> {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          ...messages,
          { role: 'user', content: 'Respond with valid JSON only. No markdown, no code fences.' },
        ],
        temperature: 0.3,
        max_tokens: 4096,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI provider error (${res.status}): ${text}`);
    }

    const data: ChatCompletionResponse = await res.json();
    const text = data.choices[0].message.content;
    const cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned) as T;
  }

  return { chat, chatJSON };
}
