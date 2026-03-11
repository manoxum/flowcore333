"use client";

import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { 
  FileText, FileSpreadsheet, FileJson, 
  Wand2, Info, Search, Layout, Table as TableIcon
} from 'lucide-react';
import { FlowNode, NodeData } from '@/models';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import DocumentBuilder from './DocumentBuilder';

interface DocSettingsProps {
  node: FlowNode;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  availableVariables: Array<{ id: string; label: string; type?: string }>;
}

const DocSettings = ({ node, updateNodeData, availableVariables }: DocSettingsProps) => {
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const config = node.data.docConfig || { type: 'pdf', template: '' };

  const updateConfig = (updates: Partial<NonNullable<NodeData['docConfig']>>) => {
    updateNodeData(String(node.id), { docConfig: { ...config, ...updates } });
  };

  const tableVariables = availableVariables.filter(v => v.type === 'table');

  return (
    <div className="space-y-8">
      {/* Tipo de Documento */}
      <div className="space-y-4">
        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Formato de Saída</Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'pdf', label: 'PDF', icon: FileText, color: 'text-red-500', bg: 'bg-red-50' },
            { id: 'word', label: 'Word', icon: Layout, color: 'text-blue-500', bg: 'bg-blue-50' },
            { id: 'excel', label: 'Excel', icon: FileSpreadsheet, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => updateConfig({ type: type.id as any })}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                config.type === type.id 
                  ? 'border-primary bg-primary/5 shadow-lg' 
                  : 'border-slate-100 hover:border-slate-200 bg-white'
              }`}
            >
              <type.icon size={24} className={type.color} />
              <span className="text-[10px] font-black mt-2 uppercase">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Configuração Específica */}
      {config.type === 'excel' ? (
        <div className="space-y-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
          <div className="flex items-center gap-2 text-emerald-700 mb-1">
            <TableIcon size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Fonte de Dados Excel</span>
          </div>
          <p className="text-[9px] text-emerald-800/70 leading-relaxed mb-2">
            Selecione qual Tabela Dinâmica da timeline será exportada para o ficheiro Excel.
          </p>
          <Select 
            value={config.sourceTableId || ''} 
            onValueChange={(val) => updateConfig({ sourceTableId: val })}
          >
            <SelectTrigger className="h-10 bg-white rounded-xl border-emerald-200">
              <SelectValue placeholder="Escolher tabela..." />
            </SelectTrigger>
            <SelectContent>
              {tableVariables.map(v => (
                <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Template Visual</Label>
            <Badge variant="outline" className="text-[8px] font-bold uppercase">
              {config.template ? 'Configurado' : 'Vazio'}
            </Badge>
          </div>
          <Button 
            onClick={() => setIsBuilderOpen(true)}
            className="w-full h-12 gap-3 font-black uppercase tracking-tighter rounded-2xl shadow-lg shadow-primary/10"
          >
            <Wand2 size={18} /> Abrir Document Builder
          </Button>
        </div>
      )}

      {/* Variáveis Disponíveis */}
      <div className="space-y-4 pt-4 border-t border-dashed">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-600">
            <FileJson size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Variáveis da Timeline</span>
          </div>
          <Badge variant="outline" className="text-[8px] font-bold">{availableVariables.length} Disponíveis</Badge>
        </div>
        
        <ScrollArea className="h-[200px] pr-4">
          <div className="space-y-2">
            {availableVariables.map((v) => (
              <div key={v.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 group hover:border-primary/30 transition-colors">
                <code className="text-[10px] font-black text-primary">{"{{"}{v.id}{"}}"}</code>
                <span className="text-[9px] font-bold text-slate-400 uppercase truncate ml-4">{v.label}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      <DocumentBuilder 
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        template={config.template || ''}
        onSave={(template) => updateConfig({ template })}
        variables={availableVariables}
      />
    </div>
  );
};

export default DocSettings;