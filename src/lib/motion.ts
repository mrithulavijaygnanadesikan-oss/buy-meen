import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Start offset for text-reveal words: pushed down by their own height (plus a margin) so the mask hides them.
 * Pixel values are used on purpose: GSAP's percent transforms get corrupted when a scrubbed timeline is
 * invalidated on ScrollTrigger refresh, which left whole scenes stuck off-screen.
 */
export const wordStart = (_i: number, el: Element) => (el as HTMLElement).offsetHeight * 1.15

export type SceneOpts<R = unknown> = { reduced: boolean; refs: R }

/** Every scene timeline module exports a factory with this shape. */
export type SceneFactory<R = unknown> = (root: HTMLElement, opts: SceneOpts<R>) => void
