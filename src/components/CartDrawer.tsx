import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fishById, masala, masalaById, sellers } from '../data'
import { useCart } from '../store/cart'
import { useUI } from '../store/ui'
import { DELIVERY_FEE, DELIVERY_SLOTS, FREE_DELIVERY_ABOVE, totals } from '../lib/pricing'
import { placeOrder, type CourierId } from '../lib/courier'
import { FishVisual } from './FishTile'
import { KolamRule } from './Ornament'

type Step = 'basket' | 'details' | 'done'
type Receipt = { id: string; total: number; slot: string; name: string; courier: CourierId }

const EASE = [0.76, 0, 0.24, 1] as const
const field =
  'w-full border-2 border-[#262d63] bg-[#151b45] px-4 py-3 text-base text-paper placeholder:text-[#59609a] focus:border-turmeric focus:outline-none'

function Stepper({ value, onChange, label, step = 1, min = 0, format }: { value: number; onChange: (v: number) => void; label: string; step?: number; min?: number; format?: (v: number) => string }) {
  const btn = 'grid h-8 w-8 place-items-center border-2 border-paper text-lg font-bold hover:bg-paper hover:text-[#10163a] disabled:opacity-40'
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" className={btn} aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))}>−</button>
      <output className="min-w-[3.2rem] text-center font-display text-lg font-bold">{format ? format(value) : value}</output>
      <button type="button" className={btn} aria-label={`Increase ${label}`} onClick={() => onChange(+(value + step).toFixed(1))}>+</button>
    </div>
  )
}

/**
 * Basket drawer styled like a woven basket (cane-weave band and rim). Three steps:
 * basket (fish, masala add-ons, fresh-vs-frozen note), delivery details, and confirmation.
 * Ordering is a mock: see src/lib/courier.ts.
 */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useUI((s) => s.lang)
  const { lines, addons, setKg, remove, setAddon, clear } = useCart()
  const [step, setStep] = useState<Step>('basket')
  const [form, setForm] = useState({ name: '', phone: '', address: '', slot: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [courier, setCourier] = useState<CourierId>('swiggy-porter')
  const [porterNote, setPorterNote] = useState(false)
  const [busy, setBusy] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const t = useMemo(() => totals(lines, addons), [lines, addons])
  const empty = lines.length === 0 && Object.keys(addons).length === 0

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const timer = setTimeout(() => closeRef.current?.focus(), 500)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(timer)
    }
  }, [open, onClose])

  // reopening after a finished order starts fresh
  useEffect(() => {
    if (open && step === 'done' && empty) return
    if (!open) {
      const id = setTimeout(() => {
        if (step === 'done') setStep('basket')
      }, 600)
      return () => clearTimeout(id)
    }
  }, [open, step, empty])

  const go = (s: Step) => {
    setStep(s)
    scroller.current?.scrollTo({ top: 0 })
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (form.name.trim().length < 2) e.name = lang === 'ta' ? 'பெயரை உள்ளிடவும்' : 'Please enter your name'
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = lang === 'ta' ? '10 இலக்க மொபைல் எண்' : 'Enter a 10-digit mobile number'
    if (form.address.trim().length < 10) e.address = lang === 'ta' ? 'முழு முகவரி தேவை' : 'Please enter your full address'
    if (!form.slot) e.slot = lang === 'ta' ? 'நேரத்தைத் தேர்வு செய்யவும்' : 'Choose a delivery slot'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate() || busy) return
    setBusy(true)
    const slot = DELIVERY_SLOTS.find((s) => s.id === form.slot)
    const result = await placeOrder({
      customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() },
      courier,
      slotId: form.slot,
      lines,
      addons,
      total: t.total,
    })
    setReceipt({ id: result.id, total: t.total, slot: slot ? slot[lang] : '', name: form.name.trim(), courier })
    clear()
    setBusy(false)
    go('done')
  }

  const setF = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }))
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* invisible click-catcher so a click outside the drawer closes it */}
          <div className="fixed inset-0 z-[99]" onClick={onClose} aria-hidden="true" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your basket"
            data-lenis-prevent
            className="fixed inset-y-0 right-0 z-[100] flex w-full max-w-[560px] flex-col bg-[#0e1230] text-paper shadow-[-18px_0_0_0_#0e1230]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.75, ease: EASE }}
          >
            {/* woven rim */}
            <div className="woven absolute inset-y-0 left-0 w-3" aria-hidden="true" />

            <header className="woven relative flex items-center justify-between gap-3 py-5 pl-9 pr-5">
              <div className="bg-[#0e1230] px-4 py-2">
                <h2 className="font-display text-2xl font-bold leading-tight">
                  <span lang={lang}>{lang === 'ta' ? 'கூடை' : 'Your basket'}</span>
                  <span className="ml-3 font-sans text-sm font-semibold uppercase tracking-[0.25em] text-turmeric" lang={lang}>
                    {lang === 'ta'
                      ? step === 'basket' ? 'உங்கள் கூடை' : step === 'details' ? 'டெலிவரி' : 'ஆர்டர் உறுதி'
                      : step === 'basket' ? 'Items' : step === 'details' ? 'Delivery' : 'Order placed'}
                  </span>
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close basket"
                className="grid h-10 w-10 place-items-center bg-turmeric text-lg font-bold text-[#10163a] hover:bg-[#f2b630]"
              >
                ✕
              </button>
            </header>

            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto pl-9 pr-5">
              {step === 'basket' && (
                <div className="pb-8 pt-6">
                  {empty ? (
                    <div className="py-16 text-center">
                      <p lang={lang} className="font-display text-3xl font-bold">{lang === 'ta' ? 'கூடை காலியாக உள்ளது' : 'Your basket is empty'}</p>
                      <p className="mt-2 text-[#c9cef0]" lang={lang}>{lang === 'ta' ? 'ஒரு விற்பனையாளரைத் தேர்ந்து இன்றைய மீனைச் சேர்க்கவும்.' : "Pick a vendor and add today's catch."}</p>
                      <button type="button" onClick={onClose} className="mt-8 bg-turmeric px-6 py-3 font-bold text-[#10163a] hover:bg-[#f2b630]">
                        <span lang={lang}>{lang === 'ta' ? 'சந்தைக்குத் திரும்பு' : 'Back to market'}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {lines.length > 0 && (
                        <ul>
                          {lines.map((l) => {
                            const f = fishById[l.fishId]
                            const s = sellers.find((x) => x.id === l.sellerId)
                            if (!f) return null
                            return (
                              <li key={l.fishId + l.sellerId} className="grid grid-cols-[104px_1fr] gap-4 border-b border-[#262d63] py-4">
                                <div className="self-start shadow-[0_0_0_2px_#262d63]"><FishVisual fish={f} size="thumb" /></div>
                                <div className="min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p lang="ta" className="font-display text-xl font-bold leading-tight">{f.tamilScript}</p>
                                      <p className="text-sm text-[#c9cef0]">{f.englishName.split(' / ')[0]}{s ? ` · ${s.englishName}` : ''}</p>
                                    </div>
                                    <button type="button" onClick={() => remove(l.fishId, l.sellerId)} aria-label={`Remove ${f.englishName}`} className="text-sm text-[#ff9a8a] underline underline-offset-4 hover:text-paper">
                                      {lang === 'ta' ? 'நீக்கு' : 'Remove'}
                                    </button>
                                  </div>
                                  <div className="mt-3 flex items-center justify-between gap-3">
                                    <Stepper value={l.kg} onChange={(v) => setKg(l.fishId, l.sellerId, v)} step={0.5} min={0} label={`${f.englishName} weight`} format={(v) => `${v.toFixed(1)} kg`} />
                                    <p className="font-display text-xl font-bold">₹{Math.round(f.pricePerKg * l.kg)}</p>
                                  </div>
                                </div>
                              </li>
                            )
                          })}
                        </ul>
                      )}

                      {Object.entries(addons).length > 0 && (
                        <ul className="mt-2">
                          {Object.entries(addons).map(([id, qty]) => {
                            const m = masalaById[id]
                            if (!m) return null
                            return (
                              <li key={id} className="flex items-center justify-between gap-3 border-b border-[#262d63] py-3">
                                <div className="min-w-0">
                                  <p lang="ta" className="font-display text-lg font-bold leading-tight">{m.tamilName}</p>
                                  <p className="text-xs text-[#c9cef0]">{m.englishName} · {m.unit}</p>
                                </div>
                                <Stepper value={qty} onChange={(v) => setAddon(id, v)} label={m.englishName} />
                                <p className="w-14 text-right font-display text-lg font-bold">₹{m.price * qty}</p>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </>
                  )}

                  {/* masala add-ons */}
                  <section className="mt-10" aria-label="Masala and kitchen add-ons">
                    <h3 className="flex items-end justify-between border-b-2 border-turmeric pb-2 font-display text-xl font-bold">
                      <span lang={lang}>{lang === 'ta' ? 'சமையலுக்கு' : 'Cook it right'}</span>
                    </h3>
                    <ul className="mt-4 grid grid-cols-2 gap-3">
                      {masala.map((m) => {
                        const qty = addons[m.id] ?? 0
                        return (
                          <li key={m.id} className="flex flex-col overflow-hidden bg-[#151b45] shadow-[0_0_0_2px_#262d63]">
                            <div className="relative aspect-[4/3]" style={{ background: m.image ? '#f3efe6' : m.tint }}>
                              {m.badge && <span className="absolute left-2 top-2 z-10 bg-turmeric px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#10163a]">{m.badge}</span>}
                              {m.image ? (
                                <img src={m.image} alt={m.englishName} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full ${m.photo ? 'object-cover' : 'object-contain p-[4%]'}`} />
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                                  {m.brand && <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-turmeric">{m.brand}</span>}
                                  <span lang="ta" className="font-display text-lg font-bold leading-tight">{m.tamilName}</span>
                                  <KolamRule className="mt-2 h-3 w-16" />
                                </div>
                              )}
                            </div>
                            <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                              <div>
                                <p lang="ta" className="font-display text-base font-bold leading-tight">{m.tamilName}</p>
                                <p className="text-xs text-[#c9cef0]">{m.englishName} · {m.unit}</p>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-display text-lg font-bold text-turmeric">₹{m.price}</span>
                                {qty === 0 ? (
                                  <button type="button" onClick={() => setAddon(m.id, 1)} className="border-2 border-turmeric px-3 py-1 text-sm font-bold text-turmeric hover:bg-turmeric hover:text-[#10163a]" aria-label={`Add ${m.englishName}`}>
                                    + {lang === 'ta' ? 'சேர்' : 'Add'}
                                  </button>
                                ) : (
                                  <Stepper value={qty} onChange={(v) => setAddon(m.id, v)} label={m.englishName} />
                                )}
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </section>

                  {/* why fresh */}
                  <section className="mt-10 border-l-4 border-turmeric bg-[#151b45] p-5" aria-label="Why fresh fish over frozen">
                    <h3 className="font-display text-xl font-bold">
                      <span lang={lang}>{lang === 'ta' ? 'புதிய மீன் ஏன்?' : 'Why fresh over frozen'}</span>
                    </h3>
                    <ul className="mt-3 space-y-3 text-[15px] leading-snug">
                      <li><strong>{lang === 'ta' ? 'சுவையும் தன்மையும்: ' : 'Taste and texture. '}</strong><span lang={lang}>{lang === 'ta' ? 'உறைய வைத்து உருக்கினால் மீனின் சதை மென்மையாகி நீர் விடும்; புதிய மீன் உறுதியாகவே இருக்கும்.' : 'Freezing and thawing breaks down the flesh, so frozen fish often turns softer and wetter. Fresh fish stays firm and sweet.'}</span></li>
                      <li><strong>{lang === 'ta' ? 'இன்று காலை பிடிப்பு: ' : 'Landed this morning. '}</strong><span lang={lang}>{lang === 'ta' ? 'கடலில் இருந்து உங்கள் சமையலறைக்குச் சில மணி நேரம் மட்டுமே.' : 'Only hours from the sea to your kitchen, so you cook it the same day.'}</span></li>
                      <li><strong>{lang === 'ta' ? 'மீனுக்கே பணம்: ' : 'Pay for fish, not ice. '}</strong><span lang={lang}>{lang === 'ta' ? 'உறைந்த மீனில் பனிப் பூச்சின் எடையும் சேர்ந்திருக்கும்.' : 'Frozen fish is often sold with an ice glaze that adds to the weight.'}</span></li>
                    </ul>
                    <p className="mt-3 text-xs text-[#c9cef0]">{lang === 'ta' ? 'உறைந்த மீனும் சத்தானதே; புதிய மீன் சுவையிலும் சமையலிலும் சிறந்தது.' : 'Frozen fish is still nutritious. Fresh simply tastes and cooks better.'}</p>
                  </section>
                </div>
              )}

              {step === 'details' && (
                <form id="checkout" onSubmit={submit} noValidate className="pb-8 pt-6">
                  <button type="button" onClick={() => go('basket')} className="mb-5 text-sm font-semibold text-turmeric underline underline-offset-4">← {lang === 'ta' ? 'கூடைக்குத் திரும்பு' : 'Back to basket'}</button>
                  <h3 className="font-display text-2xl font-bold"><span lang={lang}>{lang === 'ta' ? 'டெலிவரி விவரங்கள்' : 'Delivery details'}</span></h3>
                  <p className="mb-5 text-sm text-[#c9cef0]">Delivered by local courier from the market.</p>

                  <label className="mb-4 block">
                    <span className="mb-1 block text-sm font-semibold">{lang === 'ta' ? 'பெயர்' : 'Name'}</span>
                    <input className={field} value={form.name} onChange={(e) => setF('name', e.target.value)} autoComplete="name" aria-invalid={!!errors.name} placeholder="Your full name" />
                    {errors.name && <span className="mt-1 block text-sm text-[#ff9a8a]" role="alert">{errors.name}</span>}
                  </label>
                  <label className="mb-4 block">
                    <span className="mb-1 block text-sm font-semibold">{lang === 'ta' ? 'மொபைல் எண்' : 'Phone'}</span>
                    <input className={field} value={form.phone} onChange={(e) => setF('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel" aria-invalid={!!errors.phone} placeholder="10-digit mobile number" />
                    {errors.phone && <span className="mt-1 block text-sm text-[#ff9a8a]" role="alert">{errors.phone}</span>}
                  </label>
                  <label className="mb-4 block">
                    <span className="mb-1 block text-sm font-semibold">{lang === 'ta' ? 'முகவரி' : 'Address'}</span>
                    <textarea className={field} rows={3} value={form.address} onChange={(e) => setF('address', e.target.value)} autoComplete="street-address" aria-invalid={!!errors.address} placeholder="House / street / area / pincode" />
                    {errors.address && <span className="mt-1 block text-sm text-[#ff9a8a]" role="alert">{errors.address}</span>}
                  </label>

                  <fieldset className="mb-6">
                    <legend className="mb-2 text-sm font-semibold">{lang === 'ta' ? 'டெலிவரி வழி' : 'Delivery partner'}</legend>
                    <div className="grid gap-2">
                      <label className={`cursor-pointer border-2 p-4 ${courier === 'swiggy-porter' ? 'border-turmeric bg-[#1b2350]' : 'border-[#262d63] bg-[#151b45] hover:border-turmeric'}`}>
                        <input type="radio" name="courier" value="swiggy-porter" checked={courier === 'swiggy-porter'} onChange={() => setCourier('swiggy-porter')} className="sr-only" />
                        <span className="flex items-start justify-between gap-3">
                          <span>
                            <span className="block text-base font-bold">Swiggy Porter</span>
                            <span className="mt-0.5 block text-sm text-[#c9cef0]" lang={lang}>
                              {lang === 'ta' ? 'ஸ்விக்கி போர்ட்டர் சந்தையில் இருந்து ஆர்டரை எடுத்து உங்கள் வீட்டுக்குக் கொண்டு வரும்.' : 'A Swiggy Porter partner picks your order up at the market and delivers it to your door.'}
                            </span>
                          </span>
                          <span className="shrink-0 bg-turmeric px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#10163a]">{lang === 'ta' ? 'பரிந்துரை' : 'Preferred'}</span>
                        </span>
                        {courier === 'swiggy-porter' && (
                          <span className="mt-3 block">
                            <button
                              type="button"
                              onClick={() => setPorterNote(true)}
                              className="flex w-full items-center justify-center gap-2 border-2 border-turmeric px-4 py-2.5 text-sm font-bold text-turmeric hover:bg-turmeric hover:text-[#10163a]"
                            >
                              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg>
                              {porterNote ? (lang === 'ta' ? '✓ ஸ்விக்கி போர்ட்டர் தேர்வு செய்யப்பட்டது' : '✓ Swiggy Porter selected') : (lang === 'ta' ? 'ஸ்விக்கி போர்ட்டருடன் இணை' : 'Connect to Swiggy Porter')}
                            </button>
                            {porterNote && (
                              <span className="mt-2 block text-xs text-[#c9cef0]" role="status">
                                {lang === 'ta'
                                  ? 'ஸ்விக்கி இணைப்பு விரைவில் வரும். இப்போது உங்கள் ஆர்டர் போர்ட்டர் பிக்கப் கோரிக்கையாகச் சேமிக்கப்படும்.'
                                  : 'The live Swiggy link is not switched on yet. For now your order is saved as a Swiggy Porter pickup request.'}
                              </span>
                            )}
                          </span>
                        )}
                      </label>
                      <label className={`cursor-pointer border-2 p-4 ${courier === 'market-courier' ? 'border-turmeric bg-[#1b2350]' : 'border-[#262d63] bg-[#151b45] hover:border-turmeric'}`}>
                        <input type="radio" name="courier" value="market-courier" checked={courier === 'market-courier'} onChange={() => setCourier('market-courier')} className="sr-only" />
                        <span className="block text-base font-bold">{lang === 'ta' ? 'சந்தை கூரியர்' : 'Local market courier'}</span>
                        <span className="mt-0.5 block text-sm text-[#c9cef0]" lang={lang}>{lang === 'ta' ? 'சந்தையின் உள்ளூர் கூரியர் மூலம் டெலிவரி.' : 'Delivered by the market’s own local courier.'}</span>
                      </label>
                    </div>
                  </fieldset>

                  <fieldset className="mb-6">
                    <legend className="mb-2 text-sm font-semibold">{lang === 'ta' ? 'டெலிவரி நேரம்' : 'Delivery slot'}</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {DELIVERY_SLOTS.map((s) => (
                        <label key={s.id} className={`cursor-pointer border-2 px-3 py-3 text-sm font-semibold ${form.slot === s.id ? 'border-turmeric bg-turmeric text-[#10163a]' : 'border-[#262d63] bg-[#151b45] hover:border-turmeric'}`}>
                          <input type="radio" name="slot" value={s.id} checked={form.slot === s.id} onChange={() => setF('slot', s.id)} className="sr-only" />
                          <span lang={lang}>{s[lang]}</span>
                        </label>
                      ))}
                    </div>
                    {errors.slot && <span className="mt-1 block text-sm text-[#ff9a8a]" role="alert">{errors.slot}</span>}
                  </fieldset>

                  <p className="text-xs text-[#c9cef0]">Payment on delivery. This is a prototype: no real order is placed and nothing is charged.</p>
                </form>
              )}

              {step === 'done' && receipt && (
                <div className="py-14 text-center">
                  <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.2 }} className="mx-auto grid h-20 w-20 place-items-center bg-turmeric text-4xl font-bold text-[#10163a]">✓</motion.div>
                  <p lang={lang} className="mt-6 font-display text-3xl font-bold">{lang === 'ta' ? `நன்றி, ${receipt.name}!` : `Thank you, ${receipt.name}!`}</p>
                  <p className="mt-2 text-lg">Order <strong className="text-turmeric">{receipt.id}</strong> is confirmed.</p>
                  <div className="mx-auto mt-6 max-w-xs divide-y divide-[#262d63] border-2 border-[#262d63] bg-[#151b45] text-left text-sm">
                    <p className="flex justify-between p-3"><span className="text-[#c9cef0]">Delivered by</span><strong>{receipt.courier === 'swiggy-porter' ? 'Swiggy Porter' : 'Market courier'}</strong></p>
                    <p className="flex justify-between p-3"><span className="text-[#c9cef0]">Slot</span><span lang={lang}>{receipt.slot}</span></p>
                    <p className="flex justify-between p-3"><span className="text-[#c9cef0]">To pay on delivery</span><strong>₹{receipt.total}</strong></p>
                  </div>
                  <p className="mx-auto mt-6 max-w-xs text-xs text-[#c9cef0]">Prototype only: no real order was sent and nothing was charged.</p>
                  <button type="button" onClick={onClose} className="mt-8 bg-turmeric px-6 py-3 font-bold text-[#10163a] hover:bg-[#f2b630]"><span lang={lang}>{lang === 'ta' ? 'சந்தைக்குத் திரும்பு' : 'Back to market'}</span></button>
                </div>
              )}
            </div>

            {/* totals + action bar */}
            {step !== 'done' && !(step === 'basket' && empty) && (
              <footer className="woven-top relative border-t-0 bg-[#0e1230] pb-5 pl-9 pr-5 pt-6">
                <dl className="space-y-1 text-sm">
                  <div className="flex justify-between"><dt className="text-[#c9cef0]">{lang === 'ta' ? 'மீன்' : 'Fish'}</dt><dd>₹{t.fish}</dd></div>
                  {t.masala > 0 && <div className="flex justify-between"><dt className="text-[#c9cef0]">{lang === 'ta' ? 'மசாலா' : 'Masala and add-ons'}</dt><dd>₹{t.masala}</dd></div>}
                  <div className="flex justify-between"><dt className="text-[#c9cef0]">{lang === 'ta' ? 'டெலிவரி' : step === 'details' && courier === 'swiggy-porter' ? 'Delivery (estimate)' : 'Delivery'}</dt><dd>{t.delivery === 0 ? (lang === 'ta' ? 'இலவசம்' : 'Free') : `₹${t.delivery}`}</dd></div>
                  {step === 'details' && courier === 'swiggy-porter' && <p className="text-xs text-[#c9cef0]">Final Swiggy Porter fare is confirmed at pickup.</p>}
                  {t.toFree > 0 && <p className="text-xs text-turmeric">{lang === 'ta' ? `₹${t.toFree} மேலும் வாங்கினால் டெலிவரி இலவசம்` : `Add ₹${t.toFree} more for free delivery (over ₹${FREE_DELIVERY_ABOVE}; otherwise ₹${DELIVERY_FEE})`}</p>}
                  <div className="flex items-end justify-between border-t-2 border-turmeric pt-3"><dt className="font-semibold">{lang === 'ta' ? 'மொத்தம்' : 'Total'}</dt><dd className="font-display text-3xl font-bold">₹{t.total}</dd></div>
                </dl>
                {step === 'basket' ? (
                  <button type="button" onClick={() => go('details')} disabled={lines.length === 0} className="mt-4 w-full bg-turmeric px-6 py-4 text-lg font-bold text-[#10163a] hover:bg-[#f2b630] disabled:cursor-not-allowed disabled:opacity-50">
                    {lang === 'ta' ? 'ஆர்டர் செய் →' : 'Place order →'}
                  </button>
                ) : (
                  <button type="submit" form="checkout" disabled={busy} className="mt-4 w-full bg-turmeric px-6 py-4 text-lg font-bold text-[#10163a] hover:bg-[#f2b630] disabled:opacity-60">
                    {busy ? (lang === 'ta' ? 'அனுப்பப்படுகிறது…' : 'Placing order…') : lang === 'ta' ? `உறுதி செய் · ₹${t.total}` : `Confirm order · ₹${t.total}`}
                  </button>
                )}
                {step === 'basket' && lines.length === 0 && !empty && <p className="mt-2 text-xs text-[#c9cef0]">Add at least one fish to place an order.</p>}
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
