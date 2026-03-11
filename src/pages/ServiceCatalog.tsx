"use client";

import React, { useState, useEffect } from 'react';
import { useDataProvider } from '@/services/DataProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, ArrowLeft, Play, FileText, Info, Loader2, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';
import { useAuthStore } from '@/store/authStore';
import { Flow } from '@/models';
import StartProcessDialog from '@/components/flow/StartProcessDialog';

const ServiceCatalog = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const dataProvider = useDataProvider();
  
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedFlowForStart, setSelectedFlowForStart] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await dataProvider.getFlows();
        setFlows(data.filter(f => f.is_public && f.status === 1));
      } catch (err) {
        showError('Erro ao carregar catálogo.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [dataProvider]);

  const filteredFlows = flows.filter((f) => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/portal">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <span className="font-bold text-xl tracking-tight">Flowcore <span className="text-primary">Utente</span></span>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 text-primary rounded-full text-[10px] font-black uppercase tracking-widest">
            <Sparkles size={12} /> Serviços Digitais
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase">Catálogo de Serviços</h1>
        </div>
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            placeholder="Pesquisar serviços..." 
            className="pl-12 h-14 text-lg shadow-xl border-none rounded-2xl bg-white" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {loading ? (
            <div className="col-span-2 text-center py-20"><Loader2 className="animate-spin mx-auto mb-4 text-primary" size={32} /></div>
          ) : filteredFlows.length ? (
            filteredFlows.map((flow) => (
              <Card key={flow.uid} className="group hover:border-primary transition-all duration-500 shadow-sm hover:shadow-2xl rounded-3xl overflow-hidden border-2 border-transparent bg-white">
                <CardHeader className="p-8">
                  <div className="flex justify-between items-start">
                    <div className="p-4 bg-primary/5 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-all duration-500">
                      <FileText size={32} />
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-black uppercase tracking-tighter">v{flow.version}</Badge>
                  </div>
                  <CardTitle className="mt-6 text-2xl font-black uppercase tracking-tighter">{flow.name}</CardTitle>
                  <CardDescription className="mt-2 text-sm">{flow.description || 'Inicie este processo.'}</CardDescription>
                </CardHeader>
                <CardFooter className="px-8 pb-8 pt-0 flex gap-4">
                  <Button 
                    className="flex-1 gap-2 h-12 font-black uppercase tracking-tighter rounded-2xl shadow-lg shadow-primary/20" 
                    onClick={() => setSelectedFlowForStart(flow.uid)}
                  >
                    <Play size={18} fill="currentColor" /> Iniciar Pedido
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-2 text-center py-32 bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <p className="text-muted-foreground font-bold uppercase tracking-widest">Nenhum serviço encontrado.</p>
            </div>
          )}
        </div>
      </main>

      <StartProcessDialog 
        isOpen={!!selectedFlowForStart}
        onClose={() => setSelectedFlowForStart(null)}
        flowUid={selectedFlowForStart}
      />
    </div>
  );
};

export default ServiceCatalog;