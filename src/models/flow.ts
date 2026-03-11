import { BaseModel } from './base';

export type FieldWidth = '1/5' | '1/4' | '1/3' | '1/2' | '3/4' | '4/5' | 'full';

export interface SummaryConfig {
  fieldId: string;
  operation: 'sum' | 'avg' | 'count' | 'count-distinct' | 'min' | 'max';
}

export interface NodeData {
  label: string;
  // Configurações de Atribuição (Responsabilidade)
  assignmentType?: string; // 1: Utente, 2: Users, 3: Depts, 4: Roles, 5: Dept:Role
  assigneeId?: string | string[];
  deptId?: string | string[];
  roleId?: string | string[];
  deptRoleCombos?: Array<{ deptId: string; roleId: string }>;
  
  // Propriedades temporárias de UI
  _tempDept?: string;
  _tempRole?: string;

  // Configurações de Estado
  possibleStates?: string[]; // Declarados no Início
  stateUpdateMode?: 'none' | 'auto' | 'user';
  targetState?: string; // Estado para o qual o fluxo transita nesta etapa

  // Configurações de Decisão
  decisionMode?: 'manual' | 'auto';
  selectionMode?: 'one' | 'several' | 'all';
  
  // Configurações de Aprovação
  requirePin?: boolean;
  instructions?: string;
  returnNodes?: string[]; // IDs de nós para onde se pode retroceder

  // Configurações de Merge
  mergeConfig?: {
    waitRule: 'all' | 'first' | 'groups';
    waitGroups?: Array<{ id: string; nodeIds: string[] }>;
    resolutions: Record<string, string>; // Resolução de conflitos de nomes
    mappings: Array<{ sourceId: string; targetLabel: string }>;
    formulas: Array<{ id: string; label: string; formula: string; type: string }>;
  };

  // Configurações de Sub-fluxo
  target_flow_id?: number;
  subflowMappings?: Array<{ 
    targetFieldId: string; 
    sourceVarId?: string; 
    formula?: string;
    mode: 'direct' | 'calculated'
  }>;

  // Configurações de Fim / Retorno
  returns?: string[]; // Variáveis expostas ao super-fluxo
  completionLogic?: any; // Logic Builder para Sucesso/Falha

  // Configurações de Documento
  docConfig?: {
    type: 'pdf' | 'excel' | 'word';
    template?: string;
    sourceTableId?: string; // Para Excel
  };

  config?: {
    fields: Field[];
  };
  
  // Metadados de IA
  isAiProposed?: boolean;
}

export interface Field extends Partial<BaseModel> {
  id: string;
  node_id?: string;
  label: string;
  type: string;
  width?: FieldWidth;
  required?: boolean;
  requiredCondition?: any; // Logic Builder
  helpText?: string;
  options?: any;
  formula?: string;
  formulaReturnType?: 'integer' | 'decimal' | 'currency' | 'timestamp' | 'date' | 'interval';
  parentId?: string;
  isMultiple?: boolean;
  currencyCode?: string;
  customSymbol?: string;
  uuidAutoGenerate?: boolean;
  pattern?: string; // Regexp
  normalize?: boolean;
  allowedExtensions?: string[];
  isMultipleUpload?: boolean;
  summaryConfigs?: any;
  validations?: any; // Validator Builder
  visibilityCondition?: any; // Logic Builder
}

export interface FlowNode extends BaseModel {
  flow_id: number;
  node_key: string;
  type: string;
  position_x: number;
  position_y: number;
  label: string;
  data: NodeData;
  // Campos de API/Database
  assignment_type?: string;
  assignee_id?: string;
  dept_id?: string;
  role_id?: string;
  decision_mode?: string;
  require_pin?: boolean;
  instructions?: string;
  target_flow_id?: number;
}

export interface FlowEdge extends BaseModel {
  flow_id: number;
  source_node_key: string;
  target_node_key: string;
  label?: string;
  source: string;
  target: string;
  rule_config?: string;
  data?: {
    rule?: any; // Logic Builder para ativação da saída
  };
}

export interface Flow extends BaseModel {
  name: string;
  description?: string;
  version: number;
  is_public: boolean;
  folder_uid?: string;
}