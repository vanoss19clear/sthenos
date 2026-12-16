import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'

import { authContext } from './auth'
import { ensureDb, type Env } from './db'
import { athleteRoutes, authRoutes } from './routes/account'
import { identityRoutes } from './routes/identity'
import { adminRoutes } from './routes/admin'
import { coachRoutes } from './routes/coach'
import { publicRoutes } from './routes/public'

const app = new Hono<{ Bindings: Env }>()

const ALLOWED_ORIGINS = new Set([
  'https://sthenos.sthenos.workers.dev',
  'https://sthenos.freebuff.site',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'ionic://localhost',
])

app.use('/api/*', cors({
  origin: (origin) => (origin && ALLOWED_ORIGINS.has(origin) ? origin : null),
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Type'],
  maxAge: 86400,
}))

app.use('/api/*', async (c, next) => {
  const db = c.env?.DB
  if (db) await ensureDb(db)
  await next()
})

app.use('/api/*', authContext)

const smallBody = bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) })
const receiptBody = bodyLimit({ maxSize: 4 * 1024 * 1024, onError: (c) => c.json({ error: 'This receipt is too large. Use an image under 3 MB.' }, 413) })

app.use('/api/*', async (c, next) => {
  if (c.req.path.startsWith('/api/orders') || c.req.path === '/api/coach/subscriptions') return receiptBody(c, next)
  return smallBody(c, next)
})

app.route('/api/auth', authRoutes)
app.route('/api/auth', identityRoutes)
app.route('/api', publicRoutes)
app.route('/api/me', athleteRoutes)
app.route('/api', coachRoutes)
app.route('/api/admin', adminRoutes)

app.get('/sitemap.xml', async (c) => {
  await ensureDb(c.env.DB)
  const origin = new URL(c.req.url).origin
  const [programs, exercises, articles, coaches, events] = await Promise.all([
    c.env.DB.prepare(`SELECT slug FROM programs`).all<{ slug: string }>(),
    c.env.DB.prepare(`SELECT slug FROM exercises`).all<{ slug: string }>(),
    c.env.DB.prepare(`SELECT slug FROM articles`).all<{ slug: string }>(),
    c.env.DB.prepare(`SELECT slug FROM coaches WHERE verified = 'approved'`).all<{ slug: string }>(),
    c.env.DB.prepare(`SELECT slug FROM events`).all<{ slug: string }>(),
  ])
  const pages = ['/', '/programs', '/exercises', '/coaches', '/events', '/blog', '/about', '/pricing', '/contact']
  const urls = [
    ...pages,
    ...programs.results.map((row) => `/programs/${row.slug}`),
    ...exercises.results.map((row) => `/exercises/${row.slug}`),
    ...articles.results.map((row) => `/blog/${row.slug}`),
    ...coaches.results.map((row) => `/coaches/${row.slug}`),
    ...events.results.map((row) => `/events/${row.slug}`),
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
    .join('\n')}\n</urlset>`
  return c.text(body, 200, { 'Content-Type': 'application/xml; charset=utf-8' })
})

app.get('/api/health', (c) => c.json({ ok: true, service: 'sthenos', time: new Date().toISOString() }))
app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.get('/.well-known/assetlinks.json', async (c) => {
  const asset = await c.env.ASSETS.fetch(c.req.raw)
  return new Response(asset.body, {
    status: asset.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
})

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
