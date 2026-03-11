// filename: src/pages/Login.tsx
"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, gql, useApolloClient } from '@apollo/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Lock, Mail, ArrowRight, Loader2, UserCircle, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { showSuccess, showError } from '@/utils/toast';
import { seedDemoData } from '@/utils/seed-demo-data';
import { User } from '@/models';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const GET_DEMO_USERS = gql`
  query GetDemoUsers {
    DemoUsers {
      location
      password
      user
    }
  }
`;

const Login = () => {
  const navigate = useNavigate();
  const client = useApolloClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  
  const { data: demoData, loading: demoLoading } = useQuery(GET_DEMO_USERS, {
    fetchPolicy: 'network-only'
  });

  const executeLogin = async (email: string, password: string) => {
    setIsAuthenticating(true);
    await new Promise(resolve => setTimeout(resolve, 1200));

    try {
      const isPortal = email.includes('portal') || email.includes('utente');
      const mockAccess = `mock-token-${Date.now()}`;
      
      // Sincronizado com src/services/adapters/mock-data/users.ts
      const mockUser: User = {
        id: isPortal ? 4 : 1,
        uid: isPortal ? 'u-utente' : 'u-admin',
        name: isPortal ? 'João' : 'Ricardo',
        surname: isPortal ? 'Silva' : 'Admin',
        mail: email,
        type: isPortal ? 3 : 1,
        status: 1,
        created_by: 1,
        created_in: 1,
        created_at: Date.now(),
        updated_by: 1,
        updated_in: 1,
        updated_at: Date.now(),
        branch_id: 1,
        assigns: isPortal ? [] : [
          { dept_id: 'dept-3', dept_name: 'Sistemas de Informação', role_id: 'r-1', role_name: 'Administrador', is_default: true },
          { dept_id: 'dept-2', dept_name: 'Financeiro', role_id: 'r-2', role_name: 'Gestor' }
        ]
      };

      setAuth(mockAccess, mockUser);
      
      // Seeding opcional para o backend real (ignora erros se o backend não estiver pronto)
      if (email.includes('demo')) {
        seedDemoData(client, mockUser.id as number).catch(() => {
          console.log("Seeding do backend real ignorado (modo Mock ativo).");
        });
      }

      showSuccess(`Bem-vindo ao Flowcore, ${mockUser.name}!`);
      navigate(mockUser.type === 3 ? '/portal' : '/');
    } catch (err: any) {
      showError('Falha na autenticação.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await executeLogin(formData.get('email') as string, formData.get('password') as string);
  };

  const demoUsers = demoData?.DemoUsers?.length ? demoData.DemoUsers : [
    { user: 'demo.admin@flowcore.local', password: 'password123', location: 'admin' },
    { user: 'demo.utente@flowcore.local', password: 'password123', location: 'portal' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-[480px] space-y-10 relative z-10"
      >
        <div className="text-center space-y-4">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-[28px] bg-primary text-white shadow-2xl shadow-primary/30 mb-2"
          >
            <Shield size={40} />
          </motion.div>
          <div className="space-y-1">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 uppercase">Flowcore</h1>
            <div className="flex items-center justify-center gap-2">
              <Sparkles size={14} className="text-primary" />
              <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Enterprise Workflow OS</p>
            </div>
          </div>
        </div>

        <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] rounded-[40px] overflow-hidden bg-white ring-1 ring-slate-100">
          <CardHeader className="space-y-2 p-10 pb-6">
            <CardTitle className="text-2xl font-black tracking-tight text-slate-900 uppercase">Autenticação</CardTitle>
            <CardDescription className="font-medium text-slate-500">
              Introduza as suas credenciais de acesso institucional.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-6 p-10 pt-0">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Corporativo</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={20} />
                  <Input 
                    id="email" 
                    name="email"
                    type="email" 
                    placeholder="exemplo@flowcore.pt" 
                    className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/10 transition-all text-sm font-medium" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" title="Palavra-passe" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Palavra-passe</Label>
                  <Button variant="link" type="button" className="px-0 h-auto font-bold text-[10px] uppercase tracking-widest text-primary">Recuperar</Button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={20} />
                  <Input 
                    id="password" 
                    name="password"
                    type="password" 
                    placeholder="••••••••••••"
                    className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/10 transition-all text-sm font-medium" 
                    required 
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-6 p-10 pt-0">
              <Button type="submit" className="w-full gap-3 h-14 rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-primary/20 text-sm" disabled={isAuthenticating}>
                {isAuthenticating ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>Entrar no Sistema <ArrowRight size={20} /></>
                )}
              </Button>

              <div className="w-full space-y-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-100" />
                  </div>
                  <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.2em]">
                    <span className="bg-white px-4 text-slate-300">Acesso Rápido Demo</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {demoLoading ? (
                    <div className="col-span-2 py-4 text-center"><Loader2 className="animate-spin mx-auto text-primary" size={24} /></div>
                  ) : demoUsers.map((demo: any) => (
                    <Button 
                      key={demo.user}
                      type="button" 
                      variant="outline" 
                      className={cn(
                        "gap-2 text-[10px] font-black uppercase tracking-widest h-12 rounded-2xl border-2 transition-all",
                        demo.location === 'admin' 
                          ? 'border-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600' 
                          : 'border-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white hover:border-orange-600'
                      )}
                      onClick={() => executeLogin(demo.user, demo.password)}
                      disabled={isAuthenticating}
                    >
                      {demo.location === 'admin' ? <LayoutDashboard size={14} /> : <UserCircle size={14} />}
                      {demo.location}
                    </Button>
                  ))}
                </div>
              </div>
            </CardFooter>
          </form>
        </Card>
        
        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          &copy; 2024 Flowcore Technologies. Todos os direitos reservados.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;