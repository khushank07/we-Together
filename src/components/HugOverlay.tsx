import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';

interface HugOverlayProps {
  activeHugSender: string | null;
  onClose: () => void;
}

export default function HugOverlay({ activeHugSender, onClose }: HugOverlayProps) {
  useEffect(() => {
    if (activeHugSender) {
      // Trigger haptic vibration feedback if supported
      if ('vibrate' in navigator) {
        navigator.vibrate([100, 50, 100, 50, 150]);
      }

      // Automatically close overlay after 4.5 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 4500);

      return () => clearTimeout(timer);
    }
  }, [activeHugSender, onClose]);

  return (
    <AnimatePresence>
      {activeHugSender && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-pink-500/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-white text-center select-none"
          id="virtual-hug-fullscreen-overlay"
        >
          {/* Concentric Pulsing Light Halos */}
          <div className="absolute w-[80vw] h-[80vw] max-w-[340px] rounded-full bg-white/10 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute w-[60vw] h-[60vw] max-w-[260px] rounded-full bg-white/10 animate-ping animate-pulse" style={{ animationDuration: '2s' }} />

          {/* Floating Emoji Particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 15 }).map((_, i) => {
              const xPos = Math.random() * 80 + 10;
              const size = Math.random() * 24 + 18;
              const delay = Math.random() * 2;
              const duration = Math.random() * 3 + 2.5;

              return (
                <motion.span
                  key={i}
                  initial={{ y: '110%', x: `${xPos}%`, opacity: 0, scale: 0.5 }}
                  animate={{
                    y: '-10%',
                    opacity: [0, 0.9, 0.9, 0],
                    scale: [0.6, 1.2, 0.9, 0.6],
                  }}
                  transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute text-pink-100/60"
                  style={{ fontSize: size }}
                >
                  {i % 3 === 0 ? '🤗' : i % 3 === 1 ? '💖' : '🫂'}
                </motion.span>
              );
            })}
          </div>

          {/* Main Card Icon Overlay */}
          <motion.div
            initial={{ scale: 0.3, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.3, y: -30, opacity: 0 }}
            transition={{ type: 'spring', damping: 15 }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="w-28 h-28 rounded-full bg-white text-pink-500 flex items-center justify-center text-5xl shadow-[0_15px_35px_rgba(244,63,94,0.3)] mb-6 border-4 border-pink-100">
              🤗
            </div>
            
            <h1 className="font-sans text-3xl font-black tracking-tight drop-shadow-md">
              HUG RECEIVED!
            </h1>
            
            <p className="text-lg font-extrabold mt-3 bg-white/15 px-6 py-2.5 rounded-full border border-white/20 shadow-xs flex items-center gap-1.5 justify-center w-fit mx-auto">
              <Heart className="w-5 h-5 fill-white text-white animate-pulse" />
              {activeHugSender} sent you a warm hug!
            </p>

            <span className="text-xs font-bold opacity-80 mt-4 uppercase tracking-widest font-mono">
              Feel the heartbeat syncing ❤️
            </span>

            <button
              onClick={onClose}
              className="mt-8 py-2 px-6 bg-white hover:bg-pink-50 text-pink-600 text-xs font-black rounded-full cursor-pointer shadow-md transition-all active:scale-95"
            >
              Send One Back 🤗
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
