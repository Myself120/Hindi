import mongoose, { Schema } from 'mongoose';
import { IStatus } from '../types';

const StatusSchema = new Schema<IStatus>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  mediaUrl: { type: String, required: true },
  mediaType: { type: String, enum: ['image', 'video'], required: true },
  caption: { type: String },
  backgroundColor: { type: String },
  viewedBy: [{
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    viewedAt: { type: Date, default: Date.now }
  }],
  expiresAt: { type: Date, required: true }
}, {
  timestamps: true
});

StatusSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model<IStatus>('Status', StatusSchema);
