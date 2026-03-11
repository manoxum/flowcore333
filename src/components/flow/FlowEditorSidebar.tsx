"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileText, FilePlus, PenTool, GitMerge, 
  GitBranch, Layers, Play, Cpu, CheckCircle2 
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface FlowEditorSidebarProps {
  onAddNode: (type: string, label: string, data?: any) => void;
}

const SidebarButton = ({ icon: Icon, title, onClick, colorClass }: any) => (
  <TooltipProvider delayDuration={0}>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClick} 
          className={colorClass}
        >
          <Icon size={20}/>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" className="font-bold uppercase text-[10px] tracking-widest">
        {title}
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

const FlowEditorSidebar = ({ onAddNode }: FlowEditorSidebarProps) => {
  return (
    <div className="w-16 flex flex-col gap-3 bg-white border rounded-2xl p-2 shadow-sm">
      <SidebarButton 
        icon={FileText} 
        title="Formulário" 
        onClick={() => onAddNode('form', 'Formulário')} 
        colorClass="text-blue-600"
      />
      <SidebarButton 
        icon={FilePlus} 
        title="Documentos" 
        onClick={() => onAddNode('doc', 'Documentos')} 
        colorClass="text-purple-600"
      />
      <SidebarButton 
        icon={PenTool} 
        title="Aprovação" 
        onClick={() => onAddNode('approval', 'Aprovação')} 
        colorClass="text-orange-600"
      />
      <div className="h-px bg-slate-100 mx-2 my-1" />
      <SidebarButton 
        icon={GitBranch} 
        title="Decisão Manual" 
        onClick={() => onAddNode('decision', 'Decisão Manual', { decisionMode: 'manual' })} 
        colorClass="text-amber-600"
      />
      <SidebarButton 
        icon={Cpu} 
        title="Decisão Automática" 
        onClick={() => onAddNode('decision', 'Decisão Auto', { decisionMode: 'auto' })} 
        colorClass="text-purple-600"
      />
      <SidebarButton 
        icon={GitMerge} 
        title="Merge" 
        onClick={() => onAddNode('merge', 'Consolidar')} 
        colorClass="text-indigo-600"
      />
      <SidebarButton 
        icon={Layers} 
        title="Sub-Fluxo" 
        onClick={() => onAddNode('subflow', 'Chamar Processo')} 
        colorClass="text-emerald-600"
      />
      <div className="h-px bg-slate-100 mx-2 my-1" />
      <SidebarButton 
        icon={CheckCircle2} 
        title="Fim / Retorno" 
        onClick={() => onAddNode('end', 'Fim')} 
        colorClass="text-slate-900"
      />
    </div>
  );
};

export default FlowEditorSidebar;