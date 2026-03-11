"use client";

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  addEdge, Background, Controls, useNodesState, useEdgesState, Connection, Edge, BackgroundVariant,
  MarkerType, useReactFlow, ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';
import Layout from '@/components/Layout';
import { useParams, useNavigate } from 'react-router-dom';
import {
  StartNode, EndNode, FormNode, DocNode,
  ApprovalNode, MergeNode, SubFlowNode, DecisionNode
} from '@/components/flow/CustomNodes';
import { showSuccess, showError } from '@/utils/toast';
import FlowEditorHeader from '@/components/flow/FlowEditorHeader';
import FlowEditorSidebar from '@/components/flow/FlowEditorSidebar';
import FlowEditorProperties from '@/components/flow/FlowEditorProperties';
import FormPreviewModal from '@/components/flow/FormPreviewModal';
import AISidebar from '@/components/flow/AISidebar';
import ReviewSidebar from '@/components/flow/ReviewSidebar';
import FlowSubmissionDialog from '@/components/flow/FlowSubmissionDialog';
import { Loader2, ChevronRight, Home, Sparkles } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { NodeData, Flow } from '@/models';
import { useAuthStore } from '@/store/authStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const nodeTypes = {
  start: StartNode,
  end: EndNode,
  form: FormNode,
  doc: DocNode,
  approval: ApprovalNode,
  merge: MergeNode,
  subflow: SubFlowNode,
  decision: DecisionNode,
};

const FlowEditorContent = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const dataProvider = useDataProvider();
  const { setCenter, fitView } = useReactFlow();
  
  const [allFlows, setAllFlows] = useState<Flow[]>([]);
  const [initialState, setInitialState] = useState<{ nodes: any[], edges: any[] } | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<NodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [aiResponse, setAiResponse] = useState<any>(null);
  const [aiMessages, setAiMessages] = useState<any[]>([
    { 
      role: 'assistant', 
      content: "Olá! Sou o teu Arquiteto de Processos. Como posso ajudar a desenhar ou otimizar o teu fluxo hoje?", 
      timestamp: new Date() 
    }
  ]);
  const [activeSidebar, setActiveSidebar] = useState<'properties' | 'review' | 'ai'>('properties');
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [submissionSummary, setSubmissionSummary] = useState({ added: [], removed: [], modified: [], dependencies: [] });
  const [systemContext, setSystemContext] = useState<any>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [flowName, setFlowName] = useState('Novo Fluxo');
  const [isPublic, setIsPublic] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const activeNode = useMemo(() => nodes.find(n => n.id === selectedNodeId) as any, [nodes, selectedNodeId]);
  const activeEdge = useMemo(() => edges.find(e => e.id === selectedEdgeId), [edges, selectedEdgeId]);

  // Ajustar a visualização quando o tamanho do editor muda
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ duration: 400, padding: 0.2 });
    }, 350);
    return () => clearTimeout(timer);
  }, [isMaximized, fitView]);

  const sessionChanges = useMemo(() => {
    if (!initialState) return [];
    const changes: any[] = [];

    nodes.forEach(n => {
      const initial = initialState.nodes.find(i => i.id === n.id);
      if (!initial) {
        changes.push({ 
          id: n.id, 
          label: n.data.label, 
          type: 'added', 
          source: n.data.isAiProposed ? 'ai' : 'user',
          description: 'Nova etapa criada nesta sessão.'
        });
      } else if (JSON.stringify(initial.data) !== JSON.stringify(n.data)) {
        changes.push({ 
          id: n.id, 
          label: n.data.label, 
          type: 'modified', 
          source: n.data.isAiProposed ? 'ai' : 'user',
          description: 'Configurações ou campos alterados.'
        });
      }
    });

    initialState.nodes.forEach(i => {
      if (!nodes.find(n => n.id === i.id)) {
        changes.push({ 
          id: i.id, 
          label: i.data.label, 
          type: 'removed', 
          source: 'user',
          description: 'Etapa removida do fluxo.'
        });
      }
    });

    return changes;
  }, [nodes, initialState]);

  const loadContext = useCallback(async () => {
    try {
      const [roles, workspaces, users, flows] = await Promise.all([
        dataProvider.getRoles(),
        dataProvider.getWorkspaces(),
        dataProvider.getUsers(),
        dataProvider.getFlows()
      ]);
      setSystemContext({ roles, workspaces, users, currentUserPermissions: user?.type === 1 ? ['create_dept', 'create_role', 'create_user'] : [] });
      setAllFlows(flows);
    } catch (e) { console.error(e); }
  }, [dataProvider, user]);

  useEffect(() => { loadContext(); }, [loadContext]);

  const loadFlowData = useCallback(async (flowId: string) => {
    setLoading(true);
    try {
      const flow = await dataProvider.getFlow(flowId);
      if (flow) {
        setFlowName(flow.name);
        setIsPublic(flow.is_public);
        const rfNodes = flow.nodes.map(n => ({
          id: n.node_key,
          type: n.type,
          position: { x: n.position_x, y: n.position_y },
          data: { 
            label: n.label, 
            assignmentType: n.assignment_type,
            assigneeId: n.assignee_id?.split(','),
            deptId: n.dept_id?.split(','),
            roleId: n.role_id?.split(','),
            decisionMode: n.decision_mode,
            requirePin: n.require_pin,
            instructions: n.instructions,
            target_flow_id: n.target_flow_id,
            config: { fields: n.fields } 
          }
        }));
        const rfEdges = flow.edges.map(e => ({
          id: e.uid,
          source: e.source_node_key,
          target: e.target_node_key,
          label: e.label,
          data: { rule: e.rule_config ? JSON.parse(e.rule_config) : undefined },
          markerEnd: { type: MarkerType.ArrowClosed }
        }));
        setNodes(rfNodes as any);
        setEdges(rfEdges as any);
        setInitialState({ nodes: JSON.parse(JSON.stringify(rfNodes)), edges: JSON.parse(JSON.stringify(rfEdges)) });
      }
    } catch (err) { showError('Erro ao carregar fluxo.'); } finally { setLoading(false); }
  }, [dataProvider, setNodes, setEdges]);

  useEffect(() => {
    if (id) loadFlowData(id);
    else {
      const startNodes = [{
        id: 'start',
        type: 'start',
        position: { x: 400, y: 20 },
        data: { label: 'Início', config: { fields: [] }, assignmentType: '1', possibleStates: ['PENDENTE', 'APROVADO', 'REPROVADO', 'CONCLUÍDO'], targetState: 'PENDENTE' }
      }];
      setNodes(startNodes as any);
      setInitialState({ nodes: startNodes, edges: [] });
      setLoading(false);
    }
  }, [id, loadFlowData, setNodes]);

  const onConnect = useCallback((params: Connection) => {
    const sourceNode = nodes.find(n => n.id === params.source);
    const targetNode = nodes.find(n => n.id === params.target);
    if (!sourceNode || !targetNode) return;

    if (targetNode.type === 'start') { showError("O nó de Início não pode receber conexões."); return; }
    if (sourceNode.type === 'end') { showError("O nó de Fim não pode ter saídas."); return; }

    const existingSourceEdges = edges.filter(e => e.source === params.source);
    const existingTargetEdges = edges.filter(e => e.target === params.target);

    const singleOutputTypes = ['start', 'form', 'doc', 'approval', 'subflow'];
    if (singleOutputTypes.includes(sourceNode.type!) && existingSourceEdges.length >= 1) {
      const decisionId = `decision-${Date.now()}`;
      const newNode = {
        id: decisionId,
        type: 'decision',
        position: { x: sourceNode.position.x, y: sourceNode.position.y + 120 },
        data: { label: 'Decisão Auto', decisionMode: 'manual', selectionMode: 'one' }
      };
      setNodes(nds => [...nds, newNode as any]);
      setEdges(eds => [
        ...eds.filter(e => e.source !== params.source),
        { id: `e-${Date.now()}-1`, source: params.source!, target: decisionId, label: 'Fluxo', markerEnd: { type: MarkerType.ArrowClosed } },
        { id: `e-${Date.now()}-2`, source: decisionId, target: existingSourceEdges[0].target, label: existingSourceEdges[0].label, markerEnd: { type: MarkerType.ArrowClosed } },
        { id: `e-${Date.now()}-3`, source: decisionId, target: params.target!, label: 'Nova Opção', markerEnd: { type: MarkerType.ArrowClosed } }
      ]);
      showSuccess("Nó de Decisão inserido automaticamente.");
      return;
    }

    const singleInputTypes = ['end', 'form', 'doc', 'approval', 'subflow', 'decision'];
    if (singleInputTypes.includes(targetNode.type!) && existingTargetEdges.length >= 1) {
      const mergeId = `merge-${Date.now()}`;
      const newNode = {
        id: mergeId,
        type: 'merge',
        position: { x: targetNode.position.x, y: targetNode.position.y - 120 },
        data: { label: 'Consolidação Auto', mergeConfig: { waitRule: 'all', resolutions: {}, mappings: [], formulas: [] } }
      };
      setNodes(nds => [...nds, newNode as any]);
      setEdges(eds => [
        ...eds.filter(e => e.target !== params.target),
        { id: `e-${Date.now()}-1`, source: existingTargetEdges[0].source, target: mergeId, label: existingTargetEdges[0].label, markerEnd: { type: MarkerType.ArrowClosed } },
        { id: `e-${Date.now()}-2`, source: params.source!, target: mergeId, label: 'Entrada', markerEnd: { type: MarkerType.ArrowClosed } },
        { id: `e-${Date.now()}-3`, source: mergeId, target: params.target!, label: 'Consolidado', markerEnd: { type: MarkerType.ArrowClosed } }
      ]);
      showSuccess("Nó de Merge inserido automaticamente.");
      return;
    }

    setEdges((eds) => addEdge({ ...params, id: crypto.randomUUID(), label: 'Avançar', markerEnd: { type: MarkerType.ArrowClosed } }, eds));
  }, [nodes, edges, setNodes, setEdges]);

  const handleFocusNode = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setCenter(node.position.x, node.position.y, { zoom: 1.5, duration: 800 });
      setSelectedNodeId(nodeId);
      setActiveSidebar('properties');
    }
  };

  const calculateSummary = () => {
    if (!initialState) return;
    const added = nodes.filter(n => !initialState.nodes.find(i => i.id === n.id)).map(n => n.data.label);
    const removed = initialState.nodes.filter(i => !nodes.find(n => n.id === i.id)).map(i => i.data.label);
    const modified = nodes.filter(n => {
      const initial = initialState.nodes.find(i => i.id === n.id);
      return initial && JSON.stringify(initial.data) !== JSON.stringify(n.data);
    }).map(n => n.data.label);
    setSubmissionSummary({ added, removed, modified, dependencies: aiResponse?.missingDependencies?.map((d: any) => `${d.type.toUpperCase()}: ${d.name}`) || [] });
    setIsSubmitDialogOpen(true);
  };

  const handleConfirmSave = async () => {
    setSaving(true);
    try {
      if (aiResponse?.missingDependencies) {
        for (const dep of aiResponse.missingDependencies) {
          if (dep.type === 'workspace') await dataProvider.createWorkspace({ name: dep.name, code: dep.name.substring(0, 3).toUpperCase(), status: 1 });
        }
      }

      await dataProvider.upsertFlow(id || crypto.randomUUID(), { 
        name: flowName, is_public: isPublic, 
        nodes: nodes.map(n => ({
          node_key: String(n.id), type: n.type!, label: n.data.label, position_x: n.position.x, position_y: n.position.y,
          assignment_type: n.data.assignmentType, assignee_id: Array.isArray(n.data.assigneeId) ? n.data.assigneeId.join(',') : n.data.assigneeId,
          dept_id: Array.isArray(n.data.deptId) ? n.data.deptId.join(',') : n.data.deptId, role_id: Array.isArray(n.data.roleId) ? n.data.roleId.join(',') : n.data.roleId,
          decision_mode: n.data.decisionMode, require_pin: n.data.requirePin, instructions: n.data.instructions, target_flow_id: n.data.target_flow_id,
          fields: (n.data.config?.fields || []).map(f => ({ ...f, id: String(f.id) })) as any
        })),
        edges: edges.map(e => ({
          source: e.source, target: e.target, source_node_key: e.source, target_node_key: e.target,
          label: e.label as string, rule_config: e.data?.rule ? JSON.stringify(e.data.rule) : undefined
        }))
      });
      showSuccess('Fluxo guardado com sucesso!');
      setIsSubmitDialogOpen(false);
      if (!id) navigate('/flows');
    } catch (err) { showError('Erro ao guardar.'); } finally { setSaving(false); }
  };

  if (loading) return <Layout><div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div></Layout>;

  return (
    <Layout>
      <div className={cn(
        "space-y-4 flex flex-col transition-all duration-500", 
        isMaximized ? "fixed inset-0 z-[45] bg-slate-50 p-6" : "h-[calc(100vh-15rem)] overflow-hidden"
      )}>
        <div className="flex items-center gap-2 px-1 shrink-0">
          <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary" onClick={() => navigate('/flows')}><Home size={12} className="mr-1.5" /> Fluxos</Button>
          <ChevronRight size={12} className="text-slate-300" /><Badge className="bg-primary/10 text-primary border-none font-black uppercase text-[10px] tracking-widest h-7 px-3">{flowName}</Badge>
        </div>
        <FlowEditorHeader 
          flowName={flowName} 
          setFlowName={setFlowName} 
          isPublic={isPublic} 
          setIsPublic={setIsPublic} 
          onSave={calculateSummary} 
          onPreview={() => setIsPreviewOpen(true)} 
          canPreview={!!activeNode} 
          loading={saving} 
          isMaximized={isMaximized} 
          onToggleMaximize={() => setIsMaximized(!isMaximized)} 
          isReviewOpen={activeSidebar === 'review'}
          onToggleReview={() => setActiveSidebar(activeSidebar === 'review' ? 'properties' : 'review')}
          changeCount={sessionChanges.length}
        />
        <div className="flex-1 flex gap-4 overflow-hidden relative min-h-0">
          <FlowEditorSidebar onAddNode={(type, label) => {
            const newNode = { id: `node-${Date.now()}`, type, position: { x: 400, y: nodes.length * 150 }, data: { label, config: { fields: [] } } };
            setNodes(nds => [...nds, newNode as any]);
          }} />
          <div className="flex-1 border rounded-2xl bg-slate-50 overflow-hidden relative shadow-inner">
            <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} nodeTypes={nodeTypes} onNodeClick={(_, node) => { setSelectedNodeId(node.id); setSelectedEdgeId(null); setActiveSidebar('properties'); }} onEdgeClick={(_, edge) => { setSelectedEdgeId(edge.id); setSelectedNodeId(null); setActiveSidebar('properties'); }} onPaneClick={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }}>
              <Background color="#cbd5e1" gap={20} variant={BackgroundVariant.Dots} /><Controls />
            </ReactFlow>
            
            {/* Botão para abrir IA Sidebar */}
            <Button 
              onClick={() => setActiveSidebar('ai')}
              className={cn(
                "absolute bottom-6 right-6 h-14 w-14 rounded-2xl shadow-2xl transition-all duration-500 z-10",
                activeSidebar === 'ai' ? "bg-slate-900 scale-0" : "bg-primary hover:scale-110"
              )}
            >
              <Sparkles size={24} className="animate-pulse" />
            </Button>
          </div>
          
          {activeSidebar === 'review' && (
            <ReviewSidebar 
              isOpen={true}
              onClose={() => setActiveSidebar('properties')}
              changes={sessionChanges} 
              onFocusNode={handleFocusNode}
            />
          )}

          {activeSidebar === 'ai' && (
            <AISidebar 
              isOpen={true}
              onClose={() => setActiveSidebar('properties')}
              currentFlow={{ nodes, edges, name: flowName, isPublic }}
              messages={aiMessages}
              setMessages={setAiMessages}
              onResult={(res) => {
                setAiResponse(res);
                if (res.nodes) {
                  setNodes(res.nodes.map(n => ({ ...n, data: { ...n.data, isAiProposed: true } })));
                  setEdges(res.edges || []);
                }
              }}
              existingFlows={allFlows}
              systemContext={systemContext}
            />
          )}

          {activeSidebar === 'properties' && (selectedNodeId || selectedEdgeId) && (
            <FlowEditorProperties selectedNode={activeNode} selectedEdge={activeEdge as any} nodes={nodes as any} edges={edges as any} onClose={() => { setSelectedNodeId(null); setSelectedEdgeId(null); }} updateNodeData={(id, data) => setNodes(nds => nds.map(n => n.id === id ? { ...n, data: { ...n.data, ...data } } : n))} updateEdgeData={(id, label, data) => setEdges(eds => eds.map(e => e.id === id ? { ...e, label, data: { ...e.data, ...data } } : e))} removeEdge={(id) => setEdges(eds => eds.filter(e => e.id !== id))} removeNode={(id) => setNodes(nds => nds.filter(n => n.id !== id))} addField={(type, label) => {
              if (!selectedNodeId) return;
              setNodes(nds => nds.map(n => n.id === selectedNodeId ? { ...n, data: { ...n.data, config: { ...n.data.config, fields: [...(n.data.config?.fields || []), { id: crypto.randomUUID(), label: label || 'Novo Campo', type: type || 'text', width: 'full' }] } } } : n));
            }} updateField={(fid, updates) => {
              if (!selectedNodeId) return;
              setNodes(nds => nds.map(n => n.id === selectedNodeId ? { ...n, data: { ...n.data, config: { ...n.data.config, fields: n.data.config?.fields.map((f: any) => f.id === fid ? { ...f, ...updates } : f) } } } : n));
            }} removeField={(fid) => {
              if (!selectedNodeId) return;
              setNodes(nds => nds.map(n => n.id === selectedNodeId ? { ...n, data: { ...n.data, config: { ...n.data.config, fields: n.data.config?.fields.filter((f: any) => f.id !== fid) } } } : n));
            }} isPublic={isPublic} allFlows={allFlows} />
          )}
        </div>
        <FlowSubmissionDialog isOpen={isSubmitDialogOpen} onClose={() => setIsSubmitDialogOpen(false)} onConfirm={handleConfirmSave} summary={submissionSummary} loading={saving} />
        <FormPreviewModal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} node={activeNode} />
      </div>
    </Layout>
  );
};

const FlowEditor = () => (<ReactFlowProvider><FlowEditorContent /></ReactFlowProvider>);
export default FlowEditor;