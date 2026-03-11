"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Type } from 'lucide-react';
import { Field } from '@/models';

interface TextConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
}

const TextConfig = ({ field, updateField }: TextConfigProps) => {
  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
      <div className="flex items-center gap-2 text-slate-600 mb-2">
        <Type size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Configuração de Texto</span>
      </div>
      
      <div className="space-y-2">
        <Label className="text-[8px] font-black uppercase text-slate-400">Expressão Regular (Regexp)</Label>
        <Input 
          value={field.pattern || ''} 
          onChange={(e) => updateField(String(field.id), { pattern: e.target.value })}
          placeholder="Ex: ^[A-Z]{3}-\d{4}$"
          className="h-9 text-xs bg-white font-mono"
        />
      </div>

      <div className="flex items-center justify-between p-2 bg-white rounded-xl border">
        <div className="space-y-0.5">
          <Label className="text-[10px] font-black uppercase text-slate-700">Normalizar Texto</Label>
          <p className="text-[8px] text-muted-foreground">Remove espaços extras no início, fim e meio.</p>
        </div>
        <Switch 
          checked={field.normalize} 
          onCheckedChange={(val) => updateField(String(field.id), { normalize: val })} 
        />
      </div>
    </div>
  );
};

export default TextConfig;