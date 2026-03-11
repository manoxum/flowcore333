"use client";

import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { Accordion } from "@/components/ui/accordion";
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import SortableFieldItem from './field-settings/SortableFieldItem';
import { FlowNode, NodeData, Field } from '@/models';
import { aiService } from '@/services/aiService';
import { showSuccess, showError } from '@/utils/toast';

interface FieldSettingsProps {
  node: FlowNode;
  addField: () => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  updateField: (fieldId: string, updates: Partial<Field>) => void;
  removeField: (fieldId: string) => void;
  availableTimelineVariables: Array<{ id: string; label: string; parentId?: string; type?: string }>;
}

const FieldSettings = ({ node, addField, updateNodeData, updateField, removeField, availableTimelineVariables }: FieldSettingsProps) => {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const fields = node.data.config?.fields || [];
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleSuggestFields = async () => {
    setIsSuggesting(true);
    try {
      const suggestions = await aiService.suggestFields(node.data.label, fields);
      if (suggestions && suggestions.length > 0) {
        const newFields = [...fields, ...suggestions.map(s => ({ ...s, id: crypto.randomUUID() }))];
        updateNodeData(String(node.id), { config: { ...node.data.config, fields: newFields } });
        showSuccess(`${suggestions.length} campos sugeridos pela IA!`);
      }
    } catch (err) {
      showError("Erro ao sugerir campos.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeField = fields.find((f) => f.id === activeId);
    const overField = fields.find((f) => f.id === overId);

    if (!activeField || !overField) return;

    const targetParentId = overField.type === 'table' ? overField.id : overField.parentId;

    if (targetParentId && activeField.type !== 'table' && activeField.id !== targetParentId) {
      if (activeField.parentId !== targetParentId) {
        const newFields = fields.map((f) => 
          f.id === activeId ? { ...f, parentId: targetParentId } : f
        );
        updateNodeData(String(node.id), { config: { ...node.data.config, fields: newFields } });
      }
    } else if (!targetParentId && activeField.parentId !== undefined) {
      const newFields = fields.map((f) => 
        f.id === activeId ? { ...f, parentId: undefined } : f
      );
      updateNodeData(String(node.id), { config: { ...node.data.config, fields: newFields } });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      const newFields = arrayMove(fields, oldIndex, newIndex);
      updateNodeData(String(node.id), { config: { ...node.data.config, fields: newFields } });
    }
  };

  const topLevelFields = fields.filter((f) => !f.parentId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <div className="space-y-0.5">
          <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            Dicionário de Dados
          </Label>
          <p className="text-[9px] text-muted-foreground font-medium">Arraste para reordenar ou agrupar.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSuggestFields} 
            disabled={isSuggesting}
            className="h-8 gap-2 text-[10px] font-bold uppercase text-purple-600 hover:bg-purple-50 rounded-xl"
          >
            {isSuggesting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14}/>} Sugerir
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={addField} 
            className="h-8 gap-2 text-[10px] font-bold uppercase tracking-tighter border-primary/20 text-primary hover:bg-primary/5 rounded-xl"
          >
            <Plus size={14}/> Novo Campo
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fields.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <Accordion type="single" collapsible className="w-full">
            {topLevelFields.map((field) => (
              <React.Fragment key={field.id}>
                <SortableFieldItem 
                  field={field} 
                  allFields={fields}
                  updateField={updateField}
                  removeField={removeField}
                  availableTimelineVariables={availableTimelineVariables}
                />
                {field.type === 'table' && fields.filter((f) => f.parentId === field.id).map((child) => (
                  <SortableFieldItem 
                    key={child.id} 
                    field={child}
                    allFields={fields}
                    updateField={updateField}
                    removeField={removeField}
                    isChild
                    availableTimelineVariables={availableTimelineVariables}
                  />
                ))}
              </React.Fragment>
            ))}
          </Accordion>
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default FieldSettings;