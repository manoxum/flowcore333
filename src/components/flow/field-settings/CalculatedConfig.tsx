"use client";

import React, { useState } from 'react';
import { Calculator, Sparkles, Target } from 'lucide-react';
import FormulaEditor from '../FormulaEditor';
import { Field } from '@/models';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AIFormulaDialog from '../AIFormulaDialog';

interface CalculatedConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
  formulaVariables: Array<{ id: string; label: string }>;
}

const CalculatedConfig = ({ field, updateField, formulaVariables }: CalculatedConfigProps) => {
  const [isAIDialogOpen, setIsAIDialogOpen] = useState(false);

  return (
    <div className="space-y-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-blue-700">
          <Calculator size={16} />
          <span className="text-[10px] font-black uppercase tracking-widest">Configuração de Cálculo</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setIsAIDialogOpen(true)}
          className="h-7 px-2 text-[9px] font-black uppercase gap-1.5 text-primary hover:bg-primary/5"
        >
          <Sparkles size={12} /> Gerar com IA
        </Button>
      </div>

      <div className="space-y-2">
        <Label className="text-[8px] font-black uppercase text-slate-400 flex items-center gap-1">
          <Target size={10} /> Tipo de Resultado Esperado
        </Label>
        <Select 
          value={field.formulaReturnType || 'decimal'} 
          onValueChange={(val: any) => updateField(String(field.id), { formulaReturnType: val })}
        >
          <SelectTrigger className="h-9 text-xs bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="integer">Número Inteiro</SelectItem>
            <SelectItem value="decimal">Número Real / Decimal</SelectItem>
            <SelectItem value="currency">Monetário / Moeda</SelectItem>
            <SelectItem value="date">Data</SelectItem>
            <SelectItem value="timestamp">Data e Hora (Timestamp)</SelectItem>
            <SelectItem value="interval">Intervalo / Duração</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-2">
        <Label className="text-[8px] font-black uppercase text-slate-400">Fórmula Matemática</Label>
        <FormulaEditor 
          value={field.formula || ''} 
          onChange={(val) => updateField(String(field.id), { formula: val })}
          availableFields={formulaVariables}
        />
      </div>

      <AIFormulaDialog 
        isOpen={isAIDialogOpen}
        onClose={() => setIsAIDialogOpen(false)}
        onGenerated={(formula) => updateField(String(field.id), { formula })}
        variables={formulaVariables}
      />
    </div>
  );
};

export default CalculatedConfig;