"use client";

import { AIHandler } from '../interface';
import { AIModelConfig } from '@/store/aiStore';

export class AnthropicHandler implements AIHandler {
  async execute(config: AIModelConfig, messages: any[], responseFormat: "json_object" | "text"): Promise<any> {
    const systemMessage = messages.find(m => m.role === 'system')?.content;
    const userMessages = messages.filter(m => m.role !== 'system').map(m => {
      if (Array.isArray(m.content)) {
        return {
          ...m,
          content: m.content.map((item: any) => {
            if (item.type === 'image_url') {
              const base64Data = item.image_url.url.split(',')[1];
              const mediaType = item.image_url.url.split(';')[0].split(':')[1];
              return {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Data
                }
              };
            }
            if (item.type === 'document') {
              return {
                type: 'document',
                source: {
                  type: 'base64',
                  media_type: item.document.mime_type,
                  data: item.document.data
                }
              };
            }
            return item;
          })
        };
      }
      return m;
    });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'dangerously-allow-browser': 'true'
      },
      body: JSON.stringify({
        model: config.modelName,
        max_tokens: 4096,
        messages: userMessages,
        system: systemMessage,
        temperature: 0.1
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || 'Erro Anthropic');
    }

    const data = await response.json();
    const content = data.content?.[0]?.text || '';

    return responseFormat === 'json_object'
      ? JSON.parse(content.replace(/```json\n?|```/g, '').trim())
      : content;
  }
}