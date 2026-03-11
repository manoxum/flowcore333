"use client";

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AIProvider = 
  | 'openai' | 'anthropic' | 'google' | 'meta' | 'mistral' 
  | 'groq' | 'ollama' | 'deepseek' | 'cohere' | 'perplexity' | 'custom';

export interface AIModelConfig {
  id: string;
  provider: AIProvider;
  modelName: string;
  apiKey: string;
  enabled: boolean;
  priority: number;
  isLocal?: boolean;
  base_url?: string;
}

interface AIState {
  configs: AIModelConfig[];
  addConfig: (config: Omit<AIModelConfig, 'id'>) => void;
  updateConfig: (id: string, updates: Partial<AIModelConfig>) => void;
  removeConfig: (id: string) => void;
  getEnabledConfigs: () => AIModelConfig[];
}

const DEFAULT_GROQ_KEY = 'xxxxxxx';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

export const useAIStore = create<AIState>()(
  persist(
    (set, get) => ({
      configs: [
        {
          id: 'default-groq',
          provider: 'groq',
          modelName: DEFAULT_MODEL,
          apiKey: DEFAULT_GROQ_KEY,
          enabled: true,
          priority: 1,
          isLocal: false
        }
      ],
      addConfig: (config) => set((state) => ({
        configs: [...state.configs, { ...config, id: crypto.randomUUID() }].sort((a, b) => a.priority - b.priority)
      })),
      updateConfig: (id, updates) => set((state) => ({
        configs: state.configs.map(c => c.id === id ? { ...c, ...updates } : c).sort((a, b) => a.priority - b.priority)
      })),
      removeConfig: (id) => set((state) => ({
        configs: state.configs.filter(c => c.id !== id)
      })),
      getEnabledConfigs: () => {
        const stateConfigs = get().configs;
        const updatedConfigs = stateConfigs.map(c => 
          c.modelName === 'llama3-70b-8192' ? { ...c, modelName: DEFAULT_MODEL } : c
        );

        if (updatedConfigs.length === 0 || !updatedConfigs.some(c => c.apiKey === DEFAULT_GROQ_KEY)) {
          return [{
            id: 'default-groq',
            provider: 'groq',
            modelName: DEFAULT_MODEL,
            apiKey: DEFAULT_GROQ_KEY,
            enabled: true,
            priority: 1,
            isLocal: false
          }];
        }
        return updatedConfigs.filter(c => c.enabled).sort((a, b) => a.priority - b.priority);
      },
    }),
    { name: 'ai-settings-storage-v3' }
  )
);