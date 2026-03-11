"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDataProvider } from '@/services/DataProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  ArrowLeft, Mail, Phone, CreditCard, Calendar, 
  FileText, Clock, CheckCircle2, AlertCircle,
  Loader2, User as UserIcon, Globe, ExternalLink,
  TrendingUp, Activity, Briefcase
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Utente, Process, User } from '@/models';
import { showError } from '@/utils/toast';
import { motion } from 'framer-motion';

const UtenteDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dataProvider = useDataProvider();
  
  const [utente, setUtente] = useState<Utente | null>(null);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const [utentesData, allProcesses, allUsers] = await Promise.all([
          dataProvider.getUtentes(),
          dataProvider.getProcesses(),
          dataProvider.getUsers()
        ]);

        const foundUtente = utentesData.find(u => u.uid === id);
        if (foundUtente) {
          setUtente(foundUtente);
          
          // Encontrar o ID numérico do utilizador associado a este utente (UID partilhado)
          const associatedUser = allUsers.find(u => u.uid === foundUtente.uid);
          
          if (associatedUser) {
            // Filtrar processos onde o criador é este utilizador
            const userProcesses = allProcesses.filter(p => Number(p.creator_id) === Number(associatedUser.id));
            setProcesses(userProcesses);
          }
        }
      } catch (err) {
        showError("Erro ao carregar detalhes do utente.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, dataProvider]);

  const stats = useMemo(() => ({
    total: processes.length,
    active: processes.filter(p => p.status === 1).length,
    completed: processes.filter(p => p.status === 2).length
  }), [processes]);

  if (loading) return <Layout><div className="flex justify-center py-32"><Loader2 className="animate-spin text-primary" size={40} /></div></Layout>;
  if (!utente) return <Layout><div className="text-center py-20"><p className="text-slate-400 font-bold uppercase">Utente não encontrado.</p></div></Layout>;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header & Navigation */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/utentes')} className="h-12 w-12 rounded-2xl border-2 shadow-sm">
            <ArrowLeft size={20} />
          </Button>
          <div className="space-y-1">
            <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Perfil do Utente</h2>
            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              <span>ID: {utente.uid.split('-')[0]}</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><Calendar size={12} /> Registado em {new Date(utente.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar: Info do Utente */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
              <CardContent className="p-8 flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <Avatar className="h-32 w-32 border-8 border-slate-50 shadow-inner">
                    <AvatarFallback className="bg-orange-50 text-orange-600 font-black text-4xl">
                      {utente.name[0]}{utente.surname[0]}
                    </AvatarFallback>
                  </Avatar>
                  {utente.has_portal_access && (
                    <div className="absolute bottom-1 right-1 w-10 h-10 bg-emerald-500 text-white rounded-full border-4 border-white flex items-center justify-center shadow-lg">
                      <Globe size={18} />
                    </div>
                  )}
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900">{utente.name} {utente.surname}</h3>
                  <Badge variant={utente.status === 1 ? "default" : "secondary"} className={cn(
                    "font-black uppercase text-[9px] tracking-[0.2em] px-3 py-1 rounded-full border-none",
                    utente.status === 1 ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    {utente.status === 1 ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>

                <div className="w-full space-y-4 pt-6 border-t border-dashed border-slate-100">
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400"><Mail size={18} /></div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Email</span>
                      <span className="text-sm font-bold text-slate-700 truncate">{utente.mail}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400"><Phone size={18} /></div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Telemóvel</span>
                      <span className="text-sm font-bold text-slate-700">{utente.phone || 'Não registado'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400"><CreditCard size={18} /></div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">NIF</span>
                      <span className="text-sm font-mono font-bold text-slate-700">{utente.nif || '---'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-none shadow-sm bg-blue-600 text-white rounded-3xl p-6 space-y-2">
                <Activity size={20} className="opacity-60" />
                <div className="text-3xl font-black">{stats.active}</div>
                <div className="text-[9px] font-black uppercase tracking-widest opacity-80">Processos Ativos</div>
              </Card>
              <Card className="border-none shadow-sm bg-emerald-500 text-white rounded-3xl p-6 space-y-2">
                <CheckCircle2 size={20} className="opacity-60" />
                <div className="text-3xl font-black">{stats.completed}</div>
                <div className="text-[9px] font-black uppercase tracking-widest opacity-80">Concluídos</div>
              </Card>
            </div>
          </div>

          {/* Main Content: Histórico de Processos */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-xl"><Briefcase size={20} /></div>
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Histórico de Pedidos</h3>
              </div>
              <Badge variant="secondary" className="bg-slate-100 text-slate-500 font-black uppercase text-[10px] px-3 py-1 rounded-full">
                {stats.total} Registos
              </Badge>
            </div>

            <div className="space-y-4">
              {processes.length > 0 ? (
                processes.map((proc, idx) => (
                  <motion.div
                    key={proc.uid}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Link to={`/processes/${proc.uid}`}>
                      <Card className="group hover:border-primary/30 transition-all duration-500 border-2 border-transparent shadow-sm hover:shadow-xl rounded-[32px] overflow-hidden bg-white">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div className="flex items-center gap-5">
                            <div className="p-4 bg-slate-50 rounded-2xl text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors shadow-inner">
                              <FileText size={28} />
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <h4 className="text-lg font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors">
                                  {proc.flow?.name}
                                </h4>
                                <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-slate-200 text-slate-400">
                                  v{proc.flow?.version}.0
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                <span className="font-mono text-primary/60">#{proc.uid.split('-')[0]}</span>
                                <span className="flex items-center gap-1.5"><Clock size={12} /> {proc.current_node?.label}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-right hidden sm:block">
                              <p className="text-[8px] font-black uppercase text-slate-300 mb-1 tracking-widest">Estado Atual</p>
                              {proc.status === 1 ? (
                                <Badge className="bg-blue-50 text-blue-600 border-none font-black uppercase text-[8px] tracking-widest px-3 py-1 rounded-full">Em Análise</Badge>
                              ) : (
                                <Badge className="bg-emerald-50 text-emerald-600 border-none font-black uppercase text-[8px] tracking-widest px-3 py-1 rounded-full">Concluído</Badge>
                              )}
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-white transition-all">
                              <ExternalLink size={18} />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))
              ) : (
                <div className="py-32 text-center border-4 border-dashed rounded-[48px] bg-slate-50/50 border-slate-200">
                  <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm mb-6">
                    <Briefcase size={40} className="text-slate-200" />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-400">Sem Histórico</h3>
                  <p className="text-slate-400 font-medium mt-2">Este utente ainda não iniciou nenhum processo no sistema.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default UtenteDetails;