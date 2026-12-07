import { gsap, wordStart } from '../../lib/motion'
import { T } from '../timing'

/** Scene 3 – the carry. A slow push-in on the women while the caption block rises from the bottom. */
export function createCarryTimeline(root: HTMLElement) {
  const q = gsap.utils.selector(root)
  const L = T.carryRunLen + T.marketInLen
  return gsap
    .timeline({ defaults: { ease: 'none' } })
    .fromTo(q('.carry-img'), { scale: 1.0 }, { scale: 1.2, transformOrigin: '50% 35%', duration: L }, 0)
    .fromTo(q('.carry-panel'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.25, ease: 'power3.out' }, 0.05)
    .fromTo(q('.carry-panel .rv-word'), { y: wordStart }, { y: 0, duration: 0.3, stagger: 0.02, ease: 'power3.out' }, 0.12)
}
