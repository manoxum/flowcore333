// filename: src/services/adapters/mock-data/users.ts
import { User } from '@/models';
import { createMockBase } from './utils';

export const initialUsers: User[] = [
  { 
    ...createMockBase(1, 'u-admin', 'ADM-01'), 
    name: 'Ricardo', 
    surname: 'Admin', 
    mail: 'demo.admin@flowcore.local', 
    type: 1, 
    nickname: 'super.admin',
    assigns: [
      { dept_id: 'dept-3', dept_name: 'Sistemas de Informação', role_id: 'r-1', role_name: 'Administrador', is_default: true },
      { dept_id: 'dept-2', dept_name: 'Financeiro', role_id: 'r-2', role_name: 'Gestor' }
    ]
  },
  { 
    ...createMockBase(2, 'u-ana', 'RH-01'), 
    name: 'Ana', 
    surname: 'Mendes', 
    mail: 'ana.mendes@flowcore.local', 
    type: 2, 
    nickname: 'ana.rh',
    assigns: [
      { dept_id: 'dept-1', dept_name: 'Recursos Humanos', role_id: 'r-2', role_name: 'Gestor', is_default: true }
    ]
  },
  { 
    ...createMockBase(3, 'u-carlos', 'FIN-01'), 
    name: 'Carlos', 
    surname: 'Pereira', 
    mail: 'carlos.financeiro@flowcore.local', 
    type: 2, 
    nickname: 'carlos.p',
    assigns: [
      { dept_id: 'dept-2', dept_name: 'Financeiro', role_id: 'r-2', role_name: 'Gestor', is_default: true },
      { dept_id: 'dept-3', dept_name: 'Sistemas de Informação', role_id: 'r-2', role_name: 'Gestor' }
    ]
  },
  { 
    ...createMockBase(4, 'u-utente', 'UT-01'), 
    name: 'João', 
    surname: 'Silva', 
    mail: 'demo.utente@flowcore.local', 
    type: 3, 
    nickname: 'joao.silva',
    assigns: [] 
  }
];