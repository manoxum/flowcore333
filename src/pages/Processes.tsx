"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useDataProvider } from '@/services/DataProvider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Search, Eye, Clock, CheckCircle2, AlertCircle, 
  LayoutGrid, List, Filter, ArrowRight, User, 
  MoreHorizontal, Loader2, PlayCircle, Calendar,
  ChevronRight, TrendingUp, Plus, Activity
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Process, Flow } from '@/models';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { showSuccess, showError } from '@/utils/toast';
import { useAuthStore } from '@/store/authStore';
import StartProcessDialog from '@/components/flow/StartProcessDialog';

const Processes = () => {
  const navigate = useNavigate();
  const { user, activeAssign } = useAuthStore();
  const dataProvider = useDataProvider();
  const [processes, setProcesses] = useState<Process[]>([]);
  const [availableFlows, setAvailableFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');
  
  // Estado para o diálogo de início
  const [selectedFlowForStart, setSelectedFlowForStart] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [procData, flowSummaries] = await Promise.all([
        dataProvider.getProcesses(),
        dataProvider.getFlows()
      ]);
      setProcesses(procData);

      const filtered: Flow[] = [];
      for (const f of flowSummaries) {
        if (f.status !== 1) continue;
        if (f.is_public) {
          filtered.push(f);
          continue;
        }

        const details = await dataProvider.getFlow(f.uid);
        if (!details || !user || !activeAssign) continue;

        const startNode = details.nodes.find(n => n.type === 'start');
        if (!startNode) continue;

        const type = startNode.assignment_type || '2';
        const assignees = startNode.assignee_id?.split(',') || [];
        const depts = startNode.dept_id?.split(',') || [];
        const roles = startNode.role_id?.split(',') || [];
        
        let hasAccess = false;
        if (type === '2' && assignees.includes(user.uid)) hasAccess = true;
        else if (type === '3' && depts.includes(activeAssign.dept_id)) hasAccess = true;
        else if (type === '4' && roles.includes(activeAssign.role_id)) hasAccess = true;
        else if (type === '5') {
          const matchDept = depts.includes(activeAssign.dept_id);
          const matchRole = roles.includes(activeAssign.role_id);
          if (matchDept && matchRole) hasAccess = true;
        }

        if (hasAccess) filtered.push(f);
      }
      setAvailableFlows(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider, user, activeAssign]);

  const getStatusBadge = (process: Process) => {
    if (process.status === 2) return <Badge className="bg-emerald-50 text-emerald-600 border-none font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full">Concluído</Badge>;
    if (process.status === 3) return <Badge className="bg-red-50 text-red-600 border-none font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full">Cancelado</Badge>;
    
    if (process.execution_status === 'executing') {
      return <Badge className="bg-emerald-500 text-white border-none font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full gap-1"><Activity size={10} className="animate-pulse" /> Executando</Badge>;
    }
    
    return <Badge className="bg-blue-50 text-blue-600 border-none font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full">Ativo</Badge>;
  };

  const filteredProcesses = useMemo(() => 
    processes.filter((p) => 
      p.flow?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.uid.toLowerCase().includes(searchTerm.toLowerCase())
    ), 
  [processes, searchTerm]);

  const kanbanColumns = useMemo(() => {
    const groups: Record<string, Process[]> = {};
    filteredProcesses.forEach(p => {
      const stage = p.current_node?.label || 'Sem Etapa';
      if (!groups[stage]) groups[stage] = [];
      groups[stage].push(p);
    });
    return groups;
  }, [filteredProcesses]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full w-fit">
              <PlayCircle size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Monitorização em Tempo Real</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Gestão de <span className="text-primary">Processos</span>
            </h2>
            <p className="text-slate-500 font-medium">Acompanhe o ciclo de vida de cada solicitação no sistema.</p>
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
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Processos Disponíveis</p>
                </div>
                {availableFlows.length > 0 ? availableFlows.map(f => (
                  <DropdownMenuItem key={f.uid} onClick={() => setSelectedFlowForStart(f.uid)} className="rounded-xl py-2.5 gap-3 cursor-pointer">
                    <div className="p-1.5 bg-primary/5 text-primary rounded-lg"><PlayCircle size={14} /></div>
                    <span className="text-xs font-bold truncate">{f.name}</span>
                  </DropdownMenuItem>
                )) : (
                  <div className="p-4 text-center">
                    <p className="text-[10px] text-muted-foreground italic">Nenhum fluxo disponível para o seu perfil atual.</p>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border">
              <Tabs value={viewMode} onValueChange={(v: any) => setViewMode(v)}>
                <TabsList className="bg-transparent h-11">
                  <TabsTrigger value="list" className="data-[state=active]:bg-slate-100 h-9 gap-2 text-[10px] font-black uppercase tracking-widest rounded-xl px-4">
                    <List size={16} /> Lista
                  </TabsTrigger>
                  <TabsTrigger value="kanban" className="data-[state=active]:bg-slate-100 h-9 gap-2 text-[10px] font-black uppercase tracking-widest rounded-xl px-4">
                    <LayoutGrid size={16} /> Kanban
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Pesquisar por ID, fluxo ou requerente..." 
              className="pl-12 h-14 rounded-[24px] border-none shadow-sm bg-white focus:ring-2 focus:ring-primary/10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 h-14 px-6 rounded-[24px] border-2 font-bold uppercase text-[10px]">
            <Filter size={18} /> Filtros Avançados
          </Button>
        </div>

        {loading ? (
          <div className="py-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando instâncias...</p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-[32px] border-none shadow-premium bg-white overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 border-none h-16">
                  <TableHead className="font-black uppercase text-[10px] tracking-widest pl-8">Identificador</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Fluxo de Trabalho</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Requerente</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Etapa Atual</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Estado</TableHead>
                  <TableHead className="text-right font-black uppercase text-[10px] tracking-widest pr-8">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProcesses.map((process) => (
                  <TableRow key={process.uid} className="hover:bg-slate-50/50 transition-colors border-slate-50 h-20">
                    <TableCell className="font-mono text-[11px] font-bold text-primary/60 pl-8">#{process.uid.split('-')[0]}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-black text-sm uppercase tracking-tight text-slate-900">{process.flow?.name}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">v{process.flow?.version}.0</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/5 flex items-center justify-center text-primary font-bold text-[10px]">
                          {process.creator?.name[0]}
                        </div>
                        <span className="text-xs font-bold text-slate-600">{process.creator?.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[9px] font-black uppercase tracking-tighter border-slate-200 text-slate-500 px-3 py-1 rounded-full">
                        {process.current_node?.label}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(process)}</TableCell>
                    <TableCell className="text-right pr-8">
                      <Link to={`/processes/${process.uid}`}>
                        <Button variant="ghost" size="sm" className="gap-2 font-black uppercase text-[10px] h-10 px-4 rounded-xl hover:bg-primary/5 hover:text-primary">
                          <Eye size={16} /> Detalhes
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex gap-8 overflow-x-auto pb-8 min-h-[700px] snap-x">
            {Object.entries(kanbanColumns).map(([stage, items]) => (
              <div key={stage} className="w-[350px] shrink-0 flex flex-col gap-6 snap-start">
                <div className="flex items-center justify-between px-4">
                  <div className="flex items-center gap-3">
                    <h3 className="font-black text-sm uppercase tracking-[0.15em] text-slate-900">{stage}</h3>
                    <Badge className="bg-slate-900 text-white border-none h-6 px-2.5 text-[10px] font-black rounded-full">
                      {items.length}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <MoreHorizontal size={18} />
                  </Button>
                </div>
                
                <ScrollArea className="flex-1 bg-slate-100/40 rounded-[40px] p-4 border-2 border-dashed border-slate-200/60">
                  <div className="space-y-4">
                    {items.map(item => (
                      <motion.div key={item.uid} layout whileHover={{ y: -4 }}>
                        <Link to={`/processes/${item.uid}`}>
                          <Card className="border-none shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer group rounded-[28px] overflow-hidden bg-white ring-1 ring-slate-100">
                            <CardContent className="p-6 space-y-4">
                              <div className="flex justify-between items-start">
                                <Badge variant="outline" className="text-[8px] font-black uppercase tracking-[0.2em] border-primary/20 text-primary/60 px-2 py-0.5">
                                  #{item.uid.split('-')[0]}
                                </Badge>
                                <div className="flex items-center gap-1 text-[9px] font-bold text-slate-300 uppercase">
                                  <Calendar size={10} />
                                  {new Date(item.created_at).toLocaleDateString()}
                                </div>
                              </div>
                              
                              <div className="space-y-1">
                                <p className="text-base font-black leading-tight text-slate-900 group-hover:text-primary transition-colors uppercase tracking-tight">
                                  {item.flow?.name}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  {item.execution_status === 'executing' && (
                                    <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black uppercase px-1.5 h-4 gap-1">
                                      <Activity size={8} className="animate-pulse" /> Executando
                                    </Badge>
                                  )}
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    Versão {item.flow?.version}.0
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-4 border-t border-dashed border-slate-100">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-black text-slate-500">
                                    {item.creator?.name[0]}
                                  </div>
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{item.creator?.name}</span>
                                </div>
                                <div className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                  <span className="text-[9px] font-black uppercase">Abrir</span>
                                  <ArrowRight size={14} />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            ))}
          </div>
        )}
      </div>

      <StartProcessDialog 
        isOpen={!!selectedFlowForStart}
        onClose={() => setSelectedFlowForStart(null)}
        flowUid={selectedFlowForStart}
      />
    </Layout>
  );
};

export default Processes;