import mongoose from 'mongoose';

const parameterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    originalValue: { type: String, required: true },
    numericValue: { type: Number },
    unit: { type: String },
    referenceRange: { type: String },
    referenceRangeSource: { type: String, default: 'laboratory_report' },
    status: {
      type: String,
      enum: ['Within stated range', 'Below stated range', 'Above stated range', 'Not assessable'],
      default: 'Not assessable',
    },
    confidence: { type: Number, min: 0, max: 1, default: 0 },
    userVerified: { type: Boolean, default: false },
  },
  { _id: false }
);

const medicalReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalFilename: { type: String, required: true },
    storageKey: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    reportType: { type: String, default: 'General Lab Report' },
    reportDate: { type: Date },
    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'needs_review'],
      default: 'pending',
    },
    extractedParameters: [parameterSchema],
    extractionWarnings: [{ type: String }],
    analysisSummary: { type: String },
  },
  { timestamps: true }
);

export const MedicalReport = mongoose.model('MedicalReport', medicalReportSchema);
