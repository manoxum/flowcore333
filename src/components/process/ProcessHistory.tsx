"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { History } from 'lucide-react';
import HistoryItem from './HistoryItem';

interface ProcessHistoryProps {
  history: any[];
  flowDef: any;
}

const ProcessHistory = ({ history, flowDef }: ProcessHistoryProps) => {
  return (
    <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
      <CardHeader className="p-10 border-b">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-100 text-slate-600 rounded-2xl"><History size={24} /></div>
          <div>
            <CardTitle className="text-xl font-black uppercase tracking-tight">Timeline do Processo</CardTitle>
            <CardDescription className="text-xs font-medium">Rastreabilidade total de ações e dados inseridos.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-10">
        <div className="relative space-y-10 before:absolute before:inset-0 before:ml-6 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
          {history.map((h) => (
            <HistoryItem key={h.id} item={h} flowDef={flowDef} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessHistory;