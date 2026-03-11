// filename: src/services/adapters/mock-data/edges.ts
import { createMockBase } from './utils';

export const initialEdges: any[] = [
  // Flow 1
  { ...createMockBase(1001, 'e1-1'), flow_id: 1, source_node_key: 'start', target_node_key: 'form-1', label: 'Iniciar' },
  { ...createMockBase(1002, 'e1-2'), flow_id: 1, source_node_key: 'form-1', target_node_key: 'approval-1', label: 'Submeter' },
  { ...createMockBase(1003, 'e1-3'), flow_id: 1, source_node_key: 'approval-1', target_node_key: 'end', label: 'Aprovar' },

  // Flow 2
  { ...createMockBase(2001, 'e2-1'), flow_id: 2, source_node_key: 'start', target_node_key: 'form-1', label: 'Iniciar' },
  { ...createMockBase(2002, 'e2-2'), flow_id: 2, source_node_key: 'form-1', target_node_key: 'approval-1', label: 'Submeter' },
  { ...createMockBase(2003, 'e2-3'), flow_id: 2, source_node_key: 'approval-1', target_node_key: 'end', label: 'Aprovar' },

  // Flow 5: Hardware
  { ...createMockBase(5001, 'e5-1'), flow_id: 5, source_node_key: 'start', target_node_key: 'approval-1', label: 'Solicitar' },
  { ...createMockBase(5002, 'e5-2'), flow_id: 5, source_node_key: 'approval-1', target_node_key: 'form-it', label: 'Aprovar' },
  { ...createMockBase(5003, 'e5-3'), flow_id: 5, source_node_key: 'form-it', target_node_key: 'end', label: 'Finalizar Configuração' }
];