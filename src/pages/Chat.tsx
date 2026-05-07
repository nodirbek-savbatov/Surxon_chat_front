import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../store/useChatStore';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';

export default function Chat() {
  const { t } = useTranslation();
  const setChats = useChatStore((state) => state.setChats);
  const activeChatId = useChatStore((state) => state.activeChatId);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await api.get('/chats');
        setChats(response.data);
      } catch (err) {
        console.error('Failed to load chats', err);
      }
    };
    fetchChats();
  }, [setChats]);

  return (
    <div className="flex h-screen bg-background overflow-hidden text-text">
      {/* Sidebar - Always visible on large screens, hidden if chat is active on small screens */}
      <div className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-surface transition-all ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
        <Sidebar />
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
        {activeChatId ? (
          <ChatArea />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-surface/30">
            <div className="text-center">
              <div className="w-16 h-16 bg-surface rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-muted text-lg">{t('selectChat')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
