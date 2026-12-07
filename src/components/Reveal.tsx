import { createElement } from 'react'

/**
 * Splits text into masked words so a timeline can slide each word up into view
 * (target `.rv-word`). Word-level splitting keeps Tamil letter clusters intact.
 */
export function Reveal({ text, as = 'span', className = '', lang }: { text: string; as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'; className?: string; lang?: string }) {
  const words = text.split(' ')
  return createElement(
    as,
    { className, lang, 'aria-label': text },
    words.map((w, i) => (
      <span key={i} aria-hidden="true" className="rv-mask inline-block overflow-hidden pb-[0.12em] align-bottom">
        <span className="rv-word inline-block will-change-transform">{w}{i < words.length - 1 ? ' ' : ''}</span>
      </span>
    )),
  )
}
