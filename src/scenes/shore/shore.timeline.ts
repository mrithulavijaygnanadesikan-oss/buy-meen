import { gsap, wordStart } from '../../lib/motion'
import { T } from '../timing'

/** Scene 2 – the shore. The camera travels down through the docked boats while a caption block rises and leaves. */
export function createShoreTimeline(root: HTMLElement) {
  const q = gsap.utils.selector(root)
  const pan = q('.shore-pan')[0] as HTMLElement
  const dist = () => Math.max(0, pan.offsetHeight - window.innerHeight)
  const L = T.shorePanLen + T.carryInLen // keeps travelling slowly while the next scene covers it
  return gsap
    .timeline({ defaults: { ease: 'none' } })
    .fromTo(pan, { y: 0 }, { y: () => -dist(), duration: L }, 0)
    .fromTo(q('.shore-img'), { scale: 1 }, { scale: 1.07, transformOrigin: '50% 100%', duration: L }, 0)
    .fromTo(q('.shore-panel'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.25, ease: 'power3.out' }, 0.05)
    .fromTo(q('.shore-panel .rv-word'), { y: wordStart }, { y: 0, duration: 0.3, stagger: 0.02, ease: 'power3.out' }, 0.12)
    .to(q('.shore-panel'), { clipPath: 'inset(100% 0 0 0)', duration: 0.25, ease: 'power3.in' }, T.shorePanLen - 0.3)
}
