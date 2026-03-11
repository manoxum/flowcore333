// filename: src/services/adapters/service.ts
import { IDataAdapter } from './interface';
import { Flow, Process, User, Role, Office, ProcessComment, AIConfig, Folder, Utente, Resource, Grant } from '@/models';
import { Notification } from '@/models/notification';
import { FlowDetailed, FlowUpsertInput, ProcessDetailed, ProcessUpdateInput } from './types';
import { ApolloClient, gql } from '@apollo/client';

export class ServiceDataAdapter implements IDataAdapter {
  constructor(private client: ApolloClient<any>) {}

  async getFlows(): Promise<Flow[]> {
    const { data } = await this.client.query({ 
      query: gql`query { flows { id uid sid name description version is_public status created_at } }`,
      fetchPolicy: 'network-only'
    });
    return data.flows;
  }

  async getFlow(uid: string): Promise<FlowDetailed | null> {
    const { data } = await this.client.query({ 
      query: gql`
        query GetFlow($uid: String!) { 
          flow: findFirstFlow(where: { uid: { equals: $uid } }) { 
            id uid sid name description version is_public status 
            nodes { 
              id uid node_key type label position_x position_y 
              assignment_type assignee_id dept_id role_id 
              decision_mode require_pin instructions
              fields { id label type width required helpText options formula parentId isMultiple currencyCode customSymbol uuidAutoGenerate summaryConfigs validations visibilityCondition }
            } 
            edges { id uid source_node_key target_node_key label rule_config } 
          } 
        }
      `, 
      variables: { uid } 
    });
    return data.flow;
  }

  async upsertFlow(uid: string, input: FlowUpsertInput): Promise<Pick<Flow, 'uid' | 'name'>> {
    const { data } = await this.client.mutate({ 
      mutation: gql`mutation($uid: String!, $data: FlowUpsertInput!) { upsertFlow(uid: $uid, data: $data) { uid name } }`, 
      variables: { uid, data: input } 
    });
    return data.upsertFlow;
  }

  async deleteFlow(uid: string): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!) { deleteOneFlow(where: { uid: $uid }) { uid } }`, variables: { uid } });
  }

  async getFolders(): Promise<Folder[]> {
    const { data } = await this.client.query({ query: gql`query { folders: findManyFolder { id uid name status created_at } }`, fetchPolicy: 'network-only' });
    return data.folders;
  }

  async createFolder(name: string): Promise<Folder> {
    const { data } = await this.client.mutate({ mutation: gql`mutation($name: String!) { createOneFolder(data: { name: $name, status: 1 }) { id uid name status created_at } }`, variables: { name } });
    return data.createOneFolder;
  }

  async deleteFolder(uid: string): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!) { deleteOneFolder(where: { uid: $uid }) { uid } }`, variables: { uid } });
  }

  async getProcesses(): Promise<Process[]> {
    const { data } = await this.client.query({ query: gql`query { processes { id uid sid status created_at flow { name version } current_node { label type } creator { name } } }`, fetchPolicy: 'network-only' });
    return data.processes;
  }

  async getProcess(uid: string): Promise<ProcessDetailed | null> {
    const { data } = await this.client.query({ 
      query: gql`
        query GetProcess($uid: String!) { 
          process: findFirstProcess(where: { uid: { equals: $uid } }) { 
            id uid sid status created_at formData
            flow { 
              name version 
              nodes { 
                node_key type label 
                fields { id label type }
              } 
            } 
            current_node { node_key label type }
            creator { id name surname mail } 
            history { id node_label action_label user_name timestamp comment data_snapshot } 
            comments { id user_name text timestamp } 
            documents { id name type size uploaded_by timestamp } 
            assigned_to
            execution_status
          } 
        }
      `, 
      variables: { uid } 
    });
    return data.process;
  }

  async createProcess(flowUid: string, creatorId: number | string, initialData?: Record<string, any>): Promise<Pick<Process, 'uid'>> {
    const { data } = await this.client.mutate({ mutation: gql`mutation($flowUid: String!, $creatorId: Int!, $initialData: JSON) { createProcess(flowUid: $flowUid, creatorId: $creatorId, initialData: $initialData) { uid } }`, variables: { flowUid, creatorId: Number(creatorId), initialData } });
    return data.createProcess;
  }

  async updateProcessStatus(uid: string, input: ProcessUpdateInput): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!, $data: ProcessUpdateInput!) { updateProcess(uid: $uid, data: $data) { uid } }`, variables: { uid, data: input } });
  }

  async addComment(processUid: string, text: string, userName: string): Promise<Pick<ProcessComment, 'id' | 'user_name' | 'text' | 'timestamp'>> {
    const { data } = await this.client.mutate({ mutation: gql`mutation($processUid: String!, $text: String!, $userName: String!) { addComment(processUid: $processUid, text: $text, userName: $userName) { id user_name text timestamp } }`, variables: { processUid, text, userName } });
    return data.addComment;
  }

  async claimTask(processUid: string, userUid: string): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($processUid: String!, $userUid: String!) { claimTask(processUid: $processUid, userUid: $userUid) { uid } }`, variables: { processUid, userUid } });
  }

  async getUsers(): Promise<User[]> {
    const { data } = await this.client.query({ query: gql`query { users: findManyUser { id uid name surname mail type status assigns } }` });
    return data.users;
  }

  async createUser(userData: Partial<User>): Promise<Pick<User, 'uid'>> {
    const { data } = await this.client.mutate({ mutation: gql`mutation($data: UserCreateInput!) { createOneUser(data: $data) { uid } }`, variables: { data: userData } });
    return data.createOneUser;
  }

  async updateUser(uid: string, userData: Partial<User>): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!, $data: UserUpdateInput!) { updateOneUser(where: { uid: $uid }, data: $data) { uid } }`, variables: { uid, data: userData } });
  }

  async getUtentes(): Promise<Utente[]> {
    const { data } = await this.client.query({ query: gql`query { utentes: findManyUtente { id uid name surname mail phone nif status created_at } }` });
    return data.utentes;
  }

  async createUtente(utenteData: Partial<Utente>, createPortalUser = false): Promise<Pick<Utente, 'uid'>> {
    const { data } = await this.client.mutate({ mutation: gql`mutation($data: UtenteCreateInput!, $createPortalUser: Boolean) { createUtente(data: $data, createPortalUser: $createPortalUser) { uid } }`, variables: { data: utenteData, createPortalUser } });
    return data.createUtente;
  }

  async updateUtente(uid: string, utenteData: Partial<Utente>): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!, $data: UtenteUpdateInput!) { updateOneUtente(where: { uid: $uid }, data: $data) { uid } }`, variables: { uid, data: utenteData } });
  }

  async generatePortalUser(utenteUid: string): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!) { generatePortalUser(utenteUid: $uid) { uid } }`, variables: { uid: utenteUid } });
  }

  async getRoles(): Promise<Role[]> {
    const { data } = await this.client.query({ query: gql`query { roles: findManyRole { id uid name code status access } }` });
    return data.roles;
  }

  async getWorkspaces(): Promise<Office[]> {
    const { data } = await this.client.query({ query: gql`query { offices: findManyOffice { id uid name code status } }` });
    return data.offices;
  }

  async createWorkspace(data: Partial<Office>): Promise<Pick<Office, 'uid'>> {
    const { data: res } = await this.client.mutate({ mutation: gql`mutation($data: OfficeCreateInput!) { createOneOffice(data: $data) { uid } }`, variables: { data } });
    return res.createOneOffice;
  }

  async getAIConfigs(): Promise<AIConfig[]> {
    const { data } = await this.client.query({ query: gql`query { aiConfigs: findManyAIConfig { id uid provider model_name api_key is_enabled priority is_local base_url status created_at } }` });
    return data.aiConfigs;
  }

  async upsertAIConfig(data: Partial<AIConfig>) {
    await this.client.mutate({ mutation: gql`mutation($data: AIConfigUpsertInput!) { upsertAIConfig(data: $data) { uid } }`, variables: { data } });
  }

  async deleteAIConfig(uid: string) {
    await this.client.mutate({ mutation: gql`mutation($uid: String!) { deleteOneAIConfig(where: { uid: $uid }) { uid } }`, variables: { uid } });
  }

  async getResources(): Promise<Resource[]> {
    const { data } = await this.client.query({ query: gql`query { resources: findManyResource { id uid code name description category status } }` });
    return data.resources;
  }

  async getGrants(userUid: string): Promise<Grant[]> {
    const { data } = await this.client.query({ query: gql`query($userUid: String!) { grants: findManyGrant(where: { user_uid: { equals: $userUid } }) { id uid user_uid resource_id status } }`, variables: { userUid } });
    return data.grants;
  }

  async updateGrants(userUid: string, resourceIds: number[]): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($userUid: String!, $resourceIds: [Int!]!) { updateGrants(userUid: $userUid, resourceIds: $resourceIds) { user_uid } }`, variables: { userUid, resourceIds } });
  }

  async getNotifications(userUid: string, deptId?: string, roleId?: string): Promise<Notification[]> {
    const { data } = await this.client.query({ 
      query: gql`query($userUid: String!, $deptId: String, $roleId: String) { notifications: getNotifications(userUid: $userUid, deptId: $deptId, roleId: $roleId) { id uid title description type time read process_uid } }`,
      variables: { userUid, deptId, roleId }
    });
    return data.notifications;
  }

  async markNotificationAsRead(uid: string): Promise<void> {
    await this.client.mutate({ mutation: gql`mutation($uid: String!) { markNotificationAsRead(uid: $uid) { uid } }`, variables: { uid } });
  }
}