'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Search, TicketCheck } from 'lucide-react'
import { supabase } from '@/lib/supabase'

type FoodStampRsvp = {
  id: string
  name: string
  email: string
  food_stamp_code: string | null
  food_stamp_sent_at: string | null
  food_stamp_redeemed_at: string | null
  created_at: string
}

export default function RefreshmentsAdminPage() {
  const [rsvps, setRsvps] = useState<FoodStampRsvp[]>([])
  const [query, setQuery] = useState('')
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.access_token) {
      window.location.href = '/admin/login'
      throw new Error('Your admin session has expired.')
    }
    return session.access_token
  }

  async function loadRsvps(search = query.trim(), nextOffset = 0) {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const params = new URLSearchParams({ offset: String(nextOffset) })
      if (search) params.set('q', search)
      const response = await fetch(`/api/admin/cars-and-light/rsvps?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to load RSVPs.')
      const nextRsvps = Array.isArray(data?.rsvps)
        ? data.rsvps
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : null

      if (!nextRsvps) {
        console.error('Unexpected admin RSVP response shape.')
        throw new Error('Unable to load Pit Stop Passes. Refresh and try again.')
      }

      setRsvps(nextRsvps)
      setTotal(Number.isFinite(data?.total) ? data.total : nextRsvps.length)
      setOffset(Number.isFinite(data?.offset) ? data.offset : nextOffset)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load RSVPs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRsvps()
  }, [])

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    await loadRsvps(query.trim(), 0)
  }

  async function redeem(code: string) {
    setRedeeming(code)
    setError('')
    setMessage('')
    try {
      const token = await getToken()
      const response = await fetch('/api/admin/cars-and-light/rsvps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to redeem this Pit Stop Pass.')
      setRsvps((current) => current.map((rsvp) => rsvp.id === data.rsvp.id ? data.rsvp : rsvp))
      setMessage(`Pit Stop Pass redeemed for ${data.rsvp.name}.`)
    } catch (redeemError) {
      setError(redeemError instanceof Error ? redeemError.message : 'Unable to redeem this Pit Stop Pass.')
    } finally {
      setRedeeming('')
    }
  }

  const redeemedCount = rsvps.filter((rsvp) => rsvp.food_stamp_redeemed_at).length

  return (
    <main className="min-h-screen bg-black px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-400">TOR’Q · Cars &amp; Light</p>
            <h1 className="mt-2 text-3xl font-black uppercase sm:text-4xl">Pit Stop Passes</h1>
            <p className="mt-2 text-sm text-white/55">Look up a pass and mark the food and drink redemption.</p>
          </div>
          <Link href="/admin/check-in" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white/70 hover:bg-white/10">
            <ArrowLeft className="size-4" /> Event check-in
          </Link>
        </header>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-white/45">Showing</p>
            <p className="mt-2 text-2xl font-bold">{loading ? '—' : rsvps.length}</p>
            <p className="text-xs text-white/45">{total.toLocaleString()} total matching RSVPs</p>
          </div>
          <div className="rounded-xl border border-green-500/20 bg-green-500/[0.04] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-green-300/60">Redeemed in view</p>
            <p className="mt-2 text-2xl font-bold text-green-300">{loading ? '—' : redeemedCount}</p>
            <p className="text-xs text-white/45">refreshments already claimed</p>
          </div>
        </div>

        <form onSubmit={search} className="mb-5 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="food-stamp-search" className="sr-only">Search name, email or Pit Stop Pass code</label>
          <input
            id="food-stamp-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or pass code"
            className="h-12 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-sm outline-none placeholder:text-white/35 focus:border-red-400"
          />
          <button className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-xs font-bold uppercase tracking-wider hover:bg-red-500">
            <Search className="size-4" /> Search
          </button>
        </form>

        {message && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-green-300"><CheckCircle2 className="size-4" />{message}</p>}
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}

        <div className="overflow-hidden rounded-xl border border-white/10">
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 bg-white/[0.04] px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-white/45 sm:grid-cols-[1.2fr_1fr_0.85fr_auto]">
            <span>Guest</span><span className="hidden sm:block">Email</span><span>Pass code</span><span>Status</span>
          </div>
          {loading ? (
            <p className="p-6 text-sm text-white/50">Loading RSVP list…</p>
          ) : rsvps.length === 0 ? (
            <p className="p-6 text-sm text-white/50">No matching Pit Stop Passes.</p>
          ) : rsvps.map((rsvp) => (
            <article key={rsvp.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-white/10 px-4 py-4 last:border-b-0 sm:grid-cols-[1.2fr_1fr_0.85fr_auto]">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{rsvp.name}</p>
                <p className="truncate text-xs text-white/45 sm:hidden">{rsvp.email}</p>
              </div>
              <p className="hidden truncate text-xs text-white/60 sm:block">{rsvp.email}</p>
              {rsvp.food_stamp_code ? (
                <code className="font-mono text-sm font-bold tracking-wider text-red-200">{rsvp.food_stamp_code}</code>
              ) : (
                <span className="text-xs text-white/40">No pass · limit reached</span>
              )}
              <div>
                {!rsvp.food_stamp_code ? (
                  <span className="text-xs text-white/40">RSVP only</span>
                ) : rsvp.food_stamp_redeemed_at ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-300"><CheckCircle2 className="size-4" /> Redeemed</span>
                ) : (
                  <button
                    type="button"
                    disabled={redeeming === rsvp.food_stamp_code}
                    onClick={() => void redeem(rsvp.food_stamp_code!)}
                    className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-red-500 disabled:opacity-50"
                  >
                    <TicketCheck className="size-3.5" /> {redeeming === rsvp.food_stamp_code ? 'Working…' : 'Redeem'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        {total > 500 && (
          <div className="mt-4 flex items-center justify-between gap-4 text-sm">
            <p className="text-white/50">Showing {offset + 1}–{Math.min(offset + rsvps.length, total)} of {total.toLocaleString()}</p>
            <div className="flex gap-2">
              <button type="button" disabled={loading || offset === 0} onClick={() => void loadRsvps(query.trim(), Math.max(0, offset - 500))} className="rounded-md border border-white/15 px-3 py-2 text-xs font-semibold disabled:opacity-40">Previous</button>
              <button type="button" disabled={loading || offset + rsvps.length >= total} onClick={() => void loadRsvps(query.trim(), offset + 500)} className="rounded-md border border-white/15 px-3 py-2 text-xs font-semibold disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
        <p className="mt-4 text-xs leading-5 text-white/40">Only authorized TOR’Q admins can view this list. Each stamp can be redeemed once.</p>
      </div>
    </main>
  )
}
