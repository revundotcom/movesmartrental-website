import type { NextConfig } from 'next'
import type { Redirect } from 'next/dist/lib/load-custom-routes'
import { LEGACY_REDIRECTS } from './src/data/legacy-redirects'

const isProd = process.env.NODE_ENV === 'production'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // HSTS only in production to avoid locking dev environments onto HTTPS
  ...(isProd
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ]
    : []),
]

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'phpstack-1217932-6516253.cloudwaysapps.com',
      },
      {
        // Portal-hosted property media (cover_image.file_path served from
        // /storage/...). Allow both production and any dev/staging subdomain.
        protocol: 'https',
        hostname: 'portal.revun.com',
      },
      {
        protocol: 'https',
        hostname: '**.revun.com',
      },
    ],
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: securityHeaders,
    },
    {
      /*
       * Refusing to be framed is the one header the pages under /book-a-tour/
       * must not carry: they exist to be put inside a building's own website,
       * and a browser that is told not to frame them shows the building an
       * empty box. So it is answered on every address but those.
       *
       * It is sent on its own rather than with the rest above because there is
       * no way of taking a header back once a rule has set it: a page is kept
       * out by not being matched in the first place. The pattern reads "any
       * address that does not begin with book-a-tour".
       */
      source: '/((?!book-a-tour).*)',
      headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
    },
  ],
  // Redirects: mistyped /ca/{us-state} paths first, then the scaffolded
  // legacy-URL inventory (see src/data/legacy-redirects.ts).
  redirects: async (): Promise<Redirect[]> => {
    const rentalsToProperties: Redirect[] = [
      // The listings route was originally /rentals/. Production uses
      // /properties/, so /rentals/* now permanently redirects.
      {
        source: '/rentals/',
        destination: '/properties/',
        permanent: true,
      },
      {
        source: '/rentals/:path*',
        destination: '/properties/:path*',
        permanent: true,
      },
    ]

    const mistypedCountryRedirects: Redirect[] = [
      {
        source: '/ca/florida/:path*',
        destination: '/us/florida/:path*',
        permanent: true,
      },
      {
        source: '/ca/texas/:path*',
        destination: '/us/texas/:path*',
        permanent: true,
      },
      {
        source: '/ca/california/:path*',
        destination: '/us/california/:path*',
        permanent: true,
      },
      {
        source: '/ca/new-york/:path*',
        destination: '/us/new-york/:path*',
        permanent: true,
      },
      {
        source: '/ca/illinois/:path*',
        destination: '/us/illinois/:path*',
        permanent: true,
      },
    ]

    const cityConsolidation: Redirect[] = [
      // The flat /orlando-fl-leasing landing page is the canonical Orlando
      // leasing page (real downtown HQ + neighbourhood rent data). Consolidate
      // the duplicate geo-hierarchy city hub into it.
      {
        source: '/us/florida/orlando',
        destination: '/orlando-fl-leasing',
        permanent: true,
      },
    ]

    const legacyRedirects: Redirect[] = LEGACY_REDIRECTS.map((r) => ({
      source: r.source,
      destination: r.destination,
      permanent: r.permanent,
    }))

    return [
      ...rentalsToProperties,
      ...mistypedCountryRedirects,
      ...cityConsolidation,
      ...legacyRedirects,
    ]
  },
}

export default nextConfig
