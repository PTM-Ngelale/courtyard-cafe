'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { formatKobo, getJson, groupByCategory, type Area, type Menu, type MenuItem } from '@/lib/commerce';
import { CART_KEY } from './ClearCart';
import { useGlidePill } from './useGlidePill';

/**
 * Delivery order form for Reef Court Estate residents. The menu, prices,
 * delivery times and address list come from NanoTek Commerce, which also
 * re-checks and re-prices everything before sending the customer to Paystack.
 */

type Cart = Record<string, number>;

function loadCart(): Cart {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as Cart) : {};
  } catch {
    return {};
  }
}

function saveCart(cart: Cart) {
  try {
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Private mode or storage blocked: the cart just won't survive a reload.
  }
}

export default function BookingForm() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);
  const [step, setStep] = useState<'menu' | 'details'>('menu');
  const [cart, setCart] = useState<Cart>({});
  const [groupIndex, setGroupIndex] = useState(0);

  const [details, setDetails] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    deliver_at: '',
    notes: '',
  });
  const [areaId, setAreaId] = useState('');
  const [addressId, setAddressId] = useState('');

  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The menu wipes in over its skeleton once, the first time it loads.
  const [revealed, setRevealed] = useState(false);
  const { box: tabBox, pill: tabPill } = useGlidePill<HTMLDivElement>(`${groupIndex}-${step}-${menu ? 1 : 0}`);
  const payFill = useRef<HTMLSpanElement>(null);

  // While Paystack opens, the Pay button is its own progress bar. There's no real
  // progress to report, so it eases toward 90% and never claims to be done early.
  useEffect(() => {
    const f = payFill.current;
    if (!f) return;
    if (!submitting) {
      f.style.width = '0%';
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      f.style.width = `${(90 * (1 - Math.exp(-(now - t0) / 1800))).toFixed(2)}%`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [submitting]);

  useEffect(() => {
    Promise.all([getJson<Menu>('/menu'), getJson<{ areas: Area[] }>('/addresses')])
      .then(([m, a]) => {
        setMenu(m);
        setAreas(a.areas);
        // Keep only items still on the menu since the cart was saved.
        const ids = new Set(m.items.map((i) => i.id));
        setCart(Object.fromEntries(Object.entries(loadCart()).filter(([id]) => ids.has(id))));
      })
      .catch(() => setLoadError("Couldn't load the menu. Check your connection and refresh to try again."));
  }, []);

  const groups = useMemo(() => groupByCategory(menu?.items ?? []), [menu]);
  const byId = useMemo(() => new Map((menu?.items ?? []).map((i) => [i.id, i])), [menu]);
  const maxQuantity = menu?.max_quantity ?? 20;
  const fee = menu?.delivery_fee_kobo ?? 0;
  const slots = menu?.accepts_orders ? menu.slots : [];

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => ({ item: byId.get(id) as MenuItem, quantity }))
        .filter((l) => l.item && l.quantity > 0),
    [cart, byId],
  );
  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.item.price_kobo * l.quantity, 0);
  const total = subtotal + fee;
  const houses = areas.find((a) => a.id === areaId)?.addresses ?? [];

  const setQuantity = (id: string, quantity: number) => {
    setCart((prev) => {
      const next = { ...prev };
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, maxQuantity);
      saveCart(next);
      return next;
    });
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!details.customer_name.trim()) return setError('Enter your name');
    if (details.customer_phone.replace(/\D/g, '').length < 10) return setError('Enter a valid phone number');
    if (!addressId) return setError('Choose your street and house');
    if (!details.deliver_at) return setError('Choose a delivery time');

    setSubmitting(true);
    try {
      const data = await getJson<{ url: string }>('/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          address_id: addressId,
          items: lines.map((l) => ({ item_id: l.item.id, quantity: l.quantity })),
          return_url: `${window.location.origin}/book/confirmation/`,
        }),
      });
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No connection. Check your internet and try again.');
      setSubmitting(false);
    }
  };

  if (loadError) return <div className="booking-error">{loadError}</div>;
  if (!menu) return <MenuSkeleton />;

  if (step === 'menu') {
    const group = groups[Math.min(groupIndex, groups.length - 1)];
    return (
      <div
        className={`order-menu${revealed ? '' : ' handoff'}`}
        onAnimationEnd={(e) => e.target === e.currentTarget && setRevealed(true)}
      >
        <div ref={tabBox} className="order-tabs" role="tablist" aria-label="Menu sections">
          <span ref={tabPill} className="glide-pill" aria-hidden="true" />
          {groups.map((g, i) => (
            <button
              key={g.title}
              type="button"
              role="tab"
              aria-selected={i === groupIndex}
              className={`order-tab${i === groupIndex ? ' is-active' : ''}`}
              onClick={() => setGroupIndex(i)}
            >
              {g.title}
            </button>
          ))}
        </div>

        <ul className="order-items">
          {group?.items.map((item) => {
            const quantity = cart[item.id] ?? 0;
            return (
              <li key={item.id} className="order-item">
                <div className="order-item__text">
                  <span className="order-item__name">{item.name}</span>
                  {item.description && <span className="order-item__desc">{item.description}</span>}
                  <span className="order-item__price">{formatKobo(item.price_kobo)}</span>
                </div>
                {quantity === 0 ? (
                  <button type="button" className="order-add" onClick={() => setQuantity(item.id, 1)}>
                    Add
                  </button>
                ) : (
                  <div className="order-stepper" aria-label={`${item.name} quantity`}>
                    <button type="button" aria-label="One less" onClick={() => setQuantity(item.id, quantity - 1)}>
                      −
                    </button>
                    <span aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      aria-label="One more"
                      disabled={quantity >= maxQuantity}
                      onClick={() => setQuantity(item.id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="order-bar">
          <span>
            {itemCount === 0 ? 'Nothing added yet' : `${itemCount} item${itemCount === 1 ? '' : 's'} · ${formatKobo(subtotal)}`}
          </span>
          <button
            type="button"
            className="booking-submit"
            disabled={itemCount === 0 || slots.length === 0}
            onClick={() => {
              setStep('details');
              window.scrollTo({ top: 0 });
            }}
          >
            {itemCount === 0 ? 'Continue' : 'Checkout'}
          </button>
        </div>
        {slots.length === 0 && (
          <p className="booking-hint order-closed">
            Delivery is closed for today. You can still browse the menu.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handlePay} className="booking-form">
      <button type="button" className="order-back" onClick={() => setStep('menu')}>
        ← Edit order
      </button>

      <div className="order-receipt">
        <ul>
          {lines.map((l) => (
            <li key={l.item.id}>
              <span>
                {l.quantity} × {l.item.name}
              </span>
              <span>{formatKobo(l.item.price_kobo * l.quantity)}</span>
            </li>
          ))}
          {fee > 0 && (
            <li>
              <span>Delivery</span>
              <span>{formatKobo(fee)}</span>
            </li>
          )}
        </ul>
        <p className="order-receipt__total">
          <span>Total</span>
          <span>{formatKobo(total)}</span>
        </p>
      </div>

      {error && <div className="booking-error">{error}</div>}

      <div className="booking-field">
        <label htmlFor="customer_name">Name</label>
        <input
          id="customer_name"
          type="text"
          autoComplete="name"
          value={details.customer_name}
          onChange={(e) => setDetails((prev) => ({ ...prev, customer_name: e.target.value }))}
          required
        />
      </div>

      <div className="booking-field">
        <label htmlFor="customer_phone">Phone number</label>
        <input
          id="customer_phone"
          type="tel"
          autoComplete="tel"
          value={details.customer_phone}
          onChange={(e) => setDetails((prev) => ({ ...prev, customer_phone: e.target.value }))}
          placeholder="0803 000 0000"
          required
        />
      </div>

      <div className="booking-field">
        <label htmlFor="customer_email">Email</label>
        <input
          id="customer_email"
          type="email"
          autoComplete="email"
          value={details.customer_email}
          onChange={(e) => setDetails((prev) => ({ ...prev, customer_email: e.target.value }))}
          required
        />
        <p className="booking-hint">Paystack sends your receipt here.</p>
      </div>

      <div className="booking-field">
        <label htmlFor="street">Street</label>
        <select
          id="street"
          value={areaId}
          onChange={(e) => {
            setAreaId(e.target.value);
            setAddressId('');
          }}
          required
        >
          <option value="">Select street</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>
      </div>

      <div className="booking-field">
        <label htmlFor="house">House number</label>
        <select
          id="house"
          value={addressId}
          onChange={(e) => setAddressId(e.target.value)}
          disabled={!areaId}
          required
        >
          <option value="">Select house</option>
          {houses.map((house) => (
            <option key={house.id} value={house.id}>
              {house.label}
            </option>
          ))}
        </select>
      </div>

      <div className="booking-field">
        <label htmlFor="deliver_at">Delivery time (today)</label>
        <select
          id="deliver_at"
          value={details.deliver_at}
          onChange={(e) => setDetails((prev) => ({ ...prev, deliver_at: e.target.value }))}
          required
        >
          <option value="">Select a time</option>
          {slots.map((slot) => (
            <option key={slot.value} value={slot.value}>
              {slot.label}
            </option>
          ))}
        </select>
      </div>

      <div className="booking-field">
        <label htmlFor="notes">Notes (optional)</label>
        <input
          id="notes"
          type="text"
          maxLength={300}
          value={details.notes}
          onChange={(e) => setDetails((prev) => ({ ...prev, notes: e.target.value }))}
          placeholder="Eggs scrambled, no onions…"
        />
      </div>

      <button type="submit" disabled={submitting} className="booking-submit morph-pay" data-busy={submitting || undefined}>
        <span ref={payFill} className="morph-pay__fill" aria-hidden="true" />
        <span className="morph-pay__label">Pay {formatKobo(total)}</span>
      </button>
      <p className="booking-hint morph-pay__status" aria-live="polite">
        {submitting ? 'Opening Paystack…' : ''}
      </p>

      <p className="booking-footnote">
        Only Reef Court Estate residents can order. Same-day delivery only.
      </p>
    </form>
  );
}

/** Shaped like the order menu (tabs, then dish rows) so the real one can wipe in over it. */
function MenuSkeleton() {
  return (
    <div className="order-skeleton" role="status" aria-label="Loading the menu">
      <div className="order-skeleton__tabs">
        {[72, 96, 64, 84].map((w) => (
          <i key={w} style={{ width: w }} />
        ))}
      </div>
      {[0, 1, 2, 3, 4].map((n) => (
        <div key={n} className="order-skeleton__row">
          <div>
            <i style={{ width: `${55 - n * 5}%` }} />
            <i style={{ width: `${80 - n * 6}%`, height: 10 }} />
            <i style={{ width: 56, height: 10 }} />
          </div>
          <i className="order-skeleton__add" />
        </div>
      ))}
    </div>
  );
}
