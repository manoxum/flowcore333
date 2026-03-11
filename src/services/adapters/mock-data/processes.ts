// filename: src/services/adapters/mock-data/processes.ts
import { Process } from '@/models';
import { createMockBase } from './utils';

export const initialProcesses: Process[] = [
  // Processos de Reembolso (Flow 1) - Atribuídos ao Utente João Silva (ID 4)
  { ...createMockBase(1, 'p-1', 'EXP-001'), flow_id: 1, creator_id: 4, current_node_key: 'approval-1', status: 1, form_data: JSON.stringify({ 'f1-1': 150.50, 'f1-2': 'Alimentação' }) } as Process,
  { ...createMockBase(2, 'p-2', 'EXP-002'), flow_id: 1, creator_id: 4, current_node_key: 'end', status: 2, form_data: JSON.stringify({ 'f1-1': 45.00, 'f1-2': 'Viagem' }) } as Process,
  
  // Processos de Férias (Flow 2) - Atribuídos ao Utente João Silva (ID 4)
  { ...createMockBase(4, 'p-4', 'VAC-001'), flow_id: 2, creator_id: 4, current_node_key: 'end', status: 2, form_data: JSON.stringify({ 'f2-1': '2024-08-01' }) } as Process,
  { ...createMockBase(5, 'p-5', 'VAC-002'), flow_id: 2, creator_id: 4, current_node_key: 'start', status: 1, form_data: '{}' } as Process,

  // Processos de Suporte (Flow 3) - Criados por Admin (ID 1) mas visíveis no sistema
  { ...createMockBase(6, 'p-6', 'SUP-001'), flow_id: 3, creator_id: 1, current_node_key: 'start', status: 1, form_data: '{}' } as Process,
  
  // Mais processos para o Utente (ID 4) ver no portal
  { ...createMockBase(9, 'p-9', 'ITS-001'), flow_id: 3, creator_id: 4, current_node_key: 'start', status: 1, form_data: '{}' } as Process,
  { ...createMockBase(12, 'p-12', 'MKT-001'), flow_id: 1, creator_id: 4, current_node_key: 'start', status: 1, form_data: '{}' } as Process
];