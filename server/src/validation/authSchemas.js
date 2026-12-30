import { z } from 'zod';

const MAX_BCRYPT_BYTES = 72;

const passwordPolicy = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(MAX_BCRYPT_BYTES, `Password cannot exceed ${MAX_BCRYPT_BYTES} characters`)
  .refine((val) => Buffer.byteLength(val, 'utf8') <= MAX_BCRYPT_BYTES, {
    message: `Password cannot exceed ${MAX_BCRYPT_BYTES} bytes`,
  })
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/[0-9]/, 'Password must include at least one number');

export const registerSchema = z.object({
  body: z.object({
    name: z
      .string({ error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name cannot exceed 80 characters'),
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .toLowerCase()
      .max(160, 'Email cannot exceed 160 characters')
      .email('Please provide a valid email address'),
    password: passwordPolicy,
    targetRole: z.string().trim().max(100, 'Target role cannot exceed 100 characters').optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .toLowerCase()
      .max(160, 'Email cannot exceed 160 characters')
      .email('Please provide a valid email address'),
    password: z
      .string({ error: 'Password is required' })
      .min(1, 'Password is required')
      .max(MAX_BCRYPT_BYTES, 'Password is too long')
      .refine((val) => Buffer.byteLength(val, 'utf8') <= MAX_BCRYPT_BYTES, {
        message: 'Password is too long',
      }),
  }),
});

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Name must be at least 2 characters')
        .max(80, 'Name cannot exceed 80 characters')
        .optional(),
      targetRole: z.string().trim().max(100, 'Target role cannot exceed 100 characters').optional(),
      location: z.string().trim().max(100, 'Location cannot exceed 100 characters').optional(),
      bio: z.string().trim().max(400, 'Bio cannot exceed 400 characters').optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one profile field to update',
    }),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z
        .string({ error: 'Current password is required' })
        .min(1, 'Current password is required')
        .max(MAX_BCRYPT_BYTES, 'Current password is too long'),
      newPassword: passwordPolicy,
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: 'New password must be different from your current password',
      path: ['newPassword'],
    }),
});
