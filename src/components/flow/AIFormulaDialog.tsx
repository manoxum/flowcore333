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
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';
import { aiService } from '@/services/aiService';
import { showSuccess, showError } from '@/utils/toast';

interface AIFormulaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerated: (formula: string) => void;
  variables: any[];
}

const AIFormulaDialog = ({ isOpen, onClose, onGenerated, variables }: AIFormulaDialogProps) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const formula = await aiService.generateFormula(prompt, variables);
      onGenerated(formula);
      showSuccess("Fórmula gerada!");
      onClose();
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              <Sparkles size={20} />
            </div>
            <DialogTitle className="font-black uppercase tracking-tight">IA Formula Builder</DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Descreve o cálculo que pretendes fazer. A IA usará os campos disponíveis neste formulário.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea 
            placeholder="Ex: Calcula o valor total somando o preço ao IVA de 23%..." 
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            className="min-h-[100px] rounded-2xl resize-none"
          />
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-dashed">
            <p className="text-[9px] font-black uppercase text-slate-400 mb-2">Campos Disponíveis</p>
            <div className="flex flex-wrap gap-1.5">
              {variables.map(v => (
                <span key={v.id} className="px-2 py-0.5 bg-white border rounded text-[9px] font-bold text-slate-600">
                  {v.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-[10px]">Cancelar</Button>
          <Button onClick={handleGenerate} disabled={loading} className="gap-2 font-black uppercase tracking-tighter rounded-xl">
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
            Gerar Fórmula
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AIFormulaDialog;