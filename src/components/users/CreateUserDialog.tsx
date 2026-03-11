"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { UserPlus, Loader2, Mail } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { showSuccess, showError } from '@/utils/toast';

interface CreateUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateUserDialog = ({ isOpen, onClose, onSuccess }: CreateUserDialogProps) => {
  const dataProvider = useDataProvider();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    mail: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.mail) return;

    setLoading(true);
    try {
      await dataProvider.createUser({
        name: formData.name,
        surname: formData.surname,
        mail: formData.mail,
        type: 2, // Forçado como Standard
        status: 1,
        assigns: []
      });
      
      showSuccess("Utilizador criado com sucesso!");
      setFormData({ name: '', surname: '', mail: '' });
      onSuccess();
      onClose();
    } catch (err) {
      showError("Erro ao criar utilizador.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-[32px] border-none shadow-2xl overflow-hidden p-0">
        <DialogHeader className="p-8 bg-slate-900 text-white">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-primary rounded-2xl shadow-xl">
              <UserPlus size={24} />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Novo Utilizador</DialogTitle>
              <DialogDescription className="text-slate-400">
                Registe um novo colaborador no sistema.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nome</Label>
              <Input 
                required
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Maria"
                className="h-11 rounded-xl border-2"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Apelido</Label>
              <Input 
                value={formData.surname}
                onChange={e => setFormData(prev => ({ ...prev, surname: e.target.value }))}
                placeholder="Ex: Santos"
                className="h-11 rounded-xl border-2"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Institucional</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input 
                required
                type="email"
                value={formData.mail}
                onChange={e => setFormData(prev => ({ ...prev, mail: e.target.value }))}
                placeholder="email@empresa.pt"
                className="h-11 pl-10 rounded-xl border-2"
              />
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <p className="text-[10px] text-blue-700 font-medium leading-relaxed">
              <strong>Nota:</strong> Novos utilizadores são criados por defeito com o perfil <strong>Standard (Operacional)</strong>.
            </p>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose} className="font-bold uppercase text-xs">Cancelar</Button>
            <Button type="submit" disabled={loading} className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Criar Utilizador"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateUserDialog;