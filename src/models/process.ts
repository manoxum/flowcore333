// filename: src/models/process.ts
import { BaseModel } from './base';
import { Flow, FlowNode } from './flow';
import { User } from './user';

/**
 * Registo histórico de uma transição ou ação efetuada numa instância de processo.
 */
export interface ProcessHistory extends BaseModel {
  process_id: number | string;
  node_label: string;
  action_label: string;
  user_name: string;
  timestamp: string;
  comment?: string;
  /** Snapshot dos dados do formulário no momento desta ação */
  data_snapshot?: string;
}

/**
 * Comentário ou nota de discussão adicionada por um utilizador a um processo.
 */
export interface ProcessComment extends BaseModel {
  process_id: number | string;
  user_name: string;
  text: string;
  timestamp: string;
}

/**
 * Referência a um documento ou anexo carregado durante a execução do processo.
 */
export interface ProcessDocument extends BaseModel {
  process_id: number | string;
  name: string;
  type: string;
  size: string;
  uploaded_by: string;
  timestamp: string;
}

/**
 * Instância ativa ou concluída de um fluxo de trabalho.
 */
export interface Process extends BaseModel {
  flow_id: number | string;
  creator_id: number | string;
  current_node_key: string;
  form_data?: string;
  
  /** UID do utilizador que assumiu ou recebeu a tarefa */
  assigned_to?: string | null;
  
  /** Estado interno de execução: 'pending' | 'executing' */
  execution_status?: 'pending' | 'executing';
  
  // Detailed fields for UI usage (Optional as they are joined by adapters)
  flow?: Pick<Flow, 'uid' | 'name' | 'version'> & { nodes: any[] };
  current_node?: Pick<FlowNode, 'node_key' | 'label' | 'type'>;
  creator?: Pick<User, 'id' | 'name' | 'surname' | 'mail'>;
  history?: ProcessHistory[];
  comments?: ProcessComment[];
  documents?: ProcessDocument[];
}