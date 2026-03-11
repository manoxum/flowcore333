// filename: src/models/notification.ts
import { BaseModel } from './base';

export interface Notification extends BaseModel {
  title: string;
  description: string;
  type: 'info' | 'success' | 'warning' | 'error';
  time: string;
  read: boolean;
  
  // Alvos da notificação (para filtragem)
  target_user_uid?: string;
  target_dept_id?: string;
  target_role_id?: string;
  
  // Link para ação
  process_uid?: string;
}