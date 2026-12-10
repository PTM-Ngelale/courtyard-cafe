# The Courtyard Cafe — marketing site + resident booking

Marketing site for **The Courtyard Cafe** (café & kitchen, Port Harcourt), plus a
resident-only same-day delivery booking flow for the Reef Court Estate.

Built with **Next.js (App Router)**. The marketing page (`/`) is still a plain
server-rendered page; `/book` and `/admin/orders` add a live backend (Supabase),
so the site is no longer a static export — see "Booking system" below.
Recreated from `design_handoff_courtyard_cafe/` at high fidelity — tokens, type
scale, spacing and copy match the handoff spec.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (deploy on Vercel or any Node host)
npm start           # serve the production build locally
```

`npm run images` regenerates the derived image assets:
- `scripts/optimize-images.mjs` → responsive WebP variants in `public/img/`
- `scripts/make-og-image.mjs` → `public/og-image.jpg` (1200×630)

Both run automatically before `dev` and `build` (npm `pre*` hooks) and are
idempotent, so they're cheap to leave in place.

## Project shape

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Home page: hero, about, menu preview (Courtyard favourites), gallery preview, 3D, visit |
| `src/app/menu/page.tsx` | Full menu page (`/menu/`): food tabs and drinks |
| `src/app/gallery/page.tsx`, `src/data/gallery.ts` | Gallery page (`/gallery/`). Add photos in `gallery.ts` (steps in its comment); the home page previews the first three |
| `src/data/menu-layout.ts` | Food tabs, drinks order and the home page's favourites, shared by both pages. Favourite prices are looked up from `menu.ts`, so they can't drift |
| `src/app/layout.tsx` | `<head>`: metadata (OG/Twitter), favicon, Inter via `next/font`, `CafeOrCoffeeShop` JSON-LD |
| `src/app/globals.css` | Design tokens, reset, `.btn` / `.tag` primitives, and every section/component style |
| `src/components/` | `Header` (client — mobile nav), `Footer`, `Button`, `Tag`, `MenuGroup`, `DrinkCard`, `Photo`, `Logo` |
| `src/data/menu.ts` | Food (from the updated October 2026 printed menu) + drinks (from the earlier menu boards), transcribed verbatim |
| `src/data/site.ts` | Business + contact details, hours, and the JSON-LD hours spec |
| `src/assets/img/` | Original logo + photography (source for the optimize script) |
| `public/img/`, `public/og-image.jpg` | Generated, committed image assets |
| `public/favicon.svg` | Favicon |

## ⚠️ Before launch — remaining placeholder data

All in **`src/data/site.ts`**. Address, phone, opening hours and the Instagram
link are the real details; still outstanding:

| Field | Placeholder |
| --- | --- |
| `site.url` | `https://www.thecourtyard.ng` — set to the real domain (drives canonical + OG URLs) |

`contact.email` is intentionally blank — the Visit section drops the email
button and the JSON-LD omits `email` when it's empty. Set it in `site.ts` to
bring the button back.

`hoursSummary` in the same file holds the prose hours lines shown in the hero and
the menu / drinks sublines — keep them in sync if the hours ever change.
The `bar` line still assumes "Cocktails from noon" — confirm with the owner.

The logo (`src/assets/img/logo-*.png`) is an alpha mask reconstructed from a photo of
the cafe's sign. If the owner can supply a vector, drop it in and adjust `Logo.tsx` —
it's the single biggest quality win available.

## Delivery ordering (Reef Court Estate residents)

Delivery orders run on **NanoTek Commerce** (store `courtyard-cafe`). This
site only shows the order form; Commerce holds the orderable menu and prices,
the Reef Court address list, delivery hours and fee, the Paystack checkout
(paid out to the cafe's own bank account through a Paystack subaccount) and
the staff order board.

1. `/book`: the resident picks items, then gives their name, phone, email,
   Reef Court street and house, a delivery time from today's slots and
   optional notes. Menu, slots and addresses load from Commerce's public API.
2. Checkout posts to Commerce, which re-prices the order, re-checks the
   address and time, saves it and returns a Paystack checkout URL.
3. After paying, Paystack sends the resident to `/book/confirmation/?order=…`,
   which asks Commerce to confirm the payment with Paystack. Commerce's
   Paystack webhook also confirms it if the resident closes the tab.
4. Paid orders appear on the Commerce order board in real time.
   `/admin/…` (and the footer's Staff link) redirects there.

| What | Where |
| --- | --- |
| Menu items and prices for ordering | Commerce dashboard > Catalog (active products) |
| Delivery fee, hours, notice, allowed websites | Commerce dashboard > Orders > Order settings |
| Street and house list | Commerce > Order settings > Address list |
| Staff accounts | Commerce dashboard > Team |
| Order board | Commerce dashboard > Orders |
| Payout bank account | Commerce dashboard > Payouts (owner) |

Code here: `src/lib/commerce.ts` (API client), `src/components/BookingForm.tsx`,
`src/components/OrderConfirmation.tsx`. `NEXT_PUBLIC_COMMERCE_API` overrides
the API base (defaults to the live Commerce store).

The menu page and the home page favourites also read from Commerce
(`src/data/live-menu.ts`, refreshed every 5 minutes), so **Commerce's Catalog
is the only place to change dishes and prices**. A dish switched off there
disappears from the site; a new one appears in its category (new food
categories join the last tab). `src/data/menu.ts` now only supplies the
★ 🌿 🌶 marks, group notes and which categories are drinks, and is the
fallback menu if Commerce can't be reached.

The site's domain must be listed under **allowed websites** in Commerce's
order settings, or the browser blocks the order form's calls.

The old Supabase files (`reef-court-*.sql`, `reef-court-addresses.csv`) are
kept for reference; the addresses were imported into Commerce.

## Notes on the build

- **Fidelity fixes applied** vs. the prototype: Visit-section buttons retinted for the
  dark ground; hours values use `--cream-100`, not `#fff`; a real mobile nav (hamburger
  under 640px) replaces the wrapping row; favicon + metadata + `CafeOrCoffeeShop` JSON-LD added.
- **Client JS** on the marketing page is only the `Header` mobile-nav toggle (plus the order form on `/book` and its confirmation page). Everything else is a Server
  Component rendered to static HTML. Anchor navigation only; `scroll-behavior: smooth`,
  disabled under `prefers-reduced-motion`.
- **Images**: photos are pre-compressed to WebP (`≤130 KB` each) and served via
  `<img srcset>` from the `Photo` / `Logo` components, so Next's Image
  Optimization server stays off (`images: { unoptimized: true }`).
- **No max-width container** — full-width sections with fluid `clamp()` padding and
  `repeat(auto-fit, minmax())` grids, so everything reflows without media queries.
