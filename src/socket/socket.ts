import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export const initSocket = () => {
  const token = useAuthStore.getState().token;
  if (!token) return;

  if (socket) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: `Bearer ${token}`
    }
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  // Event listeners
  socket.on('new_message', (message) => {
    useChatStore.getState().addMessage(message);
    
    // If active chat, emit read
    const activeChatId = useChatStore.getState().activeChatId;
    if (activeChatId === message.chatId && message.senderId !== useAuthStore.getState().user?.id) {
       socket?.emit('mark_read', message.chatId);
       useChatStore.getState().markChatAsRead(message.chatId);
    }
  });

  socket.on('new_sticker', (message) => {
    useChatStore.getState().addMessage(message);
    
    const activeChatId = useChatStore.getState().activeChatId;
    if (activeChatId === message.chatId && message.senderId !== useAuthStore.getState().user?.id) {
       socket?.emit('mark_read', message.chatId);
       useChatStore.getState().markChatAsRead(message.chatId);
    }
  });

  socket.on('user_online', ({ userId, status, lastSeen }) => {
    useChatStore.getState().updateUserStatus(userId, status, lastSeen);
  });

  socket.on('message_read', ({ chatId }) => {
    // Optionally update read status of messages
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
