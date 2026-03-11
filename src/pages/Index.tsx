// filename: src/pages/Index.tsx
"use client";

import React, { useMemo, useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Activity, Play, CheckCircle2, Clock, ArrowRight, FileText, Loader2, TrendingUp, Sparkles, Zap } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Badge } from '@/components/ui/badge';
import { Process } from '@/models';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';

const StatCard = ({ title, value, icon: Icon, color, description, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
  >
    <Card className="overflow-hidden border-none shadow-premium bg-white group hover:scale-[1.02] transition-all duration-500 rounded-[32px]">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 p-6">
        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</CardTitle>
        <div className={cn("p-3 rounded-2xl transition-all duration-500 group-hover:rotate-12 shadow-lg", color)}>
          <Icon size={20} className="text-white" />
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="text-4xl font-black tracking-tighter text-slate-900">{value}</div>
        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
            <TrendingUp size={10} className="mr-1" /> +12%
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{description}</p>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

const Index = () => {
  const { user } = useAuthStore();
  const dataProvider = useDataProvider();
  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await dataProvider.getProcesses();
        setProcesses(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [dataProvider]);

  const stats = useMemo(() => ({
    active: processes.filter((p) => p.status === 1).length,
    completed: processes.filter((p) => p.status === 2).length,
    today: processes.filter((p) => new Date(p.created_at).toDateString() === new Date().toDateString()).length,
    pendingMe: processes.filter((p) => p.status === 1).length
  }), [processes]);

  const chartData = useMemo(() => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = days.map(day => ({ name: day, processos: 0 }));
    processes.forEach(p => { data[new Date(p.created_at).getDay()].processos += 1; });
    const today = new Date().getDay();
    return [...data.slice(today + 1), ...data.slice(0, today + 1)];
  }, [processes]);

  return (
    <Layout>
      <div className="space-y-10">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full w-fit">
              <Sparkles size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Visão Geral do Sistema</span>
            </div>
            <h2 className="text-5xl font-black tracking-tighter uppercase text-slate-900">
              Olá, {user?.name?.split(' ')[0]} <span className="text-primary">.</span>
            </h2>
            <p className="text-slate-500 font-medium text-lg">Tens <span className="text-slate-900 font-bold">{stats.pendingMe} tarefas</span> que aguardam a tua ação hoje.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/flows/new">
              <Button className="gap-2 font-black text-xs uppercase tracking-widest h-12 px-8 rounded-2xl shadow-xl shadow-primary/20">
                <Zap size={16} fill="currentColor" /> Novo Fluxo
              </Button>
            </Link>
            <Link to="/processes">
              <Button variant="outline" className="gap-2 font-black text-xs uppercase tracking-widest h-12 px-8 rounded-2xl border-2">
                Explorar Processos <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Tarefas Pendentes" value={stats.pendingMe} icon={Clock} color="bg-orange-500" description="Aguardam ação" delay={0.1} />
          <StatCard title="Processos Ativos" value={stats.active} icon={Activity} color="bg-blue-600" description="Em execução" delay={0.2} />
          <StatCard title="Iniciados Hoje" value={stats.today} icon={Play} color="bg-emerald-500" description="Novas solicitações" delay={0.3} />
          <StatCard title="Concluídos" value={stats.completed} icon={CheckCircle2} color="bg-indigo-600" description="Total histórico" delay={0.4} />
        </div>

        <div className="grid gap-8 md:grid-cols-7">
          {/* Chart Section */}
          <Card className="col-span-4 border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
            <CardHeader className="p-8 pb-0 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900">Tendência de Atividade</CardTitle>
                <CardDescription className="font-medium">Volume de processos nos últimos 7 dias.</CardDescription>
              </div>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none font-bold px-3 py-1">Semanal</Badge>
            </CardHeader>
            <CardContent className="h-[350px] p-8 pt-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorProc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 10, fontWeight: 'bold', fill: '#94a3b8'}} 
                    dy={15} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 10, fontWeight: 'bold', fill: '#94a3b8'}} 
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px 20px'}} 
                    itemStyle={{fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', color: 'hsl(var(--primary))'}} 
                    labelStyle={{fontSize: '10px', fontWeight: 'bold', color: '#94a3b8', marginBottom: '4px'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="processos" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorProc)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Activity Section */}
          <Card className="col-span-3 border-none shadow-premium bg-white rounded-[40px] overflow-hidden flex flex-col">
            <CardHeader className="p-8 border-b border-slate-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900">Atividade Recente</CardTitle>
                <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest text-primary">Ver Tudo</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <ScrollArea className="h-[380px]">
                <div className="p-6 space-y-4">
                  {loading ? (
                    <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
                      <Loader2 className="animate-spin text-primary" size={32} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Sincronizando...</span>
                    </div>
                  ) : processes.length > 0 ? (
                    processes.slice(0, 6).map((process, idx) => (
                      <motion.div
                        key={process.uid}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <Link to={`/processes/${process.uid}`}>
                          <div className="flex items-center gap-4 p-4 rounded-[24px] border border-slate-50 bg-slate-50/30 hover:bg-white hover:border-primary/20 hover:shadow-lg transition-all duration-300 group">
                            <div className="p-3 bg-white rounded-2xl text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors shadow-sm">
                              <FileText size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-black text-slate-900 truncate group-hover:text-primary transition-colors">{process.flow.name}</p>
                              <div className="text-[10px] text-slate-400 font-bold flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-primary/60">#{process.uid.split('-')[0]}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1 uppercase tracking-tighter"><Clock size={10}/> {process.current_node.label}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                variant={process.status === 1 ? "secondary" : "default"} 
                                className={cn(
                                  "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
                                  process.status === 1 ? "bg-blue-50 text-blue-600 border-none" : "bg-emerald-500 text-white border-none"
                                )}
                              >
                                {process.status === 1 ? 'Pendente' : 'Concluído'}
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-20 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">Nenhuma atividade registada.</div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Index;