import { User, Utente, Role, Office, Grant } from '@/models';

export interface IIdentityDomain {
  getUsers(): Promise<User[]>;
  createUser(data: Partial<User>): Promise<Pick<User, 'uid'>>;
  updateUser(uid: string, data: Partial<User>): Promise<void>;
  getUtentes(): Promise<Utente[]>;
  createUtente(data: Partial<Utente>, createPortalUser?: boolean): Promise<Pick<Utente, 'uid'>>;
  updateUtente(uid: string, data: Partial<Utente>): Promise<void>;
  generatePortalUser(utenteUid: string): Promise<void>;
  getRoles(): Promise<Role[]>;
  getWorkspaces(): Promise<Office[]>;
  createWorkspace(data: Partial<Office>): Promise<Pick<Office, 'uid'>>;
  getGrants(userUid: string): Promise<Grant[]>;
  updateGrants(userUid: string, resourceIds: number[]): Promise<void>;
}