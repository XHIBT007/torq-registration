'use client'

import { About } from '@/components/torq/about'
import { CarsAndLightTeaser } from '@/components/torq/cars-and-light-teaser'
import { Contact } from '@/components/torq/contact'
import { Experiences } from '@/components/torq/experiences'
import { Faq } from '@/components/torq/faq'
import { Footer } from '@/components/torq/footer'
import { Gallery } from '@/components/torq/gallery'
import { Hero } from '@/components/torq/hero'
import { IbadanEdition } from '@/components/torq/ibadan-edition'
import { Navbar } from '@/components/torq/navbar'
import { NextEditionSignup } from '@/components/torq/next-edition-signup'
import { Partners } from '@/components/torq/partners'
import { Sponsors } from '@/components/torq/sponsors'
import { TorqInMotion } from '@/components/torq/torq-in-motion'

export function HomePage() {
  return (
    <div className="torq-site relative min-h-screen bg-background">
        <Navbar />

        <main>
          <Hero />
          <IbadanEdition />
          <CarsAndLightTeaser />

          {/* VISUAL IMPACT */}
          <Gallery />

          {/* TOR'Q VISUAL ARCHIVE */}
          <TorqInMotion />

          <About />
          <Experiences />
          <Partners />
          <Sponsors />
          <Faq />
          <NextEditionSignup />
          <Contact />
        </main>

        <Footer />
    </div>
  )
}
