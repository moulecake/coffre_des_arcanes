// ============================================================
// DONJONS — ENREGISTREMENT (D1, 2026-12-01). Écrit UNIQUEMENT le champ « donjons » de players/{uid} (jamais « state » : réservé à syncState du Coffre).
// Copie locale : localStorage[CHANNEL.lsk('coffre-donjons')] = { uid, D, B } (D = état courant, B = dernier état synchronisé par CET appareil).
//  • Chargement : cloud + local du MÊME compte fusionnés (DjData.fusion à 3 voies) ; état local d'un autre compte ignoré (jamais mélangé).
//  • Enregistrement : TRANSACTION ; si le cloud a changé depuis B (autre appareil), on fusionne au lieu d'écraser.
//  • Rien n'est écrit avant un chargement réussi ; en PTU, rien tant que le compte PTU n'existe pas (créé par le Coffre).
//  • Rythme : au plus une écriture toutes les 20 s (quota Firestore), plus une à la sortie de la page / passage en arrière-plan.
// Dépend de : channel.js, donjons/data.js, et des fonctions Firebase exposées sur window (doc, getDoc, runTransaction, db, auth) comme le Clicker.
// ============================================================
(function (root) {
  'use strict';
  const DJ = root.DjData, CLE = () => root.CHANNEL.lsk('coffre-donjons'), PAUSE = 20e3;
  let D = null, B = null, uid = '', mut = 0, pret = false, dernier = 0, enCours = false, encore = false, sale = false, minuteur = 0;
  const copie = x => JSON.parse(JSON.stringify(x));
  function lireLocal() { try { return JSON.parse(localStorage.getItem(CLE()) || 'null'); } catch (e) { return null; } }
  function ecrireLocal() { try { localStorage.setItem(CLE(), JSON.stringify({ uid, D, B })); } catch (e) {} }
  const ref = u => root.doc(root.db, root.CHANNEL.col('players'), u);

  // état utilisable AVANT la connexion (hors ligne / chargement) : copie locale, sinon état neuf
  function demarrer() { const l = lireLocal(); D = DJ.norm(l && l.D ? l.D : DJ.vide(Date.now())); B = l && l.B ? DJ.norm(l.B) : null; uid = (l && l.uid) || ''; return D; }

  // chargement après connexion ; renvoie aussi le clicker (lecture seule : école, rang) et l'état du Coffre (lecture seule)
  async function charger(u) {
    const snap = await root.getDoc(ref(u.uid)), data = snap.exists() ? snap.data() : {};
    if (root.CHANNEL.ptu && !data.state) return { ok: false, raison: 'ptu' };   // le compte PTU se crée depuis le Coffre
    const C = DJ.lire(data.donjons), l = lireLocal(), memeCompte = !!(l && l.uid === u.uid);
    if (!memeCompte) { D = C ? C : DJ.vide(Date.now()); B = C ? copie(C) : null; }
    else { const L = DJ.norm(l.D), Bl = l.B ? DJ.norm(l.B) : null; D = C ? DJ.fusion(L, C, Bl) : L; B = C ? copie(C) : Bl; }
    uid = u.uid; pret = true; sale = true; ecrireLocal(); await enregistrer(true);
    return { ok: true, D, clicker: data.clicker || null, state: data.state || null };
  }
  // à appeler après CHAQUE modification de l'état (D) : copie locale immédiate, écriture cloud groupée
  function modifie() { sale = true; mut++; D.ts = Date.now(); ecrireLocal(); clearTimeout(minuteur); minuteur = setTimeout(() => enregistrer(false), 1500); }
  async function enregistrer(force) {
    const u = root.auth && root.auth.currentUser; if (!pret || !u || u.uid !== uid || !sale) return false;
    if (!force && Date.now() - dernier < PAUSE) { clearTimeout(minuteur); minuteur = setTimeout(() => enregistrer(false), PAUSE - (Date.now() - dernier)); return false; }
    if (enCours) { encore = true; return false; }
    enCours = true; dernier = Date.now();
    try {
      // D0 = photo de l'état au départ : la transaction peut être rejouée par Firebase, on repart toujours de D0 (sinon gains comptés deux fois)
      const D0 = copie(D), mut0 = mut; let M = null;
      await root.runTransaction(root.db, async tx => {
        const cur = await tx.get(ref(u.uid)), C = cur.exists() ? DJ.lire(cur.data().donjons) : null;
        M = C && (!B || C.rev !== B.rev) ? DJ.fusion(copie(D0), C, B) : copie(D0);   // un autre appareil a écrit depuis notre dernière synchro : fusion, jamais d'écrasement
        const corps = DJ.corps(M, Date.now()); tx.set(ref(u.uid), { donjons: corps }, { merge: true });
      });
      // pendant l'écriture, le joueur a pu encore jouer : ses changements (D − D0) sont reportés sur ce qui vient d'être écrit
      D = mut === mut0 ? copie(M) : DJ.fusion(D, M, D0); B = copie(M); sale = mut !== mut0; ecrireLocal();
      if (sale) { clearTimeout(minuteur); minuteur = setTimeout(() => enregistrer(false), 1500); }   // relance une écriture groupée pour ces derniers changements
      return true;
    } catch (e) { console.warn('[donjons] enregistrement', e && (e.code || e.message)); return false; }
    finally { enCours = false; if (encore) { encore = false; setTimeout(() => enregistrer(true), 300); } }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (document.hidden && sale) enregistrer(true); });
    addEventListener('pagehide', () => { if (sale) enregistrer(true); });
  }
  root.DjCloud = { demarrer, charger, modifie, enregistrer, etat: () => D, pret: () => pret, uid: () => uid };
})(typeof window !== 'undefined' ? window : globalThis);
