'use client'

/*
 * The two halves of The Millbrook's landing page that have to agree with each
 * other: the booking form, and the suites underneath it.
 *
 * They are one component because pressing a suite has to reach the form, and a
 * page rendered on the server cannot hand a function to a component rendered in
 * the browser. Everything else about the page — its heading, its photographs —
 * stays on the server where it belongs.
 *
 * **A suite does not open its own page here.** Everywhere else on the site it
 * does, and that is right: those pages are the website. This one is reached
 * from a printed code and exists to take a booking, so a suite instead chooses
 * its kind in the form above and brings the visitor back up to it. Nobody is
 * sent away from the page the code opened.
 */

import React, { useCallback, useRef, useState } from 'react'

import type { Property, PropertyBuilding } from '@/types/property'
import { BuildingDetailClient } from './building-detail-client'
import { MillbrookTour, suiteLabelOf } from './millbrook-tour'

export function MillbrookLanding({
  listings,
  building,
  details,
  amenities,
}: {
  listings: Property[]
  building: PropertyBuilding
  details?: { label: string; value: string | number }[]
  amenities?: string[]
}) {
  const [chosenLabel, setChosenLabel] = useState<string | null>(null)
  const form = useRef<HTMLDivElement>(null)

  const chooseFromList = useCallback((unit: Property) => {
    setChosenLabel(suiteLabelOf(unit))
    form.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <>
      <section ref={form} className="mt-8 scroll-mt-24" id="book">
        <MillbrookTour listings={listings} chosenLabel={chosenLabel} />
      </section>

      <section className="mt-12">
        <BuildingDetailClient
          building={building}
          units={listings}
          details={details}
          amenities={amenities}
          showHeader={false}
          onUnitSelect={chooseFromList}
        />
      </section>
    </>
  )
}
