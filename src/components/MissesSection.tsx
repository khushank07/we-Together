import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Award, Calendar, Zap, MessageCircleHeart } from 'lucide-react';
import { UserProfile, MissLog } from '../types';

interface MissesSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  missLogs: MissLog[];
  onAddMissLog: () => Promise<void>;
}

interface TapHeart {
  id: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export default function MissesSection({ user, partner, missLogs, onAddMissLog }: MissesSectionProps) {
  const [tapHearts, setTapHearts] = useState<TapHeart[]>([]);
  const [isPressing, setIsPressing] = useState(false);
  const [prevLead, setPrevLead] = useState<'me' | 'partner' | 'tied'>('tied');
  const [showConfetti, setShowConfetti] = useState(false);

  const meCount = user?.missCount || 0;
  const partnerCount = partner?.missCount || 0;
  const totalDifference = Math.abs(meCount - partnerCount);

  // Compute current leader
  const getLeaderText = () => {
    if (meCount > partnerCount) {
      return `You are winning by ${totalDifference} misses 😂`;
    } else if (partnerCount > meCount) {
      return `${partner?.name || 'Partner'} is winning by ${totalDifference} misses 😘`;
    }
    return `You're perfectly tied! ❤️`;
  };

  const getLeaderStatus = (): 'me' | 'partner' | 'tied' => {
    if (meCount > partnerCount) return 'me';
    if (partnerCount > meCount) return 'partner';
    return 'tied';
  };

  // Trigger confetti when leader changes
  useEffect(() => {
    const currentLead = getLeaderStatus();
    if (prevLead !== 'tied' && currentLead !== prevLead) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(timer);
    }
    setPrevLead(currentLead);
  }, [meCount, partnerCount]);

  // Relationship Title based on differences
  const getRelationshipTitle = () => {
    if (totalDifference <= 50) return { title: 'Tied in Love ❤️', color: 'text-rose-500 bg-rose-50 border-rose-100' };
    if (totalDifference <= 200) return { title: 'Close Battle 😏', color: 'text-amber-600 bg-amber-50 border-amber-100' };
    if (totalDifference <= 400) return { title: 'Obsessed Zone 😍', color: 'text-pink-600 bg-pink-50 border-pink-100' };
    return { title: 'Hopelessly in Love 🤭', color: 'text-purple-600 bg-purple-50 border-purple-100' };
  };

  // Stats calculators based on logs
  const getStats = () => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    let todayMe = 0, todayPartner = 0;
    let weekMe = 0, weekPartner = 0;
    let monthMe = 0, monthPartner = 0;

    missLogs.forEach(log => {
      const diff = now - log.timestamp;
      const isMe = log.senderUid === user?.uid;

      if (diff < oneDay) {
        if (isMe) todayMe++; else todayPartner++;
      }
      if (diff < oneWeek) {
        if (isMe) weekMe++; else weekPartner++;
      }
      if (diff < oneMonth) {
        if (isMe) monthMe++; else monthPartner++;
      }
    });

    return {
      today: { me: todayMe, partner: todayPartner },
      week: { me: weekMe, partner: weekPartner },
      month: { me: monthMe, partner: monthPartner },
    };
  };

  const stats = getStats();

  // Tap missed handler
  const handleMissTap = async (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsPressing(true);
    setTimeout(() => setIsPressing(false), 150);

    // Spawn 3 mini hearts at coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newHearts = Array.from({ length: 3 }, (_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() * 40 - 20),
      y: y + (Math.random() * 40 - 20),
      scale: Math.random() * 0.6 + 0.6,
      rotation: Math.random() * 60 - 30,
    }));

    setTapHearts(prev => [...prev, ...newHearts]);
    
    // Cleanup tap hearts
    setTimeout(() => {
      setTapHearts(prev => prev.filter(h => !newHearts.find(nh => nh.id === h.id)));
    }, 1000);

    // Call database
    await onAddMissLog();
  };

  // Generate date list for heatmap (last 28 days)
  const getHeatmapData = () => {
    const days = 28;
    const list = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const isString = d.toDateString();
      
      // count logs on this day
      const count = missLogs.filter(log => {
        const logDate = new Date(log.timestamp);
        return logDate.toDateString() === isString;
      }).length;

      list.push({
        date: d,
        count,
        label: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      });
    }
    return list;
  };

  const heatmap = getHeatmapData();

  return (
    <div className="px-4 pt-4 pb-8 relative">
      {/* Lead Switch Confetti Overlay */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
          <div className="text-3xl text-pink-500 animate-bounce">
            🎉 Lead Changed! 🎉
          </div>
        </div>
      )}

      {/* Main Scoreboard */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-center mb-6"
        id="misses-scoreboard"
      >
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-pink-600 bg-pink-100/40 px-3 py-1 rounded-full w-fit mx-auto mb-3 border border-pink-100/40">
          <Award className="w-3.5 h-3.5" />
          🏆 Miss Championship
        </div>

        <div className="grid grid-cols-2 gap-4 my-4 relative">
          {/* Middle Heart divider */}
          <div className="absolute inset-y-0 left-1/2 -ml-3 flex items-center justify-center pointer-events-none">
            <span className="w-6 h-6 rounded-full bg-pink-100 border border-white flex items-center justify-center text-xs shadow-sm">
              ⚡
            </span>
          </div>

          {/* Khushank's section */}
          <div className="p-3 bg-white/40 border border-white/50 rounded-2xl">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Khushank</h4>
            <p className="text-3xl font-extrabold text-slate-800 mt-1 font-sans">
              {user?.email?.includes('khushank') ? meCount : partnerCount}
            </p>
            <span className="text-[10px] text-pink-500 font-semibold flex items-center justify-center gap-0.5 mt-1">
              Misses ❤️
            </span>
          </div>

          {/* Isha's section */}
          <div className="p-3 bg-white/40 border border-white/50 rounded-2xl">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Isha</h4>
            <p className="text-3xl font-extrabold text-pink-600 mt-1 font-sans">
              {user?.email?.includes('khushank') ? partnerCount : meCount}
            </p>
            <span className="text-[10px] text-pink-500 font-semibold flex items-center justify-center gap-0.5 mt-1">
              Misses ❤️
            </span>
          </div>
        </div>

        {/* Dynamic score summary */}
        <p className="text-xs font-bold text-slate-600 mt-3 py-1 bg-slate-50/50 rounded-lg border border-slate-100/30">
          {getLeaderText()}
        </p>

        {/* Dynamic Title badge */}
        <div className={`mt-3 py-1.5 px-4 rounded-xl text-xs font-extrabold border shadow-sm w-fit mx-auto ${getRelationshipTitle().color}`}>
          {getRelationshipTitle().title}
        </div>
      </motion.div>

      {/* BIG MISS YOU INTERACTIVE TAPPING BUTTON */}
      <div className="flex flex-col items-center justify-center my-8 relative">
        <AnimatePresence>
          {tapHearts.map(heart => (
            <motion.div
              key={heart.id}
              initial={{ opacity: 1, scale: 0.1, y: 0, x: heart.x }}
              animate={{
                opacity: 0,
                scale: heart.scale * 1.5,
                y: -120,
                x: heart.x + (Math.random() * 40 - 20),
                rotate: heart.rotation,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute text-2xl text-rose-500 pointer-events-none select-none z-20"
              style={{ left: heart.x, top: heart.y }}
            >
              ❤️
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleMissTap}
          className={`relative z-10 w-44 h-44 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-rose-400 text-white font-extrabold shadow-[0_15px_40px_rgba(244,63,94,0.45)] border-4 border-white flex flex-col items-center justify-center group outline-none select-none transition-shadow ${
            isPressing ? 'scale-[0.93]' : ''
          }`}
          id="miss-button-press"
        >
          {/* Animated pulse halo */}
          <div className="absolute inset-0 rounded-full bg-pink-400/30 -z-10 animate-ping group-hover:block" style={{ animationDuration: '2s' }} />

          <Heart className="w-12 h-12 fill-white text-white drop-shadow-md animate-bounce mb-1" />
          <span className="text-sm font-black uppercase tracking-widest text-shadow-sm leading-tight">
            I MISS YOU
          </span>
          <span className="text-[10px] uppercase opacity-90 tracking-wider mt-0.5 font-bold">
            Tap to send 💌
          </span>
        </motion.button>
        <p className="text-[11px] text-slate-400 font-medium text-center mt-3">
          Taps store real timestamps & update live heatmap
        </p>
      </div>

      {/* CORE STATS HISTORY */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6"
        id="misses-history-stats"
      >
        <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest.5 mb-4 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-rose-500" />
          Miss History Summary
        </h3>

        <div className="space-y-3.5">
          {/* Today row */}
          <div className="flex items-center justify-between border-b border-pink-50/70 pb-2">
            <span className="text-xs font-bold text-slate-500">Today</span>
            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="text-slate-700">Me: {stats.today.me}</span>
              <span className="text-rose-500">Partner: {stats.today.partner}</span>
            </div>
          </div>
          {/* This Week row */}
          <div className="flex items-center justify-between border-b border-pink-50/70 pb-2">
            <span className="text-xs font-bold text-slate-500">This Week</span>
            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="text-slate-700">Me: {stats.week.me}</span>
              <span className="text-rose-500">Partner: {stats.week.partner}</span>
            </div>
          </div>
          {/* This Month row */}
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-500">This Month</span>
            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="text-slate-700">Me: {stats.month.me}</span>
              <span className="text-rose-500">Partner: {stats.month.partner}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* GITHUB STYLE LOVE HEATMAP */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-slate-800"
        id="misses-heatmap-card"
      >
        <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest.5 mb-2.5 flex items-center gap-1.5">
          <MessageCircleHeart className="w-4 h-4 text-rose-500" />
          ❤️ Love Heatmap
        </h3>
        <p className="text-[10px] text-slate-400 mb-4 leading-normal">
          GitHub-style heat grid mapping the days we missed each other most over the last 4 weeks.
        </p>

        {/* Grid display */}
        <div className="grid grid-cols-7 gap-2">
          {heatmap.map((cell, idx) => {
            // color intensity based on counts
            let colorClass = 'bg-slate-100 border-slate-200/50';
            if (cell.count > 0 && cell.count <= 2) {
              colorClass = 'bg-rose-100 hover:bg-rose-200 border-rose-200';
            } else if (cell.count > 2 && cell.count <= 7) {
              colorClass = 'bg-rose-300 hover:bg-rose-400 border-rose-400 text-white';
            } else if (cell.count > 7) {
              colorClass = 'bg-rose-500 hover:bg-rose-600 border-rose-600 text-white';
            }

            return (
              <div
                key={idx}
                className={`relative group aspect-square rounded-lg border flex flex-col items-center justify-center text-[9px] font-bold transition-all duration-300 cursor-pointer ${colorClass}`}
              >
                <span>{cell.count > 0 ? cell.count : ''}</span>
                {/* Tooltip on hover */}
                <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[8px] font-medium py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-30 shadow-md">
                  {cell.label}: {cell.count} misses
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-2 text-[9px] text-slate-400 font-bold mt-4">
          <span>Less</span>
          <span className="w-3.5 h-3.5 bg-slate-100 border border-slate-200 rounded-md" />
          <span className="w-3.5 h-3.5 bg-rose-100 border border-rose-200 rounded-md" />
          <span className="w-3.5 h-3.5 bg-rose-300 border border-rose-400 rounded-md" />
          <span className="w-3.5 h-3.5 bg-rose-500 border border-rose-600 rounded-md" />
          <span>More</span>
        </div>
      </motion.div>
    </div>
  );
}
