'use strict';
// Vespera (wave 4, W-B1): the way there and back. zh / ja games only, after the ending (the test Meridiana's uses: the credits seen, the final
// battle won, or Chapter 5's news): Alba's ticket window (Meridiana's clerk, mer_train.js) sells a pass to Vespera too. Its Talk offers both
// towns once Meridiana's is open, Vespera alone before that; a short polite exchange in the language (one UI.choose: say please). The pass
// is free (the town pays its visitors' fares) and works every evening. The evening train is a beat of its own (INTERLUDE.addBeat
// 'vespera'): the carriage at dusk, the river below, lanterns coming on along the far bank, one announcement in the language (listening,
// EN on request) and its question. At Vespera's platform the old guide meets your first train with his boat: you count as met, his main act
// opens (QLINE.open('<lang>.vtown1', 1), once written; until then a short hello), and he rows you into the old town. From Vespera's station
// the train goes back to Alba (and on to Meridiana, through Alba, once you've been there) any evening.
//   VTRAIN.ride() Alba → Vespera · VTRAIN.back() the way back · VTRAIN.ticketTalk() · VTRAIN.PROVIDER (Alba's station: STORY.extra)
//   VES.seed(which): ?ves=ticket | arrive | old | market | inn | app | all (ves_city.js runs it after a load); part 2 (W-B2): craft | tea
//     (on that pad) and p2 (the old town's pier): part 1's story finished (main act 1's chapters 1–5), its hosts met, so part 2's open;
//     p2all: every gate open (part 3's too: the test gates open everything), everyone met but part 3's people, on the craft street;
//     to see the town before part 3, use p2
//   part 3 (W-B3; the helpers' contract): p3 (main acts 1–2 done, so main act 3's chapters 1–2 are open; parts 1–2's people met, part 3's
//     not: the old town's pier) · hill (and main act 3's chapters 1–2: the iron door open, the six lines open; the hill) · tunnel (as hill,
//     with the test gates, so main act 3's chapter 3 is open, but the river and the festival left to the story (testNot); the tunnel's
//     door) · boss (main act 3's chapters 1–3, the test gates as tunnel, the sluice, the lanterns and the grille done; the silt chamber) ·
//     river (main act 3's chapters 1–4: the river is up; the old town) · fest (and the test gates: the festival; the old town) · p3all
//     (every gate open, everyone met; the hill)
const VTRAIN = (() => {
  if (typeof VES === 'undefined' || !VES || typeof INTERLUDE === 'undefined' || !INTERLUDE.addBeat) return null;
  let G = null, busy = false;
  const X = () => VESTXT, lang = () => VES.lang(), plainT = s => VES.plainT(s);
  const isCl = l => l === 'zh' || l === 'ja';
  const S = () => VES.S();
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const mimoName = () => (G && G.state && G.state.mimoName) || 'Mimo';
  const MT = () => (typeof MTRAIN !== 'undefined' && MTRAIN) || null;
  // after the ending, in zh / ja (mer_city.js settleCh4's test)
  const afterEnd = s => !!(s && ((s.ch4 && s.ch4.fin && s.ch4.fin.credits) || (s.fb && s.fb.stage === 'done') || (s.ch5 && s.ch5.news)));
  const onSale = () => !!(G && G.state && isCl(G.state.lang) && afterEnd(G.state));
  const merOpen = () => !!(G && G.state.ch5 && G.state.ch5.news);
  const merTix = () => !!(merOpen() && G.state.ch5.tix);
  const outAlba = () => G && !(G.indoors && G.indoors()) && !(typeof TIME !== 'undefined' && TIME.world && TIME.world() !== 'now');
  const H = () => WORLD.L.stationHouse;
  const WIN = () => ({ x: H().x + 0.4, z: H().z + H().d / 2 + 0.9 });
  const line = k => X().line(k, lang());
  const opt = (k, v) => { const x = line(k); return { label: plainT(x.t) || x.en, sub: x.en, value: v }; };

  // ------------------------------------------------------------ Alba's station: the window sells Vespera too
  // (mer_train.js's own provider keeps its Talk and Board until Vespera's on sale; then this one has both towns in one Talk and one Board)
  try {
    const M = MT();
    if (M && M.PROVIDER && !M.PROVIDER._ves) {
      const i0 = M.PROVIDER.interactables;
      M.PROVIDER.interactables = function () { const out = i0.apply(this, arguments) || []; return onSale() ? out.filter(it => it.label !== 'Talk' && !/^Board/.test(String(it.label))) : out; };
      M.PROVIDER._ves = true;
    }
  } catch (e) { console.error('[ves] ticket window', e); }
  const PROVIDER = {
    interactables() {
      if (!G || busy || !onSale() || !outAlba() || VES.inside || (typeof MER !== 'undefined' && MER && MER.inside)) return [];
      const out = [], w = WIN(), st = S(), tr = G.w3d.train;
      if (MT() && MT().clerk) out.push({ x: w.x, z: w.z, r: 2.2, label: 'Talk', run: () => ticketTalk() });
      if (tr.here) {
        const to = { x: tr.car.x, z: 65.6, r: 3.2 };
        if (st.tix && merTix()) out.push(Object.assign(to, { label: 'Board', run: () => boardMenu() }));
        else if (st.tix) out.push(Object.assign(to, { label: st.arrived ? 'Board: to Vespera' : 'Board the evening train to Vespera', run: () => ride() }));
        else if (merTix()) out.push(Object.assign(to, { label: G.state.ch5.arrived ? 'Board: to Meridiana' : 'Board the train to Meridiana', run: () => MT().ride() }));
        else out.push(Object.assign(to, { label: 'Board', run: async () => { VES.think('board.no', 4); } }));
      }
      return out;
    },
    tick(dt) {
      tagTick(dt);
      if (!G || !onSale()) return;
      const on = outAlba() && !VES.inside && !(typeof MER !== 'undefined' && MER && MER.inside), near = on && G.sim.you.z > 30;
      const c = MT() && MT().clerk; if (c) c.g.visible = !!near;        // (after mer_train.js's tick, which hides him until Meridiana's open)
      // the train comes in when you've got the pass and you're on the platform
      const tr = G.w3d.train, st = S();
      if (st.tix && near && G.sim.you.z > 52 && tr.mode === 'gone' && !tr._vesCalled) { tr._vesCalled = true; tr.gone(1.5); setTimeout(() => { tr._vesCalled = false; }, 8000); }
    },
  };
  async function boardMenu() {
    const to = await UI.choose('The train', [{ label: 'To Vespera', sub: 'the evening train, up the river', value: 'ves' }, { label: 'To Meridiana', sub: 'home, by the coast', value: 'mer' }]);
    if (to === 'ves') return ride();
    if (to === 'mer') return MT().ride();
  }
  // the window: where to (both towns, once Meridiana's open), then Vespera's exchange (say please; ask how far)
  async function ticketTalk() {
    if (busy) return; busy = true;
    let next = null;
    try { next = await windowTalk(); } finally { VES.lock(false); busy = false; }
    if (next === 'mer') return MT().ticketTalk();          // (Meridiana's own talk, mer_train.js, once this one has let go)
  }
  async function windowTalk() {
    const clerk = MT() && MT().clerk;
    {
      if (!clerk) return null;
      VES.lock(true);
      G.cam.override = { pos: new THREE.Vector3(clerk.api.x + 3.2, clerk.api.y + 2.2, clerk.api.z + 4.6), look: new THREE.Vector3(clerk.api.x, clerk.api.y + 1.3, clerk.api.z), dur: 0.8 };
      const st = S(), name = clerk.api.name;
      if (merOpen()) {
        await VES.say(clerk, 'tix.where');
        const pick = await UI.choose(name, [opt('tix.optVes', 'ves'), opt('tix.optMer', 'mer')]);
        if (pick === 'mer') return 'mer';
        if (pick !== 'ves') return null;
      }
      if (st.tix) { await VES.say(clerk, 'tix.pass'); return null; }
      await VES.say(clerk, 'tix.ves1');
      for (let k = 0; k < 6; k++) {
        const pick = await UI.choose(name, [opt('tix.ok', 'ok'), opt('tix.far', 'far'), opt('tix.rude', 'rude')]);
        if (pick === 'ok') break;
        if (pick === 'far') { await VES.say(clerk, 'tix.far.r'); continue; }
        if (pick === 'rude') { await VES.say(clerk, 'tix.rude.r'); try { UI.toast(X().en('tix.tip', lang())); } catch (e) { /* */ } continue; }
        return null;                             // (Esc: another time)
      }
      await VES.say(clerk, 'tix.ves2');
      st.tix = true; VES.save();
      await VES.say(clerk, 'tix.ves3');
      VES.lock(false);
      VES.think('tix.got', 5);
      try { QUESTS.tick(); } catch (e) { /* */ }
      try { if (typeof DICT !== 'undefined' && DICT.log) DICT.log('listen', 3, 1); } catch (e) { /* */ }
      return 'ves';
    }
  }

  // ------------------------------------------------------------ the evening carriage (interlude.js's compartment) at dusk: the river below the
  // tracks, willows flicking past, the far bank's houses and lanterns, the sun going down behind the hills. Our own scenery in the
  // compartment's outside scene, shown only in these beats; the day's sky, light and fields come back after (a beat's last shot never
  // exits, so ride() and back() call duskOff() once the cutaway's over).
  const C3 = c => new THREE.Color(c);
  const SKY = { top: C3('#27306c'), hor: C3('#f2955a'), fog: C3('#d58673'), sun: new THREE.Vector3(0.32, 0.09, -0.94).normalize(),
    sunC: C3('#ffb070'), hemiS: C3('#f4c29c'), hemiG: C3('#3a2f50'), win: C3('#ffab66'), room: C3('#ffdcb8') };
  const WY = -4.2;                                    // the river's surface (the compartment's floor is at 0, the day's fields at −1.12)
  const wrapX = (x, L) => { x %= L; return x < -L / 2 ? x + L : x >= L / 2 ? x - L : x; };
  const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function buildRiver() {
    const g = new THREE.Group(), R = rnd(4211), lanes = [], U = g.userData = { lanes, town: [], trees: [] };
    const toon = (c, o = {}) => TK.toon(c, Object.assign({ rim: 0 }, o)), T0 = TK.G, M4 = TK.M4;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
    // a row of things going by (instanced, merged pieces with vertex colors; it wraps around every L meters); o.with: [geometry,
    // material] pairs drawn with the same matrices (ink hulls, lit windows)
    function lane(geo, mat, items, L, o = {}) {
      const im = new THREE.InstancedMesh(geo, mat, items.length), out = [im];
      items.forEach((t, i) => {
        e3.set(0, t.ry || 0, 0); q.setFromEuler(e3); sc.set(t.sx || t.s || 1, t.sy || t.s || 1, t.sz || t.s || 1); p3.set(t.x, t.y, t.z);
        im.setMatrixAt(i, m4.compose(p3, q, sc)); im.setColorAt(i, C3(t.c || '#ffffff'));
      });
      im.frustumCulled = false; g.add(im); lanes.push({ im, L, xs: items.map(t => t.x) });
      for (const [geo2, mat2] of o.with || []) { const h = new THREE.InstancedMesh(geo2, mat2, items.length); h.instanceMatrix = im.instanceMatrix; h.frustumCulled = false; g.add(h); out.push(h); }
      return out;
    }
    const vc = (rim = 0.12) => toon('#ffffff', { vc: true, rim });
    // the water: the sky's deep blue close by, its orange far out (vertex colors), under the haze
    {
      const geo = new THREE.PlaneGeometry(1400, 96, 1, 16).rotateX(-Math.PI / 2), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
      const cN = C3('#5e4270'), cM = C3('#d0766f'), cF = C3('#f7ad63'), c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) { const k = (48 - pos.getZ(i)) / 96; if (k < 0.35) c.copy(cN).lerp(cM, k / 0.35); else c.copy(cM).lerp(cF, (k - 0.35) / 0.65); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const w = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); w.position.set(0, WY, -55.5); g.add(w);
    }
    // the banks, as strips along the line ([z, y] profiles): the embankment down from the tracks, the far bank's stone edge and its land
    function strip(prof, color) {
      const P = [], I = [];
      prof.forEach(([z, y]) => P.push(-700, y, z, 700, y, z));
      for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, toon(color, { side: THREE.DoubleSide })));
    }
    strip([[-1.5, -1.12], [-2.4, -1.5], [-7.6, WY - 0.2]], '#34412f');
    strip([[-91.8, WY - 0.6], [-91.8, WY + 1.15]], '#6a5468');
    strip([[-91.8, WY + 1.15], [-93.5, WY + 1.15], [-160, WY + 2.2]], '#3e3a50');
    // willows on the near bank, leaning out over the water (close by: they flick past): a leaning trunk, a low flat crown, long
    // strands hanging from its rim nearly to the water
    {
      const P = [{ geo: T0.cyl, m: M4(0, 2.0, -0.35, 0.18, 4.1, 0.18, 0, -0.2), color: '#4a3a30' }, { geo: T0.ico1, m: M4(0, 4.55, -0.85, 1.8, 1.05, 1.6), color: '#8cba63' }];
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2 + 0.17, rr = 1.6 + (i % 3) * 0.1, h = 2.4 + ((i * 7) % 5) * 0.24;
        P.push({ geo: T0.box, m: M4(Math.cos(a) * rr, 4.45 - h / 2, -0.85 + Math.sin(a) * rr * 0.9, 0.1, h, 0.1, 0, Math.sin(a) * 0.06, -Math.cos(a) * 0.06), color: ['#a2cc76', '#86b862', '#b6d98a'][i % 3] });
      }
      const geo = TK.merge(P), items = [];
      for (let i = 0; i < 5; i++) items.push({ x: -64 + i * 32 + (R() - 0.5) * 8, y: WY - 0.1, z: -7.6 - R() * 1.0, s: 0.75 + R() * 0.25, ry: (R() - 0.5) * 0.6 });
      lane(geo, vc(0.12), items, 160, { with: [[geo, TK.outlineMat(0.018)]] });
    }
    // the far bank: trees (the country), then the town (from the lanterns' shot on): houses with lit windows, lanterns along the water
    {
      const geo = TK.merge([{ geo: T0.cyl, m: M4(0, 0.9, 0, 0.18, 1.8, 0.18), color: '#3a2c2a' }, { geo: T0.ico1, m: M4(0, 2.7, 0, 1.6, 1.5, 1.6), color: '#ffffff' }]), items = [];
      for (let x = -150; x < 150; x += 4 + R() * 7) items.push({ x, y: WY + 1.1, z: -96 - R() * 10, s: 1.1 + R() * 0.9, ry: R() * 3, c: ['#4a6146', '#3f5a44', '#55684a', '#46584a'][(R() * 4) | 0] });
      U.trees = lane(geo, vc(0.1), items, 300);
    }
    {
      // (white walls, dark tiled gable roofs: the water towns' look; the instance color tints the walls, the roof stays dark)
      const gable = new THREE.CylinderGeometry(0.62, 0.62, 1.12, 3, 1, false, Math.PI / 2).rotateZ(Math.PI / 2);
      const house = TK.merge([{ geo: T0.box, m: M4(0, 0.5, 0, 1, 1, 1), color: '#ffffff' }, { geo: gable, m: M4(0, 1.22, 0, 1, 0.72, 1), color: '#3a3842' },
        { geo: T0.box, m: M4(0, 1.0, 0, 1.1, 0.05, 1.1), color: '#2c2a34' }]);
      const win = TK.merge([[-0.24, 0.62], [0.24, 0.62], [-0.24, 0.3], [0.24, 0.3]].map(([x, y]) => ({ geo: T0.box, m: M4(x, y, 0.505, 0.18, 0.16, 0.02), color: '#ffffff' })));
      const items = [], pal = ['#efe6dc', '#e8ddd2', '#f2eadf', '#ddd3cc', '#e6d8cf', '#d8ccc8'];
      for (let x = -150; x < 150; x += 5.5 + R() * 3.5) items.push({ x, y: WY + 1.15, z: -97.5 - R() * 3, sx: 3.6 + R() * 2.8, sy: 2.6 + R() * 2.2, sz: 3.6 + R() * 1.4, c: pal[(R() * pal.length) | 0] });
      U.town = lane(house, vc(0.15), items, 300, { with: [[win, new THREE.MeshBasicMaterial({ color: '#ffc46e' })], [house, TK.outlineMat(0.03)]] });
    }
    {
      const n = 52, L = 300, xs = [], th = [];
      for (let i = 0; i < n; i++) { xs.push(-L / 2 + (i + 0.2 + R() * 0.6) * (L / n)); th.push(((i * 0.618034) % 1) * 0.85); }
      // (each lantern: a small red-orange body, drawn over the pale walls, and its glow; then its light on the water)
      const set = (size, add) => {
        const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, map: TK.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false }));
        pts.frustumCulled = false; g.add(pts); U.town.push(pts);
        return { pos, col, geo };
      };
      U.lamps = { n, L, xs, th, body: set(12, false), on: set(24, true), wet: set(12, true) };
    }
    // the sun's glitter on the water (it stays where the sun is: it doesn't go by)
    {
      const n = 60, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ph = [], sp = [], kx = SKY.sun.x / SKY.sun.z;
      for (let i = 0; i < n; i++) { const z = -10 - Math.pow(R(), 0.7) * 78; pos.set([z * kx + (R() - 0.5) * (0.06 * -z + 0.8), WY + 0.03, z], i * 3); ph.push(R() * 6.28); sp.push(2 + R() * 4); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, map: TK.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      pts.frustumCulled = false; g.add(pts);
      U.glint = { n, col, ph, sp, geo };
      // the sun's road on the water: a long soft streak from the far bank toward the window, along the sun's bearing
      const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 84).rotateX(-Math.PI / 2).rotateY(Math.atan(kx)),
        new THREE.MeshBasicMaterial({ map: TK.glowTex, color: '#ffa850', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      road.position.set(-50 * kx, WY + 0.02, -50); road.frustumCulled = false; g.add(road);
    }
    // hills on the far side, under the low sun (a long lane: they hardly seem to move)
    {
      const geo = TK.merge([{ geo: new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m: M4(0, 0, 0, 1, 1, 1), color: '#ffffff' }]), items = [], pal = ['#56476f', '#4c4068', '#5d4b6f', '#514470'];
      for (let x = -300; x < 300; x += 26 + R() * 22) items.push({ x, y: WY + 1.2, z: -170 - R() * 50, sx: 26 + R() * 22, sy: 5 + R() * 7, sz: 20, c: pal[(R() * 4) | 0] });
      lane(geo, vc(0), items, 600);
    }
    // the sun, low over the hills, and long clouds lit rose from below
    const spr = (c, o, w, h, at) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.scale.set(w, h, 1); m.position.copy(at); g.add(m); return m; };
    const sunAt = SKY.sun.clone().multiplyScalar(420);
    spr('#ff9a50', 0.55, 150, 110, sunAt); spr('#ffd9a0', 0.95, 34, 34, sunAt);
    for (let i = 0; i < 7; i++) spr(i % 2 ? '#f0a0a8' : '#e98a8e', 0.28, 90 + R() * 80, 8 + R() * 6, new THREE.Vector3(-300 + i * 100 + R() * 40, 40 + R() * 40, -330 - R() * 60));
    return g;
  }
  // the town on the far bank (and its lanterns) or the country's trees
  function setTown(D, on) { if (!D) return; for (const o of D.g.userData.town) o.visible = !!on; for (const o of D.g.userData.trees) o.visible = !on; }
  function scrollRiver(D, t) {
    const U = D.g.userData, s = D.s;
    for (const ln of U.lanes) { const a = ln.im.instanceMatrix.array; for (let i = 0; i < ln.xs.length; i++) a[i * 16 + 12] = wrapX(ln.xs[i] - s, ln.L); ln.im.instanceMatrix.needsUpdate = true; }
    const Lp = U.lamps, A = Lp.on, B = Lp.wet, Bd = Lp.body;
    for (let i = 0; i < Lp.n; i++) {
      const x = wrapX(Lp.xs[i] - s, Lp.L), k = Math.min(1, Math.max(0, (D.lit - Lp.th[i]) / 0.15)), f = k * (0.85 + 0.15 * Math.sin(t * 7 + i * 1.7)), j = i * 3;
      Bd.pos[j] = x; Bd.pos[j + 1] = k > 0.05 ? WY + 2.4 : -1e4; Bd.pos[j + 2] = -92.2; Bd.col[j] = 0.92; Bd.col[j + 1] = 0.22; Bd.col[j + 2] = 0.1;
      A.pos[j] = x; A.pos[j + 1] = WY + 2.4; A.pos[j + 2] = -92.3; A.col[j] = 0.55 * f; A.col[j + 1] = 0.26 * f; A.col[j + 2] = 0.08 * f;
      B.pos[j] = x; B.pos[j + 1] = WY + 0.06; B.pos[j + 2] = -89.5; B.col[j] = 0.6 * f; B.col[j + 1] = 0.3 * f; B.col[j + 2] = 0.1 * f;     // (its light on the water)
    }
    for (const Z of [A, B, Bd]) { Z.geo.attributes.position.needsUpdate = true; Z.geo.attributes.color.needsUpdate = true; }
    const Gl = U.glint;
    for (let i = 0; i < Gl.n; i++) { const b = Math.max(0, Math.sin(t * Gl.sp[i] + Gl.ph[i])), f = b * b * 0.9; Gl.col[i * 3] = f; Gl.col[i * 3 + 1] = f * 0.72; Gl.col[i * 3 + 2] = f * 0.45; }
    Gl.geo.attributes.color.needsUpdate = true;
  }
  // the kit (once per compartment: interlude.js builds its scenes once, and rebuilds them after a dispose)
  let DK = null;
  function riverKit(K) {
    const CMP = K.CMP; if (!CMP) return null;
    if (DK && DK.CMP === CMP) return DK;
    const out = CMP.scene.userData.under, sc = CMP.scene, find = (S0, f) => S0.children.find(f) || null;
    const g = buildRiver(); g.visible = false; out.add(g);
    DK = { CMP, out, g, on: false, lit: 0, v: 13, s: 0, vis: [], mimo: null, mimoNow: null, saved: null,
      skyM: find(out, o => !!(o.material && o.material.uniforms && o.material.uniforms.uTop)), hemiO: find(out, o => o.isHemisphereLight), sunO: find(out, o => o.isDirectionalLight),
      hemi: find(sc, o => o.isHemisphereLight), winL: find(sc, o => o.isDirectionalLight) };
    if (!CMP._ves) {            // (after the compartment's own update, which puts the day's colors back every frame: ours win while it's dusk)
      const u0 = CMP.update;
      CMP.update = function (t, dt) { const r = u0.apply(this, arguments); if (DK && DK.on && DK.CMP === CMP) duskFrame(t, dt); return r; };
      CMP._ves = true;
    }
    return DK;
  }
  // into the dusk: the day's things outside hidden (the sky and the lights stay, recolored every frame), our river shown; in the
  // carriage, Meridiana's extras out of sight (Noa, its signs, the coast: mer_train.js), the egg out of the basket, {mimo} in it
  function duskOn(K, o = {}) {
    const D = riverKit(K); if (!D) return null;
    if (!D.on) {
      D.on = true; D.s = 0; D.v = 13;
      const keep = [];
      for (const ch of D.out.children) if (ch !== D.g && ch !== D.skyM && !ch.isLight && ch.visible) { keep.push([ch, true]); ch.visible = false; }
      const u = D.skyM && D.skyM.material.uniforms;
      D.saved = { sun: u ? u.uSun.value.clone() : null, glow: u ? u.uGlow.value : 0, hemiO: D.hemiO ? [D.hemiO.color.clone(), D.hemiO.groundColor.clone()] : null, sunP: D.sunO ? D.sunO.position.clone() : null };
      let E = null; try { E = MT() && MT()._ && MT()._.extras ? MT()._.extras(K) : null; } catch (e) { E = null; }
      for (const ob of [E && E.noa && E.noa.g, E && E.exitS, E && E.led, E && E.city]) if (ob) { keep.push([ob, false]); ob.visible = false; }
      const egg = K.KIT && K.KIT.egg && K.KIT.egg.root; if (egg) { keep.push([egg, egg.visible]); egg.visible = false; }
      let mimo = E && E.mimo;
      if (!mimo) {
        if (!D.mimo) { try { D.mimo = ACTORS.mimo(); D.mimo.root.scale.setScalar(0.42); D.mimo.root.position.set(0, 0.16, 0); D.mimo.root.rotation.y = 0.6; K.KIT.basket.add(D.mimo.root); } catch (e) { D.mimo = null; } }
        mimo = D.mimo;
      }
      if (mimo) { keep.push([mimo.root, false]); mimo.root.visible = true; }
      D.mimoNow = mimo; D.vis = keep; D.g.visible = true;
    }
    D.lit = o.lit || 0; setTown(D, !!o.town);
    return D;
  }
  function duskFrame(t, dt) {
    const D = DK, u = D.skyM && D.skyM.material.uniforms;
    if (u) { u.uTop.value.copy(SKY.top); u.uHor.value.copy(SKY.hor); u.uSun.value.copy(SKY.sun); u.uGlow.value = 1.8; }
    if (D.out.fog) { D.out.fog.color.copy(SKY.fog); D.out.fog.near = 45; D.out.fog.far = 340; }
    if (D.sunO) { D.sunO.color.copy(SKY.sunC); D.sunO.intensity = 0.6; D.sunO.position.copy(SKY.sun).multiplyScalar(100); }
    if (D.hemiO) { D.hemiO.color.copy(SKY.hemiS); D.hemiO.groundColor.copy(SKY.hemiG); D.hemiO.intensity = 0.52; }
    if (D.winL) { D.winL.color.copy(SKY.win); D.winL.intensity = 0.4; }
    if (D.hemi) { D.hemi.color.copy(SKY.room); D.hemi.intensity = 0.55; }
    D.s += (dt || 0) * D.v;
    scrollRiver(D, t || 0);
  }
  // (after the cutaway: the day's compartment again, for Meridiana's train and anything else that rides in it)
  function duskOff() {
    const D = DK; if (!D || !D.on) return;
    D.on = false; D.g.visible = false;
    for (const [ob, v] of D.vis) ob.visible = v;
    D.vis = []; D.mimoNow = null;
    const u = D.skyM && D.skyM.material.uniforms, sv = D.saved || {};
    if (u && sv.sun) { u.uSun.value.copy(sv.sun); u.uGlow.value = sv.glow; }
    if (D.hemiO && sv.hemiO) { D.hemiO.color.copy(sv.hemiO[0]); D.hemiO.groundColor.copy(sv.hemiO[1]); }
    if (D.sunO && sv.sunP) D.sunO.position.copy(sv.sunP);
    try { D.CMP.mood(0, true); } catch (e) { /* */ }
  }

  // ------------------------------------------------------------ the beats: the first evening train (the announcement is a pause: the game's
  // card and its question), and the short one (the way back, and the rides after the first)
  const trainSong = () => { try { if (Sound.songs && Sound.songs.includes('ves_train')) Sound.setSong('ves_train'); } catch (e) { /* */ } };
  INTERLUDE.addBeat('vespera', K => {
    const sitK = (o = {}) => K.seat(Object.assign({ look: 0.55, kick: 0.6 }, o));
    return [
      { id: 'seat', scene: 'cmp', dur: 5.0, capAt: 0.4, fadeIn: 0.6,
        enter() { sitK(); duskOn(K, { lit: 0 }); K.CMP.front.visible = false; K.CMP.mood(0, true); trainSong(); },
        frame(lt, dt) { Object.assign(K.HP, { look: 0.55 + Math.sin(lt * 1.2) * 0.12, kick: 0.6 }); K.poseHero(dt, K.S.clock); K.dolly([0.45, 1.5, 3.0], [0.3, 1.42, 2.6], [0.1, 1.1, -1.0], [0.0, 1.08, -0.9], 42, K.ease(lt / 5.0)); } },
      { id: 'river', scene: 'cmp', dur: 6.0, capAt: 0.5,
        enter() { sitK({ look: 1.05, pitch: 0.12 }); },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); K.dolly([0.18, 1.64, 0.5], [0.1, 1.6, 0.16], [-0.45, -0.7, -8.0], [-0.25, -1.1, -9.0], 46, K.ease(lt / 6.0)); } },
      { id: 'mimo', scene: 'cmp', dur: 4.2, capAt: 0.3,
        enter() { sitK({ look: -0.75, pitch: 0.3, kick: 0.3 }); },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); const m = DK && DK.mimoNow; if (m) m.root.position.y = 0.16 + Math.abs(Math.sin(lt * 1.1)) * 0.01; K.camAt(K.mix3([-0.1, 1.2, 1.15], [-0.25, 1.15, 1.05], K.ease(lt / 4.2)), [-1.1, 0.86, 0.18], 38); } },
      { id: 'lights', scene: 'cmp', dur: 6.0, capAt: 0.5,
        enter() { sitK({ look: 1.05, pitch: 0.04 }); setTown(DK, true); },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); if (DK) DK.lit = K.span(lt, 0.5, 5.4); K.dolly([-0.32, 1.6, 0.45], [-0.28, 1.55, 0.05], [-0.02, 1.08, -3.2], [0.0, 1.06, -3.2], 46, K.ease(lt / 6.0)); } },
      { id: 'announce', scene: 'cmp', dur: 2.0, pause: 'announce',
        enter() { sitK({ look: 0.2 }); if (DK) DK.lit = 1; },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); K.camAt([1.3, 1.4, 0.1], [0.1, 1.2, -1.0], 46); } },
      { id: 'arrive', scene: 'cmp', dur: 4.2, capAt: 0.4, fadeOut: 0.7,
        enter() { sitK({ look: 1.1, pitch: 0.02 }); if (DK) { DK.lit = 1; setTown(DK, true); } },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); if (DK) DK.v = 13 - 11 * K.span(lt, 0, 3.6); K.dolly([-0.35, 1.58, 0.55], [-0.6, 1.6, 0.25], [-0.1, 1.05, -3.0], [0.9, 1.05, -3.0], 44, K.ease(lt / 4.2)); } },
    ];
  }, X().RIDE.map(c => c.replace(/\{mimo\}/g, 'Mimo')));
  INTERLUDE.addBeat('vespera2', K => [
    { id: 'seat', scene: 'cmp', dur: 5.0, capAt: 0.5, fadeIn: 0.6,
      enter() { K.seat({ look: 0.9, kick: 0.5 }); duskOn(K, { lit: 1, town: true }); K.CMP.front.visible = false; K.CMP.mood(0, true); trainSong(); },
      frame(lt, dt) { K.poseHero(dt, K.S.clock); K.dolly([0.45, 1.5, 3.0], [-0.4, 1.55, 0.2], [0.1, 1.1, -1.0], [-0.1, 1.26, -3.2], 42, K.ease(lt / 5.0)); } },
    { id: 'window', scene: 'cmp', dur: 4.4, capAt: 0.4, fadeOut: 0.8,
      enter() { K.seat({ look: 1.05, pitch: 0.04 }); },
      frame(lt, dt) { K.poseHero(dt, K.S.clock); K.dolly([-0.32, 1.6, 0.45], [-0.28, 1.55, 0.05], [-0.02, 1.08, -3.2], [0.0, 1.06, -3.2], 46, K.ease(lt / 4.4)); } },
  ], X().AGAIN.slice());

  // ------------------------------------------------------------ riding: Alba → Vespera (the first time, the long beat and the arrival)
  async function ride() {
    if (busy || !G) return; busy = true;
    const st = S(), first = !st.arrived;
    let there = false;
    try {
      VES.lock(true);
      snd('whistle');
      try {
        if (first) await G.cutaway('vespera', X().RIDE.map(c => c.replace(/\{mimo\}/g, mimoName())), { onPause: async what => { if (what === 'announce') await announce(); } });
        else await G.cutaway('vespera2', X().AGAIN.slice());
      } finally { duskOff(); }
      try { G.w3d.train.gone(90); } catch (e) { /* */ }
      st.rode = true;
      there = VES.go('station', 'platform', { quiet: true });
      VES.save();
      await UI.fade(0, 600);
    } finally { VES.lock(false); busy = false; }
    if (there && first) await arrival();
    try { QUESTS.tick(); } catch (e) { /* */ }
  }
  // the announcement: a card you can hear (🔊, EN on request), then where the ferry is (listening). (A cutaway's pause: the game's
  // clock stands still, so a toast and a real-time beat, never STORY.wait.)
  async function announce() {
    const l = lang(), A = X().line('ride.ann', l), q = X().line('ride.q', l);
    try { UI.speak(plainT(A.t)); } catch (e) { /* */ }
    await VES.card({ tag: { en: 'The announcement', zh: '[广播|guǎng bō]', ja: 'アナウンス' }, [l]: A.t, en: A.en });
    const opts = [['ride.qL', 'L'], ['ride.qR', 'R'], ['ride.qB', 'B']].map(([k, v]) => { const x = X().line(k, l); return { label: plainT(x.t) || x.en, value: v }; });
    const pick = await UI.choose(plainT(q.t) || q.en, opts);
    try { DICT.log('listen', 3, pick === 'R' ? 1 : 0); } catch (e) { /* */ }
    try { UI.toast(X().en(pick === 'R' ? 'ride.ok' : 'ride.no', l)); } catch (e) { /* */ }
    await new Promise(r => setTimeout(r, 400));
  }
  // the old guide hurries over from the gate («just in time!») and stops in front of you
  async function hurry(P) {
    const Y = G.sim.you, p = VES.PADS.station, b = VES.built('station'), f = { x: Math.sin(Y.yaw), z: Math.cos(Y.yaw) }, rt = { x: f.z, z: -f.x };
    const me = { x: Y.x - p.x, z: Y.z - p.z }, end = { x: me.x + f.x * 1.9, z: me.z + f.z * 1.9 }, gate = (b && b.spots.gate) || { x: end.x + 6, z: end.z };
    const d = Math.hypot(gate.x - end.x, gate.z - end.z) || 1, k = Math.min(1, 7 / d), from = { x: end.x + (gate.x - end.x) * k, z: end.z + (gate.z - end.z) * k };
    VES.show(P, true); VES.place(P, { x: from.x, z: from.z, yaw: Math.atan2(end.x - from.x, end.z - from.z) });
    VES.shot([me.x - f.x * 3.4 + rt.x * 1.8, 2.3, me.z - f.z * 3.4 + rt.z * 1.8], [end.x, 1.25, end.z], 0.6);
    P.api.talking = true; snd('step');
    await STORY.tween(1.7, t => { const e = t * t * (3 - 2 * t); VES.place(P, { x: from.x + (end.x - from.x) * e, z: from.z + (end.z - from.z) * e }); });
    P.api.talking = false; VES.faceTo(P, Y.x, Y.z);
  }
  // the first evening: the old guide meets the train (he comes every evening, in case someone comes): you count as met, his main act
  // opens (QLINE.open('<lang>.vtown1', 1), once written; a short hello until then), and he rows you in to his pier in the old town.
  // o.resume: a first evening cut short and taken up again (below), where a chapter 1 you've played since isn't opened again
  async function arrival(o = {}) {
    if (!G || VES.busy) return;
    const s = G.state, st = S(), l = lang(), V = typeof VESP !== 'undefined' && VESP ? VESP : null, P = V ? V.rig('v.guide', 'station') : null;
    VES.busy = true;
    let r = false;
    try {
      st.arrived = true;
      const H = QLINE.HOSTS['v.guide']; if (H && !H.met(s)) H.meet(s);
      VES.save(); try { QUESTS.tick(); } catch (e) { /* */ }
      VES.lock(true);
      if (P) await hurry(P);
      const id = l + '.vtown1', L = QLINE.line ? QLINE.line(id) : null;
      let done1 = false; try { done1 = !!o.resume && QLINE.status(id, 1).k === 'done'; } catch (e) { done1 = false; }
      // (the panel runs over the hurry's shot: still locked, so the camera stays on the two of you)
      if (L && !done1 && (L.chapters || []).some(c => c && c.n === 1)) r = await QLINE.open(id, 1);
      // (your own trip, so the goal line and the compass follow the guide's story from here: after Chapter 5 the main quest only rests
      // on «Meridiana listens», and before it, its step stays in the corner's smaller line; a side quest you picked keeps its place)
      try { const t = QUESTS.tracked(); if (r && (!t || t.kind === 'main')) QUESTS.track('ql.' + id, 'user'); } catch (e) { /* */ }
      if (!r) { await VES.say(P, 'arr.1'); await VES.say(P, 'arr.2'); }
      st.rowed = true; VES.save();
      await VES.boatRide('old', { man: 'v.guide', lines: r ? [] : ['row.1'], arrive: r ? null : 'arr.3' });
      const Q = V ? V.rig('v.guide', 'old') : null;
      if (Q) { VES.show(Q, true); VES.faceTo(Q, G.sim.you.x, G.sim.you.z); if (!r) await VES.say(Q, 'arr.4'); }
    } catch (e) { console.error('[ves] arrival', e); } finally { st.rowed = true; VES.busy = false; VES.lock(false); VES.save(); }
    try { QUESTS.tick(); } catch (e) { /* */ }
  }
  // the way back: to Alba (and on to Meridiana through Alba, once you've been there), any evening
  const merBack = () => !!(G && G.state.ch5 && G.state.ch5.arrived && typeof MER !== 'undefined' && MER && MER.go);
  async function back() {
    if (busy || !G || VES.busy) return; busy = true;
    try {
      VES.lock(true);
      let to = 'alba';
      if (merBack()) {
        to = await UI.choose('The evening train', [{ label: 'To Alba', sub: 'down the line, to the valley', value: 'alba' }, { label: 'To Meridiana', sub: 'through Alba, on to the coast', value: 'mer' }]);
        if (!to) return;
      }
      snd('whistle');
      try { await G.cutaway('vespera2', (to === 'mer' ? X().BACK.city : X().BACK.alba).slice()); } finally { duskOff(); }
      if (to === 'mer') { VES.leave(); MER.go('centro', 'platform', { quiet: true }); try { MER.save(); } catch (e) { /* */ } }
      else { VES.leave('alba'); try { G.w3d.train.gone(60); } catch (e) { /* */ } }
      await UI.fade(0, 600);
      try { QUESTS.tick(); } catch (e) { /* */ }
    } finally { VES.lock(false); busy = false; }
  }

  // ------------------------------------------------------------ Vespera's station: the evening train waits at the platform for the way back
  // (VESB.train(), or a plain railcar of ours: ≈14 m along its own x, its origin on the rails' top)
  function plainCar() {
    const g = new THREE.Group(), toon = c => TK.toon(c, { rim: 0.15 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(14, 2.6, 2.8), toon('#b8503c')); body.position.y = 2.2; g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.3, 3.0), toon('#3a3448')); roof.position.y = 3.65; g.add(roof);
    const under = new THREE.Mesh(new THREE.BoxGeometry(13, 0.8, 2.2), toon('#2f2a36')); under.position.y = 0.5; g.add(under);
    const lit = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), lit); w.position.set(-5.2 + i * 2.08, 2.55, sd * 1.41); w.rotation.y = sd > 0 ? 0 : Math.PI; g.add(w); }
    return g;
  }
  function carriage(b) {
    let m = null;
    try { if (typeof VESB !== 'undefined' && VESB && VESB.train) m = VESB.train(plainT(X().pick(X().NAMES.alba, lang()))); } catch (e) { console.error('[ves] train', e); m = null; }
    if (!m) m = plainCar();
    const pl = b.spots.platform || { x: 0, z: 0, yaw: 0 }, yaw = pl.yaw || 0;
    const at = b.spots.trainAt || { x: pl.x - Math.sin(yaw) * 3.4, z: pl.z - Math.cos(yaw) * 3.4, ry: yaw };
    m.position.set(at.x, at.y !== undefined ? at.y : (b.ground ? b.ground(at.x, at.z) || 0 : 0), at.z); m.rotation.y = at.ry !== undefined ? at.ry : yaw;
    b.root.add(m);
    return m;
  }
  VES.onBuild((id, b) => { if (id === 'station' && !b.car) b.car = carriage(b); });
  VES.items('station', () => {
    const st = S(), b = VES.built('station'), pl = b && b.spots.platform;
    if (!st.arrived || !st.rowed || !pl || busy) return [];
    const yaw = pl.yaw || 0;
    return [{ x: pl.x - Math.sin(yaw) * 1.2, z: pl.z - Math.cos(yaw) * 1.2, r: 2.0, label: merBack() ? 'Take the evening train' : 'Take the train to Alba', run: () => back() }];
  });

  // ------------------------------------------------------------ the quest log and the listener: a Vespera line's quest is «in Vespera»
  // (listener.js's REACH and its distances; the place's words in her languages, added to LISTXT here, as listener_text.js loads after
  // us), and never one of her rumors (it starts in Vespera, where its host finds you)
  const PLACE = { en: 'in Vespera', es: 'en Vespera', esOf: 'de Vespera', pt: 'em Vespera', ptOf: 'de Vespera', de: 'in Vespera', deOf: 'von Vespera', zh: '[晚霞镇|Wǎn xiá zhèn]', ja: 'ベスペラ' };
  let tagT = 0;
  function tagQuests() {
    try {
      if (typeof LISTXT !== 'undefined' && LISTXT && LISTXT.PLACES && !LISTXT.PLACES.vespera) {
        LISTXT.PLACES.vespera = PLACE; LISTXT.REGION_EN.vespera = 'Vespera'; if (!LISTXT.ORDER.includes('vespera')) LISTXT.ORDER.push('vespera');
      }
      if (typeof QUESTS === 'undefined' || !QUESTS.LIST || typeof QLINE === 'undefined' || !QLINE.line) return;
      for (const q of QUESTS.LIST) {
        if (!q || !q.ql || !q._lis || q._lis.place === 'vespera') continue;
        const line = QLINE.line(q.ql), H = line && QLINE.HOSTS[line.host];
        if (H && H.vespera) { q._lis.place = 'vespera'; q._lis.auto = true; }
      }
    } catch (e) { console.error('[ves] quests', e); }
  }
  const tagTick = dt => { if ((tagT -= dt || 0.016) <= 0) { tagT = 3; tagQuests(); } };
  VES.tick(dt => tagTick(dt));

  // ------------------------------------------------------------ test seeds (?ves=…): a save after the ending, then further on
  VES.seed = which => {
    const s = G.state, l = lang();
    if (!afterEnd(s)) {
      try { FIN._.t.setup(); FIN._.t.at('done'); } catch (e) { console.error('[ves] seed: finale', e); }
      s.fb = Object.assign(s.fb || {}, { stage: 'done', phase: 4 });            // (FB1's steps: the final battle won)
      try { TIME._.fast.on = false; } catch (e) { /* */ }
    }
    if (VES.inside) VES.leave();
    const st = S(); for (const k of Object.keys(st)) delete st[k]; st.v = 1;
    const meet = id => { const H = QLINE.HOSTS[id]; if (H) H.meet(s); };
    if (which === 'ticket') {
      const H = WORLD.L.stationHouse, Y = G.sim.you; Y.x = H.x + 1; Y.z = H.z + 5.5; Y.yaw = Math.PI; G.sim.snap(); G.cam.snap(Math.PI, 0.28, 8.5);
      VES.save(); return which;
    }
    st.tix = true;
    if (which === 'arrive') { STORY.run(async () => { VES.go('station', 'platform', { quiet: true }); await UI.fade(0, 300); await arrival(); }); return which; }
    st.arrived = true; st.rode = true; st.rowed = true; meet('v.guide');
    // (a line's chapters marked done: main act 1 by default; part 3's seeds the other acts too)
    const done = (ns, name = 'vtown1') => {
      const q = s.ql || (s.ql = {}), L = q[l] || (q[l] = {}), o = L[l + '.' + name] || (L[l + '.' + name] = { ch: {}, cur: null });
      for (const n of ns) o.ch[n] = o.ch[n] || { best: 'B', plays: 1, t: Date.now() };
      o.cur = null;
    };
    const HOME = (typeof VESQ !== 'undefined' && VESQ && VESQ.HOME) || {}, P2 = (typeof VESP !== 'undefined' && VESP && VESP.PART2) || [];
    const P3 = (typeof VESP !== 'undefined' && VESP && VESP.PART3) || [];
    if (which === 'app' || which === 'all') done([1, 2]);
    // (part 2: main act 1 done, which opens v.p2; part 1's people met, part 2's not yet, so their hellos come first)
    if (['craft', 'tea', 'p2', 'p2all'].includes(which)) { done([1, 2, 3, 4, 5]); for (const id of Object.keys(HOME)) if (!P2.includes(id) && !P3.includes(id)) meet(id); }
    if (which === 'all' || which === 'p2all') { st.testGates = true; for (const id of Object.keys(HOME)) if (!P3.includes(id)) meet(id); }
    // (part 3: main acts 1–2 done, which opens v.p3; parts 1–2's people met; part 3's on the hill and in the tunnel seeds met too, and on
    // the later ones: the tunnel's seeds open the gates but leave the river, the festival and the keeper's lantern to the story)
    const P3SEEDS = ['p3', 'hill', 'tunnel', 'boss', 'river', 'fest', 'p3all'];
    if (P3SEEDS.includes(which)) {
      done([1, 2, 3, 4, 5]); done([1, 2, 3, 4, 5], 'vtown2');
      for (const id of Object.keys(HOME)) if (!P3.includes(id) || !['p3', 'hill'].includes(which)) meet(id);
      const act3 = { hill: [1, 2], tunnel: [1, 2], boss: [1, 2, 3], river: [1, 2, 3, 4], fest: [1, 2, 3, 4] }[which];
      if (act3) done(act3, 'vtown3');
      if (which === 'tunnel' || which === 'boss') { st.testGates = true; st.testNot = ['riverUp', 'festival', 'keeperLamp']; }
      if (which === 'boss') st.tunnel = { sluice: true, lamps: true, grille: true };
      if (which === 'fest' || which === 'p3all') st.testGates = true;
    }
    const at = { old: ['old', 'pier'], market: ['market', 'entry'], inn: ['inn', 'entry'], app: ['old', 'pier'], all: ['old', 'pier'],
      craft: ['craft', 'entry'], tea: ['tea', 'entry'], p2: ['old', 'pier'], p2all: ['craft', 'entry'],
      p3: ['old', 'pier'], hill: ['hill', 'entry'], tunnel: ['tunnel', 'door'], boss: ['tunnel', 'silt'], river: ['old', 'pier'], fest: ['old', 'pier'], p3all: ['hill', 'entry'] }[which] || ['station', 'platform'];
    VES.go(at[0], at[1]);
    try { QUESTS.tick(); } catch (e) { /* */ }
    return which;
  };
  function init(game) {
    G = game;
    if (typeof STORY !== 'undefined') { STORY.extra = STORY.extra || []; if (!STORY.extra.includes(PROVIDER)) STORY.extra.push(PROVIDER); }
    tagQuests();
  }
  VES.INITS.push(init);
  // a first evening cut short: the game closed or reloaded while the guide's chapter was open, before he rowed you in (st.rowed: the
  // evening train home only runs after it, so a load left you in Vespera for good). He meets you on the platform again and the evening
  // goes on (final polish, 2026-12-11)
  let resuming = false;
  VES.tick(() => {
    const st = S();
    if (resuming || !st.arrived || st.rowed || busy || VES.busy || !G || (typeof STORY !== 'undefined' && STORY.busy)) return;
    resuming = true;
    STORY.run(async () => {
      try { if (VES.cur !== 'station') VES.go('station', 'platform', { quiet: true }); await arrival({ resume: true }); } finally { resuming = false; }
    });
  });
  return { ride, back, arrival, announce, ticketTalk, PROVIDER, onSale, afterEnd, _: { duskOn, duskOff, riverKit, tagQuests, carriage, get DK() { return DK; } } };
})();
