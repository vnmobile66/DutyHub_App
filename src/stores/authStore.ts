import { create } from 'zustand';
import { User } from '@/types';
import {
  getAuthToken,
  getUserData,
  saveAuthToken,
  saveUserData,
  clearAllAuth,
} from '@/services/storage/secureStore';
import { authService } from '@/services/auth/authService';
import { setOnUnauthorizedCallback } from '@/services/api/client';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Listen for 401 response from Axios
  setOnUnauthorizedCallback(() => {
    set({ user: null, token: null, isLoading: false });
  });

  return {
    user: null,
    token: null,
    isLoading: true,
    isInitialized: false,

    initialize: async () => {
      try {
        set({ isLoading: true });
        const [savedToken, savedUser] = await Promise.all([
          getAuthToken(),
          getUserData(),
        ]);

        if (savedToken && savedUser) {
          set({ token: savedToken, user: savedUser, isInitialized: true, isLoading: false });
          // Fetch latest profile in background
          try {
            const freshUser = await authService.getMe();
            set({ user: freshUser });
          } catch {
            // Keep cached user if offline or network hiccup
          }
        } else {
          set({ token: null, user: null, isInitialized: true, isLoading: false });
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        set({ token: null, user: null, isInitialized: true, isLoading: false });
      }
    },

    login: async (token: string, user: User) => {
      await Promise.all([saveAuthToken(token), saveUserData(user)]);
      set({ token, user, isLoading: false });
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authService.logout();
      } catch {
        await clearAllAuth();
      } finally {
        set({ user: null, token: null, isLoading: false });
      }
    },

    updateUser: async (partialUser: Partial<User>) => {
      const current = get().user;
      if (!current) return;
      const updated = { ...current, ...partialUser };
      await saveUserData(updated);
      set({ user: updated });
    },
  };
});
