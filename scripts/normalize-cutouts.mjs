// Makes every cut-out uniform: trimmed, upright, head facing left, centred on the same transparent canvas.
// Usage: node scripts/normalize-cutouts.mjs <fish cutout folder> <masala cutout folder>
// Writes public/fish/<id>.webp (1200x900) and public/masala/<id>.webp (900x900).
import sharp from 'sharp'
import fs from 'node:fs'

const [fishDir, masalaDir] = process.argv.slice(2)

/** Per-photo fixes. flop = mirror so the head faces left; rotate = degrees clockwise; erase = fraction box of stray stuff to delete. */
const fixes = {
  kendai: { flop: true },
  koduva: { flop: true },
  sheela: { flop: true },
  sura: { flop: true, minPiece: 0.08 },
  kanavai: { rotate: 90 },
  nethili: { flop: true, rotate: -35 },
  sankara: { erase: { x: 0.42, y: 0.6, w: 0.58, h: 0.4 } }, // colour-chart card under the tail
}


/** Labels connected pieces of visible pixels and clears the ones smaller than minRatio of the biggest piece. */
function dropSpecks(data, w, h, minRatio) {
  const labels = new Int32Array(w * h)
  const sizes = [0]
  const stack = []
  let next = 1
  for (let i = 0; i < w * h; i++) {
    if (labels[i] || data[i * 4 + 3] < 40) continue
    let count = 0
    stack.push(i)
    labels[i] = next
    while (stack.length) {
      const p = stack.pop()
      count++
      const x = p % w
      const y = (p / w) | 0
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q >= 0 && !labels[q] && data[q * 4 + 3] >= 40) {
          labels[q] = next
          stack.push(q)
        }
      }
    }
    sizes[next++] = count
  }
  const biggest = Math.max(...sizes)
  for (let i = 0; i < w * h; i++) {
    const l = labels[i]
    if (l && sizes[l] < biggest * minRatio) data[i * 4 + 3] = 0
  }
}

async function normalize(src, out, box, fix = {}) {
  let img = sharp(src).ensureAlpha()
  const meta = await img.metadata()
  if (fix.erase) {
    const e = fix.erase
    const w = Math.round(meta.width * e.w)
    const h = Math.round(meta.height * e.h)
    const rect = await sharp({ create: { width: w, height: h, channels: 4, background: '#ffffff' } }).png().toBuffer()
    img = sharp(await img.composite([{ input: rect, left: Math.round(meta.width * e.x), top: Math.round(meta.height * e.y), blend: 'dest-out' }]).png().toBuffer())
  }
  // delete floating specks: keep only pieces of the cut-out that are a real part of the subject
  const raw = await img.raw().toBuffer({ resolveWithObject: true })
  dropSpecks(raw.data, raw.info.width, raw.info.height, fix.minPiece ?? 0.02)
  img = sharp(raw.data, { raw: { width: raw.info.width, height: raw.info.height, channels: 4 } })
  let buf = await img.trim().png().toBuffer()
  if (fix.flop) buf = await sharp(buf).flop().png().toBuffer()
  if (fix.rotate) buf = await sharp(buf).rotate(fix.rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  buf = await sharp(buf).trim().png().toBuffer()
  const fitted = await sharp(buf).resize(box.fitW, box.fitH, { fit: 'inside', withoutEnlargement: false }).png().toBuffer()
  await sharp({ create: { width: box.w, height: box.h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: fitted, gravity: 'centre' }])
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(out)
}

fs.mkdirSync('public/fish', { recursive: true })
fs.mkdirSync('public/masala', { recursive: true })
for (const f of fs.readdirSync(fishDir).filter((n) => n.endsWith('.png'))) {
  const id = f.replace(/^fish-/, '').replace('.png', '')
  await normalize(`${fishDir}/${f}`, `public/fish/${id}.webp`, { w: 1200, h: 900, fitW: 1080, fitH: 720 }, fixes[id])
  console.log('fish', id)
}
for (const f of fs.readdirSync(masalaDir).filter((n) => n.endsWith('.png'))) {
  const id = f.replace(/^masala-/, '').replace('.png', '')
  await normalize(`${masalaDir}/${f}`, `public/masala/${id}.webp`, { w: 900, h: 900, fitW: 780, fitH: 780 })
  console.log('masala', id)
}
