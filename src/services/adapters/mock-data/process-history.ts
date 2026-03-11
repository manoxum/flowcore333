// filename: src/services/adapters/mock-data/process-history.ts
import { ProcessHistory } from '@/models';
import { createMockBase } from './utils';

export const initialProcessHistory: ProcessHistory[] = [
  { 
    ...createMockBase(5001, 'hist-1'), 
    process_id: 1, 
    node_label: 'Início', 
    action_label: 'Criação', 
    user_name: 'João Silva', 
    timestamp: new Date().toISOString() 
  },
  { 
    ...createMockBase(5002, 'hist-2'), 
    process_id: 1, 
    node_label: 'Detalhes da Despesa', 
    action_label: 'Submeter', 
    user_name: 'João Silva', 
    timestamp: new Date().toISOString(),
    comment: 'Anexei o recibo do almoço de negócios.'
  }
];