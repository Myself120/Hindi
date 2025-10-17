import { Document } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password: string;
  avatar?: string;
  about?: string;
  phoneNumber: string;
  isOnline: boolean;
  lastSeen: Date;
  socketId?: string;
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

export interface IMessage extends Document {
  _id: string;
  sender: string;
  chat: string;
  content: string;
  messageType: 'text' | 'image' | 'video' | 'audio' | 'document' | 'voice';
  mediaUrl?: string;
  mediaSize?: number;
  mediaDuration?: number;
  fileName?: string;
  replyTo?: string;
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

export interface IChat extends Document {
  _id: string;
  isGroupChat: boolean;
  chatName?: string;
  chatAvatar?: string;
  participants: string[];
  admins: string[];
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: Map<string, number>;
  mutedBy: string[];
  archivedBy: string[];
  pinnedBy: string[];
  groupDescription?: string;
  disappearingMessagesTime?: number; // in seconds, 0 means off
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStatus extends Document {
  _id: string;
  user: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  backgroundColor?: string;
  viewedBy: { user: string; viewedAt: Date }[];
  expiresAt: Date;
  createdAt: Date;
}

export interface ICall extends Document {
  _id: string;
  caller: string;
  receiver: string;
  callType: 'voice' | 'video';
  status: 'ringing' | 'ongoing' | 'ended' | 'missed' | 'rejected';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  userId?: string;
}
