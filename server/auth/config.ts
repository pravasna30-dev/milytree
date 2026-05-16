// Centralized auth config. Reads env vars once and validates required ones.
// Throws on import if critical values are missing — better to fail fast than serve broken auth.

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(
      `Missing required env var: ${name}. See .env.example for setup instructions.`
    );
  }
  return v;
}

function optional(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

const AUTH_DISABLED = process.env.AUTH_DISABLED === 'true';

export const authConfig = {
  authDisabled: AUTH_DISABLED,
  google: {
    clientId: AUTH_DISABLED ? '' : required('GOOGLE_CLIENT_ID'),
    clientSecret: AUTH_DISABLED ? '' : required('GOOGLE_CLIENT_SECRET'),
    callbackUrl: optional(
      'GOOGLE_CALLBACK_URL',
      'http://localhost:3001/auth/google/callback'
    ),
  },
  session: {
    cookieName: 'mt_sid',
    secret: AUTH_DISABLED ? 'dev-only' : required('SESSION_SECRET'),
    maxAgeMs: 7 * 24 * 60 * 60 * 1000, // 7 days
    secureCookie: process.env.NODE_ENV === 'production',
  },
  bootstrap: {
    // Comma-separated Gmail addresses that auto-become admin on first login.
    adminEmails: optional('BOOTSTRAP_ADMIN_EMAILS', '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
    // Where to send the user after successful login.
    clientUrl: optional('CLIENT_URL', 'http://localhost:5173'),
  },
};
