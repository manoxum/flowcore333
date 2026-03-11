"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Building2, Shield, Plus, Trash2, Loader2, UserPlus, CheckCircle2 } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { User, Assign, Office, Role } from '@/models';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';

interface ManageAssignsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUpdate: () => void;
}

const ManageAssignsDialog = ({ isOpen, onClose, user, onUpdate }: ManageAssignsDialogProps) => {
  const dataProvider = useDataProvider();
  const [offices, setOffices] = useState<Office[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [o, r] = await Promise.all([
          dataProvider.getWorkspaces(),
          dataProvider.getRoles()
        ]);
        setOffices(o);
        setRoles(r);
      } catch (err) {
        showError("Erro ao carregar dados de suporte.");
      } finally {
        setLoading(false);
      }
    };
    if (isOpen) loadData();
  }, [isOpen, dataProvider]);

  const handleAddAssign = async () => {
    if (!user || !selectedDeptId || !selectedRoleId) return;

    const dept = offices.find(o => o.uid === selectedDeptId);
    const role = roles.find(r => r.uid === selectedRoleId);

    if (!dept || !role) return;

    // Verificar se já existe
    const exists = user.assigns?.some(a => a.dept_id === selectedDeptId && a.role_id === selectedRoleId);
    if (exists) {
      showError("Esta atribuição já existe para este utilizador.");
      return;
    }

    setSaving(true);
    try {
      const newAssign: Assign = {
        dept_id: dept.uid as string,
        dept_name: dept.name,
        role_id: role.uid as string,
        role_name: role.name,
        is_default: (user.assigns?.length || 0) === 0
      };

      const updatedAssigns = [...(user.assigns || []), newAssign];
      await dataProvider.updateUser(user.uid, { assigns: updatedAssigns });
      
      showSuccess("Atribuição adicionada!");
      setSelectedDeptId('');
      setSelectedRoleId('');
      onUpdate();
    } catch (err) {
      showError("Erro ao adicionar atribuição.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveAssign = async (deptId: string, roleId: string) => {
    if (!user) return;

    setSaving(true);
    try {
      const updatedAssigns = user.assigns?.filter(a => !(a.dept_id === deptId && a.role_id === roleId)) || [];
      await dataProvider.updateUser(user.uid, { assigns: updatedAssigns });
      
      showSuccess("Atribuição removida.");
      onUpdate();
    } catch (err) {
      showError("Erro ao remover atribuição.");
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (deptId: string, roleId: string) => {
    if (!user) return;

    setSaving(true);
    try {
      const updatedAssigns = user.assigns?.map(a => ({
        ...a,
        is_default: a.dept_id === deptId && a.role_id === roleId
      })) || [];
      
      await dataProvider.updateUser(user.uid, { assigns: updatedAssigns });
      showSuccess("Atribuição padrão atualizada.");
      onUpdate();
    } catch (err) {
      showError("Erro ao atualizar padrão.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl rounded-[32px] border-none shadow-2xl overflow-hidden p-0">
        <DialogHeader className="p-8 bg-slate-900 text-white">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-primary rounded-2xl shadow-xl">
              <UserPlus size={24} />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Gerir Atribuições</DialogTitle>
              <DialogDescription className="text-slate-400">
                Vincule {user?.name} a múltiplos departamentos e perfis.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-8">
          {/* Formulário de Adição */}
          <div className="p-6 bg-slate-50 rounded-[24px] border-2 border-dashed border-slate-200 space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nova Atribuição</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[9px] font-bold uppercase text-slate-500 ml-1">Departamento</Label>
                <Select value={selectedDeptId} onValueChange={setSelectedDeptId}>
                  <SelectTrigger className="h-11 bg-white rounded-xl border-none shadow-sm">
                    <SelectValue placeholder="Selecionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {offices.map(o => <SelectItem key={o.uid} value={o.uid as string}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-bold uppercase text-slate-500 ml-1">Perfil / Role</Label>
                <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                  <SelectTrigger className="h-11 bg-white rounded-xl border-none shadow-sm">
                    <SelectValue placeholder="Selecionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(r => <SelectItem key={r.uid} value={r.uid as string}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={handleAddAssign} 
              disabled={saving || !selectedDeptId || !selectedRoleId}
              className="w-full h-11 gap-2 font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg shadow-primary/10"
            >
              {saving ? <Loader2 className="animate-spin" size={16} /> : <><Plus size={16} /> Adicionar Vínculo</>}
            </Button>
          </div>

          {/* Lista de Atribuições Atuais */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Vínculos Ativos</h4>
              <Badge variant="secondary" className="text-[9px] font-bold">{user?.assigns?.length || 0} Atribuições</Badge>
            </div>

            <ScrollArea className="h-[250px] pr-4">
              <div className="space-y-3">
                {user?.assigns && user.assigns.length > 0 ? (
                  user.assigns.map((assign, idx) => (
                    <div key={idx} className={cn(
                      "group p-4 rounded-2xl border-2 transition-all flex items-center justify-between",
                      assign.is_default ? "bg-primary/5 border-primary/20" : "bg-white border-slate-100 hover:border-slate-200"
                    )}>
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "p-2.5 rounded-xl shadow-inner",
                          assign.is_default ? "bg-primary text-white" : "bg-slate-100 text-slate-400"
                        )}>
                          <Building2 size={18} />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black uppercase tracking-tight text-slate-900">{assign.dept_name}</span>
                            {assign.is_default && (
                              <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black uppercase px-1.5 h-4">Padrão</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Shield size={10} /> {assign.role_name}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!assign.is_default && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleSetDefault(assign.dept_id, assign.role_id)}
                            className="h-8 px-2 text-[8px] font-black uppercase text-primary hover:bg-primary/5"
                          >
                            Definir Padrão
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleRemoveAssign(assign.dept_id, assign.role_id)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/5 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center border-2 border-dashed rounded-[24px] bg-slate-50/50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nenhuma atribuição configurada.</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t">
          <Button onClick={onClose} className="w-full h-12 font-black uppercase tracking-widest rounded-2xl">
            Concluir Gestão
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ManageAssignsDialog;