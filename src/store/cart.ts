import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartLine = { fishId: string; sellerId: string; kg: number }

type CartState = {
  lines: CartLine[]
  /** masala / kitchen add-ons: id -> quantity */
  addons: Record<string, number>
  add: (line: CartLine) => void
  setKg: (fishId: string, sellerId: string, kg: number) => void
  remove: (fishId: string, sellerId: string) => void
  setAddon: (id: string, qty: number) => void
  clear: () => void
}

/** Cart persisted to localStorage, so it survives a refresh. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addons: {},
      add: (line) =>
        set((s) => {
          const i = s.lines.findIndex((l) => l.fishId === line.fishId && l.sellerId === line.sellerId)
          if (i === -1) return { lines: [...s.lines, line] }
          const lines = [...s.lines]
          lines[i] = { ...lines[i], kg: lines[i].kg + line.kg }
          return { lines }
        }),
      setKg: (fishId, sellerId, kg) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.fishId === fishId && l.sellerId === sellerId ? { ...l, kg } : l))
            .filter((l) => l.kg > 0),
        })),
      remove: (fishId, sellerId) =>
        set((s) => ({ lines: s.lines.filter((l) => !(l.fishId === fishId && l.sellerId === sellerId)) })),
      setAddon: (id, qty) =>
        set((s) => {
          const addons = { ...s.addons }
          if (qty <= 0) delete addons[id]
          else addons[id] = qty
          return { addons }
        }),
      clear: () => set({ lines: [], addons: {} }),
    }),
    { name: 'buy-meen-cart' },
  ),
)

/** Number of distinct things in the basket (fish lines + add-ons). */
export const useCartCount = () => useCart((s) => s.lines.length + Object.keys(s.addons).length)
