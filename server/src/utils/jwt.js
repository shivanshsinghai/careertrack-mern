import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'careertrack_token';
const DEFAULT_EXPIRES_IN = '7d';
const VALID_SAME_SITE = new Set(['lax', 'strict', 'none']);

export function parseExpiresInMs(expiresIn) {
  if (typeof expiresIn === 'number' && Number.isFinite(expiresIn) && expiresIn > 0) {
    return expiresIn * 1000;
  }

  const raw = String(expiresIn || DEFAULT_EXPIRES_IN).trim();
  if (/^\d+$/.test(raw)) {
    return Number(raw) * 1000;
  }

  const match = raw.match(/^(\d+)\s*([smhd])$/i);
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

export function signToken(userId, options = {}) {
  const secret = process.env.JWT_SECRET || env.jwtSecret;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  const expiresIn = options.expiresIn || process.env.JWT_EXPIRES_IN || env.jwtExpiresIn || DEFAULT_EXPIRES_IN;
  return jwt.sign({ sub: String(userId) }, secret, {
    algorithm: 'HS256',
    expiresIn,
  });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET || env.jwtSecret;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.verify(token, secret, { algorithms: ['HS256'] });
}

export function getCookieOptions() {
  const expiresIn = process.env.JWT_EXPIRES_IN || env.jwtExpiresIn || DEFAULT_EXPIRES_IN;
  const rawSameSite = String(process.env.COOKIE_SAME_SITE || env.cookieSameSite || 'lax').toLowerCase();
  const sameSite = VALID_SAME_SITE.has(rawSameSite) ? rawSameSite : 'lax';
  const secure = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: sameSite === 'none' ? true : secure,
    sameSite,
    maxAge: parseExpiresInMs(expiresIn),
    path: '/',
  };
}
