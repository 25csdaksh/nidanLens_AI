import mongoose from 'mongoose';

const explanationSchema = new mongoose.Schema(
  {
    parameter: { type: String, required: true },
    whatItMeasures: { type: String, required: true },
    generalMeaning: { type: String, required: true },
    influencingFactors: [{ type: String }],
    questionsForDoctor: [{ type: String }],
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalReport', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    validatedParameters: [{ type: mongoose.Schema.Types.Mixed }],
    explanations: [explanationSchema],
    confidence: { type: Number, min: 0, max: 1, default: 0 },
    isMock: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Analysis = mongoose.model('Analysis', analysisSchema);
