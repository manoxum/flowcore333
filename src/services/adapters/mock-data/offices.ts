// filename: src/services/adapters/mock-data/offices.ts
import { Office } from '@/models';
import { createMockBase } from './utils';

export const initialOffices: Office[] = [
  { 
    ...createMockBase(1, 'dept-1', 'RH'), 
    name: 'Recursos Humanos', 
    code: 'RH', 
    description: 'Gestão de pessoas e talentos.' 
  },
  { 
    ...createMockBase(2, 'dept-2', 'FIN'), 
    name: 'Financeiro', 
    code: 'FIN', 
    description: 'Gestão financeira e contabilidade.' 
  },
  { 
    ...createMockBase(3, 'dept-3', 'IT'), 
    name: 'Sistemas de Informação', 
    code: 'IT', 
    description: 'Suporte técnico e infraestrutura.' 
  }
];