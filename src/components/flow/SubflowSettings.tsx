"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Link as LinkIcon, X, Info, Loader2, Target } from 'lucide-react';
import { FlowNode, NodeData, Flow, Field } from '@/models';
import FormulaEditor from './FormulaEditor';
import { cn } from '@/lib/utils';
import { useDataProvider } from '@/services/DataProvider';

interface SubflowSettingsProps {
  node: FlowNode;
  allFlows: Flow[];
  availableVariables: any[];
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  onOpenSubflow?: (id: string, name: string) => void;
}

const SubflowSettings = ({ node, allFlows, availableVariables, updateNodeData, onOpenSubflow }: SubflowSettingsProps) => {
  const dataProvider = useDataProvider();
  const [targetFlowFields, setTargetFlowFields] = useState<Field[]>([]);
  const [loadingFields, setLoadingFields] = useState(false);

  const mappings = node.data.subflowMappings || [];
  const targetFlowId = node.data.target_flow_id;

  // Carregar campos do nó "Início" do fluxo de destino
  useEffect(() => {
    const loadTargetFields = async () => {
      if (!targetFlowId) {
        setTargetFlowFields([]);
        return;
      }

      setLoadingFields(true);
      try {
        const flowSummary = allFlows.find(f => Number(f.id) === Number(targetFlowId));
        if (flowSummary) {
          const detailedFlow = await dataProvider.getFlow(flowSummary.uid);
          if (detailedFlow) {
            const startNode = detailedFlow.nodes.find(n => n.type === 'start');
            setTargetFlowFields(startNode?.fields || []);
          }
        }
      } catch (err) {
        console.error("Erro ao carregar campos do sub-fluxo:", err);
      } finally {
        setLoadingFields(false);
      }
    };

    loadTargetFields();
  }, [targetFlowId, allFlows, dataProvider]);

  const handleAddMapping = () => {
    updateNodeData(String(node.id), { 
      subflowMappings: [...mappings, { targetFieldId: '', sourceVarId: '', formula: '', mode: 'direct' }] 
    });
  };

  const updateMapping = (idx: number, updates: any) => {
    const newMappings = [...mappings];
    newMappings[idx] = { ...newMappings[idx], ...updates };
    updateNodeData(String(node.id), { subflowMappings: newMappings });
  };

  return (
    <div className="space-y-8">
      {/* Seleção do Fluxo */}
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Fluxo de Destino</Label>
        <div className="flex gap-2">
          <Select 
            value={String(targetFlowId || '')} 
            onValueChange={(val) => updateNodeData(String(node.id), { target_flow_id: Number(val) })}
          >
            <SelectTrigger className="h-11 rounded-xl border-2 flex-1">
              <SelectValue placeholder="Escolher processo..." />
            </SelectTrigger>
            <SelectContent>
              {allFlows.filter(f => f.id !== node.flow_id).map(f => (
                <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {targetFlowId && (
            <Button 
              variant="outline" 
              size="icon" 
              className="h-11 w-11 rounded-xl border-2"
              onClick={() => {
                const f = allFlows.find(x => Number(x.id) === Number(targetFlowId));
                if (f) onOpenSubflow?.(f.uid, f.name);
              }}
            >
              <ArrowRight size={18} />
            </Button>
          )}
        </div>
      </div>

      {/* Mapeamento de Parâmetros */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-600">
            <LinkIcon size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Mapeamento de Parâmetros</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleAddMapping} 
            disabled={!targetFlowId || loadingFields}
            className="h-6 text-[9px] font-bold uppercase text-primary"
          >
            + Mapear
          </Button>
        </div>

        {!targetFlowId ? (
          <div className="py-8 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
            <Info size={20} className="mx-auto text-slate-300 mb-2" />
            <p className="text-[10px] text-muted-foreground font-medium">Selecione um fluxo primeiro.</p>
          </div>
        ) : loadingFields ? (
          <div className="py-8 text-center">
            <Loader2 className="animate-spin mx-auto text-primary" size={20} />
            <p className="text-[9px] font-bold uppercase text-slate-400 mt-2">A ler interface do sub-fluxo...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mappings.map((m, idx) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 relative group">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => updateNodeData(String(node.id), { subflowMappings: mappings.filter((_, i) => i !== idx) })}
                  className="absolute top-2 right-2 h-6 w-6 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </Button>

                {/* Seletor de Modo */}
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-slate-400">Tipo de Mapeamento</span>
                  <div className="flex bg-white p-0.5 rounded-lg border shadow-sm">
                    <button 
                      onClick={() => updateMapping(idx, { formula: undefined, mode: 'direct' })}
                      className={cn(
                        "text-[8px] font-black uppercase px-2 py-1 rounded-md transition-all", 
                        m.mode === 'direct' ? "bg-primary text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                      )}
                    >Direto</button>
                    <button 
                      onClick={() => updateMapping(idx, { formula: '0', mode: 'calculated' })}
                      className={cn(
                        "text-[8px] font-black uppercase px-2 py-1 rounded-md transition-all", 
                        m.mode === 'calculated' ? "bg-primary text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                      )}
                    >Calculado</button>
                  </div>
                </div>

                {/* Origem do Dado */}
                <div className="space-y-2">
                  <Label className="text-[8px] font-black uppercase text-slate-400 flex items-center gap-1">
                    {m.mode === 'direct' ? 'Variável da Timeline Atual' : 'Fórmula de Cálculo'}
                  </Label>
                  {m.mode === 'direct' ? (
                    <Select 
                      value={m.sourceVarId} 
                      onValueChange={(val) => updateMapping(idx, { sourceVarId: val })}
                    >
                      <SelectTrigger className="h-9 text-xs bg-white rounded-xl border-slate-200">
                        <SelectValue placeholder="Escolher variável..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableVariables.map(v => (
                          <SelectItem key={v.id} value={v.id} className="text-[10px]">{v.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <FormulaEditor 
                      value={m.formula || ''} 
                      onChange={(v) => updateMapping(idx, { formula: v })}
                      availableFields={availableVariables}
                    />
                  )}
                </div>

                <div className="flex justify-center py-1">
                  <ArrowRight size={14} className="text-slate-300" />
                </div>

                {/* Destino no Sub-fluxo */}
                <div className="space-y-2">
                  <Label className="text-[8px] font-black uppercase text-slate-400 flex items-center gap-1">
                    <Target size={10} /> Campo de Destino (Início do Sub-fluxo)
                  </Label>
                  <Select 
                    value={m.targetFieldId} 
                    onValueChange={(val) => updateMapping(idx, { targetFieldId: val })}
                  >
                    <SelectTrigger className="h-9 text-xs bg-white rounded-xl border-primary/20 text-primary font-bold">
                      <SelectValue placeholder="Selecionar campo de destino..." />
                    </SelectTrigger>
                    <SelectContent>
                      {targetFlowFields.length > 0 ? (
                        targetFlowFields.map(f => (
                          <SelectItem key={String(f.id)} value={String(f.id)} className="text-[10px]">
                            {f.label} <span className="text-[8px] opacity-50 ml-1">({f.type})</span>
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-[10px] text-muted-foreground italic text-center">
                          Nenhum campo definido no Início do sub-fluxo.
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            
            {mappings.length === 0 && (
              <div className="py-8 text-center border-2 border-dashed rounded-2xl bg-white/50">
                <Info size={20} className="mx-auto text-slate-300 mb-2" />
                <p className="text-[10px] text-muted-foreground font-medium">Nenhum parâmetro mapeado.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubflowSettings;