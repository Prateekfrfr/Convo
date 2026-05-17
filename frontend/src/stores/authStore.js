import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  authUser: null,
  loading: true,

  setAuthUser: (user) => set({ authUser: user }),

  logout: () => {
    set({ authUser: null });
    localStorage.removeItem('chatapp');
  },

  initializeAuth: () => {
    const userData = localStorage.getItem('chatapp');
    if (userData) {
      try {
        set({ authUser: JSON.parse(userData), loading: false });
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('chatapp');
        set({ loading: false });
      }
    } else {
      set({ loading: false });
    }
  },
}));
