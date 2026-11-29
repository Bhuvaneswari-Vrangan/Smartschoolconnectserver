import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    grade: { type: String, required: true },
    recipients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
    parentCount: { type: Number, default: 0 },
    studentCount: { type: Number, default: 0 },
    aiAssisted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);
