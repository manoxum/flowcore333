// filename: src/models/utente.ts
import { BaseModel } from './base';

/**
 * Representa um Utente (Cidadão/Cliente) no sistema.
 * Pode ou não ter um utilizador de portal associado (mesmo UID).
 */
export interface Utente extends BaseModel {
  name: string;
  surname: string;
  mail: string;
  phone?: string;
  nif?: string;
  address?: string;
  birth_date?: string;
  
  /** Metadado para UI: indica se existe um utilizador tipo 3 com o mesmo UID */
  has_portal_access?: boolean;
}