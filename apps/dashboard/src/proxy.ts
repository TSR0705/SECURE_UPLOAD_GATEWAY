import { NextResponse, type NextRequest } from 'next/server';

/*
 * The site root serves the public product page as a static page, so search engines and visitors get
 * a real page at "/". Operators who still have a session cookie are sent to their dashboard, as
 * before. This only checks that the cookie exists; the dashboard verifies the session itself.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.get('sug_refresh_token')?.value) {
    return NextResponse.redirect(new URL('/overview', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: '/',
};
