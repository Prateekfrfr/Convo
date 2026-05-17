import { create } from 'zustand';
import { io } from 'socket.io-client';
import { useAuthStore } from './authStore';

export const useSocketStore = create((set, get) => ({
  socket: null,
  onlineUsers: [],

  initializeSocket: () => {
    const { authUser } = useAuthStore.getState();
    
    if (authUser) {
      const socketInstance = io('/', {
        query: {
          userId: authUser._id,
        },
      });

      set({ socket: socketInstance });

      socketInstance.on('getOnlineUsers', (users) => {
        set({ onlineUsers: users });
      });
    }
  },

  closeSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.close();
      set({ socket: null, onlineUsers: [] });
    }
  },

  setOnlineUsers: (users) => set({ onlineUsers: users }),
}));
