// filename: src/services/ai/handlers/OllamaHandler.ts
import { AIHandler } from '../interface';
import { AIModelConfig } from '@/store/aiStore';

export class OllamaHandler implements AIHandler {
  async execute(config: AIModelConfig, messages: any[], responseFormat: "json_object" | "text"): Promise<any> {
    const baseUrl = config.base_url || 'http://localhost:11434';
    
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.modelName,
        messages,
        stream: false,
        format: responseFormat === 'json_object' ? "json" : undefined,
        options: { temperature: 0.1 }
      })
    });

    if (!response.ok) {
      throw new Error('Erro ao ligar ao Ollama Local. Verifique se o serviço está ativo.');
    }

    const data = await response.json();
    const content = data.message?.content || '';

    return responseFormat === 'json_object' ? JSON.parse(content) : content;
  }
}