// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
import { readdirSync, rmSync, statSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') && name !== '.well-known' || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

const dist = new URL('../dist', import.meta.url).pathname
clean(dist)

// The worker bundle keeps a `//# sourceMappingURL=...` comment after its .map
// file is removed, and `wrangler deploy` then fails with "Invalid source map
// path". Strip the comment so a clean build deploys.
const bundle = join(dist, 'sthenos', 'index.js')
try {
  const code = readFileSync(bundle, 'utf8')
  writeFileSync(bundle, code.replace(/\n?\/\/# sourceMappingURL=[^\n]*/g, ''))
} catch {
  // Bundle missing: nothing to strip.
}
