import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import personsRouter from './routes/persons.js';
import relationshipsRouter from './routes/relationships.js';
import photosRouter from './routes/photos.js';
import authRouter from './routes/auth.js';
import adminRouter from './routes/admin.js';
import { methodBasedRbac } from './auth/rbac.js';
import { authConfig } from './auth/config.js';
import { pruneExpiredSessions } from './auth/session.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

const app = express();

app.use(
  cors({
    origin: authConfig.bootstrap.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Uploaded photos — public read is fine, photos are referenced by URL.
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Auth & current-user routes (no RBAC guard — they have their own).
app.use('/auth', authRouter);
app.use('/api', authRouter); // /api/me lives under auth router

// RBAC-protected resource routes.
// GET=read, POST/PUT/PATCH=write, DELETE=admin.
app.use('/api/persons', methodBasedRbac(), personsRouter);
app.use('/api/relationships', methodBasedRbac(), relationshipsRouter);
app.use('/api/photos', methodBasedRbac(), photosRouter);

// Admin-only.
app.use('/api/admin', adminRouter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    authDisabled: authConfig.authDisabled,
  });
});

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Hourly cleanup of expired sessions.
setInterval(pruneExpiredSessions, 60 * 60 * 1000).unref();

app.listen(PORT, () => {
  console.log(`\n  🌳 MilyTree API running at http://localhost:${PORT}`);
  if (authConfig.authDisabled) {
    console.log(`     ⚠️  AUTH_DISABLED=true — all routes are open. Dev mode only.`);
  } else {
    console.log(`     🔐 Google OAuth: ${authConfig.google.callbackUrl}`);
    if (authConfig.bootstrap.adminEmails.length) {
      console.log(
        `     👑 Bootstrap admins: ${authConfig.bootstrap.adminEmails.join(', ')}`
      );
    }
  }
});

export default app;
