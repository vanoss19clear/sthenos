// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

clean(new URL('../dist', import.meta.url).pathname)

// Wrangler rejects a deploy when the bundle points at a missing source map.
// Strip the trailing sourceMappingURL comment from the worker bundle.
const bundle = new URL('../dist/sthenos/index.js', import.meta.url)
try {
  const text = readFileSync(bundle, 'utf8')
  const cleaned = text.replace(/\/\/# sourceMappingURL=[^\n]*/g, '').replace(/\n{3,}/g, '\n\n')
  writeFileSync(bundle, cleaned)
} catch {
  // Worker bundle not present; nothing to do.
}
