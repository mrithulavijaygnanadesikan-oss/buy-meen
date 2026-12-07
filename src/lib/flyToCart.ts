import { gsap, prefersReducedMotion } from './motion'

/**
 * Flies a small solid tag with the fish's Tamil name from a button to the visible basket
 * (the last element marked data-cart-target), then gives the basket a springy pulse.
 */
export function flyToCart(from: DOMRect, label: string) {
  const targets = document.querySelectorAll<HTMLElement>('[data-cart-target]')
  const target = targets[targets.length - 1]
  if (!target) return
  const tr = target.getBoundingClientRect()
  if (prefersReducedMotion()) return

  const el = document.createElement('div')
  el.textContent = label
  el.lang = 'ta'
  el.style.cssText =
    'position:fixed;left:0;top:0;z-index:200;pointer-events:none;background:#e8a317;color:#10163a;padding:6px 14px;font-weight:700;font-size:18px;font-family:"Noto Serif Tamil",serif;white-space:nowrap;box-shadow:0 0 0 2px #10163a'
  document.body.appendChild(el)

  const sx = from.left + from.width / 2
  const sy = from.top + from.height / 2
  const ex = tr.left + tr.width / 2
  const ey = tr.top + tr.height / 2
  gsap.set(el, { x: sx, y: sy, xPercent: -50, yPercent: -50 })
  gsap
    .timeline({
      onComplete: () => {
        el.remove()
        gsap.fromTo(target, { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' })
      },
    })
    // x and y use different eases so the tag travels on an arc
    .to(el, { x: ex, duration: 0.95, ease: 'power2.inOut' }, 0)
    .to(el, { y: ey, duration: 0.95, ease: 'power3.in' }, 0)
    .to(el, { scale: 0.4, duration: 0.95, ease: 'power2.in' }, 0)
}
