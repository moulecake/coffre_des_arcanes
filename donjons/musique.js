// ============================================================
// MUSIQUE DES DONJONS (2026-12-16) — moteur Web Audio sans DOM : tout est généré, aucun fichier son.
//   var M = DjMusique.creer(ctx, 'ombres', noeudSortie); M.caler(t); M.planifier(jusqua) toutes les ~60 ms ; M.niveau(1..3, t) ; M.couper(t)
// Un thème = 16 mesures : acc (fondamentale MIDI + 'm' / 'M'), mel ([pas, note, durée] en doubles-croches), bpm par niveau.
//   style 'expedition' : niveau 1 = exploration (calme), 2 = boss (couche de percussions en fondu). Le tempo glisse, sans coupure.
//   style 'combat'     : percussions dès le départ ; chaque niveau (phase de la Fosse, manche de l'Arène) ajoute des couches.
// jouable() choisit la version : moderne, ou « Originel » 8 bits selon le réglage du Coffre (voir plus bas).
// Pour ajouter une musique : DjMusique.THEMES.nom = {…}. Écoute et essais : maquettes/ (local).
// ============================================================
(function (root) {
  'use strict';
  // mélodies d'origine de la Fosse et de l'Arène, 4 mesures chacune
  const F = [[[0, 69, 2], [2, 72, 2], [4, 76, 2], [6, 74, 1], [7, 72, 1], [8, 71, 2], [10, 72, 2], [12, 69, 4]], [[0, 65, 2], [2, 69, 2], [4, 72, 2], [6, 71, 1], [7, 69, 1], [8, 67, 2], [10, 71, 2], [12, 74, 4]],
    [[0, 67, 2], [2, 71, 2], [4, 74, 2], [6, 72, 1], [7, 71, 1], [8, 69, 2], [10, 67, 2], [12, 64, 4]], [[0, 64, 2], [2, 68, 2], [4, 71, 2], [6, 76, 2], [8, 74, 2], [10, 72, 2], [12, 71, 2], [14, 68, 2]]];
  const A = [[[0, 62, 2], [2, 62, 1], [3, 65, 1], [4, 69, 2], [6, 67, 1], [7, 65, 1], [8, 64, 2], [10, 65, 2], [12, 62, 4]], [[0, 60, 2], [2, 60, 1], [3, 64, 1], [4, 67, 2], [6, 65, 1], [7, 64, 1], [8, 62, 2], [10, 64, 2], [12, 60, 4]],
    [[0, 58, 2], [2, 62, 1], [3, 65, 1], [4, 70, 2], [6, 69, 1], [7, 67, 1], [8, 65, 2], [10, 67, 2], [12, 69, 2], [14, 70, 2]], [[0, 73, 4], [4, 69, 2], [6, 70, 2], [8, 73, 2], [10, 76, 2], [12, 74, 2], [14, 73, 2]]];
  const THEMES = {
    // Expéditions (choisie par l'utilisateur) : mi mineur aux couleurs anciennes, motif qui tourne comme des pas dans un couloir
    ombres: { nom: 'La Marche des Ombres', style: 'expedition', bpm: [72, 124], motif: [0, 7, 12, 14, 15, 14, 12, 7],
      acc: [[40, 'm'], [40, 'm'], [41, 'M'], [40, 'm'], [36, 'M'], [33, 'm'], [41, 'M'], [35, 'M'], [40, 'm'], [43, 'M'], [41, 'M'], [40, 'm'], [33, 'm'], [36, 'M'], [35, 'M'], [35, 'M']],
      mel: [[], [[8, 71, 8]], [[0, 72, 12]], [[0, 71, 14]], [[0, 67, 8], [8, 64, 8]], [[0, 69, 14]], [[0, 72, 8], [8, 69, 8]], [[0, 66, 15]],
        [[0, 76, 10], [12, 74, 4]], [[0, 71, 14]], [[0, 72, 6], [8, 77, 8]], [[0, 76, 14]], [[0, 72, 8], [8, 69, 8]], [[0, 67, 14]], [[0, 66, 8], [8, 69, 8]], [[0, 71, 15]]] },
    // La Fosse : la mélodie d'origine note pour note (mesures 1-4), puis une suite qui la développe
    fosse: { nom: 'La Fosse', style: 'combat', voix: 'cloche', bpm: [124, 138, 154], echo: 0.36,
      acc: [[45, 'm'], [41, 'M'], [43, 'M'], [40, 'M'], [45, 'm'], [41, 'M'], [43, 'M'], [40, 'M'], [38, 'm'], [45, 'm'], [34, 'M'], [40, 'M'], [41, 'M'], [43, 'M'], [45, 'm'], [40, 'M']],
      mel: F.concat(F, [[[0, 74, 8], [8, 77, 8]], [[0, 76, 10], [12, 72, 4]], [[0, 74, 6], [6, 70, 4], [10, 65, 6]], [[0, 68, 8], [8, 71, 8]], [[0, 72, 8], [8, 69, 4], [12, 72, 4]], [[0, 74, 8], [8, 71, 4], [12, 74, 4]], [[0, 76, 12], [12, 81, 4]], [[0, 80, 8], [8, 76, 4], [12, 71, 4]]]),
      basse: [0, null, 0, 0, 12, null, 0, null, 0, null, 0, 0, 12, null, 7, null], motif: [0, null, 7, null, 12, null, 15, null, 12, null, 7, null, 3, null, 7, null],
      perc: { grosse: ['x.......x.......', 'x.....x.x.......', 'x..x..x.x..x..x.'], caisse: ['....x.......x...', '....x.......x..o', '....x..o.o..x..o'], charley: ['..o...o...o...o.', 'o.o.o.o.o.o.o.o.', 'oooooooooooooooo'], tom: ['................', '..........o...o.', '......o...o...oo'] } },
    // L'Arène : la fanfare d'origine note pour note (mesures 1-4), reprise à l'octave, puis un thème héroïque
    arene: { nom: 'L’Arène', style: 'combat', voix: 'cor', eclat: 2100, bpm: [132, 146, 160], echo: 0.34,
      acc: [[38, 'm'], [36, 'M'], [34, 'M'], [33, 'M'], [38, 'm'], [36, 'M'], [34, 'M'], [33, 'M'], [41, 'M'], [36, 'M'], [31, 'm'], [33, 'M'], [34, 'M'], [36, 'M'], [38, 'm'], [33, 'M']],
      mel: A.concat(A.slice(0, 3).map(m => m.map(n => [n[0], n[1] + 12, n[2]])), [A[3]], [[[0, 69, 6], [6, 72, 6], [12, 77, 4]], [[0, 76, 8], [8, 72, 8]], [[0, 74, 6], [6, 70, 6], [12, 67, 4]], [[0, 69, 8], [8, 73, 8]], [[0, 74, 6], [6, 77, 6], [12, 74, 4]], [[0, 76, 6], [6, 79, 6], [12, 76, 4]], [[0, 81, 10], [10, 77, 3], [13, 74, 3]], [[0, 76, 8], [8, 73, 8]]]),
      basse: [0, null, 12, 0, 0, null, 12, 0, 0, null, 12, 0, 0, null, 12, 12],
      perc: { grosse: ['x...x...x...x...', 'x...x...x...x.x.', 'x.x.x...x.x.x.x.'], caisse: ['....x.......x.oo', '....x..o....x.oo', '..o.x..o..o.xooo'], charley: ['..o...o...o...o.', 'o.o.o.o.o.o.o.o.', 'oooooooooooooooo'], tom: ['................', '................', '......oo......oo'] } }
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
  // ---- VERSION « ORIGINEL » (8 bits) : choisie par Personnalisation › Son d'ouverture › Originel. Mêmes fonctions que creer().
  // Fosse et Arène : les pistes d'origine, inchangées (64 doubles-croches). Expéditions : « La Marche des Ombres » réduite aux mêmes trois voix (triangle, carré, bruit).
  const PISTES = {
    fosse: { bpm: [128, 140, 156], kick: 8, arp: [0, 3, 7],   // la mineur, sombre et rampant
      basse: [45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43, 40, 40, 52, 44],
      melo: [69, 0, 72, 0, 76, 0, 74, 72, 71, 0, 72, 0, 69, 0, 0, 0, 65, 0, 69, 0, 72, 0, 71, 69, 67, 0, 71, 0, 74, 0, 0, 0, 67, 0, 71, 0, 74, 0, 72, 71, 69, 0, 67, 0, 64, 0, 0, 0, 64, 0, 68, 0, 71, 0, 76, 0, 74, 0, 72, 0, 71, 0, 68, 0] },
    arene: { bpm: [138, 150, 164], kick: 4, arp: [0, 7, 12], galop: true,   // ré mineur héroïque, basse qui galope
      basse: [38, 38, 50, 38, 36, 36, 48, 36, 34, 34, 46, 34, 37, 37, 49, 40],
      melo: [62, 0, 62, 65, 69, 0, 67, 65, 64, 0, 65, 0, 62, 0, 0, 0, 60, 0, 60, 64, 67, 0, 65, 64, 62, 0, 64, 0, 60, 0, 0, 0, 58, 0, 62, 65, 70, 0, 69, 67, 65, 0, 67, 0, 69, 0, 70, 0, 73, 0, 0, 0, 69, 0, 70, 0, 73, 0, 76, 0, 74, 0, 73, 0] },
    ombres: { bpm: [72, 124], lent: true }
  };
  function creerOG(ctx, theme, sortie) {
    const P = PISTES[theme], gain = ctx.createGain(); gain.gain.value = 0.88; gain.connect(sortie);
    let niv = 1, pas = 0, prochain = 0;
    const note = (t, f, d, type, v) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(gain); o.start(t); o.stop(t + d + 0.02); };
    const bruit = (t, v) => { const b = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.04); s.connect(g); g.connect(gain); s.start(t); };
    function pasOG(t, dt) {
      const k = pas % 64, ba = P.basse[(k >> 4) * 4 + ((k % 16) >> 2)];
      if (k % 4 === 0) note(t, N(ba), dt * (P.galop ? 1.7 : 3.6), 'triangle', 0.22);
      if (P.galop && k % 4 === 2) note(t, N(ba + 12), dt * 1.5, 'triangle', 0.16);   // croche à l'octave : le galop
      if (P.melo[k]) note(t, N(P.melo[k]), dt * 1.8, 'square', 0.05);
      if (k % 2 === 1) note(t, N((P.melo[k - 1] || P.melo[k - 3] || 69) - 12 + P.arp[(k >> 1) % 3]), dt * 0.8, 'square', 0.018);
      if (k % 4 === 2) bruit(t, 0.05); if (P.galop && k % 8 === 4) bruit(t, 0.09);   // caisse claire appuyée sur les temps 2 et 4
      if (k % P.kick === 0) note(t, 90, 0.08, 'sine', 0.25);
    }
    function pasOmbresOG(t, dt) {
      const T = THEMES.ombres, k = pas % 256, m = k >> 4, s = k % 16, r = T.acc[m][0], tierce = T.acc[m][1] === 'm' ? 3 : 4, vif = niv > 1;
      if (s % (vif ? 4 : 8) === 0) note(t, N(r + (s === 8 ? 12 : 0)), dt * (vif ? 3.6 : 7.6), 'triangle', 0.24);
      T.mel[m].forEach(n => { if (n[0] !== s) return; note(t, N(n[1]), dt * n[2], 'square', 0.055); if (vif) note(t, N(n[1] + 12), dt * Math.min(n[2], 4), 'square', 0.02); });
      if (s % 2 === 0) { const q = T.motif[s / 2]; note(t, N(r + 24 + (q === 15 && tierce === 4 ? 16 : q)), dt * 1.8, 'square', 0.022); }
      if (s === 0 || (s === 3 && !vif && m % 2 === 0)) note(t, 62, 0.16, 'sine', 0.26);   // battement de cœur
      if (!vif) { if (s === 8) bruit(t, 0.025); return; }
      if (s % 2 === 1) note(t, N(r + 24 + [0, tierce, 7][(k >> 1) % 3]), dt * 0.8, 'square', 0.018);
      if (s % 4 === 0) note(t, 90, 0.08, 'sine', 0.25); if (s % 4 === 2) bruit(t, 0.05); if (s % 8 === 4) bruit(t, 0.1);
    }
    return {
      caler(t) { prochain = t; pas = 0; },
      planifier(jusque) { while (prochain < jusque) { const dt = 60 / P.bpm[niv - 1] / 4; (P.lent ? pasOmbresOG : pasOG)(prochain, dt); prochain += dt; pas++; } },
      niveau(n) { niv = Math.max(1, Math.min(P.bpm.length, n | 0)); },
      couper(t) { gain.gain.setTargetAtTime(0, t, 0.15); setTimeout(() => { try { gain.disconnect(); } catch (e) {} }, 1500); }
    };
  }
  // Originel (réglage de l'appareil, écrit par le Coffre) ? Lu à chaque démarrage de musique.
  const originel = () => { try { const p = JSON.parse(localStorage.getItem(root.CHANNEL.lsk('coffre-prefs')) || '{}'); return p.son === 'og' || p.sonOG === true; } catch (e) { return false; } };
  const jouable = (ctx, theme, sortie) => { if (originel()) return creerOG(ctx, theme, sortie); const g = ctx.createGain(); g.gain.value = 0.72; g.connect(sortie); return creer(ctx, theme, g); };   // l'orchestrée est plus fournie : baissée pour laisser entendre les effets
  root.DjMusique = { THEMES, creer, creerOG, originel, jouable };
})(typeof window !== 'undefined' ? window : globalThis);
