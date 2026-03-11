import { MockState } from './types';
import { User, Utente, Office } from '@/models';
import { createMockBase } from '../mock-data/utils';

export const IdentityLogic = {
  async getUsers(state: MockState) {
    return state.users;
  },

  async createUser(state: MockState, data: Partial<User>) {
    const user = { 
      ...createMockBase(Date.now(), data.uid || `u-${Date.now()}`), 
      ...data 
    } as User;
    state.users.push(user);
    return { uid: user.uid };
  },

  async updateUser(state: MockState, uid: string, data: Partial<User>) {
    const idx = state.users.findIndex(u => u.uid === uid);
    if (idx >= 0) {
      state.users[idx] = { ...state.users[idx], ...data };
    }
  },

  async getUtentes(state: MockState) {
    return state.utentes.map(u => ({
      ...u,
      has_portal_access: state.users.some(user => user.uid === u.uid && user.type === 3)
    }));
  },

  async createUtente(state: MockState, data: Partial<Utente>, createPortalUser = false) {
    const uid = data.uid || `ut-${Date.now()}`;
    const utente = { ...createMockBase(Date.now(), uid), ...data } as Utente;
    state.utentes.push(utente);
    
    if (createPortalUser) {
      const user: User = {
        ...createMockBase(Date.now(), uid),
        name: utente.name,
        surname: utente.surname,
        mail: utente.mail,
        type: 3,
        status: 1,
        assigns: []
      };
      state.users.push(user);
    }
    return { uid };
  },

  async updateUtente(state: MockState, uid: string, data: Partial<Utente>) {
    const idx = state.utentes.findIndex(u => u.uid === uid);
    if (idx >= 0) {
      state.utentes[idx] = { ...state.utentes[idx], ...data };
    }
  },

  async generatePortalUser(state: MockState, utenteUid: string) {
    const utente = state.utentes.find(u => u.uid === utenteUid);
    if (!utente || state.users.some(u => u.uid === utenteUid)) return;
    
    const user: User = {
      ...createMockBase(Date.now(), utenteUid),
      name: utente.name,
      surname: utente.surname,
      mail: utente.mail,
      type: 3,
      status: 1,
      assigns: []
    };
    state.users.push(user);
  },

  async getRoles(state: MockState) {
    return state.roles;
  },

  async getWorkspaces(state: MockState) {
    return state.offices;
  },

  async createWorkspace(state: MockState, data: Partial<Office>) {
    const office = { 
      ...createMockBase(Date.now(), `dept-${Date.now()}`), 
      ...data 
    } as Office;
    state.offices.push(office);
    return { uid: office.uid };
  },

  async getGrants(state: MockState, userUid: string) {
    return state.grants.filter(g => g.user_uid === userUid);
  },

  async updateGrants(state: MockState, userUid: string, resourceIds: number[]) {
    state.grants = state.grants.filter(g => g.user_uid !== userUid);
    resourceIds.forEach(id => {
      state.grants.push({ 
        ...createMockBase(Date.now(), crypto.randomUUID()), 
        user_uid: userUid, 
        resource_id: id 
      } as any);
    });
  }
};