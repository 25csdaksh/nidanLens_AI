import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalReport' },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export const Conversation = mongoose.model('Conversation', conversationSchema);
