import type { RefObject } from 'react'
import { gsap } from '../lib/motion'
import type { WaterPhotoHandle } from '../components/WaterPhoto'
import { createSeaTimeline } from './sea/sea.timeline'
import { createShoreTimeline } from './shore/shore.timeline'
import { createCarryTimeline } from './carry/carry.timeline'
import { createMarketTimeline, registerStoryTrigger } from './market/market.timeline'
import { T } from './timing'

/**
 * One pinned stage, one scroll-scrubbed master timeline. Every scene owns its own timeline module;
 * this file only places them and draws the curtains: each scene slides up over the one before while
 * that one keeps moving at a slower speed (parallax), so there are no cuts, fades or wipes.
 */
export function createStoryTimeline(root: HTMLElement, refs: { water: RefObject<WaterPhotoHandle> }) {
  const el = (name: string) => root.querySelector(`.scene-${name}`) as HTMLElement
  const curtain = { ease: 'power1.inOut' }
  // pixel values (re-evaluated on every refresh), never percentages: see wordStart in lib/motion.ts
  const vh = () => window.innerHeight
  const lift = () => -0.14 * window.innerHeight

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: () => '+=' + Math.round(T.total * window.innerHeight * 0.85),
      scrub: 1,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })

  tl.add(createSeaTimeline(el('sea'), refs), 0)

  // shore slides up over the sea
  tl.fromTo(el('shore'), { y: vh }, { y: 0, duration: T.shoreInLen, ...curtain }, T.shoreIn)
    .to(el('sea'), { y: lift, duration: T.shoreInLen, ...curtain }, T.shoreIn)
    .add(createShoreTimeline(el('shore')), T.shoreIn + T.shoreInLen - 0.0)

  // carry slides up over the shore
  tl.fromTo(el('carry'), { y: vh }, { y: 0, duration: T.carryInLen, ...curtain }, T.carryIn)
    .to(el('shore'), { y: lift, duration: T.carryInLen, ...curtain }, T.carryIn)
    .add(createCarryTimeline(el('carry')), T.carryIn + T.carryInLen)

  // market slides up over the carry
  tl.fromTo(el('market'), { y: vh }, { y: 0, duration: T.marketInLen, ...curtain }, T.marketIn)
    .to(el('carry'), { y: lift, duration: T.marketInLen, ...curtain }, T.marketIn)
    .add(createMarketTimeline(el('market')), T.marketIn)

  tl.to({}, { duration: 0 }, T.total) // fixes the total length
  registerStoryTrigger(tl.scrollTrigger ?? null)
  return tl
}
