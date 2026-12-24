import { NextResponse } from 'next/server';
import { getDynamicSiteSettings } from '@/lib/site-settings-server';

export async function GET() {
  const settings = await getDynamicSiteSettings();
  return NextResponse.json({ settings });
}
