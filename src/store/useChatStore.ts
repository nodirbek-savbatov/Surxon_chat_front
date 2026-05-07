import { create } from 'zustand';

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: 'text' | 'sticker';
  content: string;
  createdAt: string;
  isRead: boolean;
  sender?: { id: string; username: string; avatar: string | null };
}

export interface Chat {
  id: string;
  unreadCount: number;
  members: { user: { id: string; username: string; avatar: string | null; lastSeen: string } }[];
  messages: Message[];
}

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  messages: Record<string, Message[]>; // chatId -> messages
  onlineUsers: Record<string, { status: string; lastSeen?: string }>; // userId -> status
  setChats: (chats: Chat[]) => void;
  setActiveChat: (chatId: string) => void;
  addMessage: (message: Message) => void;
  setMessages: (chatId: string, messages: Message[]) => void;
  updateUserStatus: (userId: string, status: string, lastSeen?: string) => void;
  markChatAsRead: (chatId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: {},
  onlineUsers: {},
  setChats: (chats) => set({ chats }),
  setActiveChat: (chatId) => set({ activeChatId: chatId }),
  addMessage: (message) => {
    const { messages, chats, activeChatId } = get();
    const chatMessages = messages[message.chatId] || [];
    
    // Check if message already exists
    if (chatMessages.some(m => m.id === message.id)) return;
    
    // Update messages
    set({
      messages: {
        ...messages,
        [message.chatId]: [message, ...chatMessages], // Prepend because of desc order
      },
    });

    // Update chat preview and unread count
    set((state) => ({
      chats: state.chats.map((chat) => {
        if (chat.id === message.chatId) {
          const isUnread = message.chatId !== activeChatId;
          return {
            ...chat,
            messages: [message],
            unreadCount: isUnread ? chat.unreadCount + 1 : chat.unreadCount,
          };
        }
        return chat;
      }).sort((a, b) => {
        // Sort by latest message
        const aTime = a.messages[0]?.createdAt || '';
        const bTime = b.messages[0]?.createdAt || '';
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      }),
    }));
  },
  setMessages: (chatId, newMessages) => set((state) => ({
    messages: {
      ...state.messages,
      [chatId]: newMessages,
    },
  })),
  updateUserStatus: (userId, status, lastSeen) => set((state) => ({
    onlineUsers: {
      ...state.onlineUsers,
      [userId]: { status, lastSeen },
    },
  })),
  markChatAsRead: (chatId) => set((state) => ({
    chats: state.chats.map((chat) => {
      if (chat.id === chatId) {
        return { ...chat, unreadCount: 0 };
      }
      return chat;
    })
  })),
}));
