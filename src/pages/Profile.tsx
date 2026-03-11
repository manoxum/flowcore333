"use client";

import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Shield, Key, Save, Loader2, User as UserIcon, Mail } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { Badge } from '@/components/ui/badge';

const Profile = () => {
  const { user, setAuth, accessToken } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const surname = formData.get('surname') as string;

    // Simulação de chamada à API
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (user && accessToken) {
      setAuth(accessToken, {
        ...user,
        name,
        surname
      });
      showSuccess('Perfil atualizado com sucesso!');
    } else {
      showError('Erro ao atualizar perfil.');
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tighter uppercase">O Meu Perfil</h2>
          <p className="text-muted-foreground">Gerencie as suas informações pessoais e preferências de segurança.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <Card className="md:col-span-1 border-none shadow-xl rounded-3xl overflow-hidden bg-white">
            <CardContent className="pt-10 flex flex-col items-center text-center space-y-6">
              <div className="relative">
                <Avatar className="w-32 h-32 border-8 border-primary/5 shadow-inner">
                  <AvatarFallback className="text-4xl bg-primary/5 text-primary font-black">
                    {user?.name?.[0]}{user?.surname?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-1 right-1 p-2 bg-primary text-white rounded-full shadow-lg border-4 border-white">
                  <Shield size={16} />
                </div>
              </div>
              
              <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tighter uppercase">{user?.name} {user?.surname}</h3>
                <p className="text-sm text-muted-foreground font-medium">{user?.mail}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="outline" className="gap-1.5 py-1.5 px-3 border-primary/20 text-primary font-bold uppercase text-[10px] tracking-widest">
                  <Shield size={12} /> {user?.type === 1 ? 'Administrador' : user?.type === 2 ? 'Standard' : 'Utente'}
                </Badge>
                <Badge variant="secondary" className="py-1.5 px-3 font-bold uppercase text-[10px] tracking-widest">
                  ID: {user?.id}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-8">
            <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white">
              <CardHeader className="border-b bg-slate-50/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 text-primary rounded-xl">
                    <UserIcon size={20} />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tight">Informações Gerais</CardTitle>
                    <CardDescription className="text-xs font-medium">Atualize os seus dados de contacto e identificação.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nome</Label>
                      <Input id="name" name="name" defaultValue={user?.name} className="h-11 rounded-xl border-slate-200 focus:ring-primary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="surname" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Apelido</Label>
                      <Input id="surname" name="surname" defaultValue={user?.surname} className="h-11 rounded-xl border-slate-200 focus:ring-primary/20" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email Institucional</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <Input id="email" type="email" defaultValue={user?.mail} disabled className="h-11 pl-10 rounded-xl bg-slate-50 border-slate-200 opacity-70" />
                    </div>
                  </div>
                  <Button type="submit" className="gap-2 h-11 px-8 font-black uppercase tracking-tighter rounded-xl shadow-lg shadow-primary/20" disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Guardar Alterações</>}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white">
              <CardHeader className="border-b bg-slate-50/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                    <Key size={20} />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tight">Segurança</CardTitle>
                    <CardDescription className="text-xs font-medium">Altere a sua palavra-passe para manter a conta segura.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="current-password" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Palavra-passe Atual</Label>
                  <Input id="current-password" type="password" className="h-11 rounded-xl border-slate-200" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nova Palavra-passe</Label>
                    <Input id="new-password" type="password" className="h-11 rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Confirmar Nova</Label>
                    <Input id="confirm-password" type="password" className="h-11 rounded-xl border-slate-200" />
                  </div>
                </div>
                <Button variant="outline" className="gap-2 h-11 px-8 font-black uppercase tracking-tighter rounded-xl border-2">
                  <Key size={18} /> Atualizar Palavra-passe
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;