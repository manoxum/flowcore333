"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, Save, Loader2, Globe, 
  Lock as LockIcon, Eye, Maximize2, Minimize2,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlowEditorHeaderProps {
  flowName: string;
  setFlowName: (name: string) => void;
  isPublic: boolean;
  setIsPublic: (isPublic: boolean) => void;
  onSave: () => void;
  onPreview: () => void;
  canPreview: boolean;
  loading: boolean;
  isMaximized: boolean;
  onToggleMaximize: () => void;
  isReviewOpen: boolean;
  onToggleReview: () => void;
  changeCount: number;
}

const FlowEditorHeader = ({ 
  flowName, 
  setFlowName, 
  isPublic, 
  setIsPublic, 
  onSave, 
  onPreview,
  canPreview,
  loading,
  isMaximized,
  onToggleMaximize,
  isReviewOpen,
  onToggleReview,
  changeCount
}: FlowEditorHeaderProps) => {
  return (
    <div className="flex justify-between items-center bg-white p-4 rounded-xl border shadow-sm">
      <div className="flex items-center gap-4">
        {!isMaximized && (
          <Link to="/flows">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft size={20} />
            </Button>
          </Link>
        )}
        <div className="space-y-0.5">
          <input 
            className="text-xl font-black tracking-tight bg-transparent border-none focus:ring-0 p-0 w-full outline-none"
            value={flowName}
            onChange={(e) => setFlowName(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">Editor de Fluxo</p>
            <span className="text-muted-foreground">•</span>
            <div className="flex items-center gap-1.5">
              <Switch checked={isPublic} onCheckedChange={setIsPublic} id="public-toggle" />
              <Label htmlFor="public-toggle" className="text-[10px] font-bold uppercase cursor-pointer flex items-center gap-1">
                {isPublic ? <Globe size={10} className="text-emerald-500" /> : <LockIcon size={10} />}
                {isPublic ? 'Público' : 'Privado'}
              </Label>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button 
          variant={isReviewOpen ? "secondary" : "outline"}
          className={cn(
            "gap-2 font-bold uppercase tracking-tighter text-xs h-9 rounded-xl transition-all",
            isReviewOpen && "bg-slate-900 text-white hover:bg-slate-800"
          )}
          onClick={onToggleReview}
        >
          <History size={16} /> Revisão
          {changeCount > 0 && (
            <span className="ml-1 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full">
              {changeCount}
            </span>
          )}
        </Button>
        <Button 
          variant="outline" 
          size="icon"
          className="h-9 w-9 rounded-xl text-muted-foreground hover:text-primary"
          onClick={onToggleMaximize}
          title={isMaximized ? "Sair do Ecrã Inteiro" : "Ecrã Inteiro"}
        >
          {isMaximized ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </Button>
        <Button 
          variant="outline" 
          className="gap-2 font-bold uppercase tracking-tighter text-xs h-9 rounded-xl" 
          onClick={onPreview}
          disabled={!canPreview}
        >
          <Eye size={16} /> Pré-visualizar
        </Button>
        <Button className="gap-2 bg-primary shadow-lg font-bold uppercase tracking-tighter text-xs h-9 rounded-xl" onClick={onSave} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Guardar Fluxo
        </Button>
      </div>
    </div>
  );
};

export default FlowEditorHeader;