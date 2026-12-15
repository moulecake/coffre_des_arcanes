// ============================================================
// CIEL — nuit étoilée allégée + « Mode optimisé » (v2.a3.39). Partagé par le Coffre et le Clicker.
// Chargé juste après channel.js (script classique, non différé) : la classe html.perf-lite est posée AVANT le premier rendu.
//  - Nuit étoilée : 80 étoiles dessinées UNE fois dans 5 calques <canvas> ; chaque calque scintille en opacité seule
//    (animation gérée par le compositeur : 5 animations au lieu de 80, aucun recalcul de style par image).
//    Positions gardées en fractions : un redimensionnement redessine sans déplacer le ciel. Couleur PTU / Bêta conservée.
//  - Mode optimisé (préférence « perf » de coffre-prefs, partagée Coffre/Clicker) : étoiles figées, plus aucun flou
//    d'arrière-plan, animations décoratives coupées (règles html.perf-lite dans style.css et clicker/style.css).
//  - Proposition automatique : si l'appli tourne sous 30 images/s sur deux mesures de suite (seuil bas : un appareil bridé à 30 i/s en économie d'énergie n'est pas dérangé), une carte propose le mode (une seule fois).
// ============================================================
(function () {
  var R = document.documentElement, KEY = CHANNEL.lsk('coffre-prefs'), N = 80, L = 5;
  function prefs() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setP(k, v) { var p = prefs(); p[k] = v; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function lite() { return prefs().perf === true; }
  R.classList.toggle('perf-lite', lite());

  // ---- styles propres au ciel et à la carte de proposition (une seule source pour les deux pages) ----
  var css = '' +
    '.stars canvas{position:absolute;inset:0;width:100%;height:100%;opacity:var(--o,.4);animation:cielTw var(--d,4s) ease-in-out infinite var(--dl,0s);will-change:opacity}' +
    '@keyframes cielTw{0%,100%{opacity:.1}50%{opacity:.75}}' +
    'html.ciel-off .stars canvas{animation-play-state:paused}' +
    'html.perf-lite .stars canvas{animation:none;will-change:auto}' +
    '@media(prefers-reduced-motion:reduce){.stars canvas{animation:none}}' +
    '#ciel-prop{position:fixed;left:50%;bottom:18px;z-index:9400;display:flex;gap:12px;align-items:center;width:min(420px,calc(100vw - 24px));padding:12px 14px;border-radius:16px;' +
      'background:linear-gradient(160deg,rgba(30,22,48,.97),rgba(11,15,25,.97));border:1px solid rgba(212,175,55,.42);box-shadow:0 12px 40px rgba(0,0,0,.55),0 0 26px rgba(139,92,246,.18),inset 0 1px 0 rgba(255,255,255,.06);' +
      'color:#e2e8f0;font:13px Inter,sans-serif;transform:translate(-50%,0);animation:cielIn .45s cubic-bezier(.2,.9,.3,1.2)}' +
    '@keyframes cielIn{from{opacity:0;transform:translate(-50%,24px)}}' +
    '#ciel-prop svg{flex:none;width:44px;height:44px;overflow:visible;filter:drop-shadow(0 0 8px rgba(212,175,55,.35))}' +
    '#ciel-prop .cp-t{flex:1;min-width:0;line-height:1.35}#ciel-prop b{display:block;font:600 13.5px Cinzel,serif;color:#f5d98a;letter-spacing:.02em}#ciel-prop small{color:#94a3b8;font-size:11.5px}' +
    '#ciel-prop .cp-b{display:flex;flex-direction:column;gap:6px;flex:none}' +
    '#ciel-prop button{font:600 12px Inter,sans-serif;padding:7px 12px;border-radius:10px;cursor:pointer;border:1px solid rgba(212,175,55,.5);transition:transform .15s,box-shadow .15s}' +
    '#ciel-prop .cp-ok{color:#1a1230;background:linear-gradient(135deg,#fff1b0,#d4af37 55%,#a07a22);box-shadow:0 2px 12px rgba(212,175,55,.35)}' +
    '#ciel-prop .cp-no{color:#cbd5e1;background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.14)}' +
    '#ciel-prop button:hover,#ciel-prop button:focus-visible{transform:translateY(-1px);outline:0;box-shadow:0 4px 16px rgba(212,175,55,.35)}' +
    '#ciel-prop .cp-s{animation:cielSp 2.4s ease-in-out infinite}#ciel-prop .cp-s2{animation-delay:-1.2s}@keyframes cielSp{50%{opacity:.25}}' +
    '@media(prefers-reduced-motion:reduce){#ciel-prop,#ciel-prop .cp-s{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || R).appendChild(st);

  // ---- nuit étoilée ----
  var box = null, cvs = [], stars = [], drawT = 0, mo = null;
  function color() { return R.classList.contains('ptu') || R.getAttribute('data-bg') === 'beta' ? 'ptu' : 'w'; }
  function draw() {
    if (!box) return;
    var w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), c = color();
    cvs.forEach(function (cv, l) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      if (c === 'ptu') { x.fillStyle = '#ffb866'; x.shadowColor = 'rgba(249,115,22,.6)'; x.shadowBlur = 6 * dpr; } else { x.fillStyle = '#fff'; x.shadowBlur = 0; }
      stars.forEach(function (s) { if (s.l !== l) return; x.globalAlpha = s.a; x.beginPath(); x.arc(s.x * w, s.y * h, s.r, 0, 6.2832); x.fill(); });
    });
  }
  function init() {
    if (box) return; box = document.getElementById('stars'); if (!box) return;
    box.textContent = '';
    for (var i = 0; i < N; i++) stars.push({ x: Math.random(), y: Math.random(), r: (Math.random() * 2 + 1) / 2, a: .6 + Math.random() * .4, l: i % L });
    for (var l = 0; l < L; l++) {
      var cv = document.createElement('canvas'), d = 2.4 + l * .8 + Math.random() * .5;
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = '--d:' + d.toFixed(2) + 's;--dl:' + (-Math.random() * d).toFixed(2) + 's;--o:' + (.25 + l * .09).toFixed(2);
      box.appendChild(cv); cvs.push(cv);
    }
    draw();
    var lw = innerWidth, lh = innerHeight;
    addEventListener('resize', function () {           // barre d'adresse mobile : petite variation de hauteur → on ne redessine pas
      clearTimeout(drawT); drawT = setTimeout(function () { if (innerWidth !== lw || Math.abs(innerHeight - lh) > 120) { lw = innerWidth; lh = innerHeight; draw(); } }, 250);
    });
    var last = color();
    mo = new MutationObserver(function () { var c = color(); if (c !== last) { last = c; draw(); } });
    mo.observe(R, { attributes: true, attributeFilter: ['class', 'data-bg'] });
  }
  document.addEventListener('visibilitychange', function () { R.classList.toggle('ciel-off', document.hidden); });

  // ---- animations hors écran : les sections observées reçoivent .ciel-hors (les règles CSS de chaque page décident quoi mettre en pause) ----
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('ciel-hors', !e.isIntersecting); }); }) : null;
  function watch(sel) { if (!io) return; document.querySelectorAll(sel).forEach(function (el) { io.observe(el); }); }

  // ---- Mode optimisé ----
  var subs = [];
  function setLite(on) {
    on = !!on; setP('perf', on); R.classList.toggle('perf-lite', on);
    subs.forEach(function (f) { try { f(on); } catch (e) {} });
  }
  addEventListener('storage', function (ev) { if (ev.key === KEY) { var on = lite(); if (on !== R.classList.contains('perf-lite')) { R.classList.toggle('perf-lite', on); subs.forEach(function (f) { try { f(on); } catch (e) {} }); } } });

  // ---- proposition automatique (deux mesures de 3 s sous 30 images/s, page visible) ----
  function measure(ms, cb) {
    if (document.hidden) return cb(null);
    var f = 0, t0 = 0; function s(t) { if (!t0) t0 = t; f++; if (t - t0 < ms) requestAnimationFrame(s); else cb(document.hidden ? null : f * 1000 / (t - t0)); }
    requestAnimationFrame(s);
  }
  function propose() {
    if (document.getElementById('ciel-prop')) return;
    var d = document.createElement('div'); d.id = 'ciel-prop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Proposition du Mode optimisé');
    d.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><defs><linearGradient id="cpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".55" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a1d"/></linearGradient>' +
      '<radialGradient id="cph"><stop offset="0" stop-color="rgba(139,92,246,.45)"/><stop offset="1" stop-color="rgba(139,92,246,0)"/></radialGradient></defs>' +
      '<circle cx="22" cy="22" r="21" fill="url(#cph)"/><circle cx="22" cy="22" r="16.5" fill="rgba(13,17,28,.6)" stroke="rgba(212,175,55,.45)" stroke-width=".9"/>' +
      '<circle cx="22" cy="22" r="13.6" fill="none" stroke="rgba(196,181,253,.3)" stroke-width=".7" stroke-dasharray="1.4 2.4"/>' +
      '<path d="M25.5 11.5a10.5 10.5 0 1 0 7 17.4 8.6 8.6 0 1 1-7-17.4z" fill="url(#cpg)" stroke="#5b3f0c" stroke-width=".7"/>' +
      '<path class="cp-s" d="M30 12l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#fff7d6"/><path class="cp-s cp-s2" d="M33.5 21l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#a5f3fc"/>' +
      '<path d="M29.6 28.2l-3.4 5h2.6l-1.4 4.6 4.6-6h-2.7l1.6-3.6z" fill="#38bdf8" stroke="#0c4a6e" stroke-width=".5" stroke-linejoin="round"/></svg>' +
      '<div class="cp-t"><b>Ton appareil peine un peu</b><small>Le Mode optimisé fige le ciel et retire les flous pour un jeu plus fluide. Réglable dans les Options.</small></div>' +
      '<div class="cp-b"><button class="cp-ok" type="button">Activer</button><button class="cp-no" type="button">Non merci</button></div>';
    document.body.appendChild(d);
    d.querySelector('.cp-ok').onclick = function () { setLite(true); d.remove(); };
    d.querySelector('.cp-no').onclick = function () { d.remove(); };
    setP('perfAsk', 1);
  }
  function autoCheck() {
    if (lite() || prefs().perfAsk) return;
    measure(3000, function (a) { if (a == null || a >= 30) return; setTimeout(function () { measure(3000, function (b) { if (b != null && b < 30 && !lite()) propose(); }); }, 1500); });
  }

  function boot() { init(); setTimeout(autoCheck, 7000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.Ciel = { init: init, lite: lite, setLite: setLite, onLite: function (f) { subs.push(f); }, watch: watch, propose: propose };
})();
