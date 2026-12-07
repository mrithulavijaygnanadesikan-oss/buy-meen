import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { fishById, type Fish, type Seller } from '../data'
import { useUI } from '../store/ui'
import { SellerPortrait } from './SellerPortrait'
import { FishTile } from './FishTile'

const EASE = [0.76, 0, 0.24, 1] as const

const list: Variants = { hidden: {}, show: { transition: { delayChildren: 0.8, staggerChildren: 0.07 } } }
const rise: Variants = {
  hidden: { y: 36, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
}
/** Her catch fans out from the middle with a spring, each fish tilted differently, then settles flat. */
const spread: Variants = {
  hidden: (i: number) => ({ y: 160, x: (2 - i) * 36, rotate: (i % 2 ? 1 : -1) * (9 + i * 2), scale: 0.7, opacity: 0 }),
  show: (i: number) => ({
    y: 0, x: 0, rotate: 0, scale: 1, opacity: 1,
    transition: { type: 'spring', stiffness: 130, damping: 14, delay: 1.1 + i * 0.1 },
  }),
}

/**
 * Vendor pop-up. A solid deep-indigo sheet rises over the zoomed market photo. Her whole photo (she and
 * her produce, uncropped) sits on the left at its own proportions, and her catch fans out on the right.
 */
export function SellerModal({
  seller,
  onClose,
  onPickFish,
  suspended,
}: {
  seller: Seller | null
  onClose: () => void
  onPickFish: (fish: Fish, sellerId: string) => void
  suspended: boolean
}) {
  const lang = useUI((s) => s.lang)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!seller || suspended) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [seller, suspended, onClose])

  useEffect(() => {
    if (!seller) return
    const t = setTimeout(() => closeRef.current?.focus(), 700)
    return () => clearTimeout(t)
  }, [seller])

  const fishes = seller ? seller.fishIds.map((id) => fishById[id]).filter(Boolean) : []

  return (
    <AnimatePresence>
      {seller && (
        <motion.div
          key={seller.id}
          role="dialog"
          aria-modal="true"
          aria-label={`${seller.englishName}, fish seller`}
          data-lenis-prevent
          className="fixed inset-0 z-[80] overflow-y-auto bg-[#0e1230] text-paper"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.85, ease: EASE }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Back to market"
            className="fixed right-4 top-4 z-10 flex items-center gap-2 bg-turmeric px-4 py-2 text-sm font-bold text-[#10163a] hover:bg-[#f2b630] sm:right-8 sm:top-6"
          >
            <span lang={lang}>{lang === 'ta' ? 'சந்தைக்குத் திரும்பு' : 'Back to market'}</span>
            <span aria-hidden="true">✕</span>
          </button>

          <div className="grid min-h-full lg:grid-cols-[auto_minmax(0,1fr)]">
            {/* her whole photo at its own size: portrait photos stand tall, landscape ones sit wide */}
            <div className="relative flex items-center justify-center bg-[#10163a] lg:sticky lg:top-0 lg:h-screen">
              <motion.div
                className="relative"
                initial={{ clipPath: 'inset(0 0 100% 0)' }}
                animate={{ clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
              >
                <SellerPortrait seller={seller} className="block h-auto w-full lg:max-h-screen lg:w-auto lg:max-w-[52vw]" />
                <span className="absolute inset-x-0 top-0 block h-2" style={{ background: seller.stallColor }} aria-hidden="true" />
              </motion.div>
            </div>

            <motion.div className="px-6 pb-24 pt-24 sm:px-12 lg:px-14 lg:pt-28" variants={list} initial="hidden" animate="show">
              <motion.p variants={rise} className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.4em] text-turmeric">
                <span className="block h-px w-10 bg-turmeric" aria-hidden="true" />
                Marina Fish Market
              </motion.p>
              <motion.h2 variants={rise} className="font-display text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[1.12]" lang={lang}>
                {lang === 'ta' ? seller.tamilName : seller.englishName}
              </motion.h2>
              <motion.p variants={rise} className="mt-1 text-lg font-semibold uppercase tracking-[0.3em] text-[#c9cef0]" lang={lang === 'ta' ? 'en' : 'ta'}>
                {lang === 'ta' ? seller.englishName : seller.tamilName}
              </motion.p>

              <motion.dl variants={rise} className="mt-8 grid max-w-xl grid-cols-2 gap-px bg-[#262d63]">
                <div className="bg-[#0e1230] py-4 pr-4">
                  <dt className="text-xs uppercase tracking-[0.25em] text-turmeric">{lang === 'ta' ? 'அனுபவம்' : 'In the market'}</dt>
                  <dd className="mt-1 font-display text-2xl font-bold">
                    {seller.years} <span className="text-base font-normal text-[#c9cef0]">{lang === 'ta' ? 'ஆண்டுகள்' : 'years'}</span>
                  </dd>
                </div>
                <div className="bg-[#0e1230] py-4 pl-6">
                  <dt className="text-xs uppercase tracking-[0.25em] text-turmeric">{lang === 'ta' ? 'சிறப்பு' : 'Speciality'}</dt>
                  <dd className="mt-1 text-lg font-semibold leading-snug" lang={lang}>{seller.speciality[lang]}</dd>
                </div>
              </motion.dl>

              <motion.blockquote variants={rise} className="mt-8 max-w-xl border-l-4 pl-5 font-display text-2xl leading-snug" style={{ borderColor: seller.stallColor }} lang={lang}>
                {seller.tagline[lang]}
                <footer className="mt-2 font-sans text-base font-normal not-italic text-[#c9cef0]" lang={lang === 'ta' ? 'en' : 'ta'}>{seller.tagline[lang === 'ta' ? 'en' : 'ta']}</footer>
              </motion.blockquote>

              <motion.div variants={rise} className="mt-12 flex items-end justify-between gap-4 border-b-2 border-turmeric pb-3">
                <h3 className="font-display text-2xl font-bold">
                  <span lang={lang}>{lang === 'ta' ? 'இன்றைய பிடிப்பு' : "Today's catch"}</span>
                </h3>
                <p className="hidden text-xs uppercase tracking-[0.2em] text-[#c9cef0] sm:block" lang={lang}>
                  {lang === 'ta' ? 'ஒரு மீனைத் தொடுங்கள்' : 'Tap a fish'}
                </p>
              </motion.div>

              <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
                {fishes.map((f, i) => (
                  <motion.li key={f.id} custom={i} variants={spread}>
                    <button
                      type="button"
                      onClick={() => onPickFish(f, seller.id)}
                      aria-label={`${f.englishName}, ₹${f.pricePerKg} per kg. Open details.`}
                      className="group block w-full cursor-pointer transition-transform duration-500 ease-out hover:-translate-y-2"
                    >
                      {/* idle float, offset per fish */}
                      <span className="float-tile block" style={{ animationDelay: `${i * 0.7}s` }}>
                        <FishTile fish={f} />
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
