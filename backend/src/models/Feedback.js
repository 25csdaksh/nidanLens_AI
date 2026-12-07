import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    category: {
      type: String,
      enum: ['worked_well', 'confusing', 'feature_suggestion', 'bug_report'],
      default: 'worked_well',
    },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['new', 'reviewed'], default: 'new', index: true },
    internalNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
