"use client";

import React from 'react';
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
import { Badge } from '@/components/ui/badge';
import { 
  Save, AlertTriangle, CheckCircle2, 
  PlusCircle, MinusCircle, RefreshCw, Database 
} from 'lucide-react';

interface FlowSubmissionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  summary: {
    added: string[];
    removed: string[];
    modified: string[];
    dependencies: string[];
  };
  loading: boolean;
}

const FlowSubmissionDialog = ({ isOpen, onClose, onConfirm, summary, loading }: FlowSubmissionDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl rounded-[32px] border-none shadow-2xl overflow-hidden p-0">
        <DialogHeader className="p-8 bg-slate-900 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary rounded-xl">
              <Database size={24} />
            </div>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Confirmar Alterações</DialogTitle>
          </div>
          <DialogDescription className="text-slate-400">
            Revise as modificações que serão persistidas na base de dados.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] p-8 bg-white">
          <div className="space-y-8">
            {/* Dependências Sistémicas */}
            {summary.dependencies.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-600 flex items-center gap-2">
                  <AlertTriangle size={14} /> Novas Entidades de Sistema
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {summary.dependencies.map((d, i) => (
                    <div key={i} className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs font-bold text-amber-900">
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Alterações de Topologia */}
            <div className="grid gap-6">
              {summary.added.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                    <PlusCircle size={14} /> Etapas Adicionadas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.added.map((s, i) => <Badge key={i} className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none">{s}</Badge>)}
                  </div>
                </div>
              )}

              {summary.modified.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
                    <RefreshCw size={14} /> Etapas Modificadas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.modified.map((s, i) => <Badge key={i} className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">{s}</Badge>)}
                  </div>
                </div>
              )}

              {summary.removed.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive flex items-center gap-2">
                    <MinusCircle size={14} /> Etapas Removidas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.removed.map((s, i) => <Badge key={i} variant="destructive" className="opacity-70">{s}</Badge>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <div className="p-6 bg-slate-50 border-t flex justify-between items-center">
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-xs">Cancelar</Button>
          <Button onClick={onConfirm} disabled={loading} className="gap-2 h-12 px-8 font-black uppercase tracking-tighter rounded-2xl shadow-xl shadow-primary/20">
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <><CheckCircle2 size={18} /> Confirmar e Guardar</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FlowSubmissionDialog;