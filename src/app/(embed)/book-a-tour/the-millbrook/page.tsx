/*
 * The Millbrook's tour form on its own, to be framed inside the building's
 * own website.
 *
 * It is the same form as the one at the top of /properties/the-millbrook/ —
 * the page a QR code on the building's marketing opens — and nothing else: no
 * photographs, no list of suites, no amenities, and none of the website's
 * navigation or footer (see the (embed) group's layout).
 *
 * Like that page it is kept out of search results. It is in no sitemap and
 * nothing links to it; `noindex` keeps it out of results without naming the
 * path in robots.txt, which is public.
 *
 * The frame is allowed because next.config.ts leaves this path out of the
 * X-Frame-Options rule it answers the rest of the domain with. With that
 * header on it, the building would be shown an empty box.
 */

import type { Metadata } from 'next'

import { getMillbrookListings } from '@/lib/portal-api'
import type { Property } from '@/types/property'
import { MillbrookTour } from '@/components/properties/millbrook-tour'

// Refreshed every half hour, as the building's own page is.
export const revalidate = 1800

export const metadata: Metadata = {
  title: 'Book a tour of The Millbrook',
  description: 'Book a tour of The Millbrook, 50 Otterbein Road, Kitchener.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
}

export default async function MillbrookTourEmbed() {
  /*
   * getMillbrookListings throws when the portal fails, so an outage keeps
   * serving the last good copy of the form rather than a building with no
   * suites to ask about.
   */
  const listings: Property[] = await getMillbrookListings()

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <MillbrookTour listings={listings} />
    </main>
  )
}
