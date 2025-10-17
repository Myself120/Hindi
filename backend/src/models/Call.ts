import mongoose, { Schema } from 'mongoose';
import { ICall } from '../types';

const CallSchema = new Schema<ICall>({
  caller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  callType: { type: String, enum: ['voice', 'video'], required: true },
  status: { 
    type: String, 
    enum: ['ringing', 'ongoing', 'ended', 'missed', 'rejected'],
    default: 'ringing'
  },
  startTime: { type: Date },
  endTime: { type: Date },
  duration: { type: Number }
}, {
  timestamps: true
});

export default mongoose.model<ICall>('Call', CallSchema);
