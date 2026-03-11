"use client";

import React from 'react';
import { Label } from '@/components/ui/label';
import { Info, AlertCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface FormFieldWrapperProps {
  label: string;
  required?: boolean;
  helpText?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  index?: number;
}

const FormFieldWrapper = ({ 
  label, 
  required, 
  helpText, 
  error, 
  children, 
  className,
  index = 0
}: FormFieldWrapperProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.4 }}
      className={cn("space-y-2", className)}
    >
      <div className="flex items-center justify-between px-0.5">
        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          {label} 
          {required && <span className="text-primary font-black">*</span>}
        </Label>
        
        {helpText && (
          <TooltipProvider>
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Info size={14} className="text-slate-300 hover:text-slate-400 cursor-help transition-colors" />
              </TooltipTrigger>
              <TooltipContent className="bg-slate-900 text-white border-none rounded-lg">
                <p className="text-[10px] font-medium">{helpText}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      
      <div className="relative">
        {children}
      </div>
      
      <AnimatePresence>
        {error && (
          <motion.p 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[10px] font-bold text-destructive flex items-center gap-1.5 px-1 mt-1 uppercase tracking-tight"
          >
            <AlertCircle size={12} /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FormFieldWrapper;