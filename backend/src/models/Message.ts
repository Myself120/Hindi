import mongoose, { Schema } from 'mongoose';
import { IMessage } from '../types';

const MessageSchema = new Schema<IMessage>({
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  chat: { type: Schema.Types.ObjectId, ref: 'Chat', required: true },
  content: { type: String, default: '' },
  messageType: { 
    type: String, 
    enum: ['text', 'image', 'video', 'audio', 'document', 'voice'],
    default: 'text'
  },
  mediaUrl: { type: String },
  mediaSize: { type: Number },
  mediaDuration: { type: Number },
  fileName: { type: String },
  replyTo: { type: Schema.Types.ObjectId, ref: 'Message' },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  deliveredTo: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  readBy: [{
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now }
  }],
  deletedFor: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  isForwarded: { type: Boolean, default: false },
  reactions: [{
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    emoji: { type: String }
  }],
  starred: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, {
  timestamps: true
});

MessageSchema.index({ chat: 1, createdAt: -1 });

export default mongoose.model<IMessage>('Message', MessageSchema);
