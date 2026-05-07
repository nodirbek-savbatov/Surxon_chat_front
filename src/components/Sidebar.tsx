import { useState, useRef } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';
import { Search, User, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import SettingsModal from './SettingsModal';

export default function Sidebar() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const login = useAuthStore((state) => state.login);
  const token = useAuthStore((state) => state.token);
  const { chats, activeChatId, setActiveChat } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const onlineUsers = useChatStore((state) => state.onlineUsers);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showSettings, setShowSettings] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !token) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Update local state
      login({ ...user, avatar: res.data.avatar }, token);
    } catch (error) {
      console.error('Failed to upload avatar', error);
    }
  };

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        const res = await api.get(`/users/search?q=${query}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSearchResults([]);
    }
  };
  
  const handleStartChat = async (targetUserId: string) => {
    try {
      const res = await api.post('/chats', { userId: targetUserId });
      const chatsRes = await api.get('/chats');
      useChatStore.getState().setChats(chatsRes.data);
      setActiveChat(res.data.id);
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      console.error(err);
    }
  };

  const renderChatList = () => {
    if (searchQuery) {
      return searchResults.map((u) => (
        <div 
          key={u.id}
          onClick={() => handleStartChat(u.id)}
          className="flex items-center p-3 hover:bg-surface cursor-pointer rounded-xl mx-2 mb-1"
        >
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold mr-3">
            {u.username[0].toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <h3 className="font-medium truncate text-text">{u.username}</h3>
          </div>
        </div>
      ));
    }

    return chats.map((chat) => {
      const otherMember = chat.members.find(m => m.user.id !== user?.id)?.user;
      if (!otherMember) return null;
      
      const lastMessage = chat.messages?.[0];
      const isOnline = onlineUsers[otherMember.id]?.status === 'online';

      return (
        <div 
          key={chat.id}
          onClick={() => setActiveChat(chat.id)}
          className={`flex items-center p-3 cursor-pointer rounded-xl mx-2 mb-1 transition-colors ${
            activeChatId === chat.id ? 'bg-primary text-white' : 'hover:bg-surface'
          }`}
        >
          <div className="relative">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold mr-3 ${activeChatId === chat.id ? 'bg-white/20' : 'bg-primary text-white'}`}>
              {otherMember.avatar ? (
                <img src={otherMember.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                otherMember.username[0].toUpperCase()
              )}
            </div>
            {isOnline && (
              <div className="absolute bottom-0 right-3 w-3.5 h-3.5 bg-green-500 border-2 border-background rounded-full"></div>
            )}
          </div>
          
          <div className="flex-1 overflow-hidden">
            <div className="flex justify-between items-baseline mb-0.5">
              <h3 className={`font-medium truncate ${activeChatId === chat.id ? 'text-white' : 'text-text'}`}>
                {otherMember.username}
              </h3>
              {lastMessage && (
                <span className={`text-xs ${activeChatId === chat.id ? 'text-white/80' : 'text-muted'}`}>
                  {new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <div className="flex justify-between items-center">
              <p className={`text-sm truncate ${activeChatId === chat.id ? 'text-white/80' : 'text-muted'}`}>
                {lastMessage?.type === 'sticker' ? t('sticker') : lastMessage?.content || t('noMessages')}
              </p>
              {chat.unreadCount > 0 && activeChatId !== chat.id && (
                <span className="bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {chat.unreadCount}
                </span>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className={`flex flex-col h-full bg-background border-r border-surface transition-all duration-300 ${activeChatId ? 'hidden md:flex w-80' : 'w-full md:w-80'}`}>
      {/* App Header */}
      <div className="p-4 border-b border-surface flex items-center justify-between bg-surface/30 backdrop-blur">
        <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent">
          Secret Chat
        </h1>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-surface rounded-full transition-colors text-muted hover:text-primary"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* User Info Bar */}
      <div className="p-3 border-b border-surface flex items-center gap-3">
        <div 
          className="w-10 h-10 bg-surface rounded-full flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity relative group overflow-hidden"
          onClick={() => fileInputRef.current?.click()}
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
          ) : (
            <User className="w-5 h-5 text-muted" />
          )}
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] text-white font-bold">{t('edit')}</span>
          </div>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleAvatarUpload} 
          accept="image/*" 
          className="hidden" 
        />
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold truncate">{user?.username}</h2>
          <p className="text-[10px] text-primary font-medium">Online</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-surface">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder={t('search')}
            value={searchQuery}
            onChange={handleSearch}
            className="w-full bg-surface border-none rounded-xl py-2.5 pl-10 pr-4 focus:ring-1 focus:ring-primary/50 transition-all text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {renderChatList()}
      </div>

      {showSettings && <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
