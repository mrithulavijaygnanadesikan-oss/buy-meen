import { useState } from 'react'
import type { Fish, FishTag } from '../data'
import { KolamRule } from './Ornament'

export const TAG_BG: Record<FishTag, string> = {
  sea: '#16286a',
  shellfish: '#5e1c2a',
  freshwater: '#1b4d36',
}

/** The uniform solid backdrop every cut-out fish sits on. */
export const CUTOUT_BG = '#f3efe6'

/**
 * The fish picture: the cut-out photo from public/fish/<id>.webp on a uniform solid backdrop.
 * If a file is missing, a solid deep-colour card with the Tamil name is shown instead.
 */
export function FishVisual({ fish, size = 'tile' }: { fish: Fish; size?: 'tile' | 'big' | 'thumb' }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="relative aspect-[4/3] overflow-hidden" style={{ background: ok ? CUTOUT_BG : TAG_BG[fish.tag] }}>
      <img
        src={fish.image}
        alt={fish.englishName}
        loading="lazy"
        decoding="async"
        onLoad={() => setOk(true)}
        onError={() => setOk(false)}
        className="absolute inset-0 h-full w-full object-contain p-[4%]"
        style={{ opacity: ok ? 1 : 0 }}
      />
      {!ok && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-paper">
          <p lang="ta" className={`font-display font-bold leading-tight ${size === 'big' ? 'text-6xl' : size === 'thumb' ? 'text-sm' : 'text-3xl'}`}>{fish.tamilScript}</p>
          {size !== 'thumb' && <KolamRule className={`mt-3 ${size === 'big' ? 'h-5 w-44' : 'h-4 w-24'}`} />}
        </div>
      )}
    </div>
  )
}

/** One fish in a vendor's spread: picture, names and price. */
export function FishTile({ fish }: { fish: Fish }) {
  return (
    <span className="block overflow-hidden bg-[#151b45] text-left shadow-[0_0_0_2px_#262d63] transition-shadow duration-300 group-hover:shadow-[0_0_0_2px_#e8a317]">
      <FishVisual fish={fish} />
      <span className="flex items-end justify-between gap-2 p-3">
        <span>
          <span lang="ta" className="block font-display text-lg font-bold leading-tight text-paper">{fish.tamilScript}</span>
          <span className="block text-xs text-[#c9cef0]">{fish.englishName.split(' / ')[0]}</span>
        </span>
        <span className="shrink-0 font-display text-lg font-bold text-turmeric">₹{fish.pricePerKg}</span>
      </span>
    </span>
  )
}
