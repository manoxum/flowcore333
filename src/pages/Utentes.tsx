"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  UserPlus, Search, MoreVertical, Mail, 
  Edit2, Trash2, Loader2, Shield, 
  Filter, LayoutGrid, List, CheckCircle2,
  XCircle, User as UserIcon, Phone, CreditCard,
  Globe, Key, Plus, ArrowRight, Eye
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from '@/lib/utils';
import { Utente } from '@/models';
import { showError, showSuccess } from '@/utils/toast';
import { motion, AnimatePresence } from 'framer-motion';

const Utentes = () => {
  const navigate = useNavigate();
  const dataProvider = useDataProvider();
  const [utentes, setUtentes] = useState<Utente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await dataProvider.getUtentes();
      setUtentes(data);
    } catch (err) {
      showError('Erro ao carregar utentes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setCreating(true);
    try {
      await dataProvider.createUtente({
        name: formData.get('name') as string,
        surname: formData.get('surname') as string,
        mail: formData.get('mail') as string,
        phone: formData.get('phone') as string,
        nif: formData.get('nif') as string,
        status: 1
      }, formData.get('create_user') === 'on');
      
      showSuccess("Utente registado com sucesso!");
      setIsCreateOpen(false);
      loadData();
    } catch (err) {
      showError("Erro ao registar utente.");
    } finally {
      setCreating(false);
    }
  };

  const handleGenerateUser = async (uid: string) => {
    try {
      await dataProvider.generatePortalUser(uid);
      showSuccess("Acesso ao portal gerado!");
      loadData();
    } catch (err) {
      showError("Erro ao gerar acesso.");
    }
  };

  const filteredUtentes = useMemo(() => 
    utentes.filter((u) => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.mail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.nif?.includes(searchTerm)
    ), 
  [utentes, searchTerm]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-600 rounded-full w-fit">
              <UserIcon size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Gestão de Cidadãos</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Diretório de <span className="text-primary">Utentes</span>
            </h2>
            <p className="text-slate-500 font-medium">Administre os dados pessoais e acessos ao portal de todos os utentes.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl shadow-sm border">
              <Button 
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
                size="icon" 
                onClick={() => setViewMode('grid')}
                className="rounded-xl h-10 w-10"
              >
                <LayoutGrid size={18} />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
                size="icon" 
                onClick={() => setViewMode('list')}
                className="rounded-xl h-10 w-10"
              >
                <List size={18} />
              </Button>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px] tracking-widest">
                  <Plus size={18} /> Novo Utente
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl rounded-[32px] border-none shadow-2xl overflow-hidden p-0">
                <DialogHeader className="p-8 bg-slate-900 text-white">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-primary rounded-2xl shadow-xl"><UserPlus size={24} /></div>
                    <div>
                      <DialogTitle className="text-2xl font-black uppercase tracking-tight">Registar Utente</DialogTitle>
                      <DialogDescription className="text-slate-400">Introduza os dados de identificação do novo utente.</DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                <form onSubmit={handleCreate} className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nome</label>
                      <Input name="name" required className="h-12 rounded-xl border-2" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Apelido</label>
                      <Input name="surname" required className="h-12 rounded-xl border-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                      <Input name="mail" type="email" required className="h-12 rounded-xl border-2" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Telemóvel</label>
                      <Input name="phone" className="h-12 rounded-xl border-2" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">NIF</label>
                    <Input name="nif" className="h-12 rounded-xl border-2 font-mono" maxLength={9} />
                  </div>

                  <div className="p-6 bg-primary/5 rounded-2xl border-2 border-dashed border-primary/20 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-black uppercase tracking-tight text-primary">Gerar Acesso ao Portal</p>
                      <p className="text-[10px] text-slate-500 font-medium">Cria automaticamente um utilizador tipo 3 para este utente.</p>
                    </div>
                    <input type="checkbox" name="create_user" className="w-6 h-6 rounded-lg border-2 border-primary text-primary focus:ring-primary" />
                  </div>

                  <DialogFooter className="pt-4">
                    <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)} className="font-bold uppercase text-xs">Cancelar</Button>
                    <Button type="submit" disabled={creating} className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
                      {creating ? <Loader2 className="animate-spin" size={18} /> : "Persistir Registo"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <Input 
            placeholder="Pesquisar por nome, NIF ou email..." 
            className="pl-12 h-14 rounded-[24px] border-none shadow-sm bg-white focus:ring-2 focus:ring-primary/10 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="py-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando base de dados...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredUtentes.map((utente, idx) => (
                <motion.div
                  key={utente.uid}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group bg-white border-2 border-transparent hover:border-primary/20 rounded-[40px] p-8 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="relative">
                      <Avatar className="h-20 w-20 border-4 border-slate-50 shadow-inner">
                        <AvatarFallback className="bg-orange-50 text-orange-600 font-black text-2xl">
                          {utente.name[0]}{utente.surname[0]}
                        </AvatarFallback>
                      </Avatar>
                      {utente.has_portal_access && (
                        <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 text-white rounded-full border-4 border-white flex items-center justify-center shadow-lg" title="Acesso ao Portal Ativo">
                          <Globe size={14} />
                        </div>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100">
                          <MoreVertical size={20} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl p-2 w-56 shadow-2xl border-slate-100">
                        <DropdownMenuItem onClick={() => navigate(`/utentes/${utente.uid}`)} className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                          <Eye size={16} className="text-primary" /> Ver Detalhes
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                          <Edit2 size={16} className="text-blue-500" /> Editar Dados
                        </DropdownMenuItem>
                        {!utente.has_portal_access && (
                          <DropdownMenuItem onClick={() => handleGenerateUser(utente.uid)} className="gap-3 py-3 rounded-xl font-bold text-xs uppercase text-emerald-600">
                            <Key size={16} /> Gerar Acesso Portal
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator className="my-2" />
                        <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase text-destructive hover:bg-destructive/5">
                          <Trash2 size={16} /> Eliminar Registo
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 mb-8 flex-1" onClick={() => navigate(`/utentes/${utente.uid}`)} style={{ cursor: 'pointer' }}>
                    <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors">
                      {utente.name} {utente.surname}
                    </h3>
                    <div className="flex flex-col gap-2 pt-2">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        <Mail size={14} className="text-slate-300" /> {utente.mail}
                      </div>
                      {utente.phone && (
                        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          <Phone size={14} className="text-slate-300" /> {utente.phone}
                        </div>
                      )}
                      {utente.nif && (
                        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          <CreditCard size={14} className="text-slate-300" /> NIF: <span className="font-mono">{utente.nif}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-dashed border-slate-100 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase text-slate-300 tracking-widest">Estado</span>
                      <Badge className={cn(
                        "mt-1 font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full border-none",
                        utente.status === 1 ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                      )}>
                        {utente.status === 1 ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                    <Button variant="ghost" onClick={() => navigate(`/utentes/${utente.uid}`)} className="gap-2 h-10 px-4 rounded-xl font-black uppercase text-[9px] hover:bg-primary/5 hover:text-primary">
                      Ver Processos <ArrowRight size={14} />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-[32px] border-none shadow-premium bg-white overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 border-none h-16">
                  <TableHead className="font-black uppercase text-[10px] tracking-widest pl-8">Utente</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Contacto</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Identificação</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Portal</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest">Estado</TableHead>
                  <TableHead className="text-right font-black uppercase text-[10px] tracking-widest pr-8">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUtentes.map((utente) => (
                  <TableRow key={utente.uid} className="hover:bg-slate-50/50 transition-colors border-slate-50 h-20 cursor-pointer" onClick={() => navigate(`/utentes/${utente.uid}`)}>
                    <TableCell className="pl-8">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                          <AvatarFallback className="bg-orange-50 text-orange-600 font-black text-xs">
                            {utente.name[0]}{utente.surname[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-black text-sm uppercase tracking-tight text-slate-900">{utente.name} {utente.surname}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: {utente.uid.split('-')[0]}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-slate-600">{utente.mail}</span>
                        <span className="text-[10px] text-slate-400">{utente.phone || 'Sem telefone'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <CreditCard size={14} className="text-slate-300" />
                        <span className="text-xs font-mono font-bold text-slate-600">{utente.nif || '---'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {utente.has_portal_access ? (
                        <Badge className="bg-emerald-50 text-emerald-600 border-none font-black uppercase text-[8px] tracking-widest gap-1.5">
                          <Globe size={10} /> Ativo
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-slate-300 border-slate-200 font-black uppercase text-[8px] tracking-widest">
                          Inativo
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "font-black uppercase text-[8px] tracking-widest px-2 py-0.5 rounded-full border-none",
                        utente.status === 1 ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                      )}>
                        {utente.status === 1 ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => navigate(`/utentes/${utente.uid}`)} className="h-9 w-9 rounded-xl hover:bg-primary/5 hover:text-primary">
                          <Eye size={16} />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl p-2 w-56 shadow-2xl border-slate-100">
                            <DropdownMenuItem onClick={() => navigate(`/utentes/${utente.uid}`)} className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                              <Eye size={16} className="text-primary" /> Ver Detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                              <Edit2 size={16} className="text-blue-500" /> Editar
                            </DropdownMenuItem>
                            {!utente.has_portal_access && (
                              <DropdownMenuItem onClick={() => handleGenerateUser(utente.uid)} className="gap-3 py-3 rounded-xl font-bold text-xs uppercase text-emerald-600">
                                <Key size={16} /> Gerar Acesso
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator className="my-2" />
                            <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase text-destructive hover:bg-destructive/5">
                              <Trash2 size={16} /> Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Utentes;