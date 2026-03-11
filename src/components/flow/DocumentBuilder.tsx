"use client";

import React, { useState, useMemo } from 'react';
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
import { Label } from '@/components/ui/label';
import { FileText, Sparkles, Info, Table as TableIcon, Eye, Code } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface DocumentBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  template: string;
  onSave: (template: string) => void;
  variables: any[];
}

const DocumentBuilder = ({ isOpen, onClose, template, onSave, variables }: DocumentBuilderProps) => {
  const [content, setContent] = useState(template);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  const insertVariable = (id: string) => {
    setContent(prev => prev + `{{${id}}}`);
  };

  const insertSummary = (tableId: string, fieldId: string, op: string) => {
    setContent(prev => prev + `{{${op}(${tableId}[${fieldId}])}}`);
  };

  const previewContent = useMemo(() => {
    let res = content;
    variables.forEach(v => {
      const mockVal = v.type === 'currency' ? '1.250,00 €' : 
                      v.type === 'date' ? new Date().toLocaleDateString() : 
                      v.type === 'table' ? '[Tabela de Dados]' : 'Valor Exemplo';
      
      // Usando regex global para substituir todas as ocorrências sem depender de replaceAll
      const escapedId = v.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`{{${escapedId}}}`, 'g');
      res = res.replace(regex, `<span class="bg-primary/10 text-primary px-1 rounded font-bold">${mockVal}</span>`);
    });
    // Simular sumários
    res = res.replace(/\{\{sum\(.*?\)\}\}/g, '<span class="bg-emerald-100 text-emerald-700 px-1 rounded font-bold">4.500,00</span>');
    return res;
  }, [content, variables]);

  const tableVariables = variables.filter(v => v.type === 'table');
  const standardVariables = variables.filter(v => v.type !== 'table' && !v.parentId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0 overflow-hidden rounded-[32px] border-none shadow-2xl">
        <DialogHeader className="p-8 bg-slate-900 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-xl"><FileText size={24} /></div>
              <div>
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">Document Builder</DialogTitle>
                <DialogDescription className="text-slate-400">Configure o template visual do documento gerado.</DialogDescription>
              </div>
            </div>
            <div className="flex bg-white/10 p-1 rounded-xl">
              <Button variant="ghost" size="sm" onClick={() => setViewMode('edit')} className={cn("h-8 gap-2 text-[10px] font-bold uppercase rounded-lg", viewMode === 'edit' && "bg-white text-slate-900 hover:bg-white")}>
                <Code size={14} /> Editor
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setViewMode('preview')} className={cn("h-8 gap-2 text-[10px] font-bold uppercase rounded-lg", viewMode === 'preview' && "bg-white text-slate-900 hover:bg-white")}>
                <Eye size={14} /> Pré-visualizar
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 p-8 bg-white flex flex-col gap-4 overflow-hidden">
            {viewMode === 'edit' ? (
              <>
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Editor de Conteúdo (HTML/Markdown)</Label>
                  <Button variant="ghost" size="sm" className="h-7 gap-2 text-[9px] font-bold uppercase text-primary">
                    <Sparkles size={12} /> Melhorar com IA
                  </Button>
                </div>
                <Textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 font-mono text-sm p-6 rounded-3xl border-2 resize-none focus-visible:ring-primary/20 bg-slate-50/30"
                  placeholder="Escreva o conteúdo do documento aqui. Use {{variavel}} para dados dinâmicos..."
                />
              </>
            ) : (
              <ScrollArea className="flex-1 border-2 rounded-3xl p-12 bg-slate-50 shadow-inner">
                <div className="max-w-[210mm] mx-auto bg-white shadow-2xl p-[20mm] min-h-[297mm] prose prose-slate" dangerouslySetInnerHTML={{ __html: previewContent.replace(/\n/g, '<br/>') }} />
              </ScrollArea>
            )}
          </div>

          <div className="w-80 bg-slate-50 border-l p-6 flex flex-col gap-6">
            <Tabs defaultValue="vars" className="w-full">
              <TabsList className="w-full grid grid-cols-2 h-9 bg-slate-200/50 p-1 rounded-xl">
                <TabsTrigger value="vars" className="text-[9px] font-bold uppercase">Variáveis</TabsTrigger>
                <TabsTrigger value="tables" className="text-[9px] font-bold uppercase">Tabelas</TabsTrigger>
              </TabsList>

              <TabsContent value="vars" className="mt-4">
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2 pr-4">
                    {standardVariables.map(v => (
                      <button key={v.id} onClick={() => insertVariable(v.id)} className="w-full text-left p-3 bg-white border rounded-xl hover:border-primary hover:shadow-md transition-all group">
                        <p className="text-[10px] font-black text-primary mb-1">{"{{"}{v.id}{"}}"}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase truncate">{v.label}</p>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="tables" className="mt-4">
                <ScrollArea className="h-[500px]">
                  <div className="space-y-4 pr-4">
                    {tableVariables.map(table => {
                      const children = variables.filter(v => v.parentId === table.id);
                      return (
                        <div key={table.id} className="space-y-2">
                          <div className="flex items-center gap-2 text-primary"><TableIcon size={12} /><span className="text-[10px] font-black uppercase">{table.label}</span></div>
                          <div className="grid gap-1.5">
                            {children.map(child => (
                              <div key={child.id} className="p-2 bg-white border rounded-lg space-y-2">
                                <p className="text-[9px] font-bold text-slate-500 uppercase">{child.label}</p>
                                <div className="flex flex-wrap gap-1">
                                  {['sum', 'avg', 'count', 'min', 'max'].map(op => (
                                    <button key={op} onClick={() => insertSummary(table.id, child.id, op)} className="px-1.5 py-0.5 bg-slate-100 hover:bg-primary hover:text-white text-[8px] font-black uppercase rounded transition-colors">{op}</button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-between items-center">
          <Button variant="ghost" onClick={onClose} className="font-bold uppercase text-xs">Cancelar</Button>
          <Button onClick={() => { onSave(content); onClose(); }} className="gap-2 h-12 px-8 font-black uppercase tracking-tighter rounded-2xl shadow-xl shadow-primary/20">Guardar Template</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentBuilder;