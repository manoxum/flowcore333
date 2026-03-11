// filename: src/services/adapters/mock-data/utils.ts
import { BaseModel } from '@/models';

/**
 * Gera os campos obrigatórios da BaseModel para dados mock.
 */
export const createMockBase = (id: number, uid: string, sid?: string): BaseModel => {
  const now = Date.now();
  // Subtraímos um tempo aleatório para simular registos criados no passado
  const createdAt = now - Math.floor(Math.random() * 2000000000);
  
  return {
    id,
    uid,
    sid,
    status: 1,
    created_by: 1,
    created_in: 1, // Workspace padrão para mock
    created_at: createdAt,
    updated_by: 1,
    updated_in: 1, // Workspace padrão para mock
    updated_at: now,
    branch_id: 1   // Instância SaaS padrão para mock
  };
};