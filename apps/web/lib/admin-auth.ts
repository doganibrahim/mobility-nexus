import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { recordAuditEvent } from './audit-logger';

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || 'info@erasmusmobility.com')
    .toLowerCase()
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
}

function getConfiguredAdminSecret(): string {
  return (process.env.ADMIN_SECRET_KEY || process.env.JWT_SECRET || '').trim();
}

export function isValidAdminSecretHeader(headerValue: string | null | undefined): boolean {
  const configured = getConfiguredAdminSecret();
  if (!configured || configured.length < 16 || !headerValue) {
    return false;
  }
  const provided = headerValue.trim();
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface AdminAuthResult {
  authorized: boolean;
  status: 200 | 401 | 403;
  error?: string;
  userId?: string;
  userEmail?: string;
}

/**
 * Server-side helper to verify that the calling client has Platform Admin privileges.
 * Supports:
 * 1. x-admin-key header (only when ADMIN_SECRET_KEY or JWT_SECRET is explicitly configured)
 * 2. Clerk JWT role metadata ('ADMIN', 'PLATFORM_ADMIN', 'SUPER_ADMIN')
 * 3. Clerk verified primary email check against ADMIN_EMAILS (defaults to info@erasmusmobility.com)
 */
export async function verifyAdminAccess(request?: Request): Promise<AdminAuthResult> {
  // 1. Check API secret key header (constant-time comparison, no hardcoded fallback)
  if (request) {
    const adminKey = request.headers.get('x-admin-key');
    if (isValidAdminSecretHeader(adminKey)) {
      return { authorized: true, status: 200 };
    }
  }

  // 2. Check Clerk authenticated session
  const session = await auth();
  if (!session || !session.userId) {
    recordAuditEvent('ADMIN_ACCESS_DENIED', {
      status: 'WARNING',
      details: { reason: 'No active Clerk session' },
    });
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Admin authentication required.',
    };
  }

  // 3. Check role from session claims (Clerk publicMetadata or metadata)
  const sessionClaims = session.sessionClaims as any;
  const role =
    sessionClaims?.metadata?.role ||
    sessionClaims?.publicMetadata?.role ||
    sessionClaims?.role;

  if (
    role === 'SUPER_ADMIN' ||
    role === 'PLATFORM_ADMIN' ||
    role === 'ADMIN' ||
    role === 'admin'
  ) {
    recordAuditEvent('ADMIN_ACCESS_GRANTED', {
      actorUserId: session.userId,
      status: 'SUCCESS',
      details: { role, method: 'session_claims_role' },
    });
    return { authorized: true, status: 200, userId: session.userId };
  }

  // 4. Check verified user email via Clerk API
  try {
    const adminEmails = getAdminEmails();
    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase().trim();
    if (userEmail && adminEmails.includes(userEmail)) {
      recordAuditEvent('ADMIN_ACCESS_GRANTED', {
        actorUserId: session.userId,
        actorEmail: userEmail,
        status: 'SUCCESS',
        details: { method: 'verified_email_whitelist' },
      });
      return { authorized: true, status: 200, userId: session.userId, userEmail };
    }
  } catch {
    // If currentUser() throws or is unavailable, continue to reject
  }

  recordAuditEvent('ADMIN_ACCESS_DENIED', {
    actorUserId: session.userId,
    status: 'WARNING',
    details: { reason: 'User lacks admin role or email whitelist' },
  });

  return {
    authorized: false,
    status: 403,
    error: 'Forbidden: Platform administrator privileges required.',
    userId: session.userId,
  };
}

/**
 * Convenience guard for Next.js API Route handlers.
 * Returns a 401/403 NextResponse if unauthorized, or null if access is granted.
 */
export async function requireAdminApiAccess(request: Request): Promise<NextResponse | null> {
  const result = await verifyAdminAccess(request);
  if (!result.authorized) {
    return NextResponse.json(
      { success: false, error: result.error || 'Forbidden: Admin access required.' },
      { status: result.status },
    );
  }
  return null;
}

/**
 * Convenience guard for authenticated (non-admin) mutating API routes.
 * Returns either { userId } or a 401 NextResponse.
 */
export async function requireAuthenticatedUser(): Promise<
  { userId: string; response?: undefined } | { userId?: undefined; response: NextResponse }
> {
  const session = await auth();
  if (!session || !session.userId) {
    return {
      response: NextResponse.json(
        { success: false, error: 'Unauthorized: Please sign in to perform this action.' },
        { status: 401 },
      ),
    };
  }
  return { userId: session.userId };
}
