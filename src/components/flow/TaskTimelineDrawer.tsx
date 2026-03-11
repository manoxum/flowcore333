"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  History, User, Clock, ChevronDown, ChevronUp, 
  FileText, ArrowRight, ExternalLink, Loader2,
  CheckCircle2, PlayCircle, Table as TableIcon
} from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { ProcessDetailed } from '@/services/adapters/types';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface TaskTimelineDrawerProps {
  processUid: string | null;
  isOpen: boolean;
  onClose: () => void;
}

const TimelineStep = ({ item, isLast, index, fieldMap }: { item: any, isLast: boolean, index: number, fieldMap: Record<string, string> }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const snapshot = item.comment?.includes('Estado alterado') ? null : (item.data_snapshot ? JSON.parse(item.data_snapshot) : null);

  const renderValue = (key: string, val: any) => {
    const label = fieldMap[key] || key;

    if (Array.isArray(val)) {
      if (val.length === 0) return null;
      const columns = Object.keys(val[0]);

      return (
        <div key={key} className="space-y-2 mt-2">
          <div className="flex items-center gap-2 text-[8px] font-black uppercase text-primary tracking-widest">
            <TableIcon size={10} /> {label}
          </div>
          <div className="border rounded-lg overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b">
                    {columns.map(col => (
                      <th key={col} className="px-2 py-1.5 text-[7px] font-black uppercase text-slate-400 tracking-tighter">
                        {fieldMap[col] || col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {val.map((row, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      {columns.map(col => (
                        <td key={col} className="px-2 py-1.5 text-[9px] font-bold text-slate-700">
                          {String(row[col] || '---')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div key={key} className="flex justify-between items-center gap-4">
        <span className="text-[9px] font-bold text-slate-400 uppercase truncate">{label}</span>
        <span className="text-[10px] font-black text-slate-700 text-right">{String(val)}</span>
      </div>
    );
  };

  return (
    <div className="relative flex gap-6 pb-8 last:pb-0">
      {!isLast && (
        <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-slate-100" />
      )}
      
      <div className={cn(
        "relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border-2",
        index === 0 ? "bg-primary border-primary text-white" : "bg-white border-slate-200 text-slate-400"
      )}>
        {index === 0 ? <PlayCircle size={14} /> : <CheckCircle2 size={14} />}
      </div>

      <div className="flex-1 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h4 className="text-xs font-black uppercase tracking-tight text-slate-900">{item.node_label}</h4>
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              <User size={10} /> {item.user_name}
              <span>•</span>
              <Clock size={10} /> {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <Badge variant="outline" className="w-fit text-[8px] font-black uppercase tracking-widest border-slate-100 text-slate-400 px-2 py-0">
            {item.action_label}
          </Badge>
        </div>

        {item.comment && !item.comment.includes('Estado alterado') && (
          <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border-l-2 border-primary/20">
            "{item.comment}"
          </p>
        )}

        {snapshot && Object.keys(snapshot).length > 0 && (
          <div className="space-y-2">
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1.5 text-[9px] font-black uppercase text-primary hover:text-primary/80 transition-colors"
            >
              {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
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
                  <div className="grid grid-cols-1 gap-2 p-3 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                    {Object.entries(snapshot).map(([key, val]) => renderValue(key, val))}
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

const TaskTimelineDrawer = ({ processUid, isOpen, onClose }: TaskTimelineDrawerProps) => {
  const dataProvider = useDataProvider();
  const [process, setProcess] = useState<ProcessDetailed | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!processUid) return;
      setLoading(true);
      try {
        const data = await dataProvider.getProcess(processUid);
        setProcess(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (isOpen) load();
  }, [processUid, isOpen, dataProvider]);

  const fieldMap = useMemo(() => {
    if (!process?.flow?.nodes) return {};
    const map: Record<string, string> = {};
    process.flow.nodes.forEach((node: any) => {
      if (node.fields) {
        node.fields.forEach((f: any) => {
          map[String(f.id)] = f.label;
        });
      }
    });
    return map;
  }, [process]);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-[450px] p-0 border-none shadow-2xl flex flex-col">
        <SheetHeader className="p-8 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-primary rounded-2xl shadow-xl">
              <History size={24} />
            </div>
            <div>
              <SheetTitle className="text-xl font-black uppercase tracking-tight text-white">Timeline do Processo</SheetTitle>
              <SheetDescription className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                Percurso linear e dados históricos
              </SheetDescription>
            </div>
          </div>
          {process && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-sm font-black uppercase tracking-tight">{process.flow.name}</p>
              <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Protocolo: #{process.uid.split('-')[0]}</p>
            </div>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-hidden flex flex-col bg-white">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-primary" size={32} />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">A reconstruir jornada...</p>
            </div>
          ) : process ? (
            <>
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-0">
                  {process.history.length > 0 ? (
                    process.history.map((h, idx) => (
                      <TimelineStep 
                        key={h.id} 
                        item={h} 
                        index={process.history.length - 1 - idx}
                        isLast={idx === process.history.length - 1} 
                        fieldMap={fieldMap}
                      />
                    ))
                  ) : (
                    <div className="py-20 text-center space-y-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                        <History size={32} />
                      </div>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sem histórico registado</p>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-8 bg-slate-50 border-t space-y-4 shrink-0">
                <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle2 size={18} /></div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Etapa Atual</p>
                    <p className="text-xs font-bold text-slate-900 uppercase">{process.current_node.label}</p>
                  </div>
                </div>
                
                <Link to={`/processes/${process.uid}`} className="block">
                  <Button className="w-full h-12 gap-2 font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20">
                    Abrir Execução Completa <ExternalLink size={16} />
                  </Button>
                </Link>
              </div>
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TaskTimelineDrawer;