// filename: src/pages/UtentePortal.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, FileText, PlusCircle, Bell, User, LogOut, ArrowRight, Loader2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useDataProvider } from '@/services/DataProvider';
import { Process } from '@/models';
import { cn } from '@/lib/utils';

const UtentePortal = () => {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const dataProvider = useDataProvider();
  
  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const data = await dataProvider.getProcesses();
        // Filtra processos onde o criador é o utilizador logado (ID 4 para Utente Demo)
        const userProcesses = data.filter(p => Number(p.creator_id) === Number(user.id));
        setProcesses(userProcesses);
      } catch (err) {
        console.error("Erro ao carregar processos do portal:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [dataProvider, user]);

  const handleLogout = () => { clearAuth(); navigate('/login'); };

  const getStatusBadge = (status: number) => {
    switch(status) {
      case 1: return <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 gap-1"><Clock size={10}/> Em Análise</Badge>;
      case 2: return <Badge className="bg-green-50 text-green-600 border-green-100 gap-1"><CheckCircle2 size={10}/> Concluído</Badge>;
      case 3: return <Badge variant="destructive" className="gap-1"><AlertCircle size={10}/> Cancelado</Badge>;
      default: return <Badge variant="outline">Pendente</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">F</div>
            <span className="font-bold text-xl tracking-tight">Flowcore <span className="text-primary">Utente</span></span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </Button>
            <div className="flex items-center gap-3 pl-4 border-l">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold">{user?.name}</p>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Portal do Cidadão</p>
              </div>
              <div className="w-10 h-10 bg-primary/5 rounded-full flex items-center justify-center border border-primary/10">
                <User size={20} className="text-primary" />
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-4 space-y-1">
                <Button variant="secondary" className="w-full justify-start gap-3 bg-primary text-primary-foreground rounded-xl h-11">
                  <LayoutDashboard size={18} /> Dashboard
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl h-11 text-muted-foreground hover:text-primary">
                  <FileText size={18} /> Meus Pedidos
                </Button>
                <Button variant="ghost" onClick={handleLogout} className="w-full justify-start gap-3 rounded-xl h-11 text-destructive hover:text-destructive hover:bg-destructive/5">
                  <LogOut size={18} /> Sair
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-primary text-primary-foreground overflow-hidden relative rounded-3xl border-none shadow-xl shadow-primary/20">
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <PlusCircle size={120} />
              </div>
              <CardHeader>
                <CardTitle className="text-lg font-black uppercase tracking-tight">Novo Pedido</CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs">Inicie um novo processo.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/portal/services">
                  <Button variant="secondary" className="w-full gap-2 font-bold uppercase tracking-tighter h-11 rounded-xl">
                    Começar Agora <ArrowRight size={16} />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black uppercase tracking-tighter">Atividade Recente</h2>
              <Button variant="link" className="text-xs font-bold uppercase tracking-widest">Ver todos</Button>
            </div>
            <div className="space-y-4">
              {loading ? (
                <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto mb-2 text-primary" /></div>
              ) : processes.length > 0 ? (
                processes.map((req) => (
                  <Link key={req.uid} to={`/processes/${req.uid}`}>
                    <Card className="hover:border-primary/50 transition-all duration-300 cursor-pointer border-none shadow-sm hover:shadow-md rounded-2xl group">
                      <CardContent className="p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-slate-100 rounded-2xl text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                            <FileText size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{req.flow?.name || 'Processo'}</p>
                            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-tight">Protocolo: <span className="font-mono">#{req.uid.split('-')[0]}</span></p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right hidden sm:block">
                            <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Estado</p>
                            {getStatusBadge(req.status)}
                          </div>
                          <ArrowRight size={18} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                <Card className="border-dashed bg-transparent border-2 rounded-3xl">
                  <CardContent className="p-16 flex flex-col items-center text-center space-y-6">
                    <div className="p-5 bg-white rounded-full shadow-sm">
                      <PlusCircle size={40} className="text-primary opacity-20" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-black text-xl uppercase tracking-tighter">Ainda não tem pedidos</h3>
                      <p className="text-muted-foreground text-sm">Explore o catálogo para iniciar o seu primeiro processo.</p>
                    </div>
                    <Link to="/portal/services">
                      <Button className="rounded-xl px-8 h-11 font-bold uppercase tracking-tighter">Explorar Serviços</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UtentePortal;