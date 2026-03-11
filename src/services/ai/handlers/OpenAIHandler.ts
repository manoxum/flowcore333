"use client";

import { AIHandler } from '../interface';
import { AIModelConfig } from '@/store/aiStore';

export class OpenAIHandler implements AIHandler {
  private getUrl(config: AIModelConfig): string {
    if (config.provider === 'openai') return 'https://api.openai.com/v1/chat/completions';
    if (config.provider === 'groq') return 'https://api.groq.com/openai/v1/chat/completions';
    if (config.provider === 'deepseek') return 'https://api.deepseek.com/chat/completions';
    if (config.provider === 'mistral') return 'https://api.mistral.ai/v1/chat/completions';
    if (config.provider === 'perplexity') return 'https://api.perplexity.ai/chat/completions';
    return '';
  }

  async execute(config: AIModelConfig, messages: any[], responseFormat: "json_object" | "text"): Promise<any> {
    // OpenAI/Groq não suportam 'document' no array de mensagens do Chat Completions.
    // Filtramos para manter apenas 'text' e 'image_url'.
    const sanitizedMessages = messages.map(m => {
      if (Array.isArray(m.content)) {
        return {
          ...m,
          content: m.content.filter((item: any) => item.type === 'text' || item.type === 'image_url')
        };
      }
      return m;
    });

    const response = await fetch(this.getUrl(config), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: sanitizedMessages,
        temperature: 0.1,
        ...(responseFormat === 'json_object' && { response_format: { type: "json_object" } })
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Erro OpenAI/Compatible (${config.provider})`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    return responseFormat === 'json_object' 
      ? JSON.parse(content.replace(/```json\n?|```/g, '').trim())
      : content;
  }
}