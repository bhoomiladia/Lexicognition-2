import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token');
  const { pathname } = request.nextUrl;

  // 1. Define public paths that DON'T require a token
  const isPublicPath = pathname === '/login' || pathname === '/signup';

  // 2. If the user is trying to access a private page without a token
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. If the user is logged in and tries to go to login/signup, send them home
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// 4. Important: Filter out internal Next.js paths and static files
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (allow your auth routes to be called)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};