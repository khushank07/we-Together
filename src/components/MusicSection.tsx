import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Send, Plus, Disc, ExternalLink, Trash2, Heart } from 'lucide-react';
import { UserProfile, MusicRecommendation } from '../types';

interface MusicSectionProps {
  user: UserProfile | null;
  partner: UserProfile | null;
  musicRecommendations: MusicRecommendation[];
  onAddSongRecommendation: (songName: string, artist: string, spotifyLink: string, message: string) => Promise<void>;
  onDeleteSongRecommendation: (id: string) => Promise<void>;
  onUpdateCurrentSong: (song: string) => Promise<void>;
}

export default function MusicSection({
  user,
  partner,
  musicRecommendations,
  onAddSongRecommendation,
  onDeleteSongRecommendation,
  onUpdateCurrentSong,
}: MusicSectionProps) {
  const [currentSongInput, setCurrentSongInput] = useState(user?.currentSong || '');
  const [isUpdatingSong, setIsUpdatingSong] = useState(false);

  // Form states for recommending a song
  const [songName, setSongName] = useState('');
  const [artist, setArtist] = useState('');
  const [spotifyLink, setSpotifyLink] = useState('');
  const [message, setMessage] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  const getPartnerName = () => {
    return partner?.name || 'My Partner';
  };

  // Submit currently playing song
  const handleUpdateCurrentSong = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingSong(true);
    try {
      await onUpdateCurrentSong(currentSongInput.trim());
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingSong(false);
    }
  };

  // Submit new recommendation
  const handleRecommendSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songName.trim() || !artist.trim()) return;

    setFormLoading(true);
    setFormSuccess(false);

    try {
      await onAddSongRecommendation(
        songName.trim(),
        artist.trim(),
        spotifyLink.trim(),
        message.trim()
      );
      setSongName('');
      setArtist('');
      setSpotifyLink('');
      setMessage('');
      setFormSuccess(true);
      setTimeout(() => setFormSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="px-4 pt-4 pb-8">
      
      {/* SECTION A: CURRENTLY LISTENING */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6"
        id="currently-listening-card"
      >
        <h3 className="text-xs font-black text-sky-600 uppercase tracking-widest.5 mb-4 flex items-center gap-1.5">
          <Disc className="w-4 h-4 text-sky-400 animate-spin" style={{ animationDuration: '4s' }} />
          🎧 Currently Listening
        </h3>

        {/* Partner status */}
        <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100/40 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="text-2xl">🎵</span>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{getPartnerName()}'s Jam</p>
              <p className="text-sm font-extrabold text-slate-700 truncate mt-0.5">
                {partner?.currentSong || 'Listening to peaceful silence...'}
              </p>
            </div>
          </div>
          {partner?.currentSong && (
            <Heart className="w-5 h-5 fill-rose-500 text-rose-500 animate-pulse flex-shrink-0 ml-2" />
          )}
        </div>

        {/* Update your song form */}
        <form onSubmit={handleUpdateCurrentSong} className="space-y-3">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Update your current song
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Taylor Swift - Lover 💖"
              value={currentSongInput}
              onChange={(e) => setCurrentSongInput(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-sky-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isUpdatingSong}
              className="px-4 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl font-bold text-xs shadow-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              Update
            </button>
          </div>
          <p className="text-[9px] text-slate-400 font-bold">Your partner sees this updated instantly on their scoreboard!</p>
        </form>
      </motion.div>

      {/* SECTION B: RECOMMEND A SONG */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm mb-6"
        id="recommend-song-form-card"
      >
        <h3 className="text-xs font-black text-emerald-600 uppercase tracking-widest.5 mb-4 flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-emerald-500" />
          🎵 Recommend A Song
        </h3>

        <form onSubmit={handleRecommendSong} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Song Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Perfect"
                value={songName}
                onChange={(e) => setSongName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Artist *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ed Sheeran"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Spotify/Music Link (Optional)
            </label>
            <input
              type="url"
              placeholder="https://open.spotify.com/..."
              value={spotifyLink}
              onChange={(e) => setSpotifyLink(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Love Note for them
            </label>
            <textarea
              placeholder="e.g. Listen to this when you miss me ❤️"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-400 focus:outline-none"
            />
          </div>

          {formSuccess && (
            <p className="text-[10px] text-emerald-600 font-semibold p-2 bg-emerald-50 border border-emerald-100 rounded-xl text-center">
              Shared successfully! Your partner was notified. 💖
            </p>
          )}

          <button
            type="submit"
            disabled={formLoading}
            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 font-bold text-xs text-white rounded-2xl shadow-sm text-center flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            {formLoading ? 'Sharing love...' : 'Recommend to Partner'}
          </button>
        </form>
      </motion.div>

      {/* SHARED SONG RECOMMENDATIONS FEED */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
        id="recommendations-feed"
      >
        <span className="text-xs font-black text-rose-500 uppercase tracking-widest.5 block">
          🎵 Love Jukebox Feed
        </span>

        {musicRecommendations.length === 0 ? (
          <div className="text-center p-8 bg-white/45 backdrop-blur-md border border-white/60 rounded-3xl text-sm text-slate-400 font-medium">
            🐾 No song recommendations shared yet. Suggest the first melody now!
          </div>
        ) : (
          <div className="space-y-3.5 pb-4">
            {musicRecommendations.map((rec) => {
              const isMe = rec.senderUid === user?.uid;
              return (
                <div
                  key={rec.id}
                  className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-4 shadow-sm relative group hover:bg-white/70 transition-colors"
                >
                  {/* Delete button */}
                  {isMe && (
                    <button
                      onClick={() => onDeleteSongRecommendation(rec.id)}
                      className="absolute right-3.5 top-3.5 p-1 text-slate-300 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-1">💿</span>
                    <div className="flex-1 min-w-0 pr-6">
                      <p className="text-xs font-black text-slate-800 tracking-tight truncate">
                        {rec.songName}
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold mt-0.5">
                        by {rec.artist}
                      </p>

                      {rec.message && (
                        <p className="mt-2.5 text-xs text-slate-600 bg-rose-50/40 p-2 border border-rose-100/30 rounded-xl leading-relaxed italic">
                          " {rec.message} "
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between text-[9px] text-slate-400 font-bold">
                        <span>
                          Shared by {isMe ? 'You' : getPartnerName()}
                        </span>
                        {rec.spotifyLink && (
                          <a
                            href={rec.spotifyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-500 hover:text-emerald-600 font-bold flex items-center gap-0.5 inline-flex"
                          >
                            Listen in Spotify <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
