import { fish, sellers, type Fish, type FishTag } from '../data'

export type FishFilter = 'all' | FishTag

export const FILTERS: { id: FishFilter; ta: string; en: string }[] = [
  { id: 'all', ta: 'அனைத்தும்', en: 'All' },
  { id: 'sea', ta: 'கடல் மீன்', en: 'Sea fish' },
  { id: 'shellfish', ta: 'இறால் · நண்டு', en: 'Shellfish' },
  { id: 'freshwater', ta: 'நன்னீர்', en: 'Freshwater' },
]

const norm = (s: string) => s.toLowerCase().normalize('NFC')

/** Words people type that are not in the catalogue text. */
const ALIASES: Record<string, string> = {
  shrimp: 'prawn', prawns: 'prawn', crabs: 'crab', seer: 'seer', kingfish: 'king mackerel', surmai: 'seer',
  pomfret: 'pomfret', snapper: 'snapper', tuna: 'tuna', sardines: 'sardine', anchovies: 'anchovy', calamari: 'squid',
}

const haystacks = new Map<string, string[]>(
  fish.map((f) => {
    const sellerNames = sellers.filter((s) => f.sellerIds.includes(s.id)).flatMap((s) => [s.englishName, s.tamilName])
    return [f.id, [f.tamilName, f.tamilScript, f.englishName, f.scientificName, f.tag, ...sellerNames].map(norm)]
  }),
)

/** Every typed word must match the start of a word, or any part, of the fish's names, tag or sellers. */
export function searchFish(query: string, filter: FishFilter): Fish[] {
  const tokens = norm(query).split(/\s+/).filter(Boolean).map((t) => ALIASES[t] ?? t)
  const scored = fish
    .filter((f) => filter === 'all' || f.tag === filter)
    .map((f) => {
      const hay = haystacks.get(f.id) ?? []
      let score = 0
      for (const t of tokens) {
        const starts = hay.some((h) => h.split(/[\s/(),]+/).some((w) => w.startsWith(t)))
        const inside = hay.some((h) => h.includes(t))
        if (!starts && !inside) return { f, score: -1 }
        score += starts ? 2 : 1
      }
      return { f, score }
    })
    .filter((x) => x.score >= 0)
  if (tokens.length) scored.sort((a, b) => b.score - a.score)
  return scored.map((x) => x.f)
}
