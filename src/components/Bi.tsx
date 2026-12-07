import { useUI } from '../store/ui'
import type { Bilingual } from '../data'

/** Bilingual text: current language large, the other one small underneath. */
export function Bi({
  ta,
  en,
  className = '',
  subClassName = '',
  as: Tag = 'span',
  forceTamilFirst = false,
}: Bilingual & { className?: string; subClassName?: string; as?: 'span' | 'p' | 'h1' | 'h2' | 'h3'; forceTamilFirst?: boolean }) {
  const lang = useUI((s) => s.lang)
  const tamilFirst = forceTamilFirst || lang === 'ta'
  const [main, sub, mainLang, subLang] = tamilFirst ? [ta, en, 'ta', 'en'] : [en, ta, 'en', 'ta']
  return (
    <Tag className={className}>
      <span lang={mainLang} className="block">{main}</span>
      <span lang={subLang} className={`block text-[0.62em] ${subClassName}`}>{sub}</span>
    </Tag>
  )
}

export const pick = (b: Bilingual, lang: 'ta' | 'en') => b[lang]
