"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, Eye } from 'lucide-react';
import { Field } from '@/models';

interface LogicConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
  dataFields: Field[];
}

const LogicConfig = ({ field, updateField, dataFields }: LogicConfigProps) => {
  const visibilityField = dataFields.find(f => String(f.id) === String(field.visibilityCondition?.fieldId));
  const isVisibilitySelect = visibilityField?.type === 'select' || visibilityField?.type === 'radio';

  return (
    <div className="space-y-5 pt-4">
      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
        <div className="flex items-center gap-2">
          <Zap size={12} className="text-amber-500" />
          <Label htmlFor={`req-${field.id}`} className="text-[10px] font-black uppercase tracking-widest text-slate-700 cursor-pointer">Obrigatório</Label>
        </div>
        <Checkbox checked={field.required} onCheckedChange={(val) => updateField(String(field.id), { required: !!val })} id={`req-${field.id}`} />
      </div>
      
      <div className="space-y-4">
        <p className="text-[9px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
          <Eye size={12} /> Visibilidade Condicional
        </p>
        <div className="space-y-3">
          <Select 
            value={field.visibilityCondition?.fieldId || 'none'} 
            onValueChange={(val) => updateField(String(field.id), { visibilityCondition: { fieldId: val, value: '' } })}
          >
            <SelectTrigger className="h-9 text-[10px] rounded-xl">
              <SelectValue placeholder="Sempre Visível" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sempre Visível</SelectItem>
              {dataFields.filter((f) => String(f.id) !== String(field.id)).map((f) => <SelectItem key={String(f.id)} value={String(f.id)}>{f.label}</SelectItem>)}
            </SelectContent>
          </Select>

          {field.visibilityCondition?.fieldId && field.visibilityCondition.fieldId !== 'none' && (
            <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
              <Label className="text-[8px] font-black uppercase text-slate-400">Se o valor for igual a:</Label>
              {isVisibilitySelect ? (
                <Select 
                  value={field.visibilityCondition.value || ''} 
                  onValueChange={(val) => updateField(String(field.id), { visibilityCondition: { ...field.visibilityCondition!, value: val } })}
                >
                  <SelectTrigger className="h-8 text-[10px] rounded-lg bg-white">
                    <SelectValue placeholder="Escolher opção..." />
                  </SelectTrigger>
                  <SelectContent>
                    {visibilityField?.options?.map((opt: string) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input 
                  className="h-8 text-[10px] rounded-lg bg-white" 
                  placeholder="Valor..." 
                  value={field.visibilityCondition.value || ''}
                  onChange={(e) => updateField(String(field.id), { visibilityCondition: { ...field.visibilityCondition!, value: e.target.value } })}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogicConfig;