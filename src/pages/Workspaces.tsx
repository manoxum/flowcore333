// filename: src/pages/Workspaces.tsx
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, Edit2, Trash2, Search, Building2, 
  Loader2, Briefcase, MapPin, Users, 
  ArrowRight, MoreVertical, Globe, LayoutGrid, List
} from 'lucide-react';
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
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { Office } from '@/models';
import { motion, AnimatePresence } from 'framer-motion';

const Workspaces = () => {
  const dataProvider = useDataProvider();
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await dataProvider.getWorkspaces();
      setOffices(data);
    } catch (err) {
      showError('Erro ao carregar workspaces.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await dataProvider.createWorkspace({ 
        name: formData.get('name') as string, 
        code: formData.get('code') as string, 
        description: formData.get('description') as string, 
        status: 1 
      });
      showSuccess('Workspace criado com sucesso!');
      setIsDialogOpen(false);
      loadData();
    } catch (err) {
      showError('Erro ao criar workspace.');
    }
  };

  const filteredOffices = useMemo(() => 
    offices.filter((o) => 
      o.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      o.code.toLowerCase().includes(searchTerm.toLowerCase())
    ), 
  [offices, searchTerm]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full w-fit">
              <Building2 size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Estrutura Organizacional</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Workspaces <span className="text-primary">& Unidades</span>
            </h2>
            <p className="text-slate-500 font-medium">Gerencie os departamentos, filiais e espaços de trabalho lógicos.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-3 h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px]">
                <Plus size={20} /> Novo Workspace
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[32px] border-none shadow-2xl p-0 overflow-hidden">
              <DialogHeader className="p-8 bg-slate-900 text-white">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">Novo Workspace</DialogTitle>
                <DialogDescription className="text-slate-400">Defina uma nova unidade organizacional no sistema.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nome da Unidade</label>
                    <Input name="name" placeholder="Ex: Recursos Humanos" required className="h-12 rounded-xl border-2" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Código (Sigla)</label>
                    <Input name="code" placeholder="Ex: RH" required className="h-12 rounded-xl border-2 font-mono" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Descrição</label>
                  <Input name="description" placeholder="Breve descrição das funções..." className="h-12 rounded-xl border-2" />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-bold uppercase text-[10px]">Cancelar</Button>
                  <Button type="submit" className="h-12 px-8 rounded-xl font-black uppercase text-[10px]">Persistir Unidade</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Pesquisar workspaces..." 
              className="pl-12 h-14 rounded-[24px] border-none shadow-sm bg-white focus:ring-2 focus:ring-primary/10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border">
            <Button 
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setViewMode('grid')}
              className="rounded-xl h-11 w-11"
            >
              <LayoutGrid size={20} />
            </Button>
            <Button 
              variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setViewMode('list')}
              className="rounded-xl h-11 w-11"
            >
              <List size={20} />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mapeando infraestrutura...</p>
          </div>
        ) : (
          <div className={cn(
            "grid gap-6",
            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          )}>
            <AnimatePresence>
              {filteredOffices.map((office, idx) => (
                <motion.div
                  key={office.uid}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="group bg-white border-2 border-transparent hover:border-primary/20 rounded-[40px] p-8 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 shadow-inner">
                      <Building2 size={32} />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100">
                          <MoreVertical size={20} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl p-2 w-48 shadow-2xl border-slate-100">
                        <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                          <Edit2 size={16} className="text-blue-500" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase text-destructive hover:bg-destructive/5">
                          <Trash2 size={16} /> Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 mb-8 flex-1">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors truncate">
                      {office.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px] font-black border-slate-200 text-slate-400 px-2 py-0.5">
                        {office.code}
                      </Badge>
                      <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase tracking-widest">
                        Ativo
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed mt-4 line-clamp-2">
                      {office.description || 'Unidade organizacional responsável pela gestão de processos internos.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-6 border-t border-dashed border-slate-100">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase text-slate-300 tracking-widest">Membros</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Users size={14} className="text-slate-400" />
                        <span className="text-sm font-black text-slate-900">24</span>
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase text-slate-300 tracking-widest">Processos</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Briefcase size={14} className="text-slate-400" />
                        <span className="text-sm font-black text-slate-900">156</span>
                      </div>
                    </div>
                  </div>

                  <Button variant="ghost" className="w-full mt-6 gap-2 h-12 rounded-2xl font-black uppercase text-[10px] hover:bg-primary/5 hover:text-primary transition-all">
                    Explorar Workspace <ArrowRight size={16} />
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Workspaces;