// v2.a3.76 — VISITE GUIDÉE du Voile & du Grimoire (bulles), par l'Archimage Blanchefleur.
// Même principe que la visite des Donjons (donjons/app.js : suivreEtapes / placer) : un « trou » éclaire la cible, la bulle se place dessous ou dessus.
// Se lance UNE fois par compte (S.tutoG, synchronisé) + repli local (ck-tutoG). Relançable depuis la fenêtre « ? ».
const Tuto = (() => {
  const QUI = "Archimage Blanchefleur";
  const LYS = "<svg class='tg-lys' viewBox='0 0 24 24' aria-hidden='true'><defs><linearGradient id='tglg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff7d6'/><stop offset='1' stop-color='#d4af37'/></linearGradient></defs>" +
    "<path d='M12 3c-1.6 2.6-1.6 6 0 9 1.6-3 1.6-6.4 0-9z' fill='rgba(255,255,255,.08)' stroke='#f1ecff' stroke-width='1'/>" +
    "<path d='M11.4 11.5C8.6 10.2 5.6 10.8 4.2 13c2.6.2 4.9 1 7 2.6M12.6 11.5c2.8-1.3 5.8-.7 7.2 1.5-2.6.2-4.9 1-7 2.6' fill='none' stroke='#f1ecff' stroke-width='1' stroke-linecap='round'/>" +
    "<path d='M8 16.2h8M12 15.5V21' stroke='url(#tglg)' stroke-width='1.3' stroke-linecap='round'/><circle cx='12' cy='13.2' r='1.1' fill='url(#tglg)'/></svg>";
  const LK = CHANNEL.lsk("ck-tutoG");
  let L = [], i = 0, fin = null, pid = 0, rect = "";
  const q = s => typeof s === "function" ? s() : s ? document.querySelector(s) : null;
  const vis = el => !!el && el.getClientRects().length > 0 && !el.closest("[hidden]");

  const ETAPES = () => [
    { txt: "Ah, vous voilà ! <b>Son Excellence Arcanique</b> devait vous faire la présentation… mais les affaires du Conseil l'ont retenue. Je me charge donc de vous.<br><br>Je me présente : <b>Archimage Blanchefleur</b>, gardienne du Voile et du Grimoire. Suivez-moi, apprenti." },
    { sel: "#orb", txt: "Voici le <b>Voile d'Éther</b>. Frappez-le : chaque clic en arrache un peu d'<b>Éther</b>, la ressource du Voile." },
    { sel: "#heatBox", txt: "Mais doucement ! Au-delà de la <b>limite de clics par seconde</b>, le Voile <b>surchauffe</b> et se bloque un moment. Un mage patient gagne plus qu'un mage frénétique." },
    { sel: ".chip.ether", txt: "Votre Éther s'accumule ici, en volume : nL, µL, mL, L… Touchez un nombre pour le lire en entier." },
    { sel: "#tome", txt: "Et voici le <b>Grimoire aux Pages Infinies</b>. Chaque toucher lit une page et rapporte de la <b>Sagesse</b>. Certaines pages sont… particulières : la <b>Page Dorée</b> multiplie la Sagesse par 12 pendant 8 s, la <b>Page Nécrotique</b> par 4 pendant 10 s." },
    { sel: "#pgbar", txt: "La jauge montre la page en cours. Pleine, elle passe à la suivante." },
    { sel: "#bV", txt: "Ce que vous récoltez recrute des <b>auxiliaires</b> : runes, pylônes, lutins, bougies… Ils produisent <b>pour vous</b>, même quand vous êtes absent (jusqu'à 8 heures). Chacun coûte 15 % de plus que le précédent." },
    { sel: () => { const r = [...document.querySelectorAll(".bpr")].find(vis); return r; }, txt: "Sous chaque auxiliaire, ses <b>paliers</b> : 10, 25, 50, 100, puis 150 à 300. Atteint, un palier <b>pulse</b> : il faut l'<b>acheter</b>.<br><br>C'est <b>cumulatif</b> : chaque palier multiplie le précédent (×2 jusqu'à 100, puis ×1,5). Le bouton vous montre l'effet <b>actuel → après achat</b>, et son prix. Exemple : paliers 10 et 25 = ×4 ; jusqu'à 100 = ×16." },
    { sel: () => document.querySelector("#barV") && document.querySelector("#barV").closest(".bar"), txt: "Vos <b>sorts</b> se posent ici. La roue ⚙ ouvre le choix. Les <b>passifs</b> agissent en continu, les <b>actifs</b> se lancent d'un toucher puis se rechargent.<br><br>Attention : changer d'équipement juste après avoir lancé un sort déclenche la <b>Taxe</b>." },
    { sel: ".chip.frag", txt: "Le plus précieux : les <b>fragments de clé</b>. 5 minutes d'effort = 1 fragment (9 par jour), et vos auxiliaires du Voile distillent des <b>micro-fragments</b> (100 = 1 fragment). <b>5 fragments = 1 clé</b>, envoyée au Coffre." },
    { sel: "#acTop .ac-bar", txt: "Plus bas, l'<b>Académie des Arcanes</b>. Votre <b>rang</b> et votre <b>Sagesse</b> disponible : c'est elle qui paie vos cours." },
    { sel: "#acGr", txt: "La grille des sorts : 8 écoles, un rang par colonne. Touchez un sort pour voir son effet, son prix et la durée du cours. Un seul cours à la fois, et il continue même quand vous fermez le jeu." },
    { sel: "#acTop .ac-chips", txt: "Les <b>examens</b>. Apprenez les 8 sorts de votre rang, remplissez les conditions, et passez l'épreuve : le rang suivant vous donne <b>un emplacement de sort de plus</b> au Voile et au Grimoire, et de nouveaux sorts. Et… ne trichez pas. On finit toujours par le savoir." },
    { sel: "#acSpeB", txt: "Votre <b>spécialité</b> : une école de magie dont les sorts sont plus forts et les cours moins chers. Toutes les écoles restent consultables. Après l'examen IV, vous choisirez une <b>seconde école</b> (bonus à moitié)." },
    { sel: "#dkopen", txt: "Les <b>Decks</b> : enregistrez vos combinaisons de sorts et changez-en d'un geste, selon que vous jouez ou que vous partez." },
    { txt: "Et votre travail se <b>voit</b> ! Dans le Coffre (<b>Profil › Personnalisation</b>) : le sceau de votre école, puis à l'<b>examen III</b> la couleur, le halo et le fond de votre école, à l'<b>examen VI</b> un coffre à son effigie. Votre seconde école débloque aussi les siennes.<br><br>Aux <b>Donjons</b>, votre école vous donne l'avantage à ses épreuves, et son dé et sa bannière." },
    { sel: "#help", txt: "Un mot vous échappe ? Le bouton <b>?</b> ouvre le <b>Lexique</b>. Vous pourrez aussi y revoir cette visite." },
    { txt: "C'est tout pour aujourd'hui. Le Voile vous attend, apprenti. <b>Que vos pages soient dorées !</b>" }
  ];

  const el = () => document.getElementById("tutoG");
  const placer = (e, sansDefil) => {
    const id = ++pid, trou = document.getElementById("tutoGT"), bulle = document.getElementById("tutoGB"), bw = Math.min(330, innerWidth - 24);
    let t0 = q(e.sel); if (!vis(t0) && e.alt) t0 = q(e.alt); if (!vis(t0)) t0 = null;
    const centre = () => { rect = ""; trou.style.cssText = "left:50%;top:45%;width:0;height:0"; bulle.style.cssText = "width:" + bw + "px;left:" + ((innerWidth - bw) / 2) + "px;top:" + Math.max(12, (innerHeight - (bulle.offsetHeight || 200)) / 2) + "px"; };
    if (!t0) { centre(); return; }
    if (!sansDefil) {
      bulle.style.width = bw + "px"; const hB = bulle.offsetHeight || 170, r0 = t0.getBoundingClientRect();
      const tient = r0.top >= 8 && r0.bottom <= innerHeight - 8 && (r0.bottom + 14 + hB < innerHeight || r0.top - 14 - hB > 0);
      if (!tient) { if (r0.height + hB + 40 <= innerHeight) scrollBy(0, Math.round(r0.top - (innerHeight - (r0.height + hB + 28)) / 2)); else t0.scrollIntoView({ block: "center", behavior: "auto" }); }
    }
    const mes = force => { if (id !== pid) return; const r = t0.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height].map(Math.round).join(",");
      if (!force && k === rect) return; rect = k; const m = 6;
      trou.style.cssText = "left:" + (r.left - m) + "px;top:" + (r.top - m) + "px;width:" + (r.width + 2 * m) + "px;height:" + (r.height + 2 * m) + "px";
      bulle.style.width = bw + "px"; const hB = bulle.offsetHeight || 170, left = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
      const top = r.bottom + 14 + hB < innerHeight ? r.bottom + 14 : r.top - 14 - hB > 0 ? r.top - 14 - hB : (r.top + r.height / 2 > innerHeight / 2 ? 12 : innerHeight - hB - 12);
      bulle.style.cssText = "width:" + bw + "px;left:" + Math.round(left) + "px;top:" + Math.round(top) + "px"; };
    mes(true); setTimeout(() => mes(), 60); setTimeout(() => mes(), 320);
  };
  const montrer = () => {
    const e = L[i];
    if (!e) { stop(true); return; }
    const b = document.getElementById("tutoGB");
    b.innerHTML = "<b class='qui'>" + LYS + QUI + "</b><div class='tg-t'>" + e.txt + "</div><div class='tg-ctrl'><button type='button' data-p" + (i ? "" : " disabled") + ">‹ Précédent</button><small>" + (i + 1) + " / " + L.length + "</small><button type='button' class='suiv' data-s>" + (i === L.length - 1 ? "Terminer" : "Suivant ›") + "</button></div>" +
      (i < L.length - 1 ? "<button type='button' class='tg-skip' data-x>Passer la visite</button>" : "");
    el().classList.add("on"); placer(e);
  };
  const stop = done => {
    const r = el(); if (!r) return; r.classList.remove("on");
    S.tutoG = 1; try { localStorage.setItem(LK, "1"); } catch (e) {} try { save(); cloudSave(true); } catch (e) {}
    const f = fin; fin = null; if (f) f(done);
  };
  const init = () => {
    if (el()) return;
    const d = document.createElement("div"); d.id = "tutoG"; d.className = "tutoG"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Visite guidée du Grimoire");
    d.innerHTML = "<div class='trou' id='tutoGT'></div><div class='bulle' id='tutoGB'></div>"; document.body.append(d);
    d.addEventListener("click", ev => {
      if (ev.target.closest("[data-x]")) { stop(false); return; }
      if (ev.target.closest("[data-p]")) { if (i > 0) { i--; montrer(); } return; }
      i++; montrer();
    });
    addEventListener("resize", () => { if (d.classList.contains("on") && L[i]) placer(L[i], true); });
    let raf = 0; addEventListener("scroll", () => { if (raf || !d.classList.contains("on") || !L[i]) return; raf = requestAnimationFrame(() => { raf = 0; if (L[i]) placer(L[i], true); }); }, { passive: true });
    addEventListener("keydown", ev => { if (!d.classList.contains("on")) return; if (ev.key === "Escape") stop(false); else if (ev.key === "ArrowRight" || ev.key === "Enter") { ev.preventDefault(); i++; montrer(); } else if (ev.key === "ArrowLeft" && i > 0) { i--; montrer(); } });
    if (typeof Nav !== "undefined") Nav.add("tutoG", { open: () => d.classList.contains("on"), close: () => stop(false) });
  };
  const lancer = f => { init(); try { Passives.replier("V", false); Passives.replier("G", false); } catch (e) {} L = ETAPES(); i = 0; fin = f || null; scrollTo(0, 0); montrer(); };
  const fait = () => { let l = 0; try { l = localStorage.getItem(LK) === "1"; } catch (e) {} return !!(S.tutoG || l); };
  return { lancer, fait, actif: () => !!el() && el().classList.contains("on") };
})();
