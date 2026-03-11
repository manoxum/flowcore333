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
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlayCircle, Loader2, ArrowRight, X, Sparkles } from 'lucide-react';
import { useDataProvider } from '@/services/DataProvider';
import { useAuthStore } from '@/store/authStore';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import FormRenderer from './FormRenderer';
import { FlowDetailed } from '@/services/adapters/types';

interface StartProcessDialogProps {
  isOpen: boolean;
  onClose: () => void;
  flowUid: string | null;
}

const StartProcessDialog = ({ isOpen, onClose, flowUid }: StartProcessDialogProps) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const dataProvider = useDataProvider();
  
  const [flow, setFlow] = useState<FlowDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    const loadFlow = async () => {
      if (!flowUid) return;
      setLoading(true);
      try {
        const data = await dataProvider.getFlow(flowUid);
        setFlow(data);
        
        const startNode = data?.nodes.find(n => n.type === 'start');
        if (!startNode || !startNode.fields || startNode.fields.length === 0) {
          handleCreate(flowUid, {});
        }
      } catch (err) {
        showError("Erro ao carregar definição do fluxo.");
        onClose();
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && flowUid) loadFlow();
  }, [isOpen, flowUid, dataProvider]);

  const handleCreate = async (uid: string, data: Record<string, any>) => {
    if (!user?.id) return;
    setCreating(true);
    try {
      const res = await dataProvider.createProcess(uid, user.id, data);
      showSuccess("Processo iniciado com sucesso!");
      navigate(`/processes/${res.uid}`);
      onClose();
    } catch (err) {
      showError("Erro ao iniciar processo.");
    } finally {
      setCreating(false);
    }
  };

  const startNode = flow?.nodes.find(n => n.type === 'start');
  const hasFields = startNode && startNode.fields && startNode.fields.length > 0;

  if (!isOpen || !flowUid) return null;

  if (!hasFields && loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md rounded-[32px] flex flex-col items-center justify-center py-20 border-none shadow-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>A preparar processo</DialogTitle>
            <DialogDescription>Por favor aguarde enquanto o sistema inicializa o fluxo.</DialogDescription>
          </DialogHeader>
          <Loader2 className="animate-spin text-primary mb-4" size={40} />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-400">A preparar processo...</p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[85vh] flex flex-col p-0 overflow-hidden rounded-[40px] border-none shadow-2xl">
        <DialogHeader className="p-10 bg-slate-900 text-white relative">
          <div className="flex items-center gap-6 pr-12">
            <div className="p-4 bg-primary rounded-2xl shadow-2xl shadow-primary/20">
              <PlayCircle size={32} />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Iniciar: {flow?.name}</DialogTitle>
              <DialogDescription className="text-slate-400 font-medium mt-1">
                Preencha os dados iniciais para submeter este pedido ao sistema.
              </DialogDescription>
            </div>
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            className="absolute right-8 top-10 h-10 w-10 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-all"
          >
            <X size={24} />
          </Button>
        </DialogHeader>

        <ScrollArea className="flex-1 p-12 bg-white">
          <div className="max-w-2xl mx-auto space-y-10">
            <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 text-primary rounded-full w-fit">
              <Sparkles size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Formulário de Abertura</span>
            </div>
            
            {flow && startNode && (
              <FormRenderer 
                fields={startNode.fields as any}
                values={formData}
                onChange={(id, val) => setFormData(prev => ({ ...prev, [id]: val }))}
              />
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="p-8 bg-slate-50 border-t flex justify-between items-center">
          <Button variant="ghost" onClick={onClose} className="font-black uppercase text-xs text-slate-400 hover:text-slate-600">Cancelar</Button>
          <Button 
            onClick={() => handleCreate(flowUid, formData)} 
            disabled={creating}
            className="gap-3 h-14 px-10 rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-primary/20"
          >
            {creating ? <Loader2 className="animate-spin" size={20} /> : <><ArrowRight size={20} /> Submeter e Iniciar</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StartProcessDialog;