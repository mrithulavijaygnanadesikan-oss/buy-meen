import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import type { WaterPhotoHandle } from '../components/WaterPhoto'
import type { Seller } from '../data'
import { SeaScene } from './sea/SeaScene'
import { ShoreScene } from './shore/ShoreScene'
import { CarryScene } from './carry/CarryScene'
import { MarketScene } from './market/MarketScene'
import { createStoryTimeline } from './story.timeline'

/** The four scenes stacked in one pinned stage. With reduced motion they simply stack as normal sections. */
export function Story({ onOpenSeller }: { onOpenSeller: (s: Seller) => void }) {
  const root = useRef<HTMLElement>(null)
  const water = useRef<WaterPhotoHandle>(null)
  const reduced = prefersReducedMotion()

  useLayoutEffect(() => {
    if (reduced || !root.current) return
    const ctx = gsap.context(() => {
      createStoryTimeline(root.current as HTMLElement, { water })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} id="story" className={reduced ? 'story-static' : 'story'}>
      <SeaScene water={water} />
      <ShoreScene />
      <CarryScene />
      <MarketScene onOpenSeller={onOpenSeller} />
    </section>
  )
}
