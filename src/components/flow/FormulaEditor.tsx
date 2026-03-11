"use client";

import React, { useState, useRef, useMemo } from 'react';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Calculator, Plus, Search } from 'lucide-react';

interface Field {
  id: string;
  label: string;
}

interface FormulaEditorProps {
  value: string;
  onChange: (value: string) => void;
  availableFields: Field[];
}

const FormulaEditor = ({ value, onChange, availableFields }: FormulaEditorProps) => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Divide a fórmula em partes (texto ou chips)
  const segments = useMemo(() => {
    if (!value) return [];
    return value.split(/(\{\{.*?\}\})/g).filter(Boolean);
  }, [value]);

  const handleAddPart = (part: string) => {
    onChange(value + part);
    setInputValue("");
  };

  const handleAddField = (fieldId: string) => {
    onChange(value + `{{${fieldId}}}`);
    setInputValue("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const removeSegment = (index: number) => {
    const newSegments = [...segments];
    newSegments.splice(index, 1);
    onChange(newSegments.join(''));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && inputValue === "" && segments.length > 0) {
      removeSegment(segments.length - 1);
    }
    if (e.key === 'Enter' && inputValue.trim() !== "") {
      e.preventDefault();
      handleAddPart(inputValue);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div 
            ref={containerRef}
            onClick={() => inputRef.current?.focus()}
            className="min-h-[100px] w-full p-3 bg-white border-2 border-blue-100 rounded-2xl flex flex-wrap items-center gap-1.5 content-start shadow-inner cursor-text hover:border-blue-300 transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400"
          >
            {segments.map((segment, i) => {
              if (segment.startsWith('{{') && segment.endsWith('}}')) {
                const fieldId = segment.replace('{{', '').replace('}}', '');
                const field = availableFields.find(f => f.id === fieldId);
                return (
                  <Badge 
                    key={i} 
                    variant="secondary" 
                    className="bg-blue-600 text-white hover:bg-blue-700 gap-1 px-2 py-0.5 h-6 text-[10px] font-bold rounded-lg animate-in zoom-in-95 duration-200"
                  >
                    {field?.label || fieldId}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSegment(i);
                      }}
                      className="ml-1 hover:bg-blue-800 rounded-full p-0.5 transition-colors"
                    >
                      <X size={10} />
                    </button>
                  </Badge>
                );
              }
              return (
                <span key={i} className="font-mono text-xs font-black text-blue-900 bg-blue-50/50 px-1.5 py-0.5 rounded border border-blue-100/50">
                  {segment}
                </span>
              );
            })}
            
            <input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                if (inputValue.trim()) {
                  handleAddPart(inputValue);
                }
              }}
              placeholder={segments.length === 0 ? "Escreva a fórmula ou escolha campos..." : ""}
              className="flex-1 min-w-[120px] h-7 bg-transparent border-none outline-none text-xs font-mono placeholder:text-slate-400"
            />
          </div>
        </PopoverTrigger>
        
        <PopoverContent className="p-0 w-[320px] shadow-2xl border-blue-100 rounded-2xl overflow-hidden" align="start">
          <Command className="rounded-none">
            <div className="flex items-center border-b px-3 bg-slate-50">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <CommandInput placeholder="Procurar campo..." className="h-10 text-xs border-none focus:ring-0 bg-transparent" />
            </div>
            <CommandList className="max-h-[250px]">
              <CommandEmpty className="text-[10px] p-4 text-center text-muted-foreground">
                Nenhum campo encontrado.
              </CommandEmpty>
              <CommandGroup heading="Campos Disponíveis">
                {availableFields.map((field) => (
                  <CommandItem
                    key={field.id}
                    value={`${field.label} ${field.id}`}
                    onSelect={() => handleAddField(field.id)}
                    className="text-xs cursor-pointer py-2.5 px-3 hover:bg-blue-50 aria-selected:bg-blue-50"
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                        <Calculator size={12} />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold truncate">{field.label}</span>
                        <span className="text-[8px] text-muted-foreground font-mono truncate">ID: {field.id}</span>
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <div className="flex flex-wrap gap-1.5">
        {['+', '-', '*', '/', '(', ')', 'abs(', 'round(', 'sqrt('].map(op => (
          <button
            key={op}
            onClick={() => handleAddPart(op)}
            className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600 hover:text-white text-[10px] font-black rounded-lg transition-all border border-slate-200 hover:border-blue-600 shadow-sm"
          >
            {op}
          </button>
        ))}
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setOpen(true)}
          className="h-6 px-2 text-[9px] font-black uppercase text-blue-600 hover:bg-blue-50 gap-1"
        >
          <Plus size={12} /> Inserir Campo
        </Button>
      </div>
      
      <p className="text-[9px] text-muted-foreground font-medium italic px-1">
        Dica: Digite operadores e pressione Enter. Use Backspace para apagar chips.
      </p>
    </div>
  );
};

export default FormulaEditor;