import type { Metadata } from 'next';
import { Suspense } from 'react';
import OrderConfirmation from '@/components/OrderConfirmation';
import '../booking.css';

export const metadata: Metadata = {
  title: 'Order Confirmation',
  robots: { index: false },
};

// Paystack sends the customer here as /book/confirmation/?order=NTO-...
// The payment is checked with NanoTek Commerce (which asks Paystack) on every visit.
export default function ConfirmationPage() {
  return (
    <main className="booking-page">
      <Suspense fallback={<p className="booking-hint">Checking your payment…</p>}>
        <OrderConfirmation />
      </Suspense>
    </main>
  );
}
