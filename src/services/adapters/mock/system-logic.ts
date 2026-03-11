import { MockState } from './types';
import { AIConfig } from '@/models';
import { createMockBase } from '../mock-data/utils';

export const SystemLogic = {
  async getAIConfigs(state: MockState) {
    return state.aiConfigs || [];
  },

  async upsertAIConfig(state: MockState, data: Partial<AIConfig>) {
    const configs = state.aiConfigs || [];
    const idx = configs.findIndex(c => c.uid === data.uid);
    if (idx >= 0) {
      configs[idx] = { ...configs[idx], ...data } as AIConfig;
    } else {
      configs.push({ 
        ...createMockBase(Date.now(), data.uid || crypto.randomUUID()), 
        ...data 
      } as AIConfig);
    }
    state.aiConfigs = configs;
  },

  async deleteAIConfig(state: MockState, uid: string) {
    state.aiConfigs = (state.aiConfigs || []).filter(c => c.uid !== uid);
  },

  async getResources(state: MockState) {
    return state.resources || [];
  },

  async getNotifications(state: MockState, userUid: string, deptId?: string, roleId?: string) {
    const notifications = Array.isArray(state.notifications) ? state.notifications : [];
    
    return notifications.filter(n => {
      if (!n) return false;
      
      // Se for para um utilizador específico
      if (n.target_user_uid && n.target_user_uid === userUid) return true;
      
      // Se for para um departamento
      if (n.target_dept_id && deptId && n.target_dept_id === deptId) {
        // Se também exigir perfil
        if (n.target_role_id && roleId) return n.target_role_id === roleId;
        return true;
      }

      // Se for apenas para um perfil global
      if (n.target_role_id && !n.target_dept_id && roleId && n.target_role_id === roleId) return true;

      return false;
    });
  },

  async markNotificationAsRead(state: MockState, uid: string) {
    const notifications = state.notifications || [];
    const idx = notifications.findIndex(n => n.uid === uid);
    if (idx >= 0) notifications[idx].read = true;
  }
};