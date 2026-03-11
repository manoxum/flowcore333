"use client";

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import Layout from '@/components/Layout';
import { useParams, useNavigate } from 'react-router-dom';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, Clock, Loader2, MessageSquare, 
  FileText, History, Zap, MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { showSuccess, showError } from '@/utils/toast';
import { useAuthStore } from '@/store/authStore';
import { ProcessDetailed } from '@/services/adapters/types';

// Componentes Refatorados
import ProcessExecution from '@/components/process/ProcessExecution';
import ProcessHistory from '@/components/process/ProcessHistory';
import ProcessComments from '@/components/process/ProcessComments';
import ProcessDocuments from '@/components/process/ProcessDocuments';
import ProcessSidebar from '@/components/process/ProcessSidebar';

const ProcessDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, activeAssign } = useAuthStore();
  const dataProvider = useDataProvider();
  
  const [process, setProcess] = useState<ProcessDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [pin, setPin] = useState('');
  const [selectedState, setSelectedState] = useState<string>('');
  const [newComment, setNewComment] = useState('');
  const [flowDef, setFlowDef] = useState<any>(null);

  const loadProcess = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await dataProvider.getProcess(id);
      setProcess(data);
      
      if (data?.formData) setFormData(data.formData);
      if (data?.flow_uid) {
        const flow = await dataProvider.getFlow(data.flow_uid);
        setFlowDef(flow);
      }
    } catch (err) {
      showError('Erro ao carregar detalhes.');
    } finally {
      setLoading(false);
    }
  }, [id, dataProvider]);

  useEffect(() => { loadProcess(); }, [loadProcess]);

  const fullCurrentNode = useMemo(() => {
    if (!flowDef || !process?.current_node?.node_key) return null;
    return flowDef.nodes.find((n: any) => n.node_key === process.current_node.node_key);
  }, [flowDef, process]);

  const canExecute = useMemo(() => {
    if (!user || !fullCurrentNode || process?.status !== 1) return false;
    return process.assigned_to === user.uid;
  }, [user, fullCurrentNode, process]);

  const canClaim = useMemo(() => {
    if (!user || !activeAssign || !fullCurrentNode || process?.status !== 1 || process.assigned_to) return false;
    
    const type = fullCurrentNode.assignment_type || '2';
    const assignees = fullCurrentNode.assignee_id?.split(',') || [];
    const depts = fullCurrentNode.dept_id?.split(',') || [];
    const roles = fullCurrentNode.role_id?.split(',') || [];

    if (type === '1') return Number(process.creator.id) === Number(user.id);
    if (type === '2') return assignees.includes(user.uid);
    if (type === '3') return depts.includes(activeAssign.dept_id);
    if (type === '4') return roles.includes(activeAssign.role_id);
    if (type === '5') return depts.includes(activeAssign.dept_id) && roles.includes(activeAssign.role_id);
    
    return false;
  }, [user, activeAssign, fullCurrentNode, process]);

  const nextSteps = useMemo(() => {
    if (!flowDef?.edges || !process?.current_node?.node_key) return [];
    return flowDef.edges
      .filter((e: any) => e.source_node_key === process.current_node.node_key)
      .map((e: any) => ({ 
        id: e.id, 
        label: e.label || 'Avançar', 
        target: flowDef.nodes.find((n: any) => n.node_key === e.target_node_key) 
      }));
  }, [flowDef, process]);

  const returnSteps = useMemo(() => {
    if (!fullCurrentNode?.returnNodes || !flowDef?.nodes) return [];
    return fullCurrentNode.returnNodes.map((nodeKey: string) => 
      flowDef.nodes.find((n: any) => n.node_key === nodeKey)
    ).filter(Boolean);
  }, [fullCurrentNode, flowDef]);

  const handleClaim = async () => {
    if (!id || !user) return;
    setUpdating(true);
    try {
      await dataProvider.claimTask(id, user.uid);
      showSuccess("Tarefa assumida com sucesso!");
      loadProcess();
    } catch (err) {
      showError("Erro ao assumir tarefa.");
    } finally {
      setUpdating(false);
    }
  };

  const handleAction = useCallback(async (nextNode: any, actionLabel: string, isRollback = false) => {
    if (!id || !process || !fullCurrentNode) return;
    if (!isRollback && fullCurrentNode.type === 'approval' && fullCurrentNode.require_pin && !pin) {
      showError("PIN de segurança obrigatório.");
      return;
    }
    if (!isRollback && fullCurrentNode.stateUpdateMode === 'user' && !selectedState) {
      showError("Selecione o novo estado.");
      return;
    }

    setUpdating(true);
    try {
      const targetState = isRollback ? 'DEVOLVIDO' : (fullCurrentNode.stateUpdateMode === 'auto' 
        ? fullCurrentNode.targetState 
        : (fullCurrentNode.stateUpdateMode === 'user' ? selectedState : undefined));

      await dataProvider.updateProcessStatus(id, {
        status: nextNode.type === 'end' ? 2 : 1,
        node_key: nextNode.node_key,
        formData,
        action_label: actionLabel,
        comment: isRollback ? `Processo devolvido para: \${nextNode.label}` : (targetState ? `Estado alterado para: \${targetState}` : undefined)
      });

      showSuccess(isRollback ? "Processo devolvido." : "Ação executada com sucesso!");
      loadProcess();
      setPin('');
      setSelectedState('');
    } catch (err: any) {
      showError("Erro ao executar ação.");
    } finally {
      setUpdating(false);
    }
  }, [id, process, dataProvider, loadProcess, fullCurrentNode, pin, formData, selectedState]);

  const handleAddComment = async () => {
    if (!id || !newComment.trim() || !user) return;
    try {
      await dataProvider.addComment(id, newComment, user.name);
      setNewComment('');
      loadProcess();
      showSuccess('Comentário adicionado.');
    } catch (err) {
      showError('Erro ao comentar.');
    }
  };

  if (loading) return <Layout><div className="flex justify-center py-32"><Loader2 className="animate-spin text-primary" size={40} /></div></Layout>;
  if (!process) return <Layout><div className="text-center py-20"><p className="text-slate-400 font-bold uppercase">Processo não encontrado.</p></div></Layout>;

  const isPortalUser = user?.type === 3;
  const possibleStates = flowDef?.nodes?.find((n: any) => n.type === 'start')?.possibleStates || [];
  const defaultTab = canExecute ? "execucao" : "historico";

  return (
    <div className={cn("min-h-screen", isPortalUser ? "bg-slate-50" : "bg-[#F8FAFC]")}>
      {isPortalUser ? (
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/portal')} className="rounded-full">
                <ArrowLeft size={20} />
              </Button>
              <span className="font-bold text-xl tracking-tight">Flowcore <span className="text-primary">Utente</span></span>
            </div>
          </div>
        </header>
      ) : (
        <Layout>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div className="flex items-center gap-5">
              <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="h-12 w-12 rounded-2xl border-2 shadow-sm">
                <ArrowLeft size={20} />
              </Button>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{process.flow.name}</h2>
                  <Badge className={cn(
                    "font-black uppercase text-[9px] tracking-[0.2em] px-3 py-1 rounded-full border-none shadow-sm",
                    process.status === 1 ? "bg-blue-600 text-white" : "bg-emerald-500 text-white"
                  )}>
                    {process.status === 1 ? 'Ativo' : 'Concluído'}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  <span className="font-mono text-primary/60">#{process.uid.split('-')[0]}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5"><Clock size={12} /> Iniciado em {new Date(process.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-2">
                <MoreVertical size={20} />
              </Button>
            </div>
          </div>
        </Layout>
      )}

      <main className={cn("max-w-7xl mx-auto px-4 py-8", !isPortalUser && "pt-0")}>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            <Tabs defaultValue={defaultTab} className="w-full">
              <TabsList className="w-full grid grid-cols-4 p-1.5 bg-white border shadow-sm rounded-[24px] h-14 mb-8">
                <TabsTrigger value="execucao" className="rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
                  <Zap size={14} className="mr-2" /> Execução
                </TabsTrigger>
                <TabsTrigger value="historico" className="rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
                  <History size={14} className="mr-2" /> Auditoria
                </TabsTrigger>
                <TabsTrigger value="comentarios" className="rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
                  <MessageSquare size={14} className="mr-2" /> Chat
                </TabsTrigger>
                <TabsTrigger value="documentos" className="rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
                  <FileText size={14} className="mr-2" /> Anexos
                </TabsTrigger>
              </TabsList>

              <TabsContent value="execucao" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <ProcessExecution 
                  process={process}
                  fullCurrentNode={fullCurrentNode}
                  formData={formData}
                  setFormData={setFormData}
                  canExecute={canExecute}
                  updating={updating}
                  pin={pin}
                  setPin={setPin}
                  selectedState={selectedState}
                  setSelectedState={setSelectedState}
                  possibleStates={possibleStates}
                  nextSteps={nextSteps}
                  returnSteps={returnSteps}
                  handleAction={handleAction}
                />
              </TabsContent>

              <TabsContent value="historico" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <ProcessHistory history={process.history} flowDef={flowDef} />
              </TabsContent>

              <TabsContent value="comentarios" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <ProcessComments 
                  comments={process.comments}
                  user={user}
                  newComment={newComment}
                  setNewComment={setNewComment}
                  onAddComment={handleAddComment}
                />
              </TabsContent>

              <TabsContent value="documentos" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <ProcessDocuments documents={process.documents} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <ProcessSidebar process={process} flowDef={flowDef} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProcessDetails;