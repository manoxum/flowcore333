// filename: src/models/folder.ts
import { BaseModel } from './base';

/**
 * Representa uma pasta ou categoria para organização lógica de fluxos.
 */
export interface Folder extends BaseModel {
  /** Nome visível da pasta */
  name: string;
  
  /** Cor hexadecimal ou classe Tailwind para identificação visual */
  color?: string;
  
  /** Nome do ícone (Lucide) associado */
  icon?: string;
}