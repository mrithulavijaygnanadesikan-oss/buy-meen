/** Fine-line kolam rule: a row of dots with looping strokes, drawn thin like gold leaf. */
export function KolamRule({ className = '', color = '#e8a317' }: { className?: string; color?: string }) {
  const id = `kolam-${color.replace('#', '')}`
  return (
    <svg className={className} viewBox="0 0 480 24" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="1.3" fill={color} />
          <path d="M0 12 C6 2 18 2 24 12 C18 22 6 22 0 12 Z" fill="none" stroke={color} strokeWidth=".7" opacity=".8" />
        </pattern>
      </defs>
      <rect width="480" height="24" fill={`url(#${id})`} />
    </svg>
  )
}
