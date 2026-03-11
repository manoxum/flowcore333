// filename: src/services/adapters/mock-data/roles.ts
import { Role } from '@/models';
import { createMockBase } from './utils';

export const initialRoles: Role[] = [
  { 
    ...createMockBase(1, 'r-1', 'ADMIN'), 
    name: 'Administrador', 
    code: 'ADMIN', 
    access: ['*'],
    description: 'Acesso total ao sistema.'
  },
  { 
    ...createMockBase(2, 'r-2', 'MANAGER'), 
    name: 'Gestor', 
    code: 'MANAGER', 
    access: ['flows.view', 'processes.view', 'tasks.execute'],
    description: 'Gestão de processos e equipas.'
  }
];