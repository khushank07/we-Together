import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StickyNote as NoteIcon, Send, Plus, Trash2, Sticker } from 'lucide-react';
import { UserProfile, StickyNote } from '../types';

interface NotesSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  notes: StickyNote[];
  onAddNote: (text: string, color: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

// Pastel note colors with subtle border matching
const NOTE_THEMINGS = [
  { id: 'yellow', bg: 'bg-amber-100 hover:bg-amber-100/90 border-amber-200 text-amber-900', label: '🌻 Butter' },
  { id: 'pink', bg: 'bg-rose-100 hover:bg-rose-100/90 border-rose-200 text-rose-900', label: '💖 Rose' },
  { id: 'blue', bg: 'bg-sky-100 hover:bg-sky-100/90 border-sky-200 text-sky-900', label: '🐳 Skies' },
  { id: 'green', bg: 'bg-emerald-100 hover:bg-emerald-100/90 border-emerald-200 text-emerald-900', label: '🌿 Mint' },
  { id: 'purple', bg: 'bg-purple-100 hover:bg-purple-100/90 border-purple-200 text-purple-900', label: '🦄 Lavender' },
];

export default function NotesSection({ user, partner, notes, onAddNote, onDeleteNote }: NotesSectionProps) {
  const [noteText, setNoteText] = useState('');
  const [selectedColor, setSelectedColor] = useState('yellow');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPartnerName = () => {
    return partner?.name || 'Partner';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddNote(noteText.trim(), selectedColor);
      setNoteText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 pt-4 pb-8">
      {/* HEADER SECTION */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6 text-center"
      >
        <div className="flex items-center justify-center gap-1 text-xs font-bold text-amber-600 bg-amber-100/40 px-3 py-1 rounded-full w-fit mx-auto mb-3 border border-amber-100/40">
          <NoteIcon className="w-3.5 h-3.5" />
          Tiny Sticky Wall
        </div>
        <h2 className="text-xl font-extrabold text-slate-800">Love Sticky Notes</h2>
        <p className="text-[11px] text-slate-400 font-semibold mt-1">
          Leave sweet sticky stickers on your partner's board in real-time.
        </p>
      </motion.div>

      {/* ADD NOTE SECTION */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6"
      >
        <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
          <Plus className="w-4 h-4 text-rose-500" />
          Stick a New Note
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            placeholder="e.g. Good Morning ❤️ Eat your food! 😠"
            maxLength={140}
            required
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
          />

          {/* Color selectors */}
          <div className="space-y-2">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Select Note color Theme
            </span>
            <div className="flex flex-wrap gap-2">
              {NOTE_THEMINGS.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedColor(theme.id)}
                  className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all duration-200 ${
                    selectedColor === theme.id
                      ? `${theme.bg} ring-2 ring-rose-300 scale-105`
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 font-bold text-xs text-white rounded-2xl shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'Sticking...' : 'Add Sticky Note'}
          </button>
        </form>
      </motion.div>

      {/* NOTES DISPLAY BOARD */}
      <div className="space-y-4">
        <span className="text-xs font-black text-rose-500 uppercase tracking-widest block">
          📌 Active Stickies Wall
        </span>

        {notes.length === 0 ? (
          <div className="text-center p-8 bg-white/45 backdrop-blur-md border border-white/60 rounded-3xl text-sm text-slate-400 font-medium">
            🐾 The note board is clean! Stick a sweet remainder above.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <AnimatePresence>
              {notes.map((note) => {
                const theme = NOTE_THEMINGS.find((t) => t.id === note.color) || NOTE_THEMINGS[0];
                const isMe = note.senderUid === user?.uid;

                return (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -10 }}
                    className={`relative flex flex-col justify-between p-4 aspect-square rounded-3xl border shadow-md overflow-hidden transition-all duration-300 ${theme.bg}`}
                    style={{ transform: `rotate(${(parseInt(note.id || '0') % 6) - 3}deg)` }}
                  >
                    {/* Washi adhesive tape illusion */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 w-14 h-4.5 bg-white/45 backdrop-blur-xs border border-white/10 opacity-75 shadow-sm transform rotate-[-1deg]" />

                    {/* Delete Sticky button */}
                    <button
                      onClick={() => onDeleteNote(note.id)}
                      className="absolute right-2 top-2 p-1 rounded-full hover:bg-white/30 text-rose-900/60 hover:text-rose-900 transition-colors cursor-pointer z-10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Note Body Text */}
                    <p className="text-xs font-extrabold font-sans leading-normal mt-2 select-text text-shadow-sm break-words whitespace-pre-wrap pr-1">
                      {note.text}
                    </p>

                    {/* Sign-off footer */}
                    <div className="mt-4 flex items-center justify-between text-[8px] font-black tracking-wide uppercase opacity-75">
                      <span>{isMe ? 'By You' : `By ${getPartnerName()}`}</span>
                      <span>
                        {new Date(note.timestamp).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
