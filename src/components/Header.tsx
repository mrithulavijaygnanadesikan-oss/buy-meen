import { useEffect, useState } from 'react'
import { useUI } from '../store/ui'
import { useCartCount } from '../store/cart'
import { setAmbient } from '../lib/ambient'

const pill = 'bg-[#10163a] text-paper shadow-[0_0_0_2px_#e8a317] hover:bg-[#1b2350]'

export function Header({ onSearch, onCart }: { onSearch: () => void; onCart: () => void }) {
  const { lang, toggleLang, soundOn, setSound } = useUI()
  const count = useCartCount()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setAmbient(soundOn)
  }, [soundOn])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.9)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-3 py-3 sm:px-8">
      {/* the logo only appears after the hero, where the title already says it */}
      <a
        href="#story"
        className={`pointer-events-auto whitespace-nowrap px-4 py-1.5 font-display text-lg font-bold transition-transform duration-500 ${pill} ${scrolled ? 'translate-y-0' : '-translate-y-16'}`}
        tabIndex={scrolled ? 0 : -1}
      >
        Buy <span lang="ta">மீன்</span>
      </a>
      <nav className="pointer-events-auto flex items-center gap-2" aria-label="Site controls">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search fish"
          className={`flex h-9 items-center gap-2 px-3 text-sm font-semibold ${pill}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l5 5" />
          </svg>
          <span className="hidden sm:inline">
            <span lang={lang}>{lang === 'ta' ? 'மீன் தேடு' : 'Search'}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={toggleLang}
          className={`h-9 px-3 text-sm font-semibold ${pill}`}
          aria-label={lang === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற்று'}
        >
          <span className={lang === 'ta' ? 'text-turmeric' : ''} lang="ta">தமிழ்</span>
          <span className="mx-1">/</span>
          <span className={lang === 'en' ? 'text-turmeric' : ''}>EN</span>
        </button>
        <button
          type="button"
          onClick={() => setSound(!soundOn)}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on'}
          className={`grid h-9 w-9 place-items-center ${pill}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 10v4h4l5 4V6L8 10H4z" fill="currentColor" stroke="none" />
            {soundOn ? <path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" /> : <path d="M17 9l5 6M22 9l-5 6" />}
          </svg>
        </button>
        <button
          type="button"
          data-cart-target
          onClick={onCart}
          aria-label={`Open basket, ${count} items`}
          className="relative grid h-9 w-9 place-items-center bg-turmeric text-[#10163a]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M3 10h18l-2 10H5L3 10z" />
            <path d="M8 10l4-6 4 6M7 14h10M8 17h8" />
          </svg>
          {count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center bg-kumkum px-1 text-xs text-paper">{count}</span>
          )}
        </button>
      </nav>
    </header>
  )
}
