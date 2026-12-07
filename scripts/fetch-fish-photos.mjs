// Downloads the Wikimedia Commons photos listed in src/data/credits.json (1400px wide) into a folder.
// Usage: node scripts/fetch-fish-photos.mjs <output folder>
import fs from 'node:fs'
import path from 'node:path'

const out = process.argv[2]
fs.mkdirSync(out, { recursive: true })
const credits = JSON.parse(fs.readFileSync('src/data/credits.json', 'utf8'))
const groups = [['fish', credits.fish], ['masala', credits.masala]]
let n = 0
for (const [group, items] of groups) {
  for (const [id, c] of Object.entries(items)) {
    if (!c.page) continue // your own file, not downloaded
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(id)) continue
    const url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(c.file) + '?width=1400'
    let res
    for (let attempt = 0; attempt < 4; attempt++) {
      res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'BuyMeenStudentProject/0.1 (educational prototype)' } })
      if (res.ok) break
      await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)))
    }
    if (!res.ok) {
      console.log('FAILED', group, id, res.status)
      continue
    }
    const buf = Buffer.from(await res.arrayBuffer())
    fs.writeFileSync(path.join(out, `${group}-${id}.img`), buf)
    console.log('ok', group, id, Math.round(buf.length / 1024) + ' KB')
    n++
    await new Promise((r) => setTimeout(r, 700))
  }
}
console.log('downloaded', n)
