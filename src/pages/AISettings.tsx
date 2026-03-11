"use client";

import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { 
  Brain, Plus, Trash2, Shield, Zap, AlertCircle, 
  Globe, Laptop, Sparkles, Leaf, CheckCircle2, Info 
} from 'lucide-react';
import { useAIStore, AIProvider } from '@/store/aiStore';
import { showSuccess } from '@/utils/toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface ModelMetadata {
  id: string;
  isFree: boolean;
  isRecommended: boolean;
  compatibility: 'High' | 'Medium';
  description: string;
}

const MODEL_METADATA: Record<string, ModelMetadata> = {
  'gpt-4o': { id: 'gpt-4o', isFree: false, isRecommended: true, compatibility: 'High', description: 'Máxima precisão lógica.' },
  'gpt-4o-mini': { id: 'gpt-4o-mini', isFree: false, isRecommended: true, compatibility: 'High', description: 'Rápido e económico.' },
  'claude-3-5-sonnet-20240620': { id: 'claude-3-5-sonnet-20240620', isFree: false, isRecommended: true, compatibility: 'High', description: 'Melhor para fluxos complexos.' },
  'gemini-1.5-pro': { id: 'gemini-1.5-pro', isFree: false, isRecommended: true, compatibility: 'High', description: 'Grande janela de contexto.' },
  'gemini-1.5-flash': { id: 'gemini-1.5-flash', isFree: true, isRecommended: true, compatibility: 'High', description: 'Ultra-rápido e gratuito.' },
  'llama-3.3-70b-versatile': { id: 'llama-3.3-70b-versatile', isFree: true, isRecommended: true, compatibility: 'High', description: 'Sucessor do Llama 3 70B (Groq).' },
  'llama-3.1-70b-versatile': { id: 'llama-3.1-70b-versatile', isFree: true, isRecommended: true, compatibility: 'High', description: 'Modelo estável e rápido.' },
  'llama3': { id: 'llama3', isFree: true, isRecommended: false, compatibility: 'Medium', description: 'Privacidade total local.' },
  'deepseek-chat': { id: 'deepseek-chat', isFree: true, isRecommended: true, compatibility: 'High', description: 'Excelente custo-benefício.' },
  'mistral-large-latest': { id: 'mistral-large-latest', isFree: false, isRecommended: true, compatibility: 'High', description: 'Soberania de dados UE.' },
};

const PROVIDER_MODELS: Record<AIProvider, { name: string, models: string[], requiresKey: boolean }> = {
  openai: { name: 'OpenAI', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'], requiresKey: true },
  anthropic: { name: 'Anthropic', models: ['claude-3-5-sonnet-20240620', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'], requiresKey: true },
  google: { name: 'Google Gemini', models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'], requiresKey: true },
  meta: { name: 'Meta (Llama)', models: ['llama-3.1-405b', 'llama-3.1-70b', 'llama-3.1-8b'], requiresKey: true },
  mistral: { name: 'Mistral AI', models: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest', 'codestral-latest'], requiresKey: true },
  groq: { name: 'Groq (Ultra Fast)', models: ['llama-3.3-70b-versatile', 'llama-3.1-70b-versatile', 'mixtral-8x7b-32768', 'gemma2-9b-it'], requiresKey: true },
  ollama: { name: 'Ollama (Local)', models: ['llama3', 'mistral', 'phi3', 'gemma', 'codellama', 'neural-chat'], requiresKey: false },
  deepseek: { name: 'DeepSeek', models: ['deepseek-chat', 'deepseek-coder'], requiresKey: true },
  cohere: { name: 'Cohere', models: ['command-r-plus', 'command-r'], requiresKey: true },
  perplexity: { name: 'Perplexity', models: ['llama-3-sonar-large-32k-online', 'llama-3-sonar-small-32k-chat'], requiresKey: true },
  custom: { name: 'Custom API', models: ['custom-model-endpoint'], requiresKey: true }
};

const AISettings = () => {
  const { configs, addConfig, updateConfig, removeConfig } = useAIStore();
  const [newConfig, setNewConfig] = useState({
    provider: 'openai' as AIProvider,
    modelName: '',
    apiKey: '',
    priority: 1
  });

  const handleAdd = () => {
    const providerInfo = PROVIDER_MODELS[newConfig.provider];
    if (!newConfig.modelName) return;
    if (providerInfo.requiresKey && !newConfig.apiKey) return;

    addConfig({ 
      ...newConfig, 
      enabled: true, 
      isLocal: newConfig.provider === 'ollama' 
    });
    
    setNewConfig({ 
      provider: 'openai', 
      modelName: '', 
      apiKey: '', 
      priority: configs.length + 2 
    });
    showSuccess("Modelo adicionado com sucesso!");
  };

  const allProviders = Object.keys(PROVIDER_MODELS) as AIProvider[];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tighter uppercase">Inteligência Artificial</h2>
          <p className="text-muted-foreground">Configure os modelos e chaves de API para o assistente de fluxos.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <Card className="md:col-span-1 border-none shadow-xl rounded-3xl bg-slate-900 text-white overflow-hidden">
            <CardHeader className="p-8">
              <div className="p-3 bg-white/10 rounded-2xl w-fit mb-4">
                <Brain size={32} className="text-primary" />
              </div>
              <CardTitle className="text-2xl font-black uppercase tracking-tight">Novo Modelo</CardTitle>
              <CardDescription className="text-slate-400">Selecione entre mais de 30 modelos disponíveis.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Provedor</Label>
                <Select 
                  value={newConfig.provider} 
                  onValueChange={(v: AIProvider) => setNewConfig(prev => ({ ...prev, provider: v, modelName: PROVIDER_MODELS[v].models[0] }))}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Cloud Providers</SelectLabel>
                      {allProviders.filter(p => p !== 'ollama' && p !== 'custom').map(p => (
                        <SelectItem key={p} value={p}>{PROVIDER_MODELS[p].name}</SelectItem>
                      ))}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>Local & Custom</SelectLabel>
                      <SelectItem value="ollama">Ollama (Local / Sem API Key)</SelectItem>
                      <SelectItem value="custom">Custom API</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Modelo</Label>
                <Select 
                  value={newConfig.modelName} 
                  onValueChange={(v) => setNewConfig(prev => ({ ...prev, modelName: v }))}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white h-11 rounded-xl">
                    <SelectValue placeholder="Escolha o modelo..." />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVIDER_MODELS[newConfig.provider].models.map(m => {
                      const meta = MODEL_METADATA[m];
                      return (
                        <SelectItem key={m} value={m}>
                          <div className="flex items-center justify-between w-full gap-2">
                            <span>{m}</span>
                            <div className="flex gap-1">
                              {meta?.isRecommended && <Sparkles size={10} className="text-amber-400" />}
                              {meta?.isFree && <Leaf size={10} className="text-emerald-400" />}
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {PROVIDER_MODELS[newConfig.provider].requiresKey && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">API Key</Label>
                  <Input 
                    type="password" 
                    placeholder="sk-..." 
                    value={newConfig.apiKey} 
                    onChange={e => setNewConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                    className="bg-white/5 border-white/10 text-white h-11 rounded-xl" 
                  />
                </div>
              )}

              <Button onClick={handleAdd} className="w-full h-12 gap-2 font-black uppercase tracking-tighter rounded-2xl shadow-lg shadow-primary/20">
                <Plus size={18} /> Adicionar Modelo
              </Button>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-xs uppercase tracking-widest text-slate-500">Modelos Configurados</h3>
              <Badge variant="outline" className="font-bold">{configs.length} Ativos</Badge>
            </div>

            <ScrollArea className="h-[600px] pr-4">
              {configs.length === 0 ? (
                <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-slate-50">
                  <AlertCircle className="mx-auto text-slate-300 mb-2" size={48} />
                  <p className="text-muted-foreground font-medium">Nenhum modelo configurado.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {configs.map((config, idx) => {
                    const meta = MODEL_METADATA[config.modelName];
                    return (
                      <Card key={config.id} className="border-none shadow-md rounded-2xl overflow-hidden group bg-white">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                              config.isLocal ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                            )}>
                              {config.isLocal ? <Laptop size={24} /> : <Zap size={24} />}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-black uppercase text-sm">{config.modelName}</span>
                                <Badge variant="secondary" className="text-[8px] uppercase">{config.provider}</Badge>
                                {meta?.isRecommended && (
                                  <Badge className="bg-amber-500 text-white text-[8px] uppercase gap-1">
                                    <Sparkles size={8} /> Recomendado
                                  </Badge>
                                )}
                                {meta?.isFree && (
                                  <Badge className="bg-emerald-500 text-white text-[8px] uppercase gap-1">
                                    <Leaf size={8} /> Grátis
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Prioridade: {idx + 1}</p>
                                {meta && (
                                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                    <CheckCircle2 size={10} className="text-emerald-500" /> {meta.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Label className="text-[10px] font-bold uppercase">Ativo</Label>
                              <Switch checked={config.enabled} onCheckedChange={val => updateConfig(config.id, { enabled: val })} />
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => removeConfig(config.id)} className="text-destructive hover:bg-destructive/5">
                              <Trash2 size={18} />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl flex gap-4">
                <Shield className="text-blue-600 shrink-0" size={24} />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-blue-900">Segurança</p>
                  <p className="text-[10px] text-blue-700 leading-relaxed">
                    Modelos <strong>Locais</strong> garantem privacidade total.
                  </p>
                </div>
              </div>
              <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl flex gap-4">
                <Zap className="text-amber-600 shrink-0" size={24} />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-amber-900">Performance</p>
                  <p className="text-[10px] text-amber-700 leading-relaxed">
                    Modelos <strong>Recomendados</strong> têm melhor suporte a JSON.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AISettings;