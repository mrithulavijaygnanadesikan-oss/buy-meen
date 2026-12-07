import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sellers, type Fish } from '../data'
import { useUI } from '../store/ui'
import { useCart } from '../store/cart'
import { flyToCart } from '../lib/flyToCart'
import { FishVisual } from './FishTile'

const EASE = [0.16, 1, 0.3, 1] as const
const STEP = 0.5
const MAX_KG = 10

function iconFor(name: string): ReactNode {
  const n = name.toLowerCase()
  const p = { viewBox: '0 0 24 24', className: 'h-4 w-4', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  if (n.includes('omega')) return <svg {...p}><path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z" /></svg>
  if (n.includes('vitamin d') || n.includes('vitamin a')) return <svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
  if (n.includes('calcium')) return <svg {...p}><path d="M8 3c-2 0-3 2-2 4l2 4-1 8a2 2 0 004 0l1-6 1 6a2 2 0 004 0l-1-8 2-4c1-2 0-4-2-4z" /></svg>
  if (n.includes('iodine') || n.includes('zinc') || n.includes('selenium') || n.includes('iron') || n.includes('copper') || n.includes('phosph') || n.includes('potassium')) return <svg {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /></svg>
  return <svg {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>
}

/**
 * Fish detail card: names, live price, 0.5 kg quantity steps, health at a glance,
 * cooking tip and Add to basket, which flies the fish into the basket.
 */
export function FishDetail({ view, onClose, onOpenCart, suspended }: { view: { fish: Fish; sellerId: string } | null; onClose: () => void; onOpenCart: () => void; suspended: boolean }) {
  const lang = useUI((s) => s.lang)
  const lines = useCart((s) => s.lines)
  const add = useCart((s) => s.add)
  const [kg, setKg] = useState(1)
  const [sellerId, setSellerId] = useState('')
  const [justAdded, setJustAdded] = useState(false)
  const addRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!view) return
    setKg(1)
    setSellerId(view.sellerId)
    setJustAdded(false)
    const t = setTimeout(() => closeRef.current?.focus(), 400)
    return () => clearTimeout(t)
  }, [view])

  useEffect(() => {
    if (!view || suspended) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, suspended, onClose])

  const basketTotal = lines.reduce((sum, l) => sum + l.kg, 0)
  const f = view?.fish
  const vendors = f ? sellers.filter((s) => f.sellerIds.includes(s.id)) : []

  const addToBasket = () => {
    if (!f) return
    add({ fishId: f.id, sellerId: sellerId || vendors[0]?.id || '', kg })
    if (addRef.current) flyToCart(addRef.current.getBoundingClientRect(), f.tamilScript)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1800)
  }

  return (
    <AnimatePresence>
      {f && (
        <motion.div
          key={f.id}
          role="dialog"
          aria-modal="true"
          aria-label={`${f.englishName} details`}
          data-lenis-prevent
          className="fixed inset-0 z-[90] overflow-y-auto bg-[#0e1230] text-paper"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* top bar: close + basket */}
          <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0e1230] px-4 py-3 sm:px-8">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 border-2 border-turmeric px-4 py-2 text-sm font-bold text-turmeric hover:bg-turmeric hover:text-[#10163a]"
            >
              <span aria-hidden="true">←</span>
              <span lang={lang}>{lang === 'ta' ? 'திரும்பு' : 'Back'}</span>
            </button>
            <button type="button" onClick={onOpenCart} data-cart-target className="flex items-center gap-2 bg-turmeric px-4 py-2 text-sm font-bold text-[#10163a] hover:bg-[#f2b630]" aria-label="Open basket">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10h18l-2 10H5L3 10z" />
                <path d="M8 10l4-6 4 6M7 14h10M8 17h8" />
              </svg>
              {lang === 'ta' ? 'கூடை' : 'Basket'} · {basketTotal} kg
            </button>
          </div>

          <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-4 sm:px-8 lg:grid-cols-[minmax(320px,5fr)_6fr] lg:gap-14">
            {/* picture + freshness */}
            <motion.div
              className="lg:sticky lg:top-24 lg:self-start"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            >
              <div className="shadow-[0_0_0_3px_#e8a317]">
                <FishVisual fish={f} size="big" />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="bg-turmeric px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] text-[#10163a]">
                  <span lang={lang}>{lang === 'ta' ? 'இன்றைய பிடிப்பு' : "Today's catch"}</span>
                </span>
                <span className="text-sm text-[#c9cef0]" lang={lang}>
                  {lang === 'ta' ? 'இன்று காலை கரை சேர்ந்தது' : 'Landed this morning'}
                </span>
              </div>
              <div className="mt-6 border-l-4 border-turmeric bg-[#151b45] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-turmeric">{lang === 'ta' ? 'சமைக்கும் முறை' : 'Best way to cook'}</p>
                <p className="mt-1 text-lg leading-snug" lang={lang}>{f.cookingTip[lang]}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            >
              <h2 lang="ta" className="font-display text-[clamp(3rem,8vw,5.5rem)] font-bold leading-[1.1]">{f.tamilScript}</h2>
              <p className="mt-1 text-xl font-semibold">{f.englishName}</p>
              <p className="text-sm italic text-[#c9cef0]">{f.scientificName}</p>

              {/* price, quantity, total */}
              <div className="mt-8 grid items-end gap-6 border-y-2 border-turmeric py-6 sm:grid-cols-[auto_1fr_auto]">
                <p>
                  <span className="font-display text-5xl font-bold text-turmeric">₹{f.pricePerKg}</span>
                  <span className="ml-2 text-sm uppercase tracking-[0.2em] text-[#c9cef0]">{lang === 'ta' ? 'கிலோவுக்கு' : 'per kg'}</span>
                </p>
                <div className="flex items-center gap-3" role="group" aria-label="Quantity in kilograms">
                  <button
                    type="button"
                    onClick={() => setKg((k) => Math.max(STEP, k - STEP))}
                    disabled={kg <= STEP}
                    aria-label="Decrease by half a kilo"
                    className="grid h-11 w-11 place-items-center border-2 border-paper text-2xl font-bold hover:bg-paper hover:text-[#10163a] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-paper"
                  >
                    −
                  </button>
                  <output className="min-w-[5.5rem] text-center font-display text-3xl font-bold" aria-live="polite">{kg.toFixed(1)} kg</output>
                  <button
                    type="button"
                    onClick={() => setKg((k) => Math.min(MAX_KG, k + STEP))}
                    disabled={kg >= MAX_KG}
                    aria-label="Increase by half a kilo"
                    className="grid h-11 w-11 place-items-center border-2 border-paper text-2xl font-bold hover:bg-paper hover:text-[#10163a] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-paper"
                  >
                    +
                  </button>
                </div>
                <p className="text-right">
                  <span className="block text-xs uppercase tracking-[0.2em] text-[#c9cef0]">{lang === 'ta' ? 'மொத்தம்' : 'Total'}</span>
                  <span className="font-display text-4xl font-bold">₹{Math.round(f.pricePerKg * kg)}</span>
                </p>
              </div>

              {vendors.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-turmeric">{lang === 'ta' ? 'யாரிடம் வாங்குவது' : 'Buy from'}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {vendors.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSellerId(s.id)}
                        aria-pressed={sellerId === s.id}
                        className={`border-2 px-4 py-1.5 text-sm font-semibold ${sellerId === s.id ? 'border-turmeric bg-turmeric text-[#10163a]' : 'border-[#262d63] text-paper hover:border-turmeric'}`}
                      >
                        <span lang="ta" className="font-display">{s.tamilName}</span> · {s.englishName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                ref={addRef}
                type="button"
                onClick={addToBasket}
                className="mt-8 w-full bg-turmeric px-6 py-4 text-lg font-bold text-[#10163a] transition-colors hover:bg-[#f2b630] sm:w-auto sm:min-w-[20rem]"
              >
                {justAdded
                  ? (lang === 'ta' ? '✓ கூடையில் சேர்க்கப்பட்டது' : '✓ Added to basket')
                  : (lang === 'ta' ? `கூடையில் சேர் · ₹${Math.round(f.pricePerKg * kg)}` : `Add to basket · ₹${Math.round(f.pricePerKg * kg)}`)}
              </button>

              {/* health at a glance */}
              <div className="mt-12">
                <h3 className="font-display text-2xl font-bold">
                  <span lang={lang}>{lang === 'ta' ? 'ஆரோக்கியம்' : 'Health'}</span>
                  <span className="ml-3 font-sans text-sm font-semibold uppercase tracking-[0.25em] text-[#c9cef0]">Health · per 100 g</span>
                </h3>

                <div className="mt-4 grid grid-cols-3 gap-px bg-[#262d63]">
                  {[
                    [f.health.calories, 'kcal', lang === 'ta' ? 'கலோரி' : 'Calories'],
                    [f.health.protein, 'g', lang === 'ta' ? 'புரதம்' : 'Protein'],
                    [f.health.omega3, 'g', 'Omega-3'],
                  ].map(([v, u, label]) => (
                    <div key={label as string} className="bg-[#0e1230] py-3 pr-3">
                      <p className="font-display text-3xl font-bold">{v}<span className="ml-1 text-base font-normal text-[#c9cef0]">{u}</span></p>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#c9cef0]">{label}</p>
                    </div>
                  ))}
                </div>

                {/* mini macro bar */}
                <div className="mt-5" aria-label={`Protein ${f.health.protein} grams, fat ${f.health.fat} grams`} role="img">
                  <div className="flex h-4 w-full bg-[#151b45]">
                    <div className="bg-turmeric" style={{ width: `${Math.min(100, (f.health.protein / 30) * 100)}%` }} />
                    <div className="bg-coral" style={{ width: `${Math.min(100, (f.health.fat / 30) * 100)}%`, background: '#e5735c' }} />
                  </div>
                  <p className="mt-2 flex gap-5 text-xs text-[#c9cef0]">
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 bg-turmeric align-middle" />{lang === 'ta' ? 'புரதம்' : 'Protein'} {f.health.protein} g</span>
                    <span><i className="mr-1.5 inline-block h-2.5 w-2.5 align-middle" style={{ background: '#e5735c' }} />{lang === 'ta' ? 'கொழுப்பு' : 'Fat'} {f.health.fat} g</span>
                  </p>
                </div>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {f.health.nutrients.map((n) => (
                    <li key={n} className="flex items-center gap-1.5 border border-[#262d63] bg-[#151b45] px-3 py-1.5 text-sm text-paper">
                      <span className="text-turmeric">{iconFor(n)}</span>
                      {n}
                    </li>
                  ))}
                </ul>

                <ul className="mt-5 space-y-2">
                  {f.health.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-base">
                      <svg viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 text-turmeric" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
                      {b}
                    </li>
                  ))}
                </ul>

                <p className="mt-5 border-l-4 bg-[#2a1220] p-4 text-sm leading-relaxed" style={{ borderColor: '#c8372d' }}>
                  <strong className="mr-1 text-xs uppercase tracking-[0.2em]" style={{ color: '#ff9a8a' }}>{lang === 'ta' ? 'கவனம்' : 'Be careful'}</strong>
                  {f.health.caution}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
