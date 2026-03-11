"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Checkbox } from '@/components/ui/checkbox';
import { Wand2 } from 'lucide-react';

interface UUIDConfigProps {
  field: any;
  updateField: (id: string, updates: any) => void;
}

const UUIDConfig = ({ field, updateField }: UUIDConfigProps) => {
  return (
    <div className="space-y-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
      <div className="flex items-center gap-2 text-indigo-700 mb-2">
        <Wand2 size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Identificador Único</span>
      </div>
      <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-indigo-100">
        <div className="space-y-0.5">
          <Label htmlFor={`auto-uuid-${field.id}`} className="text-[10px] font-black uppercase tracking-widest text-slate-700 cursor-pointer">Auto-Gerar</Label>
          <p className="text-[8px] text-muted-foreground">Gera um valor único automaticamente ao carregar.</p>
        </div>
        <Checkbox 
          id={`auto-uuid-${field.id}`} 
          checked={field.uuidAutoGenerate} 
          onCheckedChange={(val) => updateField(field.id, { uuidAutoGenerate: val })} 
        />
      </div>
    </div>
  );
};

export default UUIDConfig;