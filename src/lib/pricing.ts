import { fishById, masalaById } from '../data'
import type { CartLine } from '../store/cart'

/** Placeholder delivery rules for the local courier. */
export const DELIVERY_FEE = 49
export const FREE_DELIVERY_ABOVE = 999

export const DELIVERY_SLOTS = [
  { id: 'today-noon', ta: 'இன்று மதியம் 12–2', en: 'Today, 12–2 pm' },
  { id: 'today-eve', ta: 'இன்று மாலை 4–6', en: 'Today, 4–6 pm' },
  { id: 'tomorrow-am', ta: 'நாளை காலை 7–9', en: 'Tomorrow, 7–9 am' },
  { id: 'tomorrow-noon', ta: 'நாளை மதியம் 12–2', en: 'Tomorrow, 12–2 pm' },
]

export function totals(lines: CartLine[], addons: Record<string, number>) {
  const fish = lines.reduce((s, l) => s + Math.round((fishById[l.fishId]?.pricePerKg ?? 0) * l.kg), 0)
  const masala = Object.entries(addons).reduce((s, [id, q]) => s + (masalaById[id]?.price ?? 0) * q, 0)
  const sub = fish + masala
  const delivery = sub === 0 ? 0 : sub >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  return { fish, masala, sub, delivery, total: sub + delivery, toFree: Math.max(0, FREE_DELIVERY_ABOVE - sub) }
}
