'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export function NextEditionSignup() {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to save your email.')
      setMessage('You’re on the list. We’ll be in touch when the next edition is announced.')
      setEmail('')
      setConsent(false)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save your email.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="updates" className="border-y border-white/10 bg-neutral-950 px-6 py-20 text-white sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_0.9fr] md:items-center md:px-4">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.32em] text-red-400">Stay in the loop</p>
          <h2 className="text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">The next TOR’Q starts here.</h2>
          <p className="mt-5 max-w-xl text-sm leading-6 text-white/60 sm:text-base">Get an email when the next edition is announced. We’ll only use your address for TOR’Q updates. To opt out, email partnerships@torq.ng.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label htmlFor="updates-email" className="sr-only">Email address</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="updates-email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="h-12 min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.06] px-5 text-sm text-white outline-none placeholder:text-white/40 focus:border-red-400" />
            <button disabled={busy} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-red-600 px-6 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500 disabled:opacity-60">
              {busy ? 'Saving…' : 'Keep me posted'} <ArrowRight className="size-4" />
            </button>
          </div>
          <label className="flex items-start gap-3 text-xs leading-5 text-white/55">
            <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-red-500" />
            <span>I agree to receive TOR’Q event updates by email. My address will only be used for these updates.</span>
          </label>
          {message && <p role="status" className="flex items-start gap-2 text-sm text-white/75"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-red-400" />{message}</p>}
        </form>
      </div>
    </section>
  )
}
