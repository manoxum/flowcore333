"use client";

import React, { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { GripVertical, Trash2, Settings, Zap, ShieldCheck, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

import TypeSelector from './TypeSelector';
import CurrencyConfig from './CurrencyConfig';
import UUIDConfig from './UUIDConfig';
import SelectConfig from './SelectConfig';
import CalculatedConfig from './CalculatedConfig';
import TableConfig from './TableConfig';
import LogicConfig from './LogicConfig';
import ValidationConfig from './ValidationConfig';
import TextConfig from './TextConfig';
import FileConfig from './FileConfig';
import { FIELD_FAMILIES } from './constants';
import { Field } from '@/models';

interface SortableFieldItemProps {
  field: Field;
  allFields: Field[];
  updateField: (id: string, updates: Partial<Field>) => void;
  removeField: (id: string) => void;
  isChild?: boolean;
  availableTimelineVariables: Array<{ id: string; label: string; parentId?: string; type?: string }>;
}

const SortableFieldItem = ({ field, allFields, updateField, removeField, isChild, availableTimelineVariables }: SortableFieldItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: String(field.id) });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const dataFields = allFields.filter((f) => f.type !== 'section-header' && f.type !== 'divider');
  const childFields = allFields.filter((f) => String(f.parentId) === String(field.id));

  const currentTypeInfo = useMemo(() => {
    for (const family of FIELD_FAMILIES) {
      const found = family.types.find(t => t.id === field.type);
      if (found) return { ...found, familyIcon: family.icon };
    }
    return { label: field.type, familyIcon: Database };
  }, [field.type]);

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && "opacity-50")}>
      <AccordionItem 
        value={String(field.id)} 
        className={cn(
          "border rounded-2xl bg-white overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 mb-3",
          isChild && "ml-8 border-dashed scale-95",
          field.type === 'table' && "border-primary/20 bg-primary/5"
        )}
      >
        <div className="flex items-center px-4 py-3">
          <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 mr-2 text-slate-400 hover:text-primary">
            <GripVertical size={16} />
          </button>
          
          <AccordionTrigger className="hover:no-underline py-0 flex-1 group">
            <div className="flex items-center gap-3 text-left overflow-hidden">
              <div className={cn(
                "p-2 rounded-xl transition-colors",
                field.type === 'table' ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary"
              )}>
                <currentTypeInfo.familyIcon size={16} />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-slate-900 truncate">{field.label || 'Sem nome'}</span>
                <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                  {currentTypeInfo.label} {isChild && "• Interno"}
                </span>
              </div>
            </div>
          </AccordionTrigger>
          
          <Button 
            variant="ghost" size="icon" 
            onClick={(e) => { e.stopPropagation(); removeField(String(field.id)); }} 
            className="h-8 w-8 text-slate-400 hover:text-destructive hover:bg-destructive/5 rounded-lg ml-2"
          >
            <Trash2 size={14}/>
          </Button>
        </div>

        <AccordionContent className="px-4 pb-5 pt-2 border-t border-slate-50">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Nome do Campo</Label>
                <Input 
                  value={field.label} 
                  onChange={(e) => updateField(String(field.id), { label: e.target.value })} 
                  className="h-10 text-sm rounded-xl border-slate-200" 
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tipo de Dado</Label>
                <TypeSelector currentType={field.type} onTypeChange={(type) => updateField(String(field.id), { type })} />
              </div>
            </div>

            <Tabs defaultValue="config" className="w-full">
              <TabsList className="w-full grid grid-cols-3 h-9 bg-slate-100/50 p-1 rounded-xl">
                <TabsTrigger value="config" className="text-[9px] font-bold uppercase rounded-lg"><Settings size={12} className="mr-1.5"/> Config</TabsTrigger>
                <TabsTrigger value="logica" className="text-[9px] font-bold uppercase rounded-lg"><Zap size={12} className="mr-1.5"/> Lógica</TabsTrigger>
                <TabsTrigger value="valid" className="text-[9px] font-bold uppercase rounded-lg"><ShieldCheck size={12} className="mr-1.5"/> Valid.</TabsTrigger>
              </TabsList>

              <TabsContent value="config" className="space-y-4 pt-4">
                {field.type === 'text' && <TextConfig field={field} updateField={updateField} />}
                {field.type === 'file' && <FileConfig field={field} updateField={updateField} />}
                {field.type === 'currency' && <CurrencyConfig field={field} updateField={updateField} />}
                {field.type === 'uuid' && <UUIDConfig field={field} updateField={updateField} />}
                {(field.type === 'select' || field.type === 'radio') && <SelectConfig field={field} updateField={updateField} />}
                {field.type === 'calculated' && <CalculatedConfig field={field} updateField={updateField} formulaVariables={availableTimelineVariables} />}
                {field.type === 'table' && <TableConfig field={field} updateField={updateField} childFields={childFields} />}

                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Texto de Ajuda</Label>
                  <Input value={field.helpText || ''} onChange={(e) => updateField(String(field.id), { helpText: e.target.value })} className="h-9 text-xs rounded-xl" placeholder="Instruções..." />
                </div>
              </TabsContent>

              <TabsContent value="logica" className="mt-0">
                <LogicConfig field={field} updateField={updateField} dataFields={dataFields} />
              </TabsContent>

              <TabsContent value="valid" className="mt-0">
                <ValidationConfig field={field} updateField={updateField} availableVariables={availableTimelineVariables} />
              </TabsContent>
            </Tabs>
          </div>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
};

export default SortableFieldItem;