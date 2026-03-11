"use client";

import { AIHandler } from '../interface';
import { AIModelConfig } from '@/store/aiStore';

export class GoogleHandler implements AIHandler {
  async execute(config: AIModelConfig, messages: any[], responseFormat: "json_object" | "text"): Promise<any> {
    // Usamos v1 (Estável) para evitar o erro de "model not found" da v1beta
    const url = `https://generativelanguage.googleapis.com/v1/models/${config.modelName}:generateContent?key=${config.apiKey}`;
    
    const systemMessage = messages.find(m => m.role === 'system');
    const chatMessages = messages.filter(m => m.role !== 'system');

    // Construímos o array de conteúdos
    const contents = chatMessages.map((m, index) => {
      const parts: any[] = [];
      
      // Se for a primeira mensagem do utilizador, injetamos o prompt de sistema aqui
      // Esta é a forma mais robusta de garantir que a IA recebe as instruções em qualquer versão da API
      if (index === 0 && m.role === 'user' && systemMessage) {
        const systemText = typeof systemMessage.content === 'string' 
          ? systemMessage.content 
          : (Array.isArray(systemMessage.content) 
              ? systemMessage.content.find((c: any) => c.type === 'text')?.text 
              : '');
        parts.push({ text: `INSTRUÇÕES DE SISTEMA:\n${systemText}\n\n--- FIM DAS INSTRUÇÕES ---\n\n` });
      }

      if (Array.isArray(m.content)) {
        m.content.forEach((item: any) => {
          if (item.type === 'text') parts.push({ text: item.text });
          if (item.type === 'image_url') {
            const base64Data = item.image_url.url.split(',')[1];
            const mediaType = item.image_url.url.split(';')[0].split(':')[1];
            parts.push({ inline_data: { mime_type: mediaType, data: base64Data } });
          }
          if (item.type === 'document') {
            parts.push({ inline_data: { mime_type: item.document.mime_type, data: item.document.data } });
          }
        });
      } else {
        parts.push({ text: m.content });
      }

      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts
      };
    });

    // Payload ultra-compatível: removemos system_instruction e response_mime_type
    // que causam erros de "Unknown name" em várias versões/regiões.
    const body = {
      contents,
      generation_config: {
        temperature: 0.1
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Erro Google Gemini (${config.modelName}).`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (responseFormat === 'json_object') {
      try {
        // Limpeza manual do JSON, já que desativámos o modo nativo por compatibilidade
        const cleanContent = content
          .replace(/```json\n?|```/g, '')
          .trim();
        
        return JSON.parse(cleanContent);
      } catch (e) {
        console.error("Erro ao parsear JSON do Gemini:", content);
        throw new Error("A IA não retornou um JSON válido. Tente reformular o pedido.");
      }
    }

    return content;
  }
}