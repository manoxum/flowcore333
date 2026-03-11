// filename: src/services/adapters/mock-data/flows.ts
import { Flow } from '@/models';
import { createMockBase } from './utils';

export const initialFlows: Flow[] = [
  { ...createMockBase(1, 'flow-expense', 'EXP'), name: 'Reembolso de Despesas', description: 'Fluxo linear simples de aprovação financeira.', version: 1, is_public: true, folder_uid: 'fld-fin' },
  { ...createMockBase(2, 'flow-vacation', 'VAC'), name: 'Pedido de Férias', description: 'Processo básico de registo de ausências com aprovação.', version: 1, is_public: true, folder_uid: 'fld-rh' },
  { ...createMockBase(3, 'flow-it-support', 'ITS'), name: 'Suporte Técnico IT', description: 'Fluxo com decisão manual (aprovar/rejeitar).', version: 1, is_public: true, folder_uid: 'fld-it' },
  { ...createMockBase(4, 'flow-onboarding', 'ONB'), name: 'Onboarding de Colaborador', description: 'Fluxo global de boas-vindas (sem pasta definida).', version: 1, is_public: true },
  { ...createMockBase(5, 'flow-hardware', 'HW'), name: 'Requisição de Hardware', description: 'Pedido de equipamento com formulário inicial e configuração técnica.', version: 1, is_public: true, folder_uid: 'fld-it' }
];