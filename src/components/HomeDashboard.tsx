import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MapPin, Music, Smile, Star, ArrowRight, Activity } from 'lucide-react';
import { UserProfile, TabType } from '../types';

interface HomeDashboardProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  onNavigate: (tab: TabType) => void;
  missLogsCount: { me: number; partner: number };
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export default function HomeDashboard({ user, partner, onNavigate, missLogsCount }: HomeDashboardProps) {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [timeSince, setTimeSince] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Relationship start date: Set to August 5, 2025
  const anniversaryDate = new Date('2025-08-05T00:00:00');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const difference = now.getTime() - anniversaryDate.getTime();

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / (1000 * 60)) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeSince({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Generate some romantic floating hearts on intervals
  useEffect(() => {
    const initialHearts = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 80 + 10, // 10% to 90%
      y: Math.random() * 20 + 80, // bottom area
      size: Math.random() * 16 + 12,
      delay: Math.random() * 5,
      duration: Math.random() * 6 + 6,
    }));
    setHearts(initialHearts);

    const interval = setInterval(() => {
      setHearts(prev => {
        const nextId = prev.length > 0 ? Math.max(...prev.map(h => h.id)) + 1 : 0;
        const newHeart = {
          id: nextId,
          x: Math.random() * 80 + 10,
          y: 90,
          size: Math.random() * 16 + 12,
          delay: 0,
          duration: Math.random() * 6 + 6,
        };
          // limit to max 15 floating hearts
        return [...prev.slice(-12), newHeart];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Format last seen helper
  const formatLastSeen = (timestamp?: number) => {
    if (!timestamp) return 'Offline';
    const secondsAgo = Math.floor((Date.now() - timestamp) / 1000);
    if (secondsAgo < 60) return 'Just now';
    const minsAgo = Math.floor(secondsAgo / 60);
    if (minsAgo < 60) return `${minsAgo}m ago`;
    const hoursAgo = Math.floor(minsAgo / 60);
    if (hoursAgo < 24) return `${hoursAgo}h ago`;
    return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Partner display name helper
  const getPartnerName = () => {
    return partner?.name || 'My Partner';
  };

  return (
    <div className="w-full pb-8">
      {/* Floating Hearts Background */}
      <div className="absolute inset-x-0 top-0 bottom-16 pointer-events-none overflow-hidden z-0">
        <AnimatePresence>
          {hearts.map(heart => (
            <motion.div
              key={heart.id}
              initial={{ y: '110%', x: `${heart.x}%`, opacity: 0, scale: 0.5 }}
              animate={{
                y: '-10%',
                x: [
                  `${heart.x}%`,
                  `${heart.x + (Math.random() * 15 - 7.5)}%`,
                  `${heart.x + (Math.random() * 15 - 7.5)}%`
                ],
                opacity: [0, 0.7, 0.7, 0],
                scale: [0.6, 1.1, 0.9, 0.5],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: heart.duration,
                delay: heart.delay,
                ease: 'easeInOut',
              }}
              className="absolute text-pink-400/30"
              style={{ fontSize: heart.size }}
            >
              ❤️
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Container */}
      <div className="relative z-10 px-4 pt-4">
        {/* Love Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-6 mb-6 rounded-3xl bg-white/45 backdrop-blur-md border border-white/60 shadow-[0_8px_30px_rgb(255,182,193,0.3)]"
          id="love-banner"
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-pink-500 bg-pink-100/50 px-3 py-1 rounded-full w-fit mx-auto mb-3">
            <Heart className="w-3 h-3 fill-pink-500 animate-pulse text-pink-500" />
            Connected Even When Apart
          </div>
          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-pink-600 drop-shadow-sm flex items-center justify-center gap-2">
            Khushank <span className="text-2xl animate-pulse">❤️</span> Isha
          </h1>
          
          {/* Real-time Indicator */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs">
            {partner?.online ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 font-semibold border border-emerald-100/50 shadow-sm animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {getPartnerName()} Online
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 text-slate-500 border border-slate-100/50">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                {getPartnerName()}: 🌙 Last seen {formatLastSeen(partner?.lastSeen)}
              </span>
            )}
          </div>
        </motion.div>

        {/* Counter of Togetherness Since */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          onClick={() => onNavigate(TabType.PROFILE)}
          className="cursor-pointer mb-6 p-4 rounded-3xl bg-gradient-to-r from-pink-500 to-rose-400 text-white shadow-[0_12px_30px_rgba(244,63,94,0.35)] relative overflow-hidden group"
          id="together-counter"
        >
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
          <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-rose-300/20 rounded-full blur-2xl" />
          
          <div className="text-center font-semibold text-xs tracking-wider uppercase opacity-90 mb-2.5 flex items-center justify-center gap-1">
            <Heart className="w-3.5 h-3.5 fill-current text-white animate-bounce" />
            Together Since
          </div>
          
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl py-2 px-1 border border-white/15">
              <span className="text-2xl font-bold font-mono">{timeSince.days}</span>
              <p className="text-[10px] uppercase opacity-80 font-semibold tracking-wider">Days</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl py-2 px-1 border border-white/15">
              <span className="text-2xl font-bold font-mono">{String(timeSince.hours).padStart(2, '0')}</span>
              <p className="text-[10px] uppercase opacity-80 font-semibold tracking-wider">Hours</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl py-2 px-1 border border-white/15">
              <span className="text-2xl font-bold font-mono">{String(timeSince.minutes).padStart(2, '0')}</span>
              <p className="text-[10px] uppercase opacity-80 font-semibold tracking-wider">Mins</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl py-2 px-1 border border-white/15">
              <span className="text-2xl font-bold font-mono">{String(timeSince.seconds).padStart(2, '0')}</span>
              <p className="text-[10px] uppercase opacity-80 font-semibold tracking-wider">Secs</p>
            </div>
          </div>
          <p className="text-[11px] text-center mt-2.5 opacity-80 font-sans font-medium">Since Aug 5, 2025 ❤️</p>
        </motion.div>

        {/* Dashboard Grid Card Features */}
        <div className="grid grid-cols-2 gap-4">
          
          {/* Miss Counter Status */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            onClick={() => onNavigate(TabType.MISSES)}
            className="cursor-pointer bg-white/60 backdrop-blur-lg border border-white/60 p-4 rounded-3xl shadow-sm text-slate-800 flex flex-col justify-between hover:bg-white/70 transition-colors"
            id="dashboard-card-misses"
          >
            <div>
              <div className="p-2 w-fit rounded-2xl bg-rose-50 text-rose-500 mb-3 border border-rose-100">
                <Heart className="w-5 h-5 fill-rose-400 text-rose-500" />
              </div>
              <h3 className="font-semibold text-xs text-rose-600 uppercase tracking-widest">Misses</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Live Scoreboard</p>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="text-lg font-extrabold text-slate-800">
                  {user?.missCount || 0}
                </span>
                <span className="text-[9px] text-slate-400 font-medium font-sans ml-1">me</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-extrabold text-rose-500">
                  {partner?.missCount || 0}
                </span>
                <span className="text-[9px] text-slate-400 font-medium font-sans ml-1">partner</span>
              </div>
            </div>
          </motion.div>

          {/* Current Mood Status */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => onNavigate(TabType.PROFILE)}
            className="cursor-pointer bg-white/60 backdrop-blur-lg border border-white/60 p-4 rounded-3xl shadow-sm text-slate-800 flex flex-col justify-between hover:bg-white/70 transition-colors"
            id="dashboard-card-mood"
          >
            <div>
              <div className="p-2 w-fit rounded-2xl bg-amber-50 text-amber-500 mb-3 border border-amber-100">
                <Smile className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-xs text-amber-600 uppercase tracking-widest">Partner Mood</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">{getPartnerName()}'s Vibe</p>
            </div>
            <div className="mt-4">
              <span className="text-sm font-bold bg-amber-50 text-amber-600 py-1.5 px-3 rounded-full border border-amber-100 flex items-center justify-center gap-1 font-sans">
                {partner?.currentMood || '🥰 Loving You'}
              </span>
            </div>
          </motion.div>

          {/* GPS Distance Status */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            onClick={() => onNavigate(TabType.DISTANCE)}
            className="cursor-pointer col-span-2 bg-white/60 backdrop-blur-lg border border-white/60 p-4 rounded-3xl shadow-sm text-slate-800 flex items-center justify-between hover:bg-white/70 transition-colors"
            id="dashboard-card-distance"
          >
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-indigo-50 text-indigo-500 border border-indigo-100">
                <MapPin className="w-6 h-6 animate-bounce text-indigo-500" />
              </div>
              <div>
                <h3 className="font-semibold text-xs text-indigo-600 uppercase tracking-widest">Distance Between Us</h3>
                <p className="text-xs text-slate-500 font-semibold mt-1">
                  {user?.latitude && partner?.latitude ? (
                    'Dynamic GPS Active'
                  ) : (
                    'Tap to request GPS'
                  )}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-indigo-600 tracking-tight">
                {user?.latitude && partner?.latitude ? (
                  `${calculateDistance(
                    user.latitude,
                    user.longitude || 0,
                    partner.latitude,
                    partner.longitude || 0
                  ).toFixed(1)} KM`
                ) : (
                  '73.4 KM'
                )}
              </p>
              <p className="text-[9px] text-slate-400 font-medium">hearts linked ❤️</p>
            </div>
          </motion.div>

          {/* Current Partner Song Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => onNavigate(TabType.MUSIC)}
            className="cursor-pointer col-span-2 bg-white/60 backdrop-blur-lg border border-white/60 p-4 rounded-3xl shadow-sm text-slate-800 hover:bg-white/70 transition-colors"
            id="dashboard-card-music"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-sky-50 text-sky-500 border border-sky-100">
                <Music className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-xs text-sky-600 uppercase tracking-widest flex items-center gap-1.5">
                  Partner Listening To
                </h3>
                <p className="text-sm font-bold text-slate-700 mt-1 truncate">
                  {partner?.currentSong || 'Choose a song together...'}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          </motion.div>
        </div>

        {/* Dynamic Highlight Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          onClick={() => onNavigate(TabType.NOTES)}
          className="cursor-pointer mt-6 p-4 rounded-2xl bg-white/40 border border-pink-100/50 hover:bg-white/60 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-500">Sticky Note Sync Live</span>
          </div>
          <span className="text-xs font-bold text-pink-500 flex items-center gap-1">
            Write one now <ArrowRight className="w-3 h-3" />
          </span>
        </motion.div>
      </div>
    </div>
  );
}

// Distance solver helper
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
