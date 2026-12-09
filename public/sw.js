const CACHE_NAME = 'tradepilot-static-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.add('/')))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith('tradepilot-static-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key)),
    )),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)

  if (
    request.method !== 'GET'
    || url.origin !== self.location.origin
    || url.pathname.startsWith('/api/')
    || request.headers.has('authorization')
  ) {
    return
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (!response.ok) return response
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, response.clone()))
          .catch((error) => {
            console.error('TradePilot static cache update failed:', error)
          })
          .then(() => response)
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached
        if (request.mode === 'navigate') {
          const appShell = await caches.match('/')
          if (appShell) return appShell
        }
        throw new Error('TradePilot offline cache miss.')
      }),
  )
})
