import { NextResponse, type NextRequest } from 'next/server';
import { sharedCache } from './lib/events/period.ts';
/** Tells the root layout which language the page is written in, and Vercel how long to keep it. */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(
    'x-page-locale',
    /^\/fr(\/|$)/.test(request.nextUrl.pathname) ? 'fr' : 'en',
  );
  const response = NextResponse.next({ request: { headers } });
  // Filtered pages depend on the time of day. Only Vercel reads this header.
  if (!request.nextUrl.search)
    response.headers.set('Vercel-CDN-Cache-Control', sharedCache());
  return response;
}
export const config = { matcher: ['/', '/fr/:path*', '/en/:path*'] };
