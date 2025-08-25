import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiRequest } from "../queryClient";

interface User {
  id: number;
  username: string;
  coins: number;
  bestTime?: number;
  totalSolves: number;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuth = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      
      login: async (username, password) => {
        set({ isLoading: true });
        
        try {
          const response = await apiRequest("POST", "/api/auth/login", {
            username,
            password
          });
          
          const user = await response.json();
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
      register: async (username, password) => {
        set({ isLoading: true });
        
        try {
          const response = await apiRequest("POST", "/api/auth/register", {
            username,
            password
          });
          
          const user = await response.json();
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
      logout: async () => {
        try {
          await apiRequest("POST", "/api/auth/logout");
        } catch (error) {
          console.error("Logout error:", error);
        } finally {
          set({ 
            user: null, 
            isAuthenticated: false 
          });
        }
      },
      
      checkAuth: async () => {
        try {
          const response = await apiRequest("GET", "/api/auth/me");
          const user = await response.json();
          set({ 
            user, 
            isAuthenticated: true 
          });
        } catch (error) {
          set({ 
            user: null, 
            isAuthenticated: false 
          });
        }
      },
      
      updateUser: (updates) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      }
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      })
    }
  )
);
