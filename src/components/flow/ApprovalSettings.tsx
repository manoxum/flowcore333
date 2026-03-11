"use client";

import React, { useMemo } from 'react';
import { Label } from "@/components/ui/label";
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ShieldCheck, RotateCcw, Info } from 'lucide-react';
import { FlowNode, NodeData } from '@/models';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ApprovalSettingsProps {
  node: FlowNode;
  nodes: FlowNode[];
  precedingNodeIds: Set<string>;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
}

const ApprovalSettings = ({ node, nodes, precedingNodeIds, updateNodeData }: ApprovalSettingsProps) => {
  const precedingNodes = useMemo(() => {
    return nodes.filter(n => precedingNodeIds.has(String(n.id)) && String(n.id) !== String(node.id));
  }, [nodes, precedingNodeIds, node.id]);

  const selectedReturns = node.data.returnNodes || [];

  const toggleReturnNode = (id: string) => {
    const newReturns = selectedReturns.includes(id)
      ? selectedReturns.filter(rid => rid !== id)
      : [...selectedReturns, id];
    updateNodeData(String(node.id), { returnNodes: newReturns });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Instruções de Aprovação</Label>
        <Textarea 
          value={node.data.instructions || ''} 
          onChange={(e) => updateNodeData(String(node.id), { instructions: e.target.value })}
          placeholder="Ex: Verifique se o valor da fatura coincide com o anexo..."
          className="min-h-[100px] rounded-2xl border-2 resize-none text-sm"
        />
      </div>

      <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-orange-700">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Segurança</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase text-orange-600">Exigir PIN</span>
            <Switch 
              checked={node.data.requirePin} 
              onCheckedChange={(val) => updateNodeData(String(node.id), { requirePin: val })} 
            />
          </div>
        </div>
        <p className="text-[10px] text-orange-800/70 leading-relaxed italic">
          Se ativo, o utilizador deve introduzir o seu PIN pessoal de 4 dígitos para confirmar a aprovação.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-600">
          <RotateCcw size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Etapas de Retorno (Rejeição)</span>
        </div>
        
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Selecione para quais etapas o aprovador pode devolver o processo caso não o aprove.
        </p>

        <ScrollArea className="h-[200px] pr-4">
          <div className="space-y-2">
            {precedingNodes.length > 0 ? (
              precedingNodes.map((n) => (
                <div 
                  key={n.id} 
                  className="flex items-center justify-between p-3 bg-white border rounded-xl hover:border-primary/30 transition-colors cursor-pointer group"
                  onClick={() => toggleReturnNode(String(n.id))}
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-900">{n.data.label}</span>
                    <span className="text-[9px] font-medium text-muted-foreground uppercase">{n.type}</span>
                  </div>
                  <Checkbox 
                    checked={selectedReturns.includes(String(n.id))} 
                    onCheckedChange={() => toggleReturnNode(String(n.id))}
                  />
                </div>
              ))
            ) : (
              <div className="py-8 text-center border-2 border-dashed rounded-2xl">
                <Info size={16} className="mx-auto text-slate-300 mb-1" />
                <p className="text-[9px] text-slate-400 font-bold uppercase">Nenhuma etapa anterior disponível.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default ApprovalSettings;