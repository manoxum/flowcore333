"use client";

import React from 'react';
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Type, Minus, Trash2, AlignLeft, Eye, Zap } from 'lucide-react';
import FormLayoutBuilder from '@/components/flow/FormLayoutBuilder';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LayoutSettingsProps {
  node: any;
  addField: (type: string, label: string) => void;
  updateNodeData: (nodeId: string, data: any) => void;
  updateField: (fieldId: string, updates: any) => void;
  removeField: (fieldId: string) => void;
}

const LayoutSettings = ({ node, addField, updateNodeData, updateField, removeField }: LayoutSettingsProps) => {
  const fields = node.data.config?.fields || [];
  const layoutElements = fields.filter((f: any) => f.type === 'section-header' || f.type === 'divider');
  const dataFields = fields.filter((f: any) => f.type !== 'section-header' && f.type !== 'divider');

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-bold uppercase text-muted-foreground">Elementos Estruturais</Label>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" onClick={() => addField('section-header', 'Nova Secção')} className="h-7 gap-1 text-[10px] font-bold">
              <Type size={12}/> Secção
            </Button>
            <Button variant="outline" size="sm" onClick={() => addField('divider', 'Separador')} className="h-7 gap-1 text-[10px] font-bold">
              <Minus size={12}/> Divider
            </Button>
          </div>
        </div>

        {layoutElements.length > 0 && (
          <Accordion type="single" collapsible className="w-full space-y-2">
            {layoutElements.map((el: any) => {
              const visibilityField = dataFields.find(f => f.id === el.visibilityCondition?.fieldId);
              const isVisibilitySelect = visibilityField?.type === 'select';

              return (
                <AccordionItem key={el.id} value={el.id} className="border rounded-xl bg-slate-50 px-3 overflow-hidden">
                  <div className="flex items-center justify-between py-2">
                    <AccordionTrigger className="hover:no-underline py-0 flex-1">
                      <div className="flex items-center gap-2">
                        {el.type === 'section-header' ? <Type size={12} className="text-primary" /> : <Minus size={12} />}
                        <span className="text-xs font-bold truncate">{el.label}</span>
                      </div>
                    </AccordionTrigger>
                    <Button variant="ghost" size="icon" onClick={() => removeField(el.id)} className="h-6 w-6 text-destructive">
                      <Trash2 size={12}/>
                    </Button>
                  </div>
                  <AccordionContent className="space-y-4 pt-1 pb-3">
                    {el.type === 'section-header' && (
                      <>
                        <div className="space-y-1">
                          <Label className="text-[9px] uppercase">Título da Secção</Label>
                          <Input value={el.label} onChange={(e) => updateField(el.id, { label: e.target.value })} className="h-7 text-xs" />
                        </div>
                        
                        <div className="space-y-3 pt-2 border-t border-dashed">
                          <p className="text-[9px] font-black uppercase text-blue-600 flex items-center gap-1"><Eye size={10} /> Visibilidade da Secção</p>
                          <div className="space-y-2">
                            <Select 
                              value={el.visibilityCondition?.fieldId || 'none'} 
                              onValueChange={(val) => updateField(el.id, { visibilityCondition: { ...el.visibilityCondition, fieldId: val, value: '' } })}
                            >
                              <SelectTrigger className="h-7 text-[9px]"><SelectValue placeholder="Sempre Visível" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Sempre Visível</SelectItem>
                                {dataFields.map((f: any) => <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>)}
                              </SelectContent>
                            </Select>

                            {el.visibilityCondition?.fieldId && el.visibilityCondition.fieldId !== 'none' && (
                              <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                <Label className="text-[8px] font-black uppercase text-slate-400">Se o valor for igual a:</Label>
                                {isVisibilitySelect ? (
                                  <Select 
                                    value={el.visibilityCondition.value || ''} 
                                    onValueChange={(val) => updateField(el.id, { visibilityCondition: { ...el.visibilityCondition, value: val } })}
                                  >
                                    <SelectTrigger className="h-7 text-[9px] bg-white">
                                      <SelectValue placeholder="Opção..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {visibilityField.options.map((opt: string) => (
                                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <Input 
                                    className="h-7 text-[9px] bg-white" 
                                    placeholder="Valor..." 
                                    value={el.visibilityCondition.value || ''}
                                    onChange={(e) => updateField(el.id, { visibilityCondition: { ...el.visibilityCondition, value: e.target.value } })}
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </div>
      
      <div className="pt-4 border-t">
        <div className="flex items-center gap-2 mb-4">
          <AlignLeft size={14} className="text-primary" />
          <Label className="text-[10px] font-bold uppercase text-muted-foreground">Grelha & Posicionamento</Label>
        </div>
        <FormLayoutBuilder 
          fields={fields}
          onReorder={(newFields) => updateNodeData(node.id, { config: { ...node.data.config, fields: newFields } })}
          onUpdateField={updateField}
        />
      </div>
    </div>
  );
};

export default LayoutSettings;