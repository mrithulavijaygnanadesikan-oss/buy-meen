import { asset } from '../../lib/asset'
import { Reveal } from '../../components/Reveal'
import { useUI } from '../../store/ui'

const copy = {
  title: { ta: 'கரை', en: 'The Shore' },
  body: {
    ta: 'அதிகாலை நான்கு மணிக்கு கட்டுமரங்கள் கரை திரும்புகின்றன.',
    en: 'At four in the morning, the boats come home with the night’s catch.',
  },
}

export function ShoreScene() {
  const lang = useUI((s) => s.lang)
  const other = lang === 'ta' ? 'en' : 'ta'
  return (
    <section className="scene scene-shore z-20 border-t-[3px] border-turmeric bg-[#10163a]" aria-label="Boats docked on the shore">
      {/* the photo is wider than the screen on desktop and the camera travels down through the boats */}
      <div className="absolute inset-0 flex justify-center">
        <div className="shore-pan relative shrink-0" style={{ width: 'max(100vw, calc(100svh * 0.797))' }}>
          <img
            className="shore-img block w-full"
            src={asset('/photos/shore-boats.webp')}
            width={736}
            height={923}
            alt="Fishermen mending nets among hundreds of brightly painted boats docked together"
            decoding="sync"
          />
        </div>
      </div>
      <div className="shore-panel absolute bottom-[7vh] left-[5vw] z-10 max-w-[min(30rem,88vw)] border-l-4 border-turmeric bg-[#10163a] p-6 text-paper sm:p-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.4em] text-turmeric">02</p>
        <Reveal as="h2" lang={lang} text={copy.title[lang]} className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[1.15]" />
        <Reveal as="p" lang={lang} text={copy.body[lang]} className="mt-3 text-[clamp(1rem,1.8vw,1.3rem)] leading-snug" />
        <p lang={other} className="mt-3 text-sm text-[#a9b1d8]">{copy.body[other]}</p>
      </div>
    </section>
  )
}
