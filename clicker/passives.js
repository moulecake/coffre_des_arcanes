// AUXILIAIRES (ex-« bâtiments ») : coût 15 % exponentiel. Voile = Éther (nL) · Grimoire = Sagesse.
// v2.a3.75 : PALIERS ACHETÉS 10/25/50/100 (effet ×2) puis 150/200/250/300 (×1,5) ; le précédent est obligatoire ; on peut monter l'auxiliaire sans acheter.
// S.bp[id] = nombre de paliers achetés. Migration : un joueur qui n'a pas encore S.bp reçoit les paliers 10-100 qu'il avait déjà atteints (aucune perte).
const Passives = (() => {
  const T = [10, 25, 50, 100, 150, 200, 250, 300], MUL = k => k < 4 ? 2 : 1.5, own = id => S.b[id] || 0;
  const bpOk = () => { if (!S.bp || typeof S.bp !== "object") { S.bp = {}; L.forEach(b => { const n = own(b.id); S.bp[b.id] = T.slice(0, 4).filter(t => n >= t).length; }); } return S.bp; };
  const nb = id => Math.max(0, Math.min(T.length, bpOk()[id] | 0));
  const tm = id => { let m = 1; for (let k = 0; k < nb(id); k++) m *= MUL(k); return m; };
  const L = [
    { id: "anc", s: "V", n: "Ancrage Runique",     ic: "⬡", base: 15,   d: "+1 nL/s" },
    { id: "pyl", s: "V", n: "Pylône de Stase",     ic: "▲", base: 150,  d: "0,5 impulsion/s (une impulsion vaut un clic)", p: "anc" },
    { id: "bou", s: "V", n: "Boussole Arcanique",  ic: "◎", base: 1200, d: "+1% micro-critique passif (×5)", p: "pyl" },
    { id: "lut", s: "G", n: "Lutin Scribe",        ic: "✎", base: 20,   d: "0,5 page/s" },
    { id: "bgi", s: "G", n: "Bougie d'Invocation", ic: "♨", base: 120,  d: "+20% Sg par page passive", p: "lut" },
    { id: "hom", s: "G", n: "Homoncule Liseur",    ic: "☿", base: 600,  d: "+5% de pages rares", p: "bgi" }
  ];
  const cost = b => Math.ceil(b.base * 1.15 ** own(b.id) * M(b.s === "G" ? "sgCost" : "ethCost", 1));
  let cc = null, ct = 0;                                              // cache de 50 ms : calc() est appelé à chaque clic, tick et mise à jour (7 lectures M() à chaque fois)
  const calc = () => { const t = performance.now(); if (cc && t - ct < 50) return cc; ct = t; return cc = calc0(); };
  const calc0 = MM => {                     // MM = fonction de modificateurs (par défaut celle du jeu ; le hors ligne par tranches en fournit d'autres)
    const M = MM || ((k, d) => Spells.mod(k, d));
    const a = own("anc"), p = own("pyl"), b = own("bou"), l = own("lut"), c = own("bgi"), h = own("hom");
    const flat = a * tm("anc") * M("passive", 1), clickV = 1 + .02 * flat, crit = Math.min(.5, .01 * b * tm("bou")), bg = M("bldG", 1);     // bg : spé Transmutation (tra4) étendue à Bougie/Homoncule
    const ethPS = (flat + (p * .5 * tm("pyl") * M("pylon", 1) + M("famil", 0)) * clickV) * (1 + crit * 4) * M("ether", 1);
    const lutP = l * .5 * tm("lut") * M("scribe", 1), gh = M("ghost", 0), pagesPS = lutP + (gh > 0 ? Math.max(.5, gh * lutP) : 0), sgPage = 1 + .2 * c * tm("bgi") * bg, sgPS = pagesPS * sgPage * M("sg", 1);   // squelette scribe (nec2) : max(0,5 ; 2 % [4 % en spé] des pages/s des Lutins)
    const impPS = (p * .5 * tm("pyl") * M("pylon", 1) + M("famil", 0)) * (1 + crit * 4) * M("ether", 1);   // impulsions/s (stats)
    return { clickV, ethPS, impPS, pagesPS, sgPage, sgPS, pageClick: 1 + .02 * sgPS, rare: (1 + .05 * h * bg) * tm("hom"), critMul: 1 + crit * 4 };
  };
  const buy = b => {
    const k = b.s === "G" ? "sg" : "eth", c = cost(b);
    if (S[k] < c) return;
    S[k] -= c; S.b[b.id] = own(b.id) + 1; cc = null; Stats.add("buy", 1); Stats.addIn("bld", b.id, 1); Stats.ms("buy"); save(); update();
  };
  const tierCost = (b, k) => Math.ceil(10 * b.base * 1.15 ** T[k] * M(b.s === "G" ? "sgCost" : "ethCost", 1));   // ≈ 10 exemplaires au prix du palier
  const buyTier = b => {
    const k = nb(b.id); if (k >= T.length || own(b.id) < T[k]) return;
    const cur = b.s === "G" ? "sg" : "eth", c = tierCost(b, k); if (S[cur] < c) return;
    S[cur] -= c; bpOk()[b.id] = k + 1; cc = null; Stats.add("tier", 1); Stats.addIn("tierB", b.id, 1); Stats.ms("tier");
    try { sfx("gold"); } catch (e) {} save(); update();
  };
  // REPLI des auxiliaires (demande d'un joueur, 2026-12-16) : le titre replie / déplie la liste pour garder les sorts sous la main.
  // Au retour sur la page la liste est dépliée, SAUF si le cadenas (visible seulement une fois repliée) est fermé : réglage local à l'appareil.
  // Le cadenas pulse tant qu'un palier atteint n'est pas acheté.
  const LKR = s => CHANNEL.lsk("ck-repli-" + s), verr = s => { try { return localStorage.getItem(LKR(s)) === "1"; } catch (e) { return false; } };
  const CADENAS = s => "<svg viewBox='0 0 24 24' aria-hidden='true'><defs><linearGradient id='cdg" + s + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff1b0'/><stop offset='.55' stop-color='#d4af37'/><stop offset='1' stop-color='#7a5a14'/></linearGradient></defs>" +
    "<path class='cd-anse' d='M7.8 11V7.9a4.2 4.2 0 0 1 8.4 0V11' fill='none' stroke='url(#cdg" + s + ")' stroke-width='1.9' stroke-linecap='round'/>" +
    "<rect x='5' y='10.6' width='14' height='10.4' rx='2.6' fill='#171030' stroke='url(#cdg" + s + ")' stroke-width='1.3'/><path d='M7.4 13h9.2' stroke='rgba(255,241,176,.28)' stroke-width='.8' stroke-linecap='round'/>" +
    "<circle class='cd-oeil' cx='12' cy='15.2' r='1.6' fill='url(#cdg" + s + ")'/><path d='M12 16.2v2.2' stroke='url(#cdg" + s + ")' stroke-width='1.4' stroke-linecap='round'/></svg>";
  const replier = (s, ferme) => {
    const el = document.getElementById("b" + s), t = el && el.querySelector(".bld-tg"); if (!t) return;
    el.classList.toggle("ferme", ferme); t.setAttribute("aria-expanded", String(!ferme)); t.title = ferme ? "Déplier les auxiliaires" : "Replier les auxiliaires";
    const c = el.querySelector(".bld-cd"), v = verr(s), l = v ? "Verrouillé : la liste reste repliée à votre retour" : "Verrouiller la liste repliée";
    c.hidden = !ferme; c.classList.toggle("on", v); c.setAttribute("aria-pressed", String(v)); c.dataset.l = l; c.title = l; c.setAttribute("aria-label", l); delete c.dataset.p; majAlerte(s);
  };
  const majAlerte = s => {   // appelée à chaque image : n'écrit que si le nombre de paliers à acheter change
    const c = document.querySelector("#b" + s + " .bld-cd"); if (!c || c.hidden) return;
    const n = L.filter(b => b.s === s && nb(b.id) < T.length && own(b.id) >= T[nb(b.id)]).length; if (c.dataset.p === String(n)) return;
    c.dataset.p = n; c.classList.toggle("appel", n > 0); const l = c.dataset.l + (n ? " — " + n + (n > 1 ? " paliers à acheter" : " palier à acheter") : ""); c.title = l; c.setAttribute("aria-label", l);
  };
  const build = (el, s) => {
    el.insertAdjacentHTML("beforeend", "<h3 class='bld-t'><button type='button' class='bld-tg' aria-expanded='true'><svg viewBox='0 0 12 12' aria-hidden='true'><path d='M2.5 4.2L6 7.8l3.5-3.6' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/></svg><span>Auxiliaires " + (s === "G" ? "du Grimoire" : "du Voile") + "</span></button><button type='button' class='bld-cd' hidden>" + CADENAS(s) + "</button></h3>");
    el.querySelector(".bld-tg").onclick = () => replier(s, !el.classList.contains("ferme"));
    el.querySelector(".bld-cd").onclick = () => { try { verr(s) ? localStorage.removeItem(LKR(s)) : localStorage.setItem(LKR(s), "1"); } catch (e) {} replier(s, true); };
    L.filter(b => b.s === s).forEach(b => {
      const w = document.createElement("div"); w.className = "bldw"; w.id = "w_" + b.id;
      const d = document.createElement("div");
      d.className = "bld"; d.id = "b_" + b.id;
      d.innerHTML = "<i>" + b.ic + "</i><div><b>" + b.n + "</b> <em></em><small>" + b.d + "</small></div><span class='px'></span>";
      d.onclick = () => buy(b);
      const r = document.createElement("div"); r.className = "bpr"; r.id = "r_" + b.id;
      r.innerHTML = "<span class='bpc'>" + T.map((t, k) => "<i data-k='" + k + "'>" + t + "</i>").join("") + "</span><button type='button' class='bpb'></button>";
      r.onclick = e => { const i = e.target.closest("i[data-k]"), bt = e.target.closest(".bpb"); if (bt || (i && +i.dataset.k === nb(b.id))) buyTier(b); };
      w.append(d, r); el.append(w);
    });
    replier(s, verr(s));
  };
  addEventListener("pageshow", e => { if (e.persisted) ["V", "G"].forEach(s => replier(s, verr(s))); });   // retour par l'historique : même règle qu'une nouvelle visite
  const update = () => { majAlerte("V"); majAlerte("G"); L.forEach(b => {
    const d = document.getElementById("b_" + b.id), w = document.getElementById("w_" + b.id), n = own(b.id), c = cost(b);
    w.hidden = !(!b.p || own(b.p) > 0 || n > 0);                       // teasing N+1
    d.classList.toggle("can", S[b.s === "G" ? "sg" : "eth"] >= c);
    { const em = d.querySelector("em"), t = "×" + n; if (em.textContent !== t) em.textContent = t; }
    // v2.a3.75 : ligne des paliers (cases allumées = achetés ; case qui pulse = atteinte, à acheter) + bouton du prochain palier
    { const r = document.getElementById("r_" + b.id), k = nb(b.id), f = v => b.s === "G" ? fN(v) + " Sg" : fEh(v);
      const etat = T.map((t, i) => i < k ? "on" : i === k && n >= t ? "dispo" : "").join(",");
      if (r.dataset.e !== etat) { r.dataset.e = etat; r.querySelectorAll("i[data-k]").forEach((x, i) => { const v = etat.split(",")[i]; x.className = v; x.title = "Palier " + T[i] + " : multiplie (×" + String(MUL(i)).replace(".", ",") + ") l'effet de cet auxiliaire" + (v === "on" ? " (acheté)" : v === "dispo" ? " — touche pour l'acheter" : ""); }); }
      const bt = r.querySelector(".bpb"); let t, cls = "", dis = true;
      const tot = x => String(Math.round(x * 100) / 100).replace(".", ","), now = tm(b.id), nxt = k < T.length ? now * MUL(k) : now;   // effet CUMULÉ : chaque palier multiplie le précédent
      if (k >= T.length) t = "Tous les paliers acquis · effet total ×" + tot(now);
      else if (n < T[k]) t = "Palier " + T[k] + " (à " + T[k] + " exemplaires) · effet ×" + tot(now) + " → ×" + tot(nxt);
      else { const pc = tierCost(b, k), ok = S[b.s === "G" ? "sg" : "eth"] >= pc; t = "Palier " + T[k] + " : effet ×" + tot(now) + " → ×" + tot(nxt) + " · " + f(pc); cls = ok ? "go" : "cher"; dis = !ok; }
      if (bt.dataset.h !== t + cls) { bt.dataset.h = t + cls; bt.innerHTML = t; bt.className = "bpb " + cls; } if (bt.disabled !== dis) bt.disabled = dis; }   // v2.a3.39 PERF : n'écrit que si le texte change (évitait 60 recalculs de mise en page/s)
    // v2.3.1 : réduction de prix VISIBLE (Charme-Personne, Portail Mineur, Mot de Pouvoir…) : ancien prix barré + badge « −N % ». Avant : seul le prix réduit, sans aucun repère.
    // Ancienne ligne (rollback) : { const px = d.querySelector(".px"), t = b.s === "G" ? fN(c) + " Sg" : fEh(c); if (px.dataset.h !== t) { px.dataset.h = t; px.innerHTML = t; } }
    { const px = d.querySelector(".px"), f = v => b.s === "G" ? fN(v) + " Sg" : fEh(v), raw = Math.ceil(b.base * 1.15 ** n), cut = Math.round((1 - M(b.s === "G" ? "sgCost" : "ethCost", 1)) * 100);
      const t = cut > 0 && c < raw ? "<span class='pxo'>" + f(raw) + "</span>" + f(c) + "<span class='pxc' title='Réduction de prix de tes sorts'>−" + cut + " %</span>" : f(c);
      if (px.dataset.h !== t) { px.dataset.h = t; px.innerHTML = t; px.classList.toggle("cut", cut > 0 && c < raw); } }
  }); };
  return { calc, calcWith: M2 => calc0(M2), build, update, replier, L, cost, T, MUL, tierCost, nb };
})();
