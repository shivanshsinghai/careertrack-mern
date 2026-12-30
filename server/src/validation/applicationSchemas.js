import { z } from 'zod';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../utils/constants.js';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

function isSafeHttpUrl(val) {
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, 'Application URL cannot exceed 500 characters')
  .refine(isSafeHttpUrl, {
    message: 'Application URL must be a valid http:// or https:// URL',
  })
  .optional()
  .default('');

const createOptionalDateSchema = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === '' || val === null || val === undefined) return null;
    const date = val instanceof Date ? val : new Date(val);
    return Number.isNaN(date.getTime()) ? 'INVALID_DATE' : date;
  })
  .refine((val) => val !== 'INVALID_DATE', { message: 'Please provide a valid date' });

const updateOptionalDateSchema = z
  .union([z.string(), z.date(), z.null()])
  .transform((val) => {
    if (val === '' || val === null) return null;
    const date = val instanceof Date ? val : new Date(val);
    return Number.isNaN(date.getTime()) ? 'INVALID_DATE' : date;
  })
  .refine((val) => val !== 'INVALID_DATE', { message: 'Please provide a valid date' })
  .optional();

const requiredDateSchema = z
  .union([z.string(), z.date()])
  .transform((val) => {
    const date = val instanceof Date ? val : new Date(val);
    return Number.isNaN(date.getTime()) ? 'INVALID_DATE' : date;
  })
  .refine((val) => val !== 'INVALID_DATE', { message: 'Application date must be a valid date' });

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid application ID format'),
  }),
});

export const createApplicationSchema = z.object({
  body: z.object({
    companyName: z
      .string({ error: 'Company name is required' })
      .trim()
      .min(1, 'Company name is required')
      .max(120, 'Company name cannot exceed 120 characters'),
    jobTitle: z
      .string({ error: 'Job title is required' })
      .trim()
      .min(1, 'Job title is required')
      .max(140, 'Job title cannot exceed 140 characters'),
    location: z
      .string({ error: 'Location is required' })
      .trim()
      .min(1, 'Location is required')
      .max(120, 'Location cannot exceed 120 characters'),
    employmentType: z.enum(EMPLOYMENT_TYPES, {
      error: 'Invalid employment type',
    }),
    applicationUrl: optionalHttpUrl,
    applicationDate: requiredDateSchema,
    status: z
      .enum(APPLICATION_STATUSES, {
        error: 'Invalid application status',
      })
      .default('Applied'),
    interviewDate: createOptionalDateSchema.optional(),
    followUpDate: createOptionalDateSchema.optional(),
    notes: z
      .string()
      .trim()
      .max(2000, 'Notes cannot exceed 2000 characters')
      .optional()
      .default(''),
  }),
});

export const updateApplicationSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid application ID format'),
  }),
  body: z
    .object({
      companyName: z.string().trim().min(1, 'Company name cannot be empty').max(120).optional(),
      jobTitle: z.string().trim().min(1, 'Job title cannot be empty').max(140).optional(),
      location: z.string().trim().min(1, 'Location cannot be empty').max(120).optional(),
      employmentType: z.enum(EMPLOYMENT_TYPES, { error: 'Invalid employment type' }).optional(),
      applicationUrl: z
        .string()
        .trim()
        .max(500)
        .refine(isSafeHttpUrl, {
          message: 'Application URL must be a valid http:// or https:// URL',
        })
        .optional(),
      applicationDate: requiredDateSchema.optional(),
      status: z.enum(APPLICATION_STATUSES, { error: 'Invalid application status' }).optional(),
      interviewDate: updateOptionalDateSchema,
      followUpDate: updateOptionalDateSchema,
      notes: z.string().trim().max(2000).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update',
    }),
});

export const updateStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid application ID format'),
  }),
  body: z.object({
    status: z.enum(APPLICATION_STATUSES, {
      error: 'Invalid application status',
    }),
  }),
});

export const listApplicationsQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(120).optional(),
    status: z
      .enum([...APPLICATION_STATUSES, 'All'])
      .optional()
      .default('All'),
    employmentType: z
      .enum([...EMPLOYMENT_TYPES, 'All'])
      .optional()
      .default('All'),
    sortBy: z
      .enum(['applicationDate', 'createdAt', 'updatedAt', 'companyName', 'jobTitle'])
      .optional()
      .default('applicationDate'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  }),
});
