import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles } from '../db/schema.ts';

export interface AuthProfile {
  id: string;
  uid: string;
  email: string;
  fullName: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profile?: AuthProfile;
}

export async function getOrCreateProfile(
  uid: string,
  email: string,
  displayName?: string
): Promise<AuthProfile> {
  try {
    const existing = await db
      .select({
        id: profiles.id,
        uid: profiles.uid,
        email: profiles.email,
        fullName: profiles.fullName,
      })
      .from(profiles)
      .where(eq(profiles.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const inserted = await db
      .insert(profiles)
      .values({
        uid,
        email,
        fullName: displayName || email.split('@')[0] || 'Student',
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: {
          email,
          updatedAt: new Date(),
        },
      })
      .returning({
        id: profiles.id,
        uid: profiles.uid,
        email: profiles.email,
        fullName: profiles.fullName,
      });

    return inserted[0];
  } catch (error) {
    console.error('Failed to sync student profile:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token is empty.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.profile = await getOrCreateProfile(
      decoded.uid,
      decoded.email || `${decoded.uid}@nexora.local`,
      typeof decoded.name === 'string' ? decoded.name : undefined
    );
    next();
  } catch (error) {
    console.error('Firebase ID token verification failed:', error);
    res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        req.user = decoded;
        req.profile = await getOrCreateProfile(
          decoded.uid,
          decoded.email || `${decoded.uid}@nexora.local`,
          typeof decoded.name === 'string' ? decoded.name : undefined
        );
      } catch {
        // Ignore invalid optional tokens on public routes
      }
    }
  }
  next();
};
