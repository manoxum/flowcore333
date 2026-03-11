import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { 
  Play, CheckCircle2, GitBranch, 
  FileText, FilePlus, PenTool, GitMerge, 
  Layers, Cpu, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NodeData } from '@/models';

interface CustomNodeProps extends NodeProps<NodeData & { isAiProposed?: boolean }> {}

const NodeWrapper = ({ selected, title, icon: Icon, colorClass, typeLabel, isAiProposed }: { 
  selected?: boolean; 
  title: string; 
  icon: any; 
  colorClass: string; 
  typeLabel: string;
  isAiProposed?: boolean;
}) => (
  <div className={cn(
    "px-4 py-3 shadow-lg rounded-xl bg-white border-2 min-w-[200px] transition-all relative",
    selected ? "border-primary ring-4 ring-primary/10" : "border-gray-200",
    isAiProposed && "border-primary border-dashed animate-pulse bg-primary/5"
  )}>
    {isAiProposed && (
      <div className="absolute -top-2 -right-2 bg-primary text-white p-1 rounded-full shadow-lg">
        <Sparkles size={10} />
      </div>
    )}
    <Handle type="target" position={Position.Top} className="w-3 h-3 bg-slate-400" />
    <div className="flex items-center gap-3">
      <div className={cn("p-2 rounded-lg", colorClass)}>
        <Icon size={18} />
      </div>
      <div className="flex flex-col overflow-hidden">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider truncate">
          {typeLabel}
        </span>
        <span className="text-sm font-bold truncate">{title}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-slate-400" />
  </div>
);

export const StartNode = memo(({ data, selected }: CustomNodeProps) => (
  <div className={cn(
    "px-6 py-3 shadow-md rounded-xl bg-white border-2 flex items-center gap-3 min-w-[180px] transition-all",
    selected ? "border-green-500 ring-4 ring-green-100" : "border-green-200"
  )}>
    <div className="p-2 bg-green-600 text-white rounded-lg">
      <Play size={18} fill="currentColor" />
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Início</span>
      <span className="text-sm font-black uppercase tracking-tighter">{data.label || 'Início'}</span>
    </div>
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-600 border-2 border-white" />
  </div>
));

export const EndNode = memo(({ data, selected }: CustomNodeProps) => (
  <div className={cn(
    "px-6 py-3 shadow-md rounded-full bg-slate-800 text-white border-4 flex items-center gap-3 min-w-[140px] justify-center transition-all",
    selected ? "border-slate-400 scale-105" : "border-slate-900"
  )}>
    <CheckCircle2 size={18} />
    <span className="font-black text-sm uppercase tracking-tighter">{data.label || 'Fim'}</span>
    <Handle type="target" position={Position.Top} className="w-4 h-4 bg-slate-900 border-2 border-white" />
  </div>
));

export const FormNode = memo(({ data, selected }: CustomNodeProps) => (
  <NodeWrapper 
    selected={selected} 
    title={data.label} 
    icon={FileText} 
    colorClass="bg-blue-100 text-blue-600" 
    typeLabel="Preenchimento"
    isAiProposed={data.isAiProposed}
  />
));

export const DocNode = memo(({ data, selected }: CustomNodeProps) => (
  <NodeWrapper 
    selected={selected} 
    title={data.label} 
    icon={FilePlus} 
    colorClass="bg-purple-100 text-purple-600" 
    typeLabel="Documentos"
    isAiProposed={data.isAiProposed}
  />
));

export const ApprovalNode = memo(({ data, selected }: CustomNodeProps) => (
  <NodeWrapper 
    selected={selected} 
    title={data.label} 
    icon={PenTool} 
    colorClass="bg-orange-100 text-orange-600" 
    typeLabel="Visto / Assinatura"
    isAiProposed={data.isAiProposed}
  />
));

export const MergeNode = memo(({ selected, data }: CustomNodeProps) => (
  <div className={cn(
    "p-3 shadow-lg rounded-full bg-indigo-600 text-white border-4 flex items-center justify-center w-16 h-16 transition-all relative",
    selected ? "border-indigo-300 scale-110" : "border-indigo-800",
    data.isAiProposed && "border-dashed animate-pulse"
  )}>
    <Handle type="target" position={Position.Top} className="w-3 h-3 bg-indigo-900" />
    <GitMerge size={24} />
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-indigo-900" />
  </div>
));

export const SubFlowNode = memo(({ data, selected }: CustomNodeProps) => (
  <NodeWrapper 
    selected={selected} 
    title={data.label} 
    icon={Layers} 
    colorClass="bg-emerald-100 text-emerald-600" 
    typeLabel="Sub-Fluxo"
    isAiProposed={data.isAiProposed}
  />
));

export const DecisionNode = memo(({ data, selected }: CustomNodeProps) => {
  const isAuto = data.decisionMode === 'auto';
  
  return (
    <div className={cn(
      "p-4 shadow-lg bg-white border-2 rotate-45 w-24 h-24 flex items-center justify-center transition-all relative",
      selected ? "border-amber-500 ring-4 ring-amber-100" : "border-amber-200",
      isAuto && "border-purple-500 ring-4 ring-purple-100 bg-purple-50/30",
      data.isAiProposed && "border-dashed animate-pulse"
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 -rotate-45 bg-slate-400" />
      <div className="-rotate-45 flex flex-col items-center text-center">
        {isAuto ? (
          <Cpu size={20} className="text-purple-600 mb-1 animate-pulse" />
        ) : (
          <GitBranch size={20} className="text-amber-600 mb-1" />
        )}
        <span className="text-[9px] font-black leading-tight uppercase">{data.label}</span>
        <span className="text-[7px] font-bold text-muted-foreground uppercase mt-0.5">
          {isAuto ? 'Auto' : 'Manual'}
        </span>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 -rotate-45 bg-slate-400" id="bottom" />
      <Handle type="source" position={Position.Right} className="w-3 h-3 -rotate-45 bg-slate-400" id="right" />
    </div>
  );
});