import { useState } from 'react'
import type { Seller } from '../data'

/**
 * Her whole photo at its own proportions (never cropped), so she and her produce are both fully visible.
 * If the file is missing, a quiet solid frame with her initial is shown.
 */
export function SellerPortrait({ seller, className = '' }: { seller: Seller; className?: string }) {
  const [failed, setFailed] = useState(false)
  const alt = `${seller.englishName} (${seller.tamilName}), fish seller at Marina market, with her produce`
  if (!seller.portrait || failed) {
    return (
      <div role="img" aria-label={alt} className={`grid aspect-[4/5] place-items-center bg-[#151b45] text-8xl text-[#59609a] ${className}`}>
        <span lang="ta" className="font-display">{seller.tamilName.slice(0, 1)}</span>
      </div>
    )
  }
  return <img src={seller.portrait} alt={alt} decoding="async" onError={() => setFailed(true)} className={className} />
}
