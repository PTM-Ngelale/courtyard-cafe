'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { formatKobo, getJson, lagosTime, type OrderSummary } from '@/lib/orders-api';
import { contact } from '@/data/site';
import { CART_KEY } from './ClearCart';

/**
 * The page Paystack returns customers to. The server checks the payment
 * with Paystack itself, so a customer can't fake a paid order by editing the URL.
 */
export default function OrderConfirmation() {
  const params = useSearchParams();
  const reference = (params.get('order') ?? '').slice(0, 40);
  // Set by Paystack's "Cancel payment" button. Only changes the wording: the order is still checked.
  const canceled = params.get('cancelled') === '1';
  const [state, setState] = useState<
    | { kind: 'loading' }
    | { kind: 'paid'; order: OrderSummary }
    | { kind: 'unpaid'; order: OrderSummary }
    | { kind: 'error'; message: string }
  >(reference ? { kind: 'loading' } : { kind: 'error', message: "We couldn't find that order." });

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;
    getJson<OrderSummary>(`/orders/${encodeURIComponent(reference)}/`)
      .then((order) => {
        if (cancelled) return;
        if (order.paid) {
          try {
            sessionStorage.removeItem(CART_KEY);
          } catch {}
        }
        setState(order.paid ? { kind: 'paid', order } : { kind: 'unpaid', order });
      })
      .catch((err: Error) => !cancelled && setState({ kind: 'error', message: err.message }));
    return () => {
      cancelled = true;
    };
  }, [reference]);

  if (state.kind === 'loading') return <p className="booking-hint">Checking your payment…</p>;

  if (state.kind === 'paid') {
    const o = state.order;
    return (
      <>
        <div className="booking-success">
          <h1>Order confirmed</h1>
          <p>
            Thanks, {o.customer_name.split(' ')[0]}. We&rsquo;ll deliver to {o.address} at about {lagosTime(o.deliver_at)}.
          </p>
        </div>

        <div className="order-receipt">
          <ul>
            {o.items.map((item, i) => (
              <li key={`${item.name}-${i}`}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <span>{formatKobo(item.price_kobo * item.quantity)}</span>
              </li>
            ))}
            {o.delivery_fee_kobo > 0 && (
              <li>
                <span>Delivery</span>
                <span>{formatKobo(o.delivery_fee_kobo)}</span>
              </li>
            )}
          </ul>
          <p className="order-receipt__total">
            <span>Paid</span>
            <span>{formatKobo(o.total_kobo)}</span>
          </p>
          <p className="booking-hint">
            Reference {o.reference}. Questions? Call <a href={contact.phoneHref}>{contact.phoneDisplay}</a>.
          </p>
        </div>

        <div className="booking-next">
          <Link href="/" className="booking-cta">
            Back to The Courtyard
          </Link>
        </div>
      </>
    );
  }

  const message =
    state.kind === 'unpaid'
      ? canceled
        ? 'You canceled the payment, so nothing was charged. Your order is still here if you want to try again.'
        : "Your payment didn't go through, so nothing was charged. You can try again."
      : state.message === 'Order not found' || state.message === "We couldn't find that order."
        ? "We couldn't find that order."
        : `${state.message} If you were charged, call us on ${contact.phoneDisplay}${reference ? ` with reference ${reference}` : ''}.`;

  return (
    <>
      <h1>{state.kind === 'unpaid' && canceled ? 'Payment canceled' : 'Order not confirmed'}</h1>
      <div className="booking-error">{message}</div>
      <div className="booking-next">
        <Link href="/book/" className="booking-cta">
          {state.kind === 'unpaid' ? 'Try again' : 'Start a new order'}
        </Link>
        <Link href="/" className="booking-cta booking-cta--quiet">
          Back to The Courtyard
        </Link>
      </div>
    </>
  );
}
