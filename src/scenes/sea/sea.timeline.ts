import type { RefObject } from 'react'
import { gsap } from '../../lib/motion'
import type { WaterPhotoHandle } from '../../components/WaterPhoto'
import { SEA_PHOTO } from './SeaScene'
import { T } from '../timing'

/**
 * Scene 1 – the sea. Nothing animates in: the photo is simply there. Scrolling tilts the camera
 * down from the sky to the boats and pushes in; the title drifts up with the sky.
 */
export function createSeaTimeline(root: HTMLElement, { water }: { water: RefObject<WaterPhotoHandle> }) {
  const q = gsap.utils.selector(root)
  const cam = { zoom: 1, focusY: SEA_PHOTO.focusY }
  const push = () => water.current?.set(cam)
  push()
  return gsap
    .timeline({ defaults: { ease: 'none' } })
    .to(cam, { zoom: 1.35, focusY: 0.66, duration: T.seaLen + T.shoreInLen, onUpdate: push }, 0)
    .to(q('.sea-title'), { y: (_i: number, el: Element) => -0.7 * (el as HTMLElement).offsetHeight, duration: T.seaLen + T.shoreInLen }, 0)
}
