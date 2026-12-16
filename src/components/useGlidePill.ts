'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * A highlight pill that glides between tabs. Its leading edge moves first and
 * its trailing edge catches up, so it stretches toward the new tab, then settles.
 *
 * Put the returned `box` ref on the (positioned) tab list and render
 * `<span ref={pill} className="glide-pill" aria-hidden="true" />` as its first child.
 * The active tab is the one with aria-selected="true". Until the script has run,
 * the active tab keeps its own highlight; `data-glide` on the list says it's taken over.
 */
export function useGlidePill<T extends HTMLElement>(activeKey: unknown) {
  const box = useRef<T>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const prevLeft = useRef<number | null>(null);

  useLayoutEffect(() => {
    const b = box.current;
    const p = pill.current;
    if (!b || !p) return;
    const place = (animate: boolean) => {
      const a = b.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!a || a.offsetWidth === 0) return;
      const left = a.offsetLeft;
      const prev = prevLeft.current;
      const fast = '0.22s cubic-bezier(0.3, 0, 0.2, 1)';
      const slow = '0.42s cubic-bezier(0.5, 0, 0.2, 1)';
      p.style.transition =
        animate && prev !== null && prev !== left
          ? left > prev
            ? `right ${fast}, left ${slow}`
            : `left ${fast}, right ${slow}`
          : 'none';
      p.style.left = `${left}px`;
      p.style.right = `${b.clientWidth - left - a.offsetWidth}px`;
      p.style.top = `${a.offsetTop}px`;
      p.style.height = `${a.offsetHeight}px`;
      prevLeft.current = left;
      b.dataset.glide = '';
    };
    place(true);
    // The observer also fires once straight after observe(): skip that call, or it
    // would replace the glide just started with a jump.
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      place(false);
    });
    ro.observe(b);
    return () => ro.disconnect();
  }, [activeKey]);

  return { box, pill };
}
