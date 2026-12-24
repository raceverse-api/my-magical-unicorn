const CACHE_VERSION = 'rainbow-valley-v9-ux';
const APP_SHELL_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/ui/home-key-visual.jpg',
  './assets/ui/portrait-luna.png',
  './assets/ui/portrait-rosie.jpg',
  './assets/ui/portrait-starlight.jpg',
  './assets/ui/portrait-sunny.jpg',
  './assets/ui/portrait-rainbow.jpg',
  './assets/ui/portrait-barnaby.jpg',
  './assets/ui/portrait-ember.jpg',
  './assets/ui/portrait-clover.jpg',
  './assets/ui/portrait-mochi.jpg',
  './assets/ui/portrait-pip.jpg',
  './assets/backgrounds/title-valley.jpg',
  './assets/backgrounds/rainbow-valley-hub.jpg',
  './assets/backgrounds/spa-grotto.jpg',
  './assets/backgrounds/aalsmeer-village.jpg',
  './assets/backgrounds/cozy-stable.jpg',
  './assets/backgrounds/rainbow-castle.jpg',
  // V1.1 Interactive Valley Hub (Alternative C — Enchanted Exploration Map)
  './assets/valley-hub/valley-hub-world.jpg',
  './assets/valley-hub/landmark-salon.webp',
  './assets/valley-hub/landmark-salon-glow.webp',
  './assets/valley-hub/landmark-levels.webp',
  './assets/valley-hub/landmark-levels-glow.webp',
  './assets/valley-hub/landmark-castle.webp',
  './assets/valley-hub/landmark-castle-glow.webp',
  './assets/valley-hub/landmark-spa.webp',
  './assets/valley-hub/landmark-spa-glow.webp',
  './assets/valley-hub/landmark-stable.webp',
  './assets/valley-hub/landmark-stable-glow.webp',
  './assets/valley-hub/landmark-aalsmeer.webp',
  './assets/valley-hub/landmark-aalsmeer-glow.webp',
  './assets/valley-hub/landmark-minigames.webp',
  './assets/valley-hub/landmark-minigames-glow.webp',
  './assets/valley-hub/landmark-photo.webp',
  './assets/valley-hub/landmark-photo-glow.webp',
  './assets/valley-hub/landmark-garden.webp',
  './assets/valley-hub/landmark-garden-glow.webp',
  // Painterly Character Layers — Unicorns (Luna, Rosie, Starlight, Sunny, Rainbow)
  './assets/characters/luna/tail.png',
  './assets/characters/luna/tail-fluffy.png',
  './assets/characters/luna/tail-ribbon.png',
  './assets/characters/luna/tail-sparkle.png',
  './assets/characters/luna/torso.png',
  './assets/characters/luna/head.png',
  './assets/characters/luna/back-mane.png',
  './assets/characters/luna/back-mane-braided.png',
  './assets/characters/luna/back-mane-twinkle-waves.png',
  './assets/characters/luna/front-mane.png',
  './assets/characters/luna/front-mane-royal-curls.png',
  './assets/characters/luna/front-mane-starlight-fringe.png',
  './assets/characters/luna/front-mane-braided-crown.png',
  './assets/characters/luna/front-mane-twinkle-waves.png',
  './assets/characters/luna/leg-far-hind.png',
  './assets/characters/luna/leg-far-front.png',
  './assets/characters/luna/leg-near-hind.png',
  './assets/characters/luna/leg-near-front.png',
  './assets/characters/luna/ear-back.png',
  './assets/characters/luna/ear-front.png',
  './assets/characters/luna/horn.png',
  // Barnaby — Baby Dinosaur
  './assets/characters/barnaby/tail.png',
  './assets/characters/barnaby/torso.png',
  './assets/characters/barnaby/head.png',
  './assets/characters/barnaby/arm-far.png',
  './assets/characters/barnaby/leg-far.png',
  './assets/characters/barnaby/leg-near.png',
  './assets/characters/barnaby/arm-near.png',
  // Mochi — Baby Panda
  './assets/characters/mochi/tail.png',
  './assets/characters/mochi/torso.png',
  './assets/characters/mochi/head.png',
  './assets/characters/mochi/ear-back.png',
  './assets/characters/mochi/ear-front.png',
  './assets/characters/mochi/arm-far.png',
  './assets/characters/mochi/leg-far.png',
  './assets/characters/mochi/leg-near.png',
  './assets/characters/mochi/arm-near.png',
  // Ember — Baby Dragon
  './assets/characters/ember/tail.png',
  './assets/characters/ember/torso.png',
  './assets/characters/ember/head.png',
  './assets/characters/ember/wing-back.png',
  './assets/characters/ember/wing-front.png',
  './assets/characters/ember/arm-far.png',
  './assets/characters/ember/leg-far.png',
  './assets/characters/ember/leg-near.png',
  './assets/characters/ember/arm-near.png',
  // Clover — Bunny
  './assets/characters/clover/tail.png',
  './assets/characters/clover/torso.png',
  './assets/characters/clover/head.png',
  './assets/characters/clover/ear-back.png',
  './assets/characters/clover/ear-front.png',
  './assets/characters/clover/leg-far-hind.png',
  './assets/characters/clover/leg-far-front.png',
  './assets/characters/clover/leg-near-hind.png',
  './assets/characters/clover/leg-near-front.png',
  // Pip — Magical Kitten
  './assets/characters/pip/tail.png',
  './assets/characters/pip/torso.png',
  './assets/characters/pip/head.png',
  './assets/characters/pip/ear-back.png',
  './assets/characters/pip/ear-front.png',
  './assets/characters/pip/leg-far-hind.png',
  './assets/characters/pip/leg-far-front.png',
  './assets/characters/pip/leg-near-hind.png',
  './assets/characters/pip/leg-near-front.png',
  // Shared Painterly Accessories & Horn Decorations
  './assets/characters/accessories/flower-crown.png',
  './assets/characters/accessories/butterfly-bow.png',
  './assets/characters/accessories/star-clip.png',
  './assets/characters/accessories/pearl-ribbon-v2.png',
  './assets/characters/accessories/daisy-garland.png',
  './assets/characters/accessories/moon-locket.png',
  './assets/characters/accessories/rainbow-ribbon.png',
  './assets/characters/accessories/horn-charm.png',
  './assets/characters/accessories/horn-star-ring.png',
  './assets/characters/accessories/horn-crystal-sparkle.png',
  './assets/characters/accessories/woven-sun-hat.png',
  './assets/characters/accessories/strawberry-bow.png',
  './assets/characters/accessories/carrot-scarf.png',
  './assets/characters/accessories/golden-bell-collar.png',
  './assets/characters/accessories/cozy-knit-capelet.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL_URLS).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    }),
  );
});
