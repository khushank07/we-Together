import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Image, FolderHeart, Plus, Trash2, Tag } from 'lucide-react';
import { UserProfile, Memory } from '../types';

interface MemoriesSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  memories: Memory[];
  onAddMemory: (category: 'selfies' | 'trips' | 'memes' | 'screenshots', imageURL: string, note: string) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
}

const CATEGORIES = [
  { id: 'all', label: 'All 🖼️' },
  { id: 'selfies', label: 'Selfies 📸' },
  { id: 'trips', label: 'Trips 🌍' },
  { id: 'memes', label: 'Memes 😂' },
  { id: 'screenshots', label: 'Screenshots 💬' },
];

export default function MemoriesSection({ user, partner, memories, onAddMemory, onDeleteMemory }: MemoriesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [noteText, setNoteText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'selfies' | 'trips' | 'memes' | 'screenshots'>('selfies');
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const getPartnerName = () => {
    return partner?.name || 'Partner';
  };

  // Handle image conversion to Base64 with resizing & compression
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Photo is too large. Please select a photo smaller than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new window.Image();
      img.src = reader.result as string;
      img.onload = () => {
        // scale image to prevent heavy Firestore payloads (max 480px width)
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 480;
        const scale = MAX_WIDTH / img.width;
        
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // output compressed JPEG back to base64
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setImageFile(compressedBase64);
        }
      };
    };
    reader.readAsDataURL(file);
  };

  // Submit memory to database
  const handleSubmitMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      alert('Please select or capture a photo first!');
      return;
    }

    setIsUploading(true);
    try {
      await onAddMemory(selectedCategory, imageFile, noteText.trim());
      setNoteText('');
      setImageFile(null);
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
      alert('Failed to upload memory. Try another smaller photo!');
    } finally {
      setIsUploading(false);
    }
  };

  // filter list based on category selector
  const filteredMemories = activeCategory === 'all'
    ? memories
    : memories.filter((m) => m.category === activeCategory);

  return (
    <div className="w-full">
      {/* MENU HEAD */}
      <div className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-800">Our Memory Wall</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Pinterest Scrapbook</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="py-2 px-4 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-2xl shadow-sm cursor-pointer transition-colors flex items-center gap-1"
        >
          <Camera className="w-4 h-4" />
          {showAddForm ? 'Close' : 'Add Photo'}
        </button>
      </div>

      {/* UPLOAD FORM DIALOG */}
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
              Pin a new relationship memory
            </h3>

            <form onSubmit={handleSubmitMemory} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Select Folder *
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-rose-400"
                  >
                    <option value="selfies">Selfies 📸</option>
                    <option value="trips">Trips 🌍</option>
                    <option value="memes">Memes 😂</option>
                    <option value="screenshots">Screenshots 💬</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Select Picture *
                  </label>
                  <label className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 rounded-2xl text-xs font-bold cursor-pointer transition-colors">
                    <Image className="w-3.5 h-3.5" />
                    Pick Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Preview block */}
              {imageFile && (
                <div className="relative aspect-video rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
                  <img src={imageFile} alt="Preview" className="w-full h-full object-cover" />
                  <span className="absolute bottom-2.5 right-2.5 bg-black/50 text-[8px] text-white py-0.5 px-2 rounded-full font-bold">
                    Compressed Preview
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Add a lovely caption (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. This was such a fun coffee date! ☕❤️"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-rose-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 font-bold text-xs text-white rounded-2xl shadow-sm text-center flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {isUploading ? 'Pinning in progress...' : 'Upload & Pin'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FILTER BUTTONS ROW */}
      <div className="flex gap-1.5 overflow-x-auto pb-4 scrollbar-none select-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`py-1.5 px-3 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-rose-500 text-white border-rose-500 shadow-sm scale-102'
                : 'bg-white/50 backdrop-blur-xs text-slate-500 border-slate-200/60 hover:bg-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* PICTURE GRID (PINTEREST STYLE MASONRY) */}
      {filteredMemories.length === 0 ? (
        <div className="text-center p-10 bg-white/45 backdrop-blur-md border border-white/60 rounded-3xl text-sm text-slate-400 font-medium my-4">
          🌸 No images in this category yet. Click Add Photo to upload one!
        </div>
      ) : (
        <div className="columns-2 gap-4 space-y-4">
          {filteredMemories.map((m) => {
            const isMe = m.senderUid === user?.uid;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="break-inside-avoid bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-2.5 shadow-sm text-slate-800 relative group flex flex-col hover:shadow-md transition-shadow duration-300"
              >
                <div className="relative rounded-2xl overflow-hidden aspect-square md:aspect-auto">
                  <img src={m.imageURL} alt={m.note} className="w-full object-cover rounded-2xl" />
                  
                  {/* Category overlay */}
                  <span className="absolute top-2.5 left-2.5 bg-black/40 text-[8px] text-white font-black uppercase tracking-wider py-0.5 px-2 rounded-full backdrop-blur-xs flex items-center gap-0.5">
                    <Tag className="w-2.5 h-2.5" />
                    {m.category}
                  </span>

                  {/* Delete button (only show on hover/group) */}
                  {isMe && (
                    <button
                      onClick={() => onDeleteMemory(m.id)}
                      className="absolute top-2 right-2 p-1.5 bg-white/70 hover:bg-rose-500 rounded-full text-rose-900 shadow-xs hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {m.note && (
                  <p className="p-1.5 text-xs font-bold text-slate-700 leading-normal break-words mt-1">
                    {m.note}
                  </p>
                )}

                <div className="flex items-center justify-between text-[8px] text-slate-400 font-bold px-1.5 mt-0.5 pb-0.5">
                  <span>Pin by {isMe ? 'You' : getPartnerName()}</span>
                  <span>
                    {new Date(m.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
