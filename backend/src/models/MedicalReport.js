import mongoose from 'mongoose';

const parameterSchema = new mongoose.Schema(
  {
    canonicalName: { type: String, required: true },
    originalName: { type: String, required: true },
    value: { type: String, required: true },
    numericValue: { type: Number },
    unit: { type: String },
    referenceRange: { type: String },
    referenceRangeSource: { type: String, default: 'laboratory_report' },
    sourceText: { type: String },
    status: {
      type: String,
      enum: ['Within stated range', 'Below stated range', 'Above stated range', 'Not assessable'],
      default: 'Not assessable',
    },
    extractionConfidence: { type: Number, min: 0, max: 1, default: 0 },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'corrected', 'flagged'],
      default: 'pending',
    },
  },
  { _id: false }
);

const medicalReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalFilename: { type: String, required: true },
    storageKey: { type: String, required: true, select: false },
    fileHash: { type: String, index: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    reportType: { type: String, default: 'General Lab Report' },
    reportDate: { type: Date },
    processingStatus: {
      type: String,
      enum: ['uploaded', 'queued', 'processing', 'needs_review', 'completed', 'failed'],
      default: 'uploaded',
      index: true,
    },
    extractedParameters: [parameterSchema],
    extractionWarnings: [{ type: String }],
    analysisSummary: { type: String },
  },
  { timestamps: true }
);

medicalReportSchema.index({ userId: 1, createdAt: -1 });

export const MedicalReport = mongoose.model('MedicalReport', medicalReportSchema);
