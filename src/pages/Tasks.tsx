"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, Play, Clock, AlertCircle, Filter, 
  ArrowRight, Loader2, Calendar, User, 
  CheckCircle2, Zap, MoreHorizontal, Plus, PlayCircle,
  Hand, Activity, History, FileText, ShieldCheck, FileUp, GitBranch
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Process, Flow } from '@/models';
import { showError, showSuccess } from '@/utils/toast';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import StartProcessDialog from '@/components/flow/StartProcessDialog';
import TaskTimelineView from '@/components/flow/TaskTimelineView';

const typeMap: Record<string, { label: string, icon: any, color: string, bg: string }> = {
  form: { label: 'Formulário', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
  approval: { label: 'Aprovação', icon: ShieldCheck, color: 'text-orange-600', bg: 'bg-orange-50' },
  doc: { label: 'Documento', icon: FileUp, color: 'text-purple-600', bg: 'bg-purple-50' },
  decision: { label: 'Decisão', icon: GitBranch, color: 'text-amber-600', bg: 'bg-amber-50' },
  start: { label: 'Início', icon: PlayCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
};

const Tasks = () => {
  const navigate = useNavigate();
  const { user, activeAssign } = useAuthStore();
  const dataProvider = useDataProvider();
  const [processes, setProcesses] = useState<Process[]>([]);
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedFlowForStart, setSelectedFlowForStart] = useState<string | null>(null);
  const [selectedProcessUid, setSelectedProcessUid] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [procData, flowData] = await Promise.all([
        dataProvider.getProcesses(),
        dataProvider.getFlows()
      ]);

      const myTasks = [];
      for (const p of procData) {
        if (p.status !== 1) continue;
        
        if (p.assigned_to === user?.uid) {
          myTasks.push(p);
          continue;
        }

        if (!p.assigned_to && p.flow?.uid) {
          const flowDetails = await dataProvider.getFlow(p.flow.uid);
          const node = flowDetails?.nodes.find(n => n.node_key === p.current_node_key);
          
          if (node && activeAssign) {
            const type = node.assignment_type || '2';
            const depts = node.dept_id?.split(',') || [];
            const roles = node.role_id?.split(',') || [];
            const assignees = node.assignee_id?.split(',') || [];

            let canClaim = false;
            if (type === '1') canClaim = Number(p.creator_id) === Number(user?.id);
            else if (type === '2' && assignees.includes(user?.uid || '')) canClaim = true;
            else if (type === '3' && depts.includes(activeAssign.dept_id)) canClaim = true;
            else if (type === '4' && roles.includes(activeAssign.role_id)) canClaim = true;
            else if (type === '5' && depts.includes(activeAssign.dept_id) && roles.includes(activeAssign.role_id)) canClaim = true;

            if (canClaim) myTasks.push(p);
          }
        }
      }

      setProcesses(myTasks);
      setFlows(flowData.filter(f => f.status === 1));
    } catch (err) {
      showError('Erro ao carregar tarefas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider, user, activeAssign]);

  const handleClaim = async (e: React.MouseEvent, processUid: string) => {
    e.stopPropagation();
    if (!user) return;
    setClaimingId(processUid);
    try {
      await dataProvider.claimTask(processUid, user.uid);
      showSuccess("Tarefa assumida! Agora podes executar.");
      await loadData();
    } catch (err) {
      showError("Erro ao assumir tarefa.");
    } finally {
      setClaimingId(null);
    }
  };

  const handleExecute = (e: React.MouseEvent, processUid: string) => {
    e.stopPropagation();
    navigate(`/processes/${processUid}`);
  };

  const filteredTasks = useMemo(() => 
    processes.filter((p) => 
      p.flow?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.uid.toLowerCase().includes(searchTerm.toLowerCase())
    ), 
  [processes, searchTerm]);

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {selectedProcessUid ? (
          <TaskTimelineView 
            key="timeline"
            processUid={selectedProcessUid} 
            onBack={() => setSelectedProcessUid(null)} 
          />
        ) : (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-600 rounded-full w-fit">
                  <Zap size={14} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Ações Pendentes</span>
                </div>
                <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
                  As Minhas <span className="text-primary">Tarefas</span>
                </h2>
                <p className="text-slate-500 font-medium">Tens {filteredTasks.length} processos que aguardam a tua validação.</p>
              </div>
              
              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="gap-2 h-12 px-6 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px] tracking-widest">
                      <Plus size={18} /> Novo Processo
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 shadow-2xl border-slate-100">
                    <div className="px-3 py-2 mb-1">
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Escolher Fluxo</p>
                    </div>
                    {flows.map(f => (
                      <DropdownMenuItem key={f.uid} onClick={() => setSelectedFlowForStart(f.uid)} className="rounded-xl py-2.5 gap-3 cursor-pointer">
                        <div className="p-1.5 bg-primary/5 text-primary rounded-lg"><PlayCircle size={14} /></div>
                        <span className="text-xs font-bold truncate">{f.name}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input 
                    placeholder="Procurar tarefa..." 
                    className="pl-10 h-12 rounded-2xl border-none shadow-sm bg-white focus:ring-2 focus:ring-primary/10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {loading && processes.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center gap-4">
                  <Loader2 className="animate-spin text-primary" size={40} />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando tarefas...</p>
                </div>
              ) : filteredTasks.length > 0 ? (
                <div className="space-y-4">
                  {filteredTasks.map((task, idx) => {
                    const isAssignedToMe = task.assigned_to === user?.uid;
                    const isExecuting = task.execution_status === 'executing';
                    const isClaiming = claimingId === task.uid;
                    const typeInfo = typeMap[task.current_node?.type || 'form'] || typeMap.form;
                    const Icon = typeInfo.icon;

                    return (
                      <motion.div
                        key={task.uid}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setSelectedProcessUid(task.uid)}
                        className="cursor-pointer"
                      >
                        <div className={cn(
                          "group bg-white border-2 border-transparent hover:border-primary/20 rounded-[32px] p-6 flex flex-col md:flex-row items-center gap-6 shadow-sm hover:shadow-xl transition-all duration-500",
                          !isAssignedToMe && "border-dashed border-slate-200 bg-slate-50/30"
                        )}>
                          <div className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-inner shrink-0",
                            isAssignedToMe ? "bg-primary text-white" : "bg-white text-slate-300 border-2 border-dashed"
                          )}>
                            {isAssignedToMe ? <Icon size={28} /> : <Hand size={28} />}
                          </div>
                          
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="font-black text-xl text-slate-900 truncate group-hover:text-primary transition-colors uppercase tracking-tight">
                                {task.flow?.name}
                              </h3>
                              <Badge className={cn(
                                "border-none font-black uppercase text-[9px] tracking-widest px-3 py-1 rounded-full",
                                isExecuting ? "bg-emerald-500 text-white" : (isAssignedToMe ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600")
                              )}>
                                <span className="flex items-center gap-1.5">
                                  {isExecuting && <Activity size={10} className="animate-pulse" />}
                                  {task.current_node?.label}
                                </span>
                              </Badge>
                              <Badge variant="secondary" className={cn("text-[8px] font-black uppercase tracking-widest border-none", typeInfo.bg, typeInfo.color)}>
                                {typeInfo.label}
                              </Badge>
                              {!isAssignedToMe && (
                                <Badge variant="outline" className="text-[8px] font-black uppercase border-amber-200 text-amber-600">Disponível para Assumir</Badge>
                              )}
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-primary/60">#{task.uid.split('-')[0]}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <User size={14} className="text-slate-300" />
                                <span>Requerente: <span className="text-slate-600">{task.creator?.name}</span></span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar size={14} className="text-slate-300" />
                                <span>Iniciado: <span className="text-slate-600">{new Date(task.created_at).toLocaleDateString()} {new Date(task.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-12 w-12 rounded-xl text-slate-300 hover:text-primary hover:bg-primary/5"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProcessUid(task.uid);
                              }}
                            >
                              <History size={20} />
                            </Button>
                            
                            {isAssignedToMe ? (
                              <Button 
                                onClick={(e) => handleExecute(e, task.uid)}
                                className="h-14 px-8 rounded-2xl gap-3 font-black uppercase tracking-widest shadow-lg shadow-primary/20 transition-transform group-hover:scale-105"
                              >
                                Executar <ArrowRight size={18} />
                              </Button>
                            ) : (
                              <Button 
                                onClick={(e) => handleClaim(e, task.uid)}
                                disabled={isClaiming}
                                className="h-14 px-8 rounded-2xl gap-3 font-black uppercase tracking-widest bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-200 transition-transform group-hover:scale-105"
                              >
                                {isClaiming ? <Loader2 className="animate-spin" size={18} /> : <><Hand size={18} /> Assumir</>}
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-32 text-center border-4 border-dashed rounded-[48px] bg-slate-50/50 border-slate-200">
                  <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm mb-6">
                    <CheckCircle2 size={40} className="text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900">Tudo em dia!</h3>
                  <p className="text-slate-500 font-medium mt-2">Não tens tarefas pendentes de momento.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StartProcessDialog 
        isOpen={!!selectedFlowForStart}
        onClose={() => setSelectedFlowForStart(null)}
        flowUid={selectedFlowForStart}
      />
    </Layout>
  );
};

export default Tasks;