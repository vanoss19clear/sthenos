import sharp from 'sharp'
const jobs = [
  ['public/images/sthenos/hero-src.png', 'public/images/sthenos/hero.jpg', 1600, 72],
  ['public/images/sthenos/coach-karim.jpg', 'public/images/sthenos/coach-karim.jpg', 700, 80],
  ['public/images/sthenos/coach-adam-src.png', 'public/images/sthenos/coach-adam.jpg', 700, 80],
  ['public/images/sthenos/coach-lina-src.png', 'public/images/sthenos/coach-lina.jpg', 700, 80],
]
for (const [src, out, width, quality] of jobs) {
  try {
    await sharp(src).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality, mozjpeg: true }).toFile(out + '.tmp')
    const { renameSync } = await import('node:fs')
    renameSync(out + '.tmp', out)
    console.log('ok', out)
  } catch (error) {
    console.log('skip', src, error.message)
  }
}
