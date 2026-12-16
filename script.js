// ============================================================
// DEMO DATA — Remplacez par votre fichier data.js
// ============================================================


// ============================================================
// VERSIONING — Changer CURRENT_VERSION (avec CACHE_NAME de sw.js) offre MAX_KEYS clés une seule fois à chaque joueur.
// Aucun reset d'inventaire, jamais (comptes Google/Firebase en production).
// ============================================================
// Adresse propre : on masque « index.html » dans la barre d'adresse (affichage seulement).
if (/index\.html$/.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash);
const CURRENT_VERSION = "2.4.0";
document.querySelectorAll('[id="app-version"]').forEach(e => { e.textContent = CURRENT_VERSION; });   // 2 pieds de page (accueil + app)

// DROP RATES — C:40 | PC:25 | R:20 | TR:8 | L:5 | A:2
const DROP_RATES = { C:40, PC:25, R:20, TR:8, L:5, A:2 };
// Ordre de fallback si pool vide (du plus rare vers le plus commun)
const RARITY_FALLBACK = ['A','L','TR','R','PC','C'];

const MAX_KEYS = 3;
const REGEN_MS = 4 * 60 * 60 * 1000;
const FRAGS_PER_KEY = 5;
const LSKEY = CHANNEL.lsk('arcane-vault');


// ============================================================
// PRÉFÉRENCES (appareil) — partagées avec le Clicker : clé localStorage « coffre-prefs »
// ============================================================
const PREFS_KEY = CHANNEL.lsk('coffre-prefs');
function getPrefs(){ try{ return Object.assign({sound:true, vibe:true}, JSON.parse(localStorage.getItem(PREFS_KEY)||'{}')); }catch(e){ return {sound:true, vibe:true}; } }
function setPref(k, v){ const p=getPrefs(); p[k]=!!v; try{ localStorage.setItem(PREFS_KEY, JSON.stringify(p)); }catch(e){} }
const soundOn = () => getPrefs().sound !== false;
function openOptionsModal(){
  const p=getPrefs(); document.getElementById('opt-sound').checked=p.sound!==false; document.getElementById('opt-vibe').checked=p.vibe!==false;
  document.getElementById('opt-push').checked=p.push!==false && ('Notification' in window) && Notification.permission==='granted';
  const op=document.getElementById('opt-perf'); if(op) op.checked=!!(window.Ciel&&Ciel.lite());
  const om=document.getElementById('opt-mesure'); if(om) om.checked=!!(window.Mesure&&Mesure.etat()===1);   // v2.a3.67
  const oa=document.getElementById('opt-annonces'); if(oa) oa.checked=!!(window.Mesure&&Mesure.annonces&&Mesure.annonces()===1);   // fenêtre « Vos choix »   // v2.a3.39 : Mode optimisé (ciel.js)
  document.getElementById('options-modal').style.display='flex';
}
function closeOptionsModal(){ document.getElementById('options-modal').style.display='none'; }

// ============================================================
// WEB AUDIO API
// ============================================================
let audioCtx = null;
function getAudioCtx(){ if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)(); return audioCtx; }

let shakeInterval = null;
function playClickSound(){
  if(!soundOn()) return;
  // Tension croissante : clics de plus en plus rapides
  try{
    const ctx = getAudioCtx();
    let t = ctx.currentTime;
    let interval = 0.22;
    for(let i=0;i<8;i++){
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type='square'; o.frequency.value=120+i*15;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.08,t+0.01); g.gain.linearRampToValueAtTime(0,t+0.05);
      o.start(t); o.stop(t+0.06);
      t += interval;
      interval = Math.max(0.06, interval*0.78);
    }
  }catch(e){}
}

function playImpactSound(){
  if(!soundOn()) return;
  try{
    const ctx = getAudioCtx();
    const t = ctx.currentTime;
    // Sub-bass thump
    const o=ctx.createOscillator(), g=ctx.createGain();
    const dist=ctx.createWaveShaper();
    const curve=new Float32Array(256);
    for(let i=0;i<256;i++){ const x=i*2/256-1; curve[i]=x*(Math.PI+400)/(Math.PI+400*Math.abs(x)); }
    dist.curve=curve;
    o.connect(dist); dist.connect(g); g.connect(ctx.destination);
    o.type='sine'; o.frequency.setValueAtTime(80,t); o.frequency.exponentialRampToValueAtTime(20,t+0.4);
    g.gain.setValueAtTime(0.9,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.4);
    o.start(t); o.stop(t+0.5);
    // Crack noise
    const buf=ctx.createBuffer(1,ctx.sampleRate*0.1,ctx.sampleRate);
    const d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1);
    const src=ctx.createBufferSource(), gn=ctx.createGain();
    src.buffer=buf; gn.gain.setValueAtTime(0.4,t); gn.gain.exponentialRampToValueAtTime(0.001,t+0.08);
    src.connect(gn); gn.connect(ctx.destination);
    src.start(t);
  }catch(e){}
}

function playRevealSound(rarity){
  if(!soundOn()) return;
  try{
    const ctx = getAudioCtx();
    let t = ctx.currentTime + 0.05;
    const isHighTier = rarity==='L'||rarity==='A';
    // Arpège ascendant, plus complexe pour L/A
    const scales = {
      C:[261,330,392], PC:[261,330,392,523], R:[293,370,440,587],
      TR:[311,415,523,622,830], L:[329,415,523,659,830,1046,1319], A:[277,370,466,587,740,932,1175,1480]
    };
    const notes = scales[rarity]||scales['C'];
    notes.forEach((freq,i)=>{
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = isHighTier ? 'sine' : 'triangle';
      o.frequency.value=freq;
      const delay = i*0.08*(isHighTier?0.9:1);
      g.gain.setValueAtTime(0,t+delay);
      g.gain.linearRampToValueAtTime(isHighTier?0.18:0.12,t+delay+0.02);
      g.gain.exponentialRampToValueAtTime(0.001,t+delay+(isHighTier?0.8:0.5));
      o.start(t+delay); o.stop(t+delay+(isHighTier?0.9:0.6));
    });
    // Pour A: harmonie supplémentaire
    if(rarity==='A'){
      setTimeout(()=>{
        try{
          const ctx2=getAudioCtx(), t2=ctx2.currentTime+0.1;
          [277,554,1108].forEach((f,i)=>{
            const o=ctx2.createOscillator(),g=ctx2.createGain();
            o.connect(g);g.connect(ctx2.destination);
            o.type='sine';o.frequency.value=f;
            g.gain.setValueAtTime(0,t2+i*0.1);
            g.gain.linearRampToValueAtTime(0.1,t2+i*0.1+0.03);
            g.gain.exponentialRampToValueAtTime(0.001,t2+i*0.1+1.2);
            o.start(t2+i*0.1);o.stop(t2+i*0.1+1.3);
          });
        }catch(e){}
      },400);
    }
  }catch(e){}
}

// ============================================================
// STATE
// ============================================================
let state = {
  version: CURRENT_VERSION,
  keys: MAX_KEYS,
  lastRegen: Date.now(),
  inventory: {},
  chestsOpened: 0,       // compteur de coffres ouverts (depuis v2.a2.10) — enregistré dans le Firestore avec le reste de `state`
  fragments: 0,
  rgn: 0,                // clés reçues par la recharge, au total (v2.a3.80, voir fusionCles)
 pseudo: ''           // ← AJOUT
};

// ============================================================
// INVENTAIRE COMPACT (stockage localStorage + Firestore)
// En mémoire, l'inventaire garde les clés « Nom|lien|Type|Rareté » (tout le code existant reste inchangé).
// À l'enregistrement, chaque clé est remplacée par un identifiant court = paramètre « vf= » du lien (ex. amulette-de-cicatrisation).
// À la lecture, identifiants ET anciennes clés longues sont acceptés → migration automatique, sans perte.
// Sécurités : un identifiant absent ou en double dans data.js n'est PAS compacté (clé longue conservée) ; si data.js n'est pas chargé, rien n'est converti.
// BASCULE OBJETS MCC (v2.a3.38) : le catalogue vient de data/objets.js (OBJETS, ids stables obj-NNNN). data.js n'est plus chargé.
//  • En mémoire, la clé reste « Nom|#obj-NNNN|Type|Rareté » (même forme qu'avant : le reste du code est inchangé).
//  • Enregistré : obj-NNNN. Relu : obj-NNNN, ancien slug aidedd (table OBJETS_ALIAS via objetDeSlug), ancienne clé longue (slug du lien vf=),
//    repère « x|#|Objet inconnu|C » (créé par une ancienne version de l'appli). Un identifiant inconnu est GARDÉ tel quel, jamais supprimé.
// Contrôle sur les vraies données avant toute bascule : node scripts/check-migration-objets.js <sauvegarde>
// ============================================================
const TYPE_LABEL = { arme: 'Arme', armure: 'Armure', anneau: 'Anneau', potion: 'Potion', parchemin: 'Parchemin', baguette: 'Baguette', baton: 'Bâton', sceptre: 'Sceptre', merveilleux: 'Objet merveilleux' };
const loots = (typeof OBJETS !== 'undefined' && OBJETS.length) ? OBJETS.map(o => o.nom + '|#' + o.id + '|' + (TYPE_LABEL[o.type] || 'Objet merveilleux') + '|' + o.rarete) : [];
const LOOT_ID = {}, LOOT_BY_ID = {};
const slugOfLine = l => { const p = String(l).split('|')[1] || ''; if (/^#obj-\d{4}c?$/.test(p)) return p.slice(1); try { return new URL(p).searchParams.get('vf') || ''; } catch (e) { return ''; } };
// identifiant stable d'une clé quelconque (courte ou longue) ; '' si inconnu
const objIdOf = k => {
  if (!k.includes('|')) return LOOT_BY_ID[k] ? k : ((typeof objetDeSlug === 'function' && objetDeSlug(k)) || '');
  const ph = k.match(/^([a-z0-9-]+)\|#\|Objet inconnu\|C$/i); if (ph) return objIdOf(ph[1]);
  const s = slugOfLine(k); return s ? objIdOf(s) : '';
};
// ============================================================
// OBJETS CHROMATIQUES (v2.a3.39) — version « brillante » de chaque objet, valeur de collection seulement (mêmes stats).
//  • Clé : « obj-NNNNc » (sans caractère spécial : les anciennes versions de l'appli la gardent intacte via le repère « Objet inconnu »).
//  • Tirage : selon la rareté de l'objet tombé (★ réglage CHROMA_RATE) + GARANTIE : au plus CHROMA_PITIE coffres sans chromatique
//    (state.chromaLast = nombre de coffres ouverts au dernier chromatique ; fusion = max). Simulation : scripts/simulations/chromatiques.js.
//  • Collection principale et classement : un chromatique compte comme l'objet normal (pas d'unique en plus) ; compteur « ✦ » à part.
//  • Un doublon chromatique ne se recycle pas (gardé pour une future transmutation).
// ============================================================
const CHROMA_RATE = { C: .01, PC: .012, R: .015, TR: .025, L: .035, A: .05 }, CHROMA_PITIE = 60;
const CHROMA_OF = {};                                    // ligne normale → ligne chromatique
const isChroma = k => /\|#obj-\d{4}c\|/.test(k) || /^obj-\d{4}c$/.test(k);
const baseKeyOf = k => !isChroma(k) ? k : (k.includes('|') ? k.replace(/(#obj-\d{4})c\|/, '$1|') : k.slice(0, -1));
const uniquesDe = inv => new Set(Object.keys(inv || {}).filter(k => inv[k] > 0).map(baseKeyOf)).size;     // objets uniques (normal ou chromatique = 1)
const chromaDe = inv => Object.keys(inv || {}).filter(k => inv[k] > 0 && isChroma(k)).length;
(function buildLootIds(){
  if (typeof loots === 'undefined' || !loots.length) return;
  const count = {}; loots.forEach(l => { const id = slugOfLine(l); if (id) count[id] = (count[id] || 0) + 1; });
  loots.forEach(l => { const id = slugOfLine(l); if (id && count[id] === 1 && /^[a-z0-9-]+$/i.test(id)) { LOOT_ID[l] = id; LOOT_BY_ID[id] = l; } });
  // CHROMATIQUES : chaque objet du catalogue a sa version « obj-NNNNc » (même nom/type/rareté), clé distincte dans le même inventaire
  loots.forEach(l => { const id = LOOT_ID[l]; if (!id || !/^obj-\d{4}$/.test(id)) return; const c = l.replace('|#' + id + '|', '|#' + id + 'c|'); CHROMA_OF[l] = c; LOOT_ID[c] = id + 'c'; LOOT_BY_ID[id + 'c'] = c; });
})();
function packInventory(inv) {
  const out = {}, ok = Object.keys(LOOT_BY_ID).length > 0;
  for (const k in (inv || {})) {
    const c = inv[k]; if (!(c > 0)) continue;
    const ph = k.match(/^([a-z0-9-]+)\|#\|Objet inconnu\|C$/i);                     // repère créé quand data.js ne connaissait pas l'identifiant : on remet l'identifiant d'origine
    const key = ph ? ph[1] : ((ok && LOOT_ID[k]) || k); out[key] = Math.max(out[key] || 0, c);
  }
  return out;
}
// ⛔ PERMANENT DEPUIS v2.a3.38 — NE PAS SUPPRIMER. La branche « clé longue ancienne » d'unpackInventory (ci-dessous) ramène sur la ligne actuelle
// du catalogue, en ADDITIONNANT les copies : les anciennes clés longues (lien aidedd, ancienne rareté |C/|ART) et les repères « x|#|Objet inconnu|C »
// laissés par une ancienne version de l'appli. Un joueur absent des semaines (ou un téléphone resté sur une vieille version) en a besoin.
// Seule la constante TEMP_RARITY_FIX (plus utilisée nulle part) pourra être retirée un jour.
const TEMP_RARITY_FIX = true;
function unpackInventory(inv) {
  const out = {}, legacy = [], ok = Object.keys(LOOT_BY_ID).length > 0;
  for (const k in (inv || {})) {
    const c = inv[k]; if (!(c > 0)) continue;
    if (!k.includes('|')) {                              // identifiant court (obj-NNNN ou ancien slug) → ligne actuelle du catalogue (ou repère si inconnu)
      const full = (ok && LOOT_BY_ID[objIdOf(k)]) || (k + '|#|Objet inconnu|C');
      out[full] = Math.max(out[full] || 0, c); continue;   // même objet sous deux formes (slug et obj-NNNN) : on garde le max
    }
    if (ok && !LOOT_ID[k]) {                             // clé longue ancienne (lien aidedd, vieille rareté) ou repère « Objet inconnu » d'une ancienne version : ramenée sur la ligne actuelle, copies ADDITIONNÉES
      const canon = LOOT_BY_ID[objIdOf(k)];
      if (canon && canon !== k) { legacy.push([canon, c, k]); continue; }
    }
    out[k] = Math.max(out[k] || 0, c);
  }
  legacy.forEach(([canon, c]) => { out[canon] = (out[canon] || 0) + c; });
  if (legacy.length) console.info('[Correctif raretés] ' + legacy.length + ' objet(s) ré-étiqueté(s) vers la ligne actuelle de data.js');
  return out;
}
// ============================================================
// SYNCHRONISATION SÛRE (v2.a2.15) — règle d'or : un objet d'inventaire ne doit JAMAIS disparaître.
//  • Révision `rev` + transaction : on n'écrase jamais un cloud modifié ailleurs ; en cas de conflit, FUSION À 3 VOIES (base = dernière synchro de CET appareil) :
//    cloud + (ce que cet appareil a changé) → les gains hors-ligne et ceux d'un autre appareil s'additionnent, les recyclages aussi.
//  • Garde-fou : le résultat contient toujours AU MOINS tous les objets uniques du cloud ET du local (un objet n'est jamais retiré, seul son compteur varie).
//  • `state.uid` : l'état local d'un AUTRE compte est ignoré (jamais mélangé) ; copie de sécurité locale avant.
//  • Sauvegardes de secours dans le document du joueur (`backups.preMigration`, `.daily`, `.conflict`).
//  • Aucune écriture cloud avant la 1re synchro réussie, ni si data.js n'est pas chargé.
// Rien d'autre ne doit écrire `players/{uid}.state` : tout passe par syncState().
// ============================================================
const SCHEMA = 2, BASE_KEY = CHANNEL.lsk('arcane-base'), LOCALBK_KEY = CHANNEL.lsk('arcane-localbackup');
let _cloudLoaded = false, _syncing = false, _syncAgain = false, _dirty = false, _syncT = 0, _mut = 0, _base = null, _lastSync = null;
// Vrai si l'inventaire contient des clés longues convertibles (ancien format / ancienne rareté).
const needsRepack = inv => Object.keys(LOOT_BY_ID).length > 0 && Object.keys(inv || {}).some(k => k.includes('|') ? !!(LOOT_ID[k] || LOOT_BY_ID[objIdOf(k)]) : (!LOOT_BY_ID[k] && !!objIdOf(k)));   // v2.a3.38 : un ancien slug aidedd compte aussi (→ copie preMigration)
const dataOk = () => Object.keys(LOOT_BY_ID).length > 0;
const copyInv = inv => Object.assign({}, inv);
const serializeStateOf = st => Object.assign({}, st, { inventory: packInventory(st.inventory) });
const serializeState = () => serializeStateOf(state);
const unpackState = cs => Object.assign({}, cs, { inventory: unpackInventory(cs.inventory) });
const snapLocal = () => Object.assign({}, state, { inventory: copyInv(state.inventory) });
const freshState = () => ({ version: CURRENT_VERSION, keys: MAX_KEYS, lastRegen: Date.now(), inventory: {}, chestsOpened: 0, fragments: 0, rgn: 0, pseudo: '' });
const snapBase = st => ({ uid: st.uid || '', rev: st.rev || 0, inv: copyInv(st.inventory), keys: st.keys || 0, fragments: st.fragments || 0, clickerClaimed: st.clickerClaimed || 0, donjonsClaimed: st.donjonsClaimed || 0, rgn: st.rgn || 0, chestsOpened: st.chestsOpened || 0, spGot: st.spGot || 0, spUsed: st.spUsed || 0, lastRegen: st.lastRegen || 0 });
function loadBase() { try { const b = JSON.parse(localStorage.getItem(BASE_KEY) || 'null'); if (b) b.inv = unpackInventory(b.inv); return b; } catch (e) { return null; } }
let _baseTxt = '';
// Envoi en cours (v2.a3.80) : si l'appli est fermée (ou le réseau coupé) APRÈS l'écriture mais avant la réponse, le cloud contient déjà nos actions.
// On reconnaît notre envoi (`envs` : les 8 derniers envois) et on ne rejoue que ce qui a été fait depuis ; sinon une ouverture était comptée deux fois.
const ENVOI_KEY = BASE_KEY + '-envoi'; let _envoi = null;
function noterEnvoi(e) { _envoi = e; try { if (e) localStorage.setItem(ENVOI_KEY, JSON.stringify(Object.assign({}, e, { base: Object.assign({}, e.base, { inv: packInventory(e.base.inv) }) }))); else localStorage.removeItem(ENVOI_KEY); } catch (x) {} }
function lireEnvoi() { try { const e = JSON.parse(localStorage.getItem(ENVOI_KEY) || 'null'); if (e) e.base.inv = unpackInventory(e.base.inv); _envoi = e && (e.base.rev || 0) === (state.rev || 0) ? e : null; } catch (x) { _envoi = null; } }
function storeBase(b) { _base = b; _baseTxt = JSON.stringify(Object.assign({}, b, { inv: packInventory(b.inv) })); try { localStorage.setItem(BASE_KEY, _baseTxt); } catch (e) {} }
function ensureSuperset(inv, ref) { for (const k in (ref || {})) if (ref[k] > 0 && !(inv[k] > 0)) inv[k] = ref[k]; return inv; }

// Fusion d'inventaires (clés longues). base = inventaire à la dernière synchro de cet appareil (ou null).
// « aN » (alpha, ex. 2.a3.1) vaut 1000+N : 2.2.0 < 2.a2.17 < 2.a3.0 < 2.a3.1 (parseInt('a3') donnait 0 → alpha jugée plus ancienne que 2.2.0)
const verPart = n => { const m = /^a(\d+)$/i.exec(String(n).trim()); return m ? 1000 + (+m[1]) : (parseInt(n) || 0); };
const cmpVer = (a, b) => { const x = String(a || '0').split('.').map(verPart), y = String(b || '0').split('.').map(verPart); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const newerVer = (a, b) => cmpVer(a, b) >= 0 ? (a || '') : (b || '');
function mergeInventories(base, local, cloud) {
  const out = {}, keys = new Set([...Object.keys(local || {}), ...Object.keys(cloud || {})]);
  keys.forEach(k => {
    const l = local && local[k] > 0 ? local[k] : 0, c = cloud && cloud[k] > 0 ? cloud[k] : 0;
    let m;
    if (!l || !c) m = Math.max(l, c);                                       // présent d'un seul côté : on le garde (jamais de perte)
    else if (base) { const b = base[k] > 0 ? base[k] : 0; m = Math.max(c + (l - b), 1); }                            // 3 voies (plancher 1 : un objet possédé d'un côté n'est jamais retiré)
    else m = Math.max(l, c);                                                // pas de base connue : le plus grand
    if (m > 0) out[k] = m;
  });
  return out;
}
// ---- CLÉS ET FRAGMENTS (v2.a3.80) : fusion sans double recharge et sans perte ----
// `state.rgn` = nombre total de clés données par la RECHARGE (cumulatif). Il distingue « 3 clés rechargées » (une même période ne compte qu'une fois,
// quel que soit le nombre d'appareils) de « 3 clés gagnées » (fragments, codes : toujours additionnées).
function fusionCles(base, L, C, now) {
  const n = x => +x || 0, pos = x => Math.max(0, x), lr = x => Math.min(n(x) || now, now);
  if (!base) { const k = n(C.keys); return { keys: k, fragments: n(C.fragments), rgn: Math.max(n(L.rgn), n(C.rgn)), lastRegen: k >= MAX_KEYS ? now : lr(C.lastRegen) }; }   // le cloud fait foi (pas de clés gratuites sur appareil neuf)
  const suivi = C.rgn != null && L.rgn != null;                            // faux : une des deux sauvegardes vient d'une version sans compteur
  const dL = pos(n(L.rgn) - n(base.rgn)), dC = pos(n(C.rgn) - n(base.rgn));
  const lrL = lr(L.lastRegen), lrC = lr(C.lastRegen), lrB = n(base.lastRegen), lBouge = n(L.lastRegen) !== lrB, cBouge = n(C.lastRegen) !== lrB;
  let keys = n(C.keys) + n(L.keys) - n(base.keys) - Math.min(dL, dC), rgn = n(base.rgn) + Math.max(dL, dC);
  if (!suivi && keys > MAX_KEYS && Math.max(n(L.keys), n(C.keys)) <= MAX_KEYS) keys = MAX_KEYS;
  let last = !lBouge ? lrC : !cBouge ? lrL : dL && !dC ? lrL : dC && !dL ? lrC : (suivi && !dL && !dC) ? Math.min(lrL, lrC) : Math.max(lrL, lrC);
  if (dL && dC) {                                                          // rechargés des deux côtés : on reprend l'horloge du cloud jusqu'à maintenant, puis on retire ce que cet appareil a dépensé
    const depense = n(L.keys) - n(base.keys) - dL, plus = n(C.keys) < MAX_KEYS ? Math.min(MAX_KEYS - n(C.keys), Math.floor((now - lrC) / REGEN_MS)) : 0, k2 = n(C.keys) + plus + depense;
    if (k2 >= keys) { keys = k2; rgn = Math.max(rgn, n(C.rgn) + plus); last = n(C.keys) + plus >= MAX_KEYS ? Math.max(lrL, lrC) : lrC + plus * REGEN_MS; }
  }
  keys = Math.max(0, keys, dL && dC ? Math.min(n(L.keys), n(C.keys)) : 0);   // longue coupure, rechargés des deux côtés : au bénéfice du joueur, jamais moins que le plus petit des deux compteurs affichés
  const doublon = f => pos(Math.min(n(L[f]) - n(base[f]), n(C[f]) - n(base[f])));   // mêmes fragments du Grimoire / des Donjons récupérés par les deux appareils
  let frag = n(C.fragments) + n(L.fragments) - n(base.fragments) - doublon('clickerClaimed') - doublon('donjonsClaimed');
  while (frag < 0 && keys > 0) { frag += FRAGS_PER_KEY; keys--; }          // une clé forgée « consomme » 5 fragments
  frag = pos(frag);
  while (frag >= FRAGS_PER_KEY) { frag -= FRAGS_PER_KEY; keys++; }
  return { keys, fragments: frag, rgn, lastRegen: keys >= MAX_KEYS ? now : last };
}
// Total de coffres ouverts : jamais sous le compteur de mesure (st.c.open), plus les coffres d'avant la mesure pour un compte Live dont le total avait baissé
// (2026-12 ; empreinte d'identifiant → coffres d'avant le 28/11). Le repère des chromatiques avance d'autant : aucune garantie gagnée ni perdue. Idempotent.
// À n'appeler que sur l'état fusionné qui part au cloud : réparé avant la fusion, l'écart serait compté deux fois par un second appareil.
const COFFRES_AVANT = { 580946342: 92 };
const empreinte = s => { let x = 5381; for (const c of String(s)) x = (x * 33 ^ c.charCodeAt(0)) >>> 0; return x; };
function reparerCoffres(M, uid, live) {
  const mes = (M.st && M.st.c && M.st.c.open) || 0, min = mes ? mes + ((live && COFFRES_AVANT[empreinte(uid)]) || 0) : 0, ecart = min - (M.chestsOpened || 0);
  if (ecart > 0) { M.chestsOpened = min; if (M.chromaLast != null) M.chromaLast += ecart; } return M;
}
// Fusion d'états complets (inventaire en clés longues). L = local, C = cloud.
function mergeStates(base, L, C) {
  const M = Object.assign({}, C);
  M.inventory = mergeInventories(base && base.inv, L.inventory, C.inventory);
  const delta = f => Math.max(0, (C[f] || 0) + ((L[f] || 0) - (base[f] || 0)));
  M.chestsOpened = Math.max(L.chestsOpened || 0, C.chestsOpened || 0, base ? delta('chestsOpened') : 0);   // ne redescend jamais (un repère local périmé l'avait fait baisser)
  M.spGot = base ? delta('spGot') : Math.max(L.spGot || 0, C.spGot || 0);                      // coffres d'artefact gagnés (recyclage) : additifs entre appareils
  M.spUsed = Math.min(M.spGot, base ? delta('spUsed') : Math.max(L.spUsed || 0, C.spUsed || 0)); // … et ouverts (jamais plus d'ouverts que de gagnés)
  Object.assign(M, fusionCles(base, L, C, Date.now()));                    // clés, fragments, recharge
  { const v = newerVer(L.vCadeau, C.vCadeau); if (v) M.vCadeau = v; }       // dernière version dont le cadeau a été reçu
  M.clickerClaimed = Math.max(L.clickerClaimed || 0, C.clickerClaimed || 0);
  if (L.donjonsClaimed != null || C.donjonsClaimed != null) M.donjonsClaimed = Math.max(L.donjonsClaimed || 0, C.donjonsClaimed || 0);   // pont Donjons → Coffre (idempotent, comme le Clicker)
  { const bt = [...new Set([].concat(C.donjonsButin || [], L.donjonsButin || []))]; if (bt.length) M.donjonsButin = bt; }   // objets des Donjons déjà récupérés (clés k) : union, jamais retirés
  if (L.chromaLast != null || C.chromaLast != null) M.chromaLast = Math.max(L.chromaLast || 0, C.chromaLast || 0);   // garantie des chromatiques : repère le plus récent
  M.patchSeen = newerVer(L.patchSeen, C.patchSeen);                        // dernier patchnote lu : le plus récent des deux
  M.pseudo = C.pseudo || L.pseudo || '';
  if (L.perso && (!C.perso || (L.perso.ts || 0) > (C.perso.ts || 0))) M.perso = L.perso;
  { const st = cstMerge(L.st, C.st); if (st) M.st = st; }   // statistiques du Coffre : max par clé, jalons les plus anciens
  { const ev = [...new Set([].concat(C.events || [], L.events || []))]; if (ev.length) M.events = ev; }   // objets d'évènement (skins) : union, jamais retirés (même après une remise à zéro du clicker)   // personnalisation : le dernier réglage (horodaté) l'emporte
  delete M.forceLegendary; delete M.mjActive;                              // v2.a3.33 : ancien mode MJ supprimé (champs retirés des sauvegardes au fil des synchros ; mjAdded = simple historique conservé tel quel)
  return M;
}

// ---- Moteur : lecture + fusion + écriture en UNE transaction ----
async function syncState(reason) {
  const u = window.auth?.currentUser;
  if (!u || !window.runTransaction || !window.db) return false;
  if (!dataOk()) { console.warn('[synchro] data.js non chargé : aucune écriture cloud'); return false; }
  if (window._ptuResetting) return false;                                     // réinitialisation PTU en cours : aucune écriture
  if (_syncing) { _syncAgain = true; return false; }
  _syncing = true; clearTimeout(_syncT);
  const envId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const mut0 = _mut, L0 = snapLocal(), lecture = reason === 'frais' && !_dirty;   // « frais » : simple relecture du cloud (aucune écriture s'il n'y a rien à envoyer)
  try {
    const ref = window.doc(window.db, CHANNEL.col('players'), u.uid); let res = null;
    await window.runTransaction(window.db, async tx => {
      const snap = await tx.get(ref), data = snap.exists() ? snap.data() : {}, now = Date.now();
      const cs = data.state ? unpackState(data.state) : null;
      const repris = !!(cs && _envoi && (cs.envs || []).includes(_envoi.id) && _envoi.base.uid === u.uid);   // notre dernier envoi est bien arrivé (réponse jamais reçue)
      const base = repris ? _envoi.base : _base && _base.uid === u.uid ? _base : null, foreign = !!(L0.uid && L0.uid !== u.uid);
      let merged, mode;
      if (!cs) { merged = _ptuSeed ? Object.assign({}, _ptuSeed) : (foreign ? freshState() : Object.assign({}, L0)); mode = 'create'; }   // PTU : graine = copie du live ou départ à zéro
      else if (foreign) { merged = Object.assign({}, cs); mode = 'adopt'; }                       // état local d'un autre compte : ignoré
      else if (base && !repris && (cs.rev || 0) === base.rev) { merged = Object.assign({}, cs, L0); mode = 'push'; }   // cloud inchangé depuis notre dernière synchro
      else { merged = mergeStates(base, L0, cs); mode = 'merge'; }
      if (data.pseudo) merged.pseudo = data.pseudo;
      merged.inventory = Object.assign({}, merged.inventory);
      const suite = { hadBase: !!base && !repris, foreign, clickerEarned: data.clicker && data.clicker.earned, donjonsEarned: data.donjons && data.donjons.earned, donjonsButin: data.donjons && data.donjons.butin, ck: data.clicker && data.clicker.json };
      if (lecture && cs && base && !foreign) {
        ensureSuperset(merged.inventory, cs.inventory); ensureSuperset(merged.inventory, L0.inventory);
        merged.uid = u.uid; merged.rev = cs.rev || 0; merged.envs = cs.envs || []; res = Object.assign({ merged, mode: mode === 'push' ? 'push' : 'frais', backups: [] }, suite); return;
      }
      if (cs) ensureSuperset(merged.inventory, cs.inventory);                                     // garde-fou : jamais moins d'objets uniques que le cloud
      if (mode !== 'adopt' && !foreign) ensureSuperset(merged.inventory, L0.inventory);           // … ni que le local
      reparerCoffres(merged, u.uid, !CHANNEL.ptu);
      merged.uid = u.uid; merged.rev = ((cs && cs.rev) || 0) + 1; merged.savedAt = now; merged.schema = SCHEMA; merged.envs = ((cs && cs.envs) || []).slice(-7).concat(envId);
      const bk = {}, prev = data.backups || {};
      if (cs && !prev.preMigration && (cs.schema !== SCHEMA || needsRepack(data.state.inventory))) bk.preMigration = { ts: now, state: data.state };   // copie BRUTE avant la 1re conversion
      if (cs && (!prev.daily || now - (prev.daily.ts || 0) > 864e5)) bk.daily = { ts: now, state: data.state };                                   // instantané quotidien
      if (mode === 'merge' && base) bk.conflict = { ts: now, cloud: data.state, local: serializeStateOf(L0) };                                      // dernier conflit
      const body = { state: serializeStateOf(merged), lastUpdated: new Date().toISOString() }, fields = ['state', 'lastUpdated'];
      if (merged.pseudo) { body.pseudo = merged.pseudo; fields.push('pseudo'); }
      Object.keys(bk).forEach(k => fields.push('backups.' + k)); if (Object.keys(bk).length) body.backups = bk;
      noterEnvoi({ id: envId, base: snapBase(Object.assign({}, L0, { uid: u.uid })) });
      tx.set(ref, body, { mergeFields: fields });
      res = Object.assign({ merged, mode, backups: Object.keys(bk) }, suite);
    });
    if (res.foreign) { try {                                                                     // copie de sécurité locale de l'état de l'autre compte (3 max)
      localStorage.setItem(LOCALBK_KEY + '-' + Date.now(), JSON.stringify(serializeStateOf(L0)));
      Object.keys(localStorage).filter(k => k.startsWith(LOCALBK_KEY + '-')).sort().slice(0, -3).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
    let final = res.merged;
    if (_mut !== mut0) final = mergeStates(snapBase(L0), snapLocal(), res.merged);               // le joueur a agi pendant la synchro : on rejoue ses actions
    state = Object.assign({}, final);
    storeBase(snapBase(res.merged)); noterEnvoi(null); _cloudLoaded = true; _vuCloud = Date.now(); _dirty = (_mut !== mut0); _lastSync = { mode: res.mode, rev: res.merged.rev, backups: res.backups, at: Date.now() };
    try { localStorage.setItem(LSKEY, JSON.stringify(serializeState())); } catch (e) {}
    if (res.mode !== 'push') { if (typeof renderInventory === 'function') renderInventory(); if (typeof updateTimer === 'function') updateTimer(); }
    if (res.mode === 'merge' && res.hadBase) showToast('☁ Progression fusionnée avec ton autre appareil', 4000);
    if (res.ck) { try { _ckCloud = JSON.parse(res.ck); } catch (e) {} }
    syncLeaderboardDoc(); syncPushSchedule(); if (typeof applyPerso === 'function') { grantEvents(); applyPerso(); }
    if (_dirty) scheduleSync();
    if (_suiteDue && reason !== 'login') { _suiteDue = false; setTimeout(() => apresSynchro(res), 0); }   // la 1re synchro avait échoué (hors ligne) : on fait maintenant ce qui l'attendait
    return res;
  } catch (e) { console.warn('[synchro] échec (hors-ligne ?) — la sauvegarde locale est conservée', e && (e.code || e.message)); _dirty = true; return false; }
  finally { _syncing = false; if (_syncAgain) { _syncAgain = false; setTimeout(() => syncState('again'), 300); } }
}
function scheduleSync() { if (!window.auth?.currentUser || !_cloudLoaded) return; clearTimeout(_syncT); _syncT = setTimeout(() => syncState('save'), 1200); }
// Reprise après hors-ligne / retour sur l'onglet / fermeture : on resynchronise dès qu'il y a du travail non envoyé
window.addEventListener('online', () => { if (_dirty) syncState('online'); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reveil(); else if (_dirty && window.auth?.currentUser) syncState('visibility'); });
window.addEventListener('pageshow', e => { if (e.persisted) reveil(); });     // retour arrière (Grimoire, Donjons) : la page revient telle quelle, son état peut être périmé
// ---- FRAÎCHEUR (v2.a3.80) : avant de recharger, d'ouvrir ou de recycler, on relit le cloud s'il n'a pas été vu récemment (autre appareil) ----
// Hors ligne ou cloud muet : on attend 4 s au plus, puis le jeu continue ; fusionCles() remet les comptes justes au retour du réseau.
let _vuCloud = 0, _secours = false, _suiteDue = false, _fraisP = null;
const perime = age => !!window.auth?.currentUser && _cloudLoaded && navigator.onLine !== false && Date.now() - _vuCloud > age;
function fraichir(age) {
  if (_fraisP) return _fraisP; if (!perime(age)) return Promise.resolve();
  const go = async () => {
    for (let i = 0; _syncing && i < 40; i++) await new Promise(r => setTimeout(r, 100));
    if (!perime(age)) return;
    const res = await syncState('frais'); if (res) apresSynchro(res);
  };
  return _fraisP = Promise.race([go().catch(() => {}), new Promise(r => setTimeout(r, 4000))]).then(() => { if (perime(age)) _vuCloud = Date.now(); _fraisP = null; });
}
function reveil() { if (!window.auth?.currentUser) return; if (_dirty) syncState('visibility'); else fraichir(5000).then(() => { if (_booted) updateTimer(); }); }
window.addEventListener('pagehide', () => { if (_dirty && window.auth?.currentUser) syncState('pagehide'); });
setInterval(() => { if (_dirty && window.auth?.currentUser && !_syncing) syncState('retry'); }, 60000);
window.syncInfo = () => ({ dirty: _dirty, cloudLoaded: _cloudLoaded, rev: state.rev || 0, baseRev: _base ? _base.rev : null, uid: (state.uid || '').slice(0, 6), last: _lastSync });
// Diagnostic à lancer dans la console (F12) : inventoryIdStats()
window.inventoryIdStats = () => ({ objetsDansDataJs: (typeof loots !== 'undefined' ? loots.length : 0), identifiantsCompacts: Object.keys(LOOT_BY_ID).length, nonCompactes: (typeof loots !== 'undefined' ? loots.length : 0) - Object.keys(LOOT_BY_ID).length });

// ============================================================
// CLASSEMENT : mini-document public `leaderboard/{uid}` (pseudo + totaux) — le classement ne télécharge plus les documents joueurs complets.
// Règles Firestore à ajouter : voir MEMOIRE.md « Règles Firestore ». Écriture seulement si une valeur a changé.
// ============================================================
// ============================================================
// NOTIFICATIONS PUSH (Firebase Cloud Messaging) — mode d'emploi : NOTIFICATIONS.md
// Le jeu enregistre dans Firestore `push/{uid}` : le(s) jeton(s) de l'appareil + les HEURES prévues (clés rechargées, clé du Clicker).
// Un script GitHub Actions (scripts/send-push.js) envoie les notifications arrivées à échéance ; sw.js les affiche.
// ============================================================
const FCM_VAPID_KEY = 'BPkbzA8BIJAKUKVP4NTaGprmd8P445Ke39zEhMVofl1L7ix2HbIKM9pEFeIaf82qFqsCsoJwIw1U-b7QvwPGhEI';   // clé PUBLIQUE (Web Push), sans danger
const FCM_CDN = 'https://www.gstatic.com/firebasejs/13.2.0/firebase-messaging.js';
const pushDir = () => location.pathname.replace(/[^/]*$/, '');
const pushOriginKey = () => (location.host + pushDir()).replace(/[^a-zA-Z0-9]/g, '_');     // un jeton par adresse (officiel / test)
const pushBaseUrl = () => location.origin + pushDir();
async function getFcmToken() {
  const m = await import(FCM_CDN);
  if (!(await m.isSupported())) throw new Error('unsupported');
  const reg = await navigator.serviceWorker.ready;
  return m.getToken(m.getMessaging(window.fbApp), { vapidKey: FCM_VAPID_KEY, serviceWorkerRegistration: reg });
}
async function savePushToken(token) {
  if (CHANNEL.ptu) return;                                // PTU : pas de notifications (la collection `push` est celle du live)
  const u = window.auth?.currentUser; if (!u) return;
  await window.setDoc(window.doc(window.db, 'push', u.uid), { tokens: { [pushOriginKey()]: { t: token, url: pushBaseUrl(), ts: Date.now() } }, updatedAt: new Date().toISOString() }, { merge: true });
}
async function enablePush() {
  if (CHANNEL.ptu) { showToast('Notifications indisponibles en PTU'); return false; }                           // à appeler depuis un CLIC (Options ou fenêtre d'invitation) ; renvoie true si activé
  try {
    if (!window.auth?.currentUser) throw new Error('login');
    if (!('Notification' in window) || !('serviceWorker' in navigator)) throw new Error('unsupported');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('denied');
    const token = await getFcmToken();
    await savePushToken(token); localStorage.setItem(PUSH_TOKEN_KEY, token); setPref('push', true);
    showToast('🔔 Notifications activées !', 4000); syncPushSchedule(true);
    return true;
  } catch (e) {
    if (e.message === 'denied') setPref('push', false);
    const m = { login: 'Connecte-toi avec Google pour activer les notifications.', unsupported: "Notifications indisponibles ici. Sur iPhone : ajoute d'abord l'app à l'écran d'accueil (Partager → Sur l'écran d'accueil).", denied: 'Autorisation refusée : tu peux la modifier dans les réglages du navigateur.' };
    showToast(m[e.message] || "Activation impossible pour le moment.", 6000); if (!m[e.message]) console.warn('push', e);
    return false;
  }
}
async function togglePush(cb) { if (!cb.checked) { await disablePush(); return; } if (!(await enablePush())) cb.checked = false; }
async function disablePush() {
  if (CHANNEL.ptu) return;
  setPref('push', false); localStorage.removeItem(PUSH_TOKEN_KEY);
  try { const u = window.auth?.currentUser; if (u) await window.setDoc(window.doc(window.db, 'push', u.uid), { tokens: { [pushOriginKey()]: null }, keysAt: null, clickerAt: null, updatedAt: new Date().toISOString() }, { merge: true }); } catch (e) {}
  try { const m = await import(FCM_CDN); await m.deleteToken(m.getMessaging(window.fbApp)); } catch (e) {}
  showToast('🔕 Notifications désactivées');
}
// ACTIVÉES PAR DÉFAUT : à chaque connexion, si l'autorisation est déjà accordée on rafraîchit le jeton ; sinon on PROPOSE une fois (fenêtre d'invitation,
// puis rappel après 7 jours). Le navigateur exige un clic du joueur pour demander l'autorisation : on ne peut pas l'accorder à sa place.
// Tant que le joueur n'a pas désactivé lui-même (`push:false`), tout reste actif.
const PUSH_ASK_KEY = CHANNEL.lsk('arcane-push-asked'), PUSH_TOKEN_KEY = CHANNEL.lsk('arcane-push-token');
async function ensurePush(delay) {
  if (CHANNEL.ptu) return;
  if (!('Notification' in window) || !('serviceWorker' in navigator) || getPrefs().push === false) return;
  if (Notification.permission === 'granted') {
    try { const t = await getFcmToken(); if (t !== localStorage.getItem(PUSH_TOKEN_KEY)) { await savePushToken(t); localStorage.setItem(PUSH_TOKEN_KEY, t); } syncPushSchedule(true); }
    catch (e) { console.warn('push', e); }
  } else if (Notification.permission === 'default') maybeAskPush(delay);
}
function maybeAskPush(delay) {
  if (CHANNEL.ptu) return;
  const asked = +localStorage.getItem(PUSH_ASK_KEY) || 0; if (asked && Date.now() - asked < 7 * 864e5) return;
  setTimeout(async () => {
    try { const m = await import(FCM_CDN); if (!(await m.isSupported())) return; } catch (e) { return; }        // ex. iPhone sans installation : on ne harcèle pas
    if (Notification.permission !== 'default' || document.hidden || !window.auth?.currentUser) return;
    document.getElementById('push-modal').style.display = 'flex';
  }, delay || 4000);
}
function pushPromptYes() { document.getElementById('push-modal').style.display = 'none'; localStorage.setItem(PUSH_ASK_KEY, Date.now()); enablePush(); }
function pushPromptLater() { document.getElementById('push-modal').style.display = 'none'; localStorage.setItem(PUSH_ASK_KEY, Date.now()); }
// ============================================================
// INSTALLATION DE L'APPLICATION (PWA) — une invitation unique après la connexion, puis Menu › Installer (slot 6)
//  - Chrome/Edge/Android : `window._bip` (événement beforeinstallprompt, capturé dans <head>) → vrai bouton « Installer »
//  - iPhone/iPad (Safari) et autres : pas d'événement → étapes écrites (Partager › Sur l'écran d'accueil / menu du navigateur)
// ============================================================
const INSTALL_ASK_KEY = CHANNEL.lsk('arcane-install-asked');
const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true || !!window._justInstalled; } catch (e) { return false; } };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function refreshInstallSlot() { const b = document.getElementById('install-slot'); if (b) b.style.display = isStandalone() ? 'none' : ''; }
function openInstallModal() {
  if (isStandalone()) { showToast('✅ L\'application est déjà installée'); return; }
  const go = document.getElementById('inst-go'), st = document.getElementById('inst-steps');
  if (window._bip) { go.style.display = ''; st.style.display = 'none'; }
  else {
    go.style.display = 'none'; st.style.display = '';
    const ua = navigator.userAgent;                                           // on dit POURQUOI le bouton natif n'est pas proposé
    st.innerHTML = isIOS()
      ? 'Sur iPhone / iPad (Safari), l\'installation directe n\'existe pas : touche <b>Partager</b> <span style="font-size:15px">⬆️</span> puis <b>« Sur l\'écran d\'accueil »</b>.'
      : /firefox|fxios/i.test(ua)
        ? 'Firefox ne propose pas l\'installation directe. Ouvre son <b>menu ⋮</b> puis <b>« Installer »</b> / <b>« Ajouter à l\'écran d\'accueil »</b>, ou utilise <b>Chrome</b> ou <b>Edge</b>.'
        : 'Ton navigateur ne propose pas l\'installation pour l\'instant. <b>L\'application est peut-être déjà installée sur cet appareil</b> : cherche-la dans tes applications ou sur ton écran d\'accueil. Sinon, ouvre le <b>menu ⋮</b> puis <b>« Installer l\'application »</b> ou <b>« Ajouter à l\'écran d\'accueil »</b>.';
  }
  localStorage.setItem(INSTALL_ASK_KEY, '1');
  document.getElementById('install-modal').style.display = 'flex';
}
function closeInstallModal() { document.getElementById('install-modal').style.display = 'none'; localStorage.setItem(INSTALL_ASK_KEY, '1'); }
async function installApp() {
  const e = window._bip; if (!e) { openInstallModal(); return; }
  try {
    e.prompt(); const c = await e.userChoice; window._bip = null;               // l'événement ne sert qu'une fois ; Chrome en renverra un plus tard
    closeInstallModal(); refreshInstallSlot();
    showToast(c && c.outcome === 'accepted' ? '📲 Installation en cours…' : 'Installation annulée — retrouve-la dans Menu › Installer');
  } catch (err) { console.warn('install', err); closeInstallModal(); }
}
function installClick() {                                                    // bouton du menu : la fenêtre NATIVE directement si le navigateur l'autorise, sinon la fenêtre d'explication
  if (isStandalone()) { showToast('✅ L\'application est déjà installée'); return; }
  if (window._bip) installApp(); else openInstallModal();
}
function maybeAskInstall(delay, tries) {                                      // invitation automatique : une seule fois, jamais par-dessus une autre fenêtre
  if (isStandalone() || localStorage.getItem(INSTALL_ASK_KEY)) return;
  const canNative = !!window._bip, mobile = isIOS() || /android/i.test(navigator.userAgent);
  if (!canNative && !mobile) return;                                         // ordinateur sans prise en charge : pas d'invitation (l'option reste dans le menu)
  setTimeout(() => {
    if (isStandalone() || localStorage.getItem(INSTALL_ASK_KEY) || !window.auth?.currentUser) return;
    const busy = ['patch-modal', 'push-modal', 'install-modal', 'legal-modal', 'leaderboard-modal', 'options-modal'].some(id => Nav.shown(id)) || Nav.hasClass('sidebar', 'open') || document.hidden;
    if (busy) { if ((tries || 0) < 8) maybeAskInstall(5000, (tries || 0) + 1); return; }
    openInstallModal();
  }, delay || 6000);
}
window.addEventListener('bip-ready', refreshInstallSlot); window.addEventListener('bip-done', refreshInstallSlot);
document.addEventListener('DOMContentLoaded', refreshInstallSlot);
try { matchMedia('(display-mode: standalone)').addEventListener('change', refreshInstallSlot); } catch (e) {}
let _pushSig = '';
async function syncPushSchedule(force) {
  if (CHANNEL.ptu) return;                // heure à laquelle les clés seront toutes rechargées (null si déjà pleines)
  const u = window.auth?.currentUser;
  if (!u || getPrefs().push === false || !('Notification' in window) || Notification.permission !== 'granted') return;
  const keysAt = state.keys < MAX_KEYS ? state.lastRegen + (MAX_KEYS - state.keys) * REGEN_MS : null;
  const sig = String(keysAt ? Math.round(keysAt / 6e4) : 0); if (!force && sig === _pushSig) return; _pushSig = sig;
  try { await window.setDoc(window.doc(window.db, 'push', u.uid), { keysAt, updatedAt: new Date().toISOString() }, { merge: true }); } catch (e) { _pushSig = ''; }
}

// ---- Fenêtre « Vos choix » : accord « pseudo dans les annonces » recopié dans players/{uid}.prefs (champ À PART : jamais state) ----
// Lu par l'outil d'administration (Tour de garde) pour savoir quels pseudos l'Académie peut citer. Même appareil : choix local ; autre appareil : repris du cloud.
let _annSig = '';
async function syncAnnonces() {
  const u = window.auth?.currentUser; if (!u || !window.db || !window.setDoc || !window.Mesure || !Mesure.annonces) return;
  try {
    const ref = window.doc(window.db, CHANNEL.col('players'), u.uid), loc = Mesure.annonces();
    if (loc === null) {                                                   // pas de choix sur cet appareil : on reprend celui du cloud s'il existe
      const snap = window.getDoc ? await window.getDoc(ref) : null, p = snap && snap.exists() ? (snap.data().prefs || {}) : {};
      if (typeof p.annonces === 'boolean') { Mesure.choisirAnnonces(p.annonces, true); _annSig = u.uid + ':' + p.annonces; }
      return;
    }
    const sig = u.uid + ':' + (loc === 1); if (sig === _annSig) return;
    await window.setDoc(ref, { prefs: { annonces: loc === 1, t: new Date().toISOString() } }, { merge: true });
    _annSig = sig;
  } catch (e) { console.warn('[choix] annonces', e && (e.code || e.message)); }
}
document.addEventListener('annonces', () => { syncAnnonces(); const oa = document.getElementById('opt-annonces'); if (oa && window.Mesure) oa.checked = Mesure.annonces() === 1; });

let _lbSig = '';
async function syncLeaderboardDoc() {
  const u = window.auth?.currentUser; if (!u || !window.db || !state.pseudo) return;
  const inv = state.inventory || {};
  const discovered = uniquesDe(inv);
  const total = Object.keys(inv).reduce((a, k) => a + (inv[k] > 0 ? inv[k] : 0), 0);
  const chests = state.chestsOpened || 0, school = clickerSp().school || '', sig = [state.pseudo, discovered, total, chests, school].join('|');
  if (sig === _lbSig) return; _lbSig = sig;
  try {
    const ref = window.doc(window.db, CHANNEL.col('leaderboard'), u.uid), body = { pseudo: state.pseudo, discovered, total, chests, updatedAt: new Date().toISOString() };
    if (SCHOOL_BADGE[school]) body.school = school;
    try { await window.setDoc(ref, body); }
    catch (e1) { if (body.school && (e1.code === 'permission-denied')) { delete body.school; await window.setDoc(ref, body); } else throw e1; }   // règles Firestore pas encore à jour : on écrit sans l'école
  } catch (e) { _lbSig = ''; console.warn('Classement : écriture impossible (règles Firestore ?)', e.code || e); }
}

// ============================================================
// STATISTIQUES DU COFFRE (v2.a3.34) — aucune interface : on COLLECTE pour le futur panneau MJ, les quêtes et le suivi d'activité (rétention, temps de jeu).
// state.st = { c: compteurs à vie (clé → nombre, sous-clés « a.b »), d: { 'AAAA-MM-JJ': compteurs du jour } (120 j), ms: jalons { clé: horodatage de la 1re fois } }.
// Fusion cloud (mergeStates) : max par clé (deux appareils en parallèle ne s'additionnent pas, comme le clicker), jalon = le plus ancien.
// Écriture : en mémoire (accumulateur), versée dans state à chaque saveState() — aucune synchro supplémentaire.
// ============================================================
const CST_RET = 120, CST_DAY = new Set(['sess', 'vis', 'open', 'rec', 'regen', 'promo', 'clk', 'mimic', 'ov']);   // ov = cartes d'objets ouvertes (v2.a3.38)
const _cst = {};
const cstDay = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function cst(k, v) { _cst[k] = (_cst[k] || 0) + (v == null ? 1 : v); }            // compteur (« open.L » = sous-compteur)
function cstMs(k) { const S0 = state.st || (state.st = {}); S0.ms = S0.ms || {}; if (!S0.ms[k]) S0.ms[k] = Date.now(); }
function cstFlush() {
  const keys = Object.keys(_cst).filter(k => _cst[k]); if (!keys.length) return;
  const S0 = state.st || (state.st = {}); S0.c = S0.c || {}; S0.d = S0.d || {}; const d = cstDay(), D = S0.d[d] || (S0.d[d] = { u: 1 });   // u = jour compté une seule fois ; sans u (avant le 17/12/2026) : open, rec, clk et ov sont en double
  keys.forEach(k => { const v = _cst[k]; _cst[k] = 0; S0.c[k] = Math.round(((S0.c[k] || 0) + v) * 100) / 100; const top = k.split('.')[0]; if (D.u ? CST_DAY.has(k) : CST_DAY.has(top)) D[top] = Math.round(((D[top] || 0) + v) * 100) / 100; });
  const cut = new Date(Date.now() - CST_RET * 864e5).toISOString().slice(0, 10); Object.keys(S0.d).forEach(x => { if (x < cut) delete S0.d[x]; });
}
const cstMax = (a, b) => { const o = {}; a = a || {}; b = b || {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { const x = a[k], y = b[k]; o[k] = (x && typeof x === 'object') || (y && typeof y === 'object') ? cstMax(x, y) : Math.max(+x || 0, +y || 0); }); return o; };
function cstMerge(a, b) {
  if (!a && !b) return undefined; a = a || {}; b = b || {}; const ms = {};
  new Set([...Object.keys(a.ms || {}), ...Object.keys(b.ms || {})]).forEach(k => { const x = (a.ms || {})[k], y = (b.ms || {})[k]; ms[k] = x && y ? Math.min(x, y) : (x || y); });
  return { c: cstMax(a.c, b.c), d: cstMax(a.d, b.d), ms };
}
// Session et temps VISIBLE (par paliers de 30 s, seulement onglet au premier plan) ; jours actifs = clés de state.st.d
cst('sess'); setTimeout(() => cstMs('first'), 0);
setInterval(() => { if (document.visibilityState === 'visible') cst('vis', 30); }, 30000);
function saveState() {
  cstFlush();
  _mut++; state.savedAt = Date.now();
  try { localStorage.setItem(LSKEY, JSON.stringify(serializeState())); if (_baseTxt && _base && _base.uid === (state.uid || '')) localStorage.setItem(BASE_KEY, _baseTxt); } catch (e) { console.warn('localStorage plein ou indisponible', e); }   // état + SA base ensemble : deux onglets ouverts ne mélangent plus leurs repères
  _dirty = true; scheduleSync();                           // envoi au cloud différé (1,2 s) et fusionné : voir syncState()
}

async function loadState() {                                // lecture LOCALE seulement ; le cloud est fusionné par loadGameDataFromCloud() dès que Firebase répond
  _base = loadBase();
  const raw = localStorage.getItem(LSKEY);
  if (!raw) { saveState(); return; }
  try { const loc = JSON.parse(raw); loc.inventory = unpackInventory(loc.inventory); state = Object.assign(state, loc);
    if (_base && (_base.rev || 0) !== (state.rev || 0)) _base = null;       // repère d'un autre onglet : on s'en remet au cloud (objets : le plus grand des deux)
    if (state.rgn == null) state.rgn = 0;
    lireEnvoi();
    if (_base) _baseTxt = localStorage.getItem(BASE_KEY) || '';
    try { grantEvents(); applyPerso(); } catch (e2) {} }
  catch (e) { try { localStorage.setItem(LSKEY + '-corrompu', raw); } catch (x) {} console.error('Sauvegarde locale illisible : copie conservée', e); }   // on n'écrase pas une sauvegarde illisible
}

// ============================================================
// PATCHNOTES (contenu : patchnotes.js) — affiché UNE fois par version et par compte (state.patchSeen, synchronisé), puis via Menu › Patchnote.
// Ordre à l'entrée : (pseudo si nouveau compte) → patchnote → invitation aux notifications.
// ============================================================
const patchPending = () => typeof PATCHNOTES !== 'undefined' && PATCHNOTES.length > 0 && cmpVer(state.patchSeen, PATCHNOTES[0].v) < 0;
let _patchAuto = false, _entryDone = false;
function richText(el, txt) {
  if (/^!![\s\S]*!!$/.test(String(txt))) { el.classList.add('pn-alert'); txt = String(txt).slice(2, -2); }   // v2.a3.34 : « !!…!! » = ligne d'ALERTE en rouge
  String(txt).split(/(\*\*[^*]+\*\*)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) { const b = document.createElement('strong'); b.textContent = p.slice(2, -2); el.append(b); }
    else if (p) el.append(document.createTextNode(p));
  });
}
function renderPatchnotes() {
  // v2.a3.73 : patchnote COMPACT. Une section avec `h` (accroche d'une ligne) montre titre + accroche, et ses détails derrière
  // un fin « Lire plus » ; sans `h`, les détails restent visibles (anciennes entrées). Les versions précédentes sont rangées
  // dans un seul repli « Versions précédentes », pour ne pas faire peur avec trop de texte.
  const list = document.getElementById('patch-list'); list.textContent = '';
  const entree = (n, i, ouvert) => {
    const d = document.createElement('details'); d.className = 'pv' + (i === 0 ? ' cur' : ''); if (ouvert) d.open = true;
    const sm = document.createElement('summary'); sm.append(document.createTextNode('V' + n.v + ' — « ' + n.name + ' »'));
    if (i === 0) { const bd = document.createElement('span'); bd.className = 'pv-badge'; bd.textContent = _patchAuto ? 'NOUVEAU' : 'ACTUELLE'; sm.append(bd); }
    d.append(sm);
    const body = document.createElement('div'); body.className = 'pv-body';
    if (n.gift) { const g = document.createElement('div'); g.className = 'pv-gift'; g.textContent = '🎁 ' + n.gift; body.append(g); }
    n.sections.forEach(sec => {
      const s = document.createElement('div'), h = document.createElement('h4'), ul = document.createElement('ul'); s.className = 'pv-sec'; h.textContent = sec.t; s.append(h);
      sec.items.forEach(it => { const li = document.createElement('li'); richText(li, it); ul.append(li); });
      if (sec.h) {
        s.classList.add('court'); const p = document.createElement('p'); p.className = 'pv-hook'; richText(p, sec.h); s.append(p);
        const m = document.createElement('details'); m.className = 'pv-more'; const ms = document.createElement('summary'); ms.textContent = 'Lire plus'; m.append(ms, ul); s.append(m);
      } else s.append(ul);
      body.append(s);
    });
    d.append(body); return d;
  };
  list.append(entree(PATCHNOTES[0], 0, true));
  if (PATCHNOTES.length > 1) {
    const old = document.createElement('details'); old.className = 'pv-old';
    const os = document.createElement('summary'); os.textContent = 'Versions précédentes (' + (PATCHNOTES.length - 1) + ')'; old.append(os);
    const box = document.createElement('div'); box.className = 'pv-oldlist';
    PATCHNOTES.slice(1).forEach((n, k) => box.append(entree(n, k + 1, false)));
    old.append(box); list.append(old);
  }
}
function openPatchnotes(auto) {
  if (!auto) cst('patch');
  if (typeof PATCHNOTES === 'undefined' || !PATCHNOTES.length) return;
  _patchAuto = !!auto; renderPatchnotes();
  document.getElementById('patch-ok').textContent = auto ? 'Compris !' : 'Fermer';
  document.getElementById('patch-modal').style.display = 'flex';
}
function closePatchnotes() {
  document.getElementById('patch-modal').style.display = 'none';
  if (patchPending()) { state.patchSeen = PATCHNOTES[0].v; saveState(); }        // marqué comme lu
  if (_patchAuto) { _patchAuto = false; ensurePush(1200); }                       // … puis l'invitation aux notifications
}
function afterEntry() {                                                           // appelée une fois l'app affichée ET le compte synchronisé
  if (_entryDone) return; _entryDone = true;
  setTimeout(() => { if (patchPending()) openPatchnotes(true); else ensurePush(); }, 900);
  maybeAskInstall(7000);                                                          // … puis, une seule fois, l'invitation à installer l'application
}

// MISE À JOUR : une seule fois par joueur, quel que soit le nombre de versions sautées → clés remises à MAX_KEYS (jamais réduites).
// L'inventaire n'est JAMAIS touché. Appelée après chaque fusion local/cloud (le cloud écrase `version` et `keys`).
// v2.a3.69 : « appui simulé » sur Ouvrir le coffre : nouveau joueur (aucun coffre ouvert) ou clés offertes par une mise à jour ; s'arrête à la 1re ouverture
function applyVersionUpdate() {
  const first = !state.version, recue = newerVer(state.vCadeau, state.version);   // sauvegarde sans version (très ancienne) : on aligne sans cadeau superflu
  if (state.version === CURRENT_VERSION && state.vCadeau === recue) return;
  // v2.a3.80 : cadeau UNE fois par version, même si un autre appareil resté sur une ancienne version a remis son numéro dans le cloud
  if (!first && cmpVer(CURRENT_VERSION, recue) <= 0) { state.version = CURRENT_VERSION; state.vCadeau = recue; saveState(); return; }
  state.version = state.vCadeau = CURRENT_VERSION;
  if (!first) {
    state.keys = Math.max(state.keys || 0, MAX_KEYS); state.lastRegen = Date.now();
    setTimeout(() => showToast('🔑 Mise à jour — ' + MAX_KEYS + ' clés offertes, inventaire conservé'), 500);
  }
  saveState();
  if (typeof updateTimer === 'function') updateTimer();
}
// ============================================================
// REGEN
// ============================================================
function processRegen(){
  if (!_cloudLoaded && !_secours) return;   // v2.a3.80 : jamais avant la synchro, dès la première seconde (sinon la même recharge est comptée sur chaque appareil)
  const now = Date.now();
  if (!(state.lastRegen <= now)) state.lastRegen = now;                     // horloge d'un appareil en avance (ou date illisible) : sans ça la recharge resterait bloquée
  const elapsed = now - state.lastRegen;
  const charges = Math.floor(elapsed / REGEN_MS);
  if(charges > 0 && state.keys < MAX_KEYS){
    if (_fraisP) return;
    if (perime(20000)) { fraichir(20000).then(() => { if (_booted) updateTimer(); }); return; }   // appli restée ouverte : l'autre appareil a peut-être déjà pris cette recharge
    state.rgn = (state.rgn || 0) + Math.min(MAX_KEYS - state.keys, charges);
    cst('regen', Math.min(MAX_KEYS, state.keys + charges) - state.keys);
    state.keys = Math.min(MAX_KEYS, state.keys + charges);
    state.lastRegen += charges * REGEN_MS;
    if(state.keys >= MAX_KEYS) state.lastRegen = now;
    saveState();
  }
}

function updateTimer(){
  processRegen();
  const keysEl = document.getElementById('keys-icons');
  const bar = document.getElementById('timer-bar');
  const txt = document.getElementById('timer-text');
  const fragEl = document.getElementById('frag-info');

  // Draw keys (can exceed MAX_KEYS via fragments)
  keysEl.innerHTML='';
  const displayMax = Math.max(MAX_KEYS, state.keys);
  for(let i=0;i<displayMax;i++){
    const d=document.createElement('div');
    d.className='key-icon '+(i<state.keys?'active':'inactive')+(i===_glowIdx?' glow':'');
    d.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`;
    keysEl.appendChild(d);
  }

  for(let i=0;i<specialPending();i++){                          // clés de l'Artefact (une par coffre d'artefact en attente)
    const d=document.createElement('div'); d.className='key-icon key-a'; d.title='Clé du coffre de l\'Artefact';
    d.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>';
    keysEl.appendChild(d);
  }
  refreshSpecialChest();
  fitKeys();
  // v2.a3.69 : le bouton suit toujours les clés (regen, fragments du Grimoire/Donjons, recyclage, synchro) ; jamais pendant une ouverture ou la révélation
  try { const ob = document.getElementById('open-btn');
    if (ob && !isAnimating && !_mmRun && ob.style.display !== 'none') { const dis = _authPending || !canOpen(); if (ob.disabled !== dis) ob.disabled = dis; }
    if (ob) ob.classList.toggle('hint', !ob.disabled); } catch (e) {}   // v2.a3.71 : appui simulé dès que des clés sont disponibles

  // Timer
  if(state.keys >= MAX_KEYS){
    bar.style.width='100%';
    txt.textContent='Toutes les clés disponibles';
  } else {
    const elapsed = Date.now() - state.lastRegen;
    const remaining = REGEN_MS - elapsed;
    bar.style.width=Math.min(100,(elapsed/REGEN_MS)*100)+'%';
    if(remaining <= 0) txt.textContent='Synchronisation de vos clés…'; else {
    const h=Math.floor(remaining/3600000);
    const m=Math.floor((remaining%3600000)/60000);
    const s=Math.floor((remaining%60000)/1000);
    txt.textContent=`Prochaine clé dans ${h}h ${m.toString().padStart(2,'0')}m ${s.toString().padStart(2,'0')}s`; }
  }

  // Fragments
  fragEl.innerHTML = state.fragments>0
    ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="var(--c-r)" style="flex-shrink:0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
       <span style="color:var(--c-r)">${state.fragments}/${FRAGS_PER_KEY} fragments</span>`
    : '';
}

// ============================================================
// STARS
// ============================================================
// v2.a3.39 : les 80 <div class="star"> animées une à une sont remplacées par 5 calques canvas (ciel.js, partagé avec le Clicker)
function initStars(){ if (window.Ciel) Ciel.init(); }

// ============================================================
// RARITY TABLES
// ============================================================
const RARITY_LABELS = { C:'Commun', PC:'Peu Commun', R:'Rare', TR:'Très Rare', L:'Légendaire', A:'Artefact' };
const RARITY_COLORS = { C:'var(--c-c)', PC:'var(--c-pc)', R:'var(--c-r)', TR:'var(--c-tr)', L:'var(--c-l)', A:'var(--c-a)' };
const RARITY_DOTS   = { C:'#94a3b8', PC:'#4ade80', R:'#22d3ee', TR:'#a855f7', L:'#f97316', A:'#e11d48' };

function rollRarity(){
  const r=Math.random()*100; let cumul=0;
  for(const [k,v] of Object.entries(DROP_RATES)){ cumul+=v; if(r<=cumul) return k; }
  return 'C';
}

function rollLoot(rarity){
  // Fallback cascade si pool vide pour cette rareté
  const idx = RARITY_FALLBACK.indexOf(rarity);
  const candidates = idx>=0 ? RARITY_FALLBACK.slice(idx) : [rarity,'C'];
  for(const r of candidates){
    const pool = loots.filter(l=>l.split('|')[3]===r);
    if(pool.length) return pool[Math.floor(Math.random()*pool.length)];
  }
  return loots[Math.floor(Math.random()*loots.length)];
}

// ============================================================
// TYPE ICONS
// ============================================================
function typeIcon(type){
  const t=(type||'').toLowerCase();
  const icons={
    arme:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.5 2.5l7 7-11 11-4-4 11-11zM2 22l4-4M8 8l2 2"/></svg>`,
    armure:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z"/></svg>`,
    anneau:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>`,
    sceptre:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v20M8 6l4-4 4 4"/><circle cx="12" cy="6" r="3"/></svg>`,
    potion:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 3h6M10 3v4L6 12v7a2 2 0 002 2h8a2 2 0 002-2v-7l-4-5V3"/></svg>`,
    parchemin:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zM8 8h8M8 12h8M8 16h5"/></svg>`,
    default:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`
  };
  for(const k of Object.keys(icons)){ if(t.includes(k)) return icons[k]; }
  return icons.default;
}

// ============================================================
// PARTICLES
// ============================================================
function createParticles(card, rarity){
  card.querySelectorAll('.particle').forEach(p=>p.remove());
  const palettes={
    L:['#f97316','#fbbf24','#fb923c','#fde68a'],
    A:['#e11d48','#fbbf24','#a855f7','#f43f5e','#fff']
  };
  const colors = palettes[rarity]||palettes['L'];
  const count = rarity==='A' ? 24 : 16;
  for(let i=0;i<count;i++){
    const p=document.createElement('div');
    p.className='particle';
    const sz=3+Math.random()*5;
    p.style.cssText=`width:${sz}px;height:${sz}px;background:${colors[Math.floor(Math.random()*colors.length)]};
      left:${Math.random()*100}%;bottom:${Math.random()*60}%;
      --d:${2+Math.random()*4}s;--delay:${-Math.random()*4}s;--x:${(Math.random()-.5)*50}px;opacity:.8`;
    card.appendChild(p);
  }
}

// ============================================================
// EASTER EGG — LE MIMIC (v2.a3.31) : cliquer le coffre N fois d'affilée (chaque clic à moins de GAP ms du précédent, sinon on repart de zéro).
// AUCUN retour visuel ni sonore pendant la saisie (pas d'indice). Un coffre mimic surgit DERRIÈRE le coffre, l'avale, le mâchouille, le recrache et repart.
// Fonctionne sur tous les skins : on anime #chest-svg tel quel (son contenu n'est jamais touché). Dessin du mimic : DA « Trait Runique ».
// ★ RÉGLAGE : MIMIC.n clics, MIMIC.gap ms max entre deux clics (13 / 300, validé le 2026-11-27).
// ============================================================
const MIMIC = { n: 13, gap: 300 };                                // validé : rafale volontaire d'environ 4 s
let _mmN = 0, _mmT = 0, _mmRun = false;
function mimicSvg() {
  const T = (x, y, d) => { let p = ''; for (let i = 0; i < 9; i++) { const a = x + i * 10.6; p += 'M' + a.toFixed(1) + ' ' + y + 'l5.3 ' + d + 'l5.3 ' + (-d); } return p; };   // rangée de crocs (zigzag au trait)
  return '<svg id="mimic" viewBox="0 0 140 140" aria-hidden="true"><defs>'
    + '<linearGradient id="mm1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2a0f3d"/><stop offset="1" stop-color="#12061d"/></linearGradient>'
    + '<linearGradient id="mm2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3f1660"/><stop offset="1" stop-color="#2a0f3d"/></linearGradient>'
    + '<linearGradient id="mm3" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fbbf24"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs>'
    + '<path d="M24 76h92l-3 -20h-86z" fill="#07020c"/>'                                                                                         // gosier
    + '<g id="mm-base"><path d="M40 74q30 -14 60 0q-10 10 -30 9q-20 1 -30 -9z" fill="rgba(225,29,72,.45)" stroke="rgba(253,164,175,.55)" stroke-width="1"/>'   // langue
    + '<path d="' + T(22.5, 74, -7) + '" fill="rgba(255,241,214,.16)" stroke="rgba(255,241,214,.7)" stroke-width="1" stroke-linejoin="round"/>'
    + '<rect x="20" y="72" width="100" height="50" rx="8" fill="url(#mm1)" stroke="rgba(168,85,247,.45)" stroke-width="1.5"/>'
    + '<path d="M20 98q50 10 100 0" fill="none" stroke="rgba(168,85,247,.3)" stroke-width="1"/>'
    + '<circle cx="34" cy="108" r="4" fill="rgba(168,85,247,.3)" stroke="rgba(168,85,247,.5)" stroke-width="1"/><circle cx="106" cy="108" r="4" fill="rgba(168,85,247,.3)" stroke="rgba(168,85,247,.5)" stroke-width="1"/>'
    + '<text x="70" y="116" text-anchor="middle" fill="rgba(225,29,72,.45)" font-size="11" font-family="serif" letter-spacing="1">ᛗᛁᛗᛁᚲ</text></g>'
    + '<g id="mm-lid" style="transform-origin:20px 74px"><rect x="20" y="32" width="100" height="44" rx="8" fill="url(#mm2)" stroke="rgba(168,85,247,.45)" stroke-width="1.5"/>'
    + '<path d="M20 60 Q70 20 120 60" fill="rgba(168,85,247,.08)" stroke="rgba(168,85,247,.3)" stroke-width="1"/>'
    + '<path d="' + T(22.5, 76, 7) + '" fill="rgba(255,241,214,.16)" stroke="rgba(255,241,214,.7)" stroke-width="1" stroke-linejoin="round"/>'
    + '<path d="M38 50l14 5M102 50l-14 5" stroke="rgba(168,85,247,.6)" stroke-width="1.6" stroke-linecap="round"/>'                                // sourcils
    + '<g class="mm-eye"><ellipse cx="48" cy="60" rx="6" ry="3.2" fill="rgba(251,191,36,.18)" stroke="url(#mm3)" stroke-width="1.3"/><ellipse cx="92" cy="60" rx="6" ry="3.2" fill="rgba(251,191,36,.18)" stroke="url(#mm3)" stroke-width="1.3"/>'
    + '<path d="M48 57.6v4.8M92 57.6v4.8" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round"/></g>'
    + '<circle cx="34" cy="44" r="3" fill="rgba(34,211,238,.3)" stroke="rgba(34,211,238,.5)" stroke-width="1"/><circle cx="106" cy="44" r="3" fill="rgba(34,211,238,.3)" stroke="rgba(34,211,238,.5)" stroke-width="1"/></g>'
    + '<g id="mm-crumbs" fill="none" stroke="rgba(196,181,253,.8)" stroke-width="1.2" stroke-linecap="round"><path d="M60 70l-3 -3"/><path d="M80 70l3 -3"/><path d="M70 68v-4"/><path d="M52 74l-4 0"/><path d="M88 74l4 0"/></g>'
    + '</svg>';
}
function mimicSound(kind) {                                       // bruitages (déclenchés par le clic du joueur) : « croc » (bruit filtré) ou « ptouh » (souffle grave)
  if (!soundOn()) return;
  try {
    const ctx = getAudioCtx(), t = ctx.currentTime, len = kind === 'spit' ? .28 : .12, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, kind === 'spit' ? 1.5 : 3);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = b;
    f.type = kind === 'spit' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'spit' ? 700 : 1400 + Math.random() * 600; f.Q.value = 1.2;
    g.gain.value = kind === 'spit' ? .5 : .35; src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
  } catch (e) {}
}
function mimicClick() {
  if (_mmRun || isAnimating) return;
  const n = Date.now(); _mmN = n - _mmT <= MIMIC.gap ? _mmN + 1 : 1; _mmT = n;
  if (_mmN >= MIMIC.n) { _mmN = 0; runMimic(); }
}
async function runMimic() {
  const wrap = document.getElementById('chest-wrap'), chest = document.getElementById('chest-svg'); if (!wrap || !chest || wrap.style.display === 'none') return;
  _mmRun = true; isAnimating = true; cst('mimic'); cstMs('mimic'); const btn = document.getElementById('open-btn'), wasDis = btn.disabled; btn.disabled = true;
  wrap.insertAdjacentHTML('beforeend', mimicSvg());
  const M = document.getElementById('mimic'), lid = document.getElementById('mm-lid'), crumbs = document.getElementById('mm-crumbs');
  const A = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards' }, o)).finished;
  const open = (y, r, ms) => A(lid, [{ transform: 'translateY(' + y + 'px) rotate(' + r + 'deg)' }], { duration: ms, easing: 'ease-out' });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    if (reduced) {                                                                                     // mouvements réduits : simple apparition à côté du coffre
      await A(M, [{ opacity: 0, transform: 'translate(-60px,-10px) scale(.6)' }, { opacity: 1, transform: 'translate(-60px,-10px) scale(.6)' }], { duration: 400 });
      await new Promise(r => setTimeout(r, 1400));
      await A(M, [{ opacity: 0, transform: 'translate(-60px,-10px) scale(.6)' }], { duration: 400 });
    } else {
      chest.style.position = 'relative'; chest.style.zIndex = '2'; M.style.zIndex = '1';
      // 1) il surgit DERRIÈRE le coffre et jette un œil par-dessus
      await A(M, [{ opacity: 0, transform: 'translate(0,-10px) scale(.6)' }, { opacity: 1, transform: 'translate(0,-46px) scale(.72)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)' });
      await new Promise(r => setTimeout(r, 350));
      // 2) il bondit par-dessus, gueule grande ouverte
      M.style.zIndex = '3';
      await Promise.all([A(M, [{ transform: 'translate(0,-62px) scale(1.12)' }], { duration: 380, easing: 'ease-out' }), open(-24, -14, 380)]);
      // 3) il croque : descend sur le coffre, qui disparaît dans sa gueule
      mimicSound('chomp'); if (navigator.vibrate && getPrefs().vibe !== false) navigator.vibrate(60);
      await Promise.all([A(M, [{ transform: 'translate(0,-4px) scale(1.14)' }], { duration: 260, easing: 'cubic-bezier(.6,0,.9,.4)' }),
        A(chest, [{ transform: 'translateY(-14px) scale(.5)', opacity: 0 }], { duration: 260, easing: 'ease-in' }), open(0, 0, 240)]);
      // 4) il mâchouille (4 coups de mâchoire, éclats qui volent)
      for (let i = 0; i < 4; i++) {
        mimicSound('chomp');
        crumbs.animate([{ opacity: 1, transform: 'translate(0,0) scale(.6)' }, { opacity: 0, transform: 'translate(' + (i % 2 ? 6 : -6) + 'px,-16px) scale(1.4)' }], { duration: 380, easing: 'ease-out' });
        await Promise.all([A(M, [{ transform: 'translate(0,-4px) scale(1.14,1.02)' }, { transform: 'translate(0,2px) scale(1.2,.94)' }, { transform: 'translate(0,-4px) scale(1.14)' }], { duration: 380, easing: 'ease-in-out' }),
          A(lid, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-7px) rotate(-5deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 380, easing: 'ease-in-out' })]);
      }
      await new Promise(r => setTimeout(r, 250));
      // 5) il recrache le coffre, qui rebondit à sa place
      mimicSound('spit'); if (navigator.vibrate && getPrefs().vibe !== false) navigator.vibrate([30, 40, 80]);
      await open(-26, -16, 180); M.style.zIndex = '1';                                              // le coffre ressort DEVANT la gueule
      await Promise.all([A(M, [{ transform: 'translate(0,-48px) scale(1.08)' }], { duration: 300, easing: 'ease-out' }),
        A(chest, [{ transform: 'translateY(-10px) scale(.5)', opacity: 1 }, { transform: 'translateY(16px) scale(1.06) rotate(9deg)', opacity: 1, offset: .55 }, { transform: 'translateY(-4px) scale(.98) rotate(-4deg)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: 'ease-out' })]);
      // 6) il repart en arrière, derrière le coffre
      await open(0, 0, 220);
      await A(M, [{ transform: 'translate(0,-48px) scale(1.08)', opacity: 1 }, { transform: 'translate(0,-40px) scale(.7)', opacity: 1, offset: .5 }, { transform: 'translate(0,-12px) scale(.55)', opacity: 0 }], { duration: 750, easing: 'ease-in' });
    }
  } catch (e) {}
  M.remove(); chest.getAnimations().forEach(a => a.cancel()); chest.style.position = chest.style.zIndex = '';
  _mmRun = false; isAnimating = false; btn.disabled = wasDis && !canOpen();
  try { localStorage.setItem(CHANNEL.lsk('arcane-mimic'), String((+localStorage.getItem(CHANNEL.lsk('arcane-mimic')) || 0) + 1)); } catch (e) {}   // compteur local (futur succès éventuel)
}
document.addEventListener('DOMContentLoaded', () => { const c = document.getElementById('chest-svg'); if (c) c.addEventListener('click', mimicClick); });
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.card-link,[title="Accéder au Grimoire"],.sup-slot,[title="Soutenir le projet"],.inv-item'); if (!t) return;   // statistiques de navigation (aucun effet de jeu)
  cst('clk'); cst('clk.' + (t.classList.contains('card-link') ? 'fiche' : t.classList.contains('inv-item') ? 'invFiche' : t.classList.contains('sup-slot') ? 'discord' : t.title === 'Soutenir le projet' ? 'kofi' : 'grimoire')); }, true);

// ============================================================
// OPEN CHEST
// ============================================================
let isAnimating=false;
// ============================================================
// v2.a3.70 — NOUVELLE OUVERTURE : charge du coffre, écran blanc (la marque du jeu), la VRAIE carte de l'objet jaillit
// du coffre en grand (même carte que « Voir la carte ») ; à sa fermeture, le bloc de résultat avec « Ouvrir un autre coffre ».
// Sons « enhanced » (sonCharge / sonImpact / sonRevelation) ; les sons d'origine restent (playClickSound…) pour un futur skin « son OG ».
// ============================================================
const CHARGE_S = 2.1;   // v2.a3.71 : un poil plus long pour le suspense (1,5 s avant)
const sonOG = () => { const p = getPrefs(); return p.son === 'og' || p.sonOG === true; };   // Personnalisation › Son d'ouverture
function openChest(){ return openChestV2(); }   // v2.a3.72 : l'ancienne ouverture (openChestOG) est retirée ; ses sons restent (Personnalisation › Son d'ouverture › Originel)
// tirage + inscription dans l'inventaire (logique d'origine, inchangée)
function tirerLoot(special){
  let bonusFr = 0, rarity = rollRarity();
  if(special){ const r = rollSpecial(); rarity = r.rarity; bonusFr = r.frags; }
  const lootStr = rollLoot(rarity);
  const [name, , type, actualRarity] = lootStr.split('|');
  const finalRarity = actualRarity || rarity;
  if (state.chromaLast == null) state.chromaLast = state.chestsOpened || 0;
  const chroma = !!CHROMA_OF[lootStr] && ((state.chestsOpened || 0) + 1 - state.chromaLast >= CHROMA_PITIE || Math.random() < (CHROMA_RATE[finalRarity] || .01));
  const gotKey = chroma ? CHROMA_OF[lootStr] : lootStr;
  state.inventory[gotKey] = (state.inventory[gotKey] || 0) + 1;
  state.chestsOpened = (state.chestsOpened || 0) + 1;
  if (chroma) { state.chromaLast = state.chestsOpened; cst('chroma'); cst('chroma.' + finalRarity); cstMs('chroma'); }
  cst('open'); cst('open.' + finalRarity); if(special){ cst('spOpen'); cst('spOpen.' + finalRarity); if(bonusFr) cst('spFr', bonusFr); } cstMs('open');
  let forged = 0;
  if(bonusFr){ state.fragments = (state.fragments || 0) + bonusFr; while(state.fragments >= FRAGS_PER_KEY){ state.fragments -= FRAGS_PER_KEY; state.keys++; forged++; } }
  saveState();
  const link = gotKey.split('|')[1] || '', oid = /^#obj-\d{4}c?$/.test(link) ? link.slice(1) : '';
  return { name, link, type, rarity: finalRarity, chroma, special, bonusFr, forged, oid };
}
function openChestV2(){
  try { const ob = document.getElementById('open-btn'); if (ob) ob.classList.remove('hint'); } catch (e) {}
  if(_authPending){ showToast('⏳ Synchronisation avec ton compte…'); return; }
  if(isAnimating) return;
  if (perime(30000)) { try { getAudioCtx().resume(); } catch (e) {} const ob = document.getElementById('open-btn'); if (ob) ob.disabled = true;   // clés peut-être déjà utilisées sur l'autre appareil
    fraichir(30000).then(() => { updateTimer(); if (canOpen()) openChestV2(); else showToast('Vos clés ont déjà servi sur votre autre appareil.', 4500); }); return; }
  const special = specialPending() > 0;
  if(isAnimating||(!special&&state.keys<=0)) return;
  isAnimating = true;
  if(sonOG()) playClickSound(); else sonCharge();
  if(special) state.spUsed=(state.spUsed||0)+1;
  else { state.keys--; if(state.keys===MAX_KEYS-1) state.lastRegen=Date.now(); }
  saveState(); updateTimer();
  const btn = document.getElementById('open-btn'), chest = document.getElementById('chest-svg'), glow = document.getElementById('chest-glow'), wrap = document.getElementById('chest-wrap');
  btn.disabled = true; chest.style.animationDuration = (sonOG() ? 1.5 : CHARGE_S) + 's'; chest.classList.add('shake'); wrap.classList.add('charge');
  glow.style.animation = 'breathe 0.3s ease-in-out infinite';
  const L = tirerLoot(special);
  if (L.oid) { try { fetch('data/svg/' + L.oid.replace(/c$/, '') + '.svg'); } catch (e) {} }   // l'illustration arrive pendant la charge
  if(navigator.vibrate && getPrefs().vibe!==false) navigator.vibrate([20,80,20,70,25,55,30,45,40,35,50,25,70]);
  setTimeout(()=>{
    const flash = document.getElementById('flash');
    flash.classList.add('fort'); flash.style.opacity = '1';
    if(navigator.vibrate && getPrefs().vibe!==false) navigator.vibrate([120,40,200]);
    if(sonOG()) playImpactSound(); else sonImpact(L.rarity);
    setTimeout(()=>{
      chest.classList.remove('shake'); chest.style.animationDuration = ''; wrap.classList.remove('charge'); glow.style.animation = '';
      wrap.style.display = 'none'; btn.style.display = 'none';
      buildCard(L.name, L.link, L.type, L.rarity, L.chroma);
      if(L.special) document.getElementById('card-inner').insertAdjacentHTML('beforeend', '<div class="card-spc">' + (L.bonusFr ? 'Coffre de l\'Artefact · +' + L.bonusFr + ' fragment' + (L.bonusFr > 1 ? 's' : '') + ' de clé' + (L.forged ? ' → ' + L.forged + ' clé' + (L.forged > 1 ? 's' : '') + ' forgée' + (L.forged > 1 ? 's' : '') : '') : 'Coffre de l\'Artefact') + '</div>');
      majAgain(); updateTimer();
      if(sonOG()) playRevealSound(L.rarity); else sonRevelation(L.rarity);
      const carte = L.oid && typeof CarteObjet !== 'undefined' && typeof OBJETS !== 'undefined';
      if (carte) { ouvrirCarteObjet(L.oid, { loot: L.rarity, onFermer: montrerResultat }); requestAnimationFrame(() => { flash.style.opacity = '0'; setTimeout(() => flash.classList.remove('fort'), 900); }); }
      else { flash.style.opacity = '0'; flash.classList.remove('fort'); montrerResultat(); }
      if (L.chroma) setTimeout(() => showToast('✦ Version CHROMATIQUE ! Une pièce rarissime pour ta collection.', 5000), 1400);
    }, 160);
  }, sonOG() ? 1500 : CHARGE_S * 1000);
}
// bloc de résultat (après la carte) : retourné, puis le bouton pour enchaîner
function montrerResultat(){
  const ca = document.getElementById('card-area'); if (ca.style.display === 'block') return;
  ca.style.display = 'block'; ca.classList.add('apres');
  requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('card-flip').classList.add('flipped')));
  isAnimating = false; majAgain();
  const ag = document.getElementById('again-btn'); if (ag) setTimeout(() => { try { ag.focus({ preventScroll: true }); } catch (e) {} }, 700);
}
function majAgain(){
  const ag = document.getElementById('again-btn'); if (!ag) return; const plus = canOpen();
  ag.classList.toggle('vide', !plus);
  const t = ag.querySelector('.ag-t'); if (t) t.textContent = plus ? 'Ouvrir un autre coffre' : 'Retour au coffre';
}

// ---- Sons « enhanced » (Web Audio, synthèse) : même esprit que les sons d'origine, en beaucoup plus ample ----
let _verb = null;
function reverbe(ctx){   // salle de pierre : réponse impulsionnelle générée (bruit à décroissance), partagée
  if (_verb && _verb.context === ctx) return _verb;
  const n = ctx.sampleRate * 2.2 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate);
  const k = Math.exp(-6.5 / n);   // v2.a3.72 perf : décroissance exponentielle en multiplication (plus de Math.pow par échantillon)
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let e = 1; for (let i = 0; i < n; i++, e *= k) d[i] = (Math.random() * 2 - 1) * e; }
  const cv = ctx.createConvolver(); cv.buffer = ir; const g = ctx.createGain(); g.gain.value = .55; cv.connect(g); g.connect(ctx.destination); _verb = cv; return cv;
}
addEventListener('pointerdown', () => { if (!soundOn()) return; let c; try { c = getAudioCtx(); } catch (e) { return; } (window.requestIdleCallback || setTimeout)(() => { try { reverbe(c); } catch (e) {} }); }, { once: true, passive: true });   // contexte créé PENDANT le toucher (iOS), réverbération préparée au repos
function sortie(ctx, g, sec){ g.connect(ctx.destination); if (sec) { const s = ctx.createGain(); s.gain.value = sec; g.connect(s); s.connect(reverbe(ctx)); } }
function bruit(ctx, dur){ const b = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur | 0), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; return s; }
function sonCharge(){
  if(!soundOn()) return;
  try{
    const ctx = getAudioCtx(), t0 = ctx.currentTime, D = CHARGE_S;
    // cliquetis du verrou qui s'accélère (l'ADN du son d'origine), plus brillant
    let t = t0, iv = .2;
    for (let i = 0; i < 16 && t < t0 + D - .05; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 900 + i * 170; f.Q.value = 6;
      o.type = 'square'; o.frequency.value = 110 + i * 26; o.connect(f); f.connect(g); sortie(ctx, g, .25);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + .07);
      o.start(t); o.stop(t + .08); t += iv; iv = Math.max(.045, iv * .82);
    }
    // grondement qui monte (dents de scie filtrées), souffle d'éther qui enfle
    const dr = ctx.createOscillator(), dr2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), gd = ctx.createGain();
    dr.type = dr2.type = 'sawtooth'; dr.frequency.setValueAtTime(42, t0); dr.frequency.exponentialRampToValueAtTime(96, t0 + D); dr2.frequency.setValueAtTime(42.6, t0); dr2.frequency.exponentialRampToValueAtTime(97.5, t0 + D);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(140, t0); lp.frequency.exponentialRampToValueAtTime(1800, t0 + D);
    dr.connect(lp); dr2.connect(lp); lp.connect(gd); sortie(ctx, gd, .3);
    gd.gain.setValueAtTime(0, t0); gd.gain.linearRampToValueAtTime(.22, t0 + D * .9); gd.gain.linearRampToValueAtTime(0, t0 + D + .05);
    dr.start(t0); dr2.start(t0); dr.stop(t0 + D + .1); dr2.stop(t0 + D + .1);
    const nz = bruit(ctx, D), bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(400, t0); bp.frequency.exponentialRampToValueAtTime(9500, t0 + D);
    nz.connect(bp); bp.connect(gn); sortie(ctx, gn, .5); gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(.16, t0 + D * .95); gn.gain.linearRampToValueAtTime(0, t0 + D + .04); nz.start(t0);
    // sifflement d'éther qui grimpe très haut sur la dernière seconde (le suspense)
    [[1, .05], [1.5, .025]].forEach(([m, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(), ts = t0 + D * .45; o.type = 'sine'; o.frequency.setValueAtTime(600 * m, ts); o.frequency.exponentialRampToValueAtTime(4200 * m, t0 + D);
      o.connect(g); sortie(ctx, g, .6); g.gain.setValueAtTime(0, ts); g.gain.linearRampToValueAtTime(v, t0 + D - .05); g.gain.linearRampToValueAtTime(0, t0 + D + .03); o.start(ts); o.stop(t0 + D + .05); });
  }catch(e){}
}
function sonImpact(rarity){
  if(!soundOn()) return;
  try{
    const ctx = getAudioCtx(), t = ctx.currentTime, hi = rarity === 'L' || rarity === 'A';
    // coup sourd saturé (sub) + second coup d'octave
    const dist = ctx.createWaveShaper(), cu = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i * 2 / 512 - 1; cu[i] = Math.tanh(x * 3.2); } dist.curve = cu;
    [[70, 1], [140, .45]].forEach(([f, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(18, t + .7);
      o.connect(dist); dist.connect(g); sortie(ctx, g, .6); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .8); o.start(t); o.stop(t + .85); });
    // éclat de verre / craquement
    const n = bruit(ctx, .35), hp = ctx.createBiquadFilter(), gn = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 1800; n.connect(hp); hp.connect(gn); sortie(ctx, gn, .9);
    gn.gain.setValueAtTime(.5, t); gn.gain.exponentialRampToValueAtTime(.001, t + .3); n.start(t);
    // nappe lumineuse (l'écran blanc) : accord tenu qui s'ouvre
    const acc = hi ? [523, 659, 784, 1046, 1318] : [392, 494, 587, 784];
    acc.forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (i % 2 ? 6 : -6); o.connect(g); sortie(ctx, g, 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.start(t); o.stop(t + 1.7); });
  }catch(e){}
}
function sonRevelation(rarity){
  if(!soundOn()) return;
  try{
    const ctx = getAudioCtx(), t = ctx.currentTime + .08, hi = rarity === 'L' || rarity === 'A';
    const G = { C: [261, 330, 392], PC: [261, 330, 392, 523], R: [293, 370, 440, 587], TR: [311, 415, 523, 622, 830], L: [329, 415, 523, 659, 830, 1046, 1319], A: [277, 370, 466, 587, 740, 932, 1175, 1480] };
    const notes = G[rarity] || G.C, pas = hi ? .085 : .095;
    // arpège en cloches (sinus + harmonique) doublé à l'octave grave
    notes.forEach((f, i) => { const d = t + i * pas;
      [[f, hi ? .16 : .12, 'sine'], [f * 2, .04, 'sine'], [f / 2, .05, 'triangle']].forEach(([fr, v, ty]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = ty; o.frequency.value = fr; o.connect(g); sortie(ctx, g, .8);
        g.gain.setValueAtTime(0, d); g.gain.linearRampToValueAtTime(v, d + .012); g.gain.exponentialRampToValueAtTime(.001, d + (hi ? 1.4 : .9)); o.start(d); o.stop(d + (hi ? 1.5 : 1)); }); });
    // chœur (scies désaccordées filtrées) pour les grandes raretés
    if (rarity === 'TR' || hi) {
      const end = t + notes.length * pas, base = notes[0], acc = rarity === 'A' ? [base, base * 1.25, base * 1.5, base * 2] : [base, base * 1.26, base * 1.5];
      acc.forEach(f => [-8, 8].forEach(dt => { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; lp.type = 'lowpass'; lp.frequency.value = 1400;
        o.connect(lp); lp.connect(g); sortie(ctx, g, 1); g.gain.setValueAtTime(0, end - .1); g.gain.linearRampToValueAtTime(hi ? .03 : .02, end + .3); g.gain.exponentialRampToValueAtTime(.001, end + (hi ? 2.6 : 1.6)); o.start(end - .1); o.stop(end + 2.7); }));
    }
    // scintillement final (Légendaire, Artefact)
    if (hi) for (let i = 0; i < 10; i++) { const d = t + notes.length * pas + i * .06, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 2200 + Math.random() * 2600; o.connect(g); sortie(ctx, g, .9);
      g.gain.setValueAtTime(0, d); g.gain.linearRampToValueAtTime(.03, d + .005); g.gain.exponentialRampToValueAtTime(.001, d + .25); o.start(d); o.stop(d + .3); }
  }catch(e){}
}

function buildCard(name,link,type,rarity,chroma){
  const card=document.getElementById('loot-card');
  card.className=`loot-card r-${rarity}` + (chroma ? ' chroma' : '');
  const isHigh=rarity==='L'||rarity==='A';
  if(isHigh) createParticles(card,rarity);
  else card.querySelectorAll('.particle').forEach(p=>p.remove());

  const color=RARITY_COLORS[rarity];
  const icon=typeIcon(type);
  const nameClass=rarity==='A'?'artefact-glow':rarity==='L'?'legendary-glow':'';

  const oid = /^#obj-\d{4}c?$/.test(link || '') ? link.slice(1) : '';   // v2.a3.38 : objet du catalogue MCC → sa carte en modale
  const linkHTML = oid
    ? '<button type="button" class="card-link" onclick="ouvrirCarteObjet(\'' + oid + '\')">'
      + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>'
      + 'Voir la carte</button>'
    : (link && link !== '#')
    ? '<a class="card-link" href="' + link + '" target="_blank" rel="noopener">'
      + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>'
      + 'Voir la fiche</a>'
    : '';
  document.getElementById('card-inner').innerHTML =
    '<div style="display:flex;align-items:center;gap:12px;">'
    + '<div class="card-type-icon" style="color:' + color + ';border-color:' + color + '33">' + icon + '</div>'
    + '<div>'
    + '<div class="card-rarity rc-' + rarity + '">' + (RARITY_LABELS[rarity]||rarity) + '</div>'
    + '<div class="card-type" style="margin-top:2px">'
    + '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" opacity=".5"><circle cx="12" cy="12" r="4"/></svg>' + type
    + '</div></div></div>'
    + (chroma ? '<div class="lc-irisw" aria-hidden="true"><div class="lc-iris"></div></div><div class="card-chroma">✦ Chromatique ✦</div>' : '')
    + '<div class="card-name ' + nameClass + '" style="color:' + color + '">' + name + '</div>'
    + linkHTML;
}

function resetToChest(){
  document.getElementById('card-area').style.display='none'; document.getElementById('card-area').classList.remove('apres');
  document.getElementById('card-flip').classList.remove('flipped');
  document.getElementById('chest-wrap').style.display='flex';
  const btn=document.getElementById('open-btn');
  btn.style.display=''; btn.disabled=!canOpen(); refreshSpecialChest();
  updateTimer();
}

// ============================================================
// INVENTORY SIDEBAR
// ============================================================
let activeTab='all';
function openSidebar(){ cst('inv'); document.getElementById('sidebar').classList.add('open'); document.getElementById('overlay').classList.add('show'); renderInventory(); }
function closeSidebar(){
  if (isProfileOpen) {
    // Si on est dans le profil, fermer d'abord le détail ou le profil pour revenir à l'inventaire
    const detailView = document.getElementById('profile-detail-view');
    const gridView = document.getElementById('profile-grid-view');
    const titleText = document.getElementById('sidebar-title-text');
    if (detailView && detailView.style.display === 'flex') {
      detailView.style.display = 'none';
      if (gridView) gridView.style.display = 'grid';
      if (titleText) titleText.textContent = '✦ Profil & Modules';
      return;
    }
    isProfileOpen = false;
    const invView = document.getElementById('inventory-view');
    const profPanel = document.getElementById('profile-panel');
    if (invView) invView.style.display = 'flex';
    if (profPanel) profPanel.style.display = 'none';
    if (titleText) titleText.textContent = '✦ Inventaire';
    return;
  }
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

function recycleByIndex(idx, e){ recycleItem(window._invKeys[idx], e); }
// Rangée de clés (v2.a3.30) : tant que les clés tiennent à côté du texte, rien ne change ; sinon le texte « CLÉS DISPONIBLES » passe SOUS les clés,
// qui se répartissent sur 3 lignes au plus (centrées) ; au-delà, elles rétrécissent (24 px minimum) au lieu de déborder.
let _fkSig = '';
function fitKeys() {
  const P = document.querySelector('.keys-panel'), K = document.getElementById('keys-icons'); if (!P || !K) return;
  const n = K.children.length, W = P.clientWidth - 40, sig = n + '|' + W; if (sig === _fkSig) return; _fkSig = sig;
  const many = n * 40 > W - 170;                                  // 40 = case 32 px + espace 8 px ; 170 = place minimale du texte
  P.classList.toggle('many', many);
  let z = 32; if (many) { const per = Math.ceil(n / 3); z = Math.max(24, Math.min(32, Math.floor(W / per) - 8)); }
  K.style.setProperty('--kz', z + 'px');
}
addEventListener('resize', () => { _fkSig = ''; fitKeys(); });
// ============================================================
// COFFRE DE L'ARTEFACT (v2.a3.27) : recycler un artefact en double donne un coffre spécial + sa clé unique. Compteurs synchronisés (state.spGot / state.spUsed).
// Il est TOUJOURS le prochain coffre ouvert (prioritaire sur les clés normales, la recharge, les codes) et son apparence prime sur la Personnalisation.
// ★ RÉGLAGE : SPECIAL_A_RATE = chance d'un Artefact ; sinon 1 Légendaire + 1 à 5 fragments de clé.
// ============================================================
const SPECIAL_A_RATE = .30;
const specialPending = () => Math.max(0, (state.spGot || 0) - (state.spUsed || 0));
const canOpen = () => state.keys > 0 || specialPending() > 0;
const rollSpecial = () => Math.random() < SPECIAL_A_RATE ? { rarity: 'A', frags: 0 } : { rarity: 'L', frags: 1 + Math.floor(Math.random() * 5) };
// Coffre de l'Artefact (Trait Runique, cramoisi + or) : motif = losange de reliquaire au trait autour de la serrure, runes cramoisies
function chestArtefactSvg() {
  return chestRuneSvg({ id: 'ca', b1: '#260a1c', b2: '#110513', l1: '#3f0d2a', l2: '#260a1c', a1: '#e11d48', a2: '#fbbf24', c: '225,29,72', d: '251,191,36', r1: 'ᚨᚱᛏ', r2: '✦ ᛟ ✦',
    motif: '<path d="M70 50l22 19-22 19-22-19z" fill="none" stroke="rgba(251,191,36,.3)" stroke-width="1"/><path d="M70 55l16 14-16 14-16-14z" fill="none" stroke="rgba(225,29,72,.25)" stroke-width=".8"/>' });
}
// Applique (ou retire) l'apparence du coffre de l'Artefact ; appelée chaque seconde par updateTimer (garde par signature : coût nul)
let _spcSig = '';
function refreshSpecialChest(force) {
  if (isAnimating && !force) return;                            // pas de changement d'apparence pendant l'ouverture
  const n = specialPending(), sig = n > 0 ? 'on' : 'off'; if (!force && sig === _spcSig) return; _spcSig = sig;
  const cs = document.getElementById('chest-svg'), wrap = document.getElementById('chest-wrap'), R = document.documentElement, btn = document.getElementById('open-btn'); if (!cs) return;
  if (n > 0) { if (cs._def == null) cs._def = cs.innerHTML; cs.innerHTML = chestArtefactSvg(); cs.dataset.sk = 'spc'; R.dataset.spc = '1'; if (wrap) wrap.classList.add('spc'); if (btn) { btn.disabled = isAnimating; const sp = btn.querySelector('span'); if (sp) sp.textContent = 'OUVRIR LE COFFRE DE L\'ARTEFACT'; } }
  else { delete R.dataset.spc; if (wrap) wrap.classList.remove('spc'); if (cs.dataset.sk === 'spc') { cs.innerHTML = cs._def; delete cs.dataset.sk; } if (btn) { const sp = btn.querySelector('span'); if (sp) sp.textContent = 'OUVRIR LE COFFRE'; } if (typeof applyPerso === 'function') applyPerso(); }
}
// ★ FRAGMENTS RAPPORTÉS PAR UN RECYCLAGE selon la rareté (éditable ici). A (Artefact) = valeur provisoire, à décider plus tard.
const RECYCLE_FRAGS = { C:1, PC:2, R:3, TR:4, L:5, A:5 };
const recycleGain = lootKey => RECYCLE_FRAGS[lootKey.split('|')[3]] || 1;
function recycleItem(lootKey, e){
  e.stopPropagation();
  if(_authPending){ showToast('⏳ Synchronisation avec ton compte…'); return; }
  if (perime(30000)) { fraichir(30000).then(() => recycleItem(lootKey, e)); return; }   // doublon peut-être déjà recyclé sur l'autre appareil
  if(isChroma(lootKey)) return;                                  // CHROMATIQUE : jamais recyclé (gardé pour une future transmutation)
  if((state.inventory[lootKey]||0) < 2) return;                  // on ne recycle qu'un DOUBLON : le dernier exemplaire n'est jamais retiré (et la fusion cloud garde un plancher de 1)
  cst('rec'); cst('rec.' + lootKey.split('|')[3]);
  if(lootKey.split('|')[3]==='A'){                              // ARTEFACT (v2.a3.27) : coffre de l'Artefact + sa clé, ouvert en priorité
    state.inventory[lootKey]--; state.spGot=(state.spGot||0)+1; cst('spGot'); cstMs('spGot');
    saveState(); updateTimer(); renderInventory(); refreshSpecialChest(true);
    showToast('🜂 Coffre de l\'Artefact obtenu, avec sa clé ! Il sera le prochain ouvert.', 6000);
    return;
  }
  const gain = recycleGain(lootKey);
  state.inventory[lootKey]--;
  state.fragments = (state.fragments||0) + gain; cst('recFr', gain);
  // Fragments → clés (peut dépasser MAX_KEYS) ; plusieurs clés possibles d'un seul recyclage
  let forged = 0;
  while(state.fragments >= FRAGS_PER_KEY){ state.fragments -= FRAGS_PER_KEY; state.keys++; forged++; }
  saveState(); updateTimer();
  if(forged){
    showToast('✨ +' + gain + ' fragment' + (gain>1?'s':'') + ' → ' + forged + ' clé' + (forged>1?'s':'') + ' forgée' + (forged>1?'s':'') + ' !');
    document.getElementById('open-btn').disabled=false;
  } else {
    showToast('♻ +' + gain + ' fragment' + (gain>1?'s':'') + ' (' + state.fragments + '/' + FRAGS_PER_KEY + ')');
  }
  renderInventory();
}

function renderInventory(){
    // Badge joueur
  const badge = document.getElementById('player-badge');
  if(badge) badge.innerHTML = state.pseudo
    ? '<div style="display:flex; align-items:center; justify-content:space-between; width:100%;">'
      + '<div style="display:flex; align-items:center; gap:8px;">'
      + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
      + 'Mage :&nbsp;<strong>' + escapeLeaderboardHtml(state.pseudo) + '</strong>'
      + '</div>'
      + '<button class="menu-btn" onclick="toggleProfilePanel()" aria-label="Ouvrir le menu (profil, options, codes, patchnote)"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><defs><linearGradient id="mnb-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="url(#mnb-g)" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="url(#mnb-g)" stroke-width="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="url(#mnb-g)" stroke-width="1.6"/><path d="M17 13.2v7.6M13.2 17h7.6" stroke="url(#mnb-g)" stroke-width="1.6" stroke-linecap="round"/></svg><span>Menu</span></button>'
      + '</div>'
    : '';
  const search=document.getElementById('search-input').value.toLowerCase();
  const entries=Object.entries(state.inventory).filter(([,c])=>c>0);

  // Completion bar
  const totalUnique=loots.length;
  const discovered=uniquesDe(state.inventory), nChroma=chromaDe(state.inventory);
  const pct=totalUnique>0?Math.round(discovered/totalUnique*100):0;
  document.getElementById('completion-text').innerHTML=`Collection : ${discovered} / ${totalUnique} objets uniques` + (nChroma ? ` <span class="chroma-count" title="Objets chromatiques (collection à part)">✦ ${nChroma} / ${totalUnique}</span>` : '');
  document.getElementById('completion-pct').textContent=pct+'%';
  document.getElementById('completion-fill').style.width=pct+'%';

  // Tabs
  const tabs=document.getElementById('sidebar-tabs');
  const nDbl=entries.filter(([,c])=>c>1).length; if(activeTab==='dbl'&&!nDbl) activeTab='all';   // v2.a3.66 : filtre « Doublons » (doubles, triples et plus)
  const tabDefs=[['all','Tout']].concat(nChroma ? [['chroma','✦ Chroma']] : []).concat(nDbl ? [['dbl','Doublons ×' + nDbl]] : []).concat([['A','Artefact'],['L','Légendaire'],['TR','T. Rare'],['R','Rare'],['PC','P. Commun'],['C','Commun']]);
  tabs.innerHTML=tabDefs.map(([k,l])=>`<button class="tab-btn ${activeTab===k?'active':''}" onclick="setTab('${k}')">${l}</button>`).join('');

  // Filter + sort
  const order={A:0,L:1,TR:2,R:3,PC:4,C:5};
  const filtered=entries
    .filter(([k,c])=>{ const [n,,,r]=k.split('|'); return (activeTab==='all'||r===activeTab||(activeTab==='chroma'&&isChroma(k))||(activeTab==='dbl'&&c>1))&&(!search||n.toLowerCase().includes(search)); })
    .sort(([a],[b])=>{ const ra=a.split('|')[3],rb=b.split('|')[3]; return (order[ra]??9)-(order[rb]??9) || (isChroma(b)-isChroma(a)); });

  const list=document.getElementById('inv-list');
  if(!filtered.length){
    list.innerHTML=`<div class="inv-empty">Aucun objet trouvé.<br><br>Ouvrez des coffres pour<br>remplir votre inventaire.</div>`;
  } else {
    // Store keys in a temp lookup so onclick can reference by index safely
    window._invKeys = filtered.map(([k])=>k);
    list.innerHTML='<div class="inv-rb">' + filtered.map(([k,cnt],idx)=>{
      const [n,lnk,,rar]=k.split('|'), ch=isChroma(k);
      const extraHTML = ch ? (cnt > 1 ? '<span class="inv-count rc-' + rar + '">×' + cnt + '</span>' : '')
        : cnt > 1
        ? '<span class="inv-count rc-' + rar + '">×' + cnt + '</span>'
          + (rar === 'A' ? '<button class="recycle-btn rb-a" onclick="recycleByIndex(' + idx + ',event)" title="Recycler un doublon : coffre de l\'Artefact + sa clé">♻ Coffre</button>' : '<button class="recycle-btn" onclick="recycleByIndex(' + idx + ',event)" title="Recycler un doublon : +' + recycleGain(k) + ' fragment(s)">♻ +' + recycleGain(k) + '</button>')
        : '';
      const oid = objIdOf(k);                    // v2.a3.38 : clic → carte de l'objet en modale (plus de lien externe)
      return '<div class="inv-item"' + (oid ? ' onclick="ouvrirCarteObjet(\'' + oid + '\')"' : '') + '>'
        + '<div class="inv-dot" style="background:' + (RARITY_DOTS[rar]||'#666') + '"></div>'
        + '<span class="inv-name' + (ch ? ' inv-chroma' : '') + '">' + (ch ? '✦ ' : '') + n + '</span>'
        + extraHTML
        + '</div>';
    }).join('') + '</div>';
  }
  brancherRebond(list);

  // Stats
  const stats={A:0,L:0,TR:0,R:0,PC:0,C:0};
  new Set(Object.keys(state.inventory).filter(k=>state.inventory[k]>0).map(baseKeyOf)).forEach(k=>{ const r=k.split('|')[3]; if(stats[r]!==undefined) stats[r]++; });
  document.getElementById('inv-stats').innerHTML=Object.entries(stats).map(([k,v])=>`
    <div class="stat-chip"><span class="stat-num rc-${k}">${v}</span><span class="stat-lbl">${k}</span></div>`).join('');
}

function setTab(t){ activeTab=t; renderInventory(); }
// v2.a3.66 : effet « rebond » (rubber-banding) en bout de liste sur mobile. iPhone : rebond natif de Safari, rien à faire.
// Android : on tire la liste (amorti), elle revient en ressort au lâcher. Seul .inv-rb bouge (transform : géré par le compositeur).
function brancherRebond(el) {
  if (!el || el._rb || !matchMedia('(pointer: coarse)').matches || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
  el._rb = 1; el.style.overscrollBehaviorY = 'contain';
  let y0 = 0, d = 0, tire = false;
  const inner = () => el.querySelector('.inv-rb'), poser = v => { const i = inner(); if (i) i.style.transform = v ? 'translate3d(0,' + v.toFixed(1) + 'px,0)' : ''; };
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; d = 0; tire = false; const i = inner(); if (i) i.style.transition = 'none'; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const dy = e.touches[0].clientY - y0, haut = el.scrollTop <= 0, bas = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    if ((haut && dy > 0) || (bas && dy < 0)) { tire = true; d = Math.sign(dy) * Math.min(90, Math.pow(Math.abs(dy), .82) * .55); poser(d); }
    else if (tire) { tire = false; d = 0; poser(0); }
  }, { passive: true });
  const lacher = () => { if (!d) return; const i = inner(); if (i) { i.style.transition = 'transform .45s cubic-bezier(.2,1.4,.4,1)'; } d = 0; poser(0); };
  el.addEventListener('touchend', lacher, { passive: true }); el.addEventListener('touchcancel', lacher, { passive: true });
}

// v2.a3.38 : carte d'un objet du catalogue MCC en modale (carte-objet.js, SVG chargés à la demande depuis data/svg/). Compteurs cst « ov » / « ov.<id> ».
let _carteInit = false;
function ouvrirCarteObjet(id, opt) {
  if (typeof CarteObjet === 'undefined' || typeof OBJETS === 'undefined') return;
  if (!_carteInit) { _carteInit = true; CarteObjet.init({ objets: OBJETS, meta: (typeof OBJETS_META !== 'undefined' ? OBJETS_META : null), base: 'data/svg/', onOuvrir: oid => { cst('ov'); cst('ov.' + oid); } }); }
  CarteObjet.ouvrir(id, opt);
}

// v2.a3.33 : l'ancien mode Maître du Jeu (code secret, panneau, forcer Artefact, ajout d'objet) est SUPPRIMÉ partout (passoire à triche).
document.querySelector('.inv-btn').addEventListener('click', function(e){
  if(document.getElementById('sidebar').contains(e.target)) return;   // ignorer les clics venant de l'intérieur de la sidebar
  openSidebar();
},{capture:true});


// ============================================================
// TOAST
// ============================================================
let toastTimer=null;
function showToast(msg, ms){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),ms||2800);
}




// ============================================================
// INIT
// ============================================================
window.onload = function() {
  // Chemin RELATIF : le même code marche sur /coffre_des_arcanes/ et /coffre_des_arcanes_dev/ (sw.js ne met rien en cache en local).
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;       // vrai = une ancienne version tourne déjà dans cette page
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) { const b = document.getElementById('update-banner'); if (b) b.style.display = 'flex'; } });
    navigator.serviceWorker.register('sw.js')
      .then(reg => {
        console.log('SW enregistré', reg);
        // Vérification automatique des mises à jour du Service Worker
        reg.onupdatefound = () => {
          const installingWorker = reg.installing;
          installingWorker.onstatechange = () => {
            if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('Nouvelle version disponible. Rechargez la page.');
            }
          };
        };
      })
      .catch(err => console.error('Erreur SW', err));
  }

  loadState();
  processRegen();
  initStars();

  // Gestion de l'écran d'accueil avec l'authentification Google
  const welcome = document.getElementById('welcome-screen');
  
  // On s'appuie sur le state utilisateur ou le pseudo Google validé
  if (state.pseudo && state.pseudo.length >= 2) {
    // Joueur déjà connu sur cet appareil : l'écran d'accueil est masqué par la classe `fast` (posée dans <head>) ;
    // le Cloud est fusionné dès que Firebase répond → pendant ce court délai on bloque ouverture/recyclage (évite d'être écrasé par le Cloud).
    _authPending = true; setTimeout(() => { _authPending = false; _secours = true; }, 6000);   // hors-ligne : on débloque au bout de 6 s
    const ob = document.getElementById('open-btn'); if (ob) ob.disabled = true;
    bootApp();
  } else {
    // Nouveau joueur / Non connecté : afficher l'écran d'accueil, masquer #app
    const appElement = document.getElementById('app');
    if (appElement) {
      appElement.style.visibility = 'hidden';
      appElement.style.opacity = '0';
    }
  }
};

let _booted = false, _authPending = false;
function bootApp(){
  if (_booted) { updateTimer(); document.getElementById('open-btn').disabled = !canOpen(); runPendingKeyFx(); return; }
  _booted = true;
  updateTimer();
  setInterval(updateTimer, 1000);
  document.getElementById('open-btn').disabled = !canOpen();
  runPendingKeyFx();
  document.getElementById('card-area').style.display = 'none';
  document.getElementById('chest-wrap').style.display = 'flex';
}

function validateCustomPseudoInput(){
  const input = document.getElementById('custom-pseudo-input');
  const btn = document.getElementById('pseudo-submit-btn');
  if(!input || !btn) return;
  const val = input.value.trim();
  btn.disabled = val.length === 0;
}

async function submitCustomPseudo(){
  const input = document.getElementById('custom-pseudo-input');
  if(!input) return;
  const pseudoVal = input.value.trim();
  if(pseudoVal.length < 2){
    showToast("❌ Le pseudo doit contenir au moins 2 caractères");
    return;
  }
  state.pseudo = pseudoVal;
  saveState();
  await saveGameDataToCloud();

  const welcome = document.getElementById('welcome-screen');
  const appEl = document.getElementById('app');
  if(welcome) welcome.classList.add('hidden');
  if(appEl){
    appEl.style.visibility = 'visible';
    appEl.style.opacity = '0';
    appEl.style.transition = 'opacity .5s ease';
    requestAnimationFrame(()=> requestAnimationFrame(()=>{ appEl.style.opacity = '1'; }));
  }

  bootApp();
  afterEntry();
  showToast("✨ Bienvenue Mage " + pseudoVal + " !");
}


// <!-- FOOTER TEXTES ET LOGIQUE JURIDIQUE -->
const LEGAL_TEXTS = {   // v2.a3.66 : textes mis à jour (objets originaux, plus de contenu SRD ; RGPD ; CGU)
mentions: {
        title: "Mentions Légales",
        body: "<p><strong>Le Coffre des Arcanes</strong> (Coffre, Voile &amp; Grimoire, Donjons) est une application de jeu gratuite, éditée à titre personnel et non commercial par <strong>Moulecake</strong> (Moulecake Corporation Company).<br><strong>Contact :</strong> killpubs@gmail.com</p>" +
          "<p><strong>Hébergement :</strong> GitHub, Inc. (88 Colin P Kelly Jr St, San Francisco, CA 94107, USA) via GitHub Pages. Comptes, sauvegardes et notifications : Google LLC / Firebase (1600 Amphitheatre Parkway, Mountain View, CA 94043, USA).</p>" +
          "<p><strong>Propriété intellectuelle :</strong> l'univers d'Ashnard, ses objets, sorts, créatures, textes, illustrations et sons sont des créations originales (« Ashnard - © MCC »). Toute reproduction sans autorisation est interdite.</p>" +
          "<p><strong>Polices :</strong> Cinzel et Inter (SIL Open Font License).</p>"
    },
    cgu: {
        title: "Conditions d'utilisation",
        body: "<p><strong>1. Objet.</strong> Le Coffre des Arcanes est un jeu gratuit, sans achat ni publicité. Les objets, clés, PO, Insignes et autres ressources n'ont aucune valeur réelle et ne peuvent être ni vendus ni échangés contre de l'argent.</p>" +
          "<p><strong>2. Compte.</strong> La connexion se fait avec un compte Google. Vous choisissez un pseudo public (classement, Registre, Arène) : il doit rester correct (pas d'insulte, de propos haineux ni d'usurpation). Un pseudo inapproprié peut être modifié ou un compte suspendu.</p>" +
          "<p><strong>3. Jeu loyal.</strong> Toute triche (modification des données, scripts, exploitation d'un bug) peut entraîner la remise à zéro du classement ou la suspension du compte. Signalez plutôt les bugs à l'adresse de contact.</p>" +
          "<p><strong>4. Évolution du jeu.</strong> Le jeu est en développement (versions de test « PTU » et alpha) : règles, équilibrage et contenus peuvent changer. L'éditeur s'efforce de ne jamais effacer la progression, sans pouvoir garantir l'absence de panne.</p>" +
          "<p><strong>5. Responsabilité.</strong> Le service est fourni tel quel, sans garantie de disponibilité.</p>" +
          "<p><strong>6. Fin.</strong> Vous pouvez supprimer votre compte à tout moment (Menu › Options). Ces conditions relèvent du droit français.</p>"
    },
    confidentialite: {
        title: "Confidentialité & Cookies",
        body: "<p><strong>Responsable :</strong> Moulecake, killpubs@gmail.com. Aucune donnée n'est vendue, louée ni utilisée pour de la publicité.</p>" +
          "<p><strong>Données reçues de Google</strong> (autorisations limitées à « email » et « profile ») : votre nom, votre adresse e-mail, votre photo de profil et un identifiant technique. Elles servent uniquement à vous connecter et à rattacher votre sauvegarde à votre compte. Aucun autre accès n'est demandé (ni contacts, ni Drive, ni agenda).</p>" +
          "<p><strong>Données de jeu :</strong> pseudo, progression (clés, objets, ressources), statistiques de jeu (totaux gagnés, clics, sorts lancés, temps de jeu, records) pour l'équilibrage, les défis et les quêtes. Sont <strong>publics</strong> : votre pseudo, votre place au classement et la fiche de votre mage des Donjons (équipement, rang, apparence, résultats d'Arène).</p>" +
          "<p><strong>Notifications</strong> (seulement si vous les activez dans Options) : un jeton technique de votre appareil et l'heure de vos rappels, envoyés via Firebase Cloud Messaging. Désactivables à tout moment (le jeton est alors supprimé).</p>" +
          "<p><strong>Base légale et durée :</strong> exécution du service que vous demandez en vous connectant. Les données sont conservées tant que le compte existe ; si un compte reste inactif plus de 3 ans, il peut être supprimé.</p>" +
          "<p><strong>Transferts hors UE :</strong> les données sont hébergées par Google (Firebase) et GitHub aux États-Unis, dans le cadre du Data Privacy Framework UE–États-Unis et des clauses contractuelles types de la Commission européenne.</p>" +
          "<p><strong>Vos droits (RGPD) :</strong> accès, rectification, effacement, limitation, opposition et portabilité. Menu › Options › supprimer le compte efface aussitôt votre sauvegarde et votre place au classement ; pour toute autre demande (dont l'effacement de votre fiche publique des Donjons), écrivez à killpubs@gmail.com (réponse sous un mois). Vous pouvez aussi saisir la CNIL (cnil.fr).</p>" +
          "<p><strong>Cookies et stockage techniques :</strong> session de connexion Firebase, sauvegarde locale du jeu, préférences (son, Mode optimisé, votre choix sur la mesure d'audience), cache hors ligne. Indispensables au jeu, ils sont exemptés de consentement.</p>" +
          "<p><strong>Mesure d'audience (uniquement avec votre accord) :</strong> si vous cliquez « Accepter », Google Analytics (Google LLC, via Firebase) mesure les pages vues, la durée des visites, le type d'appareil, la langue et une région approximative, avec un identifiant aléatoire en cookie (_ga, 13 mois au plus). Finalité : savoir quelles parties du jeu sont utilisées pour les améliorer. Pas de publicité : signaux Google et personnalisation publicitaire désactivés ; Google n'enregistre pas l'adresse IP complète. Conservation des données détaillées : 14 mois au plus. Votre choix est redemandé après 13 mois (6 mois en cas de refus). Vous pouvez le changer à tout moment : « Gérer mes choix » en bas de page, ou Menu › Options. Sans accord, rien n'est chargé.</p>" +
          "<p><strong>Votre pseudo dans les annonces (uniquement avec votre accord) :</strong> si vous l'acceptez dans « Vos choix », l'Académie peut citer votre pseudo de joueur (jamais votre e-mail ni votre compte Google) dans ses publications sur Discord, Ko-fi ou les réseaux : records, palmarès, remerciements. Votre choix est enregistré avec votre progression pour être respecté sur tous vos appareils. Vous pouvez le retirer à tout moment : Menu › Options, ou « Gérer mes choix » en bas de page.</p>" +
          "<p><strong>Newsletter :</strong> aucune. Vous ne recevrez jamais d'e-mail de prospection.</p>"
    },
    accessibilite: {
        title: "Accessibilité",
        body: "<p><strong>État :</strong> non conforme (aucun audit RGAA n'a été réalisé), mais l'accessibilité est prise en compte à chaque version.</p>" +
          "<p><strong>Ce qui est en place :</strong> thème sombre à fort contraste ; boutons nommés pour les lecteurs d'écran ; navigation au clavier et touche Échap dans les fenêtres ; respect du réglage « réduire les animations » du système ; <strong>Mode optimisé</strong> (icône lune, dans le Coffre, le Grimoire et les Donjons) qui coupe les effets décoratifs ; sons et vibrations désactivables ; Lexique intégré aux Donjons.</p>" +
          "<p><strong>Limites connues :</strong> certains mini-jeux en temps limité (Observer à l'Arène, Ordre de la Fosse) demandent de la rapidité ; certaines scènes illustrées n'ont pas de description textuelle complète.</p>" +
          "<p><strong>Signaler un problème :</strong> killpubs@gmail.com. Sans réponse satisfaisante, vous pouvez contacter le Défenseur des droits (defenseurdesdroits.fr).</p>"
    }
};

// Lien direct (pied de page du clicker et des Donjons, écran de consentement Google) : ./?legal=mentions|cgu|confidentialite|accessibilite
document.addEventListener('DOMContentLoaded', () => { const t = new URLSearchParams(location.search).get('legal'); if (t && typeof LEGAL_TEXTS !== 'undefined' && LEGAL_TEXTS[t]) { history.replaceState(null, '', location.pathname); setTimeout(() => openLegalModal(t), 600); } });
function openLegalModal(type) {
    const modal = document.getElementById('legal-modal');
    const title = document.getElementById('legal-modal-title');
    const body = document.getElementById('legal-modal-body');
    
    if (modal && title && body && LEGAL_TEXTS[type]) {
        title.innerHTML = LEGAL_TEXTS[type].title;
        body.innerHTML = LEGAL_TEXTS[type].body;
        modal.style.display = 'flex';
    }
}

function closeLegalModal() {
    const modal = document.getElementById('legal-modal');
    if (modal) modal.style.display = 'none';
}

// Fermer la modale si on clique à côté de la boîte de dialogue
window.addEventListener('click', function(e) {
    const modal = document.getElementById('legal-modal');
    if (e.target === modal) closeLegalModal();
});

// --- GESTION FIREBASE & SAUVEGARDE CLOUD ---
if (typeof window.onAuthStateChanged === 'function') {
  window.onAuthStateChanged(window.auth, async (user) => {
    const loginBtn = document.getElementById("google-login-btn");
    const userDisplay = document.getElementById("user-display-name");
    const pseudoContainer = document.getElementById("pseudo-modal-container");

    if (user) {
      try { CHANNEL.verifTesteur(user.uid); } catch (e) {}   // v2.a3.38 : PTU fermé sauf testeurs autorisés (channel.js)
      setTimeout(syncAnnonces, 2500);   // fenêtre « Vos choix » : accord « pseudo dans les annonces »
      console.log("Joueur de l'Académie connecté :", user.email || user.uid);
      if (loginBtn) loginBtn.style.display = "none"; // Masquer le bouton de login car connecté
      { const cs = document.getElementById("wl-consent"); if (cs) cs.style.display = "none"; }
      if (userDisplay) {
        userDisplay.innerText = user.email || user.displayName || "Mage Authentifié";
        userDisplay.style.display = "inline";
      }
      await loadGameDataFromCloud(user.uid);
      _authPending = false;

      // Vérifier si le pseudo est déjà défini dans le state ou Firestore
      if (state.pseudo && state.pseudo.length >= 2) {
        if (pseudoContainer) pseudoContainer.style.display = "none";
        const welcome = document.getElementById('welcome-screen');
        const appEl = document.getElementById('app');
        if (welcome) welcome.classList.add('hidden');
        if (appEl) {
          appEl.style.visibility = 'visible';
          appEl.style.opacity = '1';
        }
        bootApp();
        afterEntry();                                            // patchnote (1 fois par version) puis invitation aux notifications
      } else {
        // Pas de pseudo défini : afficher la modale de saisie de pseudo bloquante
        document.documentElement.classList.remove('fast');
        if (pseudoContainer) pseudoContainer.style.display = "flex";
      }
    } else {
      console.log("Mode Invité / Non connecté");
      _authPending = false; _secours = true; document.documentElement.classList.remove('fast');   // pas connecté : on affiche l'écran d'accueil
      if (loginBtn) loginBtn.style.display = "flex";
      const cs = document.getElementById("wl-consent"); if (cs) cs.style.display = "";
      if (userDisplay) userDisplay.style.display = "none";
      if (pseudoContainer) pseudoContainer.style.display = "none";
      const welcome = document.getElementById('welcome-screen');
      if (welcome) welcome.classList.remove('hidden');
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.style.visibility = 'hidden';
        appEl.style.opacity = '0';
      }
    }
  });
}

document.getElementById("google-login-btn")?.addEventListener("click", () => {
  if (!window.auth) return;
  if (window.auth.currentUser) {
    window.signOut(window.auth).then(() => console.log("Déconnexion réussie"));
  } else {
    const provider = new window.GoogleAuthProvider();
    window.signInWithPopup(window.auth, provider)
      .then((result) => {
        console.log("Connexion réussie :", result.user.displayName);
      })
      .catch((error) => {
        console.error("Erreur de connexion :", error);
      });
  }
});

async function saveGameDataToCloud() { return syncState('manual'); }      // ancien nom conservé : tout passe par syncState()

// ============================================================
// PTU (test public, canal « ptu ») — le compte PTU est séparé du compte live (collections ptu_*, clés locales ptu-*).
// À la 1re entrée : le joueur choisit « copier mon compte live » (lecture SEULE du live, une seule fois) ou « repartir de zéro ».
// Il peut se réinitialiser à tout moment (Options). Aucune donnée ne repart vers le live : récompenses par codes / skins.
// ★ PTU_ENTRY_MODE (éditable) : 'ask' = le joueur choisit · 'copy' = copie imposée · 'zero' = départ à zéro imposé (selon le test voulu).
// ============================================================
const PTU_ENTRY_MODE = 'ask';
let _ptuSeed = null;
function ptuAsk(hasLive) {
  return new Promise(res => {
    const m = document.getElementById('ptu-modal'); if (!m) return res('zero');
    document.getElementById('ptu-copy').disabled = !hasLive;
    document.getElementById('ptu-nolive').style.display = hasLive ? 'none' : 'block';
    const done = k => { m.style.display = 'none'; res(k); };
    document.getElementById('ptu-copy').onclick = () => done('copy');
    document.getElementById('ptu-zero').onclick = () => done('zero');
    m.style.display = 'flex';
  });
}
async function ptuEntryGate(uid) {
  try {
    const ref = window.doc(window.db, CHANNEL.col('players'), uid);
    const mine = await window.getDoc(ref);
    if (mine.exists() && mine.data().state) return;                     // compte PTU déjà créé
    let live = null;                                                    // LECTURE SEULE du live (jamais d'écriture : garde-fou channel.js)
    try { const ls = await window.getDoc(window.doc(window.db, 'players', uid)); live = ls.exists() ? ls.data() : null; } catch (e) { console.warn('PTU : lecture du live impossible', e.code || e); }
    const hasLive = !!(live && live.state);
    let mode = PTU_ENTRY_MODE === 'ask' ? await ptuAsk(hasLive) : PTU_ENTRY_MODE;
    if (mode === 'copy' && !hasLive) mode = 'zero';
    if (mode === 'copy') {
      const st = unpackState(live.state); delete st.uid; delete st.rev; delete st.savedAt; delete st.schema;
      _ptuSeed = st;
      if (live.clicker && live.clicker.json) { try { await window.setDoc(ref, { clicker: live.clicker }, { merge: true }); } catch (e) { console.warn('PTU : copie du clicker', e); } }
    } else {
      _ptuSeed = Object.assign(freshState(), { pseudo: (live && (live.pseudo || (live.state && live.state.pseudo))) || '' });
    }
    if (_ptuSeed && !_ptuSeed.pseudo && live) _ptuSeed.pseudo = live.pseudo || '';
  } catch (e) { console.error('PTU : entrée', e); }
}
function confirmPtuReset() {
  const modal = document.getElementById('profile-action-modal'), title = document.getElementById('profile-modal-title'), body = document.getElementById('profile-modal-body');
  const inputWrap = document.getElementById('profile-modal-input-wrap'), input = document.getElementById('profile-modal-confirm-input'), btn = document.getElementById('profile-modal-confirm-btn');
  if (!(modal && title && body && btn)) return;
  title.textContent = '🧪 Réinitialiser mon compte PTU';
  body.innerHTML = 'Ton compte <b>PTU</b> sera effacé (objets, clés, clicker de CE test), puis tu choisiras à nouveau : copier ton live ou repartir de zéro.<br><b>Ton compte live n\'est pas touché.</b><br><br>Tape <b>REINITIALISER</b> pour confirmer :';
  if (inputWrap) inputWrap.style.display = 'block'; if (input) input.value = '';
  btn.textContent = 'Réinitialiser le PTU'; btn.className = 'share-btn share-btn-danger'; btn.onclick = executePtuReset; modal.style.display = 'flex';
}
async function executePtuReset() {
  const input = document.getElementById('profile-modal-confirm-input');
  if (!CHANNEL.ptu) return;                                            // sécurité : n'existe qu'en PTU
  if (!input || input.value.trim().toUpperCase() !== 'REINITIALISER') { showToast('❌ Tape REINITIALISER pour confirmer.'); return; }
  closeProfileActionModal(); window._ptuResetting = true;
  try {
    const u = window.auth && window.auth.currentUser;
    if (u && window.deleteDoc) {
      await window.deleteDoc(window.doc(window.db, CHANNEL.col('players'), u.uid));
      try { await window.deleteDoc(window.doc(window.db, CHANNEL.col('leaderboard'), u.uid)); } catch (e) {}
    }
    CHANNEL.clearLocal(); showToast('🧪 Compte PTU réinitialisé…'); setTimeout(() => location.reload(), 900);
  } catch (e) { window._ptuResetting = false; console.error('PTU reset', e); showToast('❌ Réinitialisation impossible : ' + (e.code || e.message)); }
}

// À faire après chaque lecture du cloud : cadeau de version, puis gains du Grimoire et des Donjons (tous rejouables sans double gain)
function apresSynchro(res) {
  applyVersionUpdate();
  claimClickerFragments(res.clickerEarned); claimDonjonsFragments(res.donjonsEarned); claimDonjonsButin(res.donjonsButin);
}
async function loadGameDataFromCloud(uid) {
  try {
    if (CHANNEL.ptu) await ptuEntryGate(uid);                // PTU : 1re entrée = choix copie du live / départ à zéro
    const res = await syncState('login');                   // lit le cloud, fusionne avec le local (jamais d'écrasement), écrit le résultat
    _ptuSeed = null;
    if (res) { _suiteDue = false; apresSynchro(res); syncLeaderboardDoc(); }
    else { _suiteDue = true; _secours = true; claimClickerFragments(0); claimDonjonsFragments(0); }   // hors ligne : cadeau de version et objets des Donjons attendent la synchro (rien n'est perdu)
  } catch (e) {
    console.error("Erreur lors du chargement des données Cloud :", e);
  }
}

// --- LEADERBOARD & CLASSEMENT DES MAGES ---
document.addEventListener('DOMContentLoaded', () => {
  const lbVisited = localStorage.getItem(CHANNEL.lsk('arcane-lb-visited'));
  const btn = document.getElementById('leaderboard-btn');
  if (btn && !lbVisited) {
    btn.classList.add('pulsing');
  }
});

async function openLeaderboardModal() {
  cst('lb');
  const btn = document.getElementById('leaderboard-btn');
  if (btn) {
    btn.classList.remove('pulsing');
  }
  localStorage.setItem(CHANNEL.lsk('arcane-lb-visited'), 'true');

  const modal = document.getElementById('leaderboard-modal');
  const listContainer = document.getElementById('leaderboard-list');
  if (modal) modal.style.display = 'flex';
  if (listContainer) {
    listContainer.innerHTML = '<div style="text-align:center;color:var(--text-dim);padding:20px;">Chargement des arcanes du classement...</div>';
  }

  try {
    if (!window.db || !window.collection || !window.getDocs) {
      throw new Error("Firestore non disponible");
    }

    // ==========================================
    // LISTE DES COMPTES DE TEST À EXCLURE DU CLASSEMENT
    // Ajoute ici les UIDs Firebase de tes comptes de test
    // ==========================================
    const EXCLUDED_UIDS = [
      "e7olNUvRKaSdPPhzNMbyJgmAdUu1", // Exemple : Eliéta (compte test)
      "ZjnCVWvL0rTVorvimZREv1v6mwC2", //Pubkiller (compte test)
      // "AUTRE_UID_DE_TEST_ICI"
    ];

    const players = [];
    try {                                              // 1) mini-documents publics (léger)
      const lb = await window.getDocs(window.collection(window.db, CHANNEL.col('leaderboard')));
      lb.forEach(d => {
        if (EXCLUDED_UIDS.includes(d.id)) return;
        const x = d.data(); players.push({ pseudo: x.pseudo || 'Mage Anonyme', discovered: x.discovered || 0, school: x.school || '' });
      });
    } catch (e) { console.warn('Classement : collection leaderboard illisible, repli sur players', e.code || e); }

    if (!players.length) {                             // 2) repli (transition) : ancien mode, lit les documents joueurs complets
      const querySnapshot = await window.getDocs(window.collection(window.db, CHANNEL.col('players')));
      querySnapshot.forEach((docSnap) => {
        const uid = docSnap.id;
        if (EXCLUDED_UIDS.includes(uid)) return;
        const data = docSnap.data();
        const pState = data.state || {};
        const pseudo = pState.pseudo || data.pseudo || 'Mage Anonyme';
        const inventory = unpackInventory(pState.inventory);
        const discovered = uniquesDe(inventory);
        players.push({ pseudo, discovered });
      });
    }

    // Trier par ordre décroissant d'objets uniques découverts
    players.sort((a, b) => b.discovered - a.discovered);

    if (listContainer) {
      if (players.length === 0) {
        listContainer.innerHTML = '<div style="text-align:center;color:var(--text-dim);padding:20px;">Aucun mage enregistré pour le moment.</div>';
        return;
      }

      const totalUnique = (typeof loots !== 'undefined' && loots.length) ? loots.length : 464;
      const TOP_N = 10, me = (state && state.pseudo) ? String(state.pseudo) : '';
      let html = '';

      players.forEach((p, index) => {
        const rank = index + 1;
        const extra = rank > TOP_N ? ' lb-extra' : '';
        const pct = totalUnique > 0 ? Math.round((p.discovered / totalUnique) * 100) : 0;
        let podiumClass = '';
        if (rank === 1) podiumClass = 'podium-1';
        else if (rank === 2) podiumClass = 'podium-2';
        else if (rank === 3) podiumClass = 'podium-3';

        let rankDisplay = `#${rank}`;
        if (rank === 1) rankDisplay = '👑 1';
        else if (rank === 2) rankDisplay = '🥈 2';
        else if (rank === 3) rankDisplay = '🥉 3';

        html += `
          <div class="lb-row ${podiumClass}${extra}${me && p.pseudo === me ? ' lb-me' : ''}"${extra ? ' hidden' : ''}>
            <div class="lb-rank">${rankDisplay}</div>
            <div class="lb-pseudo" title="${escapeLeaderboardHtml(p.pseudo)}">${schoolDot(p.school)}${escapeLeaderboardHtml(p.pseudo)}</div>
            <div class="lb-score">${p.discovered} / ${totalUnique} obj.</div>
            <div class="lb-percent">${pct}%</div>
          </div>
        `;
      });

      if (players.length > TOP_N) html += '<button type="button" class="lb-more" id="lb-more">Voir le classement entier (' + players.length + ' mages)</button>';
      listContainer.innerHTML = html;
      const more = document.getElementById('lb-more');
      if (more) more.onclick = () => {                 // déplie / replie les rangs 11+ (le haut de la liste reste en place)
        const open = more.dataset.open !== '1';
        listContainer.querySelectorAll('.lb-extra').forEach(r => { r.hidden = !open; });
        more.dataset.open = open ? '1' : '0';
        more.textContent = open ? 'Réduire au Top 10' : 'Voir le classement entier (' + players.length + ' mages)';
        if (!open) listContainer.scrollTop = 0;
      };
    }
  } catch (err) {
    console.error("Erreur chargement leaderboard:", err);
    if (listContainer) {
      listContainer.innerHTML = '<div style="text-align:center;color:var(--c-a);padding:20px;">❌ Impossible de charger le classement depuis le Cloud.</div>';
    }
  }
}

function closeLeaderboardModal() {
  const modal = document.getElementById('leaderboard-modal');
  if (modal) modal.style.display = 'none';
}

function escapeLeaderboardHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// PONT CLICKER → FRAGMENTS (idempotent : earned − déjà réclamé)
function claimClickerFragments(cloudEarned) {
  // statistiques : voir cst('ckFr') plus bas
  let earned = cloudEarned || 0;
  try { const c = JSON.parse(localStorage.getItem(CHANNEL.lsk('coffre-clicker')) || '{}'); earned = Math.max(earned, (c.fr && c.fr.earned) || 0); } catch (e) {}
  const d = earned - (state.clickerClaimed || 0);
  if (d <= 0) return;
  state.clickerClaimed = earned; cst('ckFr', d);
  state.fragments = (state.fragments || 0) + d;
  let k = 0;
  while (state.fragments >= FRAGS_PER_KEY) { state.fragments -= FRAGS_PER_KEY; state.keys++; k++; }
  saveState(); updateTimer();
  if (k) document.getElementById('open-btn').disabled = false;
  showToast('✦ Clicker : +' + d + ' fragment(s)' + (k ? ' → +' + k + ' clé(s) !' : ''), k ? 7000 : 5000);
  if (k) { _pendingKeyFx += k; if (_booted) setTimeout(runPendingKeyFx, 400); }
}

// PONT DONJONS → COFFRE (D1, 2026-12-01) : la page Donjons cumule ses fragments gagnés dans players/{uid}.donjons.earned (+ copie locale
// « coffre-donjons »). Le Coffre en crédite la différence avec state.donjonsClaimed (idempotent : rejouable sans double gain ; fusion = max).
function claimDonjonsFragments(cloudEarned) {
  let earned = cloudEarned || 0;
  try { const c = JSON.parse(localStorage.getItem(CHANNEL.lsk('coffre-donjons')) || '{}'); if (c && c.uid && c.uid === (window.auth?.currentUser?.uid || '')) earned = Math.max(earned, (c.D && c.D.fr && c.D.fr.earned) || 0); } catch (e) {}
  const d = earned - (state.donjonsClaimed || 0);
  if (d <= 0) return;
  state.donjonsClaimed = earned; cst('djFr', d);
  state.fragments = (state.fragments || 0) + d;
  let k = 0;
  while (state.fragments >= FRAGS_PER_KEY) { state.fragments -= FRAGS_PER_KEY; state.keys++; k++; }
  saveState(); updateTimer();
  if (k) document.getElementById('open-btn').disabled = false;
  showToast('⚔ Donjons : +' + d + ' fragment(s)' + (k ? ' → +' + k + ' clé(s) !' : ''), k ? 7000 : 5000);
  if (k) { _pendingKeyFx += k; if (_booted) setTimeout(runPendingKeyFx, 400); }
}

// PONT DONJONS → COFFRE : OBJETS (Défis, 2026-12-01). La page Donjons liste les objets gagnés (relique de l'Antre…) dans
// players/{uid}.donjons.butin = [{ k, id }] (k unique, id « obj-NNNN » ou « obj-NNNNc » chromatique). Le Coffre ajoute chaque objet UNE fois :
// state.donjonsButin garde les k déjà récupérés (fusion = union). Rejouable sans double gain.
function claimDonjonsButin(cloudButin) {
  let liste = Array.isArray(cloudButin) ? cloudButin.slice() : [];
  try { const c = JSON.parse(localStorage.getItem(CHANNEL.lsk('coffre-donjons')) || '{}'); if (c && c.uid && c.uid === (window.auth?.currentUser?.uid || '') && c.D && c.D.defis && Array.isArray(c.D.defis.butin)) liste = liste.concat(c.D.defis.butin); } catch (e) {}
  const deja = new Set(state.donjonsButin || []), noms = [];
  liste.forEach(b => {
    if (!b || !b.k || deja.has(b.k)) return;
    const line = LOOT_BY_ID[b.id]; if (!line) return;                       // objet inconnu de cette version : on réessaiera plus tard
    deja.add(b.k); state.inventory[line] = (state.inventory[line] || 0) + 1; cst('djObj'); noms.push(line.split('|')[0] + (/c$/.test(b.id) ? ' ✦' : ''));
  });
  if (!noms.length) return;
  state.donjonsButin = [...deja]; saveState();
  showToast('⚔ Donjons : ' + noms.join(', ') + ' rejoint votre inventaire !', 7000);
}

// ============================================================
// ARRIVÉE D'UNE CLÉ GAGNÉE AU CLICKER : la clé d'or (5 éclats collés, joyau rouge) apparaît, puis vole se loger dans l'icône de clé
// ============================================================
let _pendingKeyFx = 0, _glowIdx = -1;
function goldKeySvg(){
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, f1 = n => n.toFixed(1);   // mêmes cassures que dans le Clicker
  const P = a => a.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('');
  const zig = B => Array.from({ length: 9 }, (_, i) => [-2 + (i + (i > 0 && i < 8 ? (rnd() - .5) * .6 : 0)) * 5.5, B + (rnd() - .5) * 8]);
  const cr = [70, 52, 36, 20].map(zig).map(z => '<path d="' + P(z) + '" fill="none" stroke="#241702" stroke-width="1"/><path d="' + P(z) + '" transform="translate(0 1)" fill="none" stroke="rgba(255,236,170,.7)" stroke-width=".5"/>').join('');
  return '<svg viewBox="0 0 40 112" width="100%" height="100%"><defs><linearGradient id="kfg" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="38" y2="0"><stop offset="0" stop-color="#8a6a1d"/><stop offset=".3" stop-color="#fff1b0"/><stop offset=".55" stop-color="#e8c04a"/><stop offset="1" stop-color="#7a5a14"/></linearGradient>'
    + '<radialGradient id="kfm" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fda4af"/><stop offset=".45" stop-color="#e11d48"/><stop offset="1" stop-color="#7f1030"/></radialGradient>'
    + '<clipPath id="kfc"><circle cx="20" cy="92" r="19"/><rect x="15" y="6" width="10" height="78" rx="3"/><rect x="24" y="4" width="14" height="10" rx="1.5"/><rect x="24" y="22" width="10" height="8" rx="1.5"/><rect x="24" y="40" width="8" height="7" rx="1.5"/></clipPath></defs>'
    + '<g fill="url(#kfg)" stroke="#fde68a" stroke-width=".9"><circle cx="20" cy="92" r="19"/><rect x="15" y="6" width="10" height="78" rx="3"/><rect x="24" y="4" width="14" height="10" rx="1.5"/><rect x="24" y="22" width="10" height="8" rx="1.5"/><rect x="24" y="40" width="8" height="7" rx="1.5"/></g>'
    + '<g clip-path="url(#kfc)">' + cr + '</g><circle cx="20" cy="92" r="13.5" fill="none" stroke="#5b3f0c" stroke-width=".9" opacity=".85"/>'
    + '<g transform="translate(20 92)"><circle r="9.4" fill="none" stroke="#5b3f0c" stroke-width="1.2"/><circle r="7.4" fill="url(#kfm)" stroke="#6b1020" stroke-width=".8"/><path d="M-7.4 0L0-7.4L7.4 0L0 7.4Z M-3.7-3.7L3.7 3.7M3.7-3.7L-3.7 3.7" fill="none" stroke="rgba(255,255,255,.32)" stroke-width=".5"/><ellipse cx="-2.4" cy="-3.1" rx="2" ry="1.1" fill="rgba(255,255,255,.8)" transform="rotate(-35 -2.4 -3.1)"/></g></svg>';
}
function runPendingKeyFx(){
  const n = Math.min(_pendingKeyFx, 3); _pendingKeyFx = 0; if (!n) return;
  const rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = () => [...document.querySelectorAll('#keys-icons .key-icon')];
  const run = i => {
    const idx = Math.max(0, state.keys - n + i), target = icons()[idx]; if (!target) return;
    const t = target.getBoundingClientRect(), cx = t.left + t.width / 2, cy = t.top + t.height / 2;
    const glow = () => { _glowIdx = idx; updateTimer(); setTimeout(() => { if (_glowIdx === idx) { _glowIdx = -1; updateTimer(); } }, 2200); };
    if (rm || !document.body.animate) { glow(); return; }
    const H = 112 / 40 * 54, sx = innerWidth / 2 - 27, sy = Math.max(70, innerHeight * .32) - H / 2;   // taille de départ : 54 × 151 px
    const k = document.createElement('div'); k.className = 'kfx'; k.style.cssText = 'width:54px;height:' + H + 'px'; k.innerHTML = goldKeySvg(); document.body.append(k);
    const endS = 30 / H;
    const appear = k.animate([{ transform: 'translate(' + sx + 'px,' + (sy + 40) + 'px) scale(.2) rotate(-25deg)', opacity: 0 }, { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1.15) rotate(6deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1) rotate(0)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'forwards' });
    appear.onfinish = () => {
      for (let g = 3; g >= 0; g--) {                     // traînée : 3 fantômes + la clé
        const el = g ? k.cloneNode(true) : k; if (g) { el.style.opacity = ''; document.body.append(el); }
        const fly = el.animate([{ transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1) rotate(0)', opacity: g ? .5 - g * .12 : 1 },
          { transform: 'translate(' + (sx + (cx - 27 - sx) * .35) + 'px,' + (sy - 50) + 'px) scale(.8) rotate(-14deg)', opacity: g ? .4 - g * .1 : 1, offset: .4 },
          { transform: 'translate(' + (cx - 27) + 'px,' + (cy - H / 2) + 'px) scale(' + endS + ') rotate(0)', opacity: g ? 0 : 1 }], { duration: 850, delay: g * 70, easing: 'cubic-bezier(.55,0,.75,.35)', fill: 'both' });
        fly.onfinish = () => { el.remove(); if (!g) {
          const ring = document.createElement('div'); ring.className = 'kfx-ring'; ring.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; document.body.append(ring);
          ring.animate([{ transform: 'translate(' + cx + 'px,' + cy + 'px) scale(.4)', opacity: 1 }, { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(3)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => ring.remove();
          glow(); if (i + 1 < n) setTimeout(() => run(i + 1), 250);
        } };
      }
    };
  };
  run(0);
}

// --- PROFIL UTILISATEUR & GESTION DU COMPTE ---
let isProfileOpen = false;

// Carte d'en-tête du menu Profil : pseudo + progression du codex
function refreshProfileHero() {
  try {
    const n = document.getElementById('pf-name'), sub = document.getElementById('pf-sub'), bar = document.getElementById('pf-bar-fill');
    if (!n) return;
    const total = (typeof loots !== 'undefined' && loots.length) || 0;
    const disc = uniquesDe(state.inventory);
    n.textContent = state.pseudo || 'Mage Anonyme';
    if (sub) sub.textContent = disc + (total ? ' / ' + total : '') + ' objets découverts';
    if (bar) bar.style.width = (total ? Math.round(disc / total * 100) : 0) + '%';
  } catch (e) {}
  refreshSchoolBadge();
}
// Badge d'école (clicker) : lu dans la sauvegarde locale du clicker (sp.school / sp.rank), affiché une fois l'école choisie (rang ≥ 2)
const SCHOOL_BADGE = { evo: ['Évocation', 25, 'M13 2L4 14h7l-1 8 9-12h-7z'], enc: ['Enchantement', 320, 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z'], ill: ['Illusion', 190, 'M4 4l7 5-3 4 4 7M20 4l-7 5 3 4-4 7'], nec: ['Nécromancie', 350, 'M16 3a9 9 0 1 0 5 12A7 7 0 0 1 16 3zM6 20L20 6'], abj: ['Abjuration', 215, 'M12 2l8 5v10l-8 5-8-5V7z'], div: ['Divination', 270, 'M2 12c4-7 16-7 20 0-4 7-16 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'], tra: ['Transmutation', 45, 'M6 3h12M6 21h12M7 3c0 6 10 6 10 12v6M17 3c0 6-10 6-10 12v6'], con: ['Conjuration', 150, 'M12 3a9 9 0 1 1-9 9M12 7a5 5 0 1 1-5 5M12 11a1 1 0 1 1-1 1'] };
function refreshSchoolBadge() {
  try {
    const el = document.getElementById('pf-school'); if (!el) return;
    const sp = clickerSp(), b = SCHOOL_BADGE[sp.school];
    if (!b) { el.hidden = true; return; }
    const rk = Math.max(1, Math.min(6, sp.rank | 0)), ro = ['I', 'II', 'III', 'IV', 'V', 'VI'][rk - 1], b2 = SCHOOL_BADGE[sp.school2];
    el.style.setProperty('--h', b[1]); el.textContent = b[0] + (b2 ? ' · ' + b2[0] : '') + ' — Rang ' + ro; el.hidden = false;
  } catch (e) {}
  applyPerso();
}
// ---- PERSONNALISATION (v2.a3.20) : sigil du profil, coffre et fond aux couleurs de son école. Choix limités aux écoles choisies au clicker (sp.school / sp.school2). Stocké sur l'appareil (PAS dans state : pas de risque pour syncState) ; synchro cloud = plus tard.
const PERSO_KEY = CHANNEL.lsk('coffre-perso');            // ancien stockage local (v2.a3.21) : migré une fois vers state.perso (ts = 1 → le cloud l'emporte)
let _ckCloud = null;                                         // sauvegarde clicker lue dans le document cloud (syncState) : sert sur un appareil où le clicker n'a pas encore tourné
const ckRank = o => o ? [(o.rz || 0), (o.spV || 0)] : [-1, -1];
const clickerSp = () => {
  let L = null; try { L = JSON.parse(localStorage.getItem(CHANNEL.lsk('coffre-clicker')) || 'null'); } catch (e) {}
  const a = ckRank(L), b = ckRank(_ckCloud), X = (b[0] > a[0] || (b[0] === a[0] && b[1] > a[1])) ? _ckCloud : L;
  return (X && X.sp) || {};
};
const PERSO0 = { sigil: 'default', chest: 'default', bg: 'default', skin: 'default' };
const getPerso = () => {
  if (state.perso) return Object.assign({}, PERSO0, state.perso);
  try { const o = JSON.parse(localStorage.getItem(PERSO_KEY) || 'null'); if (o) { state.perso = Object.assign({}, PERSO0, o, { ts: 1 }); return state.perso; } } catch (e) {}
  return Object.assign({}, PERSO0);
};
const unlockedSchools = () => { const sp = clickerSp(); return [sp.school, sp.school2].filter((k, i, a) => k && SCHOOL_BADGE[k] && a.indexOf(k) === i); };
// ★ DÉBLOCAGES (v2.a3.27) : Sceau = école choisie · Couleur & halo du coffre + Fond = examen du rang III réussi (rang ≥ 4) · Skin de coffre d'école = examen du rang VI (rang ≥ 7 : pas encore jouable)
const SKIN_RANK = 7, COLOR_RANK = 4;
const rankNow = () => clickerSp().rank | 0;
const skinUnlocked = () => rankNow() >= SKIN_RANK ? unlockedSchools() : [];
const colorUnlocked = () => rankNow() >= COLOR_RANK ? unlockedSchools() : [];
// Objets d'ÉVÈNEMENT (non liés aux écoles, jamais retirés) : { id: [nom, teinte] }
const EVENT_ITEMS = { beta: ['Bêta-testeur', 28] };
const ownedEvents = () => (state.events || []).filter(k => EVENT_ITEMS[k]);
function grantEvents() { if (CHANNEL.ptu && (state.events || []).indexOf('beta') < 0) { state.events = (state.events || []).concat('beta'); saveState(); } }   // PTU : tout bêta-testeur reçoit le coffre « Bêta-testeur »
const schoolDot = k => SCHOOL_BADGE[k] ? '<svg class="lb-sc" viewBox="0 0 24 24" style="--h:' + SCHOOL_BADGE[k][1] + '" aria-label="' + SCHOOL_BADGE[k][0] + '"><title>' + SCHOOL_BADGE[k][0] + '</title><circle cx="12" cy="12" r="11" /><path d="' + SCHOOL_BADGE[k][2] + '"/></svg>' : '';
// Coffre d'école (rang 6) : SVG sur mesure par école (corps teinté, sangles et clous d'or, médaillon au glyphe, gemme qui pulse)
// ============================================================
// DA « TRAIT RUNIQUE » (référence de TOUS les coffres, v2.a3.29) : la géométrie EXACTE du coffre d'origine (#chest-svg : base 100×50 rx 8, couvercle 100×44,
// arche, bandeau, serrure + trou de serrure en dégradé, 4 clous, 2 lignes de runes). Aplats sombres, traits FINS (1–1,5 px) translucides, remplissages
// très légers (.08–.3), une seule touche de dégradé (serrure), runes en texte. INTERDIT : reflets brillants, volumes « bulle », dorures épaisses,
// formes rondes gonflées. Le halo vient du CSS (drop-shadow), pas du dessin. Un thème = une palette + 1 motif discret au trait.
// ============================================================
function chestRuneSvg(o) {   // o = { id, b1, b2, l1, l2, a1, a2, c (rgb du trait), d (rgb secondaire), r1 (runes base), r2 (runes couvercle), motif }
  const C = a => 'rgba(' + o.c + ',' + a + ')', D = a => 'rgba(' + o.d + ',' + a + ')';
  return '<defs><linearGradient id="' + o.id + '1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + o.b1 + '"/><stop offset="1" stop-color="' + o.b2 + '"/></linearGradient>'
    + '<linearGradient id="' + o.id + '2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + o.l1 + '"/><stop offset="1" stop-color="' + o.l2 + '"/></linearGradient>'
    + '<linearGradient id="' + o.id + '3" x1="0" y1="0" x2="1" y2="0"><stop stop-color="' + o.a1 + '"/><stop offset="1" stop-color="' + o.a2 + '"/></linearGradient></defs>'
    + '<rect x="20" y="72" width="100" height="50" rx="8" fill="url(#' + o.id + '1)" stroke="' + C(.4) + '" stroke-width="1.5"/>'
    + '<rect x="20" y="32" width="100" height="44" rx="8" fill="url(#' + o.id + '2)" stroke="' + C(.4) + '" stroke-width="1.5"/>'
    + '<path d="M20 60 Q70 20 120 60" fill="' + C(.08) + '" stroke="' + C(.3) + '" stroke-width="1"/>'
    + (o.motif || '')
    + '<rect x="20" y="68" width="100" height="8" fill="' + C(.15) + '" stroke="' + C(.3) + '" stroke-width="1"/>'
    + '<rect x="58" y="60" width="24" height="18" rx="4" fill="' + C(.2) + '" stroke="' + C(.6) + '" stroke-width="1.5"/>'
    + '<circle cx="70" cy="67" r="5" fill="none" stroke="url(#' + o.id + '3)" stroke-width="2"/><rect x="68" y="69" width="4" height="5" rx="1" fill="url(#' + o.id + '3)"/>'
    + '<circle cx="34" cy="96" r="4" fill="' + C(.3) + '" stroke="' + C(.5) + '" stroke-width="1"/><circle cx="106" cy="96" r="4" fill="' + C(.3) + '" stroke="' + C(.5) + '" stroke-width="1"/>'
    + '<circle cx="34" cy="46" r="3" fill="' + D(.3) + '" stroke="' + D(.5) + '" stroke-width="1"/><circle cx="106" cy="46" r="3" fill="' + D(.3) + '" stroke="' + D(.5) + '" stroke-width="1"/>'
    + '<text class="cr-rune" x="70" y="110" text-anchor="middle" fill="' + C(.45) + '" font-size="12" font-family="serif">' + o.r1 + '</text>'
    + '<text class="cr-rune2" x="70" y="52" text-anchor="middle" fill="' + D(.4) + '" font-size="10" font-family="serif">' + o.r2 + '</text>';
}
// Coffre « Bêta-testeur » (Trait Runique, orange légendaire) : motif = plan d'essai (lignes de cote en pointillés, repères d'angle) — un coffre « en prototype »
function chestBetaSvg() {
  // Rouages au TRAIT (contour fin translucide, aucun volume) aux deux coins du couvercle, qui tournent en sens inverse ; plan d'essai en pointillés ; coins renforcés (coffre d'évènement)
  const gear = (x, y, cls) => { let t = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a); t += 'M' + (x + c * 6.2).toFixed(2) + ' ' + (y + sn * 6.2).toFixed(2) + 'L' + (x + c * 8.4).toFixed(2) + ' ' + (y + sn * 8.4).toFixed(2); }
    return '<g class="cb-gear ' + cls + '" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="6.2" fill="rgba(249,115,22,.1)" stroke="rgba(251,191,36,.55)" stroke-width="1"/><path d="' + t + '" stroke="rgba(251,191,36,.55)" stroke-width="1.6" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="2.2" fill="none" stroke="rgba(249,115,22,.6)" stroke-width="1"/></g>'; };
  return chestRuneSvg({ id: 'cb', b1: '#24120a', b2: '#110803', l1: '#3d1d0a', l2: '#24120a', a1: '#f97316', a2: '#fbbf24', c: '249,115,22', d: '251,191,36', r1: 'ᛒᛖᛏ', r2: '✦ β ✦',
    motif: '<g fill="none" stroke="rgba(251,191,36,.22)" stroke-width=".8" stroke-dasharray="2 2"><path d="M26 84h88M26 116h88M44 76v42M96 76v42"/></g>'
      + '<g fill="none" stroke="rgba(251,191,36,.45)" stroke-width="1"><path d="M20 82h8v-8M120 82h-8v-8M20 114h8v8M120 114h-8v8"/></g>'
      + gear(34, 46, 'l') + gear(106, 46, 'r') + '<path d="M40.5 46h4M95.5 46h4" stroke="rgba(251,191,36,.35)" stroke-width="1" stroke-dasharray="1.5 1.5"/>' });
}
function chestSkinSvg(h, glyph) {
  const B = (l, a) => 'hsl(' + h + ' ' + a + '% ' + l + '%)';
  return '<defs><linearGradient id="sk1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + B(30, 55) + '"/><stop offset="1" stop-color="' + B(11, 60) + '"/></linearGradient>'
    + '<linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + B(40, 55) + '"/><stop offset="1" stop-color="' + B(18, 58) + '"/></linearGradient>'
    + '<linearGradient id="sk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a1d"/></linearGradient>'
    + '<radialGradient id="sk4" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + B(72, 95) + '"/><stop offset="1" stop-color="' + B(34, 80) + '"/></radialGradient></defs>'
    + '<ellipse cx="70" cy="126" rx="48" ry="6" fill="rgba(0,0,0,.45)"/>'
    + '<rect x="20" y="72" width="100" height="50" rx="8" fill="url(#sk1)" stroke="url(#sk3)" stroke-width="1.6"/>'
    + '<path d="M20 76V54Q20 28 70 28Q120 28 120 54V76Z" fill="url(#sk2)" stroke="url(#sk3)" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M26 54Q30 36 70 34" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/>'
    + '<rect x="35" y="31" width="7" height="91" rx="2" fill="url(#sk3)" opacity=".92"/><rect x="98" y="31" width="7" height="91" rx="2" fill="url(#sk3)" opacity=".92"/>'
    + '<rect x="20" y="67" width="100" height="9" fill="url(#sk3)" opacity=".95"/><rect x="20" y="67" width="100" height="2" fill="rgba(255,255,255,.45)"/>'
    + '<g fill="#fff1b0" stroke="#8a6a1d" stroke-width=".6"><circle cx="38.5" cy="44" r="2"/><circle cx="101.5" cy="44" r="2"/><circle cx="38.5" cy="100" r="2"/><circle cx="101.5" cy="100" r="2"/><circle cx="38.5" cy="114" r="2"/><circle cx="101.5" cy="114" r="2"/></g>'
    + '<circle cx="70" cy="49" r="12" fill="' + B(10, 60) + '" stroke="url(#sk3)" stroke-width="1.8"/><circle cx="70" cy="49" r="9" fill="none" stroke="' + B(65, 90) + '" stroke-opacity=".5" stroke-width=".8"/>'
    + '<g transform="translate(61.3 40.3) scale(.73)"><path d="' + glyph + '" fill="' + B(70, 90) + '" fill-opacity=".25" stroke="' + B(85, 100) + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g>'
    + '<rect x="56" y="70" width="28" height="22" rx="5" fill="url(#sk3)" stroke="#8a6a1d" stroke-width="1"/><circle class="sk-gem" cx="70" cy="79" r="5" fill="url(#sk4)" stroke="#fff1b0" stroke-width=".8"/><rect x="68.6" y="82" width="2.8" height="6" rx="1" fill="' + B(10, 60) + '"/>'
    + '<path d="M26 118Q70 124 114 118" fill="none" stroke="' + B(60, 90) + '" stroke-opacity=".5" stroke-width="1.2"/>';
}
// Contraste WCAG (luminance relative) : le fond teinté reste très sombre, le texte clair → on vérifie ≥ 4,5 pour le texte atténué
const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); };
const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function bgPalette(h) {            // fond très sombre + texte clair teinté ; on éclaircit le texte atténué jusqu'à ≥ 4,5:1 sur le fond ET la surface
  const bg = hsl2rgb(h, 45, 4), surf = hsl2rgb(h, 38, 8); let l = 66, dim;
  do { dim = hsl2rgb(h, 16, l); l += 2; } while ((contrast(dim, bg) < 4.5 || contrast(dim, surf) < 4.5) && l < 95);
  return { bg: 'hsl(' + h + ' 45% 4%)', surface: 'hsl(' + h + ' 38% 8%)', glass: 'hsla(' + h + ',38%,10%,.74)', border: 'hsla(' + h + ',70%,60%,.22)', text: 'hsl(' + h + ' 30% 95%)', dim: 'hsl(' + h + ' 16% ' + (l - 2) + '%)', ratio: Math.min(contrast(dim, bg), contrast(dim, surf)) };
}
function applyPerso() {
  try {
    const P = getPerso(), R = document.documentElement, un = unlockedSchools(), col = colorUnlocked(), sk = skinUnlocked(), ev = ownedEvents();
    // validation STRICTE (un choix qui n'est plus débloqué, ex. après une remise à zéro du clicker, revient au défaut sans être effacé)
    const okS = k => un.indexOf(k) >= 0, okC = k => col.indexOf(k) >= 0 || ev.indexOf(k) >= 0, okK = k => sk.indexOf(k) >= 0 || ev.indexOf(k) >= 0;
    const hueOf = k => SCHOOL_BADGE[k] ? SCHOOL_BADGE[k][1] : EVENT_ITEMS[k][1];
    // coffre : skin (remplace le dessin) > couleur & halo (teinte du dessin d'origine)
    const cs = document.getElementById('chest-svg'); if (cs && cs._def == null) cs._def = cs.innerHTML;
    if (specialPending() > 0) { /* coffre de l'Artefact en attente : son apparence prime (refreshSpecialChest) */ }
    else if (okK(P.skin)) { const h = hueOf(P.skin); R.dataset.chest = 'skin'; R.dataset.skin = P.skin; R.style.setProperty('--chh', h); if (cs && cs.dataset.sk !== P.skin) { cs.innerHTML = P.skin === 'beta' ? chestBetaSvg() : chestSkinSvg(h, SCHOOL_BADGE[P.skin][2]); cs.dataset.sk = P.skin; } }
    else {
      if (cs && cs.dataset.sk) { cs.innerHTML = cs._def; delete cs.dataset.sk; } delete R.dataset.skin;
      if (okC(P.chest)) { const h = hueOf(P.chest); R.dataset.chest = P.chest; R.style.setProperty('--chh', h); R.style.setProperty('--chr', (h - 270) + 'deg'); } else { delete R.dataset.chest; }
    }
    // fond (Bêta-testeur = l'orange légendaire de la PTU, géré en CSS)
    const VARS = ['--bg', '--surface', '--glass', '--border', '--text', '--text-dim'];
    if (okC(P.bg) && P.bg === 'beta') { R.dataset.bg = 'beta'; VARS.forEach(x => R.style.removeProperty(x)); }
    else if (okC(P.bg)) { const h = hueOf(P.bg), q = bgPalette(h); R.dataset.bg = P.bg; R.style.setProperty('--bgh', h); [['--bg', q.bg], ['--surface', q.surface], ['--glass', q.glass], ['--border', q.border], ['--text', q.text], ['--text-dim', q.dim]].forEach(x => R.style.setProperty(x[0], x[1])); R.dataset.bgRatio = q.ratio.toFixed(2); }
    else { delete R.dataset.bg; VARS.forEach(x => R.style.removeProperty(x)); }
    // sceau du profil : dégradés recolorés + glyphe de l'école à la place du buste
    const g = document.getElementById('pfg1'), g3 = document.getElementById('pfg3'), ring = document.getElementById('pf-ring'), svg = document.querySelector('.pf-sigil');
    if (g && g3 && svg) {
      const on = okS(P.sigil), h = on ? SCHOOL_BADGE[P.sigil][1] : null, st = g.querySelectorAll('stop'), s3 = g3.querySelectorAll('stop');
      st[0].setAttribute('stop-color', on ? 'hsl(' + h + ' 62% 30%)' : '#4c1d95'); st[1].setAttribute('stop-color', on ? 'hsl(' + h + ' 55% 9%)' : '#14112e');
      s3[0].setAttribute('stop-color', on ? 'hsl(' + h + ' 90% 80%)' : '#c4b5fd'); s3[1].setAttribute('stop-color', on ? 'hsl(' + h + ' 80% 60%)' : '#8b5cf6');
      if (ring) ring.setAttribute('stroke', on ? 'hsla(' + h + ',90%,75%,.55)' : 'rgba(167,139,250,.45)');
      svg.style.filter = on ? 'drop-shadow(0 0 10px hsla(' + h + ',90%,60%,.65))' : '';
      svg.querySelectorAll('.pf-fig').forEach(e => { e.style.display = on ? 'none' : ''; });
      let gl = document.getElementById('pf-glyph'); if (gl) gl.remove();
      if (on) { gl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); gl.id = 'pf-glyph'; gl.setAttribute('transform', 'translate(17.5 17.5) scale(1.22)'); gl.innerHTML = '<path d="' + SCHOOL_BADGE[P.sigil][2] + '" fill="hsla(' + h + ',90%,70%,.18)" stroke="url(#pfg2)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'; svg.appendChild(gl); }
    }
  } catch (e) {}
}
function setPerso(k, v) { cst('perso'); cst('perso.' + k); const P = getPerso(); P[k] = v; P.ts = Date.now(); state.perso = P; saveState(); applyPerso(); renderPerso(); }   // state.perso est synchronisé (syncState : le plus récent l'emporte)
function renderPerso() {
  const P = getPerso(), un = unlockedSchools(), box = document.getElementById('perso-body'); if (!box) return;
  const col = colorUnlocked(), sk = skinUnlocked(), ev = ownedEvents(), BETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 21V7.5C9.5 5 11.2 3.5 13.3 3.5c2.2 0 3.7 1.4 3.7 3.4 0 1.6-1 2.7-2.4 3.1 2 .3 3.3 1.8 3.3 3.8 0 2.5-1.8 4.1-4.3 4.1-1.7 0-3.1-.6-4.1-1.7"/></svg>';
  const chip = (key, k, lock, why) => {
    const isEv = !!EVENT_ITEMS[k], h = k === 'default' ? 265 : isEv ? EVENT_ITEMS[k][1] : SCHOOL_BADGE[k][1], nm = k === 'default' ? 'Défaut' : isEv ? EVENT_ITEMS[k][0] : SCHOOL_BADGE[k][0], on = P[key] === k && !lock;
    const ic = k === 'default' ? '' : isEv ? BETA : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + SCHOOL_BADGE[k][2] + '"/></svg>';
    return '<button type="button" class="pz-chip' + (on ? ' on' : '') + (lock ? ' lk' : '') + (isEv ? ' ev' : '') + '" style="--h:' + h + '"' + (lock ? ' disabled title="' + why + '"' : ' onclick="setPerso(\'' + key + '\',\'' + k + '\')"') + ' aria-pressed="' + on + '"><i>' + ic + (lock ? '<u>⚿</u>' : '') + '</i><span>' + nm + '</span></button>';
  };
  const row = (key, list, okList, why) => '<div class="pz-chips">' + list.map(k => chip(key, k, k !== 'default' && okList.indexOf(k) < 0, why)).join('') + '</div>';
  const SC = Object.keys(SCHOOL_BADGE), EV = Object.keys(EVENT_ITEMS);
  const sec = (key, title, sub, okSchool, whySchool, withEv) => '<section class="pz-sec"><h4>' + title + '</h4><p>' + sub + '</p>'
    + (withEv ? '<h5>École</h5>' : '') + row(key, ['default'].concat(SC), okSchool, whySchool)
    + (withEv ? '<h5>Spécial &amp; évènement</h5>' + row(key, EV, ev, 'Offert pendant un évènement') : '') + '</section>';
  box.innerHTML = (un.length ? '' : '<p class="pz-none">Aucune école choisie pour l\'instant : réussis le premier examen à l\'Académie des Arcanes du clicker pour débloquer ton sceau.</p>')
    + sec('sigil', 'Sceau du profil', 'Le sceau de ton profil prend le glyphe et les couleurs de ton école.', un, 'Se débloque en choisissant cette école à l\'Académie', false)
    + sec('chest', 'Couleur &amp; halo du coffre', 'Le coffre et son halo aux couleurs de ton école ou évènementiels.', col, 'École : se débloque avec l\'examen du rang III', true)
    + sec('bg', 'Fond', 'La nuit s\'éclaire aux couleurs de ton école ou de l\'évènement.', col, 'École : se débloque avec l\'examen du rang III', true)
    + '<section class="pz-sec"><h4>Son d\'ouverture</h4><p>Le son de l\'ouverture du coffre et le style des musiques des Donjons (réglage de cet appareil).</p><div class="pz-chips">'
      + [[false, 'Nouveau', 'Charge, choc et révélation amplifiés · musiques orchestrées'], [true, 'Originel', 'Le son des débuts du Coffre · musiques 8 bits']].map(([og, nm, t]) => { const on = sonOG() === og; return '<button type="button" class="pz-chip' + (on ? ' on' : '') + '" style="--h:' + (og ? 35 : 265) + '" title="' + t + '" aria-pressed="' + on + '" onclick="setPref(\'sonOG\',' + og + ');renderPerso()"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (og ? 'M5 9v6h4l5 4V5L9 9zM17 9.5a3.5 3.5 0 0 1 0 5' : 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12') + '"/></svg></i><span>' + nm + '</span></button>'; }).join('') + '</div></section>'
    + sec('skin', 'Skin coffre', 'Un coffre sculpté qui remplace le coffre de base.', sk, 'École : se débloque avec l\'examen du rang VI (prochaine mise à jour des sorts)', true);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyPerso); else applyPerso();
function openPerso() { renderPerso(); document.getElementById('perso-modal').style.display = 'flex'; }
function closePerso() { document.getElementById('perso-modal').style.display = 'none'; }

function toggleProfilePanel() {
  isProfileOpen = !isProfileOpen;
  const invView = document.getElementById('inventory-view');
  const profPanel = document.getElementById('profile-panel');
  const titleText = document.getElementById('sidebar-title-text');
  const gridView = document.getElementById('profile-grid-view');
  const detailView = document.getElementById('profile-detail-view');

  if (isProfileOpen) {
    if (invView) invView.style.display = 'none';
    if (profPanel) profPanel.style.display = 'flex';
    if (gridView) gridView.style.display = 'grid';
    if (detailView) detailView.style.display = 'none';
    const hero0 = document.getElementById('pf-hero'); if (hero0) hero0.style.display = '';
    if (titleText) titleText.textContent = '✦ Profil & Modules';
    refreshProfileHero();
  } else {
    if (invView) invView.style.display = 'flex';
    if (profPanel) profPanel.style.display = 'none';
    if (titleText) titleText.textContent = '✦ Inventaire';
  }
}

function openProfileDetail() {
  const gridView = document.getElementById('profile-grid-view');
  const detailView = document.getElementById('profile-detail-view');
  const titleText = document.getElementById('sidebar-title-text');

  if (gridView) gridView.style.display = 'none';
  const hero = document.getElementById('pf-hero'); if (hero) hero.style.display = 'none';
  if (detailView) detailView.style.display = 'flex';
  if (titleText) titleText.textContent = '✦ Profil du Mage';
  const pseudoInput = document.getElementById('profile-pseudo-input');
  if (pseudoInput) pseudoInput.value = state.pseudo || '';
}

function closeProfileDetail() {
  const gridView = document.getElementById('profile-grid-view');
  const detailView = document.getElementById('profile-detail-view');
  const titleText = document.getElementById('sidebar-title-text');

  if (gridView) gridView.style.display = 'grid';
  const hero = document.getElementById('pf-hero'); if (hero) hero.style.display = '';
  if (detailView) detailView.style.display = 'none';
  if (titleText) titleText.textContent = '✦ Profil & Modules';
  refreshProfileHero();
}

function openPromoCodeModal() {
  const modal = document.getElementById('promo-modal');
  const input = document.getElementById('promo-code-input');
  const msg = document.getElementById('promo-msg');
  if (modal) modal.style.display = 'flex';
  if (input) input.value = '';
  if (msg) {
    msg.textContent = '';
    msg.style.color = '#94a3b8';
    msg.style.fontWeight = 'bold';
  }
}

function closePromoCodeModal() {
  const modal = document.getElementById('promo-modal');
  if (modal) modal.style.display = 'none';
}

// =============================================================
// PROMO CODE VALIDATION
// =============================================================
async function validatePromoCode() {
  const input = document.getElementById('promo-code-input');
  const msgEl = document.getElementById('promo-msg');
  if (!input || !msgEl) return;
  const code = input.value.trim().toUpperCase();

  if (!code) {
    msgEl.textContent = "Veuillez entrer un code promotionnel.";
    msgEl.style.color = "#94a3b8";
    msgEl.style.fontWeight = "bold";
    return;
  }

  msgEl.textContent = "Vérification du code en cours…";
  msgEl.style.color = "#94a3b8";
  msgEl.style.fontWeight = "bold";

  try {
    const db = window.db || window.firebaseAuth?.db;
    if (!db) {
      throw new Error("Base de données Cloud non connectée.");
    }

    const currentUser = window.auth?.currentUser;
    if (!currentUser || !currentUser.uid) {
      throw new Error("Vous devez être connecté avec Google pour utiliser un code.");
    }
    const currentUid = currentUser.uid;

    const docRef = window.doc(db, CHANNEL.col("promo_codes"), code);

    let keysToAdd = 1;
    await window.runTransaction(db, async (transaction) => {
      const docSnap = await transaction.get(docRef);
      if (!docSnap.exists()) {
        throw new Error("Code promotionnel inconnu ou invalide.");
      }
      const data = docSnap.data();

      // DEBUG TOTAL DANS LA CONSOLE DU NAVIGATEUR (F12)
      console.log("-----------------------------------------");
      console.log("CODE TESTÉ :", code);
      console.log("UID DU JOUEUR ACTUEL :", `"${currentUid}"`);
      console.log("ASSIGNEDTO DANS FIRESTORE :", `"${data.assignedTo}"`);
      console.log("-----------------------------------------");

      // VÉRIFICATION DE LA DATE D'EXPIRATION (Commune à tous les codes périssables)
      if (data.expiresAt) {
        const expDate = data.expiresAt.toDate ? data.expiresAt.toDate() : new Date(data.expiresAt);
        if (expDate < new Date()) {
          throw new Error("Ce code promotionnel a expiré.");
        }
      }

      keysToAdd = data.keysReward || 1;
      const nowIso = new Date().toISOString();

      // 1. CAS DU CODE INDIVIDUEL (assignedTo)
      if (data.assignedTo !== undefined && data.assignedTo !== null && String(data.assignedTo).trim() !== "") {
        if (String(currentUid).trim() !== String(data.assignedTo).trim()) {
          throw new Error("STOP : Ce code promotionnel est attribué à un autre compte !");
        }
        if (data.used === true) {
          throw new Error("Ce code individuel a déjà été utilisé.");
        }

        transaction.update(docRef, {
          used: true,
          usedBy: currentUid,
          usedAt: nowIso
        });
        return; // Quitte net pour les codes individuels
      }

      // 2. CAS DU CODE UNIVERSEL (redeemedBy / redeemedDetails)
      const redeemedByList = data.redeemedBy || [];
      if (redeemedByList.includes(currentUid)) {
        throw new Error("Vous avez déjà utilisé ce code promotionnel.");
      }

      if (data.used === true) {
        throw new Error("Ce code a déjà été utilisé.");
      }

      // On met à jour la liste des UIDs et on ajoute l'historique détaillé horodaté
      const updatedRedeemedBy = [...redeemedByList, currentUid];
      const redeemedDetails = data.redeemedDetails || [];
      redeemedDetails.push({
        uid: currentUid,
        usedAt: nowIso
      });

      transaction.update(docRef, {
        redeemedBy: updatedRedeemedBy,
        redeemedDetails: redeemedDetails
      });
    });

    state.keys = (state.keys || 0) + keysToAdd;
    saveState();
    updateTimer();
    const openBtn = document.getElementById('open-btn');
    if (openBtn) openBtn.disabled = false;

    msgEl.textContent = `✨ Succès ! +${keysToAdd} clé(s) créditée(s) avec succès.`;
    msgEl.style.color = "#4ade80";
    msgEl.style.fontWeight = "bold";
    cst('promo'); cst('promoKeys', keysToAdd); saveState();
    showToast(`🎟️ Code validé : +${keysToAdd} clé(s) !`);
  } catch (err) {
    console.error("Erreur promo code:", err);
    msgEl.textContent = err.message || "Code promotionnel invalide.";
    msgEl.style.color = "#f87171";
    msgEl.style.fontWeight = "bold";
  }
}
// FIN PROMO CODE VALIDATION
// =============================================================


async function saveProfilePseudo() {
  const input = document.getElementById('profile-pseudo-input');
  if (!input) return;
  const newPseudo = input.value.trim();
  if (!newPseudo) {
    showToast('❌ Le pseudo ne peut pas être vide.');
    return;
  }
  state.pseudo = newPseudo;
  saveState();

  if (window.firebaseAuth && window.firebaseAuth.auth && window.firebaseAuth.auth.currentUser) {
    try {
      const user = window.firebaseAuth.auth.currentUser;
      const { db, doc, setDoc } = window.firebaseAuth;
      await setDoc(doc(db, CHANNEL.col("players"), user.uid), {
        pseudo: newPseudo,
        discovered: uniquesDe(state.inventory),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.error("Erreur sync pseudo cloud:", err);
    }
  }

  showToast('✨ Pseudo mis à jour avec succès !');
  renderInventory();
}

function checkAppUpdate() {
  showToast('🔄 Vérification des mises à jour en cours...');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      for (let registration of registrations) {
        registration.update();
      }
      setTimeout(() => {
        showToast('✨ Cache mis à jour ! Rechargement...');
        setTimeout(() => window.location.reload(), 1000);
      }, 1200);
    }).catch(() => {
      window.location.reload();
    });
  } else {
    window.location.reload();
  }
}

function confirmLogout() {
  const modal = document.getElementById('profile-action-modal');
  const title = document.getElementById('profile-modal-title');
  const body = document.getElementById('profile-modal-body');
  const inputWrap = document.getElementById('profile-modal-input-wrap');
  const confirmBtn = document.getElementById('profile-modal-confirm-btn');

  if (modal && title && body && confirmBtn) {
    title.textContent = '🚪 Déconnexion du Compte';
    body.innerHTML = 'Êtes-vous sûr de vouloir vous déconnecter de votre session Google sur cet appareil ? Vos données Cloud restent sauvegardées.';
    if (inputWrap) inputWrap.style.display = 'none';
    confirmBtn.textContent = 'Se déconnecter';
    confirmBtn.className = 'share-btn';
    confirmBtn.style.background = 'rgba(244,63,94,0.15)';
    confirmBtn.style.borderColor = 'rgba(244,63,94,0.4)';
    confirmBtn.style.color = '#f43f5e';
    confirmBtn.onclick = executeLogout;
    modal.style.display = 'flex';
  }
}

async function executeLogout() {
  closeProfileActionModal();
  if (window.auth) {
    try {
      if (_dirty) await syncState('logout');                  // rien ne doit rester non synchronisé avant de quitter le compte
      await window.signOut(window.auth);
      showToast('👋 Déconnexion réussie.');
      setTimeout(() => window.location.reload(), 1000);
    } catch (e) {
      showToast('❌ Erreur lors de la déconnexion.');
    }
  } else {
    window.location.reload();
  }
}

function confirmWipeData() {
  const modal = document.getElementById('profile-action-modal');
  const title = document.getElementById('profile-modal-title');
  const body = document.getElementById('profile-modal-body');
  const inputWrap = document.getElementById('profile-modal-input-wrap');
  const confirmInput = document.getElementById('profile-modal-confirm-input');
  const confirmBtn = document.getElementById('profile-modal-confirm-btn');

  if (modal && title && body && confirmBtn) {
    title.textContent = '💥 Effacement Total des Données';
    body.innerHTML = '<b>ATTENTION :</b> Cette action est irréversible. Toutes vos clés, fragments, objets et progression locale seront définitivement supprimés.<br><br>Tapez <b>SUPPRIMER</b> ci-dessous pour confirmer :';
    if (inputWrap) inputWrap.style.display = 'block';
    if (confirmInput) confirmInput.value = '';
    confirmBtn.textContent = 'Effacer définitivement';
    confirmBtn.className = 'share-btn share-btn-danger';
    confirmBtn.style.background = '';
    confirmBtn.style.borderColor = '';
    confirmBtn.style.color = '';
    confirmBtn.onclick = executeWipeData;
    modal.style.display = 'flex';
  }
}

function executeWipeData() {
  const confirmInput = document.getElementById('profile-modal-confirm-input');
  if (!confirmInput || confirmInput.value.trim() !== 'SUPPRIMER') {
    showToast('❌ Veuillez taper SUPPRIMER pour confirmer.');
    return;
  }
  closeProfileActionModal();
  CHANNEL.clearLocal();                              // clés de CE canal seulement (l'autre version, live/PTU, garde les siennes)
  showToast('💥 Données effacées. Réinitialisation...');
  setTimeout(() => window.location.reload(), 1000);
}

function closeProfileActionModal() {
  const modal = document.getElementById('profile-action-modal');
  if (modal) modal.style.display = 'none';
}

// ============================================================
// RETOUR NATIF (◁) — chaque fenêtre est déclarée à Nav (nav.js) avec SA fonction de fermeture existante.
// Ordre = ordre d'empilement : le plus profond en dernier. Une nouvelle fenêtre → ajouter une ligne ici.
// ============================================================
if (typeof Nav !== 'undefined') {
  Nav.add('loot', { open: () => document.getElementById('card-area').style.display === 'block', close: resetToChest });
  Nav.add('sidebar', { open: () => Nav.hasClass('sidebar', 'open'), close: closeSidebar });
  Nav.add('profile', { open: () => Nav.hasClass('sidebar', 'open') && isProfileOpen, close: toggleProfilePanel });
  Nav.add('profile-detail', { open: () => isProfileOpen && Nav.shown('profile-detail-view'), close: closeProfileDetail });
  Nav.add('options', { open: () => Nav.shown('options-modal'), close: closeOptionsModal });
  Nav.add('patch', { open: () => Nav.shown('patch-modal'), close: closePatchnotes });
  Nav.add('leaderboard', { open: () => Nav.shown('leaderboard-modal'), close: closeLeaderboardModal });
  Nav.add('legal', { open: () => Nav.shown('legal-modal'), close: closeLegalModal });
  Nav.add('promo', { open: () => Nav.shown('promo-modal'), close: closePromoCodeModal });
  Nav.add('profile-action', { open: () => Nav.shown('profile-action-modal'), close: closeProfileActionModal });
  Nav.add('install', { open: () => Nav.shown('install-modal'), close: closeInstallModal });
  Nav.add('push', { open: () => Nav.shown('push-modal'), close: pushPromptLater });
}
