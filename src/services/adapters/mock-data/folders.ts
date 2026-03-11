// filename: src/services/adapters/mock-data/folders.ts
import { Folder } from '@/models';
import { createMockBase } from './utils';

export const initialFolders: Folder[] = [
  { ...createMockBase(1, 'fld-rh'), name: 'Recursos Humanos', color: 'bg-blue-500', icon: 'Users' },
  { ...createMockBase(2, 'fld-fin'), name: 'Financeiro', color: 'bg-emerald-500', icon: 'Wallet' },
  { ...createMockBase(3, 'fld-it'), name: 'Tecnologia', color: 'bg-indigo-500', icon: 'Cpu' },
  { ...createMockBase(4, 'fld-legal'), name: 'Jurídico & Compliance', color: 'bg-amber-500', icon: 'Shield' }
];