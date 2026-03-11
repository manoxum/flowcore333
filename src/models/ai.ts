// filename: src/models/ai.ts
import { BaseModel } from './base';

export type AIProvider = 
  | 'openai' | 'anthropic' | 'google' | 'meta' | 'mistral' 
  | 'groq' | 'ollama' | 'deepseek' | 'cohere' | 'perplexity' | 'custom';

/**
 * Representa uma configuração de modelo de IA no sistema.
 */
export interface AIConfig extends BaseModel {
  provider: AIProvider;
  model_name: string;
  api_key: string;
  is_enabled: boolean;
  priority: number;
  is_local: boolean;
  base_url?: string;
}