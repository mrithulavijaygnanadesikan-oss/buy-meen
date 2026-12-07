import { asset } from '../../lib/asset'
import { useLayoutEffect, useRef } from 'react'
import { KolamRule } from '../../components/Ornament'
import { useUI } from '../../store/ui'
import { gsap, prefersReducedMotion } from '../../lib/motion'

type Placard = {
  id: string
  title: { ta: string; en: string }
  note: { ta: string; en: string }
  photo: { src: string; w: number; h: number; alt: string }
}

/** One photo per placard, in the order of a working day. Photos live in public/story/. */
const placards: Placard[] = [
  {
    id: 'net',
    title: { ta: 'வலை பின்னல்', en: 'Making the net' },
    note: { ta: 'சூரியன் எழும் முன்பே ஆண்கள் வலையைப் பின்னிச் சரிசெய்கிறார்கள்.', en: 'Men mend the nets by hand before sunrise.' },
    photo: { src: asset('/story/net-mending.webp'), w: 1600, h: 2000, alt: 'A fisherman sits among floats and heaps of net, mending it by hand' },
  },
  {
    id: 'sea',
    title: { ta: 'கடலுக்குப் பயணம்', en: 'Going to sea' },
    note: { ta: 'கடலில் குழுவினர் வலை வீசி இழுக்கிறார்கள்.', en: 'Out at sea, the crew casts and hauls the net.' },
    photo: { src: asset('/story/at-sea.webp'), w: 1800, h: 1800, alt: 'Three fishermen haul a net over the side of a boat while gulls circle overhead' },
  },
  {
    id: 'shore',
    title: { ta: 'படகு கரை சேர்தல்', en: 'Docking the boats' },
    note: { ta: 'விடியும்போது கடற்கரையே சேர்ந்து வலையை இழுக்கிறது.', en: 'At first light the whole beach pulls the net ashore.' },
    photo: { src: asset('/story/hauling-ashore.webp'), w: 2000, h: 1372, alt: 'A line of men pulls a long net across the sand while boats are docked along the shore' },
  },
  {
    id: 'carry',
    title: { ta: 'மீன் சுமந்து வருதல்', en: 'Carrying the catch' },
    note: { ta: 'மீன் தலைமேல் ஏறி மணலைக் கடந்து சந்தைக்குச் செல்கிறது.', en: 'The catch rides on heads up the sand to the market.' },
    photo: { src: asset('/story/carrying-man.webp'), w: 1600, h: 2248, alt: 'A fisherman carries a blue basket piled with tuna on his head along the shore' },
  },
  {
    id: 'market',
    title: { ta: 'சந்தையில் பெண்கள்', en: 'Women sell, homes run' },
    note: { ta: 'பெண்கள் மீனை விற்கிறார்கள்; அவர்கள் வருமானம் வீடுகளை நடத்துகிறது.', en: 'Women sort, weigh and sell it; their income keeps homes running.' },
    photo: { src: asset('/story/market-women.webp'), w: 2000, h: 1333, alt: 'Women in colourful saris crowd around baskets of fresh fish at the market' },
  },
]

const intro = {
  ta: 'மெரினா மீன் சந்தை ஒரே சூழல்: ஆண்கள் கடலில் இருந்து மீன் கொண்டு வருகிறார்கள்; பெண்கள் அதை விற்று, வீடுகளை நடத்தும் வருமானத்தை ஈட்டுகிறார்கள்.',
  en: 'Marina’s fish market is one ecosystem: the men bring the catch in from the sea, and the women sell it and earn the living that keeps their homes running.',
}

/**
 * Compact gallery below the market: five placards, one photo each, in the order of a day.
 * A single row you can scroll sideways (trackpad, drag on touch, arrow buttons or keyboard).
 */
export function Ecosystem() {
  const lang = useUI((s) => s.lang)
  const other = lang === 'ta' ? 'en' : 'ta'
  const root = useRef<HTMLElement>(null)
  const row = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !root.current) return
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current as HTMLElement)
      gsap.fromTo(
        q('.eco-photo'),
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 1.1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 80%', once: true } },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  const scrollRow = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * 320, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })

  return (
    <section ref={root} id="ecosystem" className="bg-[#0e1230] py-12 text-paper sm:py-16" aria-labelledby="eco-heading">
      <KolamRule className="mb-10 block h-4 w-full" />

      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-xl">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.4em] text-turmeric">05 · {lang === 'ta' ? 'சூழல்' : 'Ecosystem'}</p>
            <h2 id="eco-heading" className="font-display text-2xl font-bold sm:text-3xl" lang={lang}>{lang === 'ta' ? 'ஒரே சூழல்' : 'One ecosystem'}</h2>
            <p className="mt-2 text-sm leading-relaxed sm:text-base" lang={lang}>{intro[lang]}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#c9cef0]" lang={other}>{intro[other]}</p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Scroll the gallery">
            <button type="button" onClick={() => scrollRow(-1)} aria-label="Scroll gallery left" className="grid h-9 w-9 place-items-center border-2 border-[#262d63] text-lg hover:border-turmeric hover:text-turmeric">←</button>
            <button type="button" onClick={() => scrollRow(1)} aria-label="Scroll gallery right" className="grid h-9 w-9 place-items-center border-2 border-[#262d63] text-lg hover:border-turmeric hover:text-turmeric">→</button>
          </div>
        </div>
      </div>

      <div
        ref={row}
        tabIndex={0}
        role="region"
        aria-label="Gallery: a day in the life of the fishing community"
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 sm:px-8 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))] [scrollbar-color:#e8a317_#151b45] [scrollbar-width:thin]"
      >
        {placards.map((p, i) => (
          <figure key={p.id} className="w-fit shrink-0 snap-start">
            <div className="eco-photo h-[230px] overflow-hidden bg-[#151b45] shadow-[0_0_0_2px_#262d63] sm:h-[280px]">
              <img className="block h-full w-auto max-w-none" src={p.photo.src} width={p.photo.w} height={p.photo.h} alt={p.photo.alt} loading="eager" decoding="sync" draggable={false} />
            </div>
            {/* museum-style label: the width of the photo, small text */}
            <figcaption className="mt-2 w-0 min-w-full border-t-2 border-turmeric bg-[#151b45] px-3 py-2.5">
              <p className="flex items-baseline gap-2">
                <span className="font-display text-sm font-bold text-turmeric">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-base font-bold leading-tight" lang={lang}>{p.title[lang]}</span>
              </p>
              <p className="mt-1 text-xs leading-snug text-[#c9cef0]" lang={lang}>{p.note[lang]}</p>
            </figcaption>
          </figure>
        ))}
        <div className="w-4 shrink-0" aria-hidden="true" />
      </div>
    </section>
  )
}
