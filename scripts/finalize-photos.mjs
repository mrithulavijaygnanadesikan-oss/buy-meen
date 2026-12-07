// Turns the 4x AI-upscaled PNGs (Real-ESRGAN) into web-ready WebP files in public/.
// Usage: node scripts/finalize-photos.mjs <folder with the upscaled PNGs>
import sharp from 'sharp'
const dir = process.argv[2]
const scenes = { 'sea-boats': 2400, 'shore-boats': 2400, 'market-lane': 2400, carry: 2400 }
const sellers = ['valliammal', 'kannagi', 'muniyamma', 'selvi', 'thaiyal', 'arumugam', 'pappathi']

for (const [name, width] of Object.entries(scenes)) {
  const out = `public/photos/${name === 'carry' ? 'beach-crab-carriers' : name}.webp`
  await sharp(`${dir}/${name}.png`).resize({ width, withoutEnlargement: true, kernel: 'lanczos3' }).webp({ quality: 84 }).toFile(out)
  console.log(out)
}
// sellers: whole photo, never cropped; long side capped so the file stays light
for (const name of sellers) {
  const out = `public/sellers/${name}.webp`
  await sharp(`${dir}/${name}.png`).resize({ width: 1800, height: 2200, fit: 'inside', withoutEnlargement: true, kernel: 'lanczos3' }).webp({ quality: 86 }).toFile(out)
  console.log(out)
}
