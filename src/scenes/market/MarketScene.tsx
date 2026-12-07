import { asset } from '../../lib/asset'
import { sellers, type Seller } from '../../data'
import { useUI } from '../../store/ui'
import { focusHotspot, zoomIntoHotspot } from './market.timeline'

export function MarketScene({ onOpenSeller }: { onOpenSeller: (s: Seller) => void }) {
  const lang = useUI((s) => s.lang)

  return (
    <section className="scene scene-market z-40 border-t-[3px] border-turmeric bg-[#10163a]" aria-label="The fish market. Choose a vendor to meet her.">
      <div className="market-zoom absolute inset-0">
        <div className="absolute inset-0 flex justify-center">
          {/* full-width photo of the market lane; the camera travels down it and each vendor is a hotspot */}
          <div className="market-pan relative shrink-0" style={{ width: 'max(100vw, calc(100svh * 0.8))' }}>
            <img
              className="block w-full"
              src={asset('/photos/market-lane.webp')}
              width={719}
              height={899}
              alt="Looking down a crowded fish market lane: women in saris selling fish from orange and blue crates"
              decoding="sync"
            />
            {sellers.map((s) => (
              <button
                key={s.id}
                type="button"
                className="hotspot"
                style={{ left: `${s.hotspot.x}%`, top: `${s.hotspot.y}%` }}
                aria-label={`${s.englishName}, ${s.speciality.en}. Open her stall.`}
                onFocus={(e) => focusHotspot(e.currentTarget)}
                onClick={(e) => zoomIntoHotspot(e.currentTarget, () => onOpenSeller(s))}
              >
                <span className="hotspot-ring" aria-hidden="true" />
                <span className="hotspot-dot" aria-hidden="true" />
                <span className="hotspot-label" lang={lang}>{lang === 'ta' ? s.tamilName : s.englishName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="market-hint absolute left-[4vw] top-20 z-10 border-l-4 border-turmeric bg-[#10163a] px-4 py-3 text-paper">
        <p className="font-display text-xl font-bold" lang={lang}>{lang === 'ta' ? 'சந்தை' : 'The Market'}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#c9cef0]" lang={lang}>
          {lang === 'ta' ? 'ஒரு விற்பனையாளரைத் தொடுங்கள்' : 'Tap a vendor'}
        </p>
      </div>
    </section>
  )
}
