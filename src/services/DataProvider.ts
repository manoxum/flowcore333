// filename: src/services/DataProvider.ts
import { useAuthStore } from '@/store/authStore';
import { client } from '@/lib/apollo-client';
import { MockDataAdapter } from './adapters/mock';
import { ServiceDataAdapter } from './adapters/service';
import { IDataAdapter } from './adapters/interface';

// Instância única do Mock para manter estado durante a sessão
const mockAdapter = new MockDataAdapter();
const serviceAdapter = new ServiceDataAdapter(client);

/**
 * Hook Data Provider: O ponto de entrada único para dados nos componentes.
 * Decide qual adapter usar com base no contexto do utilizador.
 */
export const useDataProvider = (): IDataAdapter => {
  const { user } = useAuthStore();
  
  // Se o utilizador for demo (email contém 'demo'), usamos o MockDataAdapter
  const isDemo = user?.mail?.includes('demo');
  
  return isDemo ? mockAdapter : serviceAdapter;
};