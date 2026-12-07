import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'ta' | 'en'

type UIState = {
  lang: Lang
  soundOn: boolean
  toggleLang: () => void
  setSound: (on: boolean) => void
}

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      lang: 'ta',
      soundOn: false,
      toggleLang: () => set((s) => ({ lang: s.lang === 'ta' ? 'en' : 'ta' })),
      setSound: (soundOn) => set({ soundOn }),
    }),
    // sound is never restored as ON – it always starts off
    { name: 'buy-meen-ui', partialize: (s) => ({ lang: s.lang }) },
  ),
)
