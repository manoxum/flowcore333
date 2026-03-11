"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessSidebarProps {
  process: any;
  flowDef: any;
}

const ProcessSidebar = ({ process, flowDef }: ProcessSidebarProps) => {
  return (
    <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
      <CardHeader className="bg-slate-50/80 border-b p-8">
        <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Informação de Contexto</CardTitle>
      </CardHeader>
      <CardContent className="p-8 space-y-8">
        <div className="space-y-3">
          <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Responsável Atual</Label>
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-[24px] border border-slate-100 group hover:bg-white hover:shadow-lg transition-all duration-500">
            <Avatar className="h-12 w-12 border-4 border-white shadow-md group-hover:scale-110 transition-transform">
              <AvatarFallback className="bg-primary/10 text-primary font-black text-sm">
                {process.assigned_to ? process.assigned_to[0] : '?'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden flex-1">
              <span className="text-sm font-black uppercase tracking-tight text-slate-900 truncate">
                {process.assigned_to || 'Aguardando Claim'}
              </span>
              <span className="text-[10px] font-bold text-slate-400 truncate tracking-tighter">
                {process.assigned_to ? 'Tarefa em execução' : 'Disponível para o grupo'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <Label className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Data de Início</Label>
            <p className="text-xs font-black text-slate-900">{new Date(process.created_at).toLocaleDateString()}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <Label className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Versão Engine</Label>
            <p className="text-xs font-black text-slate-900">v{process.flow.version}.0.4</p>
          </div>
        </div>

        <Separator className="bg-slate-100" />

        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Progresso do Fluxo</Label>
            <Badge variant="secondary" className="text-[8px] font-black uppercase bg-slate-100 text-slate-500">
              {process.flow.nodes.length} Etapas
            </Badge>
          </div>
          <div className="space-y-0 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
            {process.flow.nodes.map((n: any, idx: number) => {
              const isCurrent = n.node_key === process.current_node.node_key;
              const isPast = process.history.some((h: any) => h.node_label === n.label);
              
              return (
                <div key={n.node_key} className="flex items-center gap-5 pb-6 last:pb-0 relative group">
                  <div className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 z-10 transition-all duration-500",
                    isCurrent ? "bg-primary text-white shadow-lg shadow-primary/30 scale-125" : 
                    isPast ? "bg-emerald-500 text-white shadow-md" : "bg-white border-2 border-slate-100 text-slate-300"
                  )}>
                    {isPast && !isCurrent ? <CheckCircle2 size={14} /> : idx + 1}
                  </div>
                  <div className="flex flex-col">
                    <span className={cn(
                      "text-[11px] font-black uppercase tracking-widest transition-colors",
                      isCurrent ? "text-primary" : isPast ? "text-slate-900" : "text-slate-400"
                    )}>
                      {n.label}
                    </span>
                    {isCurrent && <span className="text-[8px] font-bold text-primary/60 uppercase animate-pulse">Etapa Atual</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessSidebar;