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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Eye, RotateCcw, Play, X } from 'lucide-react';
import FormRenderer from './FormRenderer';

interface FormPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: any;
}

const FormPreviewModal = ({ isOpen, onClose, node }: FormPreviewModalProps) => {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  
  if (!node) return null;

  const fields = node.data.config?.fields || [];

  const handleReset = () => {
    setFormValues({});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden rounded-[32px] border-none shadow-2xl">
        <DialogHeader className="p-8 bg-slate-50 border-b relative">
          <div className="flex items-center justify-between pr-12">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary shadow-inner">
                <Eye size={24} />
              </div>
              <div>
                <DialogTitle className="text-xl font-black uppercase tracking-tight text-slate-900">
                  Simulação: {node.data.label}
                </DialogTitle>
                <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Ambiente de teste de regras e visibilidade
                </DialogDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset} className="gap-2 h-9 px-4 rounded-xl text-[10px] font-black uppercase border-2">
              <RotateCcw size={14} /> Limpar Dados
            </Button>
          </div>
          
          {/* Botão de Fechar Customizado */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            className="absolute right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full hover:bg-slate-200 text-slate-400 transition-all"
          >
            <X size={20} />
          </Button>
        </DialogHeader>

        <ScrollArea className="flex-1 p-10 bg-white">
          <div className="max-w-3xl mx-auto">
            {fields.length > 0 ? (
              <FormRenderer 
                fields={fields}
                values={formValues}
                onChange={(id, val) => setFormValues(prev => ({ ...prev, [id]: val }))}
              />
            ) : (
              <div className="py-32 text-center space-y-6 border-4 border-dashed rounded-[40px] bg-slate-50/50 border-slate-100">
                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm text-slate-200">
                  <Play size={40} fill="currentColor" />
                </div>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
                  Este nó ainda não possui campos configurados.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="p-6 bg-slate-50 border-t">
          <div className="w-full flex justify-between items-center">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-full border border-amber-100">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest">Modo Simulação Ativo</span>
            </div>
            <Button onClick={onClose} className="font-black uppercase tracking-widest h-12 px-8 rounded-2xl shadow-xl shadow-primary/20">
              Fechar Pré-visualização
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FormPreviewModal;