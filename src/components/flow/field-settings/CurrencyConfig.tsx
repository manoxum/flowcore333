"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Coins } from 'lucide-react';
import { CURRENCIES } from './constants';

interface CurrencyConfigProps {
  field: any;
  updateField: (id: string, updates: any) => void;
}

const CurrencyConfig = ({ field, updateField }: CurrencyConfigProps) => {
  return (
    <div className="space-y-3 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
      <div className="flex items-center gap-2 text-emerald-700 mb-2">
        <Coins size={16} />
        <span className="text-[10px] font-black uppercase tracking-widest">Configuração de Moeda</span>
      </div>
      <div className="grid grid-cols-1 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[8px] font-black uppercase text-slate-400">Divisa / Moeda</Label>
          <Select 
            value={field.currencyCode || 'EUR'} 
            onValueChange={(val) => updateField(field.id, { currencyCode: val })}
          >
            <SelectTrigger className="h-9 text-xs bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map(c => (
                <SelectItem key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) - {c.name}
                </SelectItem>
              ))}
              <SelectSeparator />
              <SelectItem value="CUSTOM">Outra (Personalizada)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {field.currencyCode === 'CUSTOM' && (
          <div className="space-y-1.5">
            <Label className="text-[8px] font-black uppercase text-slate-400">Símbolo Personalizado</Label>
            <Input 
              value={field.customSymbol || ''} 
              onChange={(e) => updateField(field.id, { customSymbol: e.target.value })}
              placeholder="Ex: ¥, BTC, etc."
              className="h-9 text-xs bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrencyConfig;