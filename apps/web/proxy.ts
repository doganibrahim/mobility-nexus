import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const ADMIN_SECRET_KEY = (
  process.env.ADMIN_SECRET_KEY ||
  process.env.JWT_SECRET ||
  ''
).trim();

const ADMIN_EMAILS = (
  process.env.ADMIN_EMAILS ||
  'info@erasmusmobility.com'
)
  .toLowerCase()
  .split(',')
  .map((e) => e.trim())
  .filter(Boolean);

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;

  // 1. API Admin Protection (/api/admin/*)
  // Note: Route handlers ALSO enforce verifyAdminAccess() via Clerk currentUser() for defense-in-depth.
  if (pathname.startsWith('/api/admin')) {
    const adminKey = request.headers.get('x-admin-key');
    if (ADMIN_SECRET_KEY.length >= 16 && adminKey && adminKey.trim() === ADMIN_SECRET_KEY) {
      return NextResponse.next();
    }

    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      );
    }

    const sessionClaims = session.sessionClaims as any;
    const role =
      sessionClaims?.metadata?.role ||
      sessionClaims?.publicMetadata?.role ||
      sessionClaims?.role;
    const email = (
      sessionClaims?.email ||
      sessionClaims?.primary_email ||
      ''
    ).toLowerCase().trim();

    const isAdminRole =
      typeof role === 'string' &&
      ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'ADMIN', 'admin'].includes(role);
    const isAdminEmail = Boolean(email && ADMIN_EMAILS.includes(email));

    // If claims carry role or email and neither grants admin, reject immediately at edge.
    // When claims omit both (default Clerk JWT without custom template), allow through so the
    // server route's verifyAdminAccess() validates verified primaryEmail via Clerk currentUser().
    if ((role || email) && !isAdminRole && !isAdminEmail) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Admin privileges required.' },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  // 2. Explicit resource-based protection: protect authenticated private panels
  // Admin UI routes additionally verify admin privileges server-side in app/admin/layout.tsx.
  const isProtectedArea =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/profile');

  if (isProtectedArea) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files (including txt, xml)
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|xml)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    '/__clerk/:path*',
  ],
};
