import credits from '../data/credits.json'

type Entry = { file: string; lic: string; author: string; page: string }
const groups: [string, Record<string, Entry>][] = [
  ['Fish photos', credits.fish as Record<string, Entry>],
  ['Masala photos', credits.masala as Record<string, Entry>],
]

/** Photo credits required by the Creative Commons licences. Edit src/data/credits.json to update. */
export function Credits() {
  return (
    <details className="mx-auto mt-6 max-w-3xl text-left text-xs text-[#c9cef0]">
      <summary className="cursor-pointer text-center font-semibold uppercase tracking-[0.25em] text-turmeric">Photo credits</summary>
      <p className="mt-3">
        Fish and masala cut-outs are made from photographs on Wikimedia Commons. Backgrounds were removed and some images were mirrored or rotated.
        Seller and scene photos, the pomfret, the Aachi pack photos and the tamarind photo were supplied by the project owner. Aachi is a trademark of its owner.
      </p>
      {groups.map(([title, items]) => (
        <div key={title} className="mt-3">
          <p className="font-semibold text-paper">{title}</p>
          <ul className="mt-1 columns-1 gap-6 sm:columns-2">
            {Object.entries(items).map(([id, c]) => (
              <li key={id} className="mb-1 break-inside-avoid">
                <span className="capitalize">{id.replace('-', ' ')}</span>:{' '}
                {c.page ? (
                  <a href={c.page} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-paper">{c.file}</a>
                ) : (
                  c.file
                )}
                , {c.author}, {c.lic}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </details>
  )
}
