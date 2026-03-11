"use client";

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  Plus, Trash2, Table as TableIcon, Calculator, X, ChevronDown, 
  Calendar, Clock, FileUp, Hash, Type, Mail, Lock,
  Phone, Globe, DollarSign, Percent
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import FormFieldWrapper from './form/FormFieldWrapper';
import { validateField, isFieldVisible, evaluateLogicRule } from '@/utils/form-logic';
import { Field } from '@/models';
import { motion, AnimatePresence } from 'framer-motion';

interface FormRendererProps {
  fields: Field[];
  values: Record<string, any>;
  onChange: (id: string, value: any) => void;
  disabled?: boolean;
}

const FormRenderer = ({ fields, values, onChange, disabled }: FormRendererProps) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFieldChange = (fieldId: string, value: any) => {
    onChange(fieldId, value);
  };

  useEffect(() => {
    const newErrors: Record<string, string> = {};
    fields.forEach(field => {
      if (isFieldVisible(field, values)) {
        const error = validateField(field, values[String(field.id)], values);
        if (error) newErrors[String(field.id)] = error;
      }
    });
    setErrors(newErrors);
  }, [values, fields]);

  const getFieldIcon = (type: string) => {
    const props = { size: 16, className: "text-slate-400" };
    switch (type) {
      case 'email': return <Mail {...props} />;
      case 'tel': return <Phone {...props} />;
      case 'url': return <Globe {...props} />;
      case 'password': return <Lock {...props} />;
      case 'integer': case 'number': case 'decimal': return <Hash {...props} />;
      case 'currency': return <DollarSign {...props} />;
      case 'percentage': return <Percent {...props} />;
      case 'date': case 'datetime': return <Calendar {...props} />;
      case 'time': return <Clock {...props} />;
      case 'calculated': return <Calculator {...props} />;
      case 'file': return <FileUp {...props} />;
      default: return <Type {...props} />;
    }
  };

  const renderInput = (field: Field, value: any, onFieldChange: (val: any) => void, isTable = false) => {
    const error = errors[String(field.id)];
    const commonClass = cn(
      "w-full transition-all duration-200 border-2",
      isTable ? "h-9 text-xs px-3 rounded-lg" : "h-12 px-4 rounded-xl text-sm",
      "bg-white border-slate-200 hover:border-slate-300 focus:border-primary focus:ring-0",
      error && "border-destructive/40 bg-destructive/[0.02] focus:border-destructive",
      disabled && "bg-slate-50 opacity-60 cursor-not-allowed"
    );

    const options = typeof field.options === 'string' ? JSON.parse(field.options || '[]') : field.options;

    switch (field.type) {
      case 'radio':
        return (
          <RadioGroup value={value || ''} onValueChange={onFieldChange} disabled={disabled} className="flex flex-wrap gap-3 pt-1">
            {(options || []).map((opt: string) => (
              <div 
                key={opt} 
                onClick={() => !disabled && onFieldChange(opt)}
                className={cn(
                  "flex-1 min-w-[100px] flex items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all font-bold text-[10px] uppercase tracking-wider",
                  value === opt ? "bg-primary border-primary text-white shadow-md" : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                )}
              >
                <RadioGroupItem value={opt} id={`${field.id}-${opt}`} className="sr-only" />
                {opt}
              </div>
            ))}
          </RadioGroup>
        );
      case 'select':
        return (
          <Select value={value || ''} onValueChange={onFieldChange} disabled={disabled}>
            <SelectTrigger className={commonClass}>
              <div className="flex items-center gap-3">
                {getFieldIcon(field.type)}
                <SelectValue placeholder="Escolher..." />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200 shadow-xl">
              {(options || []).map((opt: string) => (
                <SelectItem key={opt} value={opt} className="text-xs font-bold uppercase py-2.5">{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'checkbox':
        return (
          <div 
            onClick={() => !disabled && onFieldChange(!value)}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer",
              value ? "bg-primary/5 border-primary/20" : "bg-slate-50/50 border-transparent hover:border-slate-200"
            )}
          >
            <Checkbox checked={value || false} onCheckedChange={onFieldChange} disabled={disabled} className="w-5 h-5 rounded-md" />
            <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">Confirmar</span>
          </div>
        );
      case 'textarea':
        return (
          <textarea 
            value={value || ''} 
            onChange={(e) => onFieldChange(e.target.value)} 
            disabled={disabled} 
            className={cn(commonClass, "h-32 py-4 resize-none leading-relaxed")} 
            placeholder="Introduzir descrição..."
          />
        );
      default:
        return (
          <Input 
            type={field.type === 'currency' || field.type === 'number' || field.type === 'integer' || field.type === 'decimal' ? 'number' : 'text'}
            value={value || ''} 
            onChange={(e) => onFieldChange(e.target.value)} 
            disabled={disabled} 
            className={commonClass} 
            placeholder="Introduzir dados..." 
          />
        );
    }
  };

  const renderTable = (tableField: Field) => {
    const childFields = fields.filter(f => String(f.parentId) === String(tableField.id));
    const tableData = values[String(tableField.id)] || [];

    const addRow = () => {
      const newRow = {};
      childFields.forEach(f => { (newRow as any)[String(f.id)] = ''; });
      handleFieldChange(String(tableField.id), [...tableData, newRow]);
    };

    const removeRow = (index: number) => {
      const newData = [...tableData];
      newData.splice(index, 1);
      handleFieldChange(String(tableField.id), newData);
    };

    const updateRowValue = (rowIndex: number, fieldId: string, val: any) => {
      const newData = [...tableData];
      newData[rowIndex] = { ...newData[rowIndex], [fieldId]: val };
      handleFieldChange(String(tableField.id), newData);
    };

    return (
      <div className="col-span-12 space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-primary">
            <TableIcon size={18} />
            <h4 className="text-sm font-black uppercase tracking-tight">{tableField.label}</h4>
          </div>
          {!disabled && (
            <Button onClick={addRow} variant="outline" size="sm" className="h-8 gap-2 text-[10px] font-bold uppercase border-primary/20 text-primary hover:bg-primary/5 rounded-xl">
              <Plus size={14} /> Adicionar Linha
            </Button>
          )}
        </div>

        <div className="border-2 border-slate-100 rounded-[24px] overflow-hidden bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50 border-none hover:bg-slate-50/50">
                {childFields.map(f => (
                  <TableHead key={String(f.id)} className="text-[10px] font-black uppercase tracking-widest text-slate-400 h-12">
                    {f.label} {f.required && <span className="text-primary">*</span>}
                  </TableHead>
                ))}
                {!disabled && <TableHead className="w-12"></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.length > 0 ? tableData.map((row: any, rowIndex: number) => (
                <TableRow key={rowIndex} className="border-slate-50 hover:bg-slate-50/30 transition-colors">
                  {childFields.map(f => (
                    <TableCell key={String(f.id)} className="py-3">
                      {renderInput(f, row[String(f.id)], (val) => updateRowValue(rowIndex, String(f.id), val), true)}
                    </TableCell>
                  ))}
                  {!disabled && (
                    <TableCell className="py-3">
                      <Button variant="ghost" size="icon" onClick={() => removeRow(rowIndex)} className="h-8 w-8 text-slate-300 hover:text-destructive hover:bg-destructive/5 rounded-lg">
                        <Trash2 size={14} />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={childFields.length + (disabled ? 0 : 1)} className="h-32 text-center">
                    <p className="text-[10px] font-bold uppercase text-slate-300 tracking-widest">Nenhum item adicionado</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  const topLevelFields = fields.filter(f => !f.parentId);

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-8">
      {topLevelFields.map((field, idx) => {
        if (!isFieldVisible(field, values)) return null;

        if (field.type === 'section-header') {
          return (
            <div key={String(field.id)} className="col-span-12 pt-6 pb-2">
              <div className="flex items-center gap-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{field.label}</h3>
                <div className="h-px flex-1 bg-slate-100" />
              </div>
            </div>
          );
        }

        if (field.type === 'divider') {
          return <div key={String(field.id)} className="col-span-12 py-2"><Separator className="bg-slate-100" /></div>;
        }

        if (field.type === 'table') {
          return <React.Fragment key={String(field.id)}>{renderTable(field)}</React.Fragment>;
        }

        const colSpan = field.width === '1/2' ? 'col-span-12 md:col-span-6' : 'col-span-12';

        return (
          <FormFieldWrapper
            key={String(field.id)}
            label={field.label}
            required={field.required || (field.requiredCondition && evaluateLogicRule(field.requiredCondition, values))}
            helpText={field.helpText}
            error={errors[String(field.id)]}
            className={colSpan}
            index={idx}
          >
            {renderInput(field, values[String(field.id)], (val) => handleFieldChange(String(field.id), val))}
          </FormFieldWrapper>
        );
      })}
    </div>
  );
};

export default FormRenderer;