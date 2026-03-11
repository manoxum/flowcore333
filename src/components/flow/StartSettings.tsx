"use client";

import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X, Activity, PlayCircle } from 'lucide-react';
import { FlowNode, NodeData } from '@/models';

interface StartSettingsProps {
  node: FlowNode;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
}

const StartSettings = ({ node, updateNodeData }: StartSettingsProps) => {
  const [newState, setNewState] = useState('');
  const states = node.data.possibleStates || ['PENDENTE', 'APROVADO', 'REPROVADO', 'CONCLUÍDO'];

  const addState = () => {
    if (!newState.trim()) return;
    const updated = [...states, newState.trim().toUpperCase()];
    updateNodeData(String(node.id), { possibleStates: updated });
    setNewState('');
  };

  const removeState = (s: string) => {
    updateNodeData(String(node.id), { possibleStates: states.filter(item => item !== s) });
  };

  return (
    <div className="space-y-8">
      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-emerald-700">
          <PlayCircle size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Estado Inicial</span>
        </div>
        <p className="text-[10px] text-emerald-800/70 leading-relaxed">
          Defina qual o estado que o processo assume assim que é submetido pelo utilizador.
        </p>
        <Select 
          value={node.data.targetState || ''} 
          onValueChange={(val) => updateNodeData(String(node.id), { targetState: val })}
        >
          <SelectTrigger className="h-10 text-xs bg-white rounded-xl">
            <SelectValue placeholder="Escolher estado inicial..." />
          </SelectTrigger>
          <SelectContent>
            {states.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Activity size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Dicionário de Estados</span>
        </div>
        
        <div className="flex gap-2">
          <Input 
            value={newState} 
            onChange={e => setNewState(e.target.value)}
            placeholder="Ex: EM ANÁLISE"
            className="h-9 text-xs rounded-xl bg-white"
            onKeyDown={e => e.key === 'Enter' && addState()}
          />
          <Button onClick={addState} size="sm" className="h-9 rounded-xl px-3">
            <Plus size={16} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {states.map(s => (
            <Badge key={s} variant="secondary" className="gap-1.5 py-1 px-2.5 bg-white border shadow-sm text-[9px] font-bold uppercase">
              {s}
              <button onClick={() => removeState(s)} className="text-muted-foreground hover:text-destructive">
                <X size={10} />
              </button>
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StartSettings;