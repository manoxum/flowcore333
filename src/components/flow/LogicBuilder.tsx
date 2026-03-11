"use client";

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Trash2, Layers, X, Sparkles, Loader2, Eye, 
  EyeOff, Calculator, Variable, ChevronDown, ChevronUp,
  Hash, Type, Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import FormulaEditor from './FormulaEditor';

interface LogicBuilderProps {
  rule: any;
  onChange: (newRule: any) => void;
  availableVariables: any[];
  level?: number;
}

const LogicBuilder = ({ rule, onChange, availableVariables, level = 0 }: LogicBuilderProps) => {
  const [viewMode, setViewMode] = useState<'builder' | 'natural'>('builder');
  const [expandedVars, setExpandedVars] = useState<Record<string, boolean>>({});
  
  const safeRule = useMemo(() => rule || { 
    type: 'group', 
    logic: 'AND', 
    children: [], 
    variables: [] 
  }, [rule]);

  const localVariables = safeRule.variables || [];

  const allAvailableVars = useMemo(() => {
    const temps = localVariables.map((v: any) => ({
      id: v.id,
      label: `(Local) \${v.label}`,
      isTemp: true,
      type: v.type
    }));
    return [...availableVariables, ...temps];
  }, [availableVariables, localVariables]);

  const toggleVar = (id: string) => {
    setExpandedVars(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const addCondition = () => {
    const newChild = { id: `cond-\${Date.now()}`, type: 'condition', fieldId: '', operator: 'eq', value: '' };
    onChange({ ...safeRule, children: [...(safeRule.children || []), newChild] });
  };

  const addGroup = () => {
    const newGroup = { id: `group-\${Date.now()}`, type: 'group', logic: 'AND', children: [] };
    onChange({ ...safeRule, children: [...(safeRule.children || []), newGroup] });
  };

  const addTempVariable = () => {
    const id = `var-\${Date.now()}`;
    const newVar = { id, label: 'Nova Variável', formula: '', type: 'numeric' };
    onChange({ ...safeRule, variables: [...localVariables, newVar] });
    setExpandedVars(prev => ({ ...prev, [id]: true }));
  };

  const updateTempVariable = (id: string, updates: any) => {
    onChange({ 
      ...safeRule, 
      variables: localVariables.map((v: any) => v.id === id ? { ...v, ...updates } : v) 
    });
  };

  const removeTempVariable = (id: string) => {
    onChange({ 
      ...safeRule, 
      variables: localVariables.filter((v: any) => v.id !== id) 
    });
  };

  const removeChild = (id: string) => onChange({ ...safeRule, children: safeRule.children.filter((c: any) => c.id !== id) });
  const updateChild = (id: string, updates: any) => {
    onChange({ ...safeRule, children: safeRule.children.map((c: any) => c.id === id ? { ...c, ...updates } : c) });
  };

  if (viewMode === 'natural' && level === 0) {
    return (
      <div className="p-4 bg-slate-900 text-emerald-400 rounded-2xl font-mono text-[10px] relative group">
        <button onClick={() => setViewMode('builder')} className="absolute top-2 right-2 text-white/30 hover:text-white flex items-center gap-1 uppercase font-black"><EyeOff size={10} /> Editar</button>
        <p className="leading-relaxed"><span className="text-slate-500 mr-2">// Lógica em Linguagem Natural</span><br />SE {safeRule.logic} ENTÃO ATIVAR</p>
      </div>
    );
  }

  const isOR = safeRule.logic === 'OR';

  return (
    <div className={cn("relative space-y-4 transition-all", level > 0 ? "ml-2 pl-3 border-l border-slate-200" : "p-0")}>
      {/* Seção de Variáveis Temporárias */}
      {level === 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-600">
              <Variable size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Variáveis Locais</span>
            </div>
            <Button variant="ghost" size="sm" onClick={addTempVariable} className="h-6 text-[9px] font-bold uppercase text-primary">+ Adicionar</Button>
          </div>
          
          <div className="space-y-2">
            {localVariables.map((v: any) => {
              const isExpanded = expandedVars[v.id];
              return (
                <div key={v.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                  {/* Header da Variável */}
                  <div 
                    className={cn(
                      "p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors",
                      isExpanded && "border-b bg-slate-50/50"
                    )}
                    onClick={() => toggleVar(v.id)}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
                        {v.type === 'numeric' ? <Hash size={14} /> : v.type === 'temporal' ? <Calendar size={14} /> : <Type size={14} />}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-black uppercase tracking-tight truncate">{v.label}</span>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{v.type || 'numeric'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={(e) => { e.stopPropagation(); removeTempVariable(v.id); }}
                        className="h-7 w-7 text-destructive hover:bg-destructive/5"
                      >
                        <Trash2 size={14} />
                      </Button>
                      <div className="text-slate-400 ml-1">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>
                  </div>

                  {/* Editor da Variável (Expandido) */}
                  {isExpanded && (
                    <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">Nome da Variável</Label>
                          <Input 
                            value={v.label} 
                            onChange={(e) => updateTempVariable(v.id, { label: e.target.value })}
                            placeholder="Ex: Total com IVA"
                            className="h-9 text-xs font-bold rounded-xl border-slate-200"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">Tipo de Retorno</Label>
                          <Select 
                            value={v.type || 'numeric'} 
                            onValueChange={(val) => updateTempVariable(v.id, { type: val })}
                          >
                            <SelectTrigger className="h-9 text-xs rounded-xl border-slate-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="numeric">Numérico</SelectItem>
                              <SelectItem value="string">Texto</SelectItem>
                              <SelectItem value="temporal">Temporal (Data/Hora)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-[9px] font-black uppercase text-slate-400 ml-1">Fórmula de Cálculo</Label>
                        <FormulaEditor 
                          value={v.formula} 
                          onChange={(formula) => updateTempVariable(v.id, { formula })}
                          availableFields={availableVariables}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Seção de Condições */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5">
            <div className={cn("px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter flex items-center gap-1 shadow-sm", isOR ? "bg-amber-500 text-white" : "bg-indigo-600 text-white")}>{isOR ? 'OU' : 'E'}</div>
            <Select value={safeRule.logic} onValueChange={(val) => onChange({ ...safeRule, logic: val })}>
              <SelectTrigger className="h-5 w-16 text-[8px] font-bold uppercase bg-transparent border-none shadow-none p-0 hover:bg-slate-100"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="AND" className="text-[10px]">Lógica E</SelectItem><SelectItem value="OR" className="text-[10px]">Lógica OU</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="flex gap-0.5">
            {level === 0 && (
              <Button variant="ghost" size="sm" onClick={() => setViewMode('natural')} className="h-5 px-1.5 text-[8px] font-bold uppercase gap-1 text-slate-400"><Eye size={10} /> Ver</Button>
            )}
            <Button variant="ghost" size="sm" onClick={addCondition} className="h-5 px-1.5 text-[8px] font-bold uppercase gap-1 text-primary hover:bg-primary/5"><Plus size={10} /> Condição</Button>
            <Button variant="ghost" size="sm" onClick={addGroup} className="h-5 px-1.5 text-[8px] font-bold uppercase gap-1 text-primary hover:bg-primary/5"><Layers size={10} /> Grupo</Button>
          </div>
        </div>

        <div className="space-y-2">
          {(safeRule.children || []).map((child: any) => (
            <div key={child.id} className="relative group/item">
              {level > 0 && <div className="absolute -left-3 top-3 w-3 h-px bg-slate-200" />}
              {child.type === 'group' ? (
                <div className="relative">
                  <LogicBuilder rule={child} onChange={(updates) => updateChild(child.id, updates)} availableVariables={allAvailableVars} level={level + 1} />
                  <Button variant="ghost" size="icon" onClick={() => removeChild(child.id)} className="absolute -top-1 -right-1 h-4 w-4 text-destructive opacity-0 group-hover/item:opacity-100 transition-opacity bg-white shadow-sm rounded-full border"><X size={8} /></Button>
                </div>
              ) : (
                <div className={cn("flex flex-col gap-1.5 p-2 bg-white border rounded-lg shadow-sm relative transition-colors", isOR ? "border-amber-100 hover:border-amber-200" : "border-slate-100 hover:border-indigo-100")}>
                  <Button variant="ghost" size="icon" onClick={() => removeChild(child.id)} className="absolute -top-1 -right-1 h-4 w-4 text-destructive opacity-0 group-hover/item:opacity-100 transition-opacity bg-white shadow-sm rounded-full border"><X size={8} /></Button>
                  <Select value={child.fieldId} onValueChange={(val) => updateChild(child.id, { fieldId: val, value: '' })}>
                    <SelectTrigger className="h-7 text-[10px] font-medium bg-slate-50/50 border-none shadow-none"><SelectValue placeholder="Variável..." /></SelectTrigger>
                    <SelectContent>
                      {allAvailableVars.map(v => (
                        <SelectItem key={v.id} value={v.id} className="text-[10px]">
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="grid grid-cols-5 gap-1">
                    <div className="col-span-2">
                      <Select value={child.operator} onValueChange={(val) => updateChild(child.id, { operator: val })}>
                        <SelectTrigger className="h-7 text-[9px] px-1.5 border-none bg-slate-50/50"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="eq" className="text-[10px]">Igual</SelectItem><SelectItem value="neq" className="text-[10px]">Dif.</SelectItem><SelectItem value="gt" className="text-[10px]">{'>'}</SelectItem><SelectItem value="lt" className="text-[10px] font-mono">{'<'}</SelectItem><SelectItem value="cont" className="text-[10px]">Contém</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-3"><Input value={child.value} onChange={(e) => updateChild(child.id, { value: e.target.value })} className="h-7 text-[10px] px-2 border-none bg-slate-50/50 focus-visible:ring-1" placeholder="Valor..." /></div>
                  </div>
                </div>
              )}
            </div>
          ))}
          {(!safeRule.children || safeRule.children.length === 0) && <div className="py-2 text-center border border-dashed rounded-lg bg-slate-50/30"><p className="text-[8px] font-bold text-slate-300 uppercase">Nenhuma condição definida</p></div>}
        </div>
      </div>
    </div>
  );
};

export default LogicBuilder;