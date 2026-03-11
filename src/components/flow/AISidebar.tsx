"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, Send, Paperclip, X, Loader2, BrainCircuit, 
  FileIcon, User, Bot, ChevronDown, Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { aiService, AIResponse, AIAttachment } from '@/services/aiService';
import { showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  hasProposal?: boolean;
}

interface AISidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentFlow: any;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  onResult: (result: AIResponse) => void;
  existingFlows: any[];
  systemContext: any;
}

interface AttachedFile {
  file: File;
  type: string;
  id: string;
  name: string;
}

const AISidebar = ({ isOpen, onClose, currentFlow, messages, setMessages, onResult, existingFlows, systemContext }: AISidebarProps) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSend = async () => {
    if (!prompt.trim() && files.length === 0) return;
    
    const userMsg: Message = { role: 'user', content: prompt, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    try {
      const attachments: AIAttachment[] = await Promise.all(files.map(async f => ({
        data: await fileToBase64(f.file),
        mimeType: f.type,
        name: f.name
      })));

      const result = await aiService.processRequest(
        userMsg.content, 
        messages, 
        currentFlow, 
        systemContext, 
        existingFlows, 
        attachments
      );

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: result.message || "Alterações processadas.", 
        timestamp: new Date(),
        hasProposal: !!result.nodes 
      }]);

      if (result.nodes) {
        onResult(result);
      }

      setFiles([]);
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ x: 400 }}
      animate={{ x: 0 }}
      exit={{ x: 400 }}
      className="w-[400px] bg-white border-l shadow-2xl flex flex-col overflow-hidden z-[65] relative"
    >
      {/* Header */}
      <div className="p-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-primary rounded-2xl shadow-xl"><BrainCircuit size={22} /></div>
          <div>
            <span className="font-black text-sm uppercase tracking-[0.2em] block">Flowcore Vision</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Assistente Inteligente</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white/30 hover:text-white rounded-full"><X size={20} /></Button>
      </div>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-6 bg-slate-50/50" ref={scrollRef}>
        <div className="space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
              <Avatar className={cn("h-8 w-8 shrink-0 border-2", msg.role === 'user' ? "border-primary/20" : "border-slate-200")}>
                <AvatarFallback className={cn("text-[10px] font-black", msg.role === 'user' ? "bg-primary text-white" : "bg-slate-900 text-white")}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </AvatarFallback>
              </Avatar>
              <div className={cn(
                "max-w-[85%] p-4 rounded-[24px] text-sm shadow-sm",
                msg.role === 'user' 
                  ? "bg-primary text-white rounded-tr-none" 
                  : "bg-white text-slate-700 rounded-tl-none border border-slate-100"
              )}>
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                {msg.hasProposal && (
                  <div className={cn(
                    "mt-3 pt-3 border-t flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
                    msg.role === 'user' ? "border-white/20 text-white/80" : "border-slate-100 text-primary"
                  )}>
                    <Sparkles size={12} /> Alterações aplicadas ao fluxo
                  </div>
                )}
                <span className={cn(
                  "text-[8px] font-bold uppercase mt-2 block opacity-50",
                  msg.role === 'user' ? "text-right" : "text-left"
                )}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 animate-pulse">
              <div className="h-8 w-8 rounded-full bg-slate-200" />
              <div className="bg-white border border-slate-100 p-4 rounded-[24px] rounded-tl-none shadow-sm">
                <Loader2 className="animate-spin text-primary" size={18} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-6 bg-white border-t space-y-4 shrink-0">
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {files.map(f => (
              <Badge key={f.id} variant="secondary" className="gap-1.5 py-1 px-2 bg-slate-100 border-none text-[10px] font-bold">
                <FileIcon size={10} /> {f.name}
                <button onClick={() => setFiles(prev => prev.filter(x => x.id !== f.id))}><X size={10} /></button>
              </Badge>
            ))}
          </div>
        )}
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <Textarea 
              placeholder="Descreve o fluxo ou pede correções..." 
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              className="min-h-[60px] max-h-[150px] rounded-[20px] border-slate-200 resize-none text-sm pr-12 bg-slate-50 focus:bg-white transition-all"
            />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => fileInputRef.current?.click()}
              className="absolute right-2 bottom-1.5 h-8 w-8 text-slate-400 hover:text-primary"
            >
              <Paperclip size={18} />
            </Button>
            <input type="file" ref={fileInputRef} className="hidden" multiple onChange={e => e.target.files && setFiles(prev => [...prev, ...Array.from(e.target.files!).map(file => ({ file, type: file.type, id: Math.random().toString(36).substr(2, 9), name: file.name }))])} />
          </div>
          <Button 
            onClick={handleSend} 
            disabled={loading || (!prompt.trim() && files.length === 0)} 
            className="h-12 w-12 rounded-2xl shadow-xl shadow-primary/20 shrink-0"
          >
            <Send size={20} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default AISidebar;