import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Music,
  StickyNote,
  MapPin,
  Smile,
  User,
  Home,
  LogOut,
  Image,
  Award,
  Video,
  Clock,
  Compass,
  MessageCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  increment,
  getDocs,
  getDocFromServer,
} from 'firebase/firestore';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';

// Core imports
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { UserProfile, MissLog, MusicRecommendation, Reel, StickyNote as StickyNoteType, Memory, TabType, HugEvent, ChatMessage } from './types';

// Parts imports
import HomeDashboard from './components/HomeDashboard';
import MissesSection from './components/MissesSection';
import DistanceSection from './components/DistanceSection';
import MusicSection from './components/MusicSection';
import NotesSection from './components/NotesSection';
import MemoriesSection from './components/MemoriesSection';
import ReelsSection from './components/ReelsSection';
import AchievementsSection from './components/AchievementsSection';
import TimelineSection from './components/TimelineSection';
import HugOverlay from './components/HugOverlay';
import MessengerSection from './components/MessengerSection';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [domainError, setDomainError] = useState<boolean>(false);
  const [copiedDomain, setCopiedDomain] = useState<boolean>(false);

  // Firestore Live States
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<UserProfile | null>(null);
  const [missLogs, setMissLogs] = useState<MissLog[]>([]);
  const [notes, setNotes] = useState<StickyNoteType[]>([]);
  const [musicRecommendations, setMusicRecommendations] = useState<MusicRecommendation[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Subdivided sections inside profile tab
  const [profileSubTab, setProfileSubTab] = useState<'settings' | 'memories' | 'reels' | 'achievements' | 'timeline'>('settings');

  // Virtual Hug triggers
  const [activeHugSender, setActiveHugSender] = useState<string | null>(null);

  // Navigation Active Tab
  const [activeTab, setActiveTab] = useState<TabType>(TabType.HOME);

  // Initialize and validate connection
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // Validate allowed emails
  const isAllowedEmail = (email: string | null) => {
    if (!email) return false;
    const e = email.toLowerCase();
    return (
      e === 'khushankys@gmail.com' ||
      e.includes('isha') ||
      e === 'isha@gmail.com' ||
      e === 'khushank@gmail.com' ||
      e === 'isha.love.khushank@gmail.com'
    );
  };

  // Profile Roles detection
  const getUserProfileName = (email: string | null) => {
    if (!email) return 'User';
    const e = email.toLowerCase();
    if (e === 'khushankys@gmail.com' || e.includes('khushank')) return 'Khushank';
    return 'Isha';
  };

  // Listen to Auth State Changed
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (gUser) => {
      setAuthLoading(true);
      setAuthError(null);

      if (gUser) {
        // Enforce Allowed Emails constraint
        if (!isAllowedEmail(gUser.email)) {
          setAuthError('Sorry ❤️ This app is only for Khushank & Isha.');
          await signOut(auth);
          setFirebaseUser(null);
          setAuthLoading(false);
          return;
        }

        setFirebaseUser(gUser);

        // Sync and initialize the User Profile record inside Firestore
        const userRef = doc(db, 'users', gUser.uid);
        const name = getUserProfileName(gUser.email);
        const email = gUser.email || '';
        const photoURL = gUser.photoURL || '';

        try {
          // Check if profile exists first to preserve stats
          onSnapshot(userRef, async (snap) => {
            if (!snap.exists()) {
              await setDoc(userRef, {
                uid: gUser.uid,
                name,
                email,
                photoURL,
                online: true,
                lastSeen: Date.now(),
                currentMood: '🥰 Missing You',
                currentSong: 'Perfect - Ed Sheeran 💖',
                missCount: 0,
              });
            } else {
              // update status as online
              await updateDoc(userRef, {
                online: true,
                lastSeen: Date.now(),
              });
            }
          });
        } catch (err) {
          console.error('Error syncing auth user profile: ', err);
        }
      } else {
        setFirebaseUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Presence Engine
  useEffect(() => {
    if (!firebaseUser) return;

    const handleWindowUnload = () => {
      const userRef = doc(db, 'users', firebaseUser.uid);
      updateDoc(userRef, {
        online: false,
        lastSeen: Date.now(),
      });
    };

    window.addEventListener('beforeunload', handleWindowUnload);
    return () => {
      handleWindowUnload();
      window.removeEventListener('beforeunload', handleWindowUnload);
    };
  }, [firebaseUser]);

  // Real-time Database Listeners
  useEffect(() => {
    if (!firebaseUser) return;

    // 1. Listen to YOUR profile
    const unUserProfile = onSnapshot(
      doc(db, 'users', firebaseUser.uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`)
    );

    // 2. Listen to PARTNER profile (the other document in `users` collection)
    const unPartnerProfile = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = snap.docs
          .map((doc) => doc.data() as UserProfile)
          .filter((p) => p.uid !== firebaseUser.uid);
        if (list.length > 0) {
          setPartnerProfile(list[0]);
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    // 3. Listen to Miss logs (ordered by timestamp descending)
    const unMissLogs = onSnapshot(
      query(collection(db, 'miss_logs'), orderBy('timestamp', 'desc')),
      (snap) => {
        setMissLogs(snap.docs.map((doc) => doc.data() as MissLog));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'miss_logs')
    );

    // 4. Listen to Notes
    const unNotes = onSnapshot(
      query(collection(db, 'notes'), orderBy('timestamp', 'desc')),
      (snap) => {
        setNotes(snap.docs.map((doc) => doc.data() as StickyNoteType));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'notes')
    );

    // 5. Listen to Music list
    const unMusic = onSnapshot(
      query(collection(db, 'music_recommendations'), orderBy('timestamp', 'desc')),
      (snap) => {
        setMusicRecommendations(snap.docs.map((doc) => doc.data() as MusicRecommendation));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'music_recommendations')
    );

    // 6. Listen to Reels
    const unReels = onSnapshot(
      query(collection(db, 'reels'), orderBy('timestamp', 'desc')),
      (snap) => {
        setReels(snap.docs.map((doc) => doc.data() as Reel));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'reels')
    );

    // 7. Listen to Memories
    const unMemories = onSnapshot(
      query(collection(db, 'memories'), orderBy('timestamp', 'desc')),
      (snap) => {
        setMemories(snap.docs.map((doc) => doc.data() as Memory));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'memories')
    );

    // 8. Listen to Virtual Hugs to fire active banners
    const unHugs = onSnapshot(
      query(collection(db, 'hugs'), orderBy('timestamp', 'desc'), limit(1)),
      (snap) => {
        if (!snap.empty) {
          const hugObj = snap.docs[0].data() as HugEvent;
          // Trigger overlay only if hug was within last 15 seconds AND sender is NOT the current user
          const isRecent = Date.now() - hugObj.timestamp < 15000;
          if (isRecent && hugObj.senderUid !== firebaseUser.uid) {
            setActiveHugSender(hugObj.senderName);
          }
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'hugs')
    );

    // 9. Listen to Live Chat Messages
    const unChats = onSnapshot(
      query(collection(db, 'chats'), orderBy('timestamp', 'asc'), limit(150)),
      (snap) => {
        setChatMessages(snap.docs.map((doc) => doc.data() as ChatMessage));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'chats')
    );

    return () => {
      unUserProfile();
      unPartnerProfile();
      unMissLogs();
      unNotes();
      unMusic();
      unReels();
      unMemories();
      unHugs();
      unChats();
    };
  }, [firebaseUser]);

  // Handle Google Login Trigger
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setDomainError(false);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error('Sign-in Error Details:', err);
      const isDomainIssue = 
        err?.code === 'auth/unauthorized-domain' || 
        String(err?.message || '').toLowerCase().includes('unauthorized-domain') ||
        String(err?.message || '').toLowerCase().includes('authorized domain') ||
        String(err || '').toLowerCase().includes('unauthorized-domain');
      
      if (isDomainIssue) {
        setDomainError(true);
        setAuthError('Domain Authorization Needed: Vercel must be authorized in your Firebase console.');
      } else if (err?.code === 'auth/popup-blocked') {
        setAuthError('Popup Blocked: Please allow popups for this website in your browser settings to log in.');
      } else if (err?.code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in was closed before completion. Please try again.');
      } else {
        setAuthError(err?.message || 'Authentication failed. Please use Google Login.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Sign Out Presence Closure before executing Auth Sign-out
  const handleSignOut = async () => {
    if (firebaseUser) {
      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        await updateDoc(userRef, {
          online: false,
          lastSeen: Date.now(),
        });
      } catch (err) {
        console.error(err);
      }
    }
    await signOut(auth);
    setUserProfile(null);
    setPartnerProfile(null);
  };

  // Action: Add Miss Log
  const handleAddMissLog = async () => {
    if (!firebaseUser) return;
    const logId = doc(collection(db, 'miss_logs')).id;
    const logPath = `miss_logs/${logId}`;
    try {
      // 1. Add log entry
      await setDoc(doc(db, 'miss_logs', logId), {
        id: logId,
        senderUid: firebaseUser.uid,
        timestamp: Date.now(),
      });
      // 2. Increment user counter
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        missCount: increment(1),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, logPath);
    }
  };

  // Action: Add Recommendation
  const handleAddSongRecommendation = async (songName: string, artist: string, spotifyLink: string, message: string) => {
    if (!firebaseUser) return;
    const recId = doc(collection(db, 'music_recommendations')).id;
    const recPath = `music_recommendations/${recId}`;
    try {
      await setDoc(doc(db, 'music_recommendations', recId), {
        id: recId,
        songName,
        artist,
        spotifyLink,
        message,
        senderUid: firebaseUser.uid,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, recPath);
    }
  };

  // Action: Delete Recommendation
  const handleDeleteSongRecommendation = async (id: string) => {
    const path = `music_recommendations/${id}`;
    try {
      await deleteDoc(doc(db, 'music_recommendations', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Action: Update user's currently playing song
  const handleUpdateCurrentSong = async (song: string) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        currentSong: song,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Action: Update user's current mood
  const handleUpdateMood = async (mood: string) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        currentMood: mood,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Action: Update avatar/profile picture
  const handleUpdateAvatar = async (photoURL: string) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        photoURL,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Action: Add GPS Location Coordinates
  const handleUpdateLocation = async (lat: number, lon: number) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        latitude: lat,
        longitude: lon,
        locationUpdatedAt: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Action: Sync Sticky Notes
  const handleAddNote = async (text: string, color: string) => {
    if (!firebaseUser) return;
    const noteId = doc(collection(db, 'notes')).id;
    const path = `notes/${noteId}`;
    try {
      await setDoc(doc(db, 'notes', noteId), {
        id: noteId,
        text,
        color,
        senderUid: firebaseUser.uid,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteNote = async (id: string) => {
    const path = `notes/${id}`;
    try {
      await deleteDoc(doc(db, 'notes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Action: Share Video Reel
  const handleAddReel = async (url: string, recipient: 'khushank' | 'isha', note: string) => {
    if (!firebaseUser) return;
    const reelId = doc(collection(db, 'reels')).id;
    const path = `reels/${reelId}`;
    try {
      await setDoc(doc(db, 'reels', reelId), {
        id: reelId,
        url,
        recipient,
        note,
        senderUid: firebaseUser.uid,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteReel = async (id: string) => {
    const path = `reels/${id}`;
    try {
      await deleteDoc(doc(db, 'reels', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Action: Memory Pin
  const handleAddMemory = async (category: 'selfies' | 'trips' | 'memes' | 'screenshots', imageURL: string, note: string) => {
    if (!firebaseUser) return;
    const memoryId = doc(collection(db, 'memories')).id;
    const path = `memories/${memoryId}`;
    try {
      await setDoc(doc(db, 'memories', memoryId), {
        id: memoryId,
        category,
        imageURL,
        note,
        senderUid: firebaseUser.uid,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    const path = `memories/${id}`;
    try {
      await deleteDoc(doc(db, 'memories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Action: Send Virtual Hug Event
  const handleSendHug = async () => {
    if (!firebaseUser || !userProfile) return;
    const hugId = doc(collection(db, 'hugs')).id;
    const path = `hugs/${hugId}`;
    try {
      await setDoc(doc(db, 'hugs', hugId), {
        id: hugId,
        senderUid: firebaseUser.uid,
        senderName: userProfile.name,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  // Action: Send Real-Time Messenger chat message
  const handleSendChatMessage = async (text: string) => {
    if (!firebaseUser || !userProfile) return;
    const msgId = doc(collection(db, 'chats')).id;
    const path = `chats/${msgId}`;
    try {
      await setDoc(doc(db, 'chats', msgId), {
        id: msgId,
        senderUid: firebaseUser.uid,
        senderName: userProfile.name,
        senderPhoto: userProfile.photoURL || '',
        text,
        timestamp: Date.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  // Action: Mark specific messages as read/seen
  const handleMarkMessagesAsRead = async (messageIds: string[]) => {
    if (!firebaseUser) return;
    try {
      const updates = messageIds.map((msgId) => {
        return updateDoc(doc(db, 'chats', msgId), {
          readAt: Date.now(),
        });
      });
      await Promise.all(updates);
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  };


  // Navigations switcher rendering
  const renderTabContent = () => {
    switch (activeTab) {
      case TabType.HOME:
        return (
          <HomeDashboard
            user={userProfile}
            partner={partnerProfile}
            onNavigate={(tab) => setActiveTab(tab)}
            missLogsCount={{
              me: userProfile?.missCount || 0,
              partner: partnerProfile?.missCount || 0,
            }}
          />
        );
      case TabType.MISSES:
        return (
          <MissesSection
            user={userProfile}
            partner={partnerProfile}
            missLogs={missLogs}
            onAddMissLog={handleAddMissLog}
          />
        );
      case TabType.DISTANCE:
        return (
          <DistanceSection
            user={userProfile}
            partner={partnerProfile}
            onUpdateLocation={handleUpdateLocation}
          />
        );
      case TabType.MUSIC:
        return (
          <MusicSection
            user={userProfile}
            partner={partnerProfile}
            musicRecommendations={musicRecommendations}
            onAddSongRecommendation={handleAddSongRecommendation}
            onDeleteSongRecommendation={handleDeleteSongRecommendation}
            onUpdateCurrentSong={handleUpdateCurrentSong}
          />
        );
      case TabType.NOTES:
        return (
          <NotesSection
            user={userProfile}
            partner={partnerProfile}
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        );
      case TabType.ALBUM:
        return (
          <MemoriesSection
            user={userProfile}
            partner={partnerProfile}
            memories={memories}
            onAddMemory={handleAddMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        );
      case TabType.CHAT:
        return (
          <MessengerSection
            user={userProfile}
            partner={partnerProfile}
            messages={chatMessages}
            onSendMessage={handleSendChatMessage}
            onMarkAsRead={handleMarkMessagesAsRead}
          />
        );
      case TabType.PROFILE:
        return renderProfileTab();
      default:
        return null;
    }
  };

  // Helper inside profile page to switch media scrapbooks
  const renderProfileTab = () => {
    const MOOD_OPTIONS = [
      '🥰 Missing You',
      '😍 In Love',
      '😭 Sad',
      '😴 Sleepy',
      '🤗 Need Hug',
      '😡 Angry',
      '😎 Chill',
    ];

    const getPartnerName = () => partnerProfile?.name || 'Partner';

    return (
      <div className="px-4 pt-4 pb-8">
        
        {/* SUB NAVIGATION TAB HEADER */}
        <div className="flex gap-1 overflow-x-auto pb-4 scrollbar-none select-none border-b border-rose-50/50 mb-6">
          <button
            onClick={() => setProfileSubTab('settings')}
            className={`py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
              profileSubTab === 'settings'
                ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                : 'bg-white/40 text-slate-500 border-slate-200/50 hover:bg-white'
            }`}
          >
            👤 Me & Mood
          </button>
          <button
            onClick={() => setProfileSubTab('memories')}
            className={`py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
              profileSubTab === 'memories'
                ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                : 'bg-white/40 text-slate-500 border-slate-200/50 hover:bg-white'
            }`}
          >
            📸 Memory Wall
          </button>
          <button
            onClick={() => setProfileSubTab('reels')}
            className={`py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
              profileSubTab === 'reels'
                ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                : 'bg-white/40 text-slate-500 border-slate-200/50 hover:bg-white'
            }`}
          >
            🎬 Shared Reels
          </button>
          <button
            onClick={() => setProfileSubTab('achievements')}
            className={`py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
              profileSubTab === 'achievements'
                ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                : 'bg-white/40 text-slate-500 border-slate-200/50 hover:bg-white'
            }`}
          >
            🏆 Achievements
          </button>
          <button
            onClick={() => setProfileSubTab('timeline')}
            className={`py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
              profileSubTab === 'timeline'
                ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                : 'bg-white/40 text-slate-500 border-slate-200/50 hover:bg-white'
            }`}
          >
            📖 Chronicle
          </button>
        </div>

        {/* PROFILE SECTION CONDITIONAL PANES */}
        {profileSubTab === 'settings' && (
          <div className="space-y-6">
            
            {/* Quick Profile display */}
            <div className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-center flex flex-col items-center">
              <div className="relative w-20 h-20 bg-rose-50 rounded-full border-4 border-white shadow-md overflow-hidden mb-3">
                {userProfile?.photoURL ? (
                  <img src={userProfile.photoURL} alt={userProfile.name} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                ) : (
                  <span className="text-4xl">🙋‍♂️</span>
                )}
              </div>
              
              <h3 className="text-lg font-black text-slate-800">{userProfile?.name}</h3>
              <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-0.5">{userProfile?.email}</p>

              {/* Update custom avatar link prompt */}
              <div className="mt-3.5 w-full">
                <input
                  type="url"
                  placeholder="Paste custom image URL to change avatar..."
                  defaultValue={userProfile?.photoURL || ''}
                  onBlur={(e) => {
                    if (e.target.value.trim()) {
                      handleUpdateAvatar(e.target.value.trim());
                    }
                  }}
                  className="w-full text-center px-4 py-2 bg-white/70 border border-slate-200/50 rounded-2xl text-[10px] text-slate-500 focus:outline-none"
                />
              </div>
            </div>

            {/* MOOD CONTROLLER SECTION */}
            <div className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm">
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Smile className="w-4 h-4 text-rose-500" />
                Today's Mood State
              </h3>
              <p className="text-[10px] text-slate-400 mb-4 font-bold leading-relaxed">
                Set your vibe so {getPartnerName()} instantly notes your physical feelings.
              </p>

              <div className="grid grid-cols-2 gap-2">
                {MOOD_OPTIONS.map((mood) => {
                  const isActive = userProfile?.currentMood === mood;
                  return (
                    <button
                      key={mood}
                      onClick={() => handleUpdateMood(mood)}
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-rose-500 border-rose-500 text-white shadow-xs scale-102 font-black'
                          : 'bg-white border-slate-200/60 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mood}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SEND VIRTUAL HUG BUTTON PANEL */}
            <div className="bg-white/55 backdrop-blur-md rounded-3xl border border-white/60 p-5 shadow-sm text-center relative overflow-hidden group">
              <span className="absolute -top-10 -right-10 w-24 h-24 bg-rose-100 rounded-full blur-xl animate-pulse" />
              
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 justify-center">
                🤗 Virtual Hug Engine
              </h3>
              <p className="text-[10px] text-slate-400 mb-5 font-bold">
                Send a live, full-screen hug with vibration telemetry!
              </p>

              <button
                onClick={handleSendHug}
                className="py-3 px-8 bg-gradient-to-tr from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white font-black text-xs uppercase rounded-full shadow-md animate-bounce cursor-pointer border-2 border-white"
              >
                🤗 SEND HUG
              </button>
            </div>

            {/* Log out section */}
            <div className="pt-4 text-center">
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 py-2 px-6 border border-slate-200/50 hover:border-slate-350 text-slate-500 hover:text-slate-700 font-bold text-xs bg-white/40 backdrop-blur-xs rounded-2xl transition-all cursor-pointer hover:shadow-xs active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                Sign Out from App
              </button>
            </div>
          </div>
        )}

        {profileSubTab === 'memories' && (
          <MemoriesSection
            user={userProfile}
            partner={partnerProfile}
            memories={memories}
            onAddMemory={handleAddMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {profileSubTab === 'reels' && (
          <ReelsSection
            user={userProfile}
            partner={partnerProfile}
            reels={reels}
            onAddReel={handleAddReel}
            onDeleteReel={handleDeleteReel}
          />
        )}

        {profileSubTab === 'achievements' && (
          <AchievementsSection
            user={userProfile}
            partner={partnerProfile}
            totalSongs={musicRecommendations.length}
            totalReels={reels.length}
          />
        )}

        {profileSubTab === 'timeline' && (
          <TimelineSection
            user={userProfile}
            partner={partnerProfile}
            notes={notes}
            songs={musicRecommendations}
            reels={reels}
            memories={memories}
            missLogs={missLogs}
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/70 via-pink-50/60 to-purple-50/50 py-10 px-4 flex justify-center items-center font-sans tracking-tight antialiased selection:bg-pink-100">
      
      {/* Background Decorative Hearts Glimmer */}
      <div className="absolute top-[10%] left-[5%] w-44 h-44 bg-pink-300/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[20%] right-[5%] w-56 h-56 bg-rose-300/15 rounded-full blur-3xl pointer-events-none" />

      {/* Real-time Hug Notification Fullscreen overlay */}
      <HugOverlay activeHugSender={activeHugSender} onClose={() => setActiveHugSender(null)} />

      {/* MOBILE CONTAINER SIMULATOR */}
      <div
        className="w-full max-w-[390px] h-[844px] bg-white/35 backdrop-blur-xl border border-white/80 rounded-[55px] shadow-[0_25px_60px_-15px_rgba(244,63,94,0.18)] flex flex-col overflow-hidden relative"
        id="couple-app-mobile-frame"
      >
        {/* Status bar top illusion notched */}
        <div className="absolute top-0 inset-x-0 h-10 flex items-center justify-between px-7 text-[10px] text-slate-400 font-bold z-40 bg-white/10 backdrop-blur-xs select-none">
          <span className="font-mono">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="w-16 h-4 bg-slate-900/10 rounded-full flex items-center justify-center opacity-80 shadow-xs border border-white/5 bg-opacity-70 flex-shrink-0" id="notch" />
          <div className="flex items-center gap-1">
            <span>5G</span>
            <span>🔋 100%</span>
          </div>
        </div>

        {/* AUTH GATEWAY SECTION */}
        {authLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-700">
            <span className="text-4xl animate-bounce">❤️</span>
            <p className="mt-4 text-xs font-semibold text-slate-400 animate-pulse uppercase tracking-widest font-mono">
              Loading Couple App...
            </p>
          </div>
        ) : !firebaseUser ? (
          <div className="flex-1 flex flex-col justify-between p-6 pt-24 text-center overflow-y-auto scrollbar-none">
            <div className="my-auto space-y-5 py-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-4xl shadow-md border-2 border-white mx-auto animate-pulse">
                ❤️
              </div>
              <div className="space-y-1">
                <h1 className="font-sans text-3xl font-black text-rose-600 drop-shadow-xs">
                  We Together
                </h1>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                  Khushank & Isha
                </p>
                <p className="text-[11px] text-slate-400 leading-normal max-w-[240px] mx-auto font-medium">
                  "Connected even when apart."
                </p>
              </div>

              {authError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl text-[11px] text-rose-500 font-bold leading-relaxed shadow-xs">
                  {authError}
                </div>
              )}

              <button
                onClick={handleGoogleSignIn}
                className="w-full max-w-[250px] mx-auto py-3 px-6 bg-white border border-slate-200/70 hover:border-slate-300 text-slate-700 text-xs font-extrabold rounded-2xl shadow-sm flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap active:scale-95 transition-all bg-opacity-90"
              >
                {/* Google Vector Icon */}
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 14.99 1 12 1 7.35 1 3.28 3.67 1.22 7.6l3.87 3C6.07 7.23 8.81 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.46c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.51z" />
                  <path fill="#FBBC05" d="M5.09 10.6c-.23-.69-.36-1.43-.36-2.2 0-.77.13-1.51.36-2.2v-3C2.8 5.79 1.15 8.7 1.15 12c0 3.3 1.65 6.21 3.94 7.8l3.87-3c-.68-.69-1.22-1.51-1.48-2.4l-3.87-3.8z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.96-1.08 7.95-2.93l-3.66-2.84c-1.01.68-2.3 1.09-4.29 1.09-3.19 0-5.93-2.19-6.91-5.56l-3.87 3C3.28 20.33 7.35 23 12 23z" />
                </svg>
                Google Login
              </button>

              <button
                onClick={() => setDomainError(!domainError)}
                className="text-[10px] text-slate-400 hover:text-rose-500 transition-colors font-bold uppercase tracking-widest cursor-pointer py-1.5 block mx-auto"
              >
                {domainError ? 'Hide help ✕' : 'Domain Setup Guide ⚙️'}
              </button>

              {domainError && (
                <div className="mt-3 p-4 bg-slate-50 border border-slate-200/80 rounded-3xl text-left text-xs text-slate-700 space-y-3.5 shadow-inner">
                  <div className="flex items-center gap-1.5 font-bold text-rose-500">
                    <span>⚡</span>
                    <span>Google Login Setup on Vercel:</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    Firebase secures logins by whitelisting your domains. Copy this domain and paste it into your Firebase Authentication settings to fix!
                  </p>
                  
                  <div className="bg-white/90 p-2.5 rounded-2xl border border-slate-100 flex flex-col gap-1.5 shadow-xs">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">1. Copy your Vercel Domain</span>
                    <div className="flex items-center justify-between gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100 font-mono text-[9.5px] select-all break-all text-slate-800">
                      <span>{window.location.hostname}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.hostname);
                          setCopiedDomain(true);
                          setTimeout(() => setCopiedDomain(false), 2000);
                        }}
                        className="px-2 py-1 bg-rose-500 hover:bg-rose-600 text-white font-sans font-bold text-[8.5px] uppercase tracking-wider rounded-lg shrink-0 transition-colors cursor-pointer"
                      >
                        {copiedDomain ? 'Copied! ✅' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 leading-normal text-[10.5px] text-slate-600 pl-1">
                    <p><strong>2. Whitelist in Firebase Console:</strong></p>
                    <ul className="list-decimal list-inside space-y-1.5 pl-0.5 text-[11px]">
                      <li>Open <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:underline font-bold">Firebase Console</a></li>
                      <li>Go to <strong>Authentication</strong> &rarr; <strong>Settings</strong> tab</li>
                      <li>Click <strong>Authorized domains</strong> on the sidebar menu</li>
                      <li>Click <strong>Add domain</strong>, paste your copied domain and click Save!</li>
                    </ul>
                  </div>

                  <div className="bg-rose-50 p-2.5 rounded-2xl text-[9px] text-rose-600 border border-rose-100/50 leading-relaxed font-semibold">
                    🎉 It takes just 15 seconds! Reload this page after adding it to log in perfectly!
                  </div>
                </div>
              )}
            </div>
            
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
              Private Relationship Dashboard
            </p>
          </div>
        ) : (
          /* WORKSPACE MAIN BODY VIEW Frame */
          <div className="flex-1 flex flex-col min-h-0 pt-11 relative">
            {/* Scrollable Frame View */}
            <div className="flex-1 overflow-y-auto w-full pb-[80px] scrollbar-none z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* BOTTOM NAV BAR */}
            <div className="absolute bottom-0 inset-x-0 h-18 bg-white/70 backdrop-blur-lg border-t border-white/50 flex overflow-x-auto scrollbar-none items-center px-5 rounded-b-[55px] z-30 select-none pb-2 gap-2 justify-start md:justify-around">
              
              {/* Home */}
              <button
                onClick={() => setActiveTab(TabType.HOME)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.HOME ? 'text-pink-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <Home className={`w-4.5 h-4.5 ${activeTab === TabType.HOME ? 'fill-pink-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Home</span>
              </button>

              {/* Distance */}
              <button
                onClick={() => setActiveTab(TabType.DISTANCE)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.DISTANCE ? 'text-indigo-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <MapPin className={`w-4.5 h-4.5 ${activeTab === TabType.DISTANCE ? 'fill-indigo-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Radar</span>
              </button>

              {/* Album (Memories) */}
              <button
                onClick={() => setActiveTab(TabType.ALBUM)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.ALBUM ? 'text-rose-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <Image className={`w-4.5 h-4.5 ${activeTab === TabType.ALBUM ? 'fill-rose-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Album</span>
              </button>

              {/* Sticky Notes */}
              <button
                onClick={() => setActiveTab(TabType.NOTES)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.NOTES ? 'text-amber-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <StickyNote className={`w-4.5 h-4.5 ${activeTab === TabType.NOTES ? 'fill-amber-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Notes</span>
              </button>

              {/* Music */}
              <button
                onClick={() => setActiveTab(TabType.MUSIC)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.MUSIC ? 'text-sky-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <Music className={`w-4.5 h-4.5 ${activeTab === TabType.MUSIC ? 'fill-sky-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Music</span>
              </button>

              {/* Profile sub panel */}
              <button
                onClick={() => setActiveTab(TabType.PROFILE)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.PROFILE ? 'text-purple-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <User className={`w-4.5 h-4.5 ${activeTab === TabType.PROFILE ? 'fill-purple-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Profile</span>
              </button>

              {/* Misses */}
              <button
                onClick={() => setActiveTab(TabType.MISSES)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform ${
                  activeTab === TabType.MISSES ? 'text-pink-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <Heart className={`w-4.5 h-4.5 ${activeTab === TabType.MISSES ? 'fill-pink-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Misses</span>
              </button>

              {/* Chat */}
              <button
                onClick={() => setActiveTab(TabType.CHAT)}
                className={`flex flex-col items-center justify-center py-2 px-3 shrink-0 min-w-[48px] transition-transform relative ${
                  activeTab === TabType.CHAT ? 'text-rose-500 scale-105 font-extrabold' : 'text-slate-400 hover:text-slate-500'
                } cursor-pointer`}
              >
                <span className="absolute top-1.5 right-3 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                <span className="absolute top-1.5 right-3 w-1.5 h-1.5 bg-rose-500 rounded-full" />
                <MessageCircle className={`w-4.5 h-4.5 ${activeTab === TabType.CHAT ? 'fill-rose-200/50' : ''}`} />
                <span className="text-[8px] font-black mt-1">Chat</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
