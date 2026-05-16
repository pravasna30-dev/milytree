import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { authConfig } from '../auth/config.js';
import {
  buildAuthUrl,
  exchangeCodeForProfile,
  generateStateToken,
} from '../auth/google.js';
import { createSession, destroySession } from '../auth/session.js';
import { attachUser, requireAuth } from '../auth/middleware.js';
import {
  createUser,
  getUserByEmail,
  recordLogin,
} from '../db/users.js';

const router = Router();

// GET /auth/google — kicks off the OAuth flow.
router.get('/google', (_req, res) => {
  const state = generateStateToken();
  res.cookie('mt_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000, // 10 min
    secure: authConfig.session.secureCookie,
  });
  res.redirect(buildAuthUrl(state));
});

// GET /auth/google/callback — Google redirects here after consent.
router.get('/google/callback', async (req, res) => {
  const { code, state } = req.query as { code?: string; state?: string };
  const expectedState = req.cookies?.mt_oauth_state;

  if (!code || !state || state !== expectedState) {
    res.status(400).send('Invalid OAuth state — please try logging in again.');
    return;
  }
  res.clearCookie('mt_oauth_state');

  try {
    const profile = await exchangeCodeForProfile(code);
    if (!profile.emailVerified) {
      res.status(403).send('Your Google email is not verified.');
      return;
    }

    let user = getUserByEmail(profile.email);
    if (!user) {
      const isBootstrapAdmin = authConfig.bootstrap.adminEmails.includes(profile.email);
      user = createUser({
        id: uuid(),
        email: profile.email,
        name: profile.name,
        pictureUrl: profile.picture,
        role: isBootstrapAdmin ? 'admin' : 'read',
      });
    }

    recordLogin(user.id);
    const session = createSession(user.id);

    res.cookie(authConfig.session.cookieName, session.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: authConfig.session.secureCookie,
      maxAge: authConfig.session.maxAgeMs,
    });
    res.redirect(authConfig.bootstrap.clientUrl);
  } catch (err) {
    console.error('OAuth callback failed:', err);
    res.status(500).send('Authentication failed — see server logs.');
  }
});

// POST /auth/logout — destroy session + clear cookie.
router.post('/logout', (req, res) => {
  const token = req.cookies?.[authConfig.session.cookieName];
  if (token) destroySession(token);
  res.clearCookie(authConfig.session.cookieName);
  res.json({ success: true });
});

// GET /api/me — current user (or null).
router.get('/me', attachUser, (req, res) => {
  res.json({ success: true, data: req.user ?? null });
});

// GET /api/me/required — same but 401s if not logged in.
router.get('/me/required', requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});

export default router;
