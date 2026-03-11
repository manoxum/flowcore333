"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, FileUp, Download, Trash2 } from 'lucide-react';

interface ProcessDocumentsProps {
  documents: any[];
}

const ProcessDocuments = ({ documents }: ProcessDocumentsProps) => {
  return (
    <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
      <CardHeader className="p-10 border-b flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><FileText size={24} /></div>
          <div>
            <CardTitle className="text-xl font-black uppercase tracking-tight">Repositório de Ficheiros</CardTitle>
            <CardDescription className="text-xs font-medium">Documentação técnica e anexos do processo.</CardDescription>
          </div>
        </div>
        <Button variant="outline" className="gap-2 font-black uppercase text-[10px] h-10 px-5 rounded-xl border-2">
          <FileUp size={16} /> Carregar Novo
        </Button>
      </CardHeader>
      <CardContent className="p-10">
        <div className="grid gap-4">
          {documents.length > 0 ? documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between p-5 bg-white border-2 border-slate-50 rounded-3xl hover:border-primary/20 hover:shadow-lg transition-all group">
              <div className="flex items-center gap-5">
                <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors shadow-inner">
                  <FileText size={24} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase tracking-tight text-slate-900">{doc.name}</p>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>{doc.size}</span>
                    <span>•</span>
                    <span>{doc.uploaded_by}</span>
                    <span>•</span>
                    <span>{new Date(doc.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100"><Download size={18} /></Button>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/5"><Trash2 size={18} /></Button>
              </div>
            </div>
          )) : (
            <div className="py-32 text-center border-4 border-dashed rounded-[40px] bg-slate-50/50 border-slate-100">
              <FileUp className="mx-auto text-slate-200 mb-4" size={48} />
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Nenhum documento anexado</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessDocuments;