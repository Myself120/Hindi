import mongoose, { Schema } from 'mongoose';
import { IChat } from '../types';

const ChatSchema = new Schema<IChat>({
  isGroupChat: { type: Boolean, default: false },
  chatName: { type: String },
  chatAvatar: { type: String },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
  admins: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  lastMessage: { type: Schema.Types.ObjectId, ref: 'Message' },
  lastMessageTime: { type: Date },
  unreadCount: { type: Map, of: Number, default: {} },
  mutedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  archivedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  pinnedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  groupDescription: { type: String },
  disappearingMessagesTime: { type: Number, default: 0 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

ChatSchema.index({ participants: 1 });

export default mongoose.model<IChat>('Chat', ChatSchema);
