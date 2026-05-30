import React from 'react';
import { motion } from 'motion/react';
import { Award, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface AchievementsSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  totalSongs: number;
  totalReels: number;
}

interface Badge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  icon: string;
  color: string;
}

export default function AchievementsSection({ user, partner, totalSongs, totalReels }: AchievementsSectionProps) {
  const meCount = user?.missCount || 0;
  const partnerCount = partner?.missCount || 0;
  const totalMisses = meCount + partnerCount;

  // Compute relationship age (August 5, 2025 to present)
  const anniversaryDate = new Date('2025-08-05T00:00:00').getTime();
  const currentDiffMs = Date.now() - anniversaryDate;
  const daysTogether = Math.floor(currentDiffMs / (1000 * 60 * 60 * 24));

  const badges: Badge[] = [
    {
      id: 'first-misses',
      title: 'First 100 Misses',
      description: 'You missed each other 100 times collectively! Cute obsessive behavior.',
      targetCount: 100,
      currentCount: totalMisses,
      icon: '💝',
      color: 'from-amber-400 to-yellow-500',
    },
    {
      id: 'grand-misses',
      title: '1,000 Misses Elite',
      description: 'An absolute fortress of love. 1,000 thoughts dedicated to your partner!',
      targetCount: 1000,
      currentCount: totalMisses,
      icon: '🏆',
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: 'first-song',
      title: 'First Melody Shared',
      description: 'Shared a song recommendation. Harmonizing together.',
      targetCount: 1,
      currentCount: totalSongs,
      icon: '🎵',
      color: 'from-sky-400 to-blue-500',
    },
    {
      id: 'first-reel',
      title: 'First Shared Laugh',
      description: 'Sent a shared video reel or laugh clip.',
      targetCount: 1,
      currentCount: totalReels,
      icon: '🔥',
      color: 'from-orange-400 to-amber-500',
    },
    {
      id: 'month-streak',
      title: '30 Day Love Warriors',
      description: 'Keep the love flame burning bright for over a month.',
      targetCount: 30,
      currentCount: daysTogether,
      icon: '⚔️',
      color: 'from-emerald-400 to-green-500',
    },
    {
      id: 'long-distance',
      title: 'Long Distance Warriors',
      description: 'Distance only fuels the fire. Always unlocked for Khushank & Isha!',
      targetCount: 1,
      currentCount: 1,
      icon: '🪐',
      color: 'from-rose-500 to-pink-500',
    },
  ];

  return (
    <div className="px-4 pt-4 pb-8">
      {/* HEADER CARD */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6 text-center"
      >
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-yellow-600 bg-yellow-105/40 px-3 py-1 rounded-full w-fit mx-auto mb-3 border border-yellow-100/40">
          <Award className="w-4 h-4 animate-spin text-yellow-500" style={{ animationDuration: '8s' }} />
          Love Achievements Book
        </div>
        <h2 className="text-xl font-extrabold text-slate-800">Couple Milestones</h2>
        <p className="text-[11px] text-slate-400 font-bold mt-1">
          Lock in sweet rewards & badges as you communicate, miss each other, and grow together.
        </p>
      </motion.div>

      {/* BADGES showcase */}
      <div className="grid grid-cols-1 gap-4">
        {badges.map((badge) => {
          const isUnlocked = badge.currentCount >= badge.targetCount;
          const progressPercent = Math.min(100, (badge.currentCount / badge.targetCount) * 100);

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-4 rounded-3xl border shadow-xs flex items-center gap-4 transition-all ${
                isUnlocked
                  ? 'bg-white/60 backdrop-blur-md border-white/60'
                  : 'bg-white/30 backdrop-blur-xs border-slate-200/50 opacity-80'
              }`}
            >
              {/* Badge Emblem */}
              <div
                className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-3xl shadow-sm relative overflow-hidden bg-gradient-to-tr ${
                  isUnlocked ? badge.color : 'from-slate-200 to-slate-300'
                }`}
              >
                <span className={isUnlocked ? 'animate-pulse' : 'grayscale'}>{badge.icon}</span>

                {!isUnlocked && (
                  <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-slate-500" />
                  </div>
                )}
              </div>

              {/* Text content details */}
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-black flex items-center gap-1 leading-tight ${isUnlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                  {badge.title}
                  {isUnlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 fill-emerald-50" />}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed font-bold">
                  {badge.description}
                </p>

                {/* Progress bar */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-205">
                    <div
                      className={`h-full rounded-full transition-all duration-550 ${
                        isUnlocked ? 'bg-rose-500' : 'bg-slate-300'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-slate-500 font-bold font-mono">
                    {badge.currentCount}/{badge.targetCount}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
