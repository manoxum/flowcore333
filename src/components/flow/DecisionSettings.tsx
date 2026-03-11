"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from '@/components/ui/switch';
import { GitBranch, Cpu, Settings2 } from 'lucide-react';
import { FlowNode, NodeData, FlowEdge } from '@/models';
import LogicBuilder from './LogicBuilder';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface DecisionSettingsProps {
  node: FlowNode;
  edges: FlowEdge[];
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  updateEdgeData: (edgeId: string, label: string, data?: any) => void;
  availableVariables: any[];
}

const DecisionSettings = ({ node, edges, updateNodeData, updateEdgeData, availableVariables }: DecisionSettingsProps) => {
  const isAuto = node.data.decisionMode === 'auto';
  const outgoingEdges = edges.filter(e => String(e.source) === String(node.id));

  return (
    <div className="space-y-8">
      <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-700">
            {isAuto ? <Cpu size={16} /> : <GitBranch size={16} />}
            <span className="text-[10px] font-black uppercase tracking-widest">Modo de Decisão</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold uppercase text-amber-600">{isAuto ? 'Automática' : 'Manual'}</span>
            <Switch 
              checked={isAuto} 
              onCheckedChange={(val) => updateNodeData(String(node.id), { decisionMode: val ? 'auto' : 'manual' })} 
            />
          </div>
        </div>

        {!isAuto && (
          <div className="space-y-2 pt-2 border-t border-amber-200/50">
            <Label className="text-[9px] font-black uppercase text-amber-700">Seleção do Utilizador</Label>
            <Select 
              value={node.data.selectionMode || 'one'} 
              onValueChange={(val: any) => updateNodeData(String(node.id), { selectionMode: val })}
            >
              <SelectTrigger className="h-8 text-[10px] bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="one">Escolha Única (Apenas 1 caminho)</SelectItem>
                <SelectItem value="several">Escolha Múltipla (Vários caminhos)</SelectItem>
                <SelectItem value="all">Avançar para todos os válidos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-500">
          <Settings2 size={14} />
          <span className="text-[10px] font-black uppercase tracking-widest">Regras de Saída</span>
        </div>

        <div className="space-y-4">
          {outgoingEdges.map((edge, idx) => (
            <div key={edge.id} className="p-4 border rounded-2xl bg-slate-50 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="bg-white text-[9px] font-bold uppercase border-primary/20 text-primary">
                  Caminho {idx + 1}
                </Badge>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-[9px] font-black uppercase text-slate-400">Texto da Ação</Label>
                  <Input 
                    value={edge.label || ''} 
                    onChange={(e) => updateEdgeData(String(edge.id), e.target.value)} 
                    className="h-8 text-xs bg-white rounded-xl" 
                    placeholder="Ex: Aprovar" 
                  />
                </div>
                <div className="space-y-2 pt-2 border-t border-dashed">
                  <p className="text-[9px] font-black uppercase text-blue-600">Condição de Ativação</p>
                  <LogicBuilder 
                    rule={edge.data?.rule} 
                    onChange={(newRule) => updateEdgeData(String(edge.id), edge.label || '', { rule: newRule })}
                    availableVariables={availableVariables}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DecisionSettings;