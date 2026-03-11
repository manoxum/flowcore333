import { Flow, Folder, FlowNode, FlowEdge, Field, Process, ProcessHistory, ProcessComment, ProcessDocument, User, Role, Office, AIConfig, Utente, Resource, Grant } from '@/models';
import { Notification } from '@/models/notification';

export interface MockState {
  flows: Flow[];
  folders: Folder[];
  nodes: FlowNode[];
  edges: FlowEdge[];
  fields: Field[];
  processes: Process[];
  history: ProcessHistory[];
  comments: ProcessComment[];
  documents: ProcessDocument[];
  users: User[];
  roles: Role[];
  offices: Office[];
  aiConfigs: AIConfig[];
  utentes: Utente[];
  resources: Resource[];
  grants: Grant[];
  notifications: Notification[];
}