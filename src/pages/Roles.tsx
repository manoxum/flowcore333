// filename: src/pages/Roles.tsx
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, Plus, Search, Settings2, 
  Loader2, Lock, CheckCircle2, ChevronRight,
  Users, Trash2, Copy, Info
} from 'lucide-react';
import { Role } from '@/models';
import { showError, showSuccess } from '@/utils/toast';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const Roles = () => {
  const dataProvider = useDataProvider();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await dataProvider.getRoles();
      setRoles(data);
    } catch (err) {
      showError('Erro ao carregar perfis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider]);

  const filteredRoles = useMemo(() => 
    roles.filter((r) => 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      r.code.toLowerCase().includes(searchTerm.toLowerCase())
    ), 
  [roles, searchTerm]);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full w-fit">
              <Lock size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Segurança & ACL</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Perfis de <span className="text-primary">Acesso</span>
            </h2>
            <p className="text-slate-500 font-medium">Defina as permissões granulares e níveis de autoridade do sistema.</p>
          </div>
          
          <Button className="gap-3 h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px]">
            <Plus size={20} /> Criar Novo Perfil
          </Button>
        </div>

        <div className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <Input 
            placeholder="Pesquisar perfis por nome ou código..." 
            className="pl-12 h-14 rounded-[24px] border-none shadow-sm bg-white focus:ring-2 focus:ring-primary/10 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="py-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Carregando matriz de acessos...</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredRoles.map((role, idx) => (
                <motion.div
                  key={role.uid}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group bg-white border-2 border-transparent hover:border-primary/20 rounded-[40px] p-8 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div className="p-4 bg-primary/5 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                      <Shield size={32} />
                    </div>
                    <Badge variant={role.status === 1 ? "default" : "secondary"} className={cn(
                      "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none",
                      role.status === 1 ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                    )}>
                      {role.status === 1 ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-8 flex-1">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors">
                      {role.name}
                    </h3>
                    <p className="text-[10px] font-black text-primary/60 uppercase tracking-[0.2em]">
                      CODE: {role.code}
                    </p>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed mt-4 line-clamp-3">
                      {role.description || 'Este perfil define um conjunto de permissões padrão para utilizadores operacionais.'}
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <Users size={18} className="text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">Utilizadores</span>
                      </div>
                      <span className="text-sm font-black text-slate-900">12</span>
                    </div>

                    <div className="flex gap-2">
                      <Button className="flex-1 gap-2 h-12 rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-primary/10">
                        <Settings2 size={16} /> Configurar
                      </Button>
                      <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-2">
                        <Copy size={18} />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <div className="p-8 bg-slate-900 rounded-[40px] text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          <div className="absolute -right-10 -bottom-10 opacity-10 rotate-12">
            <Shield size={200} />
          </div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="p-4 bg-white/10 rounded-3xl backdrop-blur-md">
              <Info size={32} className="text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-black uppercase tracking-tight">Segurança Hierárquica</h4>
              <p className="text-slate-400 text-sm font-medium">Os perfis Master têm precedência sobre todas as regras de ACL do sistema.</p>
            </div>
          </div>
          <Button variant="secondary" className="h-12 px-8 rounded-2xl font-black uppercase text-[10px] relative z-10">
            Ver Auditoria de Acessos
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Roles;