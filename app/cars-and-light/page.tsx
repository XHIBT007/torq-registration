import type { Metadata } from 'next'
import Link from 'next/link'

import { CarsAndLight } from '@/components/torq/cars-and-light'
import { TorqLogo } from '@/components/torq/logo'

export const metadata: Metadata = {
  title: 'Cars & Light',
  description: 'One more night, one more spectacle. Join TOR’Q at FAVOS, Bodija on December 31 from 18:00 GMT for Cars & Light, a countdown to the new year, and fireworks.',
  openGraph: {
    title: 'Cars & Light | TOR’Q',
    description: 'The engines aren’t done. Neither are we. December 31 from 18:00 GMT at FAVOS, Bodija. Countdown to the new year and fireworks at midnight.',
    url: '/cars-and-light',
  },
}

export default function CarsAndLightPage() {
  return (
    <div className="torq-site min-h-screen bg-background text-white">
      <header className="border-b border-white/10 bg-black px-6 py-4 sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link href="/" aria-label="TOR’Q home" className="shrink-0">
            <TorqLogo className="text-white" />
          </Link>
          <Link
            href="/cars-and-light#rsvp"
            className="inline-flex min-h-10 items-center justify-center bg-red-600 px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 sm:px-6 sm:text-xs"
          >
            RSVP now
          </Link>
        </div>
      </header>
      <main>
        <CarsAndLight />
      </main>
      <footer className="border-t border-white/10 bg-black px-6 py-6 text-center text-xs text-white/45 sm:px-10">
        <p>Cars &amp; Light · Hosted by BSA · Presented by TOR’Q</p>
        <Link href="/" className="mt-2 inline-block font-semibold uppercase tracking-wider text-red-300 hover:text-white">
          Back to TOR’Q
        </Link>
      </footer>
    </div>
  )
}
