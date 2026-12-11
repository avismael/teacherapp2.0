/*
 * Service worker de TeacherApp.
 *
 * Regla que no se negocia: NUNCA se cachean respuestas de la API. Son datos de
 * estudiantes y no deben quedar en el almacenamiento del navegador después de
 * cerrar sesión. Solo se cachean archivos estáticos del propio origen.
 */
const VERSION = 'teacherapp-v1'
const SHELL = `shell-${VERSION}`
const ASSETS = `assets-${VERSION}`
const SHELL_FILES = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL)
      .then(cache => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => !key.endsWith(VERSION)).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

/** Rutas que jamás se sirven desde caché. */
function isPrivate(url) {
  return url.pathname.startsWith('/api/')
    || url.pathname.startsWith('/admin/')
    || url.pathname.startsWith('/static/')
    || url.pathname === '/healthz'
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || isPrivate(url)) return

  // Navegación: red primero para no quedar con una versión vieja de la app.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone()
          caches.open(SHELL).then(cache => cache.put('/', copy)).catch(() => {})
          return response
        })
        .catch(() => caches.match('/'))
    )
    return
  }

  // Estáticos: se sirve la copia y se refresca en segundo plano.
  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(ASSETS).then(cache => cache.put(request, copy)).catch(() => {})
          }
          return response
        })
        .catch(() => cached)
      return cached ?? network
    })
  )
})
