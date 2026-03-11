"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, ShieldCheck, FileUp, Clock, Info, PenTool, 
  RotateCcw, RefreshCw, ArrowRight, Loader2, CheckCircle2 
} from 'lucide-react';
import FormRenderer from '@/components/flow/FormRenderer';

interface ProcessExecutionProps {
  process: any;
  fullCurrentNode: any;
  formData: any;
  setFormData: (data: any) => void;
  canExecute: boolean;
  updating: boolean;
  pin: string;
  setPin: (pin: string) => void;
  selectedState: string;
  setSelectedState: (state: string) => void;
  possibleStates: string[];
  nextSteps: any[];
  returnSteps: any[];
  handleAction: (nextNode: any, actionLabel: string, isRollback?: boolean) => void;
}

const ProcessExecution = ({
  process,
  fullCurrentNode,
  formData,
  setFormData,
  canExecute,
  updating,
  pin,
  setPin,
  selectedState,
  setSelectedState,
  possibleStates,
  nextSteps,
  returnSteps,
  handleAction
}: ProcessExecutionProps) => {
  if (process.status === 2) {
    return (
      <div className="py-16 text-center space-y-6 bg-emerald-50/50 rounded-[40px] border-2 border-dashed border-emerald-200">
        <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mx-auto shadow-xl rotate-3">
          <CheckCircle2 size={40} />
        </div>
        <div className="space-y-2">
          <h3 className="text-3xl font-black uppercase tracking-tighter text-emerald-900">Processo Finalizado</h3>
          <p className="text-emerald-700 font-medium">Este fluxo foi concluído e arquivado com sucesso.</p>
        </div>
        <Button variant="outline" className="rounded-xl border-emerald-200 text-emerald-700 font-bold uppercase text-[10px]">Ver Relatório Final</Button>
      </div>
    );
  }

  return (
    <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
      <CardHeader className="bg-slate-900 text-white p-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-white/10 rounded-2xl shadow-2xl backdrop-blur-md">
              {fullCurrentNode?.type === 'form' ? <FileText size={28} /> : 
               fullCurrentNode?.type === 'approval' ? <ShieldCheck size={28} /> : 
               fullCurrentNode?.type === 'doc' ? <FileUp size={28} /> : <Clock size={28} />}
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-black uppercase tracking-tight">{process.current_node.label}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-white/20 text-white/60 text-[8px] font-black uppercase tracking-widest">
                  {fullCurrentNode?.type || 'Etapa'}
                </Badge>
                <span className="text-white/40 text-[10px] font-bold uppercase tracking-tighter">Aguardando Interação</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-10 space-y-8">
        {fullCurrentNode?.instructions && (
          <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-3xl flex gap-4">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl h-fit"><Info size={20} /></div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest">Instruções da Etapa</p>
              <p className="text-sm text-blue-900/80 leading-relaxed font-medium">{fullCurrentNode.instructions}</p>
            </div>
          </div>
        )}

        <div className="bg-slate-50/30 p-8 rounded-[32px] border border-slate-100">
          {fullCurrentNode?.type === 'form' || fullCurrentNode?.type === 'start' ? (
            <FormRenderer 
              fields={fullCurrentNode.fields || []} 
              values={formData} 
              onChange={(fid, val) => setFormData((prev: any) => ({ ...prev, [fid]: val }))} 
              disabled={!canExecute} 
            />
          ) : null}
          
          {fullCurrentNode?.type === 'approval' && (
            <div className="space-y-8">
              <div className="p-8 bg-orange-50 border-2 border-orange-100 rounded-[32px] space-y-6 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 opacity-5 rotate-12"><PenTool size={120} /></div>
                <div className="flex items-center gap-4 text-orange-700 relative z-10">
                  <div className="p-3 bg-orange-100 rounded-2xl"><PenTool size={28} /></div>
                  <h3 className="text-xl font-black uppercase tracking-tight">Validação de Conformidade</h3>
                </div>
                <p className="text-sm text-orange-800/80 leading-relaxed font-medium relative z-10">
                  Confirme se todos os dados estão corretos antes de prosseguir. Esta ação é vinculativa e será registada no seu perfil.
                </p>
                {fullCurrentNode.require_pin && canExecute && (
                  <div className="space-y-3 pt-6 border-t border-orange-200 relative z-10">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-orange-700 ml-1">PIN de Segurança Obrigatório</Label>
                    <Input 
                      type="password" 
                      value={pin} 
                      onChange={(e) => setPin(e.target.value)} 
                      placeholder="••••" 
                      className="max-w-[180px] bg-white h-12 rounded-xl border-2 text-center text-xl tracking-[0.5em] font-black"
                      maxLength={4}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {fullCurrentNode?.stateUpdateMode === 'user' && canExecute && (
          <div className="p-6 bg-white border-2 border-slate-100 rounded-[28px] space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <RefreshCw size={16} />
              <Label className="text-[10px] font-black uppercase tracking-widest">Definir Novo Estado do Processo</Label>
            </div>
            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-sm font-bold">
                <SelectValue placeholder="Escolher estado de transição..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {possibleStates.map((s: string) => <SelectItem key={s} value={s} className="font-bold uppercase text-[10px]">{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}

        {canExecute && (
          <div className="space-y-6 pt-8 border-t border-slate-100">
            <div className="flex flex-wrap gap-4">
              {nextSteps.map((step: any) => (
                <Button 
                  key={step.id} 
                  onClick={() => handleAction(step.target, step.label)} 
                  className="gap-3 h-14 px-10 rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-primary/20 transition-all hover:scale-105 active:scale-95" 
                  disabled={updating}
                >
                  {updating ? <Loader2 className="animate-spin" size={20} /> : <>{step.label} <ArrowRight size={20} /></>}
                </Button>
              ))}
            </div>

            {returnSteps.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-dashed">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Ações de Rejeição / Devolução</p>
                <div className="flex flex-wrap gap-3">
                  {returnSteps.map((node: any) => (
                    <Button 
                      key={node.node_key} 
                      variant="outline"
                      onClick={() => handleAction(node, `Devolver para \${node.label}`, true)}
                      className="gap-2 h-12 px-6 rounded-xl font-bold uppercase text-[10px] border-2 border-destructive/20 text-destructive hover:bg-destructive hover:text-white transition-all"
                      disabled={updating}
                    >
                      <RotateCcw size={14} /> Devolver para {node.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProcessExecution;