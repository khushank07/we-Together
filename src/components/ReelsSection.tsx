import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Plus, Flame, Heart, Trash2, Video, Globe } from 'lucide-react';
import { UserProfile, Reel } from '../types';

interface ReelsSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  reels: Reel[];
  onAddReel: (url: string, recipient: 'khushank' | 'isha', note: string) => Promise<void>;
  onDeleteReel: (id: string) => Promise<void>;
}

export default function ReelsSection({ user, partner, reels, onAddReel, onDeleteReel }: ReelsSectionProps) {
  const [url, setUrl] = useState('');
  const [recipient, setRecipient] = useState<'khushank' | 'isha'>('isha');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'khushank' | 'isha'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const getPartnerName = () => {
    return partner?.name || 'Partner';
  };

  const currentRole = user?.email?.includes('khushank') ? 'khushank' : 'isha';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsSubmitting(true);
    try {
      // Validate or slightly format Instagram URL or YT
      await onAddReel(url.trim(), recipient, note.trim());
      setUrl('');
      setNote('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
      alert('Failed to save reel.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to extract or present clean hostnames (insta/youtube)
  const getDomainText = (urlStr: string) => {
    try {
      const urlObj = new URL(urlStr);
      if (urlObj.hostname.includes('instagram.com')) return { label: 'Instagram Reel 📸', color: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' };
      if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) return { label: 'YouTube Short 🎥', color: 'bg-red-500 text-white' };
      return { label: 'Video link 🔗', color: 'bg-indigo-500 text-white' };
    } catch {
      return { label: 'Shared clip 🔗', color: 'bg-slate-500 text-white' };
    }
  };

  // Filter reels
  const filteredReels = activeFilter === 'all'
    ? reels
    : reels.filter((r) => r.recipient === activeFilter);

  return (
    <div className="w-full">
      {/* HEADER SECTION */}
      <div className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-800">Shared Clips Hub</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Reels & Video Feeds</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="py-2 px-4 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-2xl shadow-sm cursor-pointer transition-colors flex items-center gap-1.5"
        >
          <Video className="w-4 h-4" />
          {showAddForm ? 'Close' : 'Share Reel'}
        </button>
      </div>

      {/* SHARE REEL FORM DIALOG */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6 overflow-hidden"
          >
            <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
              <Plus className="w-4 h-4" />
              Recommend an interesting Reel
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Instagram/YouTube URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.instagram.com/reel/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Who is this Reel for?
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRecipient('isha')}
                      className={`flex-1 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                        recipient === 'isha'
                          ? 'bg-pink-100 border-pink-400 text-pink-600 ring-1 ring-pink-400/50 scale-102 font-black'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      ❤️ Reel For Isha
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipient('khushank')}
                      className={`flex-1 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                        recipient === 'khushank'
                          ? 'bg-blue-100 border-blue-400 text-blue-600 ring-1 ring-blue-400/50 scale-102 font-black'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      💙 Reel For Khushank
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Cute message note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. This reminded me of you ❤️"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 font-bold text-xs text-white rounded-2xl shadow-sm text-center flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? 'Sharing...' : 'Share Clip'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FILTER BUTTONS ROW */}
      <div className="flex gap-1.5 scrollbar-none select-none pb-4">
        <button
          onClick={() => setActiveFilter('all')}
          className={`py-1.5 px-3 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
              : 'bg-white/50 backdrop-blur-xs text-slate-500 border-slate-200/60 hover:bg-white'
          }`}
        >
          All Feeds 🎬
        </button>
        <button
          onClick={() => setActiveFilter('isha')}
          className={`py-1.5 px-3 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer ${
            activeFilter === 'isha'
              ? 'bg-pink-500 text-white border-pink-500 shadow-sm'
              : 'bg-white/50 backdrop-blur-xs text-slate-500 border-slate-200/60 hover:bg-white'
          }`}
        >
          For Isha ❤️
        </button>
        <button
          onClick={() => setActiveFilter('khushank')}
          className={`py-1.5 px-3 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer ${
            activeFilter === 'khushank'
              ? 'bg-blue-500 text-white border-blue-500 shadow-sm'
              : 'bg-white/50 backdrop-blur-xs text-slate-500 border-slate-200/60 hover:bg-white'
          }`}
        >
          For Khushank 💙
        </button>
      </div>

      {/* REELS VERTICAL FEED */}
      {filteredReels.length === 0 ? (
        <div className="text-center p-10 bg-white/45 backdrop-blur-md border border-white/60 rounded-3xl text-sm text-slate-400 font-medium my-4">
          🌸 No shared reels in this category yet. Capture the vibe now!
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReels.map((r) => {
            const domain = getDomainText(r.url);
            const isMe = r.senderUid === user?.uid;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-4 shadow-sm relative group hover:bg-white/70 transition-colors flex flex-col"
              >
                {/* Delete button */}
                {isMe && (
                  <button
                    onClick={() => onDeleteReel(r.id)}
                    className="absolute right-4 top-4 p-1 rounded-full text-slate-300 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${domain.color} shadow-xs`}>
                    {domain.label}
                  </span>
                  <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                    r.recipient === 'isha' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    For: {r.recipient}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-3xl">🔥</span>
                  <div className="flex-1 min-w-0 pr-6">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-black text-rose-500 hover:text-rose-600 break-all underline select-text truncate inline-block w-full"
                    >
                      {r.url}
                    </a>

                    {r.note && (
                      <p className="mt-2.5 text-xs text-slate-600 bg-rose-50/40 p-2 border border-rose-100/30 rounded-xl font-bold leading-relaxed italic">
                        " {r.note} "
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between text-[8px] text-slate-400 font-bold">
                      <span>Shared by {isMe ? 'You' : getPartnerName()}</span>
                      <span>
                        {new Date(r.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
