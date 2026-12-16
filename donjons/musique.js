// ============================================================
// MUSIQUE DES DONJONS (2026-12-16) — moteur Web Audio sans DOM : tout est généré, aucun fichier son.
//   var M = DjMusique.creer(ctx, 'ombres', noeudSortie); M.caler(t); M.planifier(jusqua) toutes les ~60 ms ; M.niveau(1..3, t) ; M.couper(t)
// Un thème = 16 mesures : acc (fondamentale MIDI + 'm' / 'M'), mel ([pas, note, durée] en doubles-croches), bpm par niveau.
//   style 'expedition' : niveau 1 = exploration (calme), 2 = boss (couche de percussions en fondu). Le tempo glisse, sans coupure.
//   style 'combat'     : percussions dès le départ ; chaque niveau (phase de la Fosse, manche de l'Arène) ajoute des couches.
// Pour ajouter une musique : DjMusique.THEMES.nom = {…}. Écoute et essais : maquettes/ (local).
// ============================================================
(function (root) {
  'use strict';
  const THEMES = {
    // Expéditions (choisie par l'utilisateur) : mi mineur aux couleurs anciennes, motif qui tourne comme des pas dans un couloir
    ombres: { nom: 'La Marche des Ombres', style: 'expedition', bpm: [72, 124], motif: [0, 7, 12, 14, 15, 14, 12, 7],
      acc: [[40, 'm'], [40, 'm'], [41, 'M'], [40, 'm'], [36, 'M'], [33, 'm'], [41, 'M'], [35, 'M'], [40, 'm'], [43, 'M'], [41, 'M'], [40, 'm'], [33, 'm'], [36, 'M'], [35, 'M'], [35, 'M']],
      mel: [[], [[8, 71, 8]], [[0, 72, 12]], [[0, 71, 14]], [[0, 67, 8], [8, 64, 8]], [[0, 69, 14]], [[0, 72, 8], [8, 69, 8]], [[0, 66, 15]],
        [[0, 76, 10], [12, 74, 4]], [[0, 71, 14]], [[0, 72, 6], [8, 77, 8]], [[0, 76, 14]], [[0, 72, 8], [8, 69, 8]], [[0, 67, 14]], [[0, 66, 8], [8, 69, 8]], [[0, 71, 15]]] }
  };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);

  function creer(ctx, theme, sortie) {
    const T = THEMES[theme], gainDe = (v, d) => { const g = ctx.createGain(); g.gain.value = v; if (d) g.connect(d); return g; };
    const filtre = (type, f, q, d) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(d); return x; };
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(sortie);
    const maitre = gainDe(T.style === 'combat' ? 0.78 : 0.9, comp), calme = gainDe(1, maitre), boss = gainDe(T.style === 'combat' ? 1 : 0.0001, maitre);
    const echo = ctx.createDelay(1.5), retour = gainDe(0.42), ton = filtre('lowpass', 1500, 1, maitre), env = gainDe(0.5, echo);
    echo.delayTime.value = T.echo || 0.46; echo.connect(ton); ton.connect(retour); retour.connect(echo);
    const nappeF = filtre('lowpass', 520, 1.2, calme), corF = filtre('lowpass', T.eclat || 1700, 0.9, calme), basseF = filtre('lowpass', 620, 2.2, calme);
    const br = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate), x = br.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    let bpm = T.bpm[0], cible = T.bpm[0], niv = 1, choc = false, pas = 0, prochain = 0;

    // o = { att, dest, det (désaccord), echo, tenu (part tenue avant la chute), vib (vibrato en centièmes) }
    function note(t, n, d, type, v, o) {
      const s = ctx.createOscillator(), g = ctx.createGain(), att = o.att || 0.005; s.type = type; s.frequency.value = N(n); if (o.det) s.detune.value = o.det;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v, Math.max(t + att, t + d * (o.tenu || 0.45))); g.gain.exponentialRampToValueAtTime(0.0005, Math.max(t + att + 0.01, t + d));
      s.connect(g); g.connect(o.dest || calme); if (o.echo) g.connect(env);
      if (o.vib && d > 0.4) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + Math.min(0.6, d * 0.7)); l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(t + d + 0.03); }
      s.start(t); s.stop(t + Math.max(d, att + 0.01) + 0.03);
    }
    function tambour(t, f0, f1, d, v, dest) { const s = ctx.createOscillator(), g = ctx.createGain(); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + d * 0.6); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d); s.connect(g); g.connect(dest); s.start(t); s.stop(t + d + 0.02); }
    function souffle(t, d, v, hz, dest, versEcho) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = br; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 0.8; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d); s.connect(f); f.connect(g); g.connect(dest); if (versEcho) g.connect(env); s.start(t); s.stop(t + d); }
    // nappe + basse tenue de la mesure, communes à tous les thèmes (f : force de la basse tenue)
    function fond(t, r, tierce, mes, f, coupe) {
      note(t, r, mes * 1.12, 'triangle', 0.24 * f, { att: mes * 0.1, tenu: 0.86 }); note(t, r + 12, mes * 1.15, 'triangle', 0.1 * f, { att: mes * 0.15, tenu: 0.85 });
      [12, 19, 24 + tierce].forEach((i, j) => note(t, r + i, mes * 1.25, 'sawtooth', 0.05, { att: mes * 0.25, dest: nappeF, det: j % 2 ? 7 : -7, tenu: 0.8 }));
      nappeF.frequency.setTargetAtTime(coupe, t, mes * 0.4);
    }

    function pasExpedition(t, dt, k, m, s, r, tierce) {
      const vif = niv > 1;
      if (s === 0) { fond(t, r, tierce, dt * 16, 1, m % 4 < 2 ? 430 : 720); tambour(t, 72, 40, 0.5, 0.3, calme); }
      if (s === 3 && m % 2 === 0) tambour(t, 62, 38, 0.4, 0.14, calme);   // battement de cœur
      T.mel[m].forEach(n => { if (n[0] !== s) return;
        note(t, n[1], dt * n[2], 'triangle', 0.13, { att: 0.03, echo: true }); note(t, n[1], dt * n[2] * 0.8, 'square', 0.014, { att: 0.02, det: 4, echo: true });
        if (vif) { note(t, n[1] + 12, dt * Math.min(n[2], 5), 'square', 0.035, { att: 0.008, dest: boss }); note(t, n[1], dt * Math.min(n[2], 6), 'square', 0.035, { att: 0.008, dest: boss }); } });
      if (T.motif && s % 2 === 0) note(t, r + 12 + T.motif[s / 2] + (T.motif[s / 2] === 15 && tierce === 4 ? 1 : 0), dt * 3.2, 'triangle', 0.075, { att: 0.006, echo: true });
      if ((k * 37 + 11) % 61 === 0) note(t, r + 48 + (k % 3 ? 7 : 0), 0.22, 'sine', 0.035, { att: 0.004, echo: true });   // goutte d'eau
      if (!vif) return;
      if (s % 4 === 0) tambour(t, 120, 42, 0.2, 0.5, boss);
      if (s % 8 === 4) { souffle(t, 0.16, 0.42, 1700, boss); tambour(t, 210, 120, 0.1, 0.12, boss); }
      if (s % 2 === 0) { souffle(t, 0.04, 0.12, 6500, boss); note(t, r + (s % 4 === 2 ? 12 : 0) + 12, dt * 1.6, 'square', 0.06, { dest: boss }); }
      note(t, r + 24 + [0, tierce, 7, 12, 7, tierce][k % 6], dt * 0.9, 'square', 0.02, { att: 0.004, dest: boss });
      if (m % 4 === 3 && s >= 12) souffle(t, 0.09, 0.2 + (s - 12) * 0.07, 1300, boss);   // roulement toutes les 4 mesures
    }

    // motifs de 16 caractères : 'x' frappe forte, 'o' légère, '.' silence ; basse : demi-tons au-dessus de la fondamentale (null = silence)
    const coup = (motif, s) => { const c = motif && motif[niv - 1] && motif[niv - 1][s]; return c === 'x' ? 1 : c === 'o' ? 0.5 : 0; };
    function pasCombat(t, dt, k, m, s, r, tierce) {
      const P = T.perc, mes = dt * 16, haut = niv > 2, g = coup(P.grosse, s), c = coup(P.caisse, s), h = coup(P.charley, s), tm = coup(P.tom, s);
      if (s === 0) fond(t, r, tierce, mes, 0.6, (m % 4 < 2 ? 520 : 800) + niv * 130);
      if (s === 0 && (choc || m === 0 || m === 8)) { souffle(t, 1.1, choc ? 0.3 : 0.2, 5200, boss); tambour(t, 95, 32, 0.8, 0.4, boss); choc = false; }   // grand coup : début de phrase ou changement de phase
      const b = T.basse[s]; if (b != null) { note(t, r + b, dt * 1.7, 'sawtooth', 0.15, { dest: basseF, tenu: 0.5 }); note(t, r + b + 12, dt * 1.5, 'triangle', 0.13, {}); }
      T.mel[m].forEach(n => { if (n[0] !== s) return; const d = dt * n[2];
        if (T.voix === 'cor') { [-6, 6].forEach(x => note(t, n[1], d, 'sawtooth', 0.075, { att: 0.025, dest: corF, det: x, tenu: 0.7, vib: 9, echo: n[2] > 3 })); note(t, n[1] - 12, d, 'triangle', 0.07, { att: 0.02, tenu: 0.7 }); }
        else if (T.voix === 'siffle') { note(t, n[1] + 12, d, 'sine', 0.085, { att: 0.05, tenu: 0.75, vib: 16, echo: true }); note(t, n[1], d, 'triangle', 0.1, { att: 0.03, tenu: 0.7, vib: 10, echo: true }); }
        else { note(t, n[1], d, 'triangle', 0.14, { att: 0.012, tenu: 0.6, vib: 8, echo: true }); note(t, n[1], d * 0.85, 'square', 0.03, { att: 0.01, det: 5, tenu: 0.6, echo: true }); }
        if (niv > 1) note(t, n[1] + (T.voix === 'siffle' ? -12 : 12), Math.min(d, dt * 6), 'square', 0.022, { att: 0.008 });   // doublure à l'octave dès la phase 2
        if (haut && n[2] >= 4) note(t, n[1] + 12, d, 'sawtooth', 0.03, { att: 0.03, dest: corF, tenu: 0.7 }); });
      if (T.motif) { const q = T.motif[s]; if (q != null) note(t, r + 24 + (q === 3 ? tierce : q === 15 ? 12 + tierce : q), dt * 2.4, T.corde || 'square', T.corde ? 0.06 : 0.02, { att: 0.004, echo: true }); }
      if (haut) note(t, r + 36 + [0, tierce, 7, 12, 7, tierce][k % 6], dt * 0.8, 'square', 0.013, { att: 0.004 });   // phase 3 : arpège pressé
      if (g) tambour(t, 135, 40, 0.24, 0.55 * g, boss);
      if (c) { souffle(t, 0.17, 0.4 * c, 1700, boss); tambour(t, 220, 120, 0.1, 0.14 * c, boss); }
      if (h) souffle(t, 0.04, 0.13 * h, 6800, boss);
      if (tm) tambour(t, s % 8 < 4 ? 150 : 115, 58, 0.3, 0.32 * tm, boss);
      if (P.claque && coup(P.claque, s)) souffle(t, 0.07, 0.3, 2600, boss, true);   // claquement de mains / castagnette
      if (m % 4 === 3 && s >= 12) souffle(t, 0.09, 0.16 + (s - 12) * 0.07, 1300, boss);
    }

    return {
      caler(t) { prochain = t; pas = 0; },
      planifier(jusque) {
        while (prochain < jusque) { bpm += (cible - bpm) * 0.09; if (Math.abs(cible - bpm) < 0.3) bpm = cible;
          const dt = 60 / bpm / 4, k = pas % 256, m = k >> 4, A = T.acc[m]; (T.style === 'combat' ? pasCombat : pasExpedition)(prochain, dt, k, m, k % 16, A[0], A[1] === 'm' ? 3 : 4);
          prochain += dt; pas++; } },
      niveau(n, t) { n = Math.max(1, Math.min(T.bpm.length, n | 0)); if (n === niv) return; choc = n > niv; niv = n; cible = T.bpm[n - 1];
        if (T.style !== 'combat') { boss.gain.cancelScheduledValues(t); boss.gain.setTargetAtTime(n > 1 ? 0.8 : 0.0001, t, n > 1 ? 0.5 : 0.7); } },
      couper(t) { maitre.gain.setTargetAtTime(0, t, 0.25); env.gain.setTargetAtTime(0, t, 0.1); setTimeout(() => { try { comp.disconnect(); } catch (e) {} }, 2500); }
    };
  }
  root.DjMusique = { THEMES, creer };
})(typeof window !== 'undefined' ? window : globalThis);
