"use client";

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, Check, Database } from 'lucide-react';
import { FIELD_FAMILIES } from './constants';
import { cn } from '@/lib/utils';

interface TypeSelectorProps {
  currentType: string;
  onTypeChange: (type: string) => void;
}

const TypeSelector = ({ currentType, onTypeChange }: TypeSelectorProps) => {
  const [open, setOpen] = useState(false);

  const selectedTypeInfo = useMemo(() => {
    for (const family of FIELD_FAMILIES) {
      const found = family.types.find(t => t.id === currentType);
      if (found) return { ...found, familyIcon: family.icon };
    }
    return { label: currentType, familyIcon: Database };
  }, [currentType]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          role="combobox"
          aria-expanded={open}
          className="w-full h-10 justify-between text-sm font-bold bg-slate-50/50 rounded-xl border-slate-200 px-3 hover:bg-slate-100 transition-colors"
        >
          <div className="flex items-center gap-2 truncate">
            <selectedTypeInfo.familyIcon size={14} className="text-primary shrink-0" />
            <span className="truncate">{selectedTypeInfo.label}</span>
          </div>
          <ChevronDown size={14} className="text-muted-foreground shrink-0 ml-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-[320px] rounded-2xl shadow-2xl border-slate-100 overflow-hidden" align="start" side="bottom">
        <Command className="rounded-none">
          <CommandInput placeholder="Pesquisar tipo de dado..." className="h-11 text-xs border-none focus:ring-0" />
          <CommandList className="max-h-[350px] overflow-y-auto">
            <CommandEmpty className="text-[10px] p-4 text-center text-muted-foreground font-medium">
              Nenhum tipo encontrado.
            </CommandEmpty>
            {FIELD_FAMILIES.map((family) => (
              <CommandGroup key={family.label} heading={family.label} className="px-2">
                {family.types.map((type) => (
                  <CommandItem
                    key={type.id}
                    value={`${family.label} ${type.label} ${type.id}`}
                    onSelect={() => {
                      onTypeChange(type.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "text-xs cursor-pointer py-2.5 px-3 rounded-xl mb-1 transition-colors",
                      currentType === type.id ? "bg-primary/5 text-primary" : "hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className={cn(
                        "p-2 rounded-lg shrink-0",
                        currentType === type.id ? "bg-primary text-white" : "bg-slate-100 text-slate-500"
                      )}>
                        <family.icon size={14} />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold truncate">{type.label}</span>
                        <span className="text-[9px] text-muted-foreground line-clamp-1 font-medium">
                          {type.description}
                        </span>
                      </div>
                      {currentType === type.id && (
                        <Check size={14} className="text-primary shrink-0 ml-2" />
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default TypeSelector;