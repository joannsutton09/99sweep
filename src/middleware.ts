import { NextResponse, type NextRequest } from 'next/server';
import { isStateRestricted } from './config/restricted-states';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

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

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
