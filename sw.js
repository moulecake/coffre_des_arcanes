// Canal déduit de l'adresse (comme channel.js) : live = github.io/coffre_des_arcanes/ ; tout le reste = PTU. Les caches PTU portent le préfixe « ptu- » :
// le Cache Storage est PARTAGÉ par toute l'origine, chaque version ne doit donc jamais supprimer le cache de l'autre.
const IS_PTU = !(self.location.hostname === 'moulecake.github.io' && /^[/]coffre_des_arcanes[/]/.test(self.location.pathname));
const CACHE_PREFIX = IS_PTU ? 'ptu-arcane-vault-cache-' : 'arcane-vault-cache-';
const CACHE_NAME = CACHE_PREFIX + 'v2.4.0m';   // « f » : synchro entre appareils refaite (script.js, clicker/), sans changer CURRENT_VERSION : pas de cadeau ni de patchnote réaffiché
// Chemin de base DÉDUIT de l'emplacement du Service Worker (scope) : aucun préfixe de dépôt écrit en dur
// → fonctionne à l'identique sur /coffre_des_arcanes/ (officiel) et /coffre_des_arcanes_dev/ (test) sans rien changer.
const BASE = self.registration.scope;                     // ex. https://moulecake.github.io/coffre_des_arcanes/
const IS_LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);   // Live Server : pas de cache (évite le code périmé)
const FILES_TO_CACHE = [
  BASE,
  BASE + 'index.html',
  BASE + 'style.css',
  BASE + 'script.js',
  BASE + 'data/objets.js',          // v2.a3.38 : catalogue Objets MCC (remplace data.js)
  BASE + 'carte-objet.js',
  BASE + 'patchnotes.js',
  BASE + 'nav.js',
  BASE + 'channel.js',
  BASE + 'mesure.js',               // v2.a3.67 : mesure d'audience (avec accord)
  BASE + 'ciel.js',                 // v2.a3.39 : nuit étoilée allégée + Mode optimisé
  BASE + 'ferme.html',
  BASE + 'clicker/',
  BASE + 'clicker/index.html',
  BASE + 'clicker/style.css',
  BASE + 'clicker/core.js',
  BASE + 'clicker/tuto.js',
  BASE + 'clicker/passives.js',
  BASE + 'clicker/progress.js',
  BASE + 'clicker/effects.js',
  BASE + 'clicker/stats.js',
  BASE + 'clicker/spells.js',
  BASE + 'clicker/academy.js',
  BASE + 'clicker/hud.js',
  BASE + 'donjons/',                // v2.a3.40 : Donjons (page réelle)
  BASE + 'donjons/index.html',
  BASE + 'donjons/moteur.js',
  BASE + 'donjons/bestiaire.js',
  BASE + 'donjons/contenu-s01.js',
  BASE + 'donjons/donjon.js',
  BASE + 'donjons/glyphes.js',
  BASE + 'donjons/fosse.js',
  BASE + 'donjons/musique.js',           // moteur musical (expéditions)
  BASE + 'donjons/etats.js',             // v2.a3.53 : moteur d'états (saignement, brûlure…)
  BASE + 'donjons/registre.js',          // Défis 3b : Registre de la Tour             // Défis : La Fosse
  BASE + 'donjons/arene.js',             // v2.a3.55 : l'Arène (duels)
  BASE + 'donjons/apparences.js',        // v2.a3.54 : apparences (dé, bannière, titre)
  BASE + 'donjons/defis.js',             // v2.a3.44 : Défis (L'Antre)
  BASE + 'donjons/data.js',
  BASE + 'donjons/cloud.js',
  BASE + 'donjons/app.js',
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
    caches.keys().then(keys => {
      // Passage depuis une 2.0 à 2.3 : leur service servait la page depuis le cache ; elle se retrouvait avec les scripts neufs (page cassée).
      // Les pages ouvertes sont donc rechargées UNE fois. Ne pas attendre navigate() : il attend lui-même la fin de l'activation.
      const ancien = keys.some(k => k.startsWith(CACHE_PREFIX + 'v2.') && /-v2[.][0-3][.]/.test(k));
      return Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))
        .then(() => self.clients.claim())
        .then(() => ancien ? self.clients.matchAll({ type: 'window' }) : [])
        .then(list => { list.forEach(c => { c.navigate(c.url).catch(() => {}); }); });
    })
  );
});

self.addEventListener('fetch', event => {
  if (IS_LOCAL || event.request.method !== 'GET') return;
  event.respondWith(
    // v2.a3.45 : les PAGES (navigation) passent d'abord par le réseau : une page neuve charge ses scripts neufs. Avant, une page ancienne
    // servie depuis le cache pouvait se retrouver avec un script déjà rafraîchi (mélange de versions : onglet Défis vide en 2.a3.44).
    event.request.mode === 'navigate' && event.request.url.startsWith(BASE)
      ? fetch(event.request, { cache: 'no-cache' }).then(r => { if (r && r.ok && r.type === 'basic') { const c = r.clone(); caches.open(CACHE_NAME).then(ca => ca.put(event.request, c)); } return r; })
          .catch(() => caches.match(event.request).then(c => c || caches.match(BASE + 'index.html')))
      : caches.match(event.request).then(cached => {
      // v2.a3.43 : « cache puis mise à jour en arrière-plan » pour les fichiers de l'appli (même origine) : réponse immédiate depuis le cache,
      // puis copie fraîche rangée pour la prochaine ouverture. Sans ça, un fichier encore ancien sur le CDN de GitHub Pages au moment de
      // l'installation (ex. app.js de la 2.a3.42) restait figé jusqu'à la version suivante.
      if (cached) {
        if (event.request.url.startsWith(BASE) && !event.request.url.startsWith(BASE + 'data/svg/'))
          event.waitUntil(fetch(event.request, { cache: 'no-cache' }).then(r => { if (r && r.ok && r.type === 'basic') return caches.open(CACHE_NAME).then(ca => ca.put(event.request, r)); }).catch(() => {}));
        return cached;
      }
      // v2.a3.38 : dessins d'objets (data/svg/obj-NNNN.svg) mis en cache au fil de l'eau, à la 1re ouverture de leur carte
      if (event.request.url.startsWith(BASE + 'data/svg/')) return fetch(event.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE_NAME).then(ca => ca.put(event.request, c)); } return r; });
      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') return caches.match(BASE + 'index.html');
      });
    }));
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
