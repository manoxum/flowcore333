"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileOutput, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import { FlowNode, NodeData } from '@/models';
import LogicBuilder from './LogicBuilder';
import { cn } from '@/lib/utils';

interface ReturnSettingsProps {
  node: FlowNode;
  availableVariables: Array<{ id: string; label: string; type?: string }>;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
}

const ReturnSettings = ({ node, availableVariables, updateNodeData }: ReturnSettingsProps) => {
  const selectedReturns = node.data.returns || [];

  const toggleReturn = (varId: string) => {
    const newReturns = selectedReturns.includes(varId)
      ? selectedReturns.filter((id) => id !== varId)
      : [...selectedReturns, varId];
    updateNodeData(String(node.id), { returns: newReturns });
  };

  return (
    <div className="space-y-8">
      <div className="p-5 bg-slate-900 text-white rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle2 size={18} />
          <span className="text-[11px] font-black uppercase tracking-widest">Lógica de Desfecho</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Defina a condição que determina se este fluxo terminou com **Sucesso**. Se a condição não for atendida, o fluxo será marcado como **Falha**.
        </p>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <LogicBuilder 
            rule={node.data.completionLogic} 
            onChange={(newRule) => updateNodeData(String(node.id), { completionLogic: newRule })}
            availableVariables={availableVariables}
          />
        </div>
        <div className="flex items-center gap-2 p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
          <AlertTriangle size={14} className="text-amber-400 shrink-0" />
          <p className="text-[9px] text-amber-200">Esta informação será exposta ao fluxo que chamou este processo.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-600">
            <FileOutput size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Variáveis de Retorno</span>
          </div>
          <span className="text-[9px] font-bold text-slate-400">{selectedReturns.length} Selecionadas</span>
        </div>
        
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-2">
            {availableVariables.length > 0 ? (
              availableVariables.map((v) => (
                <div 
                  key={v.id} 
                  className={cn(
                    "flex items-center justify-between p-3 border rounded-xl transition-all cursor-pointer group",
                    selectedReturns.includes(v.id) ? "bg-emerald-50 border-emerald-200" : "bg-white hover:border-emerald-200"
                  )}
                  onClick={() => toggleReturn(v.id)}
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-900">{v.label}</span>
                    <span className="text-[9px] font-medium text-muted-foreground uppercase">{v.type || 'Dado'}</span>
                  </div>
                  <Checkbox 
                    checked={selectedReturns.includes(v.id)} 
                    onCheckedChange={() => toggleReturn(v.id)}
                  />
                </div>
              ))
            ) : (
              <div className="py-8 text-center border-2 border-dashed rounded-2xl">
                <Info size={20} className="mx-auto text-slate-300 mb-2" />
                <p className="text-[10px] text-muted-foreground font-medium">Nenhuma variável encontrada.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default ReturnSettings;