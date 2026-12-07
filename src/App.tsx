import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { KolamRule } from './components/Ornament'
import { SellerModal } from './components/SellerModal'
import { FishDetail } from './components/FishDetail'
import { SearchOverlay } from './components/SearchOverlay'
import { CartDrawer } from './components/CartDrawer'
import { Credits } from './components/Credits'
import { Story } from './scenes/Story'
import { Ecosystem } from './scenes/ecosystem/Ecosystem'
import { zoomOut } from './scenes/market/market.timeline'
import { startSmoothScroll, startScroll, stopScroll } from './lib/smoothScroll'
import { ScrollTrigger } from './lib/motion'
import type { Fish, Seller } from './data'
import { useUI } from './store/ui'

export default function App() {
  const lang = useUI((s) => s.lang)
  const [picked, setPicked] = useState<Seller | null>(null)
  const [fishView, setFishView] = useState<{ fish: Fish; sellerId: string } | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    const stop = startSmoothScroll()
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    window.addEventListener('load', () => ScrollTrigger.refresh())
    return stop
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // keyboard: "/" opens fish search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key === '/' && !picked && !fishView && !cartOpen && !/input|textarea/i.test(el.tagName)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picked, fishView, cartOpen])

  // lock page scroll while any overlay is open (the vendor pop-up locks it itself on click)
  useEffect(() => {
    if (searchOpen || fishView || cartOpen) stopScroll()
    else if (!picked) startScroll()
  }, [searchOpen, fishView, cartOpen, picked])

  const closeSeller = useCallback(() => {
    setPicked(null)
    zoomOut()
    setTimeout(startScroll, 850)
  }, [])
  const closeFish = useCallback(() => setFishView(null), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const pickFish = useCallback((fish: Fish, sellerId: string) => setFishView({ fish, sellerId }), [])
  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  return (
    <>
      <Header onSearch={() => setSearchOpen(true)} onCart={openCart} />
      <main>
        <Story onOpenSeller={setPicked} />
        <Ecosystem />
      </main>
      <footer className="bg-[#0e1230] text-paper">
        <KolamRule className="block h-5 w-full" />
        <div className="mx-auto max-w-3xl px-6 py-10 text-center text-sm text-[#c9cef0]">
          <p lang={lang} className="font-display text-lg text-paper">{lang === 'ta' ? 'மீனவப் பெண்களுக்கு நேரடி வருமானம்.' : 'Direct income for the fisherwomen of Marina.'}</p>
          <p>Marina Fish Market · IIMB DBE project</p>
          <Credits />
        </div>
      </footer>
      <SellerModal seller={picked} onClose={closeSeller} onPickFish={pickFish} suspended={!!fishView || searchOpen || cartOpen} />
      <SearchOverlay
        open={searchOpen}
        onClose={closeSearch}
        onPick={(f, sellerId) => {
          setSearchOpen(false)
          pickFish(f, sellerId)
        }}
      />
      <FishDetail view={fishView} onClose={closeFish} onOpenCart={openCart} suspended={cartOpen} />
      <CartDrawer open={cartOpen} onClose={closeCart} />
    </>
  )
}
