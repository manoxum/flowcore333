// filename: src/models/auth.ts
import { BaseModel } from './base';

/**
 * Representa um recurso estático do sistema (ex: 'flows.create', 'users.manage').
 * Agora herda de BaseModel para incluir ID, UID e Status.
 */
export interface Resource extends BaseModel {
  code: string;
  name: string;
  description: string;
  category: 'workflow' | 'admin' | 'system' | 'portal';
}

/**
 * Vincula um utilizador a um recurso específico.
 * Referencia o recurso através do seu ID numérico.
 */
export interface Grant extends BaseModel {
  user_uid: string;
  resource_id: number;
}