// filename: src/services/adapters/mock.ts
import { IDataAdapter } from './interface';
import { Flow, Process, User, Role, Office, ProcessComment, AIConfig, Folder, Utente, Resource, Grant } from '@/models';
import { Notification } from '@/models/notification';
import { FlowDetailed, FlowUpsertInput, ProcessDetailed, ProcessUpdateInput } from './types';
import { MockState } from './mock/types';
import { FlowLogic } from './mock/flow-logic';
import { ProcessLogic } from './mock/process-logic';
import { IdentityLogic } from './mock/identity-logic';
import { SystemLogic } from './mock/system-logic';
import { 
  initialUsers, initialOffices, initialRoles, initialFlows, 
  initialNodes, initialEdges, initialFields, initialProcesses, 
  initialProcessHistory, initialFolders, initialAIConfigs, 
  initialUtentes, createMockBase 
} from './mock-data';
import { initialResources } from './mock-data/resources';

const STORAGE_KEY = 'flowcore_premium_v12';

export class MockDataAdapter implements IDataAdapter {
  private state: MockState;

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const defaultState: MockState = {
      flows: initialFlows,
      folders: initialFolders,
      nodes: initialNodes,
      edges: initialEdges,
      fields: initialFields,
      processes: initialProcesses as any,
      history: initialProcessHistory,
      comments: [],
      documents: [],
      users: initialUsers,
      roles: initialRoles,
      offices: initialOffices,
      aiConfigs: initialAIConfigs,
      utentes: initialUtentes,
      resources: initialResources,
      grants: [{ ...createMockBase(1, 'g-1'), user_uid: 'u-admin', resource_id: 9 } as any],
      notifications: []
    };

    if (saved) {
      // Fazemos merge para garantir que novas chaves (como notificações) existam
      this.state = { ...defaultState, ...JSON.parse(saved) };
    } else {
      this.state = defaultState;
      this.save();
    }
  }

  private save() { 
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); 
  }

  // --- FLOW DOMAIN ---
  async getFlows() { return FlowLogic.getFlows(this.state); }
  async getFlow(uid: string) { return FlowLogic.getFlow(this.state, uid); }
  async upsertFlow(uid: string, data: FlowUpsertInput) {
    const res = await FlowLogic.upsertFlow(this.state, uid, data);
    this.save();
    return res;
  }
  async deleteFlow(uid: string) {
    await FlowLogic.deleteFlow(this.state, uid);
    this.save();
  }
  async getFolders() { return FlowLogic.getFolders(this.state); }
  async createFolder(name: string) {
    const res = await FlowLogic.createFolder(this.state, name);
    this.save();
    return res;
  }
  async deleteFolder(uid: string) {
    await FlowLogic.deleteFolder(this.state, uid);
    this.save();
  }

  // --- PROCESS DOMAIN ---
  async getProcesses() { return ProcessLogic.getProcesses(this.state); }
  async getProcess(uid: string) { return ProcessLogic.getProcess(this.state, uid); }
  async createProcess(flowUid: string, creatorId: number | string, initialData?: Record<string, any>) {
    const res = await ProcessLogic.createProcess(this.state, flowUid, creatorId, initialData);
    this.save();
    return res;
  }
  async updateProcessStatus(uid: string, data: ProcessUpdateInput) {
    await ProcessLogic.updateProcessStatus(this.state, uid, data);
    this.save();
  }
  async claimTask(processUid: string, userUid: string) {
    await ProcessLogic.claimTask(this.state, processUid, userUid);
    this.save();
  }
  async addComment(processUid: string, text: string, userName: string) {
    const res = await ProcessLogic.addComment(this.state, processUid, text, userName);
    this.save();
    return res;
  }

  // --- IDENTITY DOMAIN ---
  async getUsers() { return IdentityLogic.getUsers(this.state); }
  async createUser(data: Partial<User>) {
    const res = await IdentityLogic.createUser(this.state, data);
    this.save();
    return res;
  }
  async updateUser(uid: string, data: Partial<User>) {
    await IdentityLogic.updateUser(this.state, uid, data);
    this.save();
  }
  async getUtentes() { return IdentityLogic.getUtentes(this.state); }
  async createUtente(data: Partial<Utente>, createPortalUser = false) {
    const res = await IdentityLogic.createUtente(this.state, data, createPortalUser);
    this.save();
    return res;
  }
  async updateUtente(uid: string, data: Partial<Utente>) {
    await IdentityLogic.updateUtente(this.state, uid, data);
    this.save();
  }
  async generatePortalUser(utenteUid: string) {
    await IdentityLogic.generatePortalUser(this.state, utenteUid);
    this.save();
  }
  async getRoles() { return IdentityLogic.getRoles(this.state); }
  async getWorkspaces() { return IdentityLogic.getWorkspaces(this.state); }
  async createWorkspace(data: Partial<Office>) {
    const res = await IdentityLogic.createWorkspace(this.state, data);
    this.save();
    return res;
  }
  async getGrants(userUid: string) { return IdentityLogic.getGrants(this.state, userUid); }
  async updateGrants(userUid: string, resourceIds: number[]) {
    await IdentityLogic.updateGrants(this.state, userUid, resourceIds);
    this.save();
  }

  // --- SYSTEM DOMAIN ---
  async getAIConfigs() { return SystemLogic.getAIConfigs(this.state); }
  async upsertAIConfig(data: Partial<AIConfig>) {
    await SystemLogic.upsertAIConfig(this.state, data);
    this.save();
  }
  async deleteAIConfig(uid: string) {
    await SystemLogic.deleteAIConfig(this.state, uid);
    this.save();
  }
  async getResources() { return SystemLogic.getResources(this.state); }
  async getNotifications(userUid: string, deptId?: string, roleId?: string) {
    return SystemLogic.getNotifications(this.state, userUid, deptId, roleId);
  }
  async markNotificationAsRead(uid: string) {
    await SystemLogic.markNotificationAsRead(this.state, uid);
    this.save();
  }
}