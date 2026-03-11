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
  XCircle, User as UserIcon, Building2, Lock
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { User } from '@/models';
import { showError, showSuccess } from '@/utils/toast';
import { motion, AnimatePresence } from 'framer-motion';
import ManageAssignsDialog from '@/components/users/ManageAssignsDialog';
import CreateUserDialog from '@/components/users/CreateUserDialog';
import ManageGrantsDialog from '@/components/users/ManageGrantsDialog';

const Users = () => {
  const dataProvider = useDataProvider();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Estados para diálogos
  const [selectedUserForAssigns, setSelectedUserForAssigns] = useState<User | null>(null);
  const [selectedUserForGrants, setSelectedUserForGrants] = useState<User | null>(null);
  const [isAssignsDialogOpen, setIsAssignsDialogOpen] = useState(false);
  const [isGrantsDialogOpen, setIsGrantsDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await dataProvider.getUsers();
      setUsers(data);
      
      if (selectedUserForAssigns) {
        const updated = data.find(u => u.uid === selectedUserForAssigns.uid);
        if (updated) setSelectedUserForAssigns(updated);
      }
    } catch (err) {
      showError('Erro ao carregar utilizadores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [dataProvider]);

  const filteredUsers = useMemo(() => 
    users.filter((u) => 
      (u.type === 1 || u.type === 2) && // Filtra apenas Master e Standard
      (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.mail.toLowerCase().includes(searchTerm.toLowerCase()))
    ), 
  [users, searchTerm]);

  const handleToggleStatus = async (user: User) => {
    try {
      await dataProvider.updateUser(user.uid, { status: user.status === 1 ? 0 : 1 });
      showSuccess(`Estado de ${user.name} atualizado.`);
      loadData();
    } catch (err) {
      showError('Erro ao atualizar estado.');
    }
  };

  const openAssignsManager = (user: User) => {
    setSelectedUserForAssigns(user);
    setIsAssignsDialogOpen(true);
  };

  const openGrantsManager = (user: User) => {
    setSelectedUserForGrants(user);
    setIsGrantsDialogOpen(true);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full w-fit">
              <UserIcon size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Diretório de Identidades</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Gestão de <span className="text-primary">Utilizadores</span>
            </h2>
            <p className="text-slate-500 font-medium">Administre os acessos e perfis de todos os colaboradores e utentes.</p>
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={() => setIsCreateDialogOpen(true)}
              className="gap-2 h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px] tracking-widest"
            >
              <UserPlus size={18} /> Novo User
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Pesquisar por nome, email ou tipo..." 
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
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sincronizando diretório...</p>
          </div>
        ) : (
          <div className={cn(
            "grid gap-6",
            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          )}>
            <AnimatePresence>
              {filteredUsers.map((user, idx) => (
                <motion.div
                  key={user.uid}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className={cn(
                    "group bg-white border-2 border-transparent hover:border-primary/20 rounded-[32px] p-6 shadow-sm hover:shadow-2xl transition-all duration-500 relative overflow-hidden",
                    user.status !== 1 && "opacity-60 grayscale"
                  )}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="relative">
                      <Avatar className="h-16 w-16 border-4 border-slate-50 shadow-inner">
                        <AvatarFallback className={cn(
                          "font-black text-xl",
                          user.type === 1 ? "bg-purple-50 text-purple-600" : 
                          user.type === 2 ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"
                        )}>
                          {user.name[0]}{user.surname?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className={cn(
                        "absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center shadow-sm",
                        user.status === 1 ? "bg-emerald-500" : "bg-slate-300"
                      )}>
                        {user.status === 1 ? <CheckCircle2 size={10} className="text-white" /> : <XCircle size={10} className="text-white" />}
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100">
                          <MoreVertical size={20} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl p-2 w-56 shadow-2xl border-slate-100">
                        <DropdownMenuItem className="gap-3 py-3 rounded-xl font-bold text-xs uppercase">
                          <Edit2 size={16} className="text-blue-500" /> Editar Perfil
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => openAssignsManager(user)}
                          className="gap-3 py-3 rounded-xl font-bold text-xs uppercase"
                        >
                          <Building2 size={16} className="text-primary" /> Gerir Atribuições
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => openGrantsManager(user)}
                          className="gap-3 py-3 rounded-xl font-bold text-xs uppercase"
                        >
                          <Lock size={16} className="text-indigo-500" /> Gerir Grants
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-2" />
                        <DropdownMenuItem 
                          onClick={() => handleToggleStatus(user)}
                          className={cn(
                            "gap-3 py-3 rounded-xl font-bold text-xs uppercase",
                            user.status === 1 ? "text-destructive hover:bg-destructive/5" : "text-emerald-600 hover:bg-emerald-50"
                          )}
                        >
                          {user.status === 1 ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
                          {user.status === 1 ? 'Desativar Conta' : 'Ativar Conta'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1 mb-6">
                    <h3 className="font-black text-lg text-slate-900 uppercase tracking-tight truncate">{user.name} {user.surname}</h3>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      <Mail size={12} />
                      <span className="truncate">{user.mail}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-dashed border-slate-100">
                    <div className="flex flex-col">
                      <Badge className={cn(
                        "font-black uppercase text-[8px] tracking-[0.2em] px-3 py-1 rounded-full border-none w-fit",
                        user.type === 1 ? "bg-purple-600 text-white" : 
                        user.type === 2 ? "bg-blue-600 text-white" : "bg-orange-500 text-white"
                      )}>
                        {user.type === 1 ? 'Master' : user.type === 2 ? 'Standard' : 'Utente'}
                      </Badge>
                      <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">
                        {user.assigns?.length || 0} Atribuições
                      </span>
                    </div>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">ID: {user.uid.split('-')[0]}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Diálogos */}
        <CreateUserDialog 
          isOpen={isCreateDialogOpen}
          onClose={() => setIsCreateDialogOpen(false)}
          onSuccess={loadData}
        />
        <ManageAssignsDialog 
          isOpen={isAssignsDialogOpen}
          onClose={() => setIsAssignsDialogOpen(false)}
          user={selectedUserForAssigns}
          onUpdate={loadData}
        />
        <ManageGrantsDialog 
          isOpen={isGrantsDialogOpen}
          onClose={() => setIsGrantsDialogOpen(false)}
          user={selectedUserForGrants}
        />
      </div>
    </Layout>
  );
};

export default Users;