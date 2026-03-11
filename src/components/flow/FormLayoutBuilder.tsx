"use client";

import React from 'react';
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
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Layout as LayoutIcon, Type, Minus, Table as TableIcon, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Field } from '@/models';
import { FIELD_WIDTHS } from './field-settings/constants';

interface SortableFieldProps {
  field: Field;
  onWidthChange: (id: string, width: string) => void;
  isChild?: boolean;
}

const SortableField = ({ field, onWidthChange, isChild }: SortableFieldProps) => {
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
    zIndex: isDragging ? 10 : 1,
  };

  const isLayoutElement = field.type === 'section-header' || field.type === 'divider';
  const isTable = field.type === 'table';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "p-3 border rounded-xl shadow-sm flex flex-col gap-2 group transition-all",
        isDragging ? "opacity-50 border-primary ring-2 ring-primary/20 shadow-xl bg-white" : "bg-white hover:border-primary/50",
        field.type === 'section-header' && "bg-slate-50 border-slate-300",
        field.type === 'divider' && "bg-slate-100 border-dashed",
        isTable && "border-primary/30 bg-primary/5",
        isChild && "ml-6 border-dashed scale-95"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-slate-200 rounded text-slate-400">
            <GripVertical size={14} />
          </button>
          <div className="flex items-center gap-2">
            {field.type === 'section-header' ? <Type size={14} className="text-primary" /> : 
             field.type === 'divider' ? <Minus size={14} className="text-slate-400" /> : 
             isTable ? <TableIcon size={14} className="text-primary" /> : null}
            <span className={cn(
              "text-xs font-bold truncate", 
              isLayoutElement && "uppercase tracking-tight",
              isTable && "text-primary"
            )}>
              {field.label}
            </span>
          </div>
        </div>
        {!isLayoutElement && !isTable && (
          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-slate-100 rounded text-slate-500">
            {field.width || 'full'}
          </span>
        )}
      </div>

      {!isLayoutElement && !isTable && !isChild && (
        <div className="flex flex-wrap gap-1 pt-1 border-t border-dashed">
          {FIELD_WIDTHS.map((w) => (
            <button
              key={w.value}
              onClick={() => onWidthChange(String(field.id), w.value)}
              className={cn(
                "text-[8px] font-bold px-1.5 py-0.5 rounded transition-colors",
                (field.width || 'full') === w.value 
                  ? "bg-primary text-white" 
                  : "bg-slate-50 text-slate-400 hover:bg-slate-200"
              )}
            >
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface FormLayoutBuilderProps {
  fields: Field[];
  onReorder: (fields: Field[]) => void;
  onUpdateField: (id: string, updates: Partial<Field>) => void;
}

const FormLayoutBuilder = ({ fields, onReorder, onUpdateField }: FormLayoutBuilderProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragOver = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeField = fields.find(f => String(f.id) === activeId);
    const overField = fields.find(f => String(f.id) === overId);

    if (!activeField || !overField) return;

    const targetParentId = overField.type === 'table' ? String(overField.id) : (overField.parentId ? String(overField.parentId) : undefined);

    if (targetParentId && activeField.type !== 'table' && activeField.type !== 'section-header' && String(activeField.id) !== targetParentId) {
      if (String(activeField.parentId) !== targetParentId) {
        const newFields = fields.map(f => 
          String(f.id) === activeId ? { ...f, parentId: targetParentId } : f
        );
        onReorder(newFields);
      }
    } else if (!targetParentId && activeField.parentId !== undefined) {
      const newFields = fields.map(f => 
        String(f.id) === activeId ? { ...f, parentId: undefined } : f
      );
      onReorder(newFields);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => String(f.id) === active.id);
      const newIndex = fields.findIndex((f) => String(f.id) === over.id);
      onReorder(arrayMove(fields, oldIndex, newIndex));
    }
  };

  if (fields.length === 0) {
    return (
      <div className="p-8 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
        <LayoutIcon className="mx-auto text-slate-300 mb-2" size={32} />
        <p className="text-xs text-slate-500 font-medium">Defina campos ou elementos de layout primeiro.</p>
      </div>
    );
  }

  const topLevelFields = fields.filter(f => !f.parentId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase text-muted-foreground">Organização Visual</p>
        <span className="text-[9px] text-slate-400 italic">Arraste para reordenar ou agrupar</span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fields.map((f) => String(f.id))}
          strategy={verticalListSortingStrategy}
        >
          <div className="grid grid-cols-1 gap-2">
            {topLevelFields.map((field) => (
              <React.Fragment key={String(field.id)}>
                <SortableField 
                  field={field} 
                  onWidthChange={(id, width) => onUpdateField(id, { width: width as any })}
                />
                {field.type === 'table' && fields.filter(f => String(f.parentId) === String(field.id)).map(child => (
                  <SortableField 
                    key={String(child.id)}
                    field={child}
                    onWidthChange={() => {}}
                    isChild
                  />
                ))}
              </React.Fragment>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default FormLayoutBuilder;