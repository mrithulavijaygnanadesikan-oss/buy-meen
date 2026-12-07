// One-off: converts the source photos into web-sized scene images and 4:5 seller portraits.
// Usage: node scripts/prepare-photos.mjs <folder holding 1.webp … 11.webp>
import sharp from 'sharp'
const dir = process.argv[2]
// [source, output, crop [left, top, width, height] | null]
const jobs = [
  ['4.webp', 'public/photos/sea-boats.webp', null],
  ['5.webp', 'public/photos/shore-boats.webp', null],
  // market lane: top 60px trimmed (removes the photographer's watermark strip)
  ['1.webp', 'public/photos/market-lane.webp', [0, 60, 719, 899]],
  ['2.webp', 'public/sellers/valliammal.webp', [0, 0, 682, 853]],
  ['8.webp', 'public/sellers/kannagi.webp', [60, 0, 612, 766]],
  ['11.webp', 'public/sellers/muniyamma.webp', [130, 0, 392, 490]], // right edge (watermark) excluded
  ['7.webp', 'public/sellers/selvi.webp', [0, 20, 736, 920]],
  ['10.webp', 'public/sellers/thaiyal.webp', [0, 50, 427, 534]],
  ['6.webp', 'public/sellers/arumugam.webp', [0, 110, 736, 920]],
  ['9.webp', 'public/sellers/pappathi.webp', [0, 120, 683, 854]],
]
for (const [file, out, box] of jobs) {
  let img = sharp(`${dir}/${file}`)
  const m = await img.metadata()
  if (box) img = img.extract({ left: box[0], top: box[1], width: box[2], height: box[3] })
  await img.webp({ quality: 88 }).toFile(out)
  console.log(file, `${m.width}x${m.height}`, '->', out)
}
