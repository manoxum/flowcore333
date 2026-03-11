"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, User, Clock, FileText, CheckCircle2, 
  PlayCircle, Calendar, ChevronRight, ExternalLink,
  Loader2, Database, History, Table as TableIcon
} from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { ProcessDetailed, FieldUI } from '@/services/adapters/types';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface TaskTimelineViewProps {
  processUid: string;
  onBack: () => void;
}

const TaskTimelineView = ({ processUid, onBack }: TaskTimelineViewProps) => {
  const dataProvider = useDataProvider();
  const [process, setProcess] = useState<ProcessDetailed | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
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
    load();
  }, [processUid, dataProvider]);

  // Mapeamento global de IDs de campos para Labels para facilitar a tradução na timeline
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

  const renderValue = (key: string, val: any) => {
    const label = fieldMap[key] || key;

    if (Array.isArray(val)) {
      // Renderização de Tabela Dinâmica
      if (val.length === 0) return null;
      
      const columns = Object.keys(val[0]);

      return (
        <div key={key} className="col-span-2 space-y-3 mt-2">
          <div className="flex items-center gap-2 text-[9px] font-black uppercase text-primary tracking-widest">
            <TableIcon size={12} /> {label}
          </div>
          <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b">
                  {columns.map(col => (
                    <th key={col} className="px-3 py-2 text-[8px] font-black uppercase text-slate-400 tracking-tighter">
                      {fieldMap[col] || col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {val.map((row, idx) => (
                  <tr key={idx} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">
                    {columns.map(col => (
                      <td key={col} className="px-3 py-2 text-[10px] font-bold text-slate-700">
                        {String(row[col] || '---')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div key={key} className="space-y-1">
        <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{label}</p>
        <p className="text-sm font-bold text-slate-700">{String(val)}</p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">A reconstruir percurso...</p>
      </div>
    );
  }

  if (!process) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[32px] border shadow-sm">
        <div className="flex items-center gap-6">
          <Button variant="outline" size="icon" onClick={onBack} className="h-12 w-12 rounded-2xl border-2 shadow-sm hover:bg-slate-50">
            <ArrowLeft size={20} />
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">{process.flow.name}</h2>
              <Badge className="bg-primary/10 text-primary border-none font-black uppercase text-[9px] tracking-widest px-3 py-1 rounded-full">
                #{process.uid.split('-')[0]}
              </Badge>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Calendar size={12} /> Iniciado em {new Date(process.created_at).toLocaleDateString()}
              <span>•</span>
              <User size={12} /> Requerente: {process.creator.name}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to={`/processes/${process.uid}`}>
            <Button className="gap-2 h-12 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
              Executar Tarefa <ExternalLink size={16} />
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto relative">
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-100 rounded-full" />

        <div className="space-y-12 relative">
          {process.history.map((item, idx) => {
            const snapshot = item.data_snapshot ? JSON.parse(item.data_snapshot) : null;
            const isStart = item.action_label === 'Criação';
            
            return (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative pl-20"
              >
                <div className={cn(
                  "absolute left-[22px] top-0 w-5 h-5 rounded-full border-4 border-white shadow-md z-10",
                  isStart ? "bg-primary" : "bg-emerald-500"
                )} />

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">
                      Etapa {process.history.length - idx} - {item.node_label}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        executado por <span className="text-slate-900">{item.user_name}</span>
                      </span>
                      <span className="text-slate-200">•</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none font-black uppercase text-[8px] tracking-widest px-2 py-0.5">
                        {item.action_label}
                      </Badge>
                      {item.comment && (
                        <span className="text-xs text-slate-500 font-medium italic">
                          "{item.comment}"
                        </span>
                      )}
                    </div>

                    {snapshot && Object.keys(snapshot).length > 0 ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase text-primary tracking-widest">
                          <Database size={12} /> Dados Registados
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 p-6 bg-slate-50/50 rounded-2xl border border-dashed">
                          {Object.entries(snapshot).map(([key, val]) => renderValue(key, val))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase italic">
                        <CheckCircle2 size={14} className="text-emerald-500" /> Ação de sistema ou transição direta
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          <div className="relative pl-20">
            <div className="absolute left-[22px] top-0 w-5 h-5 rounded-full border-4 border-white shadow-md z-10 bg-amber-500 animate-pulse" />
            <div className="space-y-2">
              <h3 className="text-lg font-black uppercase tracking-tight text-amber-600">
                Etapa Atual - {process.current_node.label}
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Aguardando a tua ação ou do teu grupo
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TaskTimelineView;