"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageSquare, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessCommentsProps {
  comments: any[];
  user: any;
  newComment: string;
  setNewComment: (val: string) => void;
  onAddComment: () => void;
}

const ProcessComments = ({ comments, user, newComment, setNewComment, onAddComment }: ProcessCommentsProps) => {
  return (
    <Card className="border-none shadow-premium bg-white rounded-[40px] overflow-hidden">
      <CardHeader className="p-10 border-b">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/5 text-primary rounded-2xl"><MessageSquare size={24} /></div>
          <div>
            <CardTitle className="text-xl font-black uppercase tracking-tight">Centro de Mensagens</CardTitle>
            <CardDescription className="text-xs font-medium">Discussão interna sobre este processo.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[500px] p-10">
          <div className="space-y-8">
            {comments.length > 0 ? comments.map((c) => (
              <div key={c.id} className={cn("flex gap-5", c.user_name === user?.name ? "flex-row-reverse" : "flex-row")}>
                <Avatar className="h-11 w-11 shrink-0 border-2 border-white shadow-md">
                  <AvatarFallback className={cn("font-black text-xs", c.user_name === user?.name ? "bg-primary text-white" : "bg-slate-100 text-slate-600")}>
                    {c.user_name[0]}
                  </AvatarFallback>
                </Avatar>
                <div className={cn("space-y-2 max-w-[70%]", c.user_name === user?.name ? "items-end" : "items-start")}>
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{c.user_name}</span>
                    <span className="text-[9px] font-bold text-slate-300">{new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className={cn(
                    "p-5 rounded-[24px] text-sm leading-relaxed shadow-sm",
                    c.user_name === user?.name ? "bg-primary text-white rounded-tr-none" : "bg-slate-50 text-slate-700 rounded-tl-none border border-slate-100"
                  )}>
                    {c.text}
                  </div>
                </div>
              </div>
            )) : (
              <div className="py-32 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200"><MessageSquare size={32} /></div>
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Sem mensagens</p>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="p-8 border-t bg-slate-50/50">
          <div className="flex gap-4">
            <Input 
              placeholder="Escreva a sua mensagem aqui..." 
              value={newComment} 
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAddComment()}
              className="rounded-2xl h-14 bg-white border-none shadow-sm px-6 text-sm font-medium focus-visible:ring-primary/20"
            />
            <Button onClick={onAddComment} className="h-14 w-14 rounded-2xl shrink-0 shadow-lg shadow-primary/20" size="icon">
              <Send size={22} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessComments;