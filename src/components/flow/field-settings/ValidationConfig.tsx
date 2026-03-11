"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { ShieldCheck, Info } from 'lucide-react';
import { Field } from '@/models';
import ValidatorBuilder from '../ValidatorBuilder';

interface ValidationConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
  availableVariables: any[];
}

const ValidationConfig = ({ field, updateField, availableVariables }: ValidationConfigProps) => {
  const type = (field.type === 'number' || field.type === 'integer' || field.type === 'decimal' || field.type === 'currency' || field.type === 'calculated') ? 'numeric' : 
               (field.type === 'date' || field.type === 'time' || field.type === 'datetime') ? 'temporal' : 'string';

  const validations = field.validations || {};

  return (
    <div className="space-y-6 pt-4">
      <div className="flex items-center gap-2 text-slate-600">
        <ShieldCheck size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Regras de Validação</span>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-[9px] font-black uppercase text-slate-400">Validação de Valor (Min/Max)</Label>
          <ValidatorBuilder 
            type={type}
            value={validations.valueRule}
            onChange={(rule) => updateField(String(field.id), { validations: { ...validations, valueRule: rule } })}
            availableVariables={availableVariables}
          />
        </div>

        {type === 'string' && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[8px] font-black uppercase text-slate-400">Tam. Mínimo</Label>
              <ValidatorBuilder 
                type="numeric"
                value={validations.minLengthRule}
                onChange={(rule) => updateField(String(field.id), { validations: { ...validations, minLengthRule: rule } })}
                availableVariables={availableVariables}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[8px] font-black uppercase text-slate-400">Tam. Máximo</Label>
              <ValidatorBuilder 
                type="numeric"
                value={validations.maxLengthRule}
                onChange={(rule) => updateField(String(field.id), { validations: { ...validations, maxLengthRule: rule } })}
                availableVariables={availableVariables}
              />
            </div>
          </div>
        )}

        {field.type === 'table' && (
          <div className="space-y-2">
            <Label className="text-[9px] font-black uppercase text-slate-400">Validação de Itens (Linhas)</Label>
            <ValidatorBuilder 
              type="numeric"
              value={validations.rowCountRule}
              onChange={(rule) => updateField(String(field.id), { validations: { ...validations, rowCountRule: rule } })}
              availableVariables={availableVariables}
            />
          </div>
        )}
      </div>

      <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 flex gap-2">
        <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
        <p className="text-[9px] text-blue-700 leading-relaxed">
          O **Validator Builder** permite comparar o valor do campo com valores fixos ou resultados de fórmulas dinâmicas.
        </p>
      </div>
    </div>
  );
};

export default ValidationConfig;