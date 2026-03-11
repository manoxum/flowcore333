"use client";

import React, { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { PlayCircle, History, User as UserIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface HistoryItemProps {
  item: any;
  flowDef: any;
}

const HistoryItem = ({ item, flowDef }: HistoryItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const snapshot = useMemo(() => item.data_snapshot ? JSON.parse(item.data_snapshot) : null, [item.data_snapshot]);
  
  const nodeFields = useMemo(() => {
    if (!flowDef) return [];
    const node = flowDef.nodes.find((n: any) => n.label === item.node_label);
    return node?.fields || [];
  }, [flowDef, item.node_label]);

  return (
    <div className="relative flex items-start gap-8">
      <div className={cn(
        "absolute left-0 w-12 h-12 rounded-2xl border-4 border-white flex items-center justify-center shadow-lg z-10 transition-transform hover:scale-110",
        item.action_label === 'Criação' ? "bg-primary text-white" : "bg-white text-slate-400 ring-1 ring-slate-100"
      )}>
        {item.action_label === 'Criação' ? <PlayCircle size={20} /> : <History size={20} />}
      </div>
      <div className="ml-16 flex-1 bg-white p-6 rounded-3xl border border-slate-100 group hover:shadow-xl transition-all duration-500">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h4 className="text-base font-black uppercase tracking-tight text-slate-900">{item.node_label}</h4>
            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-[0.2em] border-primary/20 text-primary px-3 py-1 rounded-full">{item.action_label}</Badge>
          </div>
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50 px-3 py-1 rounded-full">{new Date(item.timestamp).toLocaleString()}</span>
        </div>
        
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <UserIcon size={12} className="text-slate-300" /> Executado por: <span className="text-slate-900">{item.user_name}</span>
          </div>
        </div>

        {item.comment && (
          <div className="relative mb-4 p-4 bg-slate-50 rounded-2xl border-l-4 border-primary/30">
            <p className="text-xs text-slate-600 italic leading-relaxed font-medium">
              "{item.comment}"
            </p>
          </div>
        )}

        {snapshot && Object.keys(snapshot).length > 0 && (
          <div className="mt-4">
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400 hover:text-primary transition-colors"
            >
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {isExpanded ? 'Ocultar Dados' : 'Ver Dados Preenchidos'}
            </button>
            
            <AnimatePresence>
              {isExpanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-dashed">
                    {Object.entries(snapshot).map(([key, val]: [string, any]) => {
                      const field = nodeFields.find((f: any) => String(f.id) === key);
                      if (!field && item.action_label !== 'Criação') return null;
                      
                      return (
                        <div key={key} className="space-y-1">
                          <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{field?.label || key}</p>
                          <p className="text-xs font-bold text-slate-700">{String(val)}</p>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryItem;