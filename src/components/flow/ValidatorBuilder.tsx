"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Calculator, ShieldCheck, ArrowRight } from 'lucide-react';
import FormulaEditor from './FormulaEditor';

interface ValidatorBuilderProps {
  value: any;
  onChange: (val: any) => void;
  availableVariables: any[];
  type: 'numeric' | 'string' | 'temporal';
}

const ValidatorBuilder = ({ value, onChange, availableVariables, type }: ValidatorBuilderProps) => {
  const safeValue = value || { mode: 'fixed', operator: 'gt', fixedValue: '', formula: '' };

  return (
    <div className="space-y-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-[8px] font-black uppercase text-slate-400">Operador</Label>
          <Select value={safeValue.operator} onValueChange={(v) => onChange({ ...safeValue, operator: v })}>
            <SelectTrigger className="h-8 text-[10px] bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="eq">Igual a</SelectItem>
              <SelectItem value="neq">Diferente de</SelectItem>
              <SelectItem value="gt">Maior que</SelectItem>
              <SelectItem value="lt">Menor que</SelectItem>
              <SelectItem value="gte">Maior ou igual</SelectItem>
              <SelectItem value="lte">Menor ou igual</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-[8px] font-black uppercase text-slate-400">Comparar com</Label>
          <Select value={safeValue.mode} onValueChange={(v) => onChange({ ...safeValue, mode: v })}>
            <SelectTrigger className="h-8 text-[10px] bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fixed">Valor Fixo</SelectItem>
              <SelectItem value="calculated">Valor Calculado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {safeValue.mode === 'fixed' ? (
        <div className="space-y-1">
          <Label className="text-[8px] font-black uppercase text-slate-400">Valor de Referência</Label>
          <Input 
            type={type === 'numeric' ? 'number' : 'text'}
            value={safeValue.fixedValue} 
            onChange={(e) => onChange({ ...safeValue, fixedValue: e.target.value })}
            className="h-8 text-xs bg-white"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label className="text-[8px] font-black uppercase text-slate-400">Fórmula de Validação</Label>
          <FormulaEditor 
            value={safeValue.formula} 
            onChange={(v) => onChange({ ...safeValue, formula: v })}
            availableFields={availableVariables}
          />
        </div>
      )}
    </div>
  );
};

export default ValidatorBuilder;