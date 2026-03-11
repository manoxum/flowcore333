"use client";

import React from 'react';
import { Calculator } from 'lucide-react';
import FormulaEditor from './FormulaEditor';
import { Field } from '@/models';

interface CalculatedConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
  formulaVariables: Array<{ id: string; label: string }>;
}

const CalculatedConfig = ({ field, updateField, formulaVariables }: CalculatedConfigProps) => {
  return (
    <div className="space-y-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
      <div className="flex items-center gap-2 text-blue-700 mb-2">
        <Calculator size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Editor de Fórmula</span>
      </div>
      <FormulaEditor 
        value={field.formula || ''} 
        onChange={(val) => updateField(String(field.id), { formula: val })}
        availableFields={formulaVariables}
      />
    </div>
  );
};

export default CalculatedConfig;