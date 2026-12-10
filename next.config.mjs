/** @type {import('next').NextConfig} */
const nextConfig = {
  // Delivery orders, payments and the staff board run on NanoTek Commerce
  // (see src/lib/commerce.ts); this site only shows the order form.

  // Photos are pre-compressed to responsive WebP by
  // `scripts/optimize-images.mjs` and served from /public; the <Photo>
  // component emits a plain <img srcset>, so Image Optimization stays off.
  images: { unoptimized: true },

  // Emit `about/index.html` rather than `about.html` — friendlier on most
  // static hosts. Anchor-only nav here, but keep it consistent for the future.
  trailingSlash: true,

  reactStrictMode: true,

  // Linting is a separate `npm run lint` step — a style warning shouldn't
  // block a deploy. Type errors still fail the build.
  eslint: { ignoreDuringBuilds: true },

  // Security headers. Other sites may not frame any page (the home page
  // frames /3d/courtyard.html itself, which 'self' allows), and the staff
  // Referrer-Policy keeps the ?order= reference on the confirmation page
  // from leaking to other sites.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },

  // The staff order board moved to NanoTek Commerce. Old bookmarks and the
  // footer's Staff link still work.
  async redirects() {
    return [
      { source: '/admin/:path*', destination: 'https://nanotek-commerce.vercel.app/dashboard/orders', permanent: false },
    ];
  },
};

export default nextConfig;
