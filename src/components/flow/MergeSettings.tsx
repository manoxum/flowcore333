"use client";

import React, { useMemo } from 'react';
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Trash2, AlertTriangle, ArrowRight, 
  Calculator, Link as LinkIcon, X, Clock
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import FormulaEditor from './FormulaEditor';
import { FlowNode, FlowEdge, NodeData } from '@/models';

interface MergeSettingsProps {
  node: FlowNode;
  nodes: FlowNode[];
  edges: FlowEdge[];
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
}

const MergeSettings = ({ node, nodes, edges, updateNodeData }: MergeSettingsProps) => {
  const incomingNodes = useMemo(() => {
    const ids = edges.filter(e => String(e.target) === String(node.id)).map(e => String(e.source));
    return nodes.filter(n => ids.includes(String(n.id)));
  }, [node, nodes, edges]);

  const incomingFields = useMemo(() => {
    return incomingNodes.flatMap(n => (n.data.config?.fields || []).map((f) => ({
      ...f,
      nodeLabel: n.data.label,
      nodeId: String(n.id),
      uniqueId: `${n.id}-${f.id}`
    })));
  }, [incomingNodes]);

  const conflicts = useMemo(() => {
    const counts: Record<string, any[]> = {};
    incomingFields.forEach(f => {
      if (!counts[f.label]) counts[f.label] = [];
      counts[f.label].push(f);
    });
    return Object.entries(counts).filter(([_, list]) => list.length > 1);
  }, [incomingFields]);

  const config = node.data.mergeConfig || { waitRule: 'all', resolutions: {}, mappings: [], formulas: [] };

  const updateConfig = (updates: Partial<NonNullable<NodeData['mergeConfig']>>) => {
    updateNodeData(String(node.id), { mergeConfig: { ...config, ...updates } });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border">
        <div className="flex items-center gap-2 text-slate-600">
          <Clock size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Regra de Sincronização</span>
        </div>
        <Select 
          value={config.waitRule} 
          onValueChange={(val: any) => updateConfig({ waitRule: val })}
        >
          <SelectTrigger className="h-10 text-xs bg-white rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Esperar por todas as ramificações</SelectItem>
            <SelectItem value="first">Avançar com a primeira que chegar</SelectItem>
            <SelectItem value="groups">Grupos de espera personalizados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-amber-500" />
          <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Resolução de Conflitos</Label>
        </div>
        
        {conflicts.length > 0 ? (
          <div className="space-y-3">
            {conflicts.map(([label, sources]) => (
              <div key={label} className="p-3 border border-amber-100 bg-amber-50/30 rounded-xl space-y-2">
                <p className="text-xs font-bold text-amber-900">Campo duplicado: <span className="underline">{label}</span></p>
                <Select 
                  value={config.resolutions[label] || ''} 
                  onValueChange={(val) => updateConfig({ resolutions: { ...config.resolutions, [label]: val } })}
                >
                  <SelectTrigger className="h-8 text-[10px] bg-white">
                    <SelectValue placeholder="Escolher fonte prioritária..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sources.map((s: any) => (
                      <SelectItem key={s.uniqueId} value={s.uniqueId} className="text-[10px]">
                        Vindo de: {s.nodeLabel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-muted-foreground italic px-1">Nenhum conflito de nome detectado.</p>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-500">
            <LinkIcon size={14} />
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mapeamento de Saída</Label>
          </div>
          <Button variant="ghost" size="sm" onClick={() => updateConfig({ mappings: [...(config.mappings || []), { sourceId: '', targetLabel: '' }] })} className="h-6 text-[9px] font-bold uppercase text-primary">+ Mapear</Button>
        </div>

        <div className="space-y-2">
          {(config.mappings || []).map((m, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2 bg-slate-50 rounded-xl border border-slate-100">
              <div className="col-span-5">
                <Select 
                  value={m.sourceId} 
                  onValueChange={(val) => {
                    const newMappings = [...(config.mappings || [])];
                    newMappings[idx].sourceId = val;
                    updateConfig({ mappings: newMappings });
                  }}
                >
                  <SelectTrigger className="h-7 text-[9px] bg-white"><SelectValue placeholder="Origem..." /></SelectTrigger>
                  <SelectContent>
                    {incomingFields.map(f => (
                      <SelectItem key={f.uniqueId} value={f.uniqueId} className="text-[10px]">{f.nodeLabel} {" > "} {f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1 flex justify-center text-slate-300"><ArrowRight size={12} /></div>
              <div className="col-span-5">
                <Input 
                  placeholder="Novo nome..." 
                  value={m.targetLabel} 
                  onChange={(e) => {
                    const newMappings = [...(config.mappings || [])];
                    newMappings[idx].targetLabel = e.target.value;
                    updateConfig({ mappings: newMappings });
                  }}
                  className="h-7 text-[9px] bg-white"
                />
              </div>
              <div className="col-span-1 flex justify-end">
                <Button variant="ghost" size="icon" onClick={() => updateConfig({ mappings: (config.mappings || []).filter((_, i) => i !== idx) })} className="h-6 w-6 text-destructive"><X size={12} /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <Calculator size={14} />
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Campos Calculados</Label>
          </div>
          <Button variant="ghost" size="sm" onClick={() => updateConfig({ formulas: [...(config.formulas || []), { id: `calc-${Date.now()}`, label: 'Novo Cálculo', formula: '', type: 'numeric' }] })} className="h-6 text-[9px] font-bold uppercase text-primary">+ Calcular</Button>
        </div>

        <div className="space-y-4">
          {(config.formulas || []).map((f, idx) => (
            <div key={f.id} className="p-4 bg-indigo-50/30 rounded-2xl border border-indigo-100 space-y-3 relative group">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => updateConfig({ formulas: config.formulas.filter((_, i) => i !== idx) })}
                className="absolute top-2 right-2 h-6 w-6 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[8px] font-black uppercase text-slate-400">Nome do Campo</Label>
                  <Input 
                    value={f.label} 
                    onChange={(e) => {
                      const newFormulas = [...config.formulas];
                      newFormulas[idx].label = e.target.value;
                      updateConfig({ formulas: newFormulas });
                    }}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[8px] font-black uppercase text-slate-400">Tipo de Cálculo</Label>
                  <Select 
                    value={f.type} 
                    onValueChange={(val: any) => {
                      const newFormulas = [...config.formulas];
                      newFormulas[idx].type = val;
                      updateConfig({ formulas: newFormulas });
                    }}
                  >
                    <SelectTrigger className="h-8 text-[10px] bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="numeric">Numérico</SelectItem>
                      <SelectItem value="temporal">Temporal (Datas)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <FormulaEditor 
                value={f.formula} 
                onChange={(val) => {
                  const newFormulas = [...config.formulas];
                  newFormulas[idx].formula = val;
                  updateConfig({ formulas: newFormulas });
                }}
                availableFields={incomingFields as any}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MergeSettings;