'use strict';
// Chapter 5, «Meridiana» (CH5-W1): the noise and its creatures, the mirror of the Hush: everyone talks at once and nobody listens.
//   The creatures: «bullicios» (pt tagarelas, de Krachmacher, zh 闹闹, ja ガヤ): jagged speech balloons in loud colors with megaphone
//   mouths, made of the shouting around them; two bosses, el Megáfono (the university's lecture) and el Gran Pregón (the market).
//   The rule, «say it another way»: they echo what they hear. Each command is compared with the last one you gave, facet by facet: the
//   verb's word (golpea / pega), how you named the target (its color, its size, where it stands, «el que…», a part), the frame (a bare
//   command, «¿Puedes…?», «Necesito que…», «Hay que…», «¿Y si…?», «Vamos a…»; de «Kannst du…?», «Du musst…», «Lass uns…»; zh 请 /
//   能不能 / 帮我 / 快; ja 〜てください / 〜てくれる？ / 〜てほしい), and whether it's a chain. No change: ECHO ×0.5; one: ×1.25; two: ×1.6;
//   three or more: ×2 «said another way». The same words again are blocked (as in every fight). A plain, correct, varied sentence always
//   wins: an echo only costs damage.
//   Everything goes through the battle's seams (BATTLE._: LANGS species, M build / pose, tac.judgeHooks / beginHooks / afterHooks,
//   UI.preview, P.parse while a noise fight runs, arenaBuilders 'mer_street' / 'mer_campus' / 'mer_market'); no battle file changes.
//   DIN.fight(specs, o) · DIN.groups (the overworld's, per pad) · DIN.dots(pad) · DIN.rule (tests: facets, frames, mult)
const DIN = (() => {
  if (typeof BATTLE === 'undefined' || !BATTLE._ || typeof MER === 'undefined' || !MER || typeof THREE === 'undefined') return null;
  // (wave 2, CH5-W2: the hospital's «estornudos», sneeze clouds that blow two of them into each other's places; the newsroom's «chismes»,
  // folded gossip that changes color every turn; two bosses with a rule of their own, mer_boss.js: el Curalotodo, el Teléfono Descompuesto)
  // (wave 3a, CH5-W3a: the rooftops' «chicharras», cicadas whose buzzing drowns out every order at the others; their boss, el Ahuyentador,
  // a bird-scarer on a pole that won't move without a reason: mer_boss.js)
  // (wave 3b, CH5-W3b: city hall's «abucheos», boos that your slips heal; the dome's «ecos», rings of sound that throw a repeat back at you;
  // two bosses with a rule of their own, mer_boss.js: el Orador Eterno, la Tormenta de Ecos)
  const _ = BATTLE._, KINDS = ['din', 'din_meg', 'din_preg', 'din_est', 'din_chis', 'din_cura', 'din_tel', 'din_chich', 'din_ahuy', 'din_abu', 'din_eco', 'din_orador', 'din_tormenta'], INK = '#2b2235';
  const BOSSES = ['din_meg', 'din_preg', 'din_cura', 'din_tel', 'din_ahuy', 'din_orador', 'din_tormenta'], MINOR = ['din', 'din_est', 'din_chis', 'din_chich', 'din_abu', 'din_eco'];
  const COL = { red: '#ff5a6a', blue: '#4f8fff', green: '#3ee08a', yellow: '#ffd23f', white: '#efeaff' };
  let G = null;
  const FX = { on: false, last: null, lastKey: null, cache: {}, LASTR: null, echoNext: null };
  // ------------------------------------------------------------ the model: a jagged balloon, eyes, a megaphone mouth, little feet (merged: 2 draw calls)
  function burstGeo(r0, r1, n, depth, seed) {
    const sh = new THREE.Shape(), R = rng(seed);
    for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + 0.2, r = (i % 2 ? r0 : r1) * (0.9 + R() * 0.2), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.86; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1, steps: 1 });
    g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  }
  const GEO = {};
  const geo = (k, f) => GEO[k] || (GEO[k] = f());
  const CONE = () => geo('cone', () => new THREE.ConeGeometry(1, 1, 12, 1, true).rotateX(Math.PI / 2));
  const BALL = () => geo('ball', () => new THREE.SphereGeometry(1, 10, 8));
  const DISC = () => geo('disc', () => new THREE.CircleGeometry(1, 14));
  function pieces(kind, color, k) {
    const c = COL[color] || COL.red, P = [], M4 = TK.M4;
    const add = (g, m, col, ink = true) => P.push({ g, m, col, ink });
    if (kind === 'din_meg') {      // a great megaphone that walks on its handle, eyes on its side, the bell's mouth forward
      add(geo('megbody', () => new THREE.CylinderGeometry(0.5, 1.55, 3.2, 18, 1, true).rotateX(Math.PI / 2)), M4(0, 1.9, 0.2, 1, 1, 1), '#ff7a3c');
      add(DISC(), M4(0, 1.9, 1.81, 1.5, 1.5, 1), '#2b2235', false);
      add(BALL(), M4(0, 1.9, -1.4, 0.55, 0.55, 0.4), '#ffd23f');
      add(geo('megh', () => new THREE.BoxGeometry(0.5, 1.4, 0.5)), M4(0, 0.75, -0.6, 1, 1, 1), '#3a3440');
      for (const s of [-1, 1]) { add(BALL(), M4(s * 0.95, 2.75, 0.6, 0.26, 0.3, 0.2), '#ffffff', false); add(BALL(), M4(s * 0.98, 2.74, 0.78, 0.12, 0.15, 0.08), INK, false); }
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.5, 0.12, -0.6, 0.32, 0.16, 0.42), '#3a3440');
      return P;
    }
    if (kind === 'din_preg') {     // a totem of three shouting balloons (the market's prices)
      [['#ffd23f', 0.9, 1.0], ['#ff5aa0', 2.15, 0.85], ['#3ee0d0', 3.25, 0.72]].forEach(([cc, y, s], i) => {
        add(geo('burst' + i, () => burstGeo(0.62, 0.86, 9, 0.5, 40 + i)), M4(0, y, 0, s, s, s), cc);
        add(CONE(), M4(0.05, y - 0.05, 0.45 * s, 0.22 * s, 0.22 * s, 0.5 * s), '#3a3440');
        for (const e of [-1, 1]) { add(BALL(), M4(e * 0.26 * s, y + 0.26 * s, 0.3 * s, 0.11 * s, 0.13 * s, 0.06), '#ffffff', false); add(BALL(), M4(e * 0.27 * s, y + 0.25 * s, 0.36 * s, 0.05 * s, 0.07 * s, 0.03), INK, false); }
      });
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.4, 0.12, 0, 0.3, 0.16, 0.38), '#3a3440');
      return P;
    }
    if (kind === 'din_cura') {     // a great medicine bottle in teal glass: a cream label with its face, a red dropper bulb, bandage arms
      add(geo('curaBody', () => new THREE.CylinderGeometry(0.95, 1.0, 2.0, 18)), M4(0, 1.3, 0, 1, 1, 1), '#5fb8a8');
      add(BALL(), M4(0, 2.28, 0, 0.95, 0.42, 0.95), '#5fb8a8');
      add(geo('curaLabel', () => new THREE.CylinderGeometry(1.0, 1.04, 1.0, 18, 1, true)), M4(0, 1.35, 0, 1, 1, 1), c);     // (the label in its color: «el blanco»)
      add(geo('curaNeck', () => new THREE.CylinderGeometry(0.32, 0.36, 0.5, 12)), M4(0, 2.72, 0, 1, 1, 1), '#5fb8a8');
      add(geo('curaRing', () => new THREE.CylinderGeometry(0.4, 0.4, 0.16, 12)), M4(0, 2.98, 0, 1, 1, 1), '#3a3440');
      add(BALL(), M4(0, 3.34, 0, 0.38, 0.46, 0.38), '#e2453a');
      for (const s of [-1, 1]) { add(BALL(), M4(s * 0.32, 1.55, 0.96, 0.2, 0.24, 0.1), '#ffffff', false); add(BALL(), M4(s * 0.33, 1.53, 1.04, 0.09, 0.12, 0.05), INK, false); }
      add(DISC(), M4(0, 1.08, 1.05, 0.3, 0.22, 1), INK, false);
      for (const s of [-1, 1]) { add(geo('curaArm', () => new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8)), M4(s * 1.18, 1.55, 0.15, 1, 1, 1, 0, 0, s * 0.9), '#f4f0e6'); add(BALL(), M4(s * 1.55, 1.25, 0.3, 0.24, 0.24, 0.24), '#f4f0e6'); }
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.5, 0.12, 0.1, 0.34, 0.16, 0.44), '#3a3440');
      return P;
    }
    if (kind === 'din_tel') {      // a tower of old telephones (the big one at the bottom in its color: «el blanco»; then yellow, teal), each with its dial, a handset on top, a horn for a mouth
      [[c, 0.55, 1.6, 0.9, 1.3], ['#f2c94c', 1.45, 1.3, 0.8, 1.1], ['#2f8f8a', 2.25, 1.0, 0.7, 0.9]].forEach(([cc, y, w, h, d], i) => {
        add(geo('telBox', () => new THREE.BoxGeometry(1, 1, 1)), M4(0, y, 0, w, h, d), cc);
        add(DISC(), M4(i === 2 ? 0.25 : 0, y, d / 2 + 0.01, 0.3 - i * 0.04, 0.3 - i * 0.04, 1), '#fdf6ea', false);
        add(BALL(), M4(i === 2 ? 0.25 : 0, y, d / 2 + 0.04, 0.08, 0.08, 0.04), INK, false);
      });
      add(geo('telBox', () => new THREE.BoxGeometry(1, 1, 1)), M4(0, 2.74, -0.05, 1.1, 0.16, 0.3), '#3a3440');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.56, 2.68, -0.05, 0.18, 0.2, 0.2), '#3a3440');
      add(CONE(), M4(0, 3.15, 0.25, 0.42, 0.42, 0.8), '#ff7a3c');
      add(DISC(), M4(0, 3.15, 0.66, 0.4, 0.4, 1), INK, false);
      for (const s of [-1, 1]) { add(BALL(), M4(s * 0.24 - 0.12, 2.38, 0.46, 0.12, 0.15, 0.06), '#ffffff', false); add(BALL(), M4(s * 0.24 - 0.11, 2.37, 0.5, 0.06, 0.08, 0.03), INK, false); }
      for (let i = 0; i < 3; i++) add(geo('telCord', () => new THREE.TorusGeometry(0.16, 0.04, 6, 12)), M4(0.9, 0.9 + i * 0.22, 0.2, 1, 1, 1, 0, Math.PI / 2), '#3a3440');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.5, 0.06, 0.1, 0.32, 0.14, 0.42), '#3a3440');
      return P;
    }
    if (kind === 'din_est') {      // a sneeze cloud: round puffs in its color, a red nose, squinty eyes, a little mouth
      [[0, 0.95, 0, 0.5], [-0.36, 0.84, 0, 0.32], [0.36, 0.84, 0, 0.32], [0.08, 1.3, -0.06, 0.3], [0, 0.82, -0.3, 0.34]].forEach(([x, y, z, r]) => add(BALL(), M4(x, y, z, r, r * 0.92, r), c));
      add(BALL(), M4(0, 0.9, 0.5, 0.15, 0.13, 0.13), '#ff7a8a');
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.18, 1.08, 0.42, 0.1, 0.05, 0.05), INK, false); }
      add(CONE(), M4(0.02, 0.72, 0.42, 0.12, 0.12, 0.22), '#3a3440');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.18, 0.08, 0, 0.12, 0.08, 0.16), '#3a3440');
      return P;
    }
    if (kind === 'din_chich') {    // a cicada: a stout body in its color, a brown head with red eyes, big clear wings, a little megaphone for a mouth
      add(BALL(), M4(0, 0.78, -0.05, 0.36, 0.3, 0.52), c);
      for (let i = 0; i < 3; i++) add(BALL(), M4(0, 0.7 - i * 0.02, -0.28 - i * 0.12, 0.3 - i * 0.05, 0.05, 0.08), INK, false);
      add(BALL(), M4(0, 0.86, 0.42, 0.26, 0.22, 0.2), '#6b4a32');
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.21, 0.94, 0.48, 0.09, 0.09, 0.08), '#e2453a'); add(BALL(), M4(e * 0.23, 0.96, 0.54, 0.035, 0.035, 0.02), '#ffffff', false); }
      for (const e of [-1, 1]) add(geo('chichWing', () => new THREE.SphereGeometry(1, 10, 6)), M4(e * 0.3, 1.0, -0.1, 0.22, 0.04, 0.62, e * 0.25, 0, e * 0.35), '#d8f0ff');
      add(CONE(), M4(0, 0.74, 0.6, 0.1, 0.1, 0.24), '#3a3440');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.2, 0.08, 0.1, 0.1, 0.07, 0.14), '#3a3440');
      return P;
    }
    if (kind === 'din_ahuy') {     // a bird-scarer: a pole, a cluster of horn speakers in its color, a fake owl on top, mirror discs, a red light
      add(geo('ahuyPole', () => new THREE.CylinderGeometry(0.1, 0.14, 3.0, 8)), M4(0, 1.5, 0, 1, 1, 1), '#3a3440');
      add(BALL(), M4(0, 0.12, 0, 0.6, 0.14, 0.6), '#3a3440');
      for (const [a, y] of [[-0.9, 2.1], [0.9, 2.1], [0, 2.55]]) add(CONE(), M4(Math.sin(a) * 0.45, y, Math.cos(a) * 0.45 + 0.1, 0.42, 0.42, 0.9, Math.PI, 0, 0), c);
      for (const [a, y] of [[-0.9, 2.1], [0.9, 2.1], [0, 2.55]]) add(DISC(), M4(Math.sin(a) * 0.45, y, Math.cos(a) * 0.45 + 0.56, 0.4, 0.4, 1), INK, false);
      add(BALL(), M4(0, 3.25, 0, 0.42, 0.5, 0.38), '#8a5f3e');
      add(BALL(), M4(0, 3.18, 0.22, 0.28, 0.32, 0.12), '#e8d4b0');
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.16, 3.42, 0.3, 0.13, 0.13, 0.06), '#ffd23f'); add(BALL(), M4(e * 0.16, 3.42, 0.36, 0.06, 0.06, 0.03), INK, false); add(CONE(), M4(e * 0.22, 3.72, 0, 0.08, 0.08, 0.22, 0, -Math.PI / 2, e * 0.3), '#6b4a32'); }
      add(CONE(), M4(0, 3.3, 0.38, 0.05, 0.05, 0.12), '#e8a33a');
      for (const [x, y] of [[-0.55, 1.3], [0.55, 1.6], [0, 1.0]]) add(DISC(), M4(x, y, 0.16, 0.18, 0.18, 1), '#e8eef4', false);
      add(BALL(), M4(0, 2.95, -0.25, 0.1, 0.1, 0.1), '#ff3b3b', false);
      return P;
    }
    // (wave 3b)
    if (kind === 'din_abu') {      // a boo: a squat balloon in its color, a big round mouth going «BOOO», frowning brows, two hands cupped around the mouth
      add(geo('abuBody', () => burstGeo(0.46, 0.6, 8, 0.46, 77)), M4(0, 0.82, 0, 1.05, 0.85, 1), c);
      add(DISC(), M4(0, 0.74, 0.28, 0.17, 0.21, 1), INK, false);
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.17, 1.0, 0.22, 0.09, 0.1, 0.05), '#ffffff', false); add(BALL(), M4(e * 0.17, 0.99, 0.26, 0.04, 0.05, 0.03), INK, false); add(geo('abuBrow', () => new THREE.BoxGeometry(1, 1, 1)), M4(e * 0.17, 1.13, 0.25, 0.17, 0.035, 0.03, 0, 0, -e * 0.45), INK, false); }
      for (const e of [-1, 1]) add(BALL(), M4(e * 0.3, 0.74, 0.3, 0.1, 0.13, 0.08), '#f0c9a2');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.18, 0.08, 0, 0.12, 0.08, 0.16), '#3a3440');
      return P;
    }
    if (kind === 'din_eco') {      // an echo: three rings of sound one inside the other (its color, white, its color), a little face in the middle
      [[0.62, 0.11, 0], [0.44, 0.09, 0.06], [0.27, 0.08, 0.12]].forEach(([r, t, z], i) => add(geo('ecoRing' + i, () => new THREE.TorusGeometry(r, t, 8, 22)), M4(0, 0.95, z, 1, 1, 1), i === 1 ? '#ffffff' : c));
      add(BALL(), M4(0, 0.95, 0.12, 0.2, 0.2, 0.12), c);
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.08, 1.0, 0.24, 0.05, 0.06, 0.03), '#ffffff', false); add(BALL(), M4(e * 0.08, 0.995, 0.26, 0.025, 0.03, 0.02), INK, false); }
      add(DISC(), M4(0, 0.89, 0.25, 0.05, 0.035, 1), INK, false);
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.18, 0.08, 0, 0.12, 0.08, 0.16), '#3a3440');
      return P;
    }
    if (kind === 'din_orador') {   // el Orador Eterno: a lectern on little legs, its speech an endless paper scroll down its front, a gooseneck microphone,
      // a shouting balloon for a head (in its color: «el blanco»), little arms waving
      const BX = () => geo('oraBox', () => new THREE.BoxGeometry(1, 1, 1));
      add(BX(), M4(0, 1.15, 0, 1.5, 1.7, 1.0), '#7a4b2c');
      add(BX(), M4(0, 2.06, 0.06, 1.7, 0.14, 1.2, 0, -0.18, 0), '#c9a46a');
      add(BX(), M4(0, 0.95, 0.52, 1.0, 1.8, 0.04), '#f4ecd8');
      for (let i = 0; i < 6; i++) add(BX(), M4(-0.08, 1.65 - i * 0.26, 0.55, 0.72 - (i % 2) * 0.22, 0.05, 0.02), INK, false);
      add(geo('oraRoll', () => new THREE.CylinderGeometry(0.13, 0.13, 1.06, 10).rotateZ(Math.PI / 2)), M4(0, 0.05, 0.62, 1, 1, 1), '#f4ecd8');
      add(geo('oraNeck', () => new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6)), M4(0.32, 2.55, 0.28, 1, 1, 1, 0, 0.35, -0.2), '#3a3440');
      add(BALL(), M4(0.44, 3.0, 0.45, 0.13, 0.17, 0.13), '#3a3440');
      add(geo('burstOra', () => burstGeo(0.62, 0.84, 9, 0.5, 61)), M4(-0.15, 3.1, 0, 0.95, 0.95, 0.95), c);
      add(CONE(), M4(-0.12, 2.98, 0.44, 0.24, 0.24, 0.5), '#3a3440'); add(DISC(), M4(-0.12, 2.98, 0.7, 0.23, 0.23, 1), INK, false);
      for (const e of [-1, 1]) { add(BALL(), M4(-0.15 + e * 0.25, 3.34, 0.33, 0.11, 0.13, 0.06), '#ffffff', false); add(BALL(), M4(-0.15 + e * 0.26, 3.33, 0.38, 0.05, 0.07, 0.03), INK, false); }
      for (const s of [-1, 1]) { add(geo('oraArm', () => new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6)), M4(s * 0.98, 1.95, 0.1, 1, 1, 1, 0, 0, s * 1.1), '#7a4b2c'); add(BALL(), M4(s * 1.34, 2.2, 0.15, 0.15, 0.15, 0.15), '#f0c9a2'); }
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.5, 0.12, 0.05, 0.3, 0.14, 0.4), '#3a3440');
      return P;
    }
    if (kind === 'din_tormenta') { // la Tormenta de Ecos: a whirl of the city's words (its shards spin around it: model's ring) round a cloud, one puff in its
      // color (what «la azul» finds); in its middle, small, the blue bird with its gold gem
      [[0, 2.2, -0.3, 1.25, 0], [-1.0, 1.9, -0.4, 0.9, 1], [1.0, 1.95, -0.35, 0.95, 0], [-0.5, 2.9, -0.5, 0.85, 0], [0.6, 2.85, -0.5, 0.9, 1], [0, 1.3, -0.2, 0.8, 0]].forEach(([x, y, z, r, k2]) => add(BALL(), M4(x, y, z, r, r * 0.86, r), k2 ? c : '#d6dcec'));
      add(BALL(), M4(0, 2.05, 0.95, 0.32, 0.3, 0.3), '#7fb0ea'); add(BALL(), M4(0, 2.42, 1.05, 0.22, 0.22, 0.22), '#7fb0ea');
      add(BALL(), M4(0, 2.6, 1.16, 0.07, 0.07, 0.05), '#f2c94c'); add(CONE(), M4(0, 2.38, 1.3, 0.05, 0.05, 0.12), '#ffc48a');
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.09, 2.47, 1.23, 0.04, 0.05, 0.02), INK, false); add(BALL(), M4(e * 0.3, 2.1, 0.92, 0.08, 0.18, 0.22), '#cfe4ff'); }
      return P;
    }
    if (kind === 'din_chis') {     // gossip folded into a tent of newspaper (the pages in its color, the print in ink), eyes, a little megaphone
      for (const s of [-1, 1]) {
        add(geo('chisPage', () => new THREE.BoxGeometry(1, 1, 1)), M4(s * 0.22, 0.92, 0, 0.62, 0.05, 0.72, 0, 0, -s * 0.62), c);
        for (let i = 0; i < 3; i++) add(geo('chisPage', () => new THREE.BoxGeometry(1, 1, 1)), M4(s * (0.24 + i * 0.02), 0.95 - i * 0.12 + 0.12, 0.37, 0.34 - i * 0.06, 0.03, 0.02, 0, 0, -s * 0.62), INK, false);
      }
      for (const e of [-1, 1]) { add(BALL(), M4(e * 0.16, 0.86, 0.4, 0.09, 0.11, 0.05), '#ffffff', false); add(BALL(), M4(e * 0.165, 0.85, 0.44, 0.04, 0.055, 0.03), INK, false); }
      add(CONE(), M4(0, 0.66, 0.36, 0.14, 0.14, 0.32), '#3a3440');
      for (const s of [-1, 1]) add(BALL(), M4(s * 0.22, 0.08, 0, 0.12, 0.08, 0.16), '#3a3440');
      return P;
    }
    add(geo('burst', () => burstGeo(0.48, 0.66, 9, 0.42, 9)), M4(0, 0.95, 0, 1, 1, 1), c);
    add(geo('tail', () => new THREE.ConeGeometry(0.16, 0.42, 6).rotateZ(Math.PI)), M4(-0.18, 0.38, 0, 1, 1, 1), c);
    add(CONE(), M4(0.06, 0.82, 0.32, 0.2, 0.2, 0.42), '#3a3440');
    add(DISC(), M4(0.06, 0.82, 0.54, 0.19, 0.19, 1), '#2b2235', false);
    for (const e of [-1, 1]) { add(BALL(), M4(e * 0.2, 1.15, 0.24, 0.1, 0.12, 0.05), '#ffffff', false); add(BALL(), M4(e * 0.21, 1.14, 0.28, 0.045, 0.06, 0.03), INK, false); }
    for (const s of [-1, 1]) add(BALL(), M4(s * 0.18, 0.08, 0, 0.12, 0.08, 0.16), '#3a3440');
    return P;
  }
  function mesh(kind, color, size) {
    // (the bosses are built at their own size, a little smaller than life so they never climb into the top of the screen)
    const k = MINOR.includes(kind) ? (size === 'big' ? 1.35 : 1) : kind === 'din_meg' || kind === 'din_tel' || kind === 'din_orador' ? 0.8 : kind === 'din_cura' || kind === 'din_tormenta' ? 0.82 : kind === 'din_ahuy' ? 0.78 : 0.86, P = pieces(kind, color, k), m = TK.M4(0, 0, 0, k, k, k);
    const solid = TK.merge(P.map(p => ({ geo: p.g, m: m.clone().multiply(p.m), color: p.col })));
    const hull = TK.merge(P.filter(p => p.ink).map(p => ({ geo: p.g, m: m.clone().multiply(p.m).multiply(TK.M4(0, 0, 0, 1.07, 1.07, 1.07)), color: INK })));
    const g = new THREE.Group();
    const a = new THREE.Mesh(solid, TK.toon('#ffffff', { vc: 1, rim: 0.25, side: THREE.DoubleSide })); a.castShadow = true; g.add(a);
    const h = new THREE.Mesh(hull, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); g.add(h);
    return g;
  }
  // word scraps orbiting a creature: what it has heard (battle only)
  const SCRAP = [];
  const scrapTex = i => SCRAP[i] || (SCRAP[i] = TK.canvasTex(96, 48, (c, w, h) => { c.fillStyle = ['#fff3a0', '#ffd0e8', '#c8f4ff', '#e8ffd0'][i % 4]; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(6, 8); c.lineTo(w - 8, 4); c.lineTo(w - 4, h - 10); c.lineTo(10, h - 6); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 3; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(16, 18 + k * 12); for (let x = 0; x < 7; x++) c.lineTo(16 + x * 9, 18 + k * 12 + ((x + i) % 2 ? 3 : -3)); c.stroke(); } }));
  const anchorsOf = (body, list) => { const a = {}; for (const [n, p] of list) { const o = new THREE.Object3D(); o.position.set(...p); body.add(o); a[n] = o; } return a; };
  function model(o = {}) {
    const kind = o.kind, size = o.size === 'big' ? 'big' : 'small', k = size === 'big' ? 1.35 : 1;
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    body.add(mesh(kind, o.color, size));
    const boss = BOSSES.includes(kind), H = boss ? ({ din_meg: 2.9, din_preg: 3.5, din_cura: 3.0, din_tel: 3.0, din_ahuy: 3.1, din_orador: 3.0, din_tormenta: 3.1 }[kind] || 3) : (kind === 'din_est' ? 1.4 : kind === 'din_chis' ? 1.25 : kind === 'din_chich' ? 1.2 : kind === 'din_abu' ? 1.25 : kind === 'din_eco' ? 1.4 : 1.45) * k;
    const scraps = [];
    for (let i = 0; i < (boss ? 6 : 3); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: scrapTex(i), transparent: true, depthWrite: false })); s.scale.set(0.5 * k, 0.25 * k, 1); root.add(s); scraps.push({ s, ph: i * 2.1, r: (boss ? 1.9 : 0.85) * k }); }
    // (wave 3b) the storm's shards of the districts' words, spinning around it (they settle when it calms down: pose)
    let ring = null;
    if (kind === 'din_tormenta') {
      ring = new THREE.Group(); body.add(ring);
      const cols = ['#3f7fc4', '#3fa8a0', '#c9643f', '#5aa84a', '#c9a46a', '#ff5aa0', '#ffd23f', '#9b7bff'];
      for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(geo('stormShard', () => burstGeo(0.17, 0.25, 7, 0.12, 5)), TK.toon(cols[i % cols.length])); const a = i / 12 * Math.PI * 2, r = 1.6 + (i % 3) * 0.3; m.position.set(Math.cos(a) * r, 1.1 + (i % 4) * 0.5, Math.sin(a) * r); m.rotation.y = -a; ring.add(m); }
    }
    const anchors = anchorsOf(body, [['top', [0, H + 0.1, 0]], ['mid', [0, H * 0.55, 0.3 * k]], ['head', [0, H * 0.75, 0.25]], ['face', [0, H * 0.72, 0.4 * k]], ['feet', [0, 0.05, 0]]]);
    return { root, body, scraps, anchors, kind, scale: 1, radius: boss ? 1.6 : 0.55 * k, height: H, parts: [], labelH: H + 0.5, hover: boss ? 0 : 0.3, L: {}, ring, ringK: 1 };
  }
  function pose(h, F, t) {
    const sd = F.seed || 0, loud = 1 + (F.dinLoud || 0) * 0.12;
    h.body.scale.set((F.sx || 1) * loud, (F.sy || 1) * loud, (F.sx || 1) * loud);
    const minor = MINOR.includes(h.kind);
    h.body.position.y = (minor ? 0.12 + Math.abs(Math.sin(t * 2.6 + sd)) * 0.12 : Math.sin(t * 1.3 + sd) * 0.06);
    h.body.rotation.z = Math.sin(t * 5 + sd) * (minor ? 0.08 : 0.04) + (F.lean || 0) * 0.3;
    // (a sneeze cloud swells up before it sneezes: F.dinSwell 0…1, mer_noise.js's sneeze)
    if (F.dinSwell) { const s0 = 1 + F.dinSwell * 0.22; h.body.scale.multiplyScalar(s0); }
    // (a buzzing cicada shivers, wings a blur: mer_noise.js buzz)
    if (F.dinBuzz) { h.body.rotation.z += Math.sin(t * 60 + sd) * 0.06; h.body.position.x = Math.sin(t * 47 + sd) * 0.03; } else if (h.kind === 'din_chich') h.body.position.x = 0;
    // (wave 3b) an echo's rings pulse; the storm's shards whirl, and settle once it's calm (the bird inside it shows)
    if (h.kind === 'din_eco') h.body.scale.multiplyScalar(1 + Math.sin(t * 4 + sd) * 0.05);
    if (h.ring) { h.ringK += ((F.dinQuiet ? 0.35 : 1) - h.ringK) * 0.04; h.ring.rotation.y = t * (0.6 + 1.2 * h.ringK); h.ring.scale.setScalar(h.ringK); h.ring.position.y = (1 - h.ringK) * 0.6; }
    h.scraps.forEach(p => { const a = t * 1.4 + p.ph; p.s.position.set(Math.cos(a) * p.r, h.height * 0.6 + Math.sin(t * 2 + p.ph) * 0.2, Math.sin(a) * p.r * 0.7); p.s.visible = (F.dinHeard || 0) > (h.scraps.indexOf(p)) || !minor; });
  }
  // ------------------------------------------------------------ the battle's hooks: species, models, icons, lore, voices, arenas, the boss songs
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 6 L38 14 L48 9 L48 20 L59 22 L52 31 L60 40 L48 42 L47 53 L37 48 L30 58 L25 47 L13 51 L15 40 L4 34 L13 27 L7 17 L19 17 L21 6 L28 13 Z" fill="#ff5a6a" stroke="#2b2235" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="27" r="4" fill="#fff"/><circle cx="38" cy="27" r="4" fill="#fff"/><circle cx="26" cy="28" r="2" fill="#2b2235"/><circle cx="38" cy="28" r="2" fill="#2b2235"/><path d="M27 36 L40 33 L40 43 Z" fill="#2b2235"/></svg>';
  const burstD = (cx, cy, r0, r1, n) => { let d = ''; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r0 : r1; d += (i ? ' L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r * 0.86).toFixed(1); } return d + ' Z'; };
  const SVGS = { din: SVG,
    din_meg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M6 25 L38 11 L38 53 L6 39 Z" fill="#ff7a3c" stroke="#2b2235" stroke-width="3" stroke-linejoin="round"/><ellipse cx="40" cy="32" rx="8" ry="21" fill="#2b2235"/><rect x="12" y="39" width="7" height="18" rx="2" fill="#3a3440" stroke="#2b2235" stroke-width="2"/><circle cx="18" cy="25" r="4" fill="#fff"/><circle cx="27" cy="22" r="4" fill="#fff"/><circle cx="18" cy="26" r="2" fill="#2b2235"/><circle cx="27" cy="23" r="2" fill="#2b2235"/><path d="M52 21 l8 -4 M53 32 l9 0 M52 43 l8 4" stroke="#2b2235" stroke-width="3" stroke-linecap="round"/></svg>',
    din_preg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' + [['#ffd23f', 48, 15], ['#ff5aa0', 30, 13], ['#3ee0d0', 14, 11]].map(([c, y, r]) => `<path d="${burstD(32, y, r * 0.7, r, 8)}" fill="${c}" stroke="#2b2235" stroke-width="2.5" stroke-linejoin="round"/><circle cx="28" cy="${y - 2}" r="2" fill="#2b2235"/><circle cx="36" cy="${y - 2}" r="2" fill="#2b2235"/>`).join('') + '</svg>',
    din_est: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#9fd8ff" stroke="#2b2235" stroke-width="3"><circle cx="20" cy="36" r="12"/><circle cx="44" cy="36" r="12"/><circle cx="32" cy="28" r="16"/></g><circle cx="32" cy="36" r="5" fill="#ff7a8a" stroke="#2b2235" stroke-width="2"/><path d="M24 27 l6 1 M34 28 l6 -1" stroke="#2b2235" stroke-width="3" stroke-linecap="round"/></svg>',
    din_chis: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M6 46 L32 14 L58 46 Z" fill="#ff5a6a" stroke="#2b2235" stroke-width="3" stroke-linejoin="round"/><path d="M18 40 L30 25 M24 43 L34 30 M40 25 L52 40" stroke="#2b2235" stroke-width="2.5"/><circle cx="27" cy="36" r="3" fill="#fff" stroke="#2b2235" stroke-width="1.5"/><circle cx="37" cy="36" r="3" fill="#fff" stroke="#2b2235" stroke-width="1.5"/></svg>',
    din_cura: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="16" y="22" width="32" height="36" rx="8" fill="#5fb8a8" stroke="#2b2235" stroke-width="3"/><rect x="16" y="32" width="32" height="14" fill="#fdf6ea" stroke="#2b2235" stroke-width="2"/><rect x="26" y="12" width="12" height="11" fill="#5fb8a8" stroke="#2b2235" stroke-width="3"/><ellipse cx="32" cy="9" rx="7" ry="6" fill="#e2453a" stroke="#2b2235" stroke-width="2.5"/><circle cx="27" cy="38" r="2.5" fill="#2b2235"/><circle cx="37" cy="38" r="2.5" fill="#2b2235"/></svg>',
    din_tel: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="10" y="44" width="44" height="16" rx="3" fill="#d9554a" stroke="#2b2235" stroke-width="3"/><rect x="14" y="30" width="36" height="14" rx="3" fill="#f2c94c" stroke="#2b2235" stroke-width="3"/><rect x="18" y="17" width="28" height="13" rx="3" fill="#2f8f8a" stroke="#2b2235" stroke-width="3"/><path d="M26 10 L40 4 L40 16 Z" fill="#ff7a3c" stroke="#2b2235" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="52" r="5" fill="#fdf6ea" stroke="#2b2235" stroke-width="2"/><circle cx="32" cy="37" r="4" fill="#fdf6ea" stroke="#2b2235" stroke-width="2"/></svg>',
    // (wave 3a)
    din_chich: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="20" cy="30" rx="16" ry="7" fill="#d8f0ff" stroke="#2b2235" stroke-width="2.5" transform="rotate(-25 20 30)"/><ellipse cx="44" cy="30" rx="16" ry="7" fill="#d8f0ff" stroke="#2b2235" stroke-width="2.5" transform="rotate(25 44 30)"/><ellipse cx="32" cy="38" rx="11" ry="15" fill="#3ee08a" stroke="#2b2235" stroke-width="3"/><circle cx="32" cy="24" r="8" fill="#6b4a32" stroke="#2b2235" stroke-width="2.5"/><circle cx="27" cy="22" r="3" fill="#e2453a"/><circle cx="37" cy="22" r="3" fill="#e2453a"/></svg>',
    din_ahuy: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="29" y="30" width="6" height="30" fill="#3a3440" stroke="#2b2235" stroke-width="2"/><path d="M10 30 L26 24 L26 40 Z M54 30 L38 24 L38 40 Z" fill="#efeaff" stroke="#2b2235" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="32" cy="16" rx="9" ry="11" fill="#8a5f3e" stroke="#2b2235" stroke-width="2.5"/><circle cx="28" cy="13" r="3.5" fill="#ffd23f" stroke="#2b2235" stroke-width="1.5"/><circle cx="36" cy="13" r="3.5" fill="#ffd23f" stroke="#2b2235" stroke-width="1.5"/><path d="M30 19 L34 19 L32 23 Z" fill="#e8a33a"/></svg>',
    // (wave 3b)
    din_abu: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="' + burstD(32, 34, 17, 23, 8) + '" fill="#ff5a6a" stroke="#2b2235" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="39" rx="6" ry="8" fill="#2b2235"/><circle cx="25" cy="28" r="3" fill="#fff"/><circle cx="39" cy="28" r="3" fill="#fff"/><path d="M20 22 L29 25 M44 22 L35 25" stroke="#2b2235" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="39" r="4" fill="#f0c9a2" stroke="#2b2235" stroke-width="2"/><circle cx="45" cy="39" r="4" fill="#f0c9a2" stroke="#2b2235" stroke-width="2"/></svg>',
    din_eco: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="none" stroke="#2b2235" stroke-width="10"/><circle cx="32" cy="32" r="25" fill="none" stroke="#9fd8ff" stroke-width="6"/><circle cx="32" cy="32" r="16" fill="none" stroke="#2b2235" stroke-width="8"/><circle cx="32" cy="32" r="16" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="32" cy="32" r="8" fill="#9fd8ff" stroke="#2b2235" stroke-width="2.5"/><circle cx="29" cy="31" r="1.6" fill="#2b2235"/><circle cx="35" cy="31" r="1.6" fill="#2b2235"/></svg>',
    din_orador: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="18" y="30" width="26" height="28" rx="2" fill="#7a4b2c" stroke="#2b2235" stroke-width="3"/><rect x="23" y="34" width="16" height="24" fill="#f4ecd8" stroke="#2b2235" stroke-width="2"/><path d="M26 39 h10 M26 44 h8 M26 49 h10" stroke="#2b2235" stroke-width="2"/><path d="' + burstD(28, 17, 10, 14, 8) + '" fill="#efeaff" stroke="#2b2235" stroke-width="2.5" stroke-linejoin="round"/><circle cx="25" cy="15" r="2" fill="#2b2235"/><circle cx="31" cy="15" r="2" fill="#2b2235"/><path d="M40 30 Q46 22 46 14" fill="none" stroke="#3a3440" stroke-width="3"/><circle cx="46" cy="12" r="4" fill="#3a3440"/></svg>',
    din_tormenta: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#d6dcec" stroke="#2b2235" stroke-width="3"><circle cx="20" cy="34" r="12"/><circle cx="44" cy="34" r="12"/><circle cx="32" cy="26" r="15"/></g><path d="' + burstD(10, 14, 4, 6, 6) + '" fill="#ff5aa0" stroke="#2b2235" stroke-width="1.5"/><path d="' + burstD(54, 16, 4, 6, 6) + '" fill="#ffd23f" stroke="#2b2235" stroke-width="1.5"/><path d="' + burstD(52, 52, 4, 6, 6) + '" fill="#5aa84a" stroke="#2b2235" stroke-width="1.5"/><ellipse cx="32" cy="36" rx="7" ry="6" fill="#7fb0ea" stroke="#2b2235" stroke-width="2"/><circle cx="32" cy="29" r="5" fill="#7fb0ea" stroke="#2b2235" stroke-width="2"/><circle cx="32" cy="25.5" r="1.8" fill="#f2c94c"/></svg>' };
  const LORE = { din: { en: 'A bullicio: a scrap of the city’s noise that took a shape. It shouts back whatever it hears. Say it another way and it loses its voice.', es: 'Un bullicio: un pedazo del ruido de la ciudad que tomó forma. Repite a gritos lo que oye. Si lo dices de otra manera, se queda sin voz.' },
    din_meg: { en: 'The Megáfono: a lecture hall’s worth of talking over each other. Only words it hasn’t heard get through.', es: 'El Megáfono: todo un auditorio hablando a la vez. Solo le llegan las palabras que no ha oído.' },
    din_preg: { en: 'The Gran Pregón: every price shouted in the market at once, stacked into a tower. Nobody asks; everybody shouts.', es: 'El Gran Pregón: todos los precios del mercado gritados a la vez, en una torre. Nadie pregunta; todos gritan.' },
    din_est: { en: 'A sneeze: a waiting room’s worth of achoos. When it sneezes, the ones next to it trade places: look again before you say «the one on the left».', es: 'Un estornudo: todos los ¡achís! de una sala de espera. Cuando estornuda, los que tiene al lado cambian de lugar: mira otra vez antes de decir «el de la izquierda».' },
    din_chis: { en: 'A bit of gossip, folded into paper. It never tells it the same way twice: its color changes every turn.', es: 'Un chisme doblado en papel. Nunca lo cuenta igual dos veces: cada turno cambia de color.' },
    din_cura: { en: 'The Curalotodo: every home remedy shouted in a waiting room, bottled up. It only knows orders; only advice gets through.', es: 'El Curalotodo: todos los remedios gritados en una sala de espera, en un frasco. Solo conoce órdenes; solo le llegan los consejos.' },
    din_tel: { en: 'The Teléfono Descompuesto: every rumor passed from mouth to mouth until nobody knows who said what. Said straight to it, words get garbled; passed on, they arrive.', es: 'El Teléfono Descompuesto: todos los rumores pasados de boca en boca, hasta que nadie sabe quién dijo qué. Lo que le dices directo, se enreda; lo que le pasas, llega.' },
    // (wave 3a)
    din_chich: { en: 'A cicada: the heat of the rooftops turned into a buzz. While one buzzes, nobody hears the orders you give about the others: quiet it first.', es: 'Una chicharra: el calor de las azoteas hecho zumbido. Mientras una zumba, nadie oye las órdenes que das sobre las demás: cállala primero.' },
    din_ahuy: { en: 'The Ahuyentador: a bird-scarer that shouts every alarm in the city at once. It scared away every bird on the rooftops, and it won’t move without a reason.', es: 'El Ahuyentador: un aparato para espantar pájaros que grita todas las alarmas de la ciudad a la vez. Espantó a todos los pájaros de las azoteas, y sin una razón no se mueve.' },
    // (wave 3b)
    din_abu: { en: 'A boo: every jeer ever shouted in a council chamber. It feeds on mistakes: each slip you make heals it. Say it right, and it goes hungry.', es: 'Un abucheo: todos los «¡buuu!» que se han gritado en un salón de cabildo. Se alimenta de los errores: cada desliz tuyo lo cura. Si lo dices bien, se queda con hambre.' },
    din_eco: { en: 'An echo: rings of sound that bounce back whatever they hear. Say the same thing twice and it throws it right back at you.', es: 'Un eco: anillos de sonido que devuelven todo lo que oyen. Si dices lo mismo dos veces, te lo regresa directo.' },
    din_orador: { en: 'The Orador Eterno: every speech ever given in the council chamber, all at once, never finished. It talks over every order; it only stops to listen when you concede first.', es: 'El Orador Eterno: todos los discursos que se han dado en el salón de cabildo, a la vez y sin terminar nunca. Habla encima de todas las órdenes; solo se calla a escuchar si primero le concedes algo.' },
    din_tormenta: { en: 'The Storm of Echoes: every word the city shouted without listening, whirling around the dome. In its middle, a small blue bird that only knew those words. It was never the noise: it was alone.', es: 'La Tormenta de Ecos: todas las palabras que la ciudad gritó sin escuchar, girando alrededor de la cúpula. En medio, un pajarito azul que solo conocía esas palabras. Nunca fue el ruido: estaba solo.' } };
  function hookBattle() {
    for (const [lg, Lg] of Object.entries(_.LANGS || {})) {
      const W = (MERTXT.DIN_WORDS || {})[lg] || MERTXT.DIN_WORDS.es; if (!Lg || !Lg.species || !W) continue;
      for (const k of KINDS) if (W[k] && !Lg.species[k]) { Lg.species[k] = Object.assign({}, W[k]); delete Lg.I; delete Lg.CJ; }
    }
    const M = _.M;
    if (M && !M.merHooked) {
      M.merHooked = true; const b0 = M.build, p0 = M.pose, br0 = M.brighten, k0 = M.kindOf;
      M.kindOf = k => (KINDS.includes(String(k || '')) ? String(k) : k0(k));
      M.build = o => (o && KINDS.includes(o.kind) ? model(o) : b0(o));
      M.pose = (h, F, t, dt) => (h && KINDS.includes(h.kind) ? pose(h, F, t, dt) : p0(h, F, t, dt));
      if (br0) M.brighten = (h, k) => (h && KINDS.includes(h.kind) ? undefined : br0(h, k));
    }
    // their names are words Mimo learns like any creature's: the meet lesson the first time (battle/flow.js meetKind: copy it, teach it),
    // and an item in the language engine (n.din, n.din_meg, n.din_preg), so «el megáfono» reaches the Megáfono once it's taught
    if (_.NEW_KINDS) for (const k of KINDS) if (!_.NEW_KINDS.includes(k)) _.NEW_KINDS.push(k);
    if (typeof LEX !== 'undefined' && LEX.register) {
      const DW = MERTXT.DIN_WORDS || {}, items = [];
      for (const k of KINDS) {
        const id = 'n.' + k; if (LEX.item(id)) continue;
        const it = { id, en: (DW.es && DW.es[k] && DW.es[k].en) || k, g: {}, pl: {}, alt: {}, icon: k, battle: true };
        for (const [l, W] of Object.entries(DW)) { const s = W && W[k]; if (!s) continue; it[l] = s.w; it.g[l] = s.g || 'm'; if (s.pl) it.pl[l] = s.pl; if (s.alt) it.alt[l] = s.alt; }
        items.push(it);
      }
      if (items.length) { LEX.register(items); if (_.ITEMS) for (const it of items) if (!_.ITEMS.some(x => x.id === it.id)) _.ITEMS.push(it); }
    }
    if (typeof ICONS !== 'undefined' && ICONS.add && ICONS.H) {
      const h = ICONS.H, burst = (c, p, col, r0, r1, n) => h.shape(c, p, cx => { for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? r0 : r1; i ? cx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.86) : cx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.86); } cx.closePath(); }, col);
      if (!ICONS.keys.includes('din')) ICONS.add('din', (c, p) => { burst(c, p, '#ff5a6a', 22, 34, 9); if (p) { h.eyes(c, -8, 8, -6, 0.8); h.shape(c, 1, h.poly([[-2, 6], [14, 2], [14, 14]]), h.INK, 1.2); } });
      if (!ICONS.keys.includes('din_meg')) ICONS.add('din_meg', (c, p) => { h.shape(c, p, h.poly([[-30, -6], [10, -24], [10, 24], [-30, 6]]), '#ff7a3c'); h.shape(c, p, h.ell(12, 0, 10, 26), '#2b2235'); h.shape(c, p, h.rr(-24, 6, 8, 22, 2), '#3a3440'); if (p) h.eyes(c, -18, -8, -10, 0.7); });
      if (!ICONS.keys.includes('din_preg')) ICONS.add('din_preg', (c, p) => { [['#ffd23f', 20, 13], ['#ff5aa0', -2, 11], ['#3ee0d0', -22, 9]].forEach(([col, y, s]) => { c.save(); c.translate(0, y); burst(c, p, col, s * 0.72, s, 8); c.restore(); }); if (p) h.eyes(c, -4, 4, -24, 0.6); });
      // (wave 2)
      if (!ICONS.keys.includes('din_est')) ICONS.add('din_est', (c, p) => { for (const [x, y, r] of [[-14, 6, 14], [14, 6, 14], [0, -6, 19]]) h.shape(c, p, h.ell(x, y, r, r * 0.9), '#9fd8ff'); h.shape(c, p, h.ell(0, 6, 6, 5), '#ff7a8a'); });
      if (!ICONS.keys.includes('din_chis')) ICONS.add('din_chis', (c, p) => { h.shape(c, p, h.poly([[-28, 16], [0, -22], [28, 16]]), '#ff5a6a'); if (p) h.eyes(c, -6, 6, 6, 0.6); });
      if (!ICONS.keys.includes('din_cura')) ICONS.add('din_cura', (c, p) => { h.shape(c, p, h.rr(-16, -12, 32, 36, 8), '#5fb8a8'); h.shape(c, p, h.rr(-16, -2, 32, 12, 0), '#fdf6ea'); h.shape(c, p, h.ell(0, -22, 7, 7), '#e2453a'); if (p) h.eyes(c, -5, 5, 4, 0.6); });
      if (!ICONS.keys.includes('din_tel')) ICONS.add('din_tel', (c, p) => { h.shape(c, p, h.rr(-22, 10, 44, 16, 3), '#d9554a'); h.shape(c, p, h.rr(-18, -4, 36, 14, 3), '#f2c94c'); h.shape(c, p, h.rr(-14, -18, 28, 14, 3), '#2f8f8a'); if (p) h.eyes(c, -5, 5, -12, 0.55); });
      // (wave 3a)
      if (!ICONS.keys.includes('din_chich')) ICONS.add('din_chich', (c, p) => { for (const s of [-1, 1]) h.shape(c, p, h.ell(s * 14, -4, 16, 7), '#d8f0ff'); h.shape(c, p, h.ell(0, 6, 11, 16), '#3ee08a'); h.shape(c, p, h.ell(0, -12, 8, 8), '#6b4a32'); if (p) h.eyes(c, -4, 4, -13, 0.5); });
      if (!ICONS.keys.includes('din_ahuy')) ICONS.add('din_ahuy', (c, p) => { h.shape(c, p, h.rr(-3, -4, 6, 30, 1), '#3a3440'); h.shape(c, p, h.poly([[-22, 0], [-6, -6], [-6, 8]]), '#efeaff'); h.shape(c, p, h.poly([[22, 0], [6, -6], [6, 8]]), '#efeaff'); h.shape(c, p, h.ell(0, -16, 9, 11), '#8a5f3e'); if (p) h.eyes(c, -4, 4, -18, 0.6); });
      // (wave 3b)
      if (!ICONS.keys.includes('din_abu')) ICONS.add('din_abu', (c, p) => { burst(c, p, '#ff5a6a', 20, 28, 8); h.shape(c, p, h.ell(0, 8, 6, 8), h.INK); h.shape(c, p, h.ell(-15, 8, 4, 5), '#f0c9a2'); h.shape(c, p, h.ell(15, 8, 4, 5), '#f0c9a2'); if (p) h.eyes(c, -7, 7, -6, 0.6); });
      if (!ICONS.keys.includes('din_eco')) ICONS.add('din_eco', (c, p) => { h.shape(c, p, h.ell(0, 0, 28, 28), '#9fd8ff'); h.shape(c, p, h.ell(0, 0, 19, 19), '#ffffff'); h.shape(c, p, h.ell(0, 0, 10, 10), '#9fd8ff'); if (p) h.eyes(c, -4, 4, -1, 0.45); });
      if (!ICONS.keys.includes('din_orador')) ICONS.add('din_orador', (c, p) => { h.shape(c, p, h.rr(-14, -2, 28, 30, 2), '#7a4b2c'); h.shape(c, p, h.rr(-8, 2, 16, 26, 0), '#f4ecd8'); c.save(); c.translate(-4, -16); burst(c, p, '#efeaff', 10, 15, 8); c.restore(); if (p) h.eyes(c, -8, 0, -17, 0.5); });
      if (!ICONS.keys.includes('din_tormenta')) ICONS.add('din_tormenta', (c, p) => { for (const [x, y, r] of [[-14, 4, 13], [14, 4, 13], [0, -6, 17]]) h.shape(c, p, h.ell(x, y, r, r * 0.9), '#d6dcec'); h.shape(c, p, h.ell(0, 6, 7, 6), '#7fb0ea'); h.shape(c, p, h.ell(0, -2, 5, 5), '#7fb0ea'); h.shape(c, p, h.ell(0, -6, 2, 2), '#f2c94c'); });
    }
    if (_.RW && _.RW.KIND_EN) Object.assign(_.RW.KIND_EN, { din: 'noise-maker', din_meg: 'Megaphone', din_preg: 'Grand Crier', din_est: 'sneeze', din_chis: 'bit of gossip', din_cura: 'Cure-All', din_tel: 'Broken Telephone', din_chich: 'cicada', din_ahuy: 'Bird-Scarer', din_abu: 'boo', din_eco: 'echo', din_orador: 'Endless Speaker', din_tormenta: 'Storm of Echoes' });
    // (the noise stole no words: «Words the Hush let go» is the Hush's, battle/rewards.js pick)
    if (_.RW && _.RW.pick && !_.RW.pick._mer) { const pk0 = _.RW.pick; _.RW.pick = function (f) { return f && KINDS.includes(f.species) ? null : pk0.apply(this, arguments); }; _.RW.pick._mer = true; }
    // (the bestiary's lore: es here, the others from their packs, MERTXT.LORE; never Spanish in another save, English instead)
    if (_.RW && _.RW.LORE) for (const [k, T0] of Object.entries(LORE)) { const key = MINOR.includes(k) ? k : 'boss:' + k; if (!_.RW.LORE[key]) _.RW.LORE[key] = ['es', 'pt', 'de', 'zh', 'ja'].map(l => (l === 'es' ? T0.es : ((MERTXT.LORE || {})[l] || {})[k]) || T0.en).concat([T0.en]); }
    if (_.UI && _.UI.ICON) {
      for (const k of KINDS) if (!_.UI.ICON[k]) _.UI.ICON[k] = SVGS[k];
      // (the teach box's picture: battle/ui.js iconFor draws an unknown creature as a part, ICON.part)
      const part0 = _.UI.ICON.part; if (part0 && !part0._mer) { _.UI.ICON.part = function (key) { return KINDS.includes(key) ? SVGS[key] : part0.apply(this, arguments); }; _.UI.ICON.part._mer = true; }
    }
    try { if (typeof BFX !== 'undefined' && BFX.VOICES) { BFX.VOICES.din = BFX.VOICES.din || { m: 70, vow: ['a', 'e', 'a'], len: 0.06, gap: 0.02 }; BFX.VOICES.din_meg = BFX.VOICES.din_meg || { m: 46, vow: ['o', 'a'], len: 0.14, gap: 0.04 }; BFX.VOICES.din_preg = BFX.VOICES.din_preg || { m: 58, vow: ['a', 'o', 'e'], len: 0.1, gap: 0.03 };
      BFX.VOICES.din_est = BFX.VOICES.din_est || { m: 76, vow: ['a', 'i', 'u'], len: 0.05, gap: 0.03 }; BFX.VOICES.din_chis = BFX.VOICES.din_chis || { m: 72, vow: ['i', 'e', 'i'], len: 0.05, gap: 0.015 };
      BFX.VOICES.din_cura = BFX.VOICES.din_cura || { m: 52, vow: ['o', 'u', 'a'], len: 0.12, gap: 0.04 }; BFX.VOICES.din_tel = BFX.VOICES.din_tel || { m: 62, vow: ['i', 'a', 'o'], len: 0.08, gap: 0.02 };
      BFX.VOICES.din_chich = BFX.VOICES.din_chich || { m: 84, vow: ['i', 'i', 'e'], len: 0.04, gap: 0.01 }; BFX.VOICES.din_ahuy = BFX.VOICES.din_ahuy || { m: 66, vow: ['i', 'u', 'a'], len: 0.1, gap: 0.02 };
      BFX.VOICES.din_abu = BFX.VOICES.din_abu || { m: 50, vow: ['u', 'u', 'o'], len: 0.14, gap: 0.03 }; BFX.VOICES.din_eco = BFX.VOICES.din_eco || { m: 74, vow: ['e', 'o', 'e'], len: 0.09, gap: 0.05 };
      BFX.VOICES.din_orador = BFX.VOICES.din_orador || { m: 48, vow: ['a', 'e', 'o', 'a'], len: 0.07, gap: 0.01 }; BFX.VOICES.din_tormenta = BFX.VOICES.din_tormenta || { m: 70, vow: ['o', 'e', 'i'], len: 0.12, gap: 0.04 }; } } catch (e) { /* */ }
    try { if (typeof BOSS_MUSIC !== 'undefined' && BOSS_MUSIC.SONG) { BOSS_MUSIC.SONG.din_meg = BOSS_MUSIC.SONG.din_meg || 'mer_boss'; BOSS_MUSIC.SONG.din_preg = BOSS_MUSIC.SONG.din_preg || 'mer_boss';
      BOSS_MUSIC.SONG.din_cura = BOSS_MUSIC.SONG.din_cura || 'mer_boss_cura'; BOSS_MUSIC.SONG.din_tel = BOSS_MUSIC.SONG.din_tel || 'mer_boss_tel'; BOSS_MUSIC.SONG.din_ahuy = BOSS_MUSIC.SONG.din_ahuy || 'mer_boss_ahuy';
      BOSS_MUSIC.SONG.din_orador = BOSS_MUSIC.SONG.din_orador || 'mer_boss_orador'; BOSS_MUSIC.SONG.din_tormenta = BOSS_MUSIC.SONG.din_tormenta || 'mer_boss_eco'; } } catch (e) { /* */ }
    _.arenaBuilders = _.arenaBuilders || {};
    for (const [id, pal] of Object.entries(ARENA)) if (!_.arenaBuilders[id]) _.arenaBuilders[id] = K => arena(K, pal);
    hookRule();
  }
  // ------------------------------------------------------------ the arenas: a sunny plaza in the city, facades around, the noise's scraps in the air
  const ARENA = {
    mer_street: { fog: '#efe2c8', skyTop: [0.37, 0.65, 0.91], skyHor: [0.96, 0.88, 0.74], floor: ['#e3d6bf', '#d6c8ae'], walls: ['#e8b9a0', '#f2d8a0', '#a9cbb6', '#e4c0d4', '#c9d6e0'] },
    mer_campus: { fog: '#e8e6cf', skyTop: [0.42, 0.68, 0.91], skyHor: [0.95, 0.9, 0.78], floor: ['#a6cf86', '#e3d6bf'], walls: ['#f2e2c4', '#d9c6b0', '#c9d6e0', '#e8d6b8'] },
    mer_market: { fog: '#e2e8e4', skyTop: [0.35, 0.65, 0.89], skyHor: [0.94, 0.92, 0.82], floor: ['#bfb3a0', '#d1c2a6'], walls: ['#3f6f6a', '#f1e0c2', '#9fc9cc'] },
    // (wave 2) the hospital's waiting hall (pale tiles, white and teal walls) and the newsroom's square (warm stone, brick and cream)
    mer_hosp: { fog: '#e4eeea', skyTop: [0.4, 0.68, 0.9], skyHor: [0.93, 0.95, 0.9], floor: ['#e9efe9', '#d6e2dc'], walls: ['#f4f4f0', '#cfe6e0', '#3fa8a0', '#e8e4dc'] },
    mer_press: { fog: '#ece4d4', skyTop: [0.38, 0.64, 0.9], skyHor: [0.96, 0.9, 0.8], floor: ['#e8dcc4', '#d6c8ae'], walls: ['#efe2c8', '#c9643f', '#e8d6b8', '#7a3f5a'] },
    // (wave 3a) the old center's plaza (warm cobbles, ochre and stone), the rooftops (terracotta tiles, planters, the dome's green)
    mer_old: { fog: '#efe3cc', skyTop: [0.36, 0.64, 0.9], skyHor: [0.97, 0.88, 0.72], floor: ['#d8c8a8', '#c9b593'], walls: ['#e8b066', '#eadfc8', '#d9c6b0', '#c9d6e0'] },
    mer_roofs: { fog: '#e6ead8', skyTop: [0.34, 0.62, 0.9], skyHor: [0.95, 0.92, 0.78], floor: ['#c98a5a', '#b9a58a'], walls: ['#5aa84a', '#e9d7c2', '#7fa99a', '#e8b066'] },
    // (wave 3b) the council chamber (stone and pale marble, cream walls, the wooden bench: a hall: tall walls all round, a warm ceiling's
    // haze above), the dome's gallery (the stone ring, the balustrade, the old center far below, the open sky)
    mer_hall: { fog: '#e8dcc4', skyTop: [0.78, 0.66, 0.5], skyHor: [0.93, 0.86, 0.74], floor: ['#ece2cc', '#d9c6a6'], walls: ['#efe2c8', '#e4d4b4', '#8a5f3e', '#efe2c8'], hall: true },
    mer_dome: { fog: '#e2ecf0', skyTop: [0.3, 0.58, 0.92], skyHor: [0.93, 0.95, 0.92], floor: ['#d9c6a6', '#c9b593'], walls: ['#e9d7c2', '#d9c6b0', '#c9d2dc', '#e8b066'], open: true },
  };
  function arena(K, pal) {
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(pal.fog, 24, 110); scene.background = new THREE.Color(pal.fog);
    const uni = { uTime: { value: 0 }, uStain: { value: 0 }, uStainC: { value: new THREE.Vector2(3, 0) } };
    scene.add(new THREE.HemisphereLight('#eef6ff', '#a89878', 0.62));
    const sun = new THREE.DirectionalLight('#fff1d6', 0.8); sun.position.set(6, 16, 9); sun.target.position.set(0, 0, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0008;
    scene.add(sun, sun.target);
    if (K && K.makeSky) scene.add(K.makeSky({ skyTop: pal.skyTop, skyHor: pal.skyHor }));
    const R = rng(808), Bt = MERB.Batch();
    for (let x = pal.open ? -26 : -30; x < (pal.open ? 26 : 30); x += 2) for (let z = pal.open ? -16 : -24; z < 16; z += 2) Bt.box(x + 1, -0.06, z + 1, 1.96, 0.12, 1.96, pal.floor[((x + z) / 2 & 1)], { ink: 0 });
    if (pal.open) {
      // (the dome's gallery: a balustrade at the back and sides, the old center's roofs and the city far below, the sky)
      for (let x = -26; x <= 26; x += 1.3) Bt.cyl(x, 0.5, -15, 0.08, 1.0, '#eadfc8', { ink: 0.01 }); Bt.box(0, 1.04, -15, 54, 0.14, 0.3, '#eadfc8', { ink: 0.02 });
      for (const s of [-1, 1]) { for (let z = -15; z <= 12; z += 1.3) Bt.cyl(s * 26, 0.5, z, 0.08, 1.0, '#eadfc8', { ink: 0.01 }); Bt.box(s * 26, 1.04, -1.5, 0.3, 0.14, 27, '#eadfc8', { ink: 0.02 }); }
      Bt.box(0, -0.3, -0.5, 60, 0.4, 32, '#7fa99a', { ink: 0 });
      for (let i = 0; i < 28; i++) { const x = -60 + i * 4.6 + R() * 2, h = 4 + R() * 10; Bt.box(x, -26 + h / 2, -40 - R() * 30, 4 + R() * 3, h, 4 + R() * 3, pal.walls[i % pal.walls.length], { ink: 0.03 }); Bt.box(x, -26 + h + 0.2, -40 - R() * 30, 3, 0.4, 3, '#5aa84a', { ink: 0 }); }
    } else {
      for (let i = 0; i < 11; i++) { const x = -26 + i * 5.2 + R() * 1.4, h = (pal.hall ? 12 : 6) + R() * (pal.hall ? 3 : 9); Bt.box(x, h / 2, -19 - R() * (pal.hall ? 0.4 : 3), 5, h, 4, pal.walls[i % pal.walls.length], { ink: 0.05 }); for (let f = 1; f < h / 3; f++) for (const dx of [-1.3, 0, 1.3]) Bt.box(x + dx, f * 3 - 0.6, -16.9 - 0, 0.8, 1.2, 0.12, pal.hall && f > 1 ? '#c9a46a' : '#4f6d8f', { ink: 0 }); }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = (pal.hall ? 12 : 5) + R() * (pal.hall ? 2 : 7); Bt.box(s * (24 + R() * (pal.hall ? 0.5 : 3)), h / 2, -12 + i * 7, 4, h, 6, pal.walls[(i + 2) % pal.walls.length], { ink: 0.05 }); }
      // (the hall: the emblem's sun over the bench, high on the back wall)
      if (pal.hall) { Bt.cyl(0, 10, -16.7, 2.4, 0.12, '#e8c34a', { ink: 0.03, rx: Math.PI / 2 }); Bt.box(0, 1.0, -16.2, 22, 2.0, 1.2, '#7a4b2c', { ink: 0.03 }).box(0, 2.05, -16.2, 22.4, 0.1, 1.4, '#c9a46a', { ink: 0.02 }); }
    }
    Bt.build(scene, { fade: false });
    const clouds = []; for (let i = 0; i < 10; i++) { const n = MERB.noiseCloud(scene, -18 + i * 4, -10 - (i % 3) * 3, 3); n.on = 0.7; clouds.push(n); }
    return { scene, sun, uni, update(dt, t) { uni.uTime.value = t; clouds.forEach(c => c.anim(t)); }, P: pal };
  }
  // ------------------------------------------------------------ the rule: frames (a P.parse wrapper, only in noise fights), facets, the multiplier
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let MAPS = {};
  // the verbs' forms the frames turn back into the plain command (built per language from the battle's own verb table)
  function verbMaps(L) {
    const key = L.code; if (MAPS[key]) return MAPS[key];
    const inf = {}, subj = {}, pres = {}, l = L.code;
    for (const v of Object.values(L.verbs || {})) {
      const forms = (v.forms || []).map(f => (typeof f === 'string' ? f : '')).filter(f => f && !/\[/.test(f));
      const plain = forms.filter(f => /^[a-zñäöüß]+$/.test(f));
      for (const f of plain) {
        if (l === 'es' || l === 'pt') {
          if (f.endsWith('a')) { const st = f.slice(0, -1); inf[st + 'ar'] = f; pres[f + 's'] = f; const sb = /c$/.test(st) ? st.slice(0, -1) + 'qu' : /g$/.test(st) ? st + 'u' : /z$/.test(st) ? st.slice(0, -1) + 'c' : st; subj[sb + (l === 'es' ? 'es' : 'e')] = f; }
          else if (f.endsWith('e') && !plain.includes(f.slice(0, -1) + 'a')) { const st = f.slice(0, -1); inf[st + 'er'] = f; inf[st + 'ir'] = f; pres[f + 's'] = f; subj[st + (l === 'es' ? 'as' : 'a')] = f; }
        } else if (l === 'de') { if (!/e$/.test(f) || !plain.includes(f.slice(0, -1))) inf[f.endsWith('e') ? f + 'n' : f + 'en'] = f; }
      }
    }
    if (l === 'de') Object.assign(inf, { essen: 'iss', werfen: 'wirf', treten: 'tritt', nehmen: 'nimm', helfen: 'hilf' });
    // (and by the dictionary's lemma: «bater», «bata», «pular» are the verbs of «bate», «pula», whatever the endings say)
    const lem = {};
    try {
      if (typeof DICT !== 'undefined' && DICT.analyze) for (const v of Object.values(L.verbs || {})) {
        const forms = (v.forms || []).map(f => (typeof f === 'string' ? f : '')).filter(f => f && /^[a-zñäöüßçãõáéíóúâêô]+$/i.test(f));
        for (const f of forms) { const x = ((DICT.analyze(f) || {}).words || []).find(t => !t.punct); if (x && x.pos === 'v' && x.lemma && !lem[fold(x.lemma)]) lem[fold(x.lemma)] = forms[0]; }
      }
    } catch (e) { /* (no dictionary: the endings alone) */ }
    return (MAPS[key] = { inf, subj, pres, lem });
  }
  const CLITIC = /(los|las|les|lo|la|le|me|nos)$/;
  const imperOf = (w, map, l, V) => {
    const f = fold(w); if (map[f]) return map[f];
    if (l === 'es') { const m = f.match(CLITIC); if (m && map[f.slice(0, -m[1].length)]) return map[f.slice(0, -m[1].length)]; }
    if (V && V.lem) { try { const x = ((DICT.analyze(w) || {}).words || []).find(t => !t.punct); if (x && x.pos === 'v' && x.lemma && V.lem[fold(x.lemma)]) return V.lem[fold(x.lemma)]; } catch (e) { /* */ } }
    return null;
  };
  // (wave 2) a verb's reading (the save's pack): { id, mood, tense, person, number } or null; the same verb in another mood (the fix)
  const vinfo = w => { try { const x = ((DICT.analyze(String(w || '')) || {}).words || []).find(t => !t.punct); return x && x.pos === 'v' && x.f ? Object.assign({ id: x.id, lemma: x.lemma }, x.f) : null; } catch (e) { return null; } };
  const inflect = (id, f) => { try { return (id && DICT.inflect(id, f)) || ''; } catch (e) { return ''; } };
  const keyOfWho = s => fold(String(s || '').replace(/^(?:la|el|mi|a|o|die|der|meine?)\s+/i, '')).replace(/[^a-z0-9぀-ヿ一-鿿]+/g, '').slice(0, 12) || '-';
  // the Japanese verb in the battle's table whose dictionary or plain-imperative form this word is, as its te-form (in the player's script)
  function jaTe(w, L) {
    if (!L || !L.verbs || typeof CJK === 'undefined') return null;
    const cw = String(CJK.canonLoose(String(w || ''), 'ja') || '');      // (loose: a は either way)
    for (const v of Object.values(L.verbs)) for (const f of v.cj || []) {
      if (!Array.isArray(f) || !['dict', 'imp'].includes(f[1])) continue;
      if (String(CJK.canonLoose(f[0], 'ja') || '') !== cw) continue;
      const te = (v.cj || []).find(x => Array.isArray(x) && x[1] === 'te' && (!x[2]));
      return te ? CJK.plain(te[0], { lang: 'ja' }) : null;
    }
    return null;
  }
  // (ja, typed the usual way, with no spaces: the verb at the end of «緑のを押す» is its shortest ending that's a verb in the table
  // (shortest: CJK.canon folds «を押す» to «osu» too, and the を went with the verb); the frames' «(.+?)\s*(\S+?…)» split it «緑» +
  // «のを押す», no verb, and «緑のを押すほうがいい» came out «unknown ほう»)
  function jaTail(pre, L) {
    const s = String(pre || '').replace(/\s+$/, '');
    for (let n = 1; n <= Math.min(8, s.length); n++) { const te = jaTe(s.slice(-n), L); if (te) return { head: s.slice(0, -n).trim(), te }; }
    return null;
  }
  // what frame a command is in, and the plain command to parse: { frame, text, din? }. din (wave 2): { kind: 'adv' | 'advInd' | 'advN' |
  // 'said' | 'saidInd' | 'saidN', who, fix, word, soft }: advice («Te recomiendo que golpees…», the subjunctive), passed on («Noa dice que
  // golpees…»); …Ind: the indicative there (a real slip: the fix is the subjunctive); …N: natural, without the structure («Deberías
  // golpear…», «Noa dice: "¡Golpea…!"»). The bosses' rules read them (mer_boss.js); in any noise fight they are frames of their own.
  // (wave 3a) a purpose said with the command: the command is read on its own (in its own frame, if it has one), and din.purp says
  // how the purpose was said: 'purp' (the target: «para que» + the subjunctive, pt's personal infinitive, de «damit», zh 好让 / 以便,
  // ja 〜ように), 'purpInd' (the indicative after «para que»: a real slip, the fix in purpFix) or 'purpN' (natural: «para» + an infinitive,
  // «um … zu», 为了, 〜ために). The bird-scarer's rule reads it (mer_boss.js); in any noise fight a purpose is a frame of its own.
  function withPurpose(inner, kind, word, fix) {
    const din = Object.assign({}, inner.din || {}, { purp: kind, purpWord: word || '', purpFix: fix || '' });
    if (!inner.din) din.kind = kind;
    return Object.assign({}, inner, { frame: 'purp+' + (inner.frame || 'imp'), din });
  }
  // a boss called by the name on its label, where that name isn't its creature word: de «Schlag den Dauerredner!» is «den Redner»,
  // «auf die Stille Post» is «auf das Telefon» (the battle's parser knows the creature words only; the name is what the player reads)
  const NAME_FIX = {
    de: [[/\bDauerredner(s)?\b/gi, 'Redner'], [/\bEchosturm(e?s)?\b/gi, 'Sturm'], [/\b(die|der)\s+stillen?\s+post\b/gi, (m, a) => (/^der$/i.test(a) ? 'dem' : 'das') + ' Telefon'], [/\bstillen?\s+post\b/gi, 'Telefon']],
  };
  const nameFix = (t, l) => { let s = String(t == null ? '' : t); for (const [re, to] of NAME_FIX[l] || []) s = s.replace(re, to); return s; };
  // Mimo's name first, «Mimo, ¿puedes…?», «米莫，能不能…？», «ミモ、…てくれる？»: the frame is read after it (the battle's own parse
  // drops the name too). The frames below start at the sentence's start, so «米莫，能不能跳到蓝色的身上？» was read as a plain order
  // with «能不能» in it: «noverb 不»
  const VOC_CJ = ['米莫', 'ミモ', 'mǐ\\s*mò', 'mi\\s*mo'];
  const reEsc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const vocOff = s => {
    let nm = 'Mimo'; try { nm = (_.api && _.api.G && _.api.G.name) || (G && G.state && G.state.mimoName) || 'Mimo'; } catch (e) { /* */ }
    const re = new RegExp(`^\\s*[¡¿]?\\s*(?:${[reEsc(nm), 'mimo', ...VOC_CJ].join('|')})(?:\\s*[,，、:：!！]\\s*|\\s+|(?=[\\u3040-\\u30ff\\u4e00-\\u9fff]))`, 'i');
    // (zh / ja: the name you gave it there, mimoname.js, is read as its name: 小光，能不能…)
    const cv = typeof CJK !== 'undefined' && CJK.mimoCanon ? CJK.mimoCanon(String(s), CJK.lang()) : String(s);
    const out = cv.replace(re, '');
    return out !== cv && out.trim() ? out : String(s);
  };
  // a word swapped for its fix in what you typed: the whole word, the first one after the trigger (or the last one): «Empurra o espantador
  // para que ele para!» → «…para que ele pare!» (a plain replace hit the «para» of «para que»)
  function swapWord(s, w, f, trig) {
    const re = new RegExp(`(^|[^\\p{L}])(${String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}])`, 'giu');
    const from = trig ? (() => { const m = trig.exec(s); return m ? m.index + m[0].length : 0; })() : 0;
    let pick = null, last = null, m;
    while ((m = re.exec(s))) { last = m; if (!pick && m.index + m[1].length >= from) pick = m; }
    const hit = pick || last; if (!hit) return null;
    const at = hit.index + hit[1].length;
    return s.slice(0, at) + f + s.slice(at + hit[2].length);
  }
  // (es / pt) the first finite verb of the purpose clause: its mood decides
  function moodIn(s) {
    let a = null; try { a = DICT.analyze(String(s || '')); } catch (e) { a = null; }
    const v = ((a && a.words) || []).find(w => !w.punct && w.pos === 'v' && w.f && !w.f.form && (w.f.mood || w.f.tense));
    if (!v) return { kind: 'purp' };
    if (v.f.mood === 'ind' || v.f.mood === 'cond') {
      const fix = inflect(v.id, { tense: 'pres', mood: 'subj', person: v.f.person || 3, number: v.f.number || 's' });
      // ((wave 3b) the same word as its own subjunctive: «se calle» read as the accentless «callé». Right, not a slip)
      if (fix && fold(fix) === fold(v.t)) return { kind: 'purp' };
      return { kind: 'purpInd', word: v.t, fix };
    }
    return { kind: 'purp' };
  }
  function purposeOf(t, l, L) {
    let m;
    if (l === 'es') {
      if ((m = t.match(/^(.+?)\s*,?\s+(?:para|a\s+fin\s+de)\s+que\s+(.+)$/i))) { const k = moodIn(m[2]); return withPurpose(frameOf(m[1], l, L), k.kind, k.word, k.fix); }
      if ((m = t.match(/^(?:para|a\s+fin\s+de)\s+que\s+([^,]+),\s*(.+)$/i))) { const k = moodIn(m[1]); return withPurpose(frameOf(m[2], l, L), k.kind, k.word, k.fix); }
      if ((m = t.match(/^(.+?)\s*,?\s+para\s+(?:no\s+)?(\S+?(?:ar|er|ir|ír)(?:lo|la|los|las|le|les|se|me|nos)?)(?![a-zñáéíóú])(.*)$/i))) return withPurpose(frameOf(m[1], l, L), 'purpN');
      if ((m = t.match(/^para\s+(?:no\s+)?\S+?(?:ar|er|ir|ír)(?:lo|la|los|las|le|les|se|me|nos)?(?![a-zñáéíóú])[^,]*,\s*(.+)$/i))) return withPurpose(frameOf(m[1], l, L), 'purpN');
    } else if (l === 'pt') {
      // («A Noa disse pra você bater…», «pediu pra você…»: a relayed request, wave 2's frame, not a purpose)
      const relay = s => /(?:^|\s)(?:disse|disseram|diz|dizem|pediu|pediram|pede|falou|falaram|fala|mandou|mandaram|manda)\s*$/i.test(String(s || ''));
      if ((m = t.match(/^(.+?)\s*,?\s+(?:para|pra)\s+que\s+(.+)$/i))) { const k = moodIn(m[2]); return withPurpose(frameOf(m[1], l, L), k.kind, k.word, k.fix); }
      if ((m = t.match(/^(?:para|pra)\s+que\s+([^,]+),\s*(.+)$/i))) { const k = moodIn(m[1]); return withPurpose(frameOf(m[2], l, L), k.kind, k.word, k.fix); }
      // (the personal infinitive with its subject: «…para ele parar», «…pra os pássaros voltarem»: right)
      if ((m = t.match(/^(.+?)\s*,?\s+(?:para|pra)\s+(?:ele|ela|eles|elas|você|voce|vocês|voces|a\s+gente|(?:o|a|os|as)\s+\S+)\s+(?:não\s+)?(?:se\s+)?\S+?r(?:em|mos)?(?![a-zçãõáéíóúâêô])/i)) && !relay(m[1])) return withPurpose(frameOf(m[1], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s*,?\s+(?:para|pra)\s+(?:não\s+)?\S+?r(?:-?(?:o|a|os|as|lo|la|los|las|se|me))?(?![a-zçãõáéíóúâêô])/i)) && !relay(m[1])) return withPurpose(frameOf(m[1], l, L), 'purpN');
    } else if (l === 'de') {
      if ((m = t.match(/^(.+?)\s*,?\s+damit\s+(.+)$/i))) return withPurpose(frameOf(m[1], l, L), 'purp');
      if ((m = t.match(/^damit\s+([^,]+),\s*(.+)$/i))) return withPurpose(frameOf(m[2], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s*,?\s+um\s+(?:.+?\s+)?\S*zu\S*(?:\s+\S+)?\s*$/i))) return withPurpose(frameOf(m[1], l, L), 'purpN');
    } else if (l === 'zh') {
      const tl = fold(t);
      if ((m = t.match(/^(.+?)[，,\s]*(好让|以便|为了让|为的是让)\s*(.+)$/))) return withPurpose(frameOf(m[1].replace(/[，,\s]+$/, ''), l, L), 'purp');
      if ((m = t.match(/^(为了让|好让)\s*(.+?)[，,]\s*(.+)$/))) return withPurpose(frameOf(m[3], l, L), 'purp');
      if ((m = tl.match(/^(.+?)\s*,?\s*(hao\s*rang|yi\s*bian|wei\s*le\s*rang)\s+(.+)$/i))) return withPurpose(frameOf(m[1], l, L), 'purp');
      if ((m = tl.match(/^(wei\s*le\s*rang|hao\s*rang)\s+(.+?)\s*,\s*(.+)$/i))) return withPurpose(frameOf(m[3], l, L), 'purp');
      if ((m = t.match(/^(.+?)[，,\s]*为了\s*(.+)$/))) return withPurpose(frameOf(m[1].replace(/[，,\s]+$/, ''), l, L), 'purpN');
      if ((m = t.match(/^为了\s*(.+?)[，,]\s*(.+)$/))) return withPurpose(frameOf(m[2], l, L), 'purpN');
      if ((m = tl.match(/^(.+?)\s*,?\s*wei\s*le\s+(.+)$/i))) return withPurpose(frameOf(m[1], l, L), 'purpN');
      if ((m = tl.match(/^wei\s*le\s+(.+?)\s*,\s*(.+)$/i))) return withPurpose(frameOf(m[2], l, L), 'purpN');
    } else if (l === 'ja') {
      if ((m = t.match(/^(.+?)\s*(?:よう\s*に|様\s*に)\s*[、,]\s*(.+)$/))) return withPurpose(frameOf(m[2], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s*[、,]\s*(.+?)\s*(?:よう\s*に|様\s*に)\s*[。！!]?$/))) return withPurpose(frameOf(m[1], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s+(?:yō|you|yoo|yo)\s*ni\s*,\s*(.+)$/i))) return withPurpose(frameOf(m[2], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s*,\s*(.+?)\s+(?:yō|you|yoo|yo)\s*ni\s*[.!]?$/i))) return withPurpose(frameOf(m[1], l, L), 'purp');
      if ((m = t.match(/^(.+?)\s*(?:ため\s*に|為\s*に)\s*[、,]?\s*(.+)$/))) return withPurpose(frameOf(m[2], l, L), 'purpN');
      if ((m = t.match(/^(.+?)\s+tame\s*ni\s*,?\s*(.+)$/i))) return withPurpose(frameOf(m[2], l, L), 'purpN');
    }
    return null;
  }
  // (wave 3b) a concession said with the command: «Aunque hable mucho, salta sobre él», «Salta sobre él, aunque hable mucho»: the command
  // is read on its own (in its own frame, a purpose too, if it has one), and din.conc says how the concession was said: 'conc' (the target:
  // es «aunque» (either mood: a fact you accept, or «even if»), pt «embora» / «mesmo que» + the subjunctive or «apesar de» + the infinitive,
  // de «obwohl» / «auch wenn» / «zwar…, aber…», zh 虽然 / 尽管 / 即使, ja 〜ても / 〜けど / 〜のに), 'concInd' (pt: the indicative after
  // «embora»: a real slip, the fix in concFix) or 'concN' (natural: «…, pero…», «mas», «aber», 但是 / 可是, 「。でも、」). El Orador Eterno's rule
  // reads it (mer_boss.js); in any noise fight a concession is a frame of its own.
  function withConc(inner, kind, word, fix) {
    const din = Object.assign({}, inner.din || {}, { conc: kind, concWord: word || '', concFix: fix || '' });
    if (!inner.din) din.kind = kind;
    return Object.assign({}, inner, { frame: 'conc+' + (inner.frame || 'imp'), din });
  }
  // (the part after «pero» is the command only when it starts like one: a battle verb, or one of the frames)
  const FRAME_START = { es: /^(?:puedes|podr[ií]as|necesito\s+que|te\s+recomiendo|es\s+mejor\s+que|hay\s+que|tienes\s+que|vamos\s+a|deber[ií]as|\S+\s+dice\s+que)/i,
    pt: /^(?:voc[eê]\s+pode|pode|preciso\s+que|recomendo|[eé]\s+melhor|tem\s+que|vamos|voc[eê]\s+deveria|a\s+\S+\s+disse)/i, de: /^(?:kannst\s+du|du\s+musst|lass\s+uns|du\s+solltest|\S+\s+sagt)/i };
  const cmdLike = (s, l, V) => { const s0 = String(s || '').replace(/^[¡¿"«“\s]+/, ''), w0 = s0.split(/\s+/)[0] || ''; return !!(V && imperOf(w0, {}, l, V)) || !!(FRAME_START[l] && FRAME_START[l].test(s0)); };
  const CONC_ES = 'aunque|a\\s+pesar\\s+de\\s+que|si\\s+bien|aun\\s+cuando|por\\s+m[aá]s\\s+que|pese\\s+a\\s+que', CONC_PT = 'embora|mesmo\\s+que|ainda\\s+que|se\\s+bem\\s+que|apesar\\s+de\\s+que|por\\s+mais\\s+que', CONC_DE = 'obwohl|obgleich|obschon|auch\\s+wenn|selbst\\s+wenn|wenn\\s+auch';
  function concOf(t, l, L, V) {
    let m;
    if (l === 'es') {
      if ((m = t.match(new RegExp(`^(?:${CONC_ES})\\s+([^,]+),\\s*(.+)$`, 'i')))) return withConc(frameOf(m[2], l, L), 'conc');
      if ((m = t.match(new RegExp(`^(.+?)\\s*,?\\s+(?:${CONC_ES})\\s+(.+)$`, 'i')))) return withConc(frameOf(m[1], l, L), 'conc');
      if ((m = t.match(/^(.+?)\s*,?\s+pero\s+(.+)$/i)) && cmdLike(m[2], l, V)) return withConc(frameOf(m[2], l, L), 'concN');
    } else if (l === 'pt') {
      const mk = (k, inner) => withConc(inner, k.kind === 'purpInd' ? 'concInd' : 'conc', k.word, k.fix);
      if ((m = t.match(new RegExp(`^(?:${CONC_PT})\\s+([^,]+),\\s*(.+)$`, 'i')))) return mk(moodIn(m[1]), frameOf(m[2], l, L));
      if ((m = t.match(/^apesar\s+d[eoa]s?\s+([^,]+),\s*(.+)$/i))) return withConc(frameOf(m[2], l, L), 'conc');          // («apesar de» + the infinitive)
      if ((m = t.match(new RegExp(`^(.+?)\\s*,?\\s+(?:${CONC_PT})\\s+(.+)$`, 'i')))) return mk(moodIn(m[2]), frameOf(m[1], l, L));
      if ((m = t.match(/^(.+?)\s*,?\s+mas\s+(.+)$/i)) && cmdLike(m[2], l, V)) return withConc(frameOf(m[2], l, L), 'concN');
    } else if (l === 'de') {
      if ((m = t.match(new RegExp(`^(?:${CONC_DE})\\s+([^,]+),\\s*(.+)$`, 'i')))) return withConc(frameOf(m[2], l, L), 'conc');
      if ((m = t.match(new RegExp(`^(.+?)\\s*,\\s*(?:${CONC_DE})\\s+(.+)$`, 'i')))) return withConc(frameOf(m[1], l, L), 'conc');
      if ((m = t.match(/^(.+?)\s*,?\s+aber\s+(.+)$/i)) && (/\bzwar\b/i.test(m[1]) || cmdLike(m[2], l, V))) return withConc(frameOf(m[2], l, L), /\bzwar\b/i.test(m[1]) ? 'conc' : 'concN');
    } else if (l === 'zh') {
      const tl = fold(t), rest = s => s.replace(/^(?:你\s*)?(?:还是|也)\s*/, '').replace(/^(?:ni\s+)?(?:hai\s*shi|ye)\s+/i, '');
      if ((m = t.match(/^(虽然|尽管|即使|就算|哪怕)\s*(.+?)\s*[，,]\s*(?:但是|可是|不过|但)?\s*(.+)$/))) return withConc(frameOf(rest(m[3]), l, L), 'conc');
      if ((m = tl.match(/^(sui\s*ran|jin\s*guan|ji\s*shi|jiu\s*suan|na\s*pa)\s+(.+?)\s*,\s*(?:(?:dan\s*shi|ke\s*shi|bu\s*guo|dan)\s+)?(.+)$/i))) return withConc(frameOf(rest(m[3]), l, L), 'conc');
      if ((m = t.match(/^(.+?)\s*[，,。]\s*(?:但是|可是|不过)\s*[，,]?\s*(.+)$/))) return withConc(frameOf(rest(m[2]), l, L), 'concN');
      if ((m = tl.match(/^(.+?)\s*[,.]\s*(?:dan\s*shi|ke\s*shi|bu\s*guo)\s*,?\s*(.+)$/i))) return withConc(frameOf(rest(m[2]), l, L), 'concN');
    } else if (l === 'ja') {
      // (a «but» that starts the next sentence is natural; 〜ても / 〜けど / 〜のに before a comma is the concession)
      if ((m = t.match(/^(.+?)\s*[。.!！]\s*(?:でも|だけど|しかし)\s*[、,]?\s*(.+)$/)) || (m = t.match(/^(.+?)\s*[.!]\s*(?:demo|dakedo|shikashi)\s*,?\s*(.+)$/i))) return withConc(frameOf(m[2], l, L), 'concN');
      if ((m = t.match(/^(.+?[^\s。、！？!?,.「」](?:て|で)\s*も|.+?(?:けど|けれど|けれども|のに))\s*[、,]\s*(.+)$/))) return withConc(frameOf(m[2], l, L), 'conc');
      if ((m = t.match(/^(.+?[a-z](?:te|de)\s*mo|.+?\s+(?:kedo|keredo|keredomo|noni))\s*,\s*(.+)$/i))) return withConc(frameOf(m[2], l, L), 'conc');
    }
    return null;
  }
  function frameOf(text, l, L) {
    const raw = vocOff(String(text || '').trim()), V = L ? verbMaps(L) : { inf: {}, subj: {}, pres: {} };
    // (wave 3a) a purpose comes off first; (wave 3b) a concession before it; what's left is read as usual
    { const t0 = l === 'es' ? raw.replace(/^[¡¿]+/, '').replace(/[?!.]+$/, '').trim() : l === 'pt' || l === 'de' ? raw.replace(/[?!.]+$/, '').trim() : raw;
      const cc = concOf(t0, l, L, V); if (cc) return cc;
      const pr = purposeOf(t0, l, L); if (pr) return pr; }
    const swap = (frame, w, rest, map) => { const im = imperOf(w, map, l, V); return im ? { frame, text: (l === 'es' ? '¡' : '') + im + (rest || '') } : null; };
    // (es / pt) a verb after «que»: its mood decides; the command is the verb's imperative
    const moodSwap = (kind, key, w, rest, o = {}) => {
      const vi = vinfo(w), im = imperOf(w, V.subj, l, V) || imperOf(w, V.pres, l, V) || imperOf(w, V.inf, l, V); if (!im || !vi) return null;
      const r = { frame: kind + ':' + key, text: (l === 'es' ? '¡' : '') + im + (rest || ''), din: { kind, who: o.who || '', word: w } };
      if (vi.mood === 'subj') { if (o.past !== undefined && (o.past ? vi.tense !== 'impf' : vi.tense !== 'pres')) r.din.soft = 'tense'; return r; }
      if (vi.mood === 'ind' || vi.mood === 'cond' || vi.form === 'inf') {
        if (vi.form === 'inf') return r;                                   // (pt «disse pra você bater»: the infinitive, right)
        const fx = inflect(vi.id, { tense: o.past ? 'impf' : 'pres', mood: 'subj', person: vi.person || (l === 'pt' ? 3 : 2), number: vi.number || 's' });
        if (fx && fold(fx) === fold(w)) return r;                           // ((wave 3b) its own subjunctive, read as an accentless preterite)
        r.din.kind = kind + 'Ind'; r.frame = kind + 'Ind:' + key;
        r.din.fix = fx;
        return r;
      }
      return r;
    };
    let m;
    if (l === 'es') {
      const t = raw.replace(/^[¡¿]+/, '').replace(/[?!.]+$/, '').trim();
      // passed on: «Noa dice: "¡Golpea al rojo!"» (a quote: natural) · «Noa dice que golpees al rojo» · «Noa dijo que golpearas…»
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(?:dice|dijo)\s*:\s*[«"“]?\s*¡?(.+?)[»"”]?$/i))) { const r = swap('saidN:' + keyOfWho(m[1]), m[2].split(/\s+/)[0], ' ' + m[2].split(/\s+/).slice(1).join(' '), V.pres) || { frame: 'saidN:' + keyOfWho(m[1]), text: '¡' + m[2] }; r.din = { kind: 'saidN', who: m[1] || '' }; return r; }
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(dice|dijo|pide|pidi[oó]|quiere|quer[ií]a|manda|mand[oó])\s+que\s+(\S+)(.*)$/i))) { const r = moodSwap('said', keyOfWho(m[1]), m[3], m[4], { who: m[1] || '', past: /^(dijo|pidi|quer[ií]a|mand[oó])/i.test(m[2]) }); if (r) return r; }
      // advice: «Te recomiendo que…», «Es mejor que…», «Más vale que…» + the subjunctive; natural: «Deberías…», «Yo que tú, golpearía…»
      if ((m = t.match(/^(?:(?:te|le|os|les)\s+)?(recomiendo|recomendar[ií]a|aconsejo|aconsejar[ií]a|sugiero|sugerir[ií]a)\s+que\s+(\S+)(.*)$/i))) { const r = moodSwap('adv', 'rec', m[2], m[3]); if (r) return r; }
      if ((m = t.match(/^es\s+(mejor|importante|necesario|preferible|recomendable|fundamental|buena\s+idea)\s+que\s+(\S+)(.*)$/i))) { const r = moodSwap('adv', fold(m[1]).slice(0, 4), m[2], m[3]); if (r) return r; }
      if ((m = t.match(/^(?:m[aá]s\s+vale|conviene)\s+que\s+(\S+)(.*)$/i))) { const r = moodSwap('adv', 'vale', m[1], m[2]); if (r) return r; }
      if ((m = t.match(/^(deber[ií]as|podr[ií]as|tendr[ií]as\s+que|mejor)\s+(\S+)(.*)$/i))) { const r = swap('advN:' + fold(m[1]).slice(0, 4), m[2], m[3], V.inf); if (r) { r.din = { kind: 'advN' }; return r; } }
      if ((m = t.match(/^(?:yo\s+que\s+t[uú]|yo\s+en\s+tu\s+lugar)\s*,?\s*(\S+)(.*)$/i))) { const im = imperOf(m[1], {}, l, V); if (im) return { frame: 'advN:yo', text: '¡' + im + m[2], din: { kind: 'advN' } }; }
      if ((m = t.match(/^(?:me\s+|nos\s+|le\s+)?(?:puedes|podrías|podrias|puede|podría|podria)\s+(\S+)(.*)$/i))) return swap('ask', m[1], m[2], V.inf) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:necesito|quiero)\s+que\s+(\S+)(.*)$/i))) return swap('need', m[1], m[2], V.subj) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:hay\s+que|tienes\s+que|debes|vamos\s+a)\s+(\S+)(.*)$/i))) return swap(/^vamos/i.test(t) ? 'lets' : 'must', m[1], m[2], V.inf) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:y\s+)?si\s+(\S+)(.*)$/i))) return swap('if', m[1], m[2], V.pres) || { frame: 'imp', text: raw };
    } else if (l === 'pt') {
      const t = raw.replace(/[?!]+$/, '').trim();
      // passed on: «A Noa disse: "Bate no vermelho!"» (natural) · «A Noa disse pra você bater…» · «A Noa pediu que você batesse…»
      if ((m = t.match(/^(?:(?:a|o)\s+)?(?:(.{1,30}?)\s+)?(?:disse|diz)\s*:\s*[«"“]?\s*(.+?)[»"”]?$/i))) { const r = swap('saidN:' + keyOfWho(m[1]), m[2].split(/\s+/)[0], ' ' + m[2].split(/\s+/).slice(1).join(' '), V.pres) || { frame: 'saidN:' + keyOfWho(m[1]), text: m[2] }; r.din = { kind: 'saidN', who: m[1] || '' }; return r; }
      if ((m = t.match(/^(?:(?:a|o)\s+)?(?:(.{1,30}?)\s+)?(disse|diz|pediu|pede|mandou|manda|falou|fala)\s+(que|pra|para)\s+(?:voc[eê]\s+|tu\s+)?(\S+)(.*)$/i))) {
        const who = m[1] || '', past = /^(disse|pediu|mandou|falou)/i.test(m[2]);
        if (/^p/i.test(m[3])) { const r = swap('said:' + keyOfWho(who), m[4], m[5], V.inf); if (r) { r.din = { kind: 'said', who }; return r; } }
        else { const r = moodSwap('said', keyOfWho(who), m[4], m[5], { who, past }); if (r) return r; }
      }
      // advice: «Recomendo que você bata…», «É melhor que você pule…» + the subjunctive; natural: «Você deveria bater…», «É melhor você bater…»
      if ((m = t.match(/^(?:eu\s+)?(?:(?:te|lhe|vos)\s+)?(recomendo|aconselho|sugiro)\s+que\s+(?:voc[eê]\s+|o\s+senhor\s+|a\s+senhora\s+|tu\s+)?(\S+)(.*)$/i))) { const r = moodSwap('adv', 'rec', m[2], m[3]); if (r) return r; }
      if ((m = t.match(/^(?:[eé]|seria)\s+(melhor|importante|bom|necess[aá]rio|preciso|fundamental)\s+que\s+(?:voc[eê]\s+|tu\s+)?(\S+)(.*)$/i))) { const r = moodSwap('adv', fold(m[1]).slice(0, 4), m[2], m[3]); if (r) return r; }
      if ((m = t.match(/^(?:voc[eê]\s+|tu\s+)?(deveria|devia|devias)\s+(\S+)(.*)$/i))) { const r = swap('advN:dev', m[2], m[3], V.inf); if (r) { r.din = { kind: 'advN' }; return r; } }
      if ((m = t.match(/^(?:[eé])\s+melhor\s+(?:voc[eê]\s+|tu\s+)?(\S+)(.*)$/i))) { const r = swap('advN:mel', m[1], m[2], V.inf); if (r) { r.din = { kind: 'advN' }; return r; } }
      if ((m = t.match(/^(?:você\s+|voce\s+|cê\s+)?(?:pode|poderia|consegue|dá\s+pra|da\s+pra)\s+(\S+)(.*)$/i))) return swap('ask', m[1], m[2], V.inf) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:eu\s+)?(?:preciso|quero)\s+que\s+(?:você\s+|voce\s+)?(\S+)(.*)$/i))) return swap('need', m[1], m[2], V.subj) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:você\s+tem\s+que|tem\s+que|precisa|vamos|bora)\s+(\S+)(.*)$/i))) return swap(/^(vamos|bora)/i.test(t) ? 'lets' : 'must', m[1], m[2], V.inf) || { frame: 'imp', text: raw };
    } else if (l === 'de') {
      const t = raw.replace(/[?!.]+$/, '').trim();
      const sep = (frame, mid, w) => { const f = fold(w), pre = (f.match(/^(an|auf|um|zu|weg|los|hoch|ab)(?=\w{4,})/) || [])[1]; const base = pre ? f.slice(pre.length) : f; const im = V.inf[base] || imperOf(base, {}, l, V); return im ? { frame, text: im + ' ' + mid + (pre ? ' ' + pre : '') + '!' } : null; };
      const withDin = (r, din) => (r ? Object.assign(r, { din }) : null);
      // passed on: «Noa sagt: „Schlag den Roten!"» (natural) · «Noa sagt, du sollst den Roten schlagen» · «…, dass du den Roten schlagen sollst»
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(?:sagt|sagte|meint|meinte|hat\s+(?:dir\s+|mir\s+|uns\s+)?gesagt|hat\s+gemeint)\s*:\s*[„"“«»]?\s*(.+?)\s*[“"”»«]?$/i))) return { frame: 'saidN:' + keyOfWho(m[1]), text: m[2].replace(/[!.]*$/, '') + '!', din: { kind: 'saidN', who: m[1] || '' } };
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(?:sagt|sagte|meint|meinte|hat\s+(?:dir\s+|mir\s+|uns\s+)?gesagt|hat\s+gemeint|will|möchte|moechte),?\s+(?:dass\s+)?du\s+(?:sollst|sollest|solltest)\s+(.*?)\s*(\S+)$/i))) { const r = withDin(sep('said:' + keyOfWho(m[1]), m[2], m[3]), { kind: 'said', who: m[1] || '' }); if (r) return r; }
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(?:sagt|sagte|meint|meinte|hat\s+(?:dir\s+|mir\s+|uns\s+)?gesagt|hat\s+gemeint),?\s+dass\s+du\s+(.*?)\s*(\S+)\s+(?:sollst|sollest|solltest)$/i))) { const r = withDin(sep('said:' + keyOfWho(m[1]), m[2], m[3]), { kind: 'said', who: m[1] || '' }); if (r) return r; }
      // («Noa sagt, du schlägst den Roten»: news, not a request: the fix is «du sollst … schlagen»)
      if ((m = t.match(/^(?:(.{1,30}?)\s+)?(sagt|sagte|meint|meinte|hat\s+(?:dir\s+|mir\s+|uns\s+)?gesagt|hat\s+gemeint),?\s+(?:dass\s+)?du\s+(\S+st)\s+(.*)$/i))) {
        const im = imperOf(m[3], {}, l, V);
        if (im) {
          // (the recast says it right, the infinitive at the end: «Noa sagt, du sollst das Weiße schlagen»)
          const vi = vinfo(m[3]), lem = vi && vi.lemma ? String(vi.lemma).replace(/^de:/, '') : '', rest = m[4].replace(/[.!]+$/, '').trim();
          return { frame: 'saidInd:' + keyOfWho(m[1]), text: im + ' ' + m[4] + '!', din: { kind: 'saidInd', who: m[1] || '', word: m[3], fix: 'sollst … ' + lem, canon: lem ? `${m[1] ? m[1] + ' ' : ''}${m[2]}, du sollst ${rest ? rest + ' ' : ''}${lem}.` : null } };
        }
      }
      // advice: «Du solltest den Roten schlagen» (Konjunktiv II), «An deiner Stelle würde ich…», «Es wäre besser, … zu …», «Ich empfehle dir, … zu …»
      if ((m = t.match(/^du\s+(?:solltest|solltet)\s+(.*?)\s*(\S+)$/i))) { const r = withDin(sep('adv:soll', m[1], m[2]), { kind: 'adv' }); if (r) return r; }
      if ((m = t.match(/^an\s+deiner\s+stelle\s+(?:würde|wurde|wuerde)\s+ich\s+(.*?)\s*(\S+)$/i))) { const r = withDin(sep('adv:stelle', m[1], m[2]), { kind: 'adv' }); if (r) return r; }
      if ((m = t.match(/^(?:es\s+)?(?:wäre|waere)\s+(?:es\s+)?besser,?\s+(.*?)\s+zu\s+(\S+)$/i))) { const r = withDin(sep('adv:besser', m[1], m[2]), { kind: 'adv' }); if (r) return r; }
      if ((m = t.match(/^ich\s+(?:empfehle|rate)\s+dir,?\s+(.*?)\s+zu\s+(\S+)$/i))) { const r = withDin(sep('adv:empf', m[1], m[2]), { kind: 'adv' }); if (r) return r; }
      // natural advice: «Am besten schlägst du den Roten»
      if ((m = t.match(/^am\s+besten\s+(\S+)\s+du\s+(.*)$/i))) { const im = imperOf(m[1], {}, l, V); if (im) return { frame: 'advN:best', text: im + ' ' + m[2] + '!', din: { kind: 'advN' } }; }
      if ((m = t.match(/^(?:kannst|könntest|konntest|kannste)\s+du\s+(.*?)\s*(\S+)$/i))) return sep('ask', m[1], m[2]) || { frame: 'imp', text: raw };
      if ((m = t.match(/^du\s+(?:musst|sollst)\s+(.*?)\s*(\S+)$/i))) return sep('must', m[1], m[2]) || { frame: 'imp', text: raw };
      if ((m = t.match(/^lass\s+uns\s+(.*?)\s*(\S+)$/i))) return sep('lets', m[1], m[2]) || { frame: 'imp', text: raw };
      if ((m = t.match(/^(?:versuch(?:e)?|probier)\s*(?:mal|doch)?\s*,?\s*(.*?)\s+zu\s+(\S+)$/i))) return sep('try', m[1], m[2]) || { frame: 'imp', text: raw };
    } else if (l === 'zh') {
      let t = raw, frame = 'imp';
      const tl0 = fold(t);
      // passed on: «诺娅说：「打红色的！」» (a quote: natural) · «诺娅让你打红色的» / «诺娅叫你…» / «诺娅说让你…» (not 我: «我要你…» is a request)
      if ((m = t.match(/^(.{1,6}?)(说|讲)\s*[：:]\s*[「“"]?\s*(.+?)[」”"]?\s*$/))) return { frame: 'saidN:' + keyOfWho(m[1]), text: m[3], din: { kind: 'saidN', who: m[1] } };
      // (spaces between the words are fine: the rung's example is spaced like CJK.md's tokens)
      if ((m = t.match(/^(.{1,6}?)\s*(说\s*让\s*你|说\s*叫\s*你|让\s*你|叫\s*你|要\s*你)\s*(.+)$/)) && !/^我/.test(m[1].trim())) return { frame: 'said:' + keyOfWho(m[1].trim()), text: m[3], din: { kind: 'said', who: m[1].trim() } };
      if ((m = tl0.match(/^(\S+(?:\s+\S+)?)\s+(shuo\s*rang\s*ni|shuo\s*jiao\s*ni|rang\s*ni|jiao\s*ni)\s+(.+)$/i)) && !/^wo$/.test(m[1])) return { frame: 'said:' + keyOfWho(m[1]), text: m[3], din: { kind: 'said', who: m[1] } };
      // advice: «我建议你打…», «你最好打…» (the target); «你应该打…» (natural)
      if ((m = t.match(/^(我\s*建议\s*你|建议\s*你|我\s*建议|你\s*最好|最好)\s*(.+)$/))) return { frame: 'adv:' + (/最好/.test(m[1]) ? 'zh' : 'jy'), text: m[2], din: { kind: 'adv' } };
      if ((m = tl0.match(/^(wo\s*jian\s*yi\s*ni|jian\s*yi\s*ni|wo\s*jian\s*yi|ni\s*zui\s*hao|zui\s*hao)\s+(.+)$/i))) return { frame: 'adv:' + (/zui/.test(m[1]) ? 'zh' : 'jy'), text: m[2], din: { kind: 'adv' } };
      if ((m = t.match(/^(你\s*应该|应该|你\s*还是|要不\s*你)\s*(.+)$/))) return { frame: 'advN:yg', text: m[2], din: { kind: 'advN' } };
      if ((m = tl0.match(/^(ni\s*ying\s*gai|ying\s*gai|ni\s*hai\s*shi|yao\s*bu\s*ni)\s+(.+)$/i))) return { frame: 'advN:yg', text: m[2], din: { kind: 'advN' } };
      const P = [['ask', /^(你能不能|能不能|你可以|可以|你能)\s*/, /^(ni\s*neng\s*bu\s*neng|neng\s*bu\s*neng|ni\s*ke\s*yi|ke\s*yi|ni\s*neng)\s+/i], ['pol', /^(请你|请|麻烦你|麻烦)\s*/, /^(qing\s*ni|qing|ma\s*fan\s*ni|ma\s*fan)\s+/i], ['need', /^(我要你|我需要你|我想让你)\s*/, /^(wo\s*yao\s*ni|wo\s*xu\s*yao\s*ni|wo\s*xiang\s*rang\s*ni)\s+/i], ['urge', /^(快点|快|赶紧)\s*/, /^(kuai\s*dian|kuai|gan\s*jin)\s+/i], ['help', /^(帮我)\s*/, /^(bang\s*wo)\s+/i],
        // («我们一起打大喇叭吧！»: let's, like «Vamos a…», «Lass uns…»)
        ['lets', /^(我们\s*一起|咱们\s*一起|我们|咱们|一起)\s*/, /^(wo\s*men\s*yi\s*qi|zan\s*men\s*yi\s*qi|wo\s*men|zan\s*men|yi\s*qi)\s+/i]];
      const tl = fold(t);
      for (const [f, re, rr] of P) { if (re.test(t)) { t = t.replace(re, ''); frame = f; break; } if (rr.test(tl)) { t = tl.replace(rr, ''); frame = f; break; } }
      t = t.replace(/\s*(好吗|行吗|吗|吧)\s*([？?！!。]*)$/, '$2').replace(/\s+(hao\s*ma|xing\s*ma|ma|ba)\s*([?!.]*)$/i, '$2');
      return { frame, text: t };
    } else if (l === 'ja') {
      let frame = 'imp', t = raw;
      const who = (t.match(/^(.{1,10}?)\s*(?:が|は|\bga\b|\bwa\b)\s*/i) || [])[1] || '';
      const body = who ? t.slice(t.indexOf(who) + who.length).replace(/^\s*(?:が|は|ga|wa)\s*/i, '') : t;
      // passed on: «ノアが「赤いのを打って」と言ってる» (a quote: natural) · «ノアが赤いのを打ってって» · «…打つようにって» · «…打てって»
      if ((m = body.match(/^[「『"“]\s*(.+?)\s*[」』"”]\s*(?:と|って|tte|to)/i))) return { frame: 'saidN:' + keyOfWho(who), text: m[1], din: { kind: 'saidN', who } };
      if (who) {
        if ((m = body.match(/^(.+?[てで])\s*って(?:\s*(?:言|い)って\S*)?\s*[。！!]?$/)) || (m = body.match(/^(.+?(?:te|de))\s*tte(?:\s+itte\S*)?\s*[.!]?$/i))) return { frame: 'said:' + keyOfWho(who), text: m[1], din: { kind: 'said', who } };
        if ((m = body.match(/^(.+?)\s*(\S+?)\s*よう\s*に\s*(?:って|と)(?:\s*(?:言|い)って\S*)?\s*[。！!]?$/)) || (m = body.match(/^(.+?)\s*(\S+?)\s+(?:yō|you|yoo|yo)\s*ni\s*(?:tte|to)(?:\s+itte\S*)?\s*[.!]?$/i))) { const te = jaTe(m[2], L); if (te) return { frame: 'said:' + keyOfWho(who), text: m[1] + ' ' + te, din: { kind: 'said', who } }; }
        if ((m = body.match(/^(.+?)\s*(\S+?[えけげせてねべめれ])\s*って(?:\s*(?:言|い)って\S*)?\s*[。！!]?$/))) { const te = jaTe(m[2], L); if (te) return { frame: 'said:' + keyOfWho(who), text: m[1] + ' ' + te, din: { kind: 'said', who } }; }
        // (no spaces: «ノアが赤いのを打つようにって»)
        if ((m = body.match(/^(.+?)\s*よう\s*に\s*(?:って|と)(?:\s*(?:言|い)って\S*)?\s*[。！!]?$/))) { const v = jaTail(m[1], L); if (v) return { frame: 'said:' + keyOfWho(who), text: (v.head + ' ' + v.te).trim(), din: { kind: 'said', who } }; }
      }
      // advice: «赤いのを打ったほうがいいよ» (the た-form + ほうがいい: the target) → «打って»; «打つほうがいい» (the dictionary form: natural)
      if ((m = t.match(/^(.+?)([ただ])\s*(?:ほう|方)\s*が\s*(?:いい|良い|よい)\s*(?:よ|です|ね|ですよ)?\s*[。！!]?$/))) return { frame: 'adv:ho', text: m[1] + (m[2] === 'だ' ? 'で' : 'て'), din: { kind: 'adv' } };
      if ((m = t.match(/^(.+?)(t|d)a\s+(?:hou|hō|ho)\s+ga\s+(?:ii|yoi)(?:\s+(?:yo|desu|ne))?\s*[.!]?$/i))) return { frame: 'adv:ho', text: m[1] + m[2] + 'e', din: { kind: 'adv' } };
      if ((m = t.match(/^(.+?)\s*(\S+?[うくぐすつぬぶむる])\s*(?:ほう|方)\s*が\s*(?:いい|良い|よい)/))) { const te = jaTe(m[2], L); if (te) return { frame: 'advN:ho', text: m[1] + ' ' + te, din: { kind: 'advN' } }; }
      // (no spaces: «緑のを押すほうがいい»)
      if ((m = t.match(/^(.+?[うくぐすつぬぶむる])\s*(?:ほう|方)\s*が\s*(?:いい|良い|よい)/))) { const v = jaTail(m[1], L); if (v) return { frame: 'advN:ho', text: (v.head + ' ' + v.te).trim(), din: { kind: 'advN' } }; }
      // (the same in rōmaji: «shiroi no o utsu hou ga ii yo»)
      if ((m = t.match(/^(.+?)\s+(\S+?u)\s+(?:hou|hō|ho)\s+ga\s+(?:ii|yoi)(?:\s+(?:yo|desu|ne))?\s*[.!]?$/i))) { const te = jaTe(m[2], L); if (te) return { frame: 'advN:ho', text: m[1] + ' ' + String(te).toLowerCase(), din: { kind: 'advN' } }; }
      if ((m = t.match(/^(.+?)([ただ])ら\s*どう/))) return { frame: 'advN:tara', text: m[1] + (m[2] === 'だ' ? 'で' : 'て'), din: { kind: 'advN' } };
      // (in rōmaji the te-form ends the verb's own word, «utte kudasai»: no word boundary before it)
      const J = [['pol', /([てで])\s*(ください|下さい)/, /(te|de)\s*kudasai(?![a-z])/i], ['ask', /([てで])\s*(くれる|くれない|くれ|もらえる|もらえない|ちょうだい)/, /(te|de)\s*(kureru|kurenai|kure|moraeru|moraenai|chōdai|choudai|chodai)(?![a-z])/i], ['need', /([てで])\s*(ほしい|欲しい)/, /(te|de)\s*hoshii(?![a-z])/i]];
      for (const [f, re, rr] of J) { if (re.test(t)) { t = t.replace(re, '$1'); frame = f; break; } if (rr.test(t)) { t = t.replace(rr, '$1'); frame = f; break; } }
      t = t.replace(/\s*(か|ね|よ)?\s*([？?！!。]*)$/, '$2');
      return { frame, text: t };
    }
    return { frame: 'imp', text: raw };
  }
  // a command's facets: the verb's word, how the target was named, the frame, a chain
  function facets(r, l) {
    const cs = (r.clauses || []).filter(c => c && c.verb), c = cs[0]; if (!c) return null;
    let vw = c.verb;
    if (!(l === 'zh' || l === 'ja')) { const tk = c.verbTok && (c.verbTok.n || c.verbTok.raw) || c.verbShow || ''; let f = fold(tk); if (l === 'es') f = f.replace(CLITIC, ''); vw += ':' + f.slice(0, 4); }
    else {
      // (zh / ja: which of the verb's forms you used; the longest one that's in there, so «殴って» isn't read as the «utte» inside «nagutte»)
      const L = _.LANGS[l], forms = ((L && L.verbs && L.verbs[c.verb] && (L.verbs[c.verb].cj || L.verbs[c.verb].forms)) || []).map(x => (Array.isArray(x) ? x[0] : x));
      const hits = forms.map((fm, i) => { try { return CJK.contains(r.raw || r.canon || '', fm, l) ? { i, n: String(CJK.canon(fm, l)).length } : null; } catch (e) { return null; } }).filter(Boolean).sort((a, b) => b.n - a.n);
      vw += ':' + (hits[0] ? hits[0].i : -1);
    }
    const d = c.desc || {}, way = c.partKey ? 'part:' + c.partKey : c.auto || !d.described ? 'auto' : [d.pos ? 'pos:' + (d.pos.key || d.pos) : '', d.rel ? 'rel' : '', d.pron ? 'pron' : '', d.noun ? 'noun' : '', ...(d.adjs || []).map(a => 'a:' + (a.key || a.k || a.show || ''))].filter(Boolean).sort().join('+');
    return { verb: vw, way, frame: r.frame || 'imp', chain: cs.length > 1 ? 1 : 0 };
  }
  const MULT = [0.5, 1.25, 1.6, 2];
  function compare(a, b) {
    if (!a || !b) return null;
    const n = (a.verb !== b.verb) + (a.way !== b.way) + (a.frame !== b.frame) + (a.chain !== b.chain);
    return { n, mult: MULT[Math.min(3, n)], label: n === 0 ? 'ECHO ½' : n >= 3 ? `SAID ANOTHER WAY ×${MULT[3]}` : `ANOTHER WAY ×${MULT[n]}` };
  }
  const keyOf = r => { try { return _.P.tokenize(r.canon || '').map(t => t.n).join(' '); } catch (e) { return ''; } };
  // a creature that echoed you shouts your words back: «¡…, golpea al rojo!» (es), «… hau den Roten!» (de), 「……打红的！」 (zh / ja)
  function echoShout(raw, l) {
    const s = String(raw || '').replace(/[<>&]/g, ''), bare = s.replace(/[¡!¿?。！？、，,.«»「」]/g, ' ').replace(/\s+/g, ' ').trim();
    const cj = (l === 'zh' || l === 'ja') && /[぀-ヿ㐀-鿿]/.test(bare);
    const tail = cj ? bare.replace(/\s+/g, '').slice(-4) : bare.split(' ').slice(-2).join(' ');
    return cj ? `「${s}」……${tail}！` : l === 'es' ? `«${s}»… ¡${tail}!` : `«${s}»… ${tail}!`;
  }
  // the foes' labels never pile up. FB1's rule for its hoods (fb_boss.js goonsIn: front to back, each label clear above the one in front
  // of it), done on the screen, right after battle/ui.js has placed them each frame: in world units the back labels climb into the top
  // bar's clamp and pile up there again. A label that would sit on one in front of it goes up over it, or, with no room under the top
  // bar, beside it (kept on the screen). Whatever the stack's height, the sizes and the camera. And every label, a big boss's too, stays
  // whole on the screen: its sides in, its top well clear of the top bar and the rung (its HP bar under it, inside the label).
  function unpile() {
    const U = _.UI && _.UI.U; if (!U || !U.labels || !U.labels.size) return;
    const W = innerWidth, list = [], GAP = 4;
    const rung = U.e && U.e.rung && !U.e.rung.hidden ? U.e.rung.getBoundingClientRect().bottom : 0, minTop = Math.max(48, rung) + 14;
    for (const [f, el] of U.labels) {
      if (!el || f.hidden || el.style.display === 'none') continue;
      const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(el.style.transform || ''); if (!m) continue;
      const w = el.offsetWidth, h = el.offsetHeight, x = Math.max(8 + w / 2, Math.min(W - 8 - w / 2, +m[1])), y = Math.max(minTop + h, +m[2]);
      if (x !== +m[1] || y !== +m[2]) el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
      list.push({ f, el, x, y, w, h });
    }
    if (list.length < 2) return;
    list.sort((a, b) => (b.f.hz || 0) - (a.f.hz || 0) || b.y - a.y);          // front first
    const done = [], hit = L => done.find(o => L.x - L.w / 2 < o.x + o.w / 2 + GAP && L.x + L.w / 2 > o.x - o.w / 2 - GAP && L.y - L.h < o.y + GAP && L.y > o.y - o.h - GAP);
    for (const L of list) {
      const x0 = L.x, y0 = L.y;
      for (let n = 0; n < 8; n++) {
        const o = hit(L); if (!o) break;
        const up = o.y - o.h - GAP;
        if (up - L.h >= minTop) { L.y = up; continue; }
        const right = o.x + o.w / 2 + GAP + L.w / 2, left = o.x - o.w / 2 - GAP - L.w / 2, fitsR = right + L.w / 2 <= W - 8, fitsL = left - L.w / 2 >= 8;
        L.x = (x0 >= o.x && fitsR) || !fitsL ? Math.min(right, W - 8 - L.w / 2) : left;
      }
      if (L.x !== x0 || L.y !== y0) L.el.style.transform = `translate(${Math.round(L.x)}px, ${Math.round(L.y)}px) translate(-50%, -100%)`;
      done.push(L);
    }
  }
  // (wave 3a) the tip box (top left) never sits under a foe's speech bubble. A boss's line in a close shot is held under the top bar and
  // set beside its label (battle/ui.js), which can put it right over the tip. Then the tip stacks under the bubble (and under any foe's
  // label it would cover), and goes back to its own spot once the bubble's gone. On a phone (narrow) a foe's bubble is never wider than
  // the screen, and it goes under the top bar (taller there: the rung wraps) and under a label it would sit on. Run right after
  // battle/ui.js places everything, every frame. off: a fight that isn't the noise's (the tip's spot is the CSS one again).
  const TR = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/;
  const hits = (a, b, gap = 0) => !!(a && b && a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap);
  function untip(off) {
    const U = _.UI && _.UI.U, tip = U && U.e && U.e.tip; if (!tip) return;
    if (tip.style.top) tip.style.top = '';                       // (measured at its own spot, every frame)
    if (off || !U.bubbles) return;
    const W = innerWidth, narrow = W < 600, rect = el => (el && !el.hidden ? el.getBoundingClientRect() : null);
    const bar = narrow ? rect(U.e.top) : null;
    const labs = [...(U.labels ? U.labels.values() : [])].filter(el => el && el.style.display !== 'none').map(el => el.getBoundingClientRect()).filter(q => q.width);
    const qs = [];
    for (const b of U.bubbles) {
      if (!b.actor || b.actor.kind !== 'foe' || !b.el || !b.el.isConnected) continue;
      if (narrow) {
        const mw = (W - 20) + 'px'; if (b.el.style.maxWidth !== mw) b.el.style.maxWidth = mw;
        const m = TR.exec(b.el.style.transform || ''), w = b.el.offsetWidth, h = b.el.offsetHeight;
        if (m) {
          const x0 = +m[1], y0 = +m[2], x = Math.max(10, Math.min(W - w - 10, x0));
          let y = y0;
          for (let n = 0; n < 4; n++) { const box = { left: x, right: x + w, top: y, bottom: y + h }, o = [bar, ...labs].find(q => q && hits(box, q, 4)); if (!o) break; y = o.bottom + 6; }
          if (x !== x0 || y !== y0) {
            b.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
            const t0 = parseFloat(b.el.style.getPropertyValue('--tail')); if (!isNaN(t0)) b.el.style.setProperty('--tail', Math.max(22, Math.min(w - 22, t0 + x0 - x)) + 'px');
          }
        }
      }
      const q = b.el.getBoundingClientRect(); if (q.width) qs.push(q);
    }
    if (tip.hidden || !qs.length) return;
    const r = tip.getBoundingClientRect(); if (!r.width) return;
    const obst = qs.concat(labs);
    let top = r.top;
    for (let n = 0; n < 6; n++) {
      const q = obst.find(q => q.left < r.right && q.right > r.left && q.top < top + r.height && q.bottom > top); if (!q) break;
      top = q.bottom + 8;
    }
    if (top === r.top) return;
    top = Math.min(top, innerHeight - r.height - 8);
    const op = tip.offsetParent ? tip.offsetParent.getBoundingClientRect().top : 0;
    tip.style.top = Math.round(top - op) + 'px';
  }
  // a boss stands at the back (like a giant: battle/stage.js BOSS_SPOT, a little to the left, so it stands between its noise on the
  // screen and «el del medio» means it), its noise in a row in front of it: its body never fills the front of the shot or climbs over
  // the top bar. (The row's words come from where they stand: battle/parser.js posKeysOf)
  function bossBack() {
    const BG0 = (_.api && _.api.G) || {}, foes = BG0.foes || [], b = foes.find(f => f && BOSSES.includes(f.species)); if (!b) return;
    const rest = foes.filter(f => f !== b), spots = (_.STAGE && _.STAGE.rowSpots) ? _.STAGE.rowSpots(rest.length) : [];
    const put = (f, x, z) => { f.hx = x; f.hz = z; f.x = x + 7; f.z = z; };
    put(b, 3.2, -2.6);
    rest.forEach((f, i) => { const s = spots[Math.min(i, spots.length - 1)]; if (s) put(f, s[0], s[1]); });
  }
  // (wave 2) the rules a boss brings (mer_boss.js): DIN.ext({ begin(opts), judge(r), parse(text, ctx, parse0, self) → a result or null,
  // turn() (the start of your turn), after() (after their turn), preview(html) → html, rung(html) → html, attackers(list) → list })
  const EXT = [];
  const ext = x => { if (x && !EXT.includes(x)) EXT.push(x); return x; };
  const each = (k, ...a) => { for (const x of EXT) if (x[k]) { try { x[k](...a); } catch (e) { console.error('[din] ext ' + k, e); } } };
  // (a real slip in a frame, «te recomiendo que golpeas»: the battle's grade counts it, and Mimo says it back right)
  const SLIPS = {
    slip: { dinMood: 'Mood slip' },
    why: { dinMood: 'After «te recomiendo que…», «dice que…» (asking for something) or «para que…» (a purpose), the verb goes in the subjunctive: «golpees», «se calle», not «golpeas», «se calla».' },
    // (only es / pt have the mood slip; de / zh / ja never raise it)
    whyL: { pt: { dinMood: 'After «recomendo que…», «pediu que…» (asking for something), «para que…» (a purpose) or «embora…» (a concession), the verb goes in the subjunctive: «bata», «se cale», «fale», not «bate», «se cala», «fala».' } },
  };
  function mergeSlips() { for (const [id, L] of Object.entries(_.LANGS || {})) { if (!L) continue; L.slip = Object.assign({}, SLIPS.slip, L.slip || {}); L.why = Object.assign({}, SLIPS.why, L.why || {}, SLIPS.whyL[id] || {}); } }
  function hookRule() {
    const T = _.tac; if (!T || T.merHooked) return; T.merHooked = true;
    const BG = () => (_.api && _.api.G) || {};
    mergeSlips();
    T.beginHooks.push(opts => { FX.on = (opts && opts.foes || []).some(f => KINDS.includes(String(f && f.kind))); FX.last = null; FX.lastKey = null; FX.cache = {}; FX.echoNext = null; FX.swapTold = false; FX.chisTold = false; FX.sneezeN = 0; FX.buzzN = 0; FX.buzzTold = false; FX.lastCmd = null; FX.thrown = false; FX.ecoTold = false; FX.booTold = false; FX.rungRaw = null; if (FX.on) { bossBack(); each('begin', opts); } });
    const sync0 = _.UI.sync;
    _.UI.sync = function () { const r = sync0.apply(this, arguments); if (FX.on) { try { unpile(); untip(); } catch (e) { console.error('[din] labels', e); } } else untip(true); return r; };
    T.judgeHooks.push(r => {
      if (!FX.on || !r || r.kind !== 'command') return;
      const G0 = BG(), l = G0.lang || 'es';
      // (a command was carried out since the last look: it's the one to compare with)
      if (G0.lastKey && G0.lastKey !== FX.lastKey) { FX.lastKey = G0.lastKey; FX.last = FX.cache[G0.lastKey] || FX.last; }
      const f = facets(r, l);
      if (f) {
        const k = keyOf(r); FX.cache[k] = f;
        const cmp = compare(f, FX.last);
        (FX.keyDin = FX.keyDin || {})[k] = { n: cmp ? cmp.n : null, raw: r.raw || r.canon || '' };
        r.din = cmp ? Object.assign({ facets: f }, cmp) : { facets: f, n: null, mult: 1 };
        FX.LASTR = r;
        if (cmp) for (const c of r.clauses || []) { if (!c.target || !KINDS.includes(c.target.species)) continue; c.tacMult = (c.tacMult || 1) * cmp.mult; c.tacSub = c.tacSub || cmp.label; }
      }
      // (wave 3a) a cicada buzzing drowns out every order about the others: ×½, until it's quiet
      if ((G0.foes || []).some(x => x.alive && !x.gone && x.species === 'din_chich' && x.dinBuzz)) for (const c of r.clauses || []) { if (!c.target || c.target.species === 'din_chich') continue; c.tacMult = (c.tacMult || 1) * 0.5; c.tacSub = 'DROWNED OUT ½'; }
      // (wave 3b) while an echo is here, a repeat (no facet changed: ECHO) is thrown straight back: it does nothing at all
      if (r.din && r.din.n === 0 && (G0.foes || []).some(x => x.alive && !x.gone && x.species === 'din_eco')) for (const c of r.clauses || []) { if (!c.target || !KINDS.includes(c.target.species)) continue; c.tacRun = throwBack; c.dinBounce = true; c.tacSub = 'THROWN BACK!'; FX.thrown = true; }
      FX.lastCmd = r;
      each('judge', r);
    });
    // after their turn: a creature that just echoed you shouts your words back; each one wears the words it has heard; (wave 2) a sneeze
    // blows two of them into each other's places, a bit of gossip changes its color, and the bosses' rules have their say
    T.afterHooks.push(async () => {
      if (!FX.on) return;
      const G0 = BG(); for (const f of G0.foes || []) if (f.alive && KINDS.includes(f.species)) f.dinHeard = Math.min(6, (f.dinHeard || 0) + 1);
      try { await sneeze(G0); } catch (e) { console.error('[din] sneeze', e); }
      try { await gossip(G0); } catch (e) { console.error('[din] gossip', e); }
      try { await buzz(G0); } catch (e) { console.error('[din] buzz', e); }
      try { await boo(G0); } catch (e) { console.error('[din] boo', e); }
      for (const x of EXT) if (x.after) { try { await x.after(); } catch (e) { console.error('[din] ext after', e); } }
      const kd = G0.lastKey && FX.keyDin && FX.keyDin[G0.lastKey];
      if (!kd || kd.n !== 0 || FX.shoutKey === G0.lastKey + ':' + G0.turn) return;
      FX.shoutKey = G0.lastKey + ':' + G0.turn;
      const r = kd.raw;
      // ((wave 3b) an echo, if one is here, is the one that shouts it back)
      const f = (G0.foes || []).find(x => x.alive && x.species === 'din_eco') || (G0.foes || []).find(x => x.alive && KINDS.includes(x.species)); if (!f) return;
      if (f.species === 'din_eco' && FX.thrown && !FX.ecoTold) { FX.ecoTold = true; try { _.flow.UI.tip(MERTXT.en('din.ecoTip', G0.lang)); } catch (e) { /* */ } }
      try { _.UI.say(f, echoShout(r, G0.lang || 'es'), { cls: 'foe shout', dur: 2.0 }); } catch (e) { /* */ }
      f.dinLoud = Math.min(3, (f.dinLoud || 0) + 1);
    });
    // the start of your turn (a boss's question: mer_boss.js)
    T.turnHooks.push(async () => { if (!FX.on) return; for (const x of EXT) if (x.turn) { try { await x.turn(); } catch (e) { console.error('[din] ext turn', e); } } });
    // who attacks (a boss gone quiet sits it out)
    if (typeof T.attackers === 'function' && !T.attackers._din) { const a0 = T.attackers; T.attackers = async function (list) { let l2 = await a0.call(this, list); if (FX.on) { l2 = (l2 || []).filter(f => !f.dinQuiet); for (const x of EXT) if (x.attackers) { try { l2 = x.attackers(l2) || l2; } catch (e) { /* */ } } } return l2; }; T.attackers._din = true; }
    // the parse: a boss's own reading first (an answer to its question), then frames turned back into the plain command (the bubble keeps
    // what you typed); a frame's real slip («te recomiendo que golpeas») counts, and Mimo says it back right
    const P = _.P, parse0 = P.parse;
    P.parse = function (text, ctx) {
      if (!FX.on) return parse0.call(this, text, ctx);
      FX.LASTR = null;
      const typed = text; text = nameFix(text, BG().lang || 'es');
      for (const x of EXT) if (x.parse) { let r0 = null; try { r0 = x.parse(text, ctx, parse0, this); } catch (e) { console.error('[din] ext parse', e); } if (r0) return r0; }
      const G0 = BG(), fr = frameOf(text, G0.lang || 'es', G0.L);
      const r = parse0.call(this, fr.text, ctx);
      if (r && r.ok !== false) {
        r.frame = fr.frame; if (fr.text !== typed) r.raw = typed;
        r.dinFr = fr.din || null;
        // (a mood slip in the frame, «te recomiendo que golpeas», or in a purpose, «para que se calla» (wave 3a): the fix said back)
        // ((wave 3b) or in a concession, «embora ele fala…»: pt's)
        const dk = fr.din ? String(fr.din.kind || '') : '';
        const ind = fr.din ? (/Ind$/.test(dk) && dk !== 'purpInd' && dk !== 'concInd' ? 'k' : /Ind$/.test(fr.din.purp || '') ? 'p' : /Ind$/.test(fr.din.conc || '') ? 'c' : '') : '';
        if (ind && r.kind === 'command' && r.clauses && r.clauses[0]) {
          r.clauses[0].errors.push({ kind: 'dinMood' });
          r.errors = r.clauses.flatMap(c => c.errors);
          const word = ind === 'p' ? fr.din.purpWord : ind === 'c' ? fr.din.concWord : fr.din.word, fx = ind === 'p' ? fr.din.purpFix : ind === 'c' ? fr.din.concFix : fr.din.fix;
          // (the verb itself, as a whole word after its trigger: «…para que ele para!» → «…para que ele pare!», never the «para» of «para que»)
          const trig = ind === 'p' ? /(?:para|pra|a\s+fin\s+de)\s+que\s/i : ind === 'c' ? new RegExp(`(?:${CONC_PT}|${CONC_ES})\\s`, 'i') : null;
          const fix = (ind === 'k' && fr.din.canon) || (fx && word ? swapWord(String(text), word, fx, trig) : null);
          if (fix) r.canon = fix;
          r.recast = true;
        }
      }
      return r;
    };
    // the grade pill while you type: the rule's word on it
    const U = _.UI, pv0 = U.preview;
    U.preview = function (html) {
      if (FX.on && html && FX.LASTR && FX.LASTR.din) {
        const d = FX.LASTR.din;
        if (d.n === 0) { let ex = ''; try { ex = MERTXT.q('{askEx}', BG().lang || 'es'); } catch (e) { /* */ } html += ` <span class="warn">· ECHO: they heard that already! Say it another way (another verb, another way to name it${ex ? ', ' + ex.replace(/[<>&]/g, '') : ''})</span>`; }
        else if (d.n) html += ` <span class="bonus">· ↻ ${d.n >= 3 ? 'said another way' : 'another way'} ×${d.mult}</span>`;
      }
      // (wave 3a) a cicada buzzing: an order about another one is drowned out
      if (FX.on && html && FX.LASTR && (BG().foes || []).some(x => x.alive && !x.gone && x.species === 'din_chich' && x.dinBuzz) && (FX.LASTR.clauses || []).some(c => c.target && c.target.species !== 'din_chich')) html += ' <span class="warn">· a cicada is buzzing: quiet it first (×½)</span>';
      if (FX.on && html) for (const x of EXT) if (x.preview) { try { html = x.preview(html, FX.LASTR) || html; } catch (e) { /* */ } }
      return pv0.call(this, html);
    };
    // the rung box's example (a boss that only listens to advice gets an example in advice)
    const rung0 = U.rung;
    // ((wave 3b) the battle's own example is kept, so a rule can show it again in another voice: the storm's, each turn)
    if (rung0 && !rung0._din) { U.rung = function (html) { if (FX.on && html) { FX.rungRaw = html; for (const x of EXT) if (x.rung) { try { html = x.rung(html) || html; } catch (e) { /* */ } } } return rung0.call(this, html); }; U.rung._din = true; }
  }
  // ------------------------------------------------------------ (wave 2) the hospital's sneezes and the newsroom's gossip
  // A sneeze cloud swells and sneezes after their turn: two of the others (not a boss) trade places, so «el de la izquierda» is another one
  // now (the first time, a line says so). A bit of gossip takes another color every turn (never one a living one already has, so a color
  // still says which one): look again before you name it.
  const COLORS = ['red', 'blue', 'green', 'yellow', 'white'];
  async function sneeze(G0) {
    const F = _.flow; if (!F) return;
    const live = (G0.foes || []).filter(f => f.alive && !f.calmed && !f.gone);
    const s = live.find(f => f.species === 'din_est'); if (!s) { if (FX.swapTold === true) { FX.swapTold = 'done'; try { F.UI.tip(G0.baseTip || null); } catch (e) { /* */ } } return; }      // (its tip goes when the last one does)
    const movers = live.filter(f => !BOSSES.includes(f.species)); if (movers.length < 2) return;
    // (every other turn, so you can still use where they stand)
    FX.sneezeN = (FX.sneezeN || 0) + 1; if (FX.sneezeN % 2) return;
    s.dinSwell = 0; await F.tween(s, { dinSwell: 1 }, 0.5, 'in');
    try { const sn = (MERTXT.DIN_SNEEZE || {})[G0.lang] || '¡ACHÍS!'; F.say(s, (G0.lang === 'zh' || G0.lang === 'ja') && typeof CJK !== 'undefined' ? CJK.plain(sn, { lang: G0.lang }) : sn, { cls: 'foe shout', dur: 1.2 }); } catch (e) { /* */ }
    try { if (F.ST && F.ST.S && F.ST.S.fx) F.ST.S.fx.puff(s.x, 1, s.z, 12, 0.35, '#e8f4ff'); F.ST.shake(0.2, 0.3); } catch (e) { /* */ }
    s.dinSwell = 0;
    const order = movers.slice().sort((a, b) => (a.hx || 0) - (b.hx || 0));
    const i = Math.floor(Math.random() * (order.length - 1)), a = order[i], b = order[i + 1];
    const A = { hx: a.hx, hz: a.hz }, B = { hx: b.hx, hz: b.hz };
    try { F.UI.tagRemove('pos:'); } catch (e) { /* */ }
    await Promise.all([F.arcTo(a, B.hx, a.baseY || 0, B.hz, 0.55, 1.2), F.arcTo(b, A.hx, b.baseY || 0, A.hz, 0.55, 1.6)]);
    a.hx = B.hx; a.hz = B.hz; b.hx = A.hx; b.hz = A.hz;
    F.refreshLabels();
    if (!FX.swapTold) { FX.swapTold = true; try { F.UI.tip(MERTXT.en('din.swapTip', G0.lang)); } catch (e) { /* */ } }
    await F.wait(0.3);
  }
  async function gossip(G0) {
    const F = _.flow; if (!F) return;
    const live = (G0.foes || []).filter(f => f.alive && !f.calmed && !f.gone), list = live.filter(f => f.species === 'din_chis'); if (!list.length) { if (FX.chisTold === true) { FX.chisTold = 'done'; try { F.UI.tip(G0.baseTip || null); } catch (e) { /* */ } } return; }
    for (const f of list) {
      const used = new Set(live.filter(x => x !== f).map(x => x.color)), pool = COLORS.filter(c => c !== f.color && !used.has(c)); if (!pool.length) continue;
      const c = pool[Math.floor(Math.random() * pool.length)];
      recolor(f, c);
    }
    F.refreshLabels();
    if (!FX.chisTold) { FX.chisTold = true; try { F.UI.tip(MERTXT.en('din.chisTip', G0.lang)); } catch (e) { /* */ } }
    await F.wait(0.25);
  }
  // (wave 3a) the cicadas: every other turn they buzz (one of them at a time, the first turn quiet); while one buzzes, orders about the
  // others are drowned out (×½, the judge above). The first time, a tip says so; it goes when the last cicada does.
  async function buzz(G0) {
    const F = _.flow; if (!F) return;
    const live = (G0.foes || []).filter(f => f.alive && !f.calmed && !f.gone), cs = live.filter(f => f.species === 'din_chich');
    for (const f of (G0.foes || []).filter(x => x.species === 'din_chich' && (!x.alive || x.gone))) f.dinBuzz = false;
    if (!cs.length) { if (FX.buzzTold === true) { FX.buzzTold = 'done'; try { F.UI.tip(G0.baseTip || null); } catch (e) { /* */ } } return; }
    FX.buzzN = (FX.buzzN || 0) + 1;
    const on = FX.buzzN % 2 === 0, who = on ? cs[(FX.buzzN / 2) % cs.length | 0] : null;
    for (const f of cs) f.dinBuzz = f === who;
    if (!who) { F.refreshLabels(); return; }
    try { F.say(who, 'BZZZZZZ…', { cls: 'foe shout', dur: 1.3 }); if (F.ST && F.ST.S && F.ST.S.fx) F.ST.S.fx.sparkle(who.x, 1.2, who.z, 8, ['#d8f0ff', '#3ee08a']); } catch (e) { /* */ }
    F.refreshLabels();
    if (!FX.buzzTold) { FX.buzzTold = true; try { F.UI.tip(MERTXT.en('din.buzzTip', G0.lang)); } catch (e) { /* */ } }
    await F.wait(0.3);
  }
  // (wave 3b) the boos: after their turn, if your last order had a slip (a B or worse), every boo heals 2 hearts and jeers; the first time,
  // a tip says why. Said right, they can't heal.
  const BOO = { es: '¡BUUU!', pt: 'UUUH!', de: 'BUUUH!', zh: '嘘——！', ja: 'ブーー！' };
  async function boo(G0) {
    const F = _.flow, r = FX.lastCmd; FX.lastCmd = null; if (!F) return;
    const bs = (G0.foes || []).filter(f => f.alive && !f.calmed && !f.gone && f.species === 'din_abu'); if (!bs.length) return;
    const g = r && r.grade && r.grade.letter; if (!g || !'BCD'.includes(g)) return;
    for (const f of bs) {
      const was = f.hp; f.hp = Math.min(f.maxHp || f.hp + 2, f.hp + 2);
      try { F.say(f, BOO[G0.lang] || BOO.es, { cls: 'foe shout', dur: 1.1 }); } catch (e) { /* */ }
      try { if (f.hp > was) F.UI.pop(F.ST.worldOf(f, 'top'), '+' + (f.hp - was), F.G.t, { color: '#7be05a', size: 28 }); } catch (e) { /* */ }
    }
    F.refreshLabels();
    if (!FX.booTold) { FX.booTold = true; try { F.UI.tip(MERTXT.en('din.booTip', G0.lang)); } catch (e) { /* */ } }
    await F.wait(0.35);
  }
  // (wave 3b) an echo throws a repeat back: Mimo goes, the words bounce off its rings (no harm to anyone), it shouts them back after
  // their turn (the after hook above)
  async function throwBack(c) {
    const F = _.flow, f = c.target; if (!F || !f) return;
    try {
      F.setMood(F.A.mimo, 'go'); F.turnTo(F.A.mimo, F.yawTo(F.A.mimo, f.x, f.z), 0.1);
      await F.tween(F.A.mimo, { lean: 0.35 }, 0.14, 'in');
      const p = F.ST.worldOf(f, 'mid');
      try { F.ST.S.fx.puff(p.x, p.y, p.z, 8, 0.2, '#c8f4ff'); F.ST.shake(0.15, 0.2); } catch (e) { /* */ }
      F.UI.pop(p.clone().add(new THREE.Vector3(0.45, 0.35, 0)), c.tacSub || 'THROWN BACK!', F.G.t, { color: '#c8f4ff', size: 30, dx: 0.25 });
      F.showGrade(f); F.setMood(F.A.mimo, 'confused', 1.2);
      F.tween(F.A.mimo, { lean: 0 }, 0.3, 'back');
    } catch (e) { console.error('[din] throw back', e); }
    await F.wait(0.3);
  }
  // a foe's color, changed: its traits (what «el rojo» finds), its label, and its body (the model rebuilt in the new color)
  function recolor(f, c) {
    f.color = c;                                   // (the parser reads a foe's color off f.color: battle/parser.js hasTrait)
    if (_.STAGE && _.STAGE.reskin) { try { _.STAGE.reskin(f, f.species); } catch (e) { console.error('[din] reskin', e); } }
    else if (f.h && f.h.body) { const m = mesh(f.species, c, f.size === 'big' ? 'big' : 'small'); for (const ch of f.h.body.children.slice()) f.h.body.remove(ch); f.h.body.add(m); }
    try { if (_.flow.ST && _.flow.ST.S && _.flow.ST.S.fx) _.flow.ST.S.fx.sparkle(f.x, 1, f.z, 10, ['#ffffff', COL[c] || '#fff3a0']); } catch (e) { /* */ }
  }
  // ------------------------------------------------------------ fights: the noise's own song for ordinary ones
  let fighting = false;
  function hookMusic() {
    if (typeof Sound === 'undefined' || !Sound.setSong || Sound.setSong._mer) return;
    const s0 = Sound.setSong;
    Sound.setSong = function (n) { if (fighting && (n === 'battle' || /^boss_(es|pt|de|zh|ja)$/.test(String(n))) && Sound.songs && Sound.songs.includes('mer_battle')) n = 'mer_battle'; return s0.call(this, n); };
    Sound.setSong._mer = true;
  }
  const BIOME = { centro: 'mer_street', casa: 'mer_street', uni: 'mer_campus', puerto: 'mer_market', hosp: 'mer_hosp', prensa: 'mer_press', viejo: 'mer_old', piso: 'mer_old', azoteas: 'mer_roofs', salon: 'mer_hall', cupula: 'mer_dome' };
  async function fight(specs, o = {}) {
    const Y = G.sim.you;
    fighting = true;
    // (their hearts follow Mimo's strength: a post-game Mimo hits hard, and a noise fight should still take a few sentences)
    let pw = 1; try { pw = Math.max(1, (_.RW && _.RW.mimo && _.RW.mimo().power) || 1); } catch (e) { pw = 1; }
    try { return await G.fight({ foes: specs.map(s => Object.assign({ size: 'small' }, s, s.hp ? { hp: Math.round(s.hp * pw) } : {})), place: { x: Y.x, z: Y.z, biome: o.biome || BIOME[MER.cur] || 'mer_street' }, boss: o.boss }); }
    finally { fighting = false; }
  }
  // ------------------------------------------------------------ the overworld: groups of bullicios on the pads (shown once the story has them)
  const GROUPS = {};
  function group(id, def) { GROUPS[id] = Object.assign({ id, hp: 6, respawn: 720 }, def); return GROUPS[id]; }
  const S = () => MER.S();
  const cleared = id => { const c = (S().din || {})[id]; if (!c) return false; const g = GROUPS[id]; if (g.story || g.respawn <= 0) return true; return (G.state.time || 0) - c < g.respawn; };
  function visible(g) { try { return MER.inside && MER.cur === g.pad && (!g.show || g.show(S())) && !cleared(g.id); } catch (e) { return false; } }
  function buildGroup(g) {
    if (g.root) return g.root;
    const b = MER.built(g.pad); if (!b) return null;
    g.root = new THREE.Group(); g.root.position.set(g.x, 0, g.z); b.root.add(g.root);
    g.cr = g.foes.map((f, i) => { const m = mesh(f.kind || 'din', f.color, f.size); const a = i / g.foes.length * Math.PI * 2; m.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4); g.root.add(m); return { m, ph: i * 1.3 }; });
    g.home = { x: g.x, z: g.z }; g.alert = 0;
    return g.root;
  }
  let fightCool = 0;
  function tick(dt, t, pad) {
    fightCool = Math.max(0, fightCool - dt);
    const Y = G.sim.you, P0 = MER.PADS[pad];
    for (const g of Object.values(GROUPS)) {
      const on = g.pad === pad && visible(g);
      if (!on) { if (g.root) g.root.visible = false; continue; }
      buildGroup(g); g.root.visible = true;
      const lx = Y.x - P0.x, lz = Y.z - P0.z, dx = lx - g.root.position.x, dz = lz - g.root.position.z, d = Math.hypot(dx, dz);
      // they hover and bob; the ordinary ones notice you (7 units) and drift after you; touching them starts the fight
      g.cr.forEach((c, i) => { c.m.position.y = 0.15 + Math.abs(Math.sin(t * 2.6 + c.ph)) * 0.15; c.m.rotation.y = Math.atan2(dx, dz); c.m.rotation.z = Math.sin(t * 5 + c.ph) * 0.08; });
      if (g.story) continue;
      g.alert = d < 7 ? Math.min(1, g.alert + dt * 2) : Math.max(0, g.alert - dt);
      const hx = g.home.x - g.root.position.x, hz = g.home.z - g.root.position.z;
      if (g.alert > 0.5 && d > 1.2 && !STORY.busy && !MER.busy) { g.root.position.x += dx / d * dt * 2.6; g.root.position.z += dz / d * dt * 2.6; }
      else if (Math.hypot(hx, hz) > 0.3) { g.root.position.x += hx * dt * 0.6; g.root.position.z += hz * dt * 0.6; }
      if (d < 1.6 && !fightCool && !STORY.busy && !MER.busy && !G.state.teaching) { fightCool = 3; STORY.run(() => battle(g.id)); }
    }
  }
  // a group's fight (story groups are started by their scenes): win, they're gone (the ordinary ones gather again after a while)
  async function battle(id, o = {}) {
    const g = GROUPS[id]; if (!g) return null;
    MER.lock(true);
    try {
      const r = await fight(g.foes.map(f => Object.assign({ kind: 'din', hp: g.hp }, f)), o);
      if (r && r.outcome === 'win') { (S().din = S().din || {})[id] = G.state.time || 1; MER.save(); if (g.root) g.root.visible = false; if (g.onWin) await g.onWin(r); }
      else if (g.root) { g.root.position.set(g.home.x, 0, g.home.z); }
      return r;
    } finally { MER.lock(false); }
  }
  // ------------------------------------------------------------ tests: the rule on pairs of commands, in a noise fight that's running (red on the
  // left, blue in the middle, green on the right, all small): [the last command, the next one, how many facets changed (or '>=n')]
  const CASES = {
    es: [['Golpea al rojo', 'Golpea al rojo', 0], ['Golpea al rojo', 'Empuja al rojo', 1], ['Golpea al rojo', 'Golpea al de la izquierda', 1], ['Golpea al rojo', '¿Puedes golpear al rojo?', 1],
      ['Golpea al rojo', 'Necesito que empujes al azul', 3], ['Salta sobre el azul', 'Salta sobre el azul', 0], ['Salta sobre el azul', 'Vamos a saltar sobre el azul', 1], ['Salta sobre el azul', 'Salta sobre el del medio', 1],
      ['Salta sobre el azul', '¿Puedes saltar sobre el bullicio azul?', 2], ['Golpea al verde', 'Golpea al verde y salta sobre el azul', '>=1'], ['¿Puedes golpear al verde?', '¿Puedes golpear al verde?', 0],
      ['¿Puedes golpear al verde?', 'Golpea al verde', 1], ['Empuja al azul', 'Necesito que empujes al azul', 1], ['Golpea al de la derecha', 'Salta sobre el verde', 2], ['Golpea al rojo', 'Hay que golpear al rojo', 1],
      ['Golpea al rojo', 'Pega al rojo', 1]],
    pt: [['Bate no vermelho', 'Bate no vermelho', 0], ['Bate no vermelho', 'Empurra o vermelho', 1], ['Bate no vermelho', 'Bate no da esquerda', 1], ['Bate no vermelho', 'Você pode bater no vermelho?', 1],
      ['Bate no vermelho', 'Preciso que você empurre o azul', 3], ['Pula no azul', 'Pula no azul', 0], ['Pula no azul', 'Vamos pular no azul', 1], ['Pula no azul', 'Pula no do meio', 1],
      ['Pula no azul', 'Você pode pular no barulho azul?', 2], ['Bate no verde', 'Bate no verde e pula no azul', '>=1'], ['Você pode bater no verde?', 'Você pode bater no verde?', 0],
      ['Você pode bater no verde?', 'Bate no verde', 1], ['Empurra o azul', 'Preciso que você empurre o azul', 1], ['Bate no da direita', 'Pula no verde', 2], ['Bate no vermelho', 'Tem que bater no vermelho', 1],
      ['Bate no vermelho', 'Bate no barulho vermelho', 1]],
    de: [['Schlag den Roten!', 'Schlag den Roten!', 0], ['Schlag den Roten!', 'Schieb den Roten!', 1], ['Schlag den Roten!', 'Schlag den Linken!', 1], ['Schlag den Roten!', 'Kannst du den Roten schlagen?', 1],
      ['Schlag den Roten!', 'Du musst den Blauen schieben!', 3], ['Spring auf den Blauen!', 'Spring auf den Blauen!', 0], ['Spring auf den Blauen!', 'Lass uns auf den Blauen springen!', 1],
      ['Spring auf den Blauen!', 'Spring auf den Mittleren!', 1], ['Spring auf den Blauen!', 'Kannst du auf den blauen Krachmacher springen?', 2], ['Schlag den Grünen!', 'Schlag den Grünen und spring auf den Blauen!', '>=1'],
      ['Kannst du den Grünen schlagen?', 'Kannst du den Grünen schlagen?', 0], ['Kannst du den Grünen schlagen?', 'Schlag den Grünen!', 1], ['Schieb den Blauen!', 'Du musst den Blauen schieben!', 1],
      ['Schlag den Rechten!', 'Spring auf den Grünen!', 2], ['Schlag den Roten!', 'Lass uns den Roten schlagen!', 1], ['Schlag den Roten!', 'Schlag den roten Krachmacher!', 1]],
    zh: [['[打|dǎ] [红色|hóng sè] [的|de] ！', '[打|dǎ] [红色|hóng sè] [的|de] ！', 0], ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[推|tuī] [红色|hóng sè] [的|de] ！', 1],
      ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[打|dǎ] [左边|zuǒ biān] [的|de] ！', 1], ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[请|qǐng] [打|dǎ] [红色|hóng sè] [的|de] ！', 1],
      ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[能不能|néng bù néng] [推|tuī] [蓝色|lán sè] [的|de] ？', 3], ['[跳|tiào] [到|dào] [蓝色|lán sè] [的|de] [身上|shēn shang] ！', '[跳|tiào] [到|dào] [蓝色|lán sè] [的|de] [身上|shēn shang] ！', 0],
      ['[跳|tiào] [到|dào] [蓝色|lán sè] [的|de] [身上|shēn shang] ！', '[快|kuài] [跳|tiào] [到|dào] [蓝色|lán sè] [的|de] [身上|shēn shang] ！', 1],
      ['[跳|tiào] [到|dào] [蓝色|lán sè] [的|de] [身上|shēn shang] ！', '[跳|tiào] [到|dào] [中间|zhōng jiān] [的|de] [身上|shēn shang] ！', 1],
      ['[打|dǎ] [绿色|lǜ sè] [的|de] ！', '[打|dǎ] [绿色|lǜ sè] [的|de] [闹闹|nào nao] ！', 1], ['[打|dǎ] [绿色|lǜ sè] [的|de] ！', '[帮|bāng] [我|wǒ] [打|dǎ] [绿色|lǜ sè] [的|de] ！', 1],
      ['[请|qǐng] [打|dǎ] [绿色|lǜ sè] [的|de] ！', '[请|qǐng] [打|dǎ] [绿色|lǜ sè] [的|de] ！', 0], ['[请|qǐng] [打|dǎ] [绿色|lǜ sè] [的|de] ！', '[打|dǎ] [绿色|lǜ sè] [的|de] ！', 1],
      ['[推|tuī] [蓝色|lán sè] [的|de] ！', '[我|wǒ] [要|yào] [你|nǐ] [推|tuī] [蓝色|lán sè] [的|de] ！', 1], ['[打|dǎ] [右边|yòu biān] [的|de] ！', '[跳|tiào] [到|dào] [绿色|lǜ sè] [的|de] [身上|shēn shang] ！', 2],
      ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[揍|zòu] [红色|hóng sè] [的|de] ！', 1], ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[打|dǎ] [红色|hóng sè] [的|de] [闹闹|nào nao] ！', 1]],
    ja: [['[赤|あか]い の を [打|う]って ！', '[赤|あか]い の を [打|う]って ！', 0], ['[赤|あか]い の を [打|う]って ！', '[赤|あか]い の を [押|お]して ！', 1],
      ['[赤|あか]い の を [打|う]って ！', '[左|ひだり] の を [打|う]って ！', 1], ['[赤|あか]い の を [打|う]って ！', '[赤|あか]い の を [打|う]って ください ！', 1],
      ['[赤|あか]い の を [打|う]って ！', '[青|あお]い の を [押|お]して くれる ？', 3], ['[青|あお]い やつ に [跳|と]んで ！', '[青|あお]い やつ に [跳|と]んで ！', 0],
      ['[青|あお]い やつ に [跳|と]んで ！', '[青|あお]い やつ に [跳|と]んで ほしい ！', 1], ['[青|あお]い やつ に [跳|と]んで ！', '[真|ま]ん[中|なか] の やつ に [跳|と]んで ！', 1],
      ['[緑|みどり] の を [打|う]って ！', '[緑|みどり] の ガヤガヤ を [打|う]って ！', 1], ['[緑|みどり] の を [打|う]って ！', '[緑|みどり] の を [叩|たた]いて ！', 1],
      ['[緑|みどり] の を [打|う]って ください ！', '[緑|みどり] の を [打|う]って ください ！', 0], ['[緑|みどり] の を [打|う]って ください ！', '[緑|みどり] の を [打|う]って ！', 1],
      ['[青|あお]い の を [押|お]して ！', '[青|あお]い の を [押|お]して ちょうだい ！', 1], ['[右|みぎ] の を [打|う]って ！', '[緑|みどり] の やつ に [跳|と]んで ！', 2],
      ['[赤|あか]い の を [打|う]って ！', '[赤|あか]い の を [殴|なぐ]って ！', 1], ['[赤|あか]い の を [打|う]って ！', '[赤|あか]い ガヤガヤ を [打|う]って ！', 1]],
  };
  // (wave 2) advice and passing it on are frames of their own: «said another way» in any noise fight
  const CASES_W2 = {
    es: [['Golpea al rojo', 'Te recomiendo que golpees al rojo', 1], ['Golpea al rojo', 'Noa dice que golpees al rojo', 1], ['Te recomiendo que golpees al rojo', 'Es mejor que golpees al rojo', 1]],
    pt: [['Bate no vermelho', 'Recomendo que você bata no vermelho', 1], ['Bate no vermelho', 'A Noa disse pra você bater no vermelho', 1]],
    de: [['Schlag den Roten!', 'Du solltest den Roten schlagen.', 1], ['Schlag den Roten!', 'Noa sagt, du sollst den Roten schlagen.', 1], ['Schlag den Roten!', 'Noa hat gesagt, du sollst den Roten schlagen.', 1], ['Du solltest den Roten schlagen.', 'An deiner Stelle würde ich den Roten schlagen.', 1]],
    zh: [['[打|dǎ] [红色|hóng sè] [的|de] ！', '[我|wǒ] [建议|jiàn yì] [你|nǐ] [打|dǎ] [红色|hóng sè] [的|de] 。', 1], ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[诺娅|Nuò yà] [让|ràng] [你|nǐ] [打|dǎ] [红色|hóng sè] [的|de] 。', 1]],
    // (ja: advice also changes the verb's form, 打って → 打った, so the verb counts too)
    ja: [['[赤|あか]い の を [打|う]って ！', '[赤|あか]い の を [打|う]った ほう が いい よ 。', '>=1'], ['[赤|あか]い の を [打|う]って ！', 'ノア が [赤|あか]い の を [打|う]って って 。', 1],
      // (the dictionary form, natural advice, and «〜ように» passed on: typed with no spaces, as the chars form here is)
      ['[緑|みどり] の を [打|う]って ！', '[緑|みどり] の を [押|お]す ほう が いい よ 。', '>=1'], ['[赤|あか]い の を [打|う]って ！', 'ノア が [赤|あか]い の を [打|う]つ よう に って 。', '>=1']],
  };
  for (const [l, list] of Object.entries(CASES_W2)) CASES[l] = (CASES[l] || []).concat(list);
  // (wave 3a) a purpose is a frame of its own: the same order with a reason is «said another way»
  const CASES_W3 = {
    es: [['Golpea al rojo', 'Golpea al rojo para que se calle', 1], ['Golpea al rojo', 'Para que se calle, golpea al rojo', 1], ['Golpea al rojo', 'Golpea al rojo para callarlo', 1], ['Golpea al rojo para que se calle', 'Golpea al rojo para que se calle', 0]],
    pt: [['Bate no vermelho', 'Bate no vermelho para que ele se cale', 1], ['Bate no vermelho', 'Bate no vermelho pra ele parar', 1]],
    de: [['Schlag den Roten!', 'Schlag den Roten, damit er still ist!', 1], ['Schlag den Roten!', 'Schlag den Roten, um ihn zu stoppen!', 1]],
    zh: [['[打|dǎ] [红色|hóng sè] [的|de] ！', '[打|dǎ] [红色|hóng sè] [的|de] ， [好让|hǎo ràng] [它|tā] [安静|ān jìng] 。', 1]],
    ja: [['[赤|あか]い の を [打|う]って ！', '[静|しず]か に なる よう に 、 [赤|あか]い の を [打|う]って ！', 1]],
  };
  for (const [l, list] of Object.entries(CASES_W3)) CASES[l] = (CASES[l] || []).concat(list);
  // (wave 3b) a concession is a frame of its own too: the same order, conceding first, is «said another way»
  const CASES_W3B = {
    es: [['Golpea al rojo', 'Aunque grite mucho, golpea al rojo', 1], ['Golpea al rojo', 'Golpea al rojo, aunque grite mucho', 1], ['Golpea al rojo', 'Grita mucho, pero golpea al rojo', 1], ['Aunque grite mucho, golpea al rojo', 'Aunque grite mucho, golpea al rojo', 0]],
    pt: [['Bate no vermelho', 'Embora ele grite muito, bate no vermelho', 1], ['Bate no vermelho', 'Ele grita muito, mas bate no vermelho', 1]],
    de: [['Schlag den Roten!', 'Obwohl er laut ist, schlag den Roten!', 1], ['Schlag den Roten!', 'Er ist laut, aber schlag den Roten!', 1]],
    zh: [['[打|dǎ] [红色|hóng sè] [的|de] ！', '[虽然|suī rán] [它|tā] [很|hěn] [吵|chǎo] ， [还是|hái shi] [打|dǎ] [红色|hóng sè] [的|de] ！', 1],
      ['[打|dǎ] [红色|hóng sè] [的|de] ！', '[我们|wǒ men] [一起|yī qǐ] [打|dǎ] [红色|hóng sè] [的|de] [吧|ba] ！', 1]],
    ja: [['[赤|あか]い の を [打|う]って ！', '[煩|うるさ]くて も 、 [赤|あか]い の を [打|う]って ！', 1]],
  };
  for (const [l, list] of Object.entries(CASES_W3B)) CASES[l] = (CASES[l] || []).concat(list);
  // (Mimo's name first, then the frame: «米莫，能不能推蓝色的？» still asks; it was read as a plain order with «能不能» in it, «noverb 不»)
  const CASES_VOC = {
    es: [['Golpea al rojo', 'Mimo, ¿puedes golpear al rojo?', 1]],
    pt: [['Bate no vermelho', 'Mimo, você pode bater no vermelho?', 1]],
    de: [['Schlag den Roten!', 'Mimo, kannst du den Roten schlagen?', 1]],
    zh: [['[打|dǎ] [红色|hóng sè] [的|de] ！', '[米莫|Mǐ mò] ， [能不能|néng bù néng] [推|tuī] [蓝色|lán sè] [的|de] ？', 3]],
    ja: [['[赤|あか]い の を [打|う]って ！', 'ミモ 、 [青|あお]い の を [押|お]して くれる ？', 3]],
  };
  for (const [l, list] of Object.entries(CASES_VOC)) CASES[l] = (CASES[l] || []).concat(list);
  function tests() {
    const G0 = (_.api && _.api.G) || {}, l = G0.lang || 'es', out = { lang: l, pass: 0, fail: 0, fails: [] };
    if (!G0.running || !FX.on) return Object.assign(out, { fail: 1, fails: ['no noise fight running'] });
    const ctx = _.api.ctx ? _.api.ctx() : undefined, cj = (l === 'zh' || l === 'ja') && typeof CJK !== 'undefined';
    const forms = t => (cj ? [CJK.chars(t, { lang: l }), CJK.roman(t, { lang: l })] : [t]);
    for (const [a, b, want] of CASES[l] || []) {
      const A = forms(a), B = forms(b);
      for (let i = 0; i < A.length; i++) {
        let n = null, why = '';
        try { const ra = _.P.parse(A[i], ctx), rb = _.P.parse(B[i], ctx), fa = facets(ra, l), fb = facets(rb, l), c = compare(fb, fa); n = c ? c.n : null; why = JSON.stringify(fa) + ' → ' + JSON.stringify(fb); } catch (e) { why = String(e); }
        const ok = typeof want === 'number' ? n === want : n != null && n >= +String(want).slice(2);
        if (ok) out.pass++; else { out.fail++; out.fails.push(`«${A[i]}» → «${B[i]}»: ${n} (want ${want}) ${why}`); }
      }
    }
    return out;
  }
  function dots(pad) { const out = [], P0 = MER.PADS[pad]; for (const g of Object.values(GROUPS)) if (g.root && g.root.visible && g.pad === pad) out.push({ x: P0.x + g.root.position.x, z: P0.z + g.root.position.z, kind: 'foe', alert: g.alert > 0.5 }); return out; }
  function init(game) { G = game; hookBattle(); hookMusic(); MER.tick(tick); }
  MER.INITS.push(init);
  return { fight, battle, group, GROUPS, dots, model, mesh, KINDS, BOSSES, MINOR, FX, tests, CASES, ext, EXT, recolor, sneeze, gossip,
    rule: { frameOf, facets, compare, verbMaps, MULT, vinfo, jaTe, concOf, purposeOf },
    get fighting() { return fighting; } };
})();
