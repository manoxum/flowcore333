"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { FileUp } from 'lucide-react';
import { Field } from '@/models';

interface FileConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
}

const FileConfig = ({ field, updateField }: FileConfigProps) => {
  return (
    <div className="space-y-4 p-4 bg-purple-50/50 rounded-2xl border border-purple-100">
      <div className="flex items-center gap-2 text-purple-700 mb-2">
        <FileUp size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Configuração de Ficheiro</span>
      </div>
      
      <div className="space-y-2">
        <Label className="text-[8px] font-black uppercase text-slate-400">Extensões Permitidas (Separadas por vírgula)</Label>
        <Input 
          value={field.allowedExtensions?.join(', ') || ''} 
          onChange={(e) => updateField(String(field.id), { allowedExtensions: e.target.value.split(',').map(s => s.trim()) })}
          placeholder="Ex: .pdf, .jpg, .docx"
          className="h-9 text-xs bg-white"
        />
      </div>

      <div className="flex items-center justify-between p-2 bg-white rounded-xl border">
        <div className="space-y-0.5">
          <Label className="text-[10px] font-black uppercase text-slate-700">Múltiplos Ficheiros</Label>
          <p className="text-[8px] text-muted-foreground">Permite carregar mais do que um anexo.</p>
        </div>
        <Switch 
          checked={field.isMultipleUpload} 
          onCheckedChange={(val) => updateField(String(field.id), { isMultipleUpload: val })} 
        />
      </div>
    </div>
  );
};

export default FileConfig;