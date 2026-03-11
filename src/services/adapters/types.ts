// filename: src/services/adapters/types.ts
import { Flow, FlowNode, FlowEdge, Field, Process, ProcessHistory, ProcessComment, ProcessDocument, User } from '@/models';

// --- UI SPECIFIC TYPES (Parsed JSON) ---

export interface FieldUI extends Field {
  id: string;
  options?: string[];
  summaryConfigs?: any[];
  validations?: any;
  visibilityCondition?: any;
}

// --- FLOW TYPES ---

export interface FlowNodeDetailed extends Pick<FlowNode, 'id' | 'uid' | 'type' | 'label' | 'position_x' | 'position_y' | 'assignment_type' | 'assignee_id' | 'dept_id' | 'role_id' | 'decision_mode' | 'require_pin' | 'instructions' | 'target_flow_id'> {
  node_key: string;
  fields: FieldUI[];
}

export interface FlowDetailed extends Pick<Flow, 'id' | 'uid' | 'sid' | 'name' | 'description' | 'version' | 'is_public' | 'status'> {
  nodes: FlowNodeDetailed[];
  edges: Pick<FlowEdge, 'id' | 'uid' | 'source_node_key' | 'target_node_key' | 'label' | 'rule_config'>[];
}

export interface FlowUpsertInput {
  name: string;
  description?: string;
  is_public: boolean;
  nodes: Omit<FlowNodeDetailed, 'id' | 'uid'>[];
  edges: Omit<FlowEdge, 'id' | 'uid' | 'flow_id' | 'status' | 'created_by' | 'created_in' | 'created_at' | 'updated_by' | 'updated_in' | 'updated_at' | 'branch_id'>[];
}

// --- PROCESS TYPES ---

export interface ProcessDetailed extends Pick<Process, 'id' | 'uid' | 'sid' | 'status' | 'created_at'> {
  flow_uid: string;
  flow: Pick<Flow, 'name' | 'version'> & {
    nodes: (Pick<FlowNode, 'node_key' | 'type' | 'label'> & { fields?: FieldUI[] })[];
  };
  current_node: Pick<FlowNode, 'node_key' | 'label' | 'type'>;
  creator: Pick<User, 'id' | 'name' | 'surname' | 'mail'>;
  formData: Record<string, any>;
  history: Pick<ProcessHistory, 'id' | 'node_label' | 'action_label' | 'user_name' | 'timestamp' | 'comment' | 'data_snapshot'>[];
  comments: Pick<ProcessComment, 'id' | 'user_name' | 'text' | 'timestamp'>[];
  documents: Pick<ProcessDocument, 'id' | 'name' | 'type' | 'size' | 'uploaded_by' | 'timestamp'>[];
  assigned_to?: string | null;
  execution_status?: 'pending' | 'executing';
}

export interface ProcessUpdateInput {
  status?: number;
  node_key?: string;
  formData?: Record<string, any>;
  action_label?: string;
  comment?: string;
}