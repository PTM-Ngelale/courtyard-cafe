/**
 * Delivery orders run on NanoTek Commerce: it holds the orderable menu and
 * prices, the Reef Court address list, delivery hours, the Paystack checkout
 * (settling to the cafe's own payout account) and the staff order board.
 * This site only shows the form and calls Commerce's public API from the browser.
 */

export const COMMERCE_API = (
  process.env.NEXT_PUBLIC_COMMERCE_API ?? 'https://nanotek-commerce.vercel.app/api/public/courtyard-cafe'
).replace(/\/$/, '');

/** Where staff manage delivery orders. */
export const COMMERCE_ORDERS_BOARD = 'https://nanotek-commerce.vercel.app/dashboard/orders';

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price_kobo: number;
}

export interface Menu {
  accepts_orders: boolean;
  delivery_fee_kobo: number;
  address_mode: 'list' | 'free';
  max_quantity: number;
  slots: { value: string; label: string }[];
  items: MenuItem[];
}

export interface Area {
  id: string;
  name: string;
  addresses: { id: string; label: string }[];
}

export interface OrderSummary {
  reference: string;
  paid: boolean;
  status: string;
  customer_name: string;
  address: string;
  deliver_at: string;
  items: { name: string; quantity: number; price_kobo: number }[];
  subtotal_kobo: number;
  delivery_fee_kobo: number;
  total_kobo: number;
}

export const formatKobo = (kobo: number) => `₦${(kobo / 100).toLocaleString('en-NG')}`;

/** "2:30pm" in Lagos time. */
export const lagosTime = (iso: string) =>
  new Date(iso)
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' })
    .replace(' ', '')
    .replace(':00', '')
    .toLowerCase();

/** Menu items grouped by category, keeping Commerce's sort order. */
export function groupByCategory(items: MenuItem[]) {
  const groups: { title: string; items: MenuItem[] }[] = [];
  for (const item of items) {
    const title = item.category || 'Menu';
    const group = groups.find((g) => g.title === title);
    if (group) group.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return groups;
}

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${COMMERCE_API}${path}`, { ...init, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Something went wrong. Please try again.');
  return data as T;
}
