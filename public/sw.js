/* STHENOS service worker */
const VERSION = 'sthenos-v2'
const SHELL_CACHE = VERSION + '-shell'
const ASSET_CACHE = VERSION + '-assets'
const OFFLINE_URL = '/offline.html'

const PRECACHE = [
  '/',
  '/index.html',
  '/site.webmanifest',
  '/offline.html',
  '/brand/logo-mark.png',
  '/brand/logo-horizontal.png',
  '/brand/logo-badge-512.png',
  '/brand/favicon-32.png',
]

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE)
      await cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))
      self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

function isApiRequest(url) {
  return url.pathname.startsWith('/api/') || url.pathname.startsWith('/api')
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (isApiRequest(url)) return // never cache API/auth/private data

  // Hashed build assets: cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, ASSET_CACHE))
    return
  }

  // Images & fonts: cache-first
  if (/\.(png|jpg|jpeg|webp|svg|woff2?|ttf|otf)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE))
    return
  }

  // Navigations: network-first with timeout fallback
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request))
    return
  }

  // Default: network-first
  event.respondWith(networkFirst(request, SHELL_CACHE))
})

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached
  try {
    const response = await fetch(request)
    if (response && response.ok) cache.put(request, response.clone())
    return response
  } catch (e) {
    return cached || Response.error()
  }
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request)
    if (response && response.ok) cache.put(request, response.clone())
    return response
  } catch (e) {
    const cached = await cache.match(request)
    if (cached) return cached
    throw e
  }
}

async function networkFirstNavigation(request) {
  const url = new URL(request.url)
  const cache = await caches.open(SHELL_CACHE)
  const privatePath = /^\/(dashboard|today|progress|my-programs|community|orders|coach|admin|checkout)(\/|$)/.test(url.pathname)
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000)
    const response = await fetch(request, { signal: controller.signal })
    clearTimeout(timeoutId)
    if (response && response.ok && !privatePath) cache.put(request, response.clone())
    return response
  } catch (e) {
    if (privatePath) {
      const fallback = await cache.match(OFFLINE_URL)
      if (fallback) return fallback
      return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
    }
    const cached = await cache.match(request)
    if (cached) return cached
    const fallback = await cache.match(OFFLINE_URL)
    if (fallback) return fallback
    const shell = await cache.match('/index.html')
    if (shell) return shell
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
  }
}
