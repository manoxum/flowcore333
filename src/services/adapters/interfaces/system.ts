import { AIConfig, Resource } from '@/models';
import { Notification } from '@/models/notification';

export interface ISystemDomain {
  getAIConfigs(): Promise<AIConfig[]>;
  upsertAIConfig(data: Partial<AIConfig>): Promise<void>;
  deleteAIConfig(uid: string): Promise<void>;
  getResources(): Promise<Resource[]>;
  
  // Notificações
  getNotifications(userUid: string, deptId?: string, roleId?: string): Promise<Notification[]>;
  markNotificationAsRead(uid: string): Promise<void>;
}