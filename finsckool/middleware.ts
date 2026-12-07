import { NextResponse, type NextRequest } from 'next/server';
import { canAccess, homeFor, rolesForPath } from '@/config/permissions';
import { readSessionToken, SESSION_COOKIE } from '@/lib/session';

// Server-side route protection. Client navigation guards are a convenience only;
// this middleware is the authority for /student, /admin, /super-admin and /employer.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!rolesForPath(pathname)) return NextResponse.next();
  const session = await readSessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = '/login'; url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (!canAccess(session.role, pathname)) {
    const url = req.nextUrl.clone();
    const staff = session.role !== 'STUDENT' && session.role !== 'EMPLOYER';
    url.pathname = staff && (pathname.startsWith('/admin') || pathname.startsWith('/super-admin')) ? '/forbidden' : homeFor(session.role);
    url.search = '';
    if (url.pathname === '/forbidden') return NextResponse.rewrite(url, { status: 403 });
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/student/:path*', '/admin/:path*', '/super-admin/:path*', '/employer/:path*'] };
