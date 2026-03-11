// filename: src/services/adapters/mock-data/fields.ts
import { createMockBase } from './utils';

export const initialFields: any[] = [
  // Flow 1 – form-1 (Reembolso)
  { ...createMockBase(3001, 'f1-1'), node_id: 'form-1', label: 'Valor Total', type: 'currency', currencyCode: 'EUR', width: '1/2', required: true },
  { ...createMockBase(3002, 'f1-2'), node_id: 'form-1', label: 'Categoria', type: 'select', options: JSON.stringify(['Viagem', 'Alimentação', 'Outros']), width: '1/2' },
  { ...createMockBase(3003, 'f1-3'), node_id: 'form-1', label: 'Data', type: 'date', width: '1/2', required: true },
  { ...createMockBase(3004, 'f1-4'), node_id: 'form-1', label: 'Descrição', type: 'textarea', width: 'full' },

  // Flow 2 – form-1 (Férias)
  { ...createMockBase(3101, 'f2-1'), node_id: 'form-1', label: 'Data Início', type: 'date', width: '1/2', required: true },
  { ...createMockBase(3102, 'f2-2'), node_id: 'form-1', label: 'Data Fim', type: 'date', width: '1/2', required: true },
  { ...createMockBase(3103, 'f2-3'), node_id: 'form-1', label: 'Motivo', type: 'text', width: 'full' },

  // Flow 5 – Início (start) (Hardware)
  { ...createMockBase(5001, 'f5-start-1'), node_id: 'start', label: 'Tipo de Equipamento', type: 'select', options: JSON.stringify(['Laptop Pro', 'Monitor 27"', 'Smartphone', 'Teclado Mecânico']), width: '1/2', required: true },
  { ...createMockBase(5002, 'f5-start-2'), node_id: 'start', label: 'Urgência', type: 'radio', options: JSON.stringify(['Baixa', 'Média', 'Alta']), width: '1/2', required: true },
  
  // TABELA DINÂMICA: Lista de Material
  { ...createMockBase(5003, 'f5-table-mat'), node_id: 'start', label: 'Lista de Material', type: 'table', width: 'full' },
  { ...createMockBase(5004, 'f5-mat-1'), node_id: 'start', parentId: 'f5-table-mat', label: 'Produto', type: 'text', required: true },
  { ...createMockBase(5005, 'f5-mat-2'), node_id: 'start', parentId: 'f5-table-mat', label: 'Quantidade', type: 'integer', required: true },
  { ...createMockBase(5006, 'f5-mat-3'), node_id: 'start', parentId: 'f5-table-mat', label: 'Preço Unitário', type: 'currency', currencyCode: 'EUR', required: true },

  { ...createMockBase(5007, 'f5-start-3'), node_id: 'start', label: 'Justificação do Pedido', type: 'textarea', width: 'full', required: true },

  // Flow 5 – Configuração IT (form-it)
  { ...createMockBase(5101, 'f5-it-1'), node_id: 'form-it', label: 'Número de Série', type: 'text', width: '1/2', required: true },
  { ...createMockBase(5102, 'f5-it-2'), node_id: 'form-it', label: 'Data de Entrega Prevista', type: 'date', width: '1/2' }
];