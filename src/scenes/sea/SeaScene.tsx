import { asset } from '../../lib/asset'
import type { RefObject } from 'react'
import { WaterPhoto, type WaterPhotoHandle } from '../../components/WaterPhoto'

// Horizon sits at 27.5% down the photo. Water below it ripples gently.
export const SEA_PHOTO = { src: asset('/photos/sea-boats.webp'), horizon: 0.275, focusY: 0.12 }

export function SeaScene({ water }: { water: RefObject<WaterPhotoHandle> }) {
  return (
    <section className="scene scene-sea z-10 bg-[#a3b6c6]" aria-label="Fishing boats at sea">
      <div className="sea-media absolute inset-0 will-change-transform">
        <WaterPhoto ref={water} wide={SEA_PHOTO} alt="Fishing boats moored on calm blue water, gulls overhead" ripple={0.55} />
      </div>
      {/* sits below the fixed header controls (search / language / sound / basket) so they never overlap */}
      <div className="sea-title absolute inset-x-0 top-[max(5.75rem,13vh)] px-4 text-center" style={{ color: '#1b2350' }}>
        <h1 className="font-display font-bold leading-[1.05] tracking-tight" style={{ fontSize: 'clamp(4rem, 15vw, 12rem)' }}>
          Buy <span lang="ta">மீன்</span>
        </h1>
        <p className="mt-1 font-sans font-semibold uppercase tracking-[0.32em]" style={{ fontSize: 'clamp(0.95rem, 2.2vw, 1.6rem)' }}>
          Mean it fresh
        </p>
      </div>
    </section>
  )
}
