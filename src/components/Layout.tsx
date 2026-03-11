"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Network, Users, ShieldCheck, Briefcase, PlayCircle,
  LogOut, UserCircle, ChevronLeft, ChevronRight, CheckSquare, Bell,
  Search, Info, CheckCircle2, Brain, Settings, Sparkles, Clock,
  Building2, Shield, ChevronDown, ArrowRightLeft, UserRound
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useDataProvider } from '@/services/DataProvider';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel 
} from '@/components/ui/dropdown-menu';
import { Notification } from '@/models/notification';

const SidebarItem = ({ to, icon: Icon, label, active, isCollapsed }: any) => {
  const content = (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3.5 rounded-[20px] transition-all duration-500 group relative overflow-hidden",
        active 
          ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20" 
          : "text-slate-500 hover:bg-white hover:text-primary hover:shadow-md",
        isCollapsed && "justify-center px-0 w-12 h-12 mx-auto"
      )}
    >
      {active && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute inset-0 bg-primary"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
      <Icon size={20} className={cn("shrink-0 transition-all duration-500 relative z-10 group-hover:scale-110", active ? "text-white" : "text-slate-400 group-hover:text-primary")} />
      {!isCollapsed && <span className="font-black text-[11px] uppercase tracking-widest relative z-10">{label}</span>}
    </Link>
  );

  if (isCollapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="font-black uppercase text-[9px] tracking-[0.2em] bg-slate-900 text-white border-none px-4 py-2 rounded-xl shadow-2xl">
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return content;
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dataProvider = useDataProvider();
  const { clearAuth, user, activeAssign, setActiveAssign } = useAuthStore();
  const { isSidebarCollapsed, toggleSidebar } = useUIStore();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await dataProvider.getNotifications(
        user.uid, 
        activeAssign?.dept_id, 
        activeAssign?.role_id
      );
      setNotifications(data);
    } catch (err) {
      console.error("Erro ao carregar notificações:", err);
    }
  }, [user, activeAssign, dataProvider]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000); // Polling a cada 10s para simular propagação
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (uid: string, processUid?: string) => {
    await dataProvider.markNotificationAsRead(uid);
    loadNotifications();
    if (processUid) navigate(`/processes/\${processUid}`);
  };

  const handleLogout = () => { clearAuth(); navigate('/login'); };

  const menuItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tasks', icon: CheckSquare, label: 'Minhas Tarefas' },
    { to: '/flows', icon: Network, label: 'Workflows Studio' },
    { to: '/processes', icon: PlayCircle, label: 'Processos Ativos' },
    { to: '/workspaces', icon: Briefcase, label: 'Workspaces' },
    { to: '/roles', icon: ShieldCheck, label: 'Perfis & Acessos' },
    { to: '/users', icon: Users, label: 'Utilizadores' },
    { to: '/utentes', icon: UserRound, label: 'Gestão de Utentes' },
    { to: '/ai-settings', icon: Brain, label: 'IA Engine' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] selection:bg-primary/10 selection:text-primary">
      <aside className={cn("fixed inset-y-0 left-0 z-50 bg-slate-50/80 backdrop-blur-2xl border-r flex flex-col transition-all duration-700 ease-in-out", isSidebarCollapsed ? "w-24" : "w-80")}>
        <div className={cn("p-10 flex items-center justify-between", isSidebarCollapsed && "flex-col gap-8 px-4")}>
          {!isSidebarCollapsed ? (
            <div className="animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-[14px] flex items-center justify-center text-white font-black shadow-2xl shadow-primary/30 text-xl">F</div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Flowcore</h1>
                  <p className="text-[8px] font-black text-primary uppercase tracking-[0.4em] mt-1">Enterprise OS</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-14 h-14 bg-primary rounded-[18px] flex items-center justify-center text-white font-black text-2xl shadow-2xl shadow-primary/30 hover:scale-110 transition-transform cursor-pointer">F</div>
          )}
        </div>

        <nav className="flex flex-col gap-1.5 flex-1 px-6 mt-4">
          {menuItems.map((item) => <SidebarItem key={item.to} {...item} active={location.pathname === item.to} isCollapsed={isSidebarCollapsed} />)}
        </nav>

        <div className={cn("p-8 border-t border-slate-200/50 space-y-6", isSidebarCollapsed && "px-4")}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className={cn("flex items-center gap-4 p-4 rounded-[28px] bg-white shadow-sm border border-slate-100 group cursor-pointer hover:shadow-xl transition-all duration-500", isSidebarCollapsed && "justify-center p-1 border-none shadow-none bg-transparent")}>
                <Avatar className="h-11 w-11 border-4 border-primary/5 shadow-inner group-hover:scale-110 transition-transform">
                  <AvatarFallback className="bg-primary/5 text-primary font-black text-xs">{user?.name?.[0]}{user?.surname?.[0]}</AvatarFallback>
                </Avatar>
                {!isSidebarCollapsed && (
                  <div className="flex flex-col overflow-hidden flex-1">
                    <span className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">{user?.name}</span>
                    <div className="flex items-center gap-1 text-primary">
                      <span className="text-[9px] font-bold uppercase truncate tracking-widest">{activeAssign?.dept_name || 'Sem Dept.'}</span>
                      <ChevronDown size={10} className="shrink-0 opacity-50" />
                    </div>
                    <span className="text-[8px] font-bold uppercase text-slate-400 tracking-tighter truncate">{activeAssign?.role_name || 'Sem Perfil'}</span>
                  </div>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={isSidebarCollapsed ? "center" : "start"} side={isSidebarCollapsed ? "right" : "top"} className="w-72 rounded-2xl p-2 shadow-2xl border-slate-100 mb-2">
              <DropdownMenuLabel className="px-3 py-2 flex items-center gap-2">
                <ArrowRightLeft size={12} className="text-primary" />
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Alternar Atribuição</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-1" />
              {user?.assigns?.map((assign, idx) => (
                <DropdownMenuItem key={idx} onClick={() => setActiveAssign(assign)} className={cn("rounded-xl py-3 px-3 gap-4 cursor-pointer transition-all", activeAssign?.dept_id === assign.dept_id && activeAssign?.role_id === assign.role_id ? "bg-primary/5 border-primary/10" : "hover:bg-slate-50")}>
                  <div className={cn("p-2 rounded-xl shrink-0", activeAssign?.dept_id === assign.dept_id && activeAssign?.role_id === assign.role_id ? "bg-primary text-white" : "bg-slate-100 text-slate-400")}><Shield size={16} /></div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black uppercase tracking-tight text-slate-900 truncate">{assign.dept_name}</span>
                    <span className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">{assign.role_name}</span>
                  </div>
                  {activeAssign?.dept_id === assign.dept_id && activeAssign?.role_id === assign.role_id && <div className="ml-auto w-2 h-2 bg-primary rounded-full shadow-lg shadow-primary/50" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="space-y-1">
            <SidebarItem to="/profile" icon={UserCircle} label="O Meu Perfil" active={location.pathname === '/profile'} isCollapsed={isSidebarCollapsed} />
            <button onClick={handleLogout} className={cn("flex items-center gap-3 px-4 py-4 w-full text-slate-400 hover:text-destructive transition-all duration-500 rounded-[20px] hover:bg-destructive/5 group", isSidebarCollapsed && "justify-center px-0 h-14")}>
              <LogOut size={20} className="shrink-0 transition-transform group-hover:-translate-x-1" />
              {!isSidebarCollapsed && <span className="font-black text-[11px] uppercase tracking-widest">Sair do Sistema</span>}
            </button>
          </div>
        </div>
      </aside>

      <main className={cn("flex-1 transition-all duration-700 ease-in-out", isSidebarCollapsed ? "pl-24" : "pl-80")}>
        <header className="h-24 border-b border-slate-200/50 bg-white/70 backdrop-blur-2xl sticky top-0 z-40 px-12 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Button variant="ghost" size="icon" onClick={toggleSidebar} className="rounded-2xl hover:bg-slate-100 text-slate-400 h-12 w-12 border-2 border-transparent hover:border-slate-200 transition-all">
              {isSidebarCollapsed ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
            </Button>
            <div className="hidden md:flex items-center gap-4 px-6 py-3 bg-slate-100/50 rounded-[20px] border border-slate-200/50 text-slate-400 focus-within:border-primary/30 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-primary/5 transition-all w-[300px] group">
              <Search size={18} className="group-focus-within:text-primary transition-colors" />
              <input placeholder="Pesquisa inteligente..." className="bg-transparent border-none outline-none text-xs w-full font-bold text-slate-900 placeholder:text-slate-400 uppercase tracking-widest" />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">System Online</span>
            </div>
            <div className="h-10 w-px bg-slate-200 mx-2" />

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-2xl relative hover:bg-slate-100 text-slate-500 h-12 w-12 border-2 border-transparent">
                  <Bell size={22} />
                  {unreadCount > 0 && <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-primary rounded-full border-2 border-white animate-ping" />}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[450px] p-0 rounded-[40px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] border-none overflow-hidden mt-4" align="end">
                <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="font-black text-sm uppercase tracking-[0.2em]">Notificações</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Tens {unreadCount} alertas críticos</p>
                  </div>
                  <Badge className="bg-primary text-white border-none text-[10px] font-black px-3 py-1 rounded-full">NEW</Badge>
                </div>
                <ScrollArea className="h-[450px] bg-white">
                  <div className="divide-y divide-slate-50">
                    {notifications.length > 0 ? notifications.map((n) => (
                      <div key={n.uid} onClick={() => handleMarkAsRead(n.uid, n.process_uid)} className={cn("p-6 hover:bg-slate-50 transition-all cursor-pointer flex gap-5 group", !n.read && "bg-primary/5")}>
                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-transform group-hover:scale-110", n.type === 'info' ? "bg-blue-500 text-white" : "bg-emerald-500 text-white")}>
                          {n.type === 'info' ? <Info size={20} /> : <CheckCircle2 size={20} />}
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{n.title}</p>
                          <p className="text-xs text-slate-500 leading-relaxed font-medium">{n.description}</p>
                          <div className="flex items-center gap-2 mt-3">
                            <Clock size={10} className="text-slate-300" />
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="py-20 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">Sem notificações</div>
                    )}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>
            <Button variant="ghost" size="icon" className="rounded-2xl hover:bg-slate-100 text-slate-500 h-12 w-12 border-2 border-transparent"><Settings size={22} /></Button>
          </div>
        </header>
        <div className="p-12 max-w-[1800px] mx-auto animate-in fade-in slide-in-from-bottom-6 duration-1000">{children}</div>
      </main>
    </div>
  );
};

export default Layout;