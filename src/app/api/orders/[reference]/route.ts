import { NextRequest, NextResponse } from 'next/server';
import { confirmPaidBooking } from '@/lib/paystack';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import type { OrderSummary } from '@/lib/orders-api';

/** The confirmation page's lookup. Checks an unpaid order with Paystack each time. */
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ reference: string }> }) {
  const limited = rateLimit(`order:${clientIp(req)}`, 60, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } },
    );
  }

  const { reference } = await params;
  const result = await confirmPaidBooking(reference.slice(0, 64));
  if (result.state === 'not_found') return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if (result.state === 'mismatch') {
    return NextResponse.json({ error: "We couldn't match your payment to this order." }, { status: 409 });
  }

  const b = result.booking;
  const order: OrderSummary = {
    reference,
    paid: result.state === 'paid',
    status: b.status,
    customer_name: b.customer_name,
    address: `${b.house_number} ${b.street_name}`,
    deliver_at: b.preferred_time,
    items: b.items.map((i) => ({ name: i.name, quantity: i.quantity, price_kobo: i.price_naira * 100 })),
    subtotal_kobo: b.subtotal_naira * 100,
    delivery_fee_kobo: b.delivery_fee_naira * 100,
    total_kobo: b.total_kobo,
  };
  return NextResponse.json(order);
}
