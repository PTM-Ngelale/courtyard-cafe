import { NextResponse } from 'next/server';
import { MAX_QUANTITY, orderGroups } from '@/lib/order-menu';
import { DELIVERY_FEE_NAIRA, deliverySlots } from '@/lib/delivery';
import type { Menu } from '@/lib/orders-api';

/** The order form's menu, delivery fee and today's remaining delivery times. */
export const dynamic = 'force-dynamic';

export function GET() {
  const menu: Menu = {
    delivery_fee_kobo: DELIVERY_FEE_NAIRA * 100,
    max_quantity: MAX_QUANTITY,
    slots: deliverySlots(),
    items: orderGroups.flatMap((g) =>
      g.items.map((i) => ({
        id: i.id,
        name: i.name,
        description: i.description ?? null,
        category: g.title,
        price_kobo: i.priceNaira * 100,
      })),
    ),
  };
  return NextResponse.json(menu);
}
