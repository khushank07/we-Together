export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  online: boolean;
  lastSeen: number;
  currentMood: string;
  currentSong: string;
  latitude?: number;
  longitude?: number;
  locationUpdatedAt?: number;
  missCount: number;
}

export interface MissLog {
  id: string;
  senderUid: string;
  timestamp: number;
}

export interface MusicRecommendation {
  id: string;
  songName: string;
  artist: string;
  spotifyLink: string;
  message: string;
  senderUid: string;
  timestamp: number;
}

export interface Reel {
  id: string;
  url: string;
  recipient: 'khushank' | 'isha';
  note: string;
  senderUid: string;
  timestamp: number;
}

export interface StickyNote {
  id: string;
  text: string;
  senderUid: string;
  color: string;
  timestamp: number;
}

export interface Memory {
  id: string;
  category: 'selfies' | 'trips' | 'memes' | 'screenshots';
  imageURL: string;
  note: string;
  senderUid: string;
  timestamp: number;
}

export interface HugEvent {
  id: string;
  senderUid: string;
  senderName: string;
  timestamp: number;
}

export enum TabType {
  HOME = 'home',
  CHAT = 'chat',
  MISSES = 'misses',
  DISTANCE = 'distance',
  MUSIC = 'music',
  NOTES = 'notes',
  ALBUM = 'album',
  PROFILE = 'profile',
}

export interface ChatMessage {
  id: string;
  senderUid: string;
  senderName: string;
  senderPhoto: string;
  text: string;
  timestamp: number;
  readAt?: number;
}

