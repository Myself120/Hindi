export interface User {
  _id: string;
  username: string;
  email: string;
  phone: string;
  profilePicture?: string;
  status?: string;
  lastSeen?: Date;
  isOnline: boolean;
}

export interface Contact {
  _id: string;
  user: User;
  name: string;
  phone: string;
  isBlocked: boolean;
  isFavourite: boolean;
  createdAt: Date;
}

export interface Message {
  _id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'document' | 'location' | 'contact';
  timestamp: Date;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  replyTo?: string;
  reactions?: { [userId: string]: string };
  isEdited?: boolean;
  editedAt?: Date;
  metadata?: {
    fileName?: string;
    fileSize?: number;
    mimeType?: string;
    duration?: number;
    thumbnail?: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface Chat {
  _id: string;
  name?: string;
  type: 'private' | 'group';
  participants: User[];
  admins?: string[];
  lastMessage?: Message;
  lastMessageAt?: Date;
  isArchived: boolean;
  isMuted: boolean;
  wallpaper?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GroupSettings {
  name: string;
  description?: string;
  profilePicture?: string;
  onlyAdminsCanMessage: boolean;
  onlyAdminsCanEditInfo: boolean;
  allowMembersToAddOthers: boolean;
}

export interface Call {
  _id: string;
  chatId: string;
  type: 'voice' | 'video';
  participants: string[];
  status: 'ringing' | 'active' | 'ended' | 'missed';
  startedAt: Date;
  endedAt?: Date;
  duration?: number;
}

export interface Status {
  _id: string;
  userId: string;
  content: string;
  type: 'text' | 'image' | 'video';
  views: string[];
  createdAt: Date;
  expiresAt: Date;
}

export interface NotificationSettings {
  desktop: boolean;
  sound: boolean;
  vibration: boolean;
  showPreview: boolean;
  showInApp: boolean;
}

export interface ThemeSettings {
  mode: 'light' | 'dark' | 'system';
  wallpaper: string;
  accentColor: string;
}

export interface PrivacySettings {
  lastSeen: 'everyone' | 'contacts' | 'nobody';
  profilePhoto: 'everyone' | 'contacts' | 'nobody';
  status: 'everyone' | 'contacts' | 'nobody';
  readReceipts: boolean;
  onlineStatus: boolean;
  typingIndicator: boolean;
}

export interface AppSettings {
  notifications: NotificationSettings;
  theme: ThemeSettings;
  privacy: PrivacySettings;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
  autoDownload: {
    photos: boolean;
    videos: boolean;
    documents: boolean;
    audio: boolean;
  };
}