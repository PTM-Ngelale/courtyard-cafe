import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import type { Area } from '@/lib/orders-api';

/** Reef Court streets and house numbers for the order form. Never resident names. */
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const limited = rateLimit(`addresses:${clientIp(req)}`, 60, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } },
    );
  }

  const { data, error } = await createServiceClient()
    .from('estate_streets')
    .select('id, street_name, reef_court_addresses(house_number)')
    .order('street_name', { ascending: true });
  if (error) {
    console.error('Loading addresses failed:', error);
    return NextResponse.json({ error: 'Could not load addresses' }, { status: 500 });
  }

  const areas: Area[] = data.map((street) => ({
    id: String(street.id),
    name: street.street_name,
    // House numbers are text, so sort them as numbers ("2" before "10").
    addresses: street.reef_court_addresses
      .map((a) => a.house_number as string)
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
      .map((house) => ({ id: `${street.id}:${house}`, label: house })),
  }));
  return NextResponse.json({ areas });
}
