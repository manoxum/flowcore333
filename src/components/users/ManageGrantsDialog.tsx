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
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, Lock, CheckCircle2, Loader2, Search, Zap } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { User, Resource } from '@/models';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

interface ManageGrantsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

const ManageGrantsDialog = ({ isOpen, onClose, user }: ManageGrantsDialogProps) => {
  const dataProvider = useDataProvider();
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const [res, grants] = await Promise.all([
          dataProvider.getResources(),
          dataProvider.getGrants(user.uid)
        ]);
        setResources(res);
        setSelectedIds(grants.map(g => g.resource_id));
      } catch (err) {
        showError("Erro ao carregar permissões.");
      } finally {
        setLoading(false);
      }
    };
    if (isOpen) load();
  }, [isOpen, user, dataProvider]);

  const toggleGrant = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await dataProvider.updateGrants(user.uid, selectedIds);
      showSuccess("Permissões atualizadas com sucesso!");
      onClose();
    } catch (err) {
      showError("Erro ao guardar permissões.");
    } finally {
      setSaving(false);
    }
  };

  const filteredResources = resources.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = ['workflow', 'admin', 'system', 'portal'];

  // Verifica se o utilizador tem o recurso de acesso total (ID 9 ou código '*')
  const hasFullAccess = selectedIds.some(id => resources.find(r => r.id === id)?.code === '*');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl rounded-[32px] border-none shadow-2xl overflow-hidden p-0">
        <DialogHeader className="p-8 bg-slate-900 text-white">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-primary rounded-2xl shadow-xl">
              <Lock size={24} />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Gestão de Grants</DialogTitle>
              <DialogDescription className="text-slate-400">
                Defina os recursos específicos que {user?.name} pode aceder.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-8 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input 
              placeholder="Pesquisar recursos..." 
              className="pl-10 h-11 rounded-xl border-2"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-8">
              {categories.map(cat => {
                const catRes = filteredResources.filter(r => r.category === cat);
                if (catRes.length === 0) return null;

                return (
                  <div key={cat} className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">{cat}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {catRes.map(res => {
                        const isSelected = selectedIds.includes(Number(res.id)) || hasFullAccess;
                        return (
                          <div 
                            key={res.id}
                            onClick={() => toggleGrant(Number(res.id))}
                            className={cn(
                              "p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4",
                              isSelected ? "bg-primary/5 border-primary/30" : "bg-white border-slate-100 hover:border-slate-200"
                            )}
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                              isSelected ? "bg-primary text-white" : "bg-slate-50 text-slate-400"
                            )}>
                              {isSelected ? <CheckCircle2 size={20} /> : <Shield size={20} />}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-black uppercase tracking-tight text-slate-900 truncate">{res.name}</span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{res.code}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3">
            <Zap size={18} className="text-amber-600 shrink-0" />
            <p className="text-[10px] text-amber-800 font-medium leading-relaxed">
              <strong>Abordagem de Mínimo Grant:</strong> O utilizador só terá acesso aos recursos explicitamente selecionados acima. O código <code>*</code> concede acesso total.
            </p>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t flex justify-between items-center">
          <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
            {selectedIds.length} Recursos Selecionados
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-xs">Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="h-12 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-primary/20">
              {saving ? <Loader2 className="animate-spin" size={18} /> : "Persistir Grants"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ManageGrantsDialog;