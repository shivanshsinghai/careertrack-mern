import mongoose from 'mongoose';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../utils/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      required: [true, 'Employment type is required'],
      default: 'Internship',
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters'],
      default: '',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
      default: 'Applied',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

applicationSchema.index({ owner: 1, applicationDate: -1 });
applicationSchema.index({ owner: 1, status: 1 });
applicationSchema.index({ owner: 1, employmentType: 1 });
applicationSchema.index({ owner: 1, interviewDate: 1 });
applicationSchema.index({ owner: 1, followUpDate: 1 });

export const Application = mongoose.model('Application', applicationSchema);
