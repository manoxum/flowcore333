"use client";

import React, { useMemo } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Settings2, X, Trash2, RefreshCw
} from 'lucide-react';
import AssignmentSettings from './AssignmentSettings';
import FieldSettings from './FieldSettings';
import LayoutSettings from './LayoutSettings';
import MergeSettings from './MergeSettings';
import ReturnSettings from './ReturnSettings';
import StartSettings from './StartSettings';
import DecisionSettings from './DecisionSettings';
import DocSettings from './DocSettings';
import ApprovalSettings from './ApprovalSettings';
import SubflowSettings from './SubflowSettings';
import { FlowNode, FlowEdge, NodeData, Field, Flow } from '@/models';
import { cn } from '@/lib/utils';

interface FlowEditorPropertiesProps {
  selectedNode: FlowNode | undefined;
  selectedEdge: FlowEdge | undefined;
  nodes: FlowNode[];
  edges: FlowEdge[];
  onClose: () => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  updateEdgeData: (edgeId: string, label: string, data?: any) => void;
  removeEdge?: (edgeId: string) => void;
  removeNode?: (nodeId: string) => void;
  addField: (type?: string, label?: string) => void;
  updateField: (fieldId: string, updates: Partial<Field>) => void;
  removeField: (fieldId: string) => void;
  isPublic: boolean;
  allFlows?: Flow[];
  onOpenSubflow?: (targetId: string, targetName: string) => void;
}

const FlowEditorProperties = ({ 
  selectedNode, 
  selectedEdge, 
  nodes,
  edges,
  onClose, 
  updateNodeData, 
  updateEdgeData,
  removeEdge,
  removeNode,
  addField, 
  updateField, 
  removeField,
  isPublic,
  allFlows = [],
  onOpenSubflow
}: FlowEditorPropertiesProps) => {
  const startNode = useMemo(() => nodes.find(n => n.type === 'start'), [nodes]);
  const possibleStates = startNode?.data.possibleStates || ['PENDENTE', 'APROVADO', 'REPROVADO', 'CONCLUÍDO'];

  const precedingNodeIds = useMemo(() => {
    if (!selectedNode) return new Set<string>();
    const preceding = new Set<string>();
    const queue = [String(selectedNode.id)];
    const visited = new Set<string>();
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);
      edges.forEach(edge => {
        if (String(edge.target) === currentId) {
          preceding.add(String(edge.source));
          queue.push(String(edge.source));
        }
      });
    }
    return preceding;
  }, [selectedNode, edges]);

  const availableVariables = useMemo(() => {
    if (!selectedNode) return [];
    const vars: any[] = [];
    
    nodes.filter(n => precedingNodeIds.has(String(n.id)) || String(n.id) === String(selectedNode.id)).forEach(n => {
      const isCurrentNode = String(n.id) === String(selectedNode.id);
      const prefix = isCurrentNode ? "" : `${n.data.label} > `;

      if (n.type === 'merge') {
        const mConfig = n.data.mergeConfig;
        if (mConfig) {
          (mConfig.mappings || []).forEach((m) => {
            vars.push({ id: `merge-${n.id}-${m.targetLabel}`, label: `${prefix}${m.targetLabel}`, nodeId: n.id });
          });
          (mConfig.formulas || []).forEach((f) => {
            vars.push({ id: f.id, label: `${prefix}${f.label}`, nodeId: n.id });
          });
        }
      } else if (n.type === 'start' || n.type === 'form' || n.type === 'approval') {
        (n.data.config?.fields || []).forEach((f) => {
          vars.push({ 
            id: String(f.id), 
            label: `${prefix}${f.label}`, 
            nodeId: n.id, 
            type: f.type, 
            parentId: f.parentId ? String(f.parentId) : undefined 
          });
        });
      }
    });
    return vars;
  }, [nodes, selectedNode, precedingNodeIds]);

  if (!selectedNode && !selectedEdge) return null;

  const isDecision = selectedNode?.type === 'decision';
  const isSubflow = selectedNode?.type === 'subflow';
  const isStart = selectedNode?.type === 'start';
  const isEnd = selectedNode?.type === 'end';
  const isApproval = selectedNode?.type === 'approval';
  const isMerge = selectedNode?.type === 'merge';
  const isDoc = selectedNode?.type === 'doc';
  const isForm = selectedNode?.type === 'form' || isStart;

  return (
    <div className="w-[400px] bg-white border-l shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right-4 duration-300 z-10">
      <div className="px-6 py-5 border-b bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
            <Settings2 size={18} />
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-900">Propriedades</h3>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
              {selectedNode ? `Etapa: ${selectedNode.data.label}` : 'Configuração de Transição'}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full hover:bg-slate-200 transition-colors">
          <X size={18} />
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-8">
          {selectedNode && (
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nome da Etapa</Label>
                  {!isStart && (
                    <Button variant="ghost" size="sm" onClick={() => removeNode?.(String(selectedNode.id))} className="h-7 px-2 text-[9px] font-bold uppercase gap-1.5 text-destructive hover:bg-destructive/5">
                      <Trash2 size={12} /> Eliminar
                    </Button>
                  )}
                </div>
                <Input 
                  value={selectedNode.data.label} 
                  onChange={(e) => updateNodeData(String(selectedNode.id), { label: e.target.value })} 
                  className="h-11 px-4 rounded-xl border-slate-200 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium" 
                />
              </div>

              <Tabs defaultValue={isStart ? "states" : isDecision ? "decision" : isMerge ? "merge" : isEnd ? "returns" : isDoc ? "document" : isApproval ? "approval" : isSubflow ? "subflow" : "config"} className="w-full">
                <TabsList className={cn(
                  "w-full grid p-1 bg-slate-100 rounded-2xl h-12",
                  isStart ? "grid-cols-4" : "grid-cols-3"
                )}>
                  {isStart ? (
                    <>
                      <TabsTrigger value="states" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Estados</TabsTrigger>
                      <TabsTrigger value="config" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Campos</TabsTrigger>
                      <TabsTrigger value="layout" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Layout</TabsTrigger>
                      <TabsTrigger value="responsavel" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Resp.</TabsTrigger>
                    </>
                  ) : isDecision ? (
                    <>
                      <TabsTrigger value="decision" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter col-span-2">Decisão</TabsTrigger>
                      <TabsTrigger value="status" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Estado</TabsTrigger>
                    </>
                  ) : isMerge ? (
                    <>
                      <TabsTrigger value="merge" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter col-span-2">Merge</TabsTrigger>
                      <TabsTrigger value="status" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Estado</TabsTrigger>
                    </>
                  ) : isSubflow ? (
                    <>
                      <TabsTrigger value="subflow" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter col-span-2">Sub-fluxo</TabsTrigger>
                      <TabsTrigger value="status" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Estado</TabsTrigger>
                    </>
                  ) : isEnd ? (
                    <TabsTrigger value="returns" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter col-span-3">Retornos</TabsTrigger>
                  ) : isDoc ? (
                    <>
                      <TabsTrigger value="document" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter col-span-2">Documento</TabsTrigger>
                      <TabsTrigger value="status" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Estado</TabsTrigger>
                    </>
                  ) : isApproval ? (
                    <>
                      <TabsTrigger value="approval" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Aprovação</TabsTrigger>
                      <TabsTrigger value="responsavel" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Resp.</TabsTrigger>
                      <TabsTrigger value="config" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Campos</TabsTrigger>
                    </>
                  ) : (
                    <>
                      <TabsTrigger value="config" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Campos</TabsTrigger>
                      <TabsTrigger value="responsavel" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Resp.</TabsTrigger>
                      <TabsTrigger value="layout" className="rounded-xl text-[10px] font-bold uppercase tracking-tighter">Layout</TabsTrigger>
                    </>
                  )}
                </TabsList>

                <div className="mt-8">
                  {!isStart && !isEnd && (
                    <TabsContent value="status" className="space-y-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border space-y-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <RefreshCw size={14} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Atualização de Estado</span>
                        </div>
                        <Select 
                          value={selectedNode.data.stateUpdateMode || 'none'} 
                          onValueChange={(val: any) => updateNodeData(String(selectedNode.id), { stateUpdateMode: val })}
                        >
                          <SelectTrigger className="h-9 text-xs bg-white"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Não atualizar estado</SelectItem>
                            <SelectItem value="auto">Atualizar automaticamente</SelectItem>
                            <SelectItem value="user">Utilizador escolhe estado</SelectItem>
                          </SelectContent>
                        </Select>
                        {selectedNode.data.stateUpdateMode === 'auto' && (
                          <Select 
                            value={selectedNode.data.targetState || ''} 
                            onValueChange={(val) => updateNodeData(String(selectedNode.id), { targetState: val })}
                          >
                            <SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Escolher estado..." /></SelectTrigger>
                            <SelectContent>
                              {possibleStates.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </TabsContent>
                  )}

                  {isStart && (
                    <TabsContent value="states">
                      <StartSettings node={selectedNode} updateNodeData={updateNodeData} />
                    </TabsContent>
                  )}

                  {isDecision && (
                    <TabsContent value="decision">
                      <DecisionSettings 
                        node={selectedNode} 
                        edges={edges} 
                        updateNodeData={updateNodeData} 
                        updateEdgeData={updateEdgeData}
                        availableVariables={availableVariables}
                      />
                    </TabsContent>
                  )}

                  {isMerge && (
                    <TabsContent value="merge">
                      <MergeSettings node={selectedNode} nodes={nodes} edges={edges} updateNodeData={updateNodeData} />
                    </TabsContent>
                  )}

                  {isSubflow && (
                    <TabsContent value="subflow">
                      <SubflowSettings 
                        node={selectedNode} 
                        allFlows={allFlows} 
                        availableVariables={availableVariables} 
                        updateNodeData={updateNodeData}
                        onOpenSubflow={onOpenSubflow}
                      />
                    </TabsContent>
                  )}

                  {isEnd && (
                    <TabsContent value="returns">
                      <ReturnSettings node={selectedNode} availableVariables={availableVariables} updateNodeData={updateNodeData} />
                    </TabsContent>
                  )}

                  {isDoc && (
                    <TabsContent value="document">
                      <DocSettings node={selectedNode} updateNodeData={updateNodeData} availableVariables={availableVariables} />
                    </TabsContent>
                  )}

                  {isApproval && (
                    <TabsContent value="approval">
                      <ApprovalSettings 
                        node={selectedNode} 
                        nodes={nodes} 
                        precedingNodeIds={precedingNodeIds} 
                        updateNodeData={updateNodeData} 
                      />
                    </TabsContent>
                  )}

                  {(isForm || isApproval || isStart) && (
                    <>
                      <TabsContent value="config" className="space-y-6">
                        {!isStart && (
                          <div className="p-4 bg-slate-50 rounded-2xl border space-y-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <RefreshCw size={14} />
                              <span className="text-[10px] font-black uppercase tracking-widest">Atualização de Estado</span>
                            </div>
                            <Select 
                              value={selectedNode.data.stateUpdateMode || 'none'} 
                              onValueChange={(val: any) => updateNodeData(String(selectedNode.id), { stateUpdateMode: val })}
                            >
                              <SelectTrigger className="h-9 text-xs bg-white"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Não atualizar estado</SelectItem>
                                <SelectItem value="auto">Atualizar automaticamente</SelectItem>
                                <SelectItem value="user">Utilizador escolhe estado</SelectItem>
                              </SelectContent>
                            </Select>
                            {selectedNode.data.stateUpdateMode === 'auto' && (
                              <Select 
                                value={selectedNode.data.targetState || ''} 
                                onValueChange={(val) => updateNodeData(String(selectedNode.id), { targetState: val })}
                              >
                                <SelectTrigger className="h-9 text-xs bg-white"><SelectValue placeholder="Escolher estado..." /></SelectTrigger>
                                <SelectContent>
                                  {possibleStates.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        )}
                        <FieldSettings node={selectedNode} updateNodeData={updateNodeData} addField={() => addField()} updateField={updateField} removeField={removeField} availableTimelineVariables={availableVariables} />
                      </TabsContent>
                      <TabsContent value="responsavel">
                        <AssignmentSettings node={selectedNode} updateNodeData={updateNodeData} isPublic={isPublic} />
                      </TabsContent>
                      <TabsContent value="layout">
                        <LayoutSettings node={selectedNode} addField={addField} updateNodeData={updateNodeData} updateField={updateField} removeField={removeField} />
                      </TabsContent>
                    </>
                  )}
                </div>
              </Tabs>
            </div>
          )}

          {selectedEdge && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Texto da Ação</Label>
                <Input 
                  value={selectedEdge.label || ''} 
                  onChange={(e) => updateEdgeData(String(selectedEdge.id), e.target.value)} 
                  className="h-11 px-4 rounded-xl border-slate-200" 
                />
              </div>
              <Button variant="ghost" size="sm" onClick={() => removeEdge?.(String(selectedEdge.id))} className="w-full h-10 gap-2 text-destructive hover:bg-destructive/5 font-bold uppercase text-[10px]">
                <Trash2 size={16} /> Eliminar Transição
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default FlowEditorProperties;