import { asset } from '../../lib/asset'
import { Reveal } from '../../components/Reveal'
import { useUI } from '../../store/ui'

const copy = {
  title: { ta: 'சுமை', en: 'The Carry' },
  body: {
    ta: 'சூரியன் உதிக்கும்போது, பெண்கள் மீனைத் தலையில் சுமந்து சந்தைக்குச் செல்கிறார்கள்.',
    en: 'By sunrise, the women lift the catch onto their heads and walk it up to the market.',
  },
}

export function CarryScene() {
  const lang = useUI((s) => s.lang)
  const other = lang === 'ta' ? 'en' : 'ta'
  return (
    <section className="scene scene-carry z-30 border-t-[3px] border-turmeric bg-[#10163a]" aria-label="Women carrying the catch">
      <img
        className="carry-img absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: '50% 30%' }}
        src={asset('/photos/beach-crab-carriers.webp')}
        width={1079}
        height={1037}
        alt="Three fisherwomen carrying steel basins piled with blue crabs on their heads, boats behind them on the sand"
        decoding="sync"
      />
      <div className="carry-panel absolute bottom-[7vh] right-[5vw] z-10 max-w-[min(28rem,88vw)] border-r-4 border-turmeric bg-[#10163a] p-6 text-right text-paper sm:p-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.4em] text-turmeric">03</p>
        <Reveal as="h2" lang={lang} text={copy.title[lang]} className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[1.15]" />
        <Reveal as="p" lang={lang} text={copy.body[lang]} className="mt-3 text-[clamp(1rem,1.6vw,1.2rem)] leading-snug" />
        <p lang={other} className="mt-3 text-sm text-[#a9b1d8]">{copy.body[other]}</p>
      </div>
    </section>
  )
}
