'use client'

/*
 * Book a tour of The Millbrook, from the landing page a QR code opens.
 *
 * The page is reached from printed marketing, so it is read on a phone by
 * somebody standing in front of a sign: one card, one thing asked at a time,
 * nothing to scroll past before the first question. That is why this is not the
 * site's usual Schedule a Tour modal — that one opens from a listing somebody
 * has already chosen, and here nothing has been chosen yet.
 *
 * What is asked, in order: which kind of suite, which day, which time, and who
 * they are. A step appears once the step before it is answered.
 *
 * **A suite type, not a suite.** Forty one-bedrooms are one thing to a person
 * deciding whether to visit, and which flat they take is settled later. The
 * cheapest listing of the kind they pick is the one the booking is made
 * against — the same listing whose rent the page quotes as "from".
 *
 * The two endpoints are the portal's own, as the rest of this site uses them:
 * a time chosen from the building's free slots is booked (`/store`, with the
 * agent who is free then), and where the building offers none the hour is only
 * asked for (`/submit-lead`) and somebody rings back. Either way a lead reaches
 * the office within the minute.
 */

import React, { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, Clock, Loader2, MapPin, RotateCw } from 'lucide-react'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'

import type { Property } from '@/types/property'
import { useShowingSlots, type SlotData } from './use-showing-slots'

const PORTAL = 'https://portal.revun.com'

/** One kind of suite as the page offers it. */
interface SuiteType {
  label: string
  /** The lowest rent of this kind, which is what "from" means. */
  from: number
  /** The listing a booking of this kind is made against: the cheapest one. */
  slug: string
  count: number
  beds: number
  baths: number
}

const money = (value: number) =>
  value > 0 ? `$${Math.round(value).toLocaleString('en-CA')}` : ''

/**
 * What a listing is called when the portal has not said.
 *
 * Older portals send no `suite_type`; the bedroom count is then the most honest
 * thing the page can say, and never a den it cannot know about.
 */
export function suiteLabelOf(listing: Property): string {
  const named = (listing.suite_type || '').trim()
  if (named) return named
  const beds = Number(listing.number_of_bedrooms) || 0
  if (beds >= 1) return `${beds} Bedroom`
  return 'Suite'
}

function groupBySuiteType(listings: Property[]): SuiteType[] {
  const groups = new Map<string, Property[]>()
  for (const listing of listings) {
    const label = suiteLabelOf(listing)
    const found = groups.get(label)
    if (found) {
      found.push(listing)
    } else {
      groups.set(label, [listing])
    }
  }

  return Array.from(groups.entries())
    .map(([label, items]) => {
      const priced = items
        .filter((i) => (Number(i.website_price) || 0) > 0)
        .sort((a, b) => (Number(a.website_price) || 0) - (Number(b.website_price) || 0))
      const cheapest = priced[0] ?? items[0]
      return {
        label,
        from: Number(cheapest.website_price) || 0,
        slug: cheapest.slug,
        count: items.length,
        beds: Number(cheapest.number_of_bedrooms) || 0,
        baths: Number(cheapest.number_of_bathrooms) || 0,
      }
    })
    .sort((a, b) => (a.beds !== b.beds ? a.beds - b.beds : a.from - b.from))
}

/** The first of next month, which is what most people mean by "when I'd move in". */
function defaultMoveIn(): string {
  const today = new Date()
  const first = new Date(today.getFullYear(), today.getMonth() + (today.getDate() === 1 ? 0 : 1), 1)
  return `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}-01`
}

function today(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function MillbrookTour({
  listings,
  /**
   * A kind of suite chosen somewhere else on the page — from the list of suites
   * below it. The form picks it up so that reading about a suite and asking to
   * see it are the same journey, without the visitor leaving the page.
   */
  chosenLabel = null,
}: {
  listings: Property[]
  chosenLabel?: string | null
}) {
  const suiteTypes = useMemo(() => groupBySuiteType(listings), [listings])

  const [suite, setSuite] = useState<SuiteType | null>(null)
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState<SlotData | null>(null)
  const [askedTime, setAskedTime] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState<string | undefined>('')
  const [moveIn, setMoveIn] = useState(defaultMoveIn)

  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const { dynamicDates, isLoading, failed, getSlotsForDate, refreshSlots } = useShowingSlots(
    suite?.slug ?? '',
    Boolean(suite),
  )

  // A suite chosen from the list below: the same as having pressed it up here.
  useEffect(() => {
    if (!chosenLabel) return
    const match = suiteTypes.find((t) => t.label === chosenLabel)
    if (match && match.label !== suite?.label) {
      setSuite(match)
      setDate('')
      setSlot(null)
      setAskedTime('')
      setError('')
    }
    // Only when the choice made elsewhere changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosenLabel, suiteTypes])

  const slotsToday = date ? getSlotsForDate(date) : []
  /*
   * No times to offer. Either the building has none — nobody's hours are set
   * for it, or the fortnight is full — or we could not reach the portal to ask
   * (`failed`, after it has already been asked twice).
   *
   * The page does not go blank for either: it asks what time would suit and the
   * office rings back, the same fallback the site's tour modal has always had.
   * The two are told apart only in what is said to the visitor, because "there
   * is nothing free" and "we could not look just now" are not the same thing,
   * and the second is worth one more press of a button.
   */
  const noSlotsAtAll = Boolean(suite) && !isLoading && dynamicDates.length === 0

  const chooseSuite = (next: SuiteType) => {
    setSuite(next)
    setDate('')
    setSlot(null)
    setAskedTime('')
    setError('')
  }

  const chooseDate = (next: string) => {
    setDate(next)
    setSlot(null)
    setError('')
  }

  const hasTime = noSlotsAtAll ? Boolean(askedTime) : Boolean(slot)
  const ready =
    Boolean(suite) &&
    Boolean(date) &&
    hasTime &&
    firstName.trim() !== '' &&
    lastName.trim() !== '' &&
    email.trim() !== '' &&
    Boolean(phone) &&
    isValidPhoneNumber(phone || '') &&
    moveIn !== ''

  const send = async () => {
    if (!ready || !suite) return
    setSending(true)
    setError('')

    const booking = !noSlotsAtAll && slot
    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      phone,
      move_in_date: moveIn,
      showing_date: date,
      showing_time: booking ? slot.time : askedTime,
      unit_id: suite.slug,
      ...(booking ? { agent_id: slot.agent_id } : {}),
    }

    try {
      const res = await fetch(
        `${PORTAL}${booking ? '/api/v1/showing/store' : '/api/v1/showing/submit-lead'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        },
      )
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        // Somebody took the slot while this form was being filled in: the times
        // are fetched again so the next choice is a real one.
        if (res.status === 409) {
          refreshSlots()
          setSlot(null)
        }
        throw new Error(data.message || data.error || 'We could not book that time. Please try another.')
      }

      setSent(true)
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
          <Check className="size-7" />
        </span>
        <h2 className="font-display mt-5 text-2xl text-[#0B1D3A]">
          {noSlotsAtAll ? 'Your tour has been requested' : 'Your tour is booked'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {noSlotsAtAll
            ? 'Thank you. Someone from our team will call you shortly to confirm the time.'
            : 'Thank you. You will hear from us shortly with everything you need for your visit.'}
        </p>
        <p className="mt-4 text-sm font-semibold text-[#0B1D3A]">
          {suite?.label} · {date}
          {!noSlotsAtAll && slot ? ` · ${slot.time}` : ''}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .PhoneInput { display: flex; align-items: center; }
            .PhoneInputInput { flex: 1; border: none; background: transparent; outline: none; padding: 0.5rem; font-size: 16px; }
            .PhoneInputCountry { display: flex; align-items: center; margin-right: 0.5rem; }
            .PhoneInputCountryIcon { width: 1.5rem; height: 1rem; }
            .PhoneInputCountryIcon--border { border: 1px solid rgba(0,0,0,0.2); }
            .PhoneInputCountryIconImg { display: block; width: 100%; height: 100%; }
          `,
        }}
      />

      <h2 className="font-display text-2xl text-[#0B1D3A] sm:text-3xl">Book your tour</h2>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
        <MapPin className="size-4 text-slate-400" />
        The Millbrook · 50 Otterbein Road, Kitchener
      </p>

      {/* 1. Which kind of suite */}
      <fieldset className="mt-7">
        <legend className="text-sm font-semibold text-[#0B1D3A]">
          1. Which suite would you like to see?
        </legend>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {suiteTypes.map((type) => {
            const chosen = suite?.label === type.label
            return (
              <button
                key={type.label}
                type="button"
                onClick={() => chooseSuite(type)}
                aria-pressed={chosen}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                  chosen
                    ? 'border-[#0B1D3A] bg-[#0B1D3A] text-white'
                    : 'border-slate-200 bg-white text-[#0B1D3A] hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="text-sm font-semibold">{type.label}</span>
                {type.from > 0 && (
                  <span className={`text-sm ${chosen ? 'text-white/80' : 'text-slate-500'}`}>
                    from {money(type.from)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {suiteTypes.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">
            Our suites here are between tenants at the moment. Please check back shortly.
          </p>
        )}
      </fieldset>

      {/* 2. Which day */}
      {suite && (
        <fieldset className="mt-8">
          <legend className="flex items-center gap-2 text-sm font-semibold text-[#0B1D3A]">
            <CalendarDays className="size-4 text-slate-400" />
            2. Which day suits you?
          </legend>

          {isLoading ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-20 w-16 shrink-0 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : noSlotsAtAll ? (
            <div className="mt-3">
              {failed && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <p className="text-sm text-amber-900">
                    We could not load our available times just now.
                  </p>
                  <button
                    type="button"
                    onClick={refreshSlots}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    <RotateCw className="size-3.5" />
                    Try again
                  </button>
                </div>
              )}
              <input
                type="date"
                value={date}
                min={today()}
                onChange={(e) => chooseDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A]"
              />
              <p className="mt-2 text-xs text-slate-500">
                {failed
                  ? 'You can still pick a day and we will call you to settle the time.'
                  : 'Pick the day that suits you and we will confirm the time by phone.'}
              </p>
            </div>
          ) : (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {dynamicDates.map((d) => {
                const chosen = date === d.date
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => chooseDate(d.date)}
                    aria-pressed={chosen}
                    className={`flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-xl border transition-all ${
                      chosen
                        ? 'border-[#0B1D3A] bg-[#0B1D3A] text-white'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold tracking-wider ${chosen ? 'text-white/70' : 'text-slate-500'}`}
                    >
                      {d.dayName}
                    </span>
                    <span className="my-0.5 text-xl font-bold">{d.dayNum}</span>
                    <span
                      className={`text-[10px] font-medium ${chosen ? 'text-white/70' : 'text-slate-500'}`}
                    >
                      {d.month}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </fieldset>
      )}

      {/* 3. Which time */}
      {suite && date && (
        <fieldset className="mt-8">
          <legend className="flex items-center gap-2 text-sm font-semibold text-[#0B1D3A]">
            <Clock className="size-4 text-slate-400" />
            3. What time?
          </legend>

          {noSlotsAtAll ? (
            <input
              type="text"
              value={askedTime}
              onChange={(e) => setAskedTime(e.target.value)}
              placeholder="e.g. late morning, or 2:00 PM"
              className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A]"
            />
          ) : slotsToday.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Nothing free that day. Please choose another.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slotsToday.map((s) => {
                const chosen = slot?.time === s.time
                return (
                  <button
                    key={s.time}
                    type="button"
                    onClick={() => setSlot(s)}
                    aria-pressed={chosen}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                      chosen
                        ? 'border-[#0B1D3A] bg-[#0B1D3A] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {s.time}
                  </button>
                )
              })}
            </div>
          )}
        </fieldset>
      )}

      {/* 4. Who they are */}
      {suite && date && hasTime && (
        <fieldset className="mt-8">
          <legend className="text-sm font-semibold text-[#0B1D3A]">4. And you are?</legend>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First name"
              autoComplete="given-name"
              className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A]"
            />
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Last name"
              autoComplete="family-name"
              className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A]"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              autoComplete="email"
              className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A] sm:col-span-2"
            />
            <div className="rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-[#0B1D3A] sm:col-span-2">
              <PhoneInput
                international
                defaultCountry="CA"
                countryCallingCodeEditable={false}
                value={phone}
                onChange={setPhone}
                placeholder="Phone number"
              />
            </div>
            <label className="sm:col-span-2">
              <span className="text-xs font-medium text-slate-500">When would you move in?</span>
              <input
                type="date"
                value={moveIn}
                min={today()}
                onChange={(e) => setMoveIn(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none focus:border-[#0B1D3A]"
              />
            </label>
          </div>

          {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

          <button
            type="button"
            onClick={send}
            disabled={!ready || sending}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1D3A] px-6 py-3.5 text-base font-semibold text-white transition-all hover:bg-[#13294f] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {sending && <Loader2 className="size-4 animate-spin" />}
            {noSlotsAtAll ? 'Request this tour' : 'Book this tour'}
          </button>
          <p className="mt-3 text-center text-xs text-slate-400">
            We will only use your details to arrange your visit.
          </p>
        </fieldset>
      )}
    </div>
  )
}
