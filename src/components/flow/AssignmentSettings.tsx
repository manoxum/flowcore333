"use client";

import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Building2, Shield, X, Plus } from 'lucide-react';
import { FlowNode, NodeData } from '@/models';
import { useDataProvider } from '@/services/DataProvider';

interface AssignmentSettingsProps {
  node: FlowNode;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  isPublic: boolean;
}

const AssignmentSettings = ({ node, updateNodeData, isPublic }: AssignmentSettingsProps) => {
  const dataProvider = useDataProvider();
  const [roles, setRoles] = useState<any[]>([]);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const [r, w, u] = await Promise.all([
        dataProvider.getRoles(),
        dataProvider.getWorkspaces(),
        dataProvider.getUsers()
      ]);
      setRoles(r);
      setWorkspaces(w);
      setUsers(u);
    };
    load();
  }, [dataProvider]);

  const assignmentType = node.data.assignmentType || '2';
  const currentAssignees = Array.isArray(node.data.assigneeId) ? node.data.assigneeId : (node.data.assigneeId ? [node.data.assigneeId] : []);
  const currentDepts = Array.isArray(node.data.deptId) ? node.data.deptId : (node.data.deptId ? [node.data.deptId] : []);
  const currentRoles = Array.isArray(node.data.roleId) ? node.data.roleId : (node.data.roleId ? [node.data.roleId] : []);
  const currentCombos = node.data.deptRoleCombos || [];

  const toggleItem = (key: keyof NodeData, list: any[], value: any) => {
    const newList = list.includes(value) ? list.filter(v => v !== value) : [...list, value];
    updateNodeData(String(node.id), { [key]: newList });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Tipo de Atribuição</Label>
        <Select 
          value={assignmentType} 
          onValueChange={(val) => updateNodeData(String(node.id), { assignmentType: val })}
        >
          <SelectTrigger className="h-11 rounded-xl border-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {isPublic && <SelectItem value="1">1. Utente (Requerente)</SelectItem>}
            <SelectItem value="2">2. Utilizador(es) Específico(s)</SelectItem>
            <SelectItem value="3">3. Departamento(s)</SelectItem>
            <SelectItem value="4">4. Perfil(s) Global(ais)</SelectItem>
            <SelectItem value="5">5. Combinação Departamento:Perfil</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {assignmentType === '2' && (
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase text-slate-400">Selecionar Utilizadores</Label>
          <div className="flex flex-wrap gap-2 mb-3">
            {currentAssignees.map(uid => {
              const u = users.find(user => user.uid === uid);
              return (
                <Badge key={uid} variant="secondary" className="gap-1.5 py-1.5 px-3 bg-blue-50 text-blue-700 border-blue-100">
                  <Users size={12} /> {u?.name || uid}
                  <button onClick={() => toggleItem('assigneeId', currentAssignees, uid)}><X size={10} /></button>
                </Badge>
              );
            })}
          </div>
          <Select onValueChange={(val) => toggleItem('assigneeId', currentAssignees, val)}>
            <SelectTrigger className="h-10 text-xs bg-slate-50 border-none"><SelectValue placeholder="Adicionar utilizador..." /></SelectTrigger>
            <SelectContent>
              {users.filter(u => !currentAssignees.includes(u.uid)).map(u => (
                <SelectItem key={u.uid} value={u.uid}>{u.name} {u.surname}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {assignmentType === '3' && (
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase text-slate-400">Selecionar Departamentos</Label>
          <div className="flex flex-wrap gap-2 mb-3">
            {currentDepts.map(uid => {
              const d = workspaces.find(w => w.uid === uid);
              return (
                <Badge key={uid} variant="secondary" className="gap-1.5 py-1.5 px-3 bg-emerald-50 text-emerald-700 border-emerald-100">
                  <Building2 size={12} /> {d?.name || uid}
                  <button onClick={() => toggleItem('deptId', currentDepts, uid)}><X size={10} /></button>
                </Badge>
              );
            })}
          </div>
          <Select onValueChange={(val) => toggleItem('deptId', currentDepts, val)}>
            <SelectTrigger className="h-10 text-xs bg-slate-50 border-none"><SelectValue placeholder="Adicionar departamento..." /></SelectTrigger>
            <SelectContent>
              {workspaces.filter(w => !currentDepts.includes(w.uid)).map(w => (
                <SelectItem key={w.uid} value={w.uid}>{w.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {assignmentType === '4' && (
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase text-slate-400">Selecionar Perfis</Label>
          <div className="flex flex-wrap gap-2 mb-3">
            {currentRoles.map(uid => {
              const r = roles.find(role => role.uid === uid);
              return (
                <Badge key={uid} variant="secondary" className="gap-1.5 py-1.5 px-3 bg-purple-50 text-purple-700 border-purple-100">
                  <Shield size={12} /> {r?.name || uid}
                  <button onClick={() => toggleItem('roleId', currentRoles, uid)}><X size={10} /></button>
                </Badge>
              );
            })}
          </div>
          <Select onValueChange={(val) => toggleItem('roleId', currentRoles, val)}>
            <SelectTrigger className="h-10 text-xs bg-slate-50 border-none"><SelectValue placeholder="Adicionar perfil..." /></SelectTrigger>
            <SelectContent>
              {roles.filter(r => !currentRoles.includes(r.uid)).map(r => (
                <SelectItem key={r.uid} value={r.uid}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {assignmentType === '5' && (
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase text-slate-400">Regras de Combinação</Label>
          <div className="space-y-2">
            {currentCombos.map((combo: any, idx: number) => {
              const d = workspaces.find(w => w.uid === combo.deptId);
              const r = roles.find(role => role.uid === combo.roleId);
              return (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="text-emerald-600">{d?.name || 'Qualquer'}</span>
                    <span className="text-slate-300">:</span>
                    <span className="text-purple-600">{r?.name || 'Qualquer'}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => {
                    const newList = currentCombos.filter((_: any, i: number) => i !== idx);
                    updateNodeData(String(node.id), { deptRoleCombos: newList });
                  }}><X size={12} /></Button>
                </div>
              );
            })}
          </div>
          <div className="p-4 border-2 border-dashed rounded-2xl space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Select onValueChange={(val) => updateNodeData(String(node.id), { _tempDept: val })}>
                <SelectTrigger className="h-8 text-[10px]"><SelectValue placeholder="Depto..." /></SelectTrigger>
                <SelectContent>{workspaces.map(w => <SelectItem key={w.uid} value={w.uid}>{w.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select onValueChange={(val) => updateNodeData(String(node.id), { _tempRole: val })}>
                <SelectTrigger className="h-8 text-[10px]"><SelectValue placeholder="Perfil..." /></SelectTrigger>
                <SelectContent>{roles.map(r => <SelectItem key={r.uid} value={r.uid}>{r.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button className="w-full h-8 gap-2 text-[10px] font-bold uppercase" onClick={() => {
              const deptId = (node.data as any)._tempDept;
              const roleId = (node.data as any)._tempRole;
              if (deptId && roleId) {
                updateNodeData(String(node.id), { 
                  deptRoleCombos: [...currentCombos, { deptId, roleId }],
                  _tempDept: undefined,
                  _tempRole: undefined
                });
              }
            }}><Plus size={14} /> Adicionar Regra</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentSettings;