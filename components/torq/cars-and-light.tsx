'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, MapPin, Sparkles } from 'lucide-react'

const NEW_YEAR_TARGET = new Date('2027-01-01T00:00:00+01:00').getTime()

function getCountdown(now: number) {
  const totalSeconds = Math.max(0, Math.floor((NEW_YEAR_TARGET - now) / 1000))
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    finished: totalSeconds === 0,
  }
}

export function CarsAndLight() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [countdown, setCountdown] = useState<ReturnType<typeof getCountdown> | null>(null)

  useEffect(() => {
    const updateCountdown = () => setCountdown(getCountdown(Date.now()))
    updateCountdown()
    const timer = window.setInterval(updateCountdown, 1000)
    return () => window.clearInterval(timer)
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/cars-and-light/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, consent }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to save your RSVP.')
      setMessage(data.foodStampIssued
        ? `You’re registered. Your TOR’Q Pit Stop Pass has been sent to ${email.trim()}. Show the code at the refreshment point to claim your food and drink.`
        : `You’re registered. All 300 TOR’Q Pit Stop Passes are taken, so your confirmation email won’t include one.`)
      setName('')
      setEmail('')
      setConsent(false)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save your RSVP.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      id="cars-and-light"
      aria-labelledby="cars-and-light-title"
      className="relative isolate overflow-hidden border-y border-white/10 bg-[#090909] text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center opacity-40"
        style={{ backgroundImage: "url('/images/hero-drift-red-mustang.webp')" }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/90 to-black/65" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:py-24 md:grid-cols-[1fr_0.85fr] md:items-center md:px-10 md:py-28">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.32em] text-red-300 sm:text-xs">
            <Sparkles className="size-4" /> TOR’Q presents
          </p>
          <h1 id="cars-and-light-title" className="text-5xl font-black uppercase leading-[0.88] tracking-[-0.055em] sm:text-6xl md:text-7xl">
            Cars <span className="text-red-500">&amp;</span> Light
          </h1>
          <p className="mt-7 text-xl font-black uppercase leading-tight tracking-[-0.02em] sm:text-2xl">
            The engines aren’t done. Neither are we.
            <span className="mt-2 block text-red-300">Double the Experience. Double the Excitement.</span>
          </p>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            The celebration doesn’t end at TOR’Q. On December 31, we’re shutting down FAVOS, Bodija for Cars &amp; Light—a night where the madness of motorsport meets the magic of the season.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            One more night of standout cars, music, and immersive lights, then a countdown to the new year and fireworks at midnight.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold uppercase tracking-[0.16em]">
            <span className="inline-flex items-center gap-2 text-white"><MapPin className="size-4 text-red-400" /> FAVOS, Bodija</span>
            <span className="text-white/65">December 31, 2026</span>
            <span className="text-white/65">18:00 GMT</span>
            <span className="text-red-300">Hosted by BSA</span>
          </div>

          <div className="mt-8 max-w-2xl border border-red-500/30 bg-black/55 p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-red-300">Countdown to 2027</p>
                <p className="mt-2 text-sm font-semibold text-white/75">Midnight countdown · fireworks finale</p>
              </div>
              {countdown?.finished ? (
                <p className="text-2xl font-black uppercase tracking-wide text-white">Happy New Year!</p>
              ) : (
                <div role="timer" aria-label="Countdown to midnight on New Year's Eve" aria-live="off" className="grid grid-cols-4 gap-2 text-center sm:gap-3">
                  {([
                    ['Days', countdown?.days],
                    ['Hours', countdown?.hours],
                    ['Minutes', countdown?.minutes],
                    ['Seconds', countdown?.seconds],
                  ] as const).map(([label, value]) => (
                    <div key={label} className="min-w-12 rounded border border-white/10 bg-white/[0.04] px-2 py-2 sm:min-w-14">
                      <p className="font-mono text-xl font-bold tabular-nums text-white sm:text-2xl">{value === undefined ? '··' : String(value).padStart(2, '0')}</p>
                      <p className="mt-1 text-[8px] font-bold uppercase tracking-wider text-white/45">{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border border-white/15 bg-black/75 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-300">One more night. One more spectacle.</p>
          <h3 className="mt-3 text-3xl font-black uppercase tracking-[-0.035em]">RSVP for Cars &amp; Light</h3>
          <p className="mt-3 text-sm leading-6 text-white/60">Add your details to RSVP for the night. We’ll share any event updates as they’re confirmed.</p>

          <form id="rsvp" onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="cars-light-name" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/70">Your name</label>
              <input
                id="cars-light-name"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Full name"
                className="h-12 w-full border border-white/15 bg-white/[0.06] px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-red-400"
              />
            </div>
            <div>
              <label htmlFor="cars-light-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/70">Email address</label>
              <input
                id="cars-light-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full border border-white/15 bg-white/[0.06] px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-red-400"
              />
            </div>
            <label className="flex items-start gap-3 text-xs leading-5 text-white/55">
              <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-red-500" />
              <span>TOR’Q may use these details to manage my RSVP, send my Pit Stop Pass, and share essential Cars &amp; Light event updates.</span>
            </label>
            <button disabled={busy} className="inline-flex h-12 w-full items-center justify-center gap-2 bg-red-600 px-6 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-red-500 disabled:opacity-60">
              {busy ? 'Saving your RSVP…' : 'Count me in'} <ArrowRight className="size-4" />
            </button>
            {message && <p role="status" className="flex items-start gap-2 text-sm text-white/75"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-red-400" />{message}</p>}
          </form>
        </div>
      </div>
    </section>
  )
}
