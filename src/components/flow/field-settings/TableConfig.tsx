"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Hash, X } from 'lucide-react';
import { Field, SummaryConfig } from '@/models';

interface TableConfigProps {
  field: Field;
  updateField: (id: string, updates: Partial<Field>) => void;
  childFields: Field[];
}

const TableConfig = ({ field, updateField, childFields }: TableConfigProps) => {
  const handleAddSummary = () => {
    const configs = field.summaryConfigs || [];
    updateField(String(field.id), { 
      summaryConfigs: [...configs, { fieldId: '', operation: 'sum' }] 
    });
  };

  return (
    <div className="space-y-3 p-3 bg-primary/5 rounded-xl border border-primary/10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary">
          <Hash size={14} />
          <span className="text-[10px] font-black uppercase tracking-widest">Linha de Resumo</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleAddSummary} className="h-6 text-[9px] font-bold text-primary">+ Adicionar</Button>
      </div>
      <div className="space-y-2">
        {(field.summaryConfigs || []).map((cfg: SummaryConfig, idx: number) => (
          <div key={idx} className="grid grid-cols-12 gap-1 items-center">
            <div className="col-span-6">
              <Select value={cfg.fieldId} onValueChange={(val) => {
                const cfgs = [...(field.summaryConfigs || [])];
                cfgs[idx] = { ...cfgs[idx], fieldId: val };
                updateField(String(field.id), { summaryConfigs: cfgs });
              }}>
                <SelectTrigger className="h-7 text-[9px] bg-white"><SelectValue placeholder="Campo..." /></SelectTrigger>
                <SelectContent>
                  {childFields.map(cf => <SelectItem key={String(cf.id)} value={String(cf.id)}>{cf.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-4">
              <Select value={cfg.operation} onValueChange={(val: any) => {
                const cfgs = [...(field.summaryConfigs || [])];
                cfgs[idx] = { ...cfgs[idx], operation: val };
                updateField(String(field.id), { summaryConfigs: cfgs });
              }}>
                <SelectTrigger className="h-7 text-[9px] bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Soma</SelectItem>
                  <SelectItem value="avg">Média</SelectItem>
                  <SelectItem value="count">Contar</SelectItem>
                  <SelectItem value="count-distinct">Contar Únicos</SelectItem>
                  <SelectItem value="min">Mínimo</SelectItem>
                  <SelectItem value="max">Máximo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 flex justify-end">
              <Button variant="ghost" size="icon" onClick={() => {
                const cfgs = (field.summaryConfigs || []).filter((_: any, i: number) => i !== idx);
                updateField(String(field.id), { summaryConfigs: cfgs });
              }} className="h-7 w-7 text-destructive"><X size={12} /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableConfig;