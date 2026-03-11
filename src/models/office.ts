// filename: src/models/office.ts
import { BaseModel } from './base';

/**
 * Representa uma unidade organizacional, departamento ou workspace físico/lógico.
 */
export interface Office extends BaseModel {
  /** Nome completo da unidade (ex: 'Departamento Financeiro') */
  name: string;
  
  /** Sigla ou código curto da unidade (ex: 'FIN') */
  code: string;
  
  /** Descrição das funções ou âmbito da unidade */
  description?: string;
}