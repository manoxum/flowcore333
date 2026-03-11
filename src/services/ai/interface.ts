// filename: src/services/ai/interface.ts
import { AIModelConfig } from '@/store/aiStore';

export interface AIHandler {
  /**
   * Executa a chamada à API do provedor.
   */
  execute(
    config: AIModelConfig, 
    messages: any[], 
    responseFormat: "json_object" | "text"
  ): Promise<any>;
}