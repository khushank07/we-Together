import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MessageCircle, Clock, Heart, Sparkles, Check, CheckCheck } from 'lucide-react';
import { UserProfile, ChatMessage } from '../types';

interface MessengerSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onMarkAsRead: (messageIds: string[]) => Promise<void>;
}

const ROMANCE_EMOJIS = ['❤️', '🥰', '💖', '😘', '🥺', '🌸', '✨', '🌹', '🥞', '🧸', '👩‍❤️‍👨'];

export default function MessengerSection({ user, partner, messages, onSendMessage, onMarkAsRead }: MessengerSectionProps) {
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom of messages on load or when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark partner's unread messages as read when they appear in the feed
  useEffect(() => {
    if (!user || !onMarkAsRead || messages.length === 0) return;
    
    const unreadMessages = messages.filter(
      (msg) => msg.senderUid !== user.uid && !msg.readAt
    );
    
    if (unreadMessages.length > 0) {
      const unreadIds = unreadMessages.map((msg) => msg.id);
      onMarkAsRead(unreadIds);
    }
  }, [messages, user, onMarkAsRead]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || sending) return;

    setSending(true);
    try {
      await onSendMessage(inputText.trim());
      setInputText('');
    } catch (err) {
      console.error('Failed to send, message queue full:', err);
    } finally {
      setSending(false);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  const formatMessageTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    
    // Check if message is today
    const isToday = date.toDateString() === now.toDateString();
    
    // Options
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (isToday) {
      return `Today, ${timeStr}`;
    }
    
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
  };

  const getPartnerName = () => partner?.name || 'Partner';

  return (
    <div className="flex flex-col h-[744px] relative">
      {/* 1. Messenger Header */}
      <div className="bg-white/55 backdrop-blur-md border border-white/60 p-4 shadow-sm mx-4 mt-2 mb-3 rounded-2xl flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-white shadow-xs overflow-hidden">
              {partner?.photoURL ? (
                <img src={partner.photoURL} alt={getPartnerName()} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
              ) : (
                <span className="text-xl flex items-center justify-center w-full h-full bg-rose-50">🙋‍♀️</span>
              )}
            </div>
            {partner?.online && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1">
              {getPartnerName()}
              {partner?.online && <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full font-extrabold scale-90">Live</span>}
            </h3>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              {partner?.online ? 'Connected' : 'Scribbling away...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 p-1.5 bg-pink-100/40 rounded-full border border-pink-50 text-[10px] font-black text-pink-500 uppercase tracking-widest px-2.5">
          <MessageCircle className="w-3.5 h-3.5 text-pink-500 animate-pulse" />
          Messager
        </div>
      </div>

      {/* 2. Messages List Canvas */}
      <div className="flex-1 overflow-y-auto px-4 pb-2 space-y-3.5 scrollbar-none scroll-smooth">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-slate-400/80">
            <div className="w-12 h-12 bg-pink-50 border border-pink-100 rounded-2xl flex items-center justify-center text-pink-500 mb-3.5">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <p className="font-sans text-xs font-bold leading-relaxed max-w-[200px]">
              No messages yet. Send a lovely token to surprise {getPartnerName()}! ❤️
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => {
              const isOutgoing = msg.senderUid === user?.uid;
              const hasPrevFromSame = index > 0 && messages[index - 1].senderUid === msg.senderUid;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`flex items-start gap-2.5 max-w-[85%] ${isOutgoing ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  {/* Photo Node */}
                  {!isOutgoing && !hasPrevFromSame ? (
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-slate-200 shadow-xs mt-0.5 flex-shrink-0">
                      {msg.senderPhoto ? (
                        <img src={msg.senderPhoto} alt="partner" className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                      ) : (
                        <span className="text-xs">🙋‍♀️</span>
                      )}
                    </div>
                  ) : (
                    <div className="w-7 flex-shrink-0" />
                  )}

                  {/* Speech Bubble structure */}
                  <div className="flex flex-col space-y-1">
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-[12.5px] leading-relaxed shadow-xs text-left cursor-default select-text ${
                        isOutgoing
                          ? 'bg-gradient-to-tr from-pink-500 to-rose-400 text-white font-medium rounded-tr-xs'
                          : 'bg-white border border-rose-100/60 text-slate-800 font-medium rounded-tl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>

                    <span
                      className={`text-[8.5px] text-slate-400 font-bold px-1.5 flex items-center gap-1.5 ${
                        isOutgoing ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <Clock className="w-2.5 h-2.5 opacity-60" />
                      {formatMessageTime(msg.timestamp)}
                      {isOutgoing && (
                        <span className="flex items-center gap-0.5 ml-1 select-none">
                          {msg.readAt ? (
                            <CheckCheck className="w-3 h-3 text-rose-500 font-extrabold stroke-[3.5]" title="Seen" />
                          ) : (
                            <Check className="w-3 h-3 text-slate-300 stroke-[2.5]" title="Sent" />
                          )}
                        </span>
                      )}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Bottom Static Send Controls & Emoji Selector */}
      <div className="bg-white/45 backdrop-blur-md border-t border-white/60 p-3 pb-4 z-10 w-full rounded-t-3xl">
        {/* Instant Emojis Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 scrollbar-none select-none pl-1">
          {ROMANCE_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleEmojiClick(emoji)}
              type="button"
              className="px-2 py-1 bg-white hover:bg-rose-50 border border-slate-200/50 hover:border-rose-100 rounded-xl text-base cursor-pointer transform hover:scale-110 active:scale-90 transition-all font-mono"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Input core form */}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            placeholder={`Tell ${getPartnerName()} something sweet...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={sending}
            className="flex-1 px-4 py-3 bg-white border border-slate-200/70 rounded-2xl text-xs text-slate-700 font-medium outline-none placeholder-slate-400 focus:border-pink-300 focus:ring-1 focus:ring-pink-300/50 shadow-inner transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className={`p-3 rounded-2xl flex items-center justify-center transition-colors shadow-sm text-white ${
              inputText.trim()
                ? 'bg-rose-500 hover:bg-rose-600 cursor-pointer'
                : 'bg-slate-300/80 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
