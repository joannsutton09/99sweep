import { mediaKitJson } from '@/data/media-kit';

export const dynamic = 'force-static';

/** /media-kit.json: every media-kit field in one object (null = TODO). */
export function GET() {
  return new Response(JSON.stringify(mediaKitJson(), null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, must-revalidate',
    },
  });
}
