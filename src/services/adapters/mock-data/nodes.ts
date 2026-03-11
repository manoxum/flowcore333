// filename: src/services/adapters/mock-data/nodes.ts
import { createMockBase } from './utils';

export const initialNodes: any[] = [
  // Flow 1: Reembolso de Despesas
  { ...createMockBase(101, 'n1-start', 'START'), flow_id: 1, node_key: 'start', type: 'start', position_x: 400, position_y: 0, label: 'Início' },
  { ...createMockBase(102, 'n1-form', 'FORM'), flow_id: 1, node_key: 'form-1', type: 'form', position_x: 400, position_y: 150, label: 'Detalhes da Despesa' },
  { ...createMockBase(103, 'n1-approval', 'APPR'), flow_id: 1, node_key: 'approval-1', type: 'approval', position_x: 400, position_y: 300, label: 'Validar Fatura', assignment_type: '5', role_id: 'r-2' },
  { ...createMockBase(104, 'n1-end', 'END'), flow_id: 1, node_key: 'end', type: 'end', position_x: 400, position_y: 450, label: 'Reembolsado' },

  // Flow 2: Pedido de Férias
  { ...createMockBase(201, 'n2-start', 'START'), flow_id: 2, node_key: 'start', type: 'start', position_x: 400, position_y: 0, label: 'Início' },
  { ...createMockBase(202, 'n2-form', 'FORM'), flow_id: 2, node_key: 'form-1', type: 'form', position_x: 400, position_y: 150, label: 'Datas de Ausência' },
  { ...createMockBase(203, 'n2-approval', 'APPR'), flow_id: 2, node_key: 'approval-1', type: 'approval', position_x: 400, position_y: 300, label: 'Aprovar Férias', assignment_type: '5', role_id: 'r-1' },
  { ...createMockBase(204, 'n2-end', 'END'), flow_id: 2, node_key: 'end', type: 'end', position_x: 400, position_y: 450, label: 'Registado' },

  // Flow 5: Requisição de Hardware
  { ...createMockBase(501, 'n5-start', 'START'), flow_id: 5, node_key: 'start', type: 'start', position_x: 400, position_y: 0, label: 'Pedido de Equipamento' },
  { ...createMockBase(502, 'n5-approval', 'APPR'), flow_id: 5, node_key: 'approval-1', type: 'approval', position_x: 400, position_y: 150, label: 'Aprovação Gestor', assignment_type: '4', role_id: 'r-2' },
  { ...createMockBase(503, 'n5-form', 'FORM'), flow_id: 5, node_key: 'form-it', type: 'form', position_x: 400, position_y: 300, label: 'Configuração IT', assignment_type: '3', dept_id: 'fld-it' },
  { ...createMockBase(504, 'n5-end', 'END'), flow_id: 5, node_key: 'end', type: 'end', position_x: 400, position_y: 450, label: 'Entregue' }
];