import { Process, ProcessComment } from '@/models';
import { ProcessDetailed, ProcessUpdateInput } from '../types';

export interface IProcessDomain {
  getProcesses(): Promise<Process[]>;
  getProcess(uid: string): Promise<ProcessDetailed | null>;
  createProcess(flowUid: string, creatorId: number | string, initialData?: Record<string, any>): Promise<Pick<Process, 'uid'>>;
  updateProcessStatus(uid: string, data: ProcessUpdateInput): Promise<void>;
  addComment(processUid: string, text: string, userName: string): Promise<Pick<ProcessComment, 'id' | 'user_name' | 'text' | 'timestamp'>>;
  claimTask(processUid: string, userUid: string): Promise<void>;
}