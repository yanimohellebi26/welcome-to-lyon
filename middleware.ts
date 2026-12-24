import { NextResponse, type NextRequest } from 'next/server';
/** Tells the root layout which language the page is written in. */
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(
    'x-page-locale',
    /^\/fr(\/|$)/.test(request.nextUrl.pathname) ? 'fr' : 'en',
  );
  return NextResponse.next({ request: { headers } });
}
export const config = { matcher: ['/', '/fr/:path*', '/en/:path*'] };
