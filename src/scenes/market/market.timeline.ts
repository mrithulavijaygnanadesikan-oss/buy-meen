import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion'
import { scrollToY, stopScroll } from '../../lib/smoothScroll'
import { MARKET_START, T } from '../timing'

let zoomEl: HTMLElement | null = null
let panEl: HTMLElement | null = null
let story: ScrollTrigger | null = null

/** Scene 4 – the market. After the curtain arrives, the camera travels down the lane photo. */
export function createMarketTimeline(root: HTMLElement) {
  zoomEl = root.querySelector('.market-zoom')
  panEl = root.querySelector('.market-pan')
  const pan = panEl as HTMLElement
  const range = () => Math.max(0, pan.offsetHeight - window.innerHeight)
  return gsap
    .timeline({ defaults: { ease: 'none' } })
    .fromTo(pan, { y: () => -range() * MARKET_START }, { y: () => -range(), duration: T.marketPanLen + 0.4 }, T.marketInLen)
    .fromTo(root.querySelector('.market-hint'), { y: (_i: number, el: Element) => -1.5 * (el as HTMLElement).offsetHeight }, { y: 0, duration: 0.3, ease: 'power3.out' }, T.marketInLen)
}

export function registerStoryTrigger(st: ScrollTrigger | null) {
  story = st
}

/** Camera dives into the chosen vendor; the pop-up curtain starts rising before the dive finishes. */
export function zoomIntoHotspot(el: HTMLElement, open: () => void) {
  stopScroll()
  const zoom = zoomEl
  if (!zoom || prefersReducedMotion()) {
    open()
    return
  }
  const zr = zoom.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  gsap.set(zoom, { transformOrigin: `${r.left + r.width / 2 - zr.left}px ${r.top + r.height / 2 - zr.top}px` })
  let opened = false
  gsap.to(zoom, {
    scale: 2.4,
    duration: 1.1,
    ease: 'expo.inOut',
    onUpdate() {
      if (!opened && this.progress() > 0.5) {
        opened = true
        open()
      }
    },
  })
}

export function zoomOut() {
  if (zoomEl) gsap.to(zoomEl, { scale: 1, duration: 0.9, ease: 'expo.inOut' })
}

/** Keyboard: when a vendor button gets focus, scroll the page so that vendor is on screen. */
export function focusHotspot(el: HTMLElement) {
  if (!story || !panEl) return
  const pan = panEl
  const range = Math.max(1, pan.offsetHeight - window.innerHeight)
  const y = (el.offsetTop || 0) - window.innerHeight * 0.55
  const frac = gsap.utils.clamp(0, 1, (y / range - MARKET_START) / (1 - MARKET_START))
  const t = T.marketIn + T.marketInLen + frac * T.marketPanLen
  scrollToY(story.start + (t / T.total) * (story.end - story.start))
}
