// filename: src/models/base.ts
/**
 * Interface base que define a estrutura comum de auditoria e identificação
 * para todos os registos do sistema.
 */
export interface BaseModel {
  /** Identificador único na base de dados (pode ser string para IDs temporários de UI) */
  id: number | string;
  
  /** Identificador Único Universal (UUID) para referências externas e segurança */
  uid: string;
  
  /** Código de string opcional para identificação legível (ex: 'USR-001') */
  sid?: string;
  
  /** 
   * Estado do registo: 
   * 1: Ativo (Normal)
   * 0: Fechado/Inativo
   * 2: Pendente de Aprovação
   * -1: Eliminado logicamente
   */
  status: number;
  
  /** ID do utilizador que criou o registo */
  created_by: number;
  
  /** ID do contexto/workspace onde o registo foi criado */
  created_in: number;
  
  /** Timestamp (milissegundos) do momento da criação */
  created_at: number;
  
  /** ID do último utilizador que modificou o registo */
  updated_by: number;
  
  /** ID do contexto/workspace onde ocorreu a última atualização */
  updated_in: number;
  
  /** Timestamp (milissegundos) da última modificação */
  updated_at: number;
  
  /** ID da instância SaaS (Tenant) a que o registo pertence */
  branch_id: number;
}