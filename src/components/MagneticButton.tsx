'use client';

import { useRef, type ReactNode } from 'react';

/**
 * The outlined primary button, but it leans toward a mouse cursor that comes
 * close, and its label leans further. Springs back when the cursor leaves.
 * Mouse only: on touch screens and with reduced motion it stays put.
 */
export function MagneticButton({ href, children }: { href: string; children: ReactNode }) {
  const el = useRef<HTMLAnchorElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  function move(e: React.PointerEvent) {
    const a = el.current;
    if (!a || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = a.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    delete a.dataset.rest;
    a.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
    if (label.current) label.current.style.transform = `translate(${dx * 0.15}px, ${dy * 0.15}px)`;
  }

  function leave() {
    const a = el.current;
    if (!a) return;
    a.dataset.rest = '';
    a.style.transform = '';
    if (label.current) label.current.style.transform = '';
  }

  return (
    // The padding gives the pull a reach beyond the button's own edges.
    <span className="magnetic-zone" onPointerMove={move} onPointerLeave={leave}>
      <a ref={el} href={href} className="btn btn--primary magnetic">
        <span ref={label} className="magnetic__label">{children}</span>
      </a>
    </span>
  );
}
