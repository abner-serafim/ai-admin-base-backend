import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get('session_token')?.value;

  // Ignore static assets, next internal files, and api proxy routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const isAuthRoute = pathname.startsWith('/login');
  const isAdminRoute = pathname.startsWith('/admin');

  // If user is accessing login while already authenticated -> redirect to admin
  if (isAuthRoute && sessionToken) {
    return NextResponse.redirect(new URL('/admin/usuarios', request.url));
  }

  // If user is accessing protected admin routes without session -> redirect to login
  if (isAdminRoute && !sessionToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If accessing root '/'
  if (pathname === '/') {
    if (sessionToken) {
      return NextResponse.redirect(new URL('/admin/usuarios', request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
