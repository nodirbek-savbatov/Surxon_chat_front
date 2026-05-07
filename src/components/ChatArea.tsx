import { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../store/useChatStore';
import { useAuthStore } from '../store/useAuthStore';
import { getSocket } from '../socket/socket';
import { ArrowLeft, Send, Smile, Paperclip } from 'lucide-react';
import api from '../api/axios';
import clsx from 'clsx';
import { format } from 'date-fns';

const STICKERS = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
  '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🐺',
  '❤️', '🔥', '✨', '👍', '😂', '😎', '🎉', '🌟', '🚀', '💯'
];

export default function ChatArea() {
  const { t } = useTranslation();
  const { activeChatId, setActiveChat, chats, messages, setMessages, onlineUsers } = useChatStore();
  const user = useAuthStore((state) => state.user);
  const [inputText, setInputText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const chat = chats.find(c => c.id === activeChatId);
  const otherMember = chat?.members.find(m => m.user.id !== user?.id)?.user;
  const isOnline = otherMember ? onlineUsers[otherMember.id]?.status === 'online' : false;
  const chatMessages = activeChatId ? (messages[activeChatId] || []) : [];

  useEffect(() => {
    if (activeChatId) {
      // Fetch messages
      const fetchMessages = async () => {
        try {
          const res = await api.get(`/messages/${activeChatId}`);
          setMessages(activeChatId, res.data);
          
          // Mark as read
          const socket = getSocket();
          if (socket) {
            socket.emit('mark_read', activeChatId);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchMessages();

      const socket = getSocket();
      if (socket) {
        socket.emit('join_chat', activeChatId);
      }

      return () => {
        if (socket) {
          socket.emit('leave_chat', activeChatId);
        }
      };
    }
  }, [activeChatId, setMessages]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !activeChatId) return;

    const socket = getSocket();
    if (socket) {
      socket.emit('send_message', {
        chatId: activeChatId,
        content: inputText,
      });
      setInputText('');
    }
  };

  const handleSendSticker = (sticker: string) => {
    if (!activeChatId) return;
    const socket = getSocket();
    if (socket) {
      socket.emit('send_sticker', {
        chatId: activeChatId,
        content: sticker,
      });
      setShowStickers(false);
    }
  };

  if (!chat || !otherMember) return null;

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="h-16 border-b border-surface flex items-center px-4 bg-background/95 backdrop-blur z-10">
        <button 
          onClick={() => setActiveChat('')} 
          className="md:hidden mr-3 text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-white mr-3">
          {otherMember.username[0].toUpperCase()}
        </div>
        <div>
          <h2 className="font-semibold">{otherMember.username}</h2>
          <p className="text-xs text-muted">
            {isOnline ? (
              <span className="text-primary font-medium">{t('online')}</span>
            ) : (
              `${t('lastSeen')} ${otherMember.lastSeen ? format(new Date(otherMember.lastSeen), 'PPp') : t('recently')}`
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-900/50 relative flex flex-col-reverse">
        <div ref={messagesEndRef} />
        {chatMessages.map((msg, index) => {
          const isMine = msg.senderId === user?.id;
          const showAvatar = !isMine && (index === chatMessages.length - 1 || chatMessages[index + 1]?.senderId !== msg.senderId);

          return (
            <div 
              key={msg.id} 
              className={clsx(
                "flex max-w-[75%] mb-2 animate-fade-in",
                isMine ? "self-end" : "self-start",
                showAvatar ? "mt-4" : ""
              )}
            >
              {!isMine && (
                <div className="w-8 flex-shrink-0 mr-2 flex flex-col justify-end">
                  {showAvatar && (
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                      {otherMember.username[0].toUpperCase()}
                    </div>
                  )}
                </div>
              )}
              
              <div 
                className={clsx(
                  "relative group",
                  msg.type === 'sticker' 
                    ? "bg-transparent" 
                    : clsx(
                        "px-4 py-2 rounded-2xl shadow-sm text-[15px] leading-relaxed",
                        isMine 
                          ? "bg-primary text-white rounded-br-sm" 
                          : "bg-surface text-text rounded-bl-sm"
                      )
                )}
              >
                {msg.type === 'sticker' ? (
                  <div className="text-[5rem] leading-none drop-shadow-md">{msg.content}</div>
                ) : (
                  <p className="break-words">{msg.content}</p>
                )}
                
                <div className={clsx(
                  "text-[10px] mt-1 flex items-center justify-end gap-1 opacity-70",
                  msg.type === 'sticker' ? (isMine ? "text-primary" : "text-muted") : "text-inherit"
                )}>
                  {format(new Date(msg.createdAt), 'HH:mm')}
                  {isMine && msg.isRead && <span className="ml-1 text-blue-300">✓✓</span>}
                  {isMine && !msg.isRead && <span className="ml-1">✓</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticker Picker */}
      {showStickers && (
        <div className="absolute bottom-[72px] right-4 bg-surface border border-secondary rounded-2xl shadow-xl w-72 h-64 p-3 z-20 animate-slide-up flex flex-col">
          <div className="text-sm font-medium text-muted mb-2 px-1">{t('stickers')}</div>
          <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-5 gap-2">
            {STICKERS.map(s => (
              <button 
                key={s} 
                onClick={() => handleSendSticker(s)}
                className="text-3xl hover:bg-secondary rounded-xl p-1 transition-colors flex items-center justify-center aspect-square"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-3 bg-background border-t border-surface">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 bg-surface rounded-2xl pr-2 pl-4 py-1.5 focus-within:ring-1 focus-within:ring-primary/50 transition-all">
          <button type="button" className="text-muted hover:text-primary transition-colors p-2">
            <Paperclip className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t('writeMessage')}
            className="flex-1 bg-transparent border-none focus:outline-none text-text py-2"
          />
          
          <button 
            type="button" 
            onClick={() => setShowStickers(!showStickers)}
            className={clsx("p-2 transition-colors", showStickers ? "text-primary" : "text-muted hover:text-primary")}
          >
            <Smile className="w-5 h-5" />
          </button>
          
          {inputText.trim() ? (
            <button 
              type="submit" 
              className="bg-primary text-white p-2.5 rounded-full hover:bg-primary/90 transition-transform active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-[36px]"></div> // placeholder for smooth transition
          )}
        </form>
      </div>
    </div>
  );
}
