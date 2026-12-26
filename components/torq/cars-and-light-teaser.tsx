import Link from 'next/link'
import { ArrowUpRight, MapPin, Sparkles } from 'lucide-react'

export function CarsAndLightTeaser() {
  return (
    <section
      id="cars-and-light"
      aria-labelledby="cars-and-light-teaser-title"
      className="relative isolate overflow-hidden border-y border-white/10 bg-[#090909] text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url('/images/hero-drift-red-mustang.webp')" }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/85 to-black/50" />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-16 sm:py-20 md:flex-row md:items-end md:justify-between md:px-10 md:py-24">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.32em] text-red-300 sm:text-xs">
            <Sparkles className="size-4" /> TOR’Q presents
          </p>
          <h2 id="cars-and-light-teaser-title" className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.05em] sm:text-5xl md:text-6xl">
            Cars <span className="text-red-500">&amp;</span> Light
          </h2>
          <p className="mt-5 text-xl font-black uppercase tracking-[-0.02em] sm:text-2xl">One more night. One more spectacle.</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
            The engines aren’t done. Neither are we. December 31 from 18:00 GMT at FAVOS, Bodija: cars, music, a midnight countdown, and fireworks. Hosted by BSA.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold uppercase tracking-[0.16em] text-white/75">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-red-400" /> FAVOS, Bodija</span>
            <span>December 31, 2026</span>
            <span>18:00 GMT</span>
          </div>
        </div>
        <Link
          href="/cars-and-light#rsvp"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-red-600 px-6 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          Get details &amp; RSVP <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  )
}
