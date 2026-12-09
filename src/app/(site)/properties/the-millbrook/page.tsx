/*
 * The Millbrook, 50 Otterbein Road, Kitchener — the page a QR code opens.
 *
 * **Deliberately not part of the website.** Nothing links here, it is in no
 * sitemap, and the metadata below tells every search engine to leave it alone.
 * It exists to be printed as a code on marketing material and opened by
 * somebody standing in front of it, which is also why the tour form comes
 * first on the page and everything else after.
 *
 * It is *not* kept out of robots.txt on purpose: that file is public and
 * naming the path there would be the one sure way of telling the world the
 * page exists. `noindex` keeps it out of results without announcing it.
 *
 * It has its own route rather than another branch inside /properties/[slug]
 * because a static segment wins over a dynamic one in Next, and that file is
 * long enough already.
 */

import type { Metadata } from 'next'

import {
  getMillbrookBuildingProfile,
  getMillbrookListings,
  resolvePropertyImage,
  type BuildingProfile,
} from '@/lib/portal-api'
import type { Property, PropertyBuilding } from '@/types/property'
import { PropertyMediaTabs } from '@/components/properties/property-detail-client'
import { BuildingDetailClient } from '@/components/properties/building-detail-client'
import { MillbrookTour } from '@/components/properties/millbrook-tour'

const ADDRESS = '50 Otterbein Road, Kitchener, Ontario'

// Refreshed every half hour, as the other property pages are.
export const revalidate = 1800

export const metadata: Metadata = {
  // The root layout adds "| MoveSmart Rentals" (its title template), so the name alone.
  title: 'The Millbrook',
  description:
    'Book a tour of The Millbrook, 50 Otterbein Road, Kitchener. New one, two and three bedroom suites.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
}

export default async function MillbrookLandingPage() {
  /*
   * Both are asked for at once, and only the listings may stop the page: the
   * profile is the building's photographs and amenities, which a visitor can
   * do without, while a page with no suites on it has nothing to book.
   * getMillbrookListings throws when the portal fails, so an outage keeps
   * serving the last good page (ISR) instead of an empty building.
   */
  const [listings, profile]: [Property[], BuildingProfile | null] = await Promise.all([
    getMillbrookListings(),
    getMillbrookBuildingProfile(),
  ])

  const building = {
    id: 'the-millbrook',
    building_name: 'The Millbrook',
    property_name: 'Now leasing',
    street_number: profile?.street_number || '50',
    street_name: profile?.street_name || 'Otterbein Road',
    city: profile?.city || 'Kitchener',
    province: profile?.province || 'Ontario',
    postal_code: profile?.postal_code || '',
  } as unknown as PropertyBuilding

  const images: string[] = []
  for (const source of profile?.images ?? []) {
    const url = resolvePropertyImage(source)
    if (url && !images.includes(url)) images.push(url)
  }
  // Nothing of the building's own: the suites' own photographs stand in, so the
  // page is never a form on a white sheet.
  if (images.length === 0) {
    for (const listing of listings) {
      const url = resolvePropertyImage(listing.cover_photo_url ?? listing.cover_thumb ?? null)
      if (url && !images.includes(url)) images.push(url)
      if (images.length >= 8) break
    }
  }

  return (
    <main className="bg-white pb-20">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            Now leasing
          </p>
          <h1 className="font-display mt-1 text-4xl text-[#0B1D3A] md:text-5xl">The Millbrook</h1>
          <p className="mt-2 text-sm text-slate-500">{ADDRESS}</p>
        </header>

        {images.length > 0 && (
          <section className="mt-6">
            <PropertyMediaTabs
              images={images}
              propertyName="The Millbrook"
              address={ADDRESS}
              lat={profile?.latitude ?? null}
              lng={profile?.longitude ?? null}
            />
          </section>
        )}

        {/* The reason the page exists, so it comes before everything else. */}
        <section className="mt-8" id="book">
          <MillbrookTour listings={listings} />
        </section>

        <section className="mt-12">
          <BuildingDetailClient
            building={building}
            units={listings}
            details={profile?.details}
            amenities={profile?.amenities}
            showHeader={false}
          />
        </section>
      </div>
    </main>
  )
}
