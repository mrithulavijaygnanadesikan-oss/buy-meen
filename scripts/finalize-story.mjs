// Turns the 4x AI-upscaled story photos (Real-ESRGAN) into web-ready WebP files in public/story/.
// Usage: node scripts/finalize-story.mjs <folder with the upscaled PNGs>
import sharp from 'sharp'
import fs from 'node:fs'

const dir = process.argv[2]
const widths = {
  'net-mending': 1600,
  'net-sorting': 1400,
  'at-sea': 1800,
  'hauling-ashore': 2000,
  'carrying-man': 1600,
  'carrying-couple': 1400,
  'market-women': 2000,
}
fs.mkdirSync('public/story', { recursive: true })
for (const [name, width] of Object.entries(widths)) {
  const info = await sharp(`${dir}/${name}.png`)
    .resize({ width, withoutEnlargement: true, kernel: 'lanczos3' })
    .webp({ quality: 84 })
    .toFile(`public/story/${name}.webp`)
  console.log(name, info.width + 'x' + info.height)
}
