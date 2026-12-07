// Prepares crisp PNG inputs (with watermark strips trimmed) for the AI upscaler.
// Usage: node scripts/make-upscale-inputs.mjs <folder with 1..11.webp> <output folder>
import sharp from 'sharp'
const [src, out] = process.argv.slice(2)
const jobs = [
  ['4.webp', 'sea-boats', null],
  ['5.webp', 'shore-boats', null],
  ['3.webp', 'carry', null],
  ['1.webp', 'market-lane', { left: 0, top: 60, width: 719, height: 899 }],
  ['2.webp', 'valliammal', null],
  ['8.webp', 'kannagi', null],
  ['11.webp', 'muniyamma', { left: 0, top: 0, width: 708, height: 490 }], // trims the watermark strip on the right
  ['7.webp', 'selvi', null],
  ['10.webp', 'thaiyal', null],
  ['6.webp', 'arumugam', null],
  ['9.webp', 'pappathi', null],
]
for (const [file, name, box] of jobs) {
  let img = sharp(`${src}/${file}`)
  if (box) img = img.extract(box)
  await img.png().toFile(`${out}/${name}.png`)
}
console.log('prepared', jobs.length)
