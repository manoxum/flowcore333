// filename: src/models/role.ts
import { BaseModel } from './base';

/**
 * Define um conjunto de permissões e níveis de acesso (Perfil).
 */
export interface Role extends BaseModel {
  /** Nome descritivo do perfil (ex: 'Gestor de RH') */
  name: string;
  
  /** Código interno único para lógica de permissões (ex: 'ROLE_MANAGER') */
  code: string;
  
  /** Explicação detalhada das responsabilidades deste perfil */
  description?: string;
  
  /** Lista de strings representando as chaves de acesso permitidas (ACL) */
  access: string[];
}