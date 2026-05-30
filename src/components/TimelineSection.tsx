import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Heart, Music, Video, StickyNote, Image, Award, Clock } from 'lucide-react';
import { UserProfile, StickyNote as NoteType, MusicRecommendation, Reel, Memory, MissLog } from '../types';

interface TimelineSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  notes: NoteType[];
  songs: MusicRecommendation[];
  reels: Reel[];
  memories: Memory[];
  missLogs: MissLog[];
}

interface TimelineItem {
  id: string;
  type: 'note' | 'song' | 'reel' | 'memory' | 'misses';
  title: string;
  subtitle?: string;
  timestamp: number;
  icon: React.ReactNode;
  color: string;
}

export default function TimelineSection({
  user,
  partner,
  notes,
  songs,
  reels,
  memories,
  missLogs,
}: TimelineSectionProps) {
  const getPartnerName = () => partner?.name || 'Partner';
  const getSenderName = (uid: string) => {
    if (uid === user?.uid) return 'You';
    return getPartnerName();
  };

  // Compile timeline items
  const compileTimeline = (): TimelineItem[] => {
    const list: TimelineItem[] = [];

    // 1. Add sticky notes
    notes.forEach((note) => {
      list.push({
        id: `note-${note.id}`,
        type: 'note',
        title: `${getSenderName(note.senderUid)} pinned a sticky note 📝`,
        subtitle: `"${note.text}"`,
        timestamp: note.timestamp,
        icon: <StickyNote className="w-3.5 h-3.5 text-amber-500" />,
        color: 'border-amber-400 bg-amber-50',
      });
    });

    // 2. Add song recommendations
    songs.forEach((song) => {
      list.push({
        id: `song-${song.id}`,
        type: 'song',
        title: `${getSenderName(song.senderUid)} shared a song ❤️`,
        subtitle: `"${song.songName}" by ${song.artist}`,
        timestamp: song.timestamp,
        icon: <Music className="w-3.5 h-3.5 text-sky-500" />,
        color: 'border-sky-400 bg-sky-50',
      });
    });

    // 3. Add reels
    reels.forEach((reel) => {
      list.push({
        id: `reel-${reel.id}`,
        type: 'reel',
        title: `${getSenderName(reel.senderUid)} recommended a shared clip 🎬`,
        subtitle: reel.note ? `"${reel.note}"` : `Saved dynamic video bookmark`,
        timestamp: reel.timestamp,
        icon: <Video className="w-3.5 h-3.5 text-purple-500" />,
        color: 'border-purple-400 bg-purple-50',
      });
    });

    // 4. Add memories
    memories.forEach((mem) => {
      list.push({
        id: `mem-${mem.id}`,
        type: 'memory',
        title: `${getSenderName(mem.senderUid)} pinned a memory in ${mem.category} 📸`,
        subtitle: mem.note ? `"${mem.note}"` : 'Uploaded a sweet photo to gallery',
        timestamp: mem.timestamp,
        icon: <Image className="w-3.5 h-3.5 text-rose-500" />,
        color: 'border-rose-400 bg-rose-50',
      });
    });

    // 5. Group misses by maker & day
    const missesByDay: { [key: string]: { me: number; partner: number; timestamp: number } } = {};
    missLogs.forEach((log) => {
      const dateStr = new Date(log.timestamp).toDateString();
      const isMe = log.senderUid === user?.uid;

      if (!missesByDay[dateStr]) {
        // Set timestamp to the start of the day
        const dayStart = new Date(log.timestamp);
        dayStart.setHours(12, 0, 0, 0);

        missesByDay[dateStr] = {
          me: 0,
          partner: 0,
          timestamp: dayStart.getTime(),
        };
      }

      if (isMe) {
        missesByDay[dateStr].me++;
      } else {
        missesByDay[dateStr].partner++;
      }
    });

    Object.entries(missesByDay).forEach(([dateStr, stats]) => {
      if (stats.me > 0) {
        list.push({
          id: `misses-me-${dateStr}`,
          type: 'misses',
          title: `You missed ${getPartnerName()} ${stats.me} times today! 😂`,
          subtitle: `Incredibly affectionate thoughts sent straight via tap signal.`,
          timestamp: stats.timestamp,
          icon: <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-400" />,
          color: 'border-rose-400 bg-rose-50/50',
        });
      }
      if (stats.partner > 0) {
        list.push({
          id: `misses-partner-${dateStr}`,
          type: 'misses',
          title: `${getPartnerName()} missed you ${stats.partner} times! 😘`,
          subtitle: `Your partner tapped the miss-you counter to lock in thoughts of you.`,
          timestamp: stats.timestamp,
          icon: <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-400" />,
          color: 'border-pink-400 bg-pink-50/50',
        });
      }
    });

    // Sort descending by timestamp
    return list.sort((a, b) => b.timestamp - a.timestamp);
  };

  const timeline = compileTimeline();

  const formatDateLabel = (ts: number) => {
    return new Date(ts).toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="px-4 pt-4 pb-8">
      {/* TIMELINE HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-center mb-6"
      >
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-58/40 px-3 py-1 rounded-full w-fit mx-auto mb-3 border border-rose-100/40">
          <Clock className="w-3.5 h-3.5" />
          The Story of Us
        </div>
        <h2 className="text-xl font-extrabold text-slate-800">Our Love Timeline</h2>
        <p className="text-[11px] text-slate-400 font-bold mt-1">
          A seamless history trace combining notes, songs, reels, photos, and misses.
        </p>
      </motion.div>

      {/* TIMELINE LIST */}
      {timeline.length === 0 ? (
        <div className="text-center p-10 bg-white/45 backdrop-blur-md border border-white/60 rounded-3xl text-sm text-slate-400 font-medium my-4">
          🌸 No timeline records yet. Populate misses, notes, or music to draft the chronicle!
        </div>
      ) : (
        <div className="relative pl-5 border-l-2 border-pink-200/55 ml-2.5 space-y-6">
          {timeline.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(0.3, idx * 0.05) }}
              className="relative"
            >
              {/* timeline bullet node */}
              <div
                className={`absolute -left-[27px] top-1.5 w-6.5 h-6.5 rounded-full border-2 bg-white flex items-center justify-center shadow-sm z-10 ${item.color.split(' ')[0]}`}
              >
                {item.icon}
              </div>

              {/* timeline item card */}
              <div className={`p-4 rounded-2xl border bg-white/65 backdrop-blur-sm shadow-xs`}>
                <span className="text-[9px] font-black tracking-wider text-slate-400 block mb-1 uppercase font-mono">
                  {formatDateLabel(item.timestamp)}
                </span>
                <h4 className="text-xs font-black text-slate-800 leading-tight">
                  {item.title}
                </h4>
                {item.subtitle && (
                  <p className="text-xs text-slate-500 font-bold mt-1 bg-white/40 p-2 rounded-xl italic border border-slate-100/50 leading-relaxed">
                    {item.subtitle}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
