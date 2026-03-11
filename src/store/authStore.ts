// filename: src/store/authStore.ts
import { create } from 'zustand';
import { User, Assign } from '@/models';

interface AuthState {
  accessToken: string | null;
  user: User | null;
  activeAssign: Assign | null;
  setAuth: (token: string, user: User) => void;
  setActiveAssign: (assign: Assign) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  activeAssign: null,
  setAuth: (token, user) => {
    if (!user) return;
    // Ao fazer login, seleciona a atribuição padrão ou a primeira disponível
    const defaultAssign = user.assigns?.find(a => a.is_default) || user.assigns?.[0] || null;
    set({ accessToken: token, user, activeAssign: defaultAssign });
  },
  setActiveAssign: (assign) => set({ activeAssign: assign }),
  clearAuth: () => set({ accessToken: null, user: null, activeAssign: null }),
}));