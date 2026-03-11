// filename: src/pages/Flows.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
  Plus, Search, Network, Trash2, Loader2, 
  FileJson, Folder as FolderIcon, ChevronRight, FolderPlus,
  MoreVertical, Edit2, Copy, Move, Star,
  LayoutGrid, List, Filter
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDataProvider } from '@/services/DataProvider';
import { showSuccess, showError } from '@/utils/toast';
import { Badge } from '@/components/ui/badge';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Flow, Folder } from '@/models';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const Flows = () => {
  const dataProvider = useDataProvider();
  const [flows, setFlows] = useState<Flow[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentFolderUid, setCurrentFolderUid] = useState<string | null>(null);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [flowsData, foldersData] = await Promise.all([
        dataProvider.getFlows(),
        dataProvider.getFolders()
      ]);
      setFlows(flowsData);
      setFolders(foldersData);
    } catch (err) {
      showError('Erro ao carregar dados do servidor.');
    } finally {
      setLoading(false);
    }
  }, [dataProvider]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDelete = async (uid: string) => {
    try {
      await dataProvider.deleteFlow(uid);
      showSuccess('Fluxo removido com sucesso!');
      loadData();
    } catch (err) {
      showError('Erro ao remover fluxo.');
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    try {
      await dataProvider.createFolder(newFolderName);
      showSuccess(`Pasta "${newFolderName}" criada!`);
      setIsFolderDialogOpen(false);
      setNewFolderName('');
      loadData();
    } catch (err) {
      showError('Erro ao criar pasta.');
    }
  };

  const activeFolder = useMemo(() => 
    folders.find(f => f.uid === currentFolderUid), 
  [folders, currentFolderUid]);

  const filteredFlows = useMemo(() => {
    return flows.filter((f) => {
      const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFolder = currentFolderUid ? f.folder_uid === currentFolderUid : !f.folder_uid;
      return matchesSearch && matchesFolder;
    });
  }, [flows, searchTerm, currentFolderUid]);

  return (
    <Layout>
      <div className="space-y-6 pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className={cn(
                  "h-7 px-2.5 text-[9px] font-black uppercase tracking-widest rounded-full transition-all", 
                  !currentFolderUid ? "bg-primary text-white shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-slate-100"
                )}
                onClick={() => setCurrentFolderUid(null)}
              >
                Raiz do Sistema
              </Button>
              {activeFolder && (
                <>
                  <ChevronRight size={12} className="text-slate-300" />
                  <Badge className="bg-indigo-500 text-white border-none font-black uppercase text-[9px] tracking-widest h-7 px-3 rounded-full shadow-md shadow-indigo-200">
                    <FolderIcon size={10} className="mr-1.5 fill-current" /> {activeFolder.name}
                  </Badge>
                </>
              )}
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase text-slate-900">
                Workflows <span className="text-primary">Studio</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">Gestão centralizada de processos dinâmicos.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2 h-10 px-4 rounded-xl font-bold uppercase text-[10px] border-2">
                  <FolderPlus size={16} className="text-primary" /> Nova Pasta
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[24px] border-none shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-black uppercase tracking-tight">Nova Pasta</DialogTitle>
                  <DialogDescription className="text-xs">Crie uma nova categoria no Data Provider.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nome da Pasta</Label>
                  <Input 
                    placeholder="Ex: Recursos Humanos..." 
                    className="h-11 rounded-xl mt-1.5 border-2"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsFolderDialogOpen(false)} className="font-bold uppercase text-[10px]">Cancelar</Button>
                  <Button onClick={handleCreateFolder} className="h-10 px-6 rounded-xl font-black uppercase text-[10px]">Persistir Pasta</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Link to="/flows/new">
              <Button className="gap-2 h-10 px-6 rounded-xl shadow-lg shadow-primary/20 font-black uppercase text-[10px]">
                <Plus size={18} /> Novo Fluxo
              </Button>
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input 
              placeholder="Pesquisar fluxos no Data Provider..." 
              className="pl-10 h-11 text-sm shadow-sm border-none rounded-xl bg-white focus:ring-2 focus:ring-primary/10" 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl shadow-sm border">
            <Button 
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setViewMode('grid')}
              className="rounded-lg h-9 w-9"
            >
              <LayoutGrid size={16} />
            </Button>
            <Button 
              variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setViewMode('list')}
              className="rounded-lg h-9 w-9"
            >
              <List size={16} />
            </Button>
          </div>
        </div>

        {/* Folders Grid - From DataProvider */}
        {!currentFolderUid && folders.length > 0 && (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {folders.map(folder => (
              <motion.div key={folder.uid} whileHover={{ y: -2 }}>
                <Card 
                  className="group hover:border-primary/50 transition-all cursor-pointer rounded-2xl border-slate-200 bg-white shadow-sm overflow-hidden"
                  onClick={() => setCurrentFolderUid(folder.uid)}
                >
                  <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                    <div className="p-2.5 bg-primary/5 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      <FolderIcon size={18} className="fill-current" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-xs font-black uppercase tracking-tight truncate">{folder.name}</CardTitle>
                      <CardDescription className="text-[8px] font-bold uppercase text-slate-400">
                        {flows.filter(f => f.folder_uid === folder.uid).length} Itens
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Flows Grid */}
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="col-span-full text-center py-20">
              <Loader2 className="animate-spin mx-auto text-primary mb-2" size={32} />
              <p className="text-slate-400 font-bold uppercase text-[10px]">A sincronizar dados...</p>
            </div>
          ) : filteredFlows.length > 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "grid gap-4",
                viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
              )}
            >
              {filteredFlows.map((flow) => (
                <motion.div key={flow.uid} layout whileHover={{ y: -4 }}>
                  <Card className="group hover:shadow-xl transition-all border-none rounded-[24px] overflow-hidden bg-white ring-1 ring-slate-200 flex flex-col h-full">
                    <div className="h-1.5 w-full bg-gradient-to-r from-primary to-indigo-500" />
                    <CardHeader className="p-5 pb-3 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
                          <Network size={20} />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant={flow.is_public ? "default" : "secondary"} className={cn(
                            "text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
                            flow.is_public ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"
                          )}>
                            {flow.is_public ? 'Público' : 'Privado'}
                          </Badge>
                          <span className="text-[8px] font-black text-slate-300">v{flow.version}.0</span>
                        </div>
                      </div>
                      <CardTitle className="text-base font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors line-clamp-1">
                        {flow.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-[11px] font-medium text-slate-500 mt-1.5 leading-relaxed min-h-[2rem]">
                        {flow.description || 'Sem descrição disponível.'}
                      </CardDescription>
                    </CardHeader>

                    <CardFooter className="px-5 py-4 flex justify-between items-center bg-slate-50/50 border-t border-slate-100">
                      <div className="flex gap-1.5">
                        <Link to={`/flows/edit/${flow.uid}`}>
                          <Button className="h-8 px-4 font-black text-[9px] uppercase tracking-widest rounded-lg">
                            Editar
                          </Button>
                        </Link>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg border-2">
                              <MoreVertical size={14} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl p-1.5 w-48 shadow-xl border-slate-100">
                            <DropdownMenuItem className="gap-2 py-2 rounded-lg font-bold text-[10px] uppercase">
                              <Edit2 size={14} className="text-blue-500" /> Renomear
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 py-2 rounded-lg font-bold text-[10px] uppercase">
                              <Copy size={14} className="text-indigo-500" /> Duplicar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1" />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <div className="flex items-center gap-2 py-2 px-2 rounded-lg font-bold text-[10px] uppercase text-destructive hover:bg-destructive/5 cursor-pointer">
                                  <Trash2 size={14} /> Eliminar
                                </div>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="rounded-[24px] border-none shadow-2xl">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-xl font-black uppercase tracking-tight">Eliminar Fluxo?</AlertDialogTitle>
                                  <AlertDialogDescription className="text-sm">
                                    Esta ação é irreversível.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="mt-4">
                                  <AlertDialogCancel className="rounded-xl font-bold uppercase text-[10px] h-10 px-4">Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(flow.uid)} className="bg-destructive hover:bg-destructive/90 rounded-xl font-bold uppercase text-[10px] h-10 px-6">Eliminar</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex -space-x-1.5">
                        {[1, 2].map(i => (
                          <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[7px] font-bold">
                            U{i}
                          </div>
                        ))}
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="col-span-full text-center py-20 border-2 border-dashed rounded-[40px] bg-slate-50/50 border-slate-200">
              <FileJson className="text-slate-200 mx-auto mb-4" size={48} />
              <h3 className="text-lg font-black uppercase tracking-tight text-slate-400">Vazio</h3>
              <Link to="/flows/new" className="inline-block mt-4">
                <Button className="h-10 px-6 rounded-xl font-black uppercase text-[10px]">
                  Criar Primeiro
                </Button>
              </Link>
            </div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default Flows;