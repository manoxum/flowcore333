import { Flow, Folder } from '@/models';
import { FlowDetailed, FlowUpsertInput } from '../types';

export interface IFlowDomain {
  getFlows(): Promise<Flow[]>;
  getFlow(uid: string): Promise<FlowDetailed | null>;
  upsertFlow(uid: string, data: FlowUpsertInput): Promise<Pick<Flow, 'uid' | 'name'>>;
  deleteFlow(uid: string): Promise<void>;
  getFolders(): Promise<Folder[]>;
  createFolder(name: string): Promise<Folder>;
  deleteFolder(uid: string): Promise<void>;
}