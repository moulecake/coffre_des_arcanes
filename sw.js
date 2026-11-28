// Canal déduit de l'adresse (comme channel.js) : live = github.io/coffre_des_arcanes/ ; tout le reste = PTU. Les caches PTU portent le préfixe « ptu- » :
// le Cache Storage est PARTAGÉ par toute l'origine, chaque version ne doit donc jamais supprimer le cache de l'autre.
const IS_PTU = !(self.location.hostname === 'moulecake.github.io' && /^[/]coffre_des_arcanes[/]/.test(self.location.pathname));
const CACHE_PREFIX = IS_PTU ? 'ptu-arcane-vault-cache-' : 'arcane-vault-cache-';
const CACHE_NAME = CACHE_PREFIX + 'v2.3.1b';
// Chemin de base DÉDUIT de l'emplacement du Service Worker (scope) : aucun préfixe de dépôt écrit en dur
// → fonctionne à l'identique sur /coffre_des_arcanes/ (officiel) et /coffre_des_arcanes_dev/ (test) sans rien changer.
const BASE = self.registration.scope;                     // ex. https://moulecake.github.io/coffre_des_arcanes/
const IS_LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);   // Live Server : pas de cache (évite le code périmé)
const FILES_TO_CACHE = [
  BASE,
  BASE + 'index.html',
  BASE + 'style.css',
  BASE + 'script.js',
  BASE + 'data.js',
  BASE + 'patchnotes.js',
  BASE + 'nav.js',
  BASE + 'channel.js',
  BASE + 'clicker/',
  BASE + 'clicker/index.html',
  BASE + 'clicker/style.css',
  BASE + 'clicker/core.js',
  BASE + 'clicker/passives.js',
  BASE + 'clicker/progress.js',
  BASE + 'clicker/effects.js',
  BASE + 'clicker/stats.js',
  BASE + 'clicker/spells.js',
  BASE + 'clicker/academy.js',
  BASE + 'clicker/hud.js',
  BASE + 'android-chrome-192x192-v2.3.png',
  BASE + 'android-chrome-512x512-v2.3.png',
  BASE + 'apple-touch-icon-v2.3.png',
  BASE + 'favicon-32x32-v2.3.png',
  BASE + 'favicon-16x16-v2.3.png',
  BASE + 'favicon.ico'
];

self.addEventListener('install', event => {
  if (IS_LOCAL) { event.waitUntil(self.skipWaiting()); return; }
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        // On sécurise chaque ajout un par un pour éviter le crash global
        return Promise.all(
          FILES_TO_CACHE.map(url => {
            // cache:'reload' = on ignore le cache HTTP du navigateur (GitHub Pages : max-age=600) → jamais d'anciens fichiers rangés dans le nouveau cache
            return cache.add(new Request(url, { cache: 'reload' })).catch(err => {
              console.warn(`[Service Worker] Fichier introuvable ignoré du cache : ${url}`, err);
            });
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (IS_LOCAL || event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') return caches.match(BASE + 'index.html');
      });
    })
  );
});

// ============================================================
// NOTIFICATIONS PUSH (Firebase Cloud Messaging) — le serveur (GitHub Actions, scripts/send-push.js) envoie des messages « data » :
// { title, body, url, tag }. Rien n'est affiché si l'app est déjà ouverte et visible (le joueur est déjà là).
// ============================================================
self.addEventListener('push', event => {
  let p = {};
  try { p = event.data ? event.data.json() : {}; } catch (e) { p = {}; }
  const d = Object.assign({}, p.notification || {}, p.data || {});     // FCM enveloppe le contenu : on accepte les deux formes
  const title = d.title || 'Le Coffre des Arcanes';
  const options = {
    body: d.body || '',
    icon: BASE + 'android-chrome-192x192-v2.3.png',
    badge: BASE + 'android-chrome-192x192-v2.3.png',
    tag: d.tag || 'arcanes',                                          // une notification par type : pas d'empilement
    renotify: true,
    data: { url: d.url || BASE }
  };
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      if (list.some(c => c.visibilityState === 'visible')) return;    // joueur présent → pas de notification
      return self.registration.showNotification(title, options);
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  let url = (event.notification.data && event.notification.data.url) || BASE;
  try { const u = new URL(url, BASE); url = u.origin === self.location.origin && u.href.startsWith(BASE) ? u.href : BASE; } catch (e) { url = BASE; }   // v2.a3.33 : n'ouvre QUE des pages du Coffre
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) { if ('focus' in c) { return c.focus(); } }
      return self.clients.openWindow(url);
    })
  );
});
