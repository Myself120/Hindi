export interface User {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  avatar?: string;
  about?: string;
  isOnline: boolean;
  lastSeen: Date;
  contacts: string[];
  blockedUsers: string[];
  privacy: {
    lastSeen: 'everyone' | 'contacts' | 'nobody';
    profilePhoto: 'everyone' | 'contacts' | 'nobody';
    about: 'everyone' | 'contacts' | 'nobody';
    readReceipts: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  _id: string;
  sender: User;
  chat: string;
  content: string;
  messageType: 'text' | 'image' | 'video' | 'audio' | 'document' | 'voice';
  mediaUrl?: string;
  mediaSize?: number;
  mediaDuration?: number;
  fileName?: string;
  replyTo?: Message;
  status: 'sent' | 'delivered' | 'read';
  deliveredTo: string[];
  readBy: { user: string; readAt: Date }[];
  deletedFor: string[];
  isForwarded: boolean;
  reactions: { user: string; emoji: string }[];
  starred: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Chat {
  _id: string;
  isGroupChat: boolean;
  chatName?: string;
  chatAvatar?: string;
  participants: User[];
  admins: string[];
  lastMessage?: Message;
  lastMessageTime?: Date;
  unreadCount: Map<string, number>;
  mutedBy: string[];
  archivedBy: string[];
  pinnedBy: string[];
  groupDescription?: string;
  disappearingMessagesTime?: number;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Status {
  _id: string;
  user: User;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  backgroundColor?: string;
  viewedBy: { user: string; viewedAt: Date }[];
  expiresAt: Date;
  createdAt: Date;
}

export interface Call {
  _id: string;
  caller: User;
  receiver: User;
  callType: 'voice' | 'video';
  status: 'ringing' | 'ongoing' | 'ended' | 'missed' | 'rejected';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  createdAt: Date;
}
