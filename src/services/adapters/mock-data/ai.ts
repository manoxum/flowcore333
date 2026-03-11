// filename: src/services/adapters/mock-data/ai.ts
import { AIConfig } from '@/models';
import { createMockBase } from './utils';

export const initialAIConfigs: AIConfig[] = [
  {
    ...createMockBase(1, 'ai-groq-default'),
    provider: 'groq',
    model_name: 'llama-3.3-70b-versatile',
    api_key: 'xxxxxxxxx',
    is_enabled: true,
    priority: 1,
    is_local: false
  },
  {
    ...createMockBase(2, 'ai-ollama-local'),
    provider: 'ollama',
    model_name: 'llama3',
    api_key: '',
    is_enabled: false,
    priority: 2,
    is_local: true,
    base_url: 'http://localhost:11434'
  }
];