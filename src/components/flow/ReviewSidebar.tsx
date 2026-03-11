"use client";

import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Zap, Target, User, Brain, ChevronRight, 
  History, PlusCircle, RefreshCw, MinusCircle, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ChangeItem {
  id: string;
  label: string;
  type: 'added' | 'modified' | 'removed';
  source: 'user' | 'ai';
  description: string;
}

interface ReviewSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  changes: ChangeItem[];
  onFocusNode: (nodeId: string) => void;
}

const ReviewSidebar = ({ 
  isOpen,
  onClose,
  changes = [], 
  onFocusNode 
}: ReviewSidebarProps) => {
  if (!isOpen) return null;

  const aiChanges = changes.filter(c => c.source === 'ai');
  const userChanges = changes.filter(c => c.source === 'user');

  const ChangeCard = ({ item }: { item: ChangeItem }) => (
    <div 
      className="group p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all cursor-pointer"
      onClick={() => onFocusNode(item.id)}
    >
      <div className="flex gap-3">
        <div className={cn(
          "mt-1 shrink-0",
          item.type === 'added' ? "text-emerald-400" : 
          item.type === 'modified' ? "text-blue-400" : "text-destructive"
        )}>
          {item.type === 'added' ? <PlusCircle size={14} /> : 
           item.type === 'modified' ? <RefreshCw size={14} /> : <MinusCircle size={14} />}
        </div>
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-black uppercase tracking-tight text-slate-200 truncate">
              {item.label}
            </p>
            <Badge variant="outline" className={cn(
              "text-[7px] font-black uppercase px-1.5 py-0 border-none",
              item.source === 'ai' ? "bg-primary/20 text-primary" : "bg-slate-700 text-slate-300"
            )}>
              {item.source === 'ai' ? 'IA' : 'VOCÊ'}
            </Badge>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">
            {item.description}
          </p>
          <button className="text-[8px] font-black uppercase text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Target size={10} /> Localizar no Editor
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ x: 400 }}
      animate={{ x: 0 }}
      exit={{ x: 400 }}
      className="w-[350px] bg-slate-900 text-white border-l border-white/10 shadow-2xl flex flex-col overflow-hidden z-[65] relative"
    >
      <CardHeader className="p-6 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-xl">
              <History size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="font-black text-xs uppercase tracking-[0.2em]">Painel de Revisão</h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Histórico da Sessão</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white/30 hover:text-white rounded-full h-8 w-8">
            <X size={18} />
          </Button>
        </div>
        <div className="flex gap-2">
          <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase">
            {aiChanges.length} IA
          </Badge>
          <Badge className="bg-slate-800 text-slate-400 border-none text-[8px] font-black uppercase">
            {userChanges.length} Utilizador
          </Badge>
        </div>
      </CardHeader>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-8">
          {/* Alterações da IA */}
          {aiChanges.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Brain size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Propostas da IA</span>
              </div>
              <div className="space-y-3">
                {aiChanges.map((item, i) => <ChangeCard key={`ai-${i}`} item={item} />)}
              </div>
            </div>
          )}

          {/* Alterações Manuais */}
          {userChanges.length > 0 && (
            <div className="space-y-4">
              {aiChanges.length > 0 && <Separator className="bg-white/5" />}
              <div className="flex items-center gap-2 text-slate-400">
                <User size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Alterações Manuais</span>
              </div>
              <div className="space-y-3">
                {userChanges.map((item, i) => <ChangeCard key={`user-${i}`} item={item} />)}
              </div>
            </div>
          )}

          {changes.length === 0 && (
            <div className="py-20 text-center space-y-4">
              <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-600">
                <History size={24} />
              </div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Nenhuma alteração detetada nesta sessão.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-6 border-t border-white/10 bg-slate-950/50">
        <div className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
          <Zap size={16} className="text-blue-400 shrink-0" />
          <p className="text-[9px] text-blue-200 leading-relaxed">
            As alterações são temporárias. Clique em <strong>Guardar Fluxo</strong> no topo para persistir na base de dados.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ReviewSidebar;