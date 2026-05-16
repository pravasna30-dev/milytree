import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { authConfig } from './config.js';

const client = new OAuth2Client({
  clientId: authConfig.google.clientId,
  clientSecret: authConfig.google.clientSecret,
  redirectUri: authConfig.google.callbackUrl,
});

export function buildAuthUrl(state: string): string {
  return client.generateAuthUrl({
    access_type: 'offline',
    scope: ['openid', 'email', 'profile'],
    state,
    prompt: 'select_account',
  });
}

export interface GoogleProfile {
  email: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
  sub: string;
}

export async function exchangeCodeForProfile(code: string): Promise<GoogleProfile> {
  const { tokens } = await client.getToken(code);
  if (!tokens.id_token) {
    throw new Error('Google did not return an id_token');
  }
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: authConfig.google.clientId,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new Error('Google id_token missing email claim');
  }
  return {
    email: payload.email.toLowerCase(),
    emailVerified: payload.email_verified ?? false,
    name: payload.name,
    picture: payload.picture,
    sub: payload.sub,
  };
}

export function generateStateToken(): string {
  return crypto.randomBytes(16).toString('hex');
}
