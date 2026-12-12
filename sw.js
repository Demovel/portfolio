// Cache only versioned portfolio assets, never HTML, CSS, or scripts.
const CACHE_NAME = 'portfolio-images-v2';
const LEGACY_CACHE_NAME = 'portfolio-v1';
const imageUrls = new Set([
  'zlata1.webp',
  'zlata1-tablet.webp',
  'zlata1-mobile.webp',
  'zlata1_1200.webp',
  'zlata1_1780_1.webp',
  'portfolio-icon.svg'
].map((path) => new URL(path, self.registration.scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(
    Array.from(imageUrls, (url) => new Request(url, { cache: 'reload' }))
  )));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.delete(LEGACY_CACHE_NAME));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode === 'navigate' ||
      request.destination !== 'image' || !imageUrls.has(request.url)) return;

  event.respondWith(fetch(request).catch(async (error) => {
    const cache = await caches.open(CACHE_NAME);
    const image = await cache.match(request);
    if (image) return image;
    throw error;
  }));
});
