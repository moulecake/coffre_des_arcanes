// ============================================================
// MESURE D'AUDIENCE (v2.a3.67) — partagé par le Coffre, le Grimoire et les Donjons.
// Google Analytics (via Firebase) chargé UNIQUEMENT après un accord explicite (RGPD / CNIL) :
//  · bandeau à la 1re visite, « Refuser » aussi simple que « Accepter » ; rien n'est chargé avant le choix ;
//  · accord redemandé après 13 mois, refus après 6 mois ; retrait à tout moment (« Gérer mes choix » en pied de page, Options du Coffre) ;
//  · sans publicité : signaux Google et personnalisation publicitaire coupés, cookie _ga limité à 13 mois.
// Le canal (PTU / Live) est envoyé en propriété utilisateur « canal » pour séparer les deux dans les rapports.
// v2.a3.79 (fenêtre « Vos choix ») : DEUX accords séparés, jamais pré-cochés, dans la même fenêtre :
//  · « Mesure d'audience » (Google Analytics, inchangé) ;
//  · « Mon pseudo dans les annonces » : autorise l'Académie à citer le pseudo du joueur dans ses publications (records, palmarès).
//    Stocké localement (ca-annonces) et recopié par le Coffre dans players/{uid}.prefs (script.js, syncAnnonces). Refuser l'un n'empêche pas l'autre.
// ============================================================
(function () {
  'use strict';
  const CLE = 'ca-mesure', MOIS = 30 * 864e5, RACINE = (() => { try { return new URL('./', document.currentScript.src).href; } catch (e) { return './'; } })();
  const CFG = { apiKey: 'AIzaSyBkwZIkmAAuYtZpoVokvhZd5MYlTfkLyww', authDomain: 'coffre-des-arcanes.firebaseapp.com', projectId: 'coffre-des-arcanes',
    storageBucket: 'coffre-des-arcanes.firebasestorage.app', messagingSenderId: '905578088250', appId: '1:905578088250:web:38f331566593c3b485f203', measurementId: 'G-RP2P28DPKD' };
  const V = 'https://www.gstatic.com/firebasejs/13.2.0/';
  const lire = () => { try { const o = JSON.parse(localStorage.getItem(CLE) || 'null'); if (!o || (o.v !== 1 && o.v !== 0)) return null; if (Date.now() - (o.t || 0) > (o.v ? 13 : 6) * MOIS) return null; return o.v; } catch (e) { return null; } };
  const ecrire = v => { try { localStorage.setItem(CLE, JSON.stringify({ v, t: Date.now() })); } catch (e) {} };
  const CLE_A = 'ca-annonces';
  const lireA = () => { try { const o = JSON.parse(localStorage.getItem(CLE_A) || 'null'); if (!o || (o.v !== 1 && o.v !== 0)) return null; if (Date.now() - (o.t || 0) > 13 * MOIS) return null; return o.v; } catch (e) { return null; } };
  const ecrireA = v => { try { localStorage.setItem(CLE_A, JSON.stringify({ v, t: Date.now() })); } catch (e) {} };
  function choisirAnnonces(oui, silencieux) { ecrireA(oui ? 1 : 0); if (!silencieux) document.dispatchEvent(new CustomEvent('annonces', { detail: !!oui })); }
  let ga = null;

  async function demarrer() {
    if (ga) return;
    try {
      const [{ initializeApp, getApps }, A] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-analytics.js')]);
      if (!(await A.isSupported())) return;
      const app = getApps().find(a => a.name === 'mesure') || initializeApp(CFG, 'mesure');
      const an = A.initializeAnalytics(app, { config: { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 13 * 30 * 86400 } });
      A.setAnalyticsCollectionEnabled(an, true);
      A.setUserProperties(an, { canal: (window.CHANNEL && CHANNEL.ptu) ? 'ptu' : 'live' });
      ga = { A, an };
    } catch (e) { /* hors ligne ou bloqué par l'utilisateur : rien */ }
  }
  function effacerCookies() {
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => {
      [location.hostname, '.' + location.hostname, ''].forEach(d => { document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  function choisir(oui) {
    ecrire(oui ? 1 : 0); fermer();
    if (oui) demarrer();
    else { if (ga) try { ga.A.setAnalyticsCollectionEnabled(ga.an, false); } catch (e) {} effacerCookies(); }
    document.dispatchEvent(new CustomEvent('mesure', { detail: !!oui }));
  }
  function enSavoirPlus() {
    if (typeof window.openLegalModal === 'function') window.openLegalModal('confidentialite');
    else location.href = RACINE + '?legal=confidentialite';
  }

  let el = null;
  function fermer() { if (!el) return; el.classList.add('ms-out'); const x = el; el = null; setTimeout(() => x.remove(), 300); }
  function ouvrir() {
    if (el) return;
    const vG = lire(), vA = lireA();
    el = document.createElement('div'); el.className = 'ms-ban'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'ms-t'); el.setAttribute('aria-describedby', 'ms-d');
    el.innerHTML = '<svg class="ms-ic" viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ms-g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fde68a"/><stop offset=".55" stop-color="#c084fc"/><stop offset="1" stop-color="#4c1d95"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="17" fill="none" stroke="#c4b5fd" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1.5 2.5"/>' +
      '<path d="M5 20c4.2-6.4 9.2-9.6 15-9.6S30.8 13.6 35 20c-4.2 6.4-9.2 9.6-15 9.6S9.2 26.4 5 20z" fill="rgba(76,29,149,.35)" stroke="#c4b5fd" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle class="ms-iris" cx="20" cy="20" r="5.6" fill="url(#ms-g)"/><circle cx="18.2" cy="18.3" r="1.4" fill="#fff" fill-opacity=".85"/>' +
      '<path d="M20 4.5v2.4M20 33.1v2.4M6.8 8.8l1.6 1.6M31.6 29.6l1.6 1.6M33.2 8.8l-1.6 1.6M8.4 29.6l-1.6 1.6" stroke="#fde68a" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/></svg>' +
      '<div class="ms-tx"><b id="ms-t">Vos choix</b><p id="ms-d">Deux questions, chacune à part. Rien n\'est activé sans votre accord, et tout se change plus tard dans Menu › Options. <a href="javascript:void(0)" class="ms-plus">En savoir plus</a></p></div>' +
      '<div class="ms-choix">' +
        '<label class="ms-l"><span class="ms-lt"><b>Mesure d\'audience</b><small>Compter les visites de façon anonyme (Google Analytics) pour savoir quoi améliorer. Aucune publicité.</small></span>' +
          '<span class="ms-sw"><input type="checkbox" class="ms-cg"' + (vG === 1 ? ' checked' : '') + '><i></i></span></label>' +
        '<label class="ms-l"><span class="ms-lt"><b>Mon pseudo dans les annonces</b><small>L\'Académie peut citer votre pseudo dans ses publications (records, palmarès, remerciements) sur Discord et les réseaux.</small></span>' +
          '<span class="ms-sw"><input type="checkbox" class="ms-ca"' + (vA === 1 ? ' checked' : '') + '><i></i></span></label>' +
      '</div>' +
      '<div class="ms-bt"><button type="button" class="ms-non">Tout refuser</button><button type="button" class="ms-ok">Enregistrer</button><button type="button" class="ms-oui">Tout accepter</button></div>';
    document.body.appendChild(el);
    const valider = (g, a) => { choisirAnnonces(a); choisir(g); };
    el.querySelector('.ms-non').onclick = () => valider(false, false);
    el.querySelector('.ms-oui').onclick = () => valider(true, true);
    el.querySelector('.ms-ok').onclick = () => valider(el.querySelector('.ms-cg').checked, el.querySelector('.ms-ca').checked);
    el.querySelector('.ms-plus').onclick = enSavoirPlus;
  }

  const css = document.createElement('style');
  css.textContent =
    '.ms-ban{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));z-index:9500;transform:translateX(-50%);width:min(560px,calc(100% - 20px));display:grid;grid-template-columns:auto 1fr;gap:10px 14px;align-items:center;padding:14px 16px;border-radius:18px;' +
    'background:linear-gradient(160deg,rgba(30,20,58,.96),rgba(10,12,22,.97));border:1px solid rgba(196,181,253,.28);box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 0 1px rgba(253,230,138,.06) inset;color:#e5e7eb;font:12px/1.5 Inter,system-ui,sans-serif;animation:msIn .45s cubic-bezier(.2,.9,.2,1) both}' +
    '.ms-ban.ms-out{animation:msOut .3s ease-in both}' +
    '@keyframes msIn{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}@keyframes msOut{to{opacity:0;transform:translate(-50%,16px)}}' +
    '.ms-ic{width:40px;height:40px}.ms-iris{transform-origin:20px 20px;animation:msIris 4s ease-in-out infinite}@keyframes msIris{0%,100%{transform:scale(1)}50%{transform:scale(.82)}}' +
    '.ms-tx b{display:block;font:700 13px Cinzel,Georgia,serif;letter-spacing:.05em;color:#fde68a}.ms-tx p{margin:2px 0 0;color:#cbd5e1}.ms-tx a{color:#c4b5fd;text-decoration:underline;text-underline-offset:2px}' +
    '.ms-choix{grid-column:1/-1;display:grid;gap:8px;margin-top:4px}' +
    '.ms-l{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(196,181,253,.16);cursor:pointer}' +
    '.ms-lt b{display:block;font:600 12.5px Inter,system-ui,sans-serif;color:#f5f3ff}.ms-lt small{display:block;color:#a8b0c2;font-size:11.5px;line-height:1.45;margin-top:2px}' +
    '.ms-sw{position:relative;flex:none;width:42px;height:24px}.ms-sw input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}' +
    '.ms-sw i{position:absolute;inset:0;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(196,181,253,.3);transition:background .2s}' +
    '.ms-sw i::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#e5e7eb;transition:transform .2s cubic-bezier(.2,.9,.2,1)}' +
    '.ms-sw input:checked+i{background:linear-gradient(90deg,#7c3aed,#c084fc);border-color:#c4b5fd}.ms-sw input:checked+i::after{transform:translateX(18px);background:#fff}' +
    '.ms-sw input:focus-visible+i{outline:2px solid #fde68a;outline-offset:2px}' +
    '.ms-bt{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;margin-top:2px}' +
    '.ms-bt button{flex:1;max-width:150px;min-height:40px;padding:8px 14px;border-radius:12px;cursor:pointer;font:600 13px Inter,system-ui,sans-serif;color:#f5f3ff;background:rgba(255,255,255,.06);border:1px solid rgba(196,181,253,.4);transition:background .2s,border-color .2s}' +
    '.ms-bt button:hover,.ms-bt button:focus-visible{background:rgba(196,181,253,.16);border-color:#c4b5fd;outline:0}' +
    '.ms-bt .ms-oui{background:linear-gradient(180deg,rgba(192,132,252,.35),rgba(124,58,237,.3));border-color:#c4b5fd}' +
    '@media(max-width:420px){.ms-ban{grid-template-columns:1fr}.ms-ic{display:none}.ms-bt{grid-column:1;flex-wrap:wrap}.ms-bt button{max-width:none}}' +
    'html.perf-lite .ms-iris{animation:none}@media(prefers-reduced-motion:reduce){.ms-ban,.ms-ban.ms-out,.ms-iris{animation:none}}';
  document.head.appendChild(css);

  window.Mesure = { etat: lire, choisir, ouvrir, annonces: lireA, choisirAnnonces };
  const go = () => { const v = lire(); if (v === 1) demarrer(); if (v === null || lireA() === null) setTimeout(ouvrir, 1200); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
