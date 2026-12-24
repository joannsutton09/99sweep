import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isStateRestricted } from './config/restricted-states';
import {
  isProtectedMediaKitPath,
  isValidToken,
  MK_COOKIE,
  MK_GATE_PATH,
  wantsHtml,
} from './lib/media-kit-auth';

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Password gate for the private media kit (page, tracker, JSON, zips).
  if (isProtectedMediaKitPath(pathname)) {
    if (!(await isValidToken(request.cookies.get(MK_COOKIE)?.value))) {
      if (wantsHtml(pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = MK_GATE_PATH;
        url.search = '';
        url.searchParams.set('next', pathname);
        const res = NextResponse.redirect(url, 307);
        res.headers.set('Cache-Control', 'no-store');
        return res;
      }
      return new NextResponse(JSON.stringify({ error: 'unauthorized' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex',
        },
      });
    }
    const res = NextResponse.next();
    res.headers.set('Cache-Control', 'private, no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  // Skip static assets, internal paths, and the blocked page itself
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/images') ||
    // Press/brand material is not gameplay: keep it reachable for press and directories.
    pathname.startsWith('/media-kit') ||
    pathname.startsWith('/brand') ||
    pathname.startsWith('/authors') ||
    pathname === '/llms.txt' ||
    pathname === '/not-available'
  ) {
    return NextResponse.next();
  }

  // Developer / testing bypass
  if (searchParams.get('bypass_geo') === 'true') {
    return NextResponse.next();
  }

  // Read geo region from header or simulation param
  const simulatedRegion = searchParams.get('simulated_region');
  const regionHeader = request.headers.get('x-vercel-ip-country-region');
  const region = simulatedRegion || regionHeader;

  if (region && isStateRestricted(region)) {
    const url = request.nextUrl.clone();
    url.pathname = '/not-available';
    return NextResponse.rewrite(url);
  }

  // Refresh Supabase SSR session cookies when configured
  const response = NextResponse.next({ request });
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (sbUrl && sbKey) {
    const supabase = createServerClient(sbUrl, sbKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    });
    await supabase.auth.getUser().catch(() => {});
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
