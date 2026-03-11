// filename: src/models/user.ts
import { BaseModel } from './base';

/**
 * Representa a atribuição (Assign) de um utilizador a um departamento com um perfil específico.
 */
export interface Assign {
  /** ID do departamento/workspace */
  dept_id: string;
  /** Nome do departamento (para exibição rápida) */
  dept_name?: string;
  /** ID do perfil/role neste departamento */
  role_id: string;
  /** Nome do perfil (para exibição rápida) */
  role_name?: string;
  /** Indica se esta é a atribuição preferencial para login */
  is_default?: boolean;
}

/**
 * Representa um utilizador do sistema.
 */
export interface User extends BaseModel {
  name: string;
  surname?: string;
  mail: string;
  /** 
   * 1: Master, 2: Standard, 3: Utente
   */
  type: number;
  nickname?: string;
  avatar?: string;
  
  /** Lista de atribuições de departamento e perfil */
  assigns?: Assign[];
}