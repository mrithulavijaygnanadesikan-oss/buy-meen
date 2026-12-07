import { asset } from '../lib/asset'
import sellersJson from './sellers.json'
import fishJson from './fish.json'

/**
 * All seller + fish data lives in the two JSON files next to this one.
 * Edit those to change names, prices, photos – no code changes needed.
 *
 * NOTE (health data): values in fish.json are APPROXIMATE per-100g figures for
 * the raw fish. Verify against IFCT 2017 (NIN, Hyderabad) and ICAR-CMFRI data
 * before launch.
 */

export type Bilingual = { ta: string; en: string }

export type Seller = {
  id: string
  tamilName: string
  englishName: string
  /** Path to the seller photo (e.g. /sellers/valliammal.webp). Use only with her consent. */
  portrait: string
  /** Where the photo came from (for your records) */
  portraitNote?: string
  years: number
  speciality: Bilingual
  tagline: Bilingual
  stallColor: string
  /** Where she sits in the market photo, as % of the image (x from left, y from top) */
  hotspot: { x: number; y: number }
  fishIds: string[]
}

export type FishTag = 'sea' | 'shellfish' | 'freshwater'

export type Fish = {
  id: string
  tamilName: string
  tamilScript: string
  englishName: string
  scientificName: string
  pricePerKg: number
  image: string
  sellerIds: string[]
  tag: FishTag
  cookingTip: Bilingual
  health: {
    calories: number
    protein: number
    fat: number
    omega3: number
    nutrients: string[]
    benefits: string[]
    caution: string
  }
}

export const sellers = (sellersJson as Seller[]).map((s) => ({ ...s, portrait: s.portrait && asset(s.portrait) }))
export const fish = (fishJson as Fish[]).map((f) => ({ ...f, image: asset(f.image) }))
export const fishById = Object.fromEntries(fish.map((f) => [f.id, f])) as Record<string, Fish>

import masalaJson from './masala.json'

/**
 * Masala and kitchen add-ons shown in the basket. PLACEHOLDER prices: replace with real ones.
 * `image` is optional: without it the card shows a solid colour with the Tamil name.
 */
export type Masala = {
  id: string
  tamilName: string
  englishName: string
  brand: string
  unit: string
  price: number
  tint: string
  image?: string
  /** true = a full photo (shown edge to edge) instead of a cut-out on the paper backdrop */
  photo?: boolean
  /** small gold label on the card, e.g. "Marina special" */
  badge?: string
}
export const masala = (masalaJson as Masala[]).map((m) => ({ ...m, image: m.image && asset(m.image) }))
export const masalaById = Object.fromEntries(masala.map((m) => [m.id, m])) as Record<string, Masala>
