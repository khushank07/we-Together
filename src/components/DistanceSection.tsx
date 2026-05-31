import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Compass, RefreshCw, Heart } from 'lucide-react';
import { UserProfile } from '../types';

interface DistanceSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  onUpdateLocation: (lat: number, lon: number) => Promise<void>;
}

export default function DistanceSection({ user, partner, onUpdateLocation }: DistanceSectionProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  
  const [mapMode, setMapMode] = useState<'radar' | 'maps'>('radar');
  const [activeUserMap, setActiveUserMap] = useState<'me' | 'partner'>('partner');

  // Fallback default coordinates if fields are unpopulated
  // Use Delhi & Noida coordinates as standard starting offsets
  const myLat = user?.latitude || 28.6139;
  const myLon = user?.longitude || 77.2090;
  
  const partnerLat = partner?.latitude || 28.5355;
  const partnerLon = partner?.longitude || 77.3910;

  // Haversine calculator
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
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
  };

  const currentDistance = calculateDistance(myLat, myLon, partnerLat, partnerLon);

  // Ping active location handler
  const pingGPSLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          await onUpdateLocation(latitude, longitude);
          setLastCheck(new Date());
        } catch (err) {
          console.error(err);
          setGpsError('Failed to save coordinates to database.');
        } finally {
          setGpsLoading(false);
        }
      },
      (error) => {
        console.error(error);
        setGpsError(`GPS Access Denied: ${error.message}. Using demo locations.`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  // Auto update every 5 minutes in background if tab is active
  useEffect(() => {
    pingGPSLocation(); // initial automatic sync
    const interval = setInterval(pingGPSLocation, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, []);

  const formatTime = (ts?: number) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="px-4 pt-4 pb-8">
      {/* Title / Head Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-center mb-6"
        id="distance-hero-summary"
      >
        <div className="flex items-center justify-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-100/40 px-3 py-1 rounded-full w-fit mx-auto mb-3 border border-indigo-100/40">
          <MapPin className="w-3.5 h-3.5 animate-bounce text-indigo-500" />
          Live GPS Radar Link
        </div>

        <h2 className="text-3xl font-black text-indigo-600 font-sans tracking-tight">
          {currentDistance.toFixed(1)} KM
        </h2>
        <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center justify-center gap-1">
          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 animate-pulse" />
          Only {currentDistance.toFixed(1)} km between two hearts ❤️
        </p>

        {gpsError && (
          <p className="text-[10px] text-rose-500 font-semibold mt-3 p-1.5 bg-rose-50 border border-rose-100 rounded-lg">
            {gpsError}
          </p>
        )}

        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            onClick={pingGPSLocation}
            disabled={gpsLoading}
            className="flex items-center gap-1.5 py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-full shadow-sm transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
            {gpsLoading ? 'Pinging GPS...' : 'Ping Location & Sync'}
          </button>
        </div>

        {lastCheck && (
          <p className="text-[9px] text-slate-400 font-bold mt-2">
            Last updated at: {lastCheck.toLocaleTimeString()}
          </p>
        )}
      </motion.div>

      {/* MODE TABS SELECTOR */}
      <div className="flex gap-2 p-1 bg-white/40 backdrop-blur-md rounded-2xl border border-slate-200/50 mb-6 font-bold text-xs select-none">
        <button
          onClick={() => setMapMode('radar')}
          className={`flex-1 py-2 text-center rounded-xl cursor-pointer transition-all uppercase text-[10px] font-black tracking-wider ${
            mapMode === 'radar'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          📡 Compass Radar
        </button>
        <button
          onClick={() => setMapMode('maps')}
          className={`flex-1 py-2 text-center rounded-xl cursor-pointer transition-all uppercase text-[10px] font-black tracking-wider ${
            mapMode === 'maps'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          🗺️ Actual Live Maps
        </button>
      </div>

      {mapMode === 'radar' ? (
        /* SVG INTERACTIVE LOVE RADAR */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-4 shadow-sm relative overflow-hidden flex flex-col items-center justify-center aspect-square mb-6"
          id="distance-love-radar"
        >
          {/* Radar concentric circular grid */}
          <div className="absolute w-[80%] aspect-square border border-dotted border-indigo-200/50 rounded-full animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute w-[60%] aspect-square border border-dotted border-indigo-200/60 rounded-full animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="absolute w-[40%] aspect-square border border-dotted border-indigo-200/70 rounded-full animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute w-[20%] aspect-square border border-dotted border-indigo-200/80 rounded-full" />

          {/* Dynamic Vector Canvas */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none p-6" viewBox="0 0 200 200">
            {/* Path linking the two hearts */}
            <path
              d="M 50,70 Q 100,140 150,130"
              fill="none"
              stroke="url(#gradient-line)"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              className="animate-[dash_20s_linear_infinite]"
            />

            {/* Glowing linear gradient defines */}
            <defs>
              <linearGradient id="gradient-line" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="50%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#F43F5E" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Pulsing heart inside the middle connecting curve */}
            <g transform="translate(93, 107) scale(0.65)" filter="url(#glow)">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="#F43F5E"
              />
            </g>
          </svg>

          {/* Custom Visual Markers Overlay */}
          <div className="relative w-full h-full flex items-center justify-between z-10 p-4 select-none">
            {/* Khushank coordinate badge */}
            <motion.div
              initial={{ x: -10, y: -30 }}
              animate={{ y: [-33, -27, -33] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              className="absolute left-6 top-16 flex flex-col items-center"
            >
              <div className="relative">
                {/* Outer pulsing ring */}
                <span className="absolute -inset-1.5 rounded-full bg-indigo-400/25 animate-ping z-0" />
                <div className="relative z-10 w-12 h-12 bg-white rounded-full border-2 border-indigo-400 overflow-hidden flex items-center justify-center shadow-md">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Khushank" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="font-extrabold text-xs text-indigo-500">🙋‍♂️</span>
                  )}
                </div>
              </div>
              <span className="mt-2 bg-indigo-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-sm">
                Khushank 📍
              </span>
              <span className="text-[8px] text-slate-400 font-mono mt-0.5">
                {user?.latitude ? `${user.latitude.toFixed(4)}, ${user.longitude?.toFixed(4)}` : 'Delhi'}
              </span>
            </motion.div>

            {/* Isha coordinate badge */}
            <motion.div
              initial={{ x: 10, y: 30 }}
              animate={{ y: [27, 33, 27] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute right-6 bottom-16 flex flex-col items-center"
            >
              <div className="relative">
                {/* Outer pulsing ring */}
                <span className="absolute -inset-1.5 rounded-full bg-rose-400/25 animate-ping z-0" />
                <div className="relative z-10 w-12 h-12 bg-white rounded-full border-2 border-rose-400 overflow-hidden flex items-center justify-center shadow-md">
                  {partner?.photoURL ? (
                    <img src={partner.photoURL} alt="Isha" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="font-extrabold text-xs text-rose-500">🙋‍♀️</span>
                  )}
                </div>
              </div>
              <span className="mt-2 bg-rose-500 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-sm">
                Isha 📍
              </span>
              <span className="text-[8px] text-slate-400 font-mono mt-0.5">
                {partner?.latitude ? `${partner.latitude.toFixed(4)}, ${partner.longitude?.toFixed(4)}` : 'Noida'}
              </span>
            </motion.div>
          </div>
        </motion.div>
      ) : (
        /* ACTUAL LIVE MAP EMBEDS */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-4 shadow-sm relative overflow-hidden mb-6 flex flex-col"
          id="distance-actual-maps"
        >
          <div className="text-center mb-3">
            <h3 className="text-xs font-black text-indigo-600 uppercase tracking-wider">
              {activeUserMap === 'me' ? 'Your Live Location (Delhi)' : `${partner?.name || 'Partner'}'s Live Location`}
            </h3>
            <p className="text-[9px] text-slate-400 mt-1 font-bold">
              GPS Coordinates: {activeUserMap === 'me' ? `${myLat.toFixed(5)}, ${myLon.toFixed(5)}` : `${partnerLat.toFixed(5)}, ${partnerLon.toFixed(5)}`}
            </p>
          </div>

          <div className="flex gap-2 mb-4 w-full justify-center select-none">
            <button
              onClick={() => setActiveUserMap('me')}
              className={`flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
                activeUserMap === 'me' ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white border-slate-250 text-slate-500 hover:bg-slate-50'
              }`}
            >
              My Map 🙋‍♂️
            </button>
            <button
              onClick={() => setActiveUserMap('partner')}
              className={`flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
                activeUserMap === 'partner' ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white border-slate-250 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {partner?.name || 'Partner'}'s Map 📍
            </button>
          </div>

          <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-indigo-50/50 relative">
            <iframe
              src={`https://maps.google.com/maps?q=${activeUserMap === 'me' ? myLat : partnerLat},${activeUserMap === 'me' ? myLon : partnerLon}&z=13&output=embed`}
              className="w-full h-full border-0 rounded-2xl"
              allowFullScreen={false}
              loading="lazy"
              title="Interactive Live Location Map"
            />
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${myLat},${myLon}&destination=${partnerLat},${partnerLon}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-gradient-to-tr from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white text-[10px] font-black uppercase tracking-wider text-center rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              🚗 Let's Drive to {partner?.name || 'Partner'} ❤️
            </a>
          </div>
        </motion.div>
      )}

      {/* FOOTER STATS COMPASS */}
      <motion.div
         initial={{ opacity: 0, y: 15 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 0.1 }}
         className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-slate-800"
         id="distance-location-logs"
      >
         <h3 className="text-xs font-black text-indigo-500 uppercase tracking-widest.5 mb-3.5 flex items-center gap-1.5">
           <Compass className="w-4 h-4 text-indigo-500" />
           Compass & Core Stats
         </h3>

         <div className="space-y-3.5 text-xs">
           <div className="flex items-center justify-between border-b border-indigo-50/50 pb-2.5">
             <span className="font-bold text-slate-500">Your latitude</span>
             <span className="font-semibold font-mono text-slate-700">{user?.latitude?.toFixed(5) || '28.6139 A'}</span>
           </div>
           <div className="flex items-center justify-between border-b border-indigo-50/50 pb-2.5">
             <span className="font-bold text-slate-500">Your longitude</span>
             <span className="font-semibold font-mono text-slate-700">{user?.longitude?.toFixed(5) || '77.2090 A'}</span>
           </div>
           <div className="flex items-center justify-between border-b border-indigo-50/50 pb-2.5">
             <span className="font-bold text-slate-500">Partner Coordinates</span>
             <span className="font-semibold font-mono text-slate-700">
               {partner?.latitude ? `${partner.latitude.toFixed(4)}, ${partner.longitude?.toFixed(4)}` : 'Not sync\'d yet'}
             </span>
           </div>
           <div className="flex items-center justify-between">
             <span className="font-bold text-slate-500">Last GPS Update</span>
             <span className="font-bold text-indigo-600">
               {user?.locationUpdatedAt ? formatTime(user.locationUpdatedAt) : 'Never'}
             </span>
           </div>
         </div>
      </motion.div>
    </div>
  );
}
