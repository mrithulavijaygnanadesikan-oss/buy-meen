import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sellers, type Fish } from '../data'
import { FILTERS, searchFish, type FishFilter } from '../lib/fishSearch'
import { useUI } from '../store/ui'
import { FishVisual } from './FishTile'

/** Full-screen fish search: type prawn, vanjaram, இறால், tuna… and narrow by sea / shellfish / freshwater. */
export function SearchOverlay({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (f: Fish, sellerId: string) => void }) {
  const lang = useUI((s) => s.lang)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<FishFilter>('all')
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchFish(q, filter), [q, filter])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => inputRef.current?.focus(), 350)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search fish"
          data-lenis-prevent
          className="fixed inset-0 z-[85] overflow-y-auto bg-[#0e1230] text-paper"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-turmeric">{lang === 'ta' ? 'மீன் தேடல்' : 'Find a fish'}</p>
              <button type="button" onClick={onClose} className="border-2 border-turmeric px-4 py-2 text-sm font-bold text-turmeric hover:bg-turmeric hover:text-[#10163a]">
                Esc ✕
              </button>
            </div>

            <label className="mt-6 block">
              <span className="sr-only">Search fish by name</span>
              <input
                ref={inputRef}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={lang === 'ta' ? 'இறால், வஞ்சிரம், prawn, tuna…' : 'Try prawn, vanjaram, tuna, இறால்…'}
                className="w-full border-0 border-b-4 border-turmeric bg-transparent py-3 font-display text-3xl font-bold text-paper placeholder:text-[#59609a] focus:outline-none sm:text-5xl"
                autoComplete="off"
                spellCheck={false}
              />
            </label>

            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by kind">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`border-2 px-4 py-1.5 text-sm font-semibold ${filter === f.id ? 'border-turmeric bg-turmeric text-[#10163a]' : 'border-[#262d63] hover:border-turmeric'}`}
                >
                  {f[lang]}
                </button>
              ))}
            </div>

            <p className="mt-6 text-sm text-[#c9cef0]" aria-live="polite">
              {results.length} {lang === 'ta' ? 'மீன்கள்' : results.length === 1 ? 'fish' : 'fish'}
            </p>

            <ul className="mt-2">
              {results.map((f) => {
                const vendors = sellers.filter((s) => f.sellerIds.includes(s.id))
                return (
                  <li key={f.id} className="border-b border-[#262d63]">
                    <button
                      type="button"
                      onClick={() => onPick(f, vendors[0]?.id ?? '')}
                      className="group flex w-full items-center gap-4 py-4 text-left hover:bg-[#151b45] sm:px-3"
                    >
                      <span className="block w-24 shrink-0 shadow-[0_0_0_2px_#262d63] sm:w-28" aria-hidden="true"><FishVisual fish={f} size="thumb" /></span>
                      <span className="min-w-0 flex-1">
                        <span lang="ta" className="block font-display text-2xl font-bold leading-tight sm:text-3xl">{f.tamilScript}</span>
                        <span className="block text-sm text-[#c9cef0]">{f.englishName} · <i>{f.scientificName}</i></span>
                        <span className="mt-1 block text-xs text-turmeric">
                          {vendors.map((s) => s.englishName).join(' · ')}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="font-display text-2xl font-bold text-turmeric">₹{f.pricePerKg}</span>
                        <span className="block text-xs uppercase tracking-[0.2em] text-[#c9cef0]">{lang === 'ta' ? 'கிலோ' : 'per kg'}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            {results.length === 0 && (
              <p className="mt-10 font-display text-2xl text-[#c9cef0]" lang={lang}>
                {lang === 'ta' ? `"${q}" என்ற மீன் இல்லை.` : `No fish found for "${q}".`}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
