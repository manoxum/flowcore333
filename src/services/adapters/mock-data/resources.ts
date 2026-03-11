// filename: src/services/adapters/mock-data/resources.ts
import { Resource } from '@/models';
import { createMockBase } from './utils';

export const initialResources: Resource[] = [
  { 
    ...createMockBase(1, 'res-1'),
    code: 'flows.view', 
    name: 'Visualizar Fluxos', 
    description: 'Permite ver a lista de workflows.', 
    category: 'workflow' 
  },
  { 
    ...createMockBase(2, 'res-2'),
    code: 'flows.manage', 
    name: 'Gerir Fluxos', 
    description: 'Criar, editar e eliminar workflows.', 
    category: 'workflow' 
  },
  { 
    ...createMockBase(3, 'res-3'),
    code: 'processes.view', 
    name: 'Visualizar Processos', 
    description: 'Ver instâncias de processos ativos.', 
    category: 'workflow' 
  },
  { 
    ...createMockBase(4, 'res-4'),
    code: 'tasks.assign', 
    name: 'Atribuir Tarefas', 
    description: 'Pode atribuir tarefas a outros utilizadores.', 
    category: 'workflow' 
  },
  { 
    ...createMockBase(5, 'res-5'),
    code: 'users.manage', 
    name: 'Gerir Utilizadores', 
    description: 'Administrar contas e permissões.', 
    category: 'admin' 
  },
  { 
    ...createMockBase(6, 'res-6'),
    code: 'workspaces.manage', 
    name: 'Gerir Workspaces', 
    description: 'Administrar departamentos e unidades.', 
    category: 'admin' 
  },
  { 
    ...createMockBase(7, 'res-7'),
    code: 'ai.config', 
    name: 'Configurar IA', 
    description: 'Acesso às definições de modelos de IA.', 
    category: 'system' 
  },
  { 
    ...createMockBase(8, 'res-8'),
    code: 'utentes.manage', 
    name: 'Gerir Utentes', 
    description: 'Administrar diretório de cidadãos.', 
    category: 'admin' 
  },
  { 
    ...createMockBase(9, 'res-9'),
    code: '*', 
    name: 'Acesso Total', 
    description: 'Super-permissão que concede acesso a tudo.', 
    category: 'system' 
  },
];