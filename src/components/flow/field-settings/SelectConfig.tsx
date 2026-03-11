"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Layers, X } from 'lucide-react';

interface SelectConfigProps {
  field: any;
  updateField: (id: string, updates: any) => void;
}

const SelectConfig = ({ field, updateField }: SelectConfigProps) => {
  const handleAddOption = () => {
    const options = field.options || [];
    updateField(field.id, { options: [...options, `Opção ${options.length + 1}`] });
  };

  return (
    <div className="space-y-4">
      {field.type === 'select' && (
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2">
            <Layers size={12} className="text-blue-500" />
            <Label htmlFor={`multi-${field.id}`} className="text-[10px] font-black uppercase tracking-widest text-slate-700 cursor-pointer">Seleção Múltipla</Label>
          </div>
          <Checkbox 
            id={`multi-${field.id}`} 
            checked={field.isMultiple} 
            onCheckedChange={(val) => updateField(field.id, { isMultiple: val })} 
          />
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Opções</Label>
          <Button variant="ghost" size="sm" onClick={handleAddOption} className="h-6 text-[9px] font-bold text-primary">+ Adicionar</Button>
        </div>
        <div className="space-y-2">
          {(field.options || []).map((opt: string, idx: number) => (
            <div key={idx} className="flex gap-2 items-center">
              <Input 
                value={opt} 
                onChange={(e) => {
                  const opts = [...field.options];
                  opts[idx] = e.target.value;
                  updateField(field.id, { options: opts });
                }} 
                className="h-8 text-xs rounded-lg" 
              />
              <Button variant="ghost" size="icon" onClick={() => {
                const opts = field.options.filter((_: any, i: number) => i !== idx);
                updateField(field.id, { options: opts });
              }} className="h-8 w-8 text-destructive"><X size={14} /></Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectConfig;