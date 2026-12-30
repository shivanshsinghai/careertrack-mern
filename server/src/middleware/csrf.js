import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { AUTH_COOKIE_NAME } from '../utils/jwt.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function extractOriginFromReferer(referer) {
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function csrfProtection(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Only enforce CSRF origin checks when session auth comes from a cookie
  const hasAuthCookie = Boolean(req.cookies?.[AUTH_COOKIE_NAME]);
  if (!hasAuthCookie) {
    return next();
  }

  // Validate explicit Origin first so documented cross-origin deployments
  // (where CLIENT_URL explicitly allow-lists the frontend origin and browsers
  // send Sec-Fetch-Site: cross-site) work safely without relaxing protection.
  const origin = req.headers.origin;
  if (origin) {
    if (!env.clientOrigins.includes(origin)) {
      return next(new ApiError(403, 'Request origin is not allowed.'));
    }
    return next();
  }

  const referer = req.headers.referer;
  if (referer) {
    const refererOrigin = extractOriginFromReferer(referer);
    if (!refererOrigin || !env.clientOrigins.includes(refererOrigin)) {
      return next(new ApiError(403, 'Request referer origin is not allowed.'));
    }
    return next();
  }

  // Fallback: reject origin-less cross-site requests flagged by modern browsers
  const fetchSite = req.headers['sec-fetch-site'];
  if (fetchSite === 'cross-site') {
    return next(new ApiError(403, 'Cross-site state-changing request blocked.'));
  }

  return next();
}
