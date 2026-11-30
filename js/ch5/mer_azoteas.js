'use strict';
// Chapter 5, «Meridiana», wave 3a (CH5-W3a; DESIGN.md 21.22): the rooftop gardens of the old center, the bird at dusk, Don Celestino's story.
//   The key at Camelia's flower stall (formal) → up the gardeners' stair: the gardens bloomed a month early and the birds are gone; Noa
//   thinks the noise did it; you explain the real causes (casual, a cause and its effect: MERTXT.NEED.cause) → the cicadas in the planters
//   (a story fight: «la chicharra», whose buzzing drowns out every order about the others) → three jobs for Iris, each with what it's for
//   («para que» + the subjunctive: MERTXT.NEED.purp) → the sparrows come… and doña Eugenia's bird-scarer drives them off: el Ahuyentador
//   (mer_boss.js: an order with a purpose lands ×2; then it asks why the birds left) → the greenhouse: a nest of newspaper strips, a blue
//   eggshell, Eugenia's notes → dusk on the water tank's deck: a small blue bird with a gold gem, in a whirl of echoes, answers {mimo}
//   with {mimo}'s own chirp and flies home to the dome → Don Celestino: the two eggs came from the last echo-bird nest, in the dome of the
//   Palacio Municipal; the other one went to doña Eugenia → «Meridiana is yours (for now)».
//   Side quests: tutoring Iván on the heat island (the tutor thread, causes), Noa's column (the reporter's writing view, printed in Alba's
//   paper too), Santi's second drawing (causes).
//   This file also splices wave 3a's steps after wave 2's last («Meridiana is yours (for now)») and holds the seeds ?ch5=room…done3a.
const MERW3B = (() => {
  if (typeof MER === 'undefined' || !MER || typeof MERS === 'undefined' || !MERS || typeof MERW3A === 'undefined' || !MERW3A || typeof DIN === 'undefined' || !DIN) return null;
  let G = null;
  const X = () => MERTXT, S = () => MER.S(), lang = () => MER.lang(), plainT = s => MER.plainT(s);
  const A = MERW3A, w3 = () => A.w3(), w3s = () => A.w3s(), W3 = A.W3, W3S = A.W3S, DUSK = A.DUSK;
  const P = MERS.P, who = (k, pad, at, o) => MERS.who(k, pad, at, o), run = fn => MERS.run(fn), tickQ = () => MERS.tickQ(), coins = n => MERS.coins(n);
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const enCard = (tag, k) => MERH.enCard(tag, k);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const JOBS3 = ['nest', 'shade', 'rain'], JOBL = { nest: 'Put up the birdhouses', shade: 'Hang the shade cloth', rain: 'Set up the rain barrel' };
  const jobsDone = (w = w3()) => JOBS3.every(k => (w.jobs || {})[k]);
  // ------------------------------------------------------------ the quest's targets: the old center's own ways (El Vencejo's door, the stair
  // tower), then the tram to it from anywhere else (mer_scenes.js target)
  function T3(pad, x, z, hint) {
    const base = MERS.target(pad, x, z, hint);
    return () => {
      if (!MER.inside) return base();
      const cur = MER.cur, p0 = MER.PADS[cur], b = MER.BUILT[cur];
      if (!b || cur === pad) return base();
      const sp = b.spots, P0 = (s0, h) => ({ x: p0.x + s0.x, z: p0.z + s0.z, hint: h });
      if (cur === 'piso') return P0(sp.door, '{mimo} waits by the door: five floors down to the plaza.');
      if (cur === 'azoteas') return P0(sp.hut, '{mimo} points at the stair hut: the way down.');
      if (cur === 'viejo' && pad === 'piso') return P0(sp.vencejo, X().q('{mimo} trots to {vencejo}’s door.', lang()));
      if (cur === 'viejo' && pad === 'azoteas') return P0(sp.stair, '{mimo} points at the stair tower: the way up to the roofs.');
      if (pad === 'piso' || pad === 'azoteas') return MERS.target('viejo', 0, 0, hint)();
      return base();
    };
  }
  // ------------------------------------------------------------ the people and things on the roofs
  let BIRD = null, SPARROWS = null, AHUY = null;
  function cast5(pad) {
    const b = MER.built(pad); if (!b) return;
    const sp = b.spots, w = w3();
    if (pad === 'azoteas') {
      const ca = who('camelia', 'azoteas', sp.camelia, { key: 'cameliaRoof' }); ca.story = true; MER.show(ca, !!w.key);
      const ir = who('iris', 'azoteas', sp.iris); ir.story = true; MER.show(ir, !!w.key);
      const sa = who('santi', 'azoteas', sp.santi, { key: 'santiRoof' }); sa.story = true; MER.show(sa, !!w.dusk);
      for (const k of JOBS3) { const on = !!(w.jobs || {})[k]; if (b.jobs[k]) b.jobs[k].g.visible = on; if (b.before[k]) b.before[k].visible = !on; }
      if (!AHUY) { AHUY = DIN.mesh('din_ahuy', 'white', 'big'); AHUY.scale.setScalar(1.25); b.root.add(AHUY); }
      AHUY.position.set(sp.ahuy.x, 2.4, sp.ahuy.z); AHUY.rotation.set(0, 0.3, w.ahuy ? 0.32 : 0);
      if (b.crowd && b.crowd[0]) b.crowd[0].on = w.ahuy ? 0 : 1;
      if (b.crowd && b.crowd[1]) b.crowd[1].on = w.cicadas ? 0.25 : 1;
      openDoor(b, !!w.ahuy);
      sparrows(b).forEach(s0 => { s0.g.visible = !!w.ahuy; });
    }
  }
  function openDoor(b, on) { if (!b.door) return; b.door.rotation.y = on ? -1.35 : 0; b.doorS.x = on ? 1e5 : MER.PADS.azoteas.x - 26; b.doorS.z = on ? 1e5 : MER.PADS.azoteas.z - 19; }
  // sparrows: on the birdhouses once the bird-scarer is quiet (they hop)
  function sparrows(b) {
    if (SPARROWS) return SPARROWS;
    const ball = new THREE.SphereGeometry(1, 10, 7), cone = new THREE.ConeGeometry(1, 1, 8);
    SPARROWS = [[-6, 3.05, 2.92], [-5.55, 2.45, 3.05], [-6.4, 1.85, 3.0]].map(([x, y, z], i) => {
      const g = new THREE.Group(); g.position.set(x, y, z); b.root.add(g);
      const body = new THREE.Mesh(ball, TK.toon('#8a6a4a')); body.scale.set(0.13, 0.11, 0.18); body.position.y = 0.1; g.add(body);
      const head = new THREE.Mesh(ball, TK.toon('#6b4a32')); head.scale.setScalar(0.085); head.position.set(0, 0.2, 0.1); g.add(head);
      const beak = new THREE.Mesh(cone, TK.toon('#e8a33a')); beak.scale.set(0.025, 0.06, 0.025); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.19, 0.19); g.add(beak);
      return { g, home: { x, y, z }, ph: i * 1.9 };
    });
    return SPARROWS;
  }
  // the bird: {mimo}'s shape in blue, a gold gem (noon's, where {mimo}'s is dawn's teal), in a whirl of the words it has heard
  function birdOf(b) {
    if (BIRD) return BIRD;
    const m = ACTORS.mimo(), MAP = { fbf1df: '#7fb0ea', fffaf2: '#cfe4ff', ff9b88: '#ffc48a' };
    // (its blue glows a little: at dusk, in the orange light, it still reads blue)
    m.root.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.material.isMeshBasicMaterial) return; const to = MAP[o.material.color.getHexString()]; if (!to) return; const mt = TK.toon(to).clone(); mt.emissive = new THREE.Color(to).multiplyScalar(0.42); o.material = mt; });
    m.gem.material = new THREE.MeshToonMaterial({ color: '#f2c94c', emissive: new THREE.Color('#a8780e'), gradientMap: TK.grad });
    m.glow.material = m.glow.material.clone(); m.glow.material.color.set('#ffe27a'); m.glow.material.opacity = 0.7;
    const g = new THREE.Group(); g.add(m.root); m.root.scale.setScalar(1.1); b.root.add(g); g.visible = false;
    const l = lang(), words = ['vo.1', 'vo.2', 'vd.2', 'vd.3', 'vo.3', 'eu.phone1'].map(k => plainT(X().line(k, l).t).replace(/^[«“"…\s]+|[»”"…\s]+$/g, '').slice(0, 26));
    const scraps = words.map((t, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: MERB.signTex(t, { w: 2.6, h: 0.55, px: 320, bg: ['#fff3a0', '#ffd0e8', '#c8f4ff'][i % 3] }), transparent: true, depthWrite: false })); s.scale.set(2.0, 0.42, 1); g.add(s); return { s, ph: i / words.length * Math.PI * 2, r: 1.7 + (i % 2) * 0.5, y: 0.4 + (i % 3) * 0.35 }; });
    BIRD = { g, m, scraps, spin: 1 };
    return BIRD;
  }
  // ------------------------------------------------------------ Camelia's flower stall: the key; up to the roofs
  async function stall() {
    const w = w3(), ca = P['viejo:camelia']; if (!ca) return;
    MER.lock(true); MER.shot([-16.6, 2.6, 7.0], [-21.8, 1.3, 4.4], 0.8);
    if (!w.morning) { await MER.say(ca, 'ca.hi'); MER.lock(false); return; }
    if (!w.key) {
      const r = await MER.talk('camelia', ca); if (!r || r.quit) { MER.lock(false); return; }
      w.key = true; S().noaWith = true; MER.save(); tickQ();
      MER.lock(false);
      await upToRoofs();
      return;
    }
    await MER.say(ca, w.ahuy ? 'ca.chat' : 'ca.hi');
    MER.lock(false);
  }
  async function upToRoofs() {
    await UI.fade(1, 420); MER.go('azoteas', 'arrive'); cast5('azoteas'); await UI.fade(0, 420);
    if (!w3().roof) await roofsArrive();
  }
  async function downToPlaza() { if (DUSK.on) DUSK.on = false; await UI.fade(1, 420); MER.go('viejo', 'stairOut'); await UI.fade(0, 420); }
  // ------------------------------------------------------------ the roofs: what happened to the gardens; the causes, for Noa
  async function roofsArrive() {
    const w = w3(), ca = P['azoteas:cameliaRoof'], ir = P['azoteas:iris']; if (!ca) return;
    MER.lock(true);
    MER.shot([-14, 6.5, 30], [-14, 1.5, 6], 1.0);
    await MER.say(ca, 'ca.1'); await MER.say(ca, 'ca.2');
    if (ir) await MER.say(ir, 'ir.1');
    const N = MERS.noa();
    if (N) await MER.say(N, 'noa.r1');
    await MER.say(ca, 'ca.3'); await MER.say(ca, 'ca.4');
    if (N) await MER.say(N, 'noa.r2');
    w.roof = true; MER.save(); tickQ();
    MER.lock(false);
    await causes();
  }
  async function causes() {
    const w = w3(); if (w.cause) return;
    const N = MERS.noa() || P['azoteas:cameliaRoof'];
    MER.lock(true);
    const r = await MER.talk('causas', N); if (!r || r.quit) { MER.lock(false); return; }
    w.cause = true; MER.save(); tickQ();
    MER.lock(true);
    const ir = P['azoteas:iris']; if (ir) await MER.say(ir, 'ir.2');
    MER.lock(false); MER.think('think.chich', 5); await MER.wait(0.8);
    await cicadas();
  }
  async function cicadas() {
    const w = w3(); if (w.cicadas || !w.cause) return;
    const r = await DIN.battle('tejado');
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    w.cicadas = true; const b = MER.BUILT.azoteas; if (b && b.crowd[1]) b.crowd[1].on = 0.25; MER.save(); tickQ();
    MER.lock(true);
    const ir = P['azoteas:iris']; if (ir) { MER.shot([-6, 3.0, 13], [-10, 1.3, 8], 0.8); await MER.say(ir, 'ir.3'); }
    MER.lock(false);
  }
  // ------------------------------------------------------------ Iris's three jobs: what each one is for («para que»)
  async function job(k) {
    const w = w3(), ir = P['azoteas:iris'], b = MER.BUILT.azoteas, sp = b.spots; if (!ir || (w.jobs || {})[k]) return;
    MER.lock(true);
    const p0 = MER.PADS.azoteas; MER.place(ir, { x: sp[k].x + 1.6, z: sp[k].z + 0.8, yaw: -Math.PI / 2 }); MER.faceTo(ir, p0.x + sp[k].x, p0.z + sp[k].z);
    MER.shot([sp[k].x + 3.4, 3.0, sp[k].z + 4.2], [sp[k].x, 1.2, sp[k].z], 0.8);
    const r = await MER.talk('iris', ir, { only: [k] }); if (!r || r.quit) { MER.lock(false); return; }
    (w.jobs = w.jobs || {})[k] = true; MER.save(); tickQ();
    snd('chime'); if (b.jobs[k]) b.jobs[k].g.visible = true; if (b.before[k]) b.before[k].visible = false;
    try { G.w3d.fx.sparkle(p0.x + sp[k].x, p0.y + 1.4, p0.z + sp[k].z, 16); } catch (e) { /* */ }
    coins(4);
    MER.lock(false);
    if (jobsDone()) await ahuyScene();
  }
  // ------------------------------------------------------------ the sparrows come… and el Ahuyentador drives them off
  async function ahuyScene() {
    const w = w3(), b = MER.BUILT.azoteas, sp = b.spots, ir = P['azoteas:iris'], ca = P['azoteas:cameliaRoof']; if (w.ahuy) return;
    MER.lock(true);
    const birds = sparrows(b);
    if (ir && !w.ahuyMet) {
      MER.shot([-1, 3.4, 9], [-6, 2.2, 2.8], 0.9); await MER.say(ir, 'ir.4');
      birds.forEach(s0 => { s0.g.visible = true; }); snd('chirp'); await MER.wait(1.2);
    }
    MER.shot([-6, 6, 2], [sp.ahuy.x, 3.8, sp.ahuy.z], 0.8);
    const p0 = MER.PADS.azoteas, au = { api: { x: p0.x + sp.ahuy.x, y: p0.y + 6.4, z: p0.z + sp.ahuy.z, top: 0.4, name: plainT(X().pick(X().NAMES.ahuy, lang())) } };
    if (b.crowd[0]) b.crowd[0].on = 1; snd('wrong');
    const flee = STORY.tween(1.6, k => birds.forEach((s0, i) => { s0.g.position.set(s0.home.x + k * (8 + i * 3), s0.home.y + k * (6 + i), s0.home.z - k * 10); }));
    await MER.say(au, 'ahuy.1', { whole: true }); await flee;
    birds.forEach(s0 => { s0.g.visible = false; s0.g.position.set(s0.home.x, s0.home.y, s0.home.z); });
    if (ca) await MER.say(ca, 'ca.5');
    w.ahuyMet = true; MER.save();
    MER.think('think.ahuy', 6); await MER.wait(1.0);
    MER.lock(false);
    const r = await DIN.fight([{ kind: 'din_ahuy', color: 'white', size: 'big', hp: 24 }, { kind: 'din_chich', color: 'green', hp: 5 }, { kind: 'din_chich', color: 'yellow', hp: 5 }], { boss: 'din_ahuy' });
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    w.ahuy = true; MER.save(); tickQ();
    cast5('azoteas');
    MER.lock(true);
    MER.shot([-4, 3.6, 8], [-6, 2.4, 2.9], 0.9);
    birds.forEach(s0 => { s0.g.visible = true; }); snd('chirp');
    if (ca) await MER.say(ca, 'ca.6');
    if (ir) await MER.say(ir, 'ir.5');
    MER.lock(false);
  }
  // ------------------------------------------------------------ the greenhouse
  async function green() {
    const w = w3(), b = MER.BUILT.azoteas, sp = b.spots; if (w.green || !w.ahuy) return;
    MER.lock(true);
    MER.shot([sp.green.x + 1.5, 4.8, sp.green.z + 3.5], [sp.inGreen.x, 3.0, sp.inGreen.z], 0.9);
    await MER.card(X().CARDS.green);
    try { snd('chirp'); G.sim.mimoSay('!!', 1.6); G.sim.mimo.glow = 1; } catch (e) { /* */ }
    MER.think('think.green', 5); await MER.wait(1.2);
    const N = MERS.noa(), ca = P['azoteas:cameliaRoof'];
    if (N) await MER.say(N, 'noa.g1');
    if (ca) await MER.say(ca, 'ca.7');
    w.green = true; MER.save(); tickQ();
    MER.lock(false);
  }
  // ------------------------------------------------------------ dusk: the bird
  async function duskScene() {
    const w = w3(), b = MER.BUILT.azoteas, sp = b.spots; if (w.dusk || !w.green) return;
    MER.lock(true);
    await UI.fade(1, 700);
    DUSK.on = true; MER.go('azoteas', 'tower', { quiet: true });
    const ca = P['azoteas:cameliaRoof']; if (ca) MER.place(ca, { x: 31.4, z: -21.8, yaw: Math.PI * 1.25 });
    await MER.card(enCard('At dusk', 'w3.dusk'));
    await UI.fade(0, 700);
    const bird = birdOf(b), p0 = MER.PADS.azoteas;
    const from = { x: sp.dome.x - 6, y: 24, z: sp.dome.z + 10 }, to = { x: sp.tank.x, y: sp.tank.y, z: sp.tank.z };     // (it lands on the water tank)
    MER.shot([sp.tower.x - 2.5, 7.2, sp.tower.z + 6.5], [to.x + 8, 10, to.z - 18], 1.2);
    await MER.wait(0.8);
    bird.g.visible = true; bird.spin = 1.4; snd('wrong');
    const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
    await STORY.tween(3.4, k => { const e = ease(k); bird.g.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + Math.sin(k * 9) * 0.3, from.z + (to.z - from.z) * e); bird.g.rotation.y = Math.atan2(sp.tower.x - bird.g.position.x, sp.tower.z - bird.g.position.z); });
    MER.shot([sp.tower.x - 1.2, 6.4, sp.tower.z + 3.8], [to.x, to.y + 0.4, to.z], 0.9);
    const voice = { api: { x: p0.x + to.x, y: p0.y + to.y + 1.0, z: p0.z + to.z, top: 0.3, name: plainT(X().line('bird.name', lang()).t) || '…' } };
    for (const k of ['vd.1', 'vd.2', 'vd.3']) await MER.say(voice, k, { whole: true });
    // {mimo} calls out; it answers with {mimo}'s own chirp
    try { snd('chirp'); G.sim.mimoSay('!!', 1.6); G.sim.mimo.look = { x: voice.api.x, z: voice.api.z }; G.sim.mimo.glow = 1; } catch (e) { /* */ }
    await MER.wait(1.1); bird.spin = 0.25;
    try { snd('chirp'); } catch (e) { /* */ }
    MER.think('think.d0', 5); await MER.wait(1.8);
    // the city's noise swells; the whirl spins up, and it flies home to the dome
    bird.spin = 3.2; snd('wrong');
    await STORY.tween(2.8, k => { const e = ease(k); bird.g.position.set(to.x + (from.x - to.x) * e, to.y + (from.y - to.y) * e, to.z + (from.z - to.z) * e); });
    bird.g.visible = false;
    try { G.sim.mimo.look = null; } catch (e) { /* */ }
    const N = MERS.noa();
    MER.shot([sp.tower.x + 3.5, 6.4, sp.tower.z + 4.5], [sp.tower.x, 5.0, sp.tower.z], 0.8);
    if (N) await MER.say(N, 'noa.d1');
    MER.think('think.d1', 5); await MER.wait(1.0);
    if (ca) await MER.say(ca, 'ca.8');
    w.dusk = true; MER.save(); tickQ();
    cast5('azoteas');
    MER.lock(false);
  }
  // ------------------------------------------------------------ Don Celestino (mer_scenes.js's pet shop asks celesNow first)
  const celesNow = () => !!(G && W3(G.state).dusk);
  async function celesScene() {
    const w = w3(), c = P['centro:celes']; if (!c) return;
    MER.lock(true); MER.shot([-3, 2.6, -6.5], [-7.4, 1.2, -4.0], 0.9);
    if (w.celes) { await MER.say(c, 'cel.chat2'); MER.lock(false); return; }
    const r = await MER.talk('celes2', c); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    const N = MERS.noa();
    await MER.say(c, 'cel.r1'); await MER.say(c, 'cel.r2'); await MER.you('you.cel2');
    await MER.say(c, 'cel.r3'); if (N) await MER.say(N, 'noa.c1'); await MER.say(c, 'cel.r4');
    MER.think('think.c1', 7); await MER.wait(1.0);
    w.celes = true; S().noaWith = false; MER.save(); tickQ(); snd('chest');
    MER.lock(false);
  }
  // ------------------------------------------------------------ the side quests: tutoring Iván (mer_scenes.js's Iván asks ivanNow first),
  // Noa's column, Santi's second drawing
  const ivanNow = () => !!(G && W3(G.state).cause && (G.state.ch5 || {}).tutor);
  async function ivanScene() {
    const s = w3s(), iv = P['uni:ivan']; if (!iv) return;
    MER.lock(true); MER.shot([21.5, 2.4, -20.5], [18.2, 1.2, -24.6], 0.8);
    if (!s.ivan2) { await MER.say(iv, 'ivan.h1'); const r = await MER.talk('ivan2', iv); if (r && !r.quit) { s.ivan2 = true; coins(15); MER.save(); tickQ(); } }
    else await MER.say(iv, 'ivan.h2');
    MER.lock(false);
  }
  const paperName = () => plainT(X().pick(X().NAMES.paper, lang()));
  async function column() {
    const s = w3s(); if (s.col) return;
    const l = lang(), b = 4, L2 = k => { const x = X().line(k, l); return [x.t, x.en]; }, N = P['piso:noaPiso'];
    MER.lock(true); if (N) await MER.say(N, 'noa.col'); MER.lock(false);
    const pts = (X().COL3 || {})[l] || X().COL3.es;
    const lt = { band: b, min: 30, max: 130, points: pts.map(x => ({ want: x.want })) };
    const look = (X().CAST.noa || {}).look, boss = { name: plainT(X().name('noa', l)), look, role: paperName() };
    const card = `<h4>📰 ${LIFEUI.tl(X().line('col.title', l).t)}</h4>`;
    const task = { kind: 'write', who: boss, lines: [LIFE.line(L2('noa.col'))].filter(Boolean), board: card + `<p>${LIFEUI.tl(X().line('col.board', l).t)}</p>`, min: lt.min, max: lt.max,
      goal: X().en('col.goal', l).replace('{min}', lt.min).replace('{max}', lt.max), points: ['col.p1', 'col.p2', 'col.p3'].map((k, i) => ({ t: LIFE.line(L2(k)), starter: LIFE.line(L2(['col.s1', 'col.s2', 'col.s3'][i])) })), model: LIFE.line(L2('col.model')),
      check: text => MAIL.checkPoints(text, lt), count: MAIL.countWords,
      grade(text, go = {}) {
        const g = MAIL.grade(lt, text, { model: !!go.model });
        // (a cause and a purpose, on top of the writing grade: a missing one is a B at best, both a C)
        const issues = [], tips = [];
        for (const k of ['cause', 'purp']) {
          let v = null; try { v = X().NEED[k][l](text); } catch (e) { v = null; }
          if (v && (v.sev === 'miss' || v.sev === 'err')) { issues.push(k); tips.push((v.sev === 'err' && v.tip) || (X().NEED_TIP[k] || {})[l] || ''); }
        }
        const cap = issues.length >= 2 ? 'C' : issues.length === 1 ? 'B' : null, ORD = 'SABCD', worse = (a, c) => (c && ORD.indexOf(c) > ORD.indexOf(a) ? c : a);
        const grade = g.zero ? g.grade : worse(g.grade, cap);
        const out = { grade, score: (g.score || 0) / 12.5, points: g.points, fixed: g.fixed, tips: tips.concat(g.tips || []).filter(Boolean).slice(0, 4), zero: g.zero || '', words: g.words };
        if (!go.test && !g.zero) {
          try { DICT.log('write', b, out.score, 3); } catch (e) { /* */ }
          try { JOBS._.saveNews({ id: 'mer.col', outlet: 'mer', outletName: paperName }, { title: L2('col.title') }, b, text, { grade, score: out.score }); } catch (e) { console.error('[w3] saveNews', e); }
          s.col = grade; MER.save();
        }
        return out;
      } };
    await LIFEUI.shift({ title: `📰 ${paperName()}`, sub: X().en('col.goal', l).replace('{min}', lt.min).replace('{max}', lt.max), band: b, tasks: [task] });
    if (!s.col) return;
    coins(15); tickQ();
    MER.lock(true); if (N) await MER.say(N, 'noa.colDone'); MER.lock(false);
  }
  async function santiScene() {
    const s = w3s(), sa = P['azoteas:santiRoof']; if (!sa) return;
    MER.lock(true); MER.shot([-15.5, 2.8, 18], [-19, 1.0, 14.6], 0.8);
    if (!s.santi2) {
      await MER.say(sa, 'san2.hi'); await MER.card(X().CARDS.santiDraw2);
      try { snd('chirp'); G.sim.mimoSay('!!', 1.4); } catch (e) { /* */ }
      const r = await MER.talk('santi2', sa); if (r && !r.quit) { s.santi2 = true; coins(5); MER.save(); tickQ(); }
    } else await MER.say(sa, 'san2.chat');
    MER.lock(false);
  }
  // ------------------------------------------------------------ the noise on the old center's pads
  DIN.group('tejado', { pad: 'azoteas', x: -20, z: 10, story: true, hp: 6, foes: [{ kind: 'din_chich', color: 'green' }, { kind: 'din_chich', color: 'yellow' }, { color: 'red' }], show: s => !!(s.w3 && s.w3.cause && !s.w3.cicadas) });
  DIN.group('tejado2', { pad: 'azoteas', x: 24, z: 4, foes: [{ kind: 'din_chich', color: 'red' }, { kind: 'din_chich', color: 'blue' }], show: s => !!(s.w3 && s.w3.ahuy) });
  DIN.group('plazaV', { pad: 'viejo', x: -4, z: 15, foes: [{ color: 'yellow' }, { color: 'blue' }, { kind: 'din_chis', color: 'red' }], show: s => !!(s.w3 && s.w3.arr) });
  // ------------------------------------------------------------ what you can press E on
  MER.items('viejo', () => {
    const w = w3(), b = MER.BUILT.viejo, sp = b.spots, out = [];
    out.push({ x: sp.stall.x, z: sp.stall.z, r: 2.0, label: w.morning && !w.key ? 'Talk (the roof key)' : 'Talk', run: () => run(stall) });
    if (w.key) out.push({ x: sp.stair.x, z: sp.stair.z, r: 1.9, label: 'Go up: the rooftop gardens', run: () => run(upToRoofs) });
    return out;
  });
  MER.items('azoteas', () => {
    const w = w3(), b = MER.BUILT.azoteas, sp = b.spots, out = [], p0 = MER.PADS.azoteas, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    out.push({ x: sp.hut.x, z: sp.hut.z, r: 1.8, label: 'Go down to the plaza', run: () => run(downToPlaza) });
    const N = MERS.noa(); if (N && w.roof && !w.cause) out.push(Object.assign(at(N), { r: 2.2, label: 'Talk (explain it to {noa})', run: () => run(causes) }));
    if (w.cause && !w.cicadas) out.push({ x: -20, z: 12.6, r: 3.2, label: 'Face the cicadas', run: () => run(cicadas) });
    if (w.cicadas) for (const k of JOBS3) if (!(w.jobs || {})[k]) out.push({ x: sp[k].x, z: sp[k].z, r: 2.0, label: JOBL[k], run: () => run(() => job(k)) });
    if (jobsDone() && !w.ahuy) out.push({ x: sp.ahuyFace.x, z: sp.ahuyFace.z, r: 3.2, label: 'Face ' + plainT(X().pick(X().NAMES.ahuy, lang())), run: () => run(ahuyScene) });
    if (w.ahuy && !w.green) out.push({ x: sp.green.x, z: sp.green.z, r: 2.2, label: 'Look inside the greenhouse', run: () => run(green) });
    if (w.green && !w.dusk) out.push({ x: sp.tower.x, z: sp.tower.z, r: 2.4, label: 'Wait for dusk', run: () => run(duskScene) });
    const ca = P['azoteas:cameliaRoof']; if (ca && ca.g.visible) out.push(Object.assign(at(ca), { r: 1.8, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(ca, w.ahuy ? 'ca.chat' : 'ca.2'); MER.lock(false); }) }));
    const ir = P['azoteas:iris']; if (ir && ir.g.visible && (!w.cicadas || jobsDone())) out.push(Object.assign(at(ir), { r: 1.8, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(ir, w.ahuy ? 'ir.chat' : w.cicadas ? 'ir.4' : 'ir.1'); MER.lock(false); }) }));
    const sa = P['azoteas:santiRoof']; if (sa && sa.g.visible) out.push(Object.assign(at(sa), { r: 1.8, label: w3s().santi2 ? 'Talk' : 'Look at the drawing', run: () => run(santiScene) }));
    return out;
  });
  MER.items('piso', () => {
    const w = w3(), b = MER.BUILT.piso, sp = b.spots;
    return w.ahuy && !w3s().col ? [{ x: sp.desk.x, z: sp.desk.z, r: 1.8, label: 'Write {noa}’s column (her desk)', run: () => run(column) }] : [];
  });
  // ------------------------------------------------------------ every frame: the roofs' things move
  let wasPad = null;
  MER.tick((dt, t, pad) => {
    if (pad !== wasPad) { wasPad = pad; cast5(pad); if (pad !== 'azoteas' && DUSK.on) DUSK.on = false; }
    if (pad === 'azoteas') {
      const w = w3();
      if (AHUY) AHUY.rotation.z = w.ahuy ? 0.32 : Math.sin(t * 34) * 0.025;
      if (SPARROWS && w.ahuy) SPARROWS.forEach(s0 => { const k = (Math.sin(t * 2.2 + s0.ph) + 1) / 2; s0.g.position.y = s0.home.y + (k > 0.92 ? (k - 0.92) * 2 : 0); s0.g.rotation.y = Math.sin(t * 0.9 + s0.ph) * 0.8; });
      if (BIRD && BIRD.g.visible) BIRD.scraps.forEach((p, i) => { const a = t * BIRD.spin + p.ph; p.s.position.set(Math.cos(a) * p.r, p.y + Math.sin(t * 3 + i) * 0.2, Math.sin(a) * p.r); });
      // (dusk: the light warms and dims)
      if (DUSK.on) { try { const sc = G.w3d.scene, hemi = sc.children.find(o => o.isHemisphereLight), sun = sc.children.find(o => o.isDirectionalLight); if (hemi) { hemi.intensity = 0.42; hemi.color.set('#ffc9a0'); hemi.groundColor.set('#6a4a6a'); } if (sun) { sun.intensity = 0.55; sun.color.set('#ffa060'); } } catch (e) { /* */ } }
    }
  });
  // ------------------------------------------------------------ the steps (after wave 2's last, «Meridiana is yours (for now)»)
  const STEPS = [
    { c5: 'w3msg', text: 'Go home: {noa} found a room', why: '{noa}’s message: she found a room for rent in {viejo}, and she wants you to make the call.', done: s => !!W3(s).home, target: T3('casa', 0, 0, '{mimo} heads for home.') },
    { c5: 'w3call', text: 'Call the landlady (formally, on the phone)', why: 'The ad says: call {eugenia}. She’s always in a hurry, so be clear and polite: «{usted}».', done: s => !!W3(s).call, target: T3('casa', -6.5, -5.6, '{mimo} looks at the phone.') },
    { c5: 'w3view', text: 'The viewing: {vencejo}, in {viejo} (tram line 2)', why: 'Five o’clock sharp. Ring the bell at {vencejo}, on the west side of the plaza.', done: s => !!W3(s).view, target: T3('viejo', -24.6, -4, '{mimo} trots to {vencejo}’s door.') },
    { c5: 'w3lease', text: 'The lease: explain it to {noa}, and fix what doesn’t match the ad', why: 'Deposit, guarantor, utilities… and one clause that doesn’t match the ad. Ask {eugenia} to change it, politely: {condEx}.', done: s => !!W3(s).clause, target: T3('piso', 1.2, -2.6, '{mimo} looks at {eugenia} and her papers.') },
    { c5: 'w3bank', text: 'The bank on the plaza: interpret for Dad, {noa}’s guarantor', why: 'Dad has had an account at {bank} for twelve years. He’ll be {noa}’s guarantor («{guarantor}»), if you do the talking.', done: s => !!W3(s).bank, target: T3('viejo', 23.6, -4.8, '{mimo} points at the bank’s counter.') },
    { c5: 'w3sign', text: 'Sign the lease with {eugenia}, on the plaza', why: 'The bank’s letter is ready. {eugenia} is waiting by the bandstand, on the phone as usual.', done: s => !!W3(s).sign, target: T3('viejo', -12, -8, '{mimo} points at {eugenia} by the bandstand.') },
    { c5: 'w3night', text: '{noa}’s first night at {vencejo}', why: '{noa} has her keys. Go up to her room: five floors, no elevator.', done: s => !!W3(s).morning, target: T3('piso', -1, -1, '{mimo} trots up the stairs to {noa}’s room.') },
    { c5: 'w3key', text: 'The roof key: {camelia}’s flower stall, on the plaza', why: '{eugenia} left the roof key with {camelia}. Ask her for it, formally, and say why you want to go up.', done: s => !!W3(s).key, target: T3('viejo', -19.4, 6.0, '{mimo} sniffs the flowers at the stall.') },
    { c5: 'w3roof', text: 'The rooftop gardens: why did everything bloom early?', why: '{noa} thinks the noise did it. {camelia} says no. Explain it to {noa}, in order: {causeEx}.', done: s => !!W3(s).cause, target: T3('azoteas', -16.4, 16.4, '{mimo} looks at {noa} between the planters.') },
    { c5: 'w3chich', text: 'The cicadas in the planters: say it another way', why: '{iris} says the cicadas never shut up in this heat. While one buzzes, nobody hears your orders about the others: quiet it first.', done: s => !!W3(s).cicadas, target: T3('azoteas', -20, 12.6, '{mimo} growls at the buzzing planters.') },
    { c5: 'w3jobs', text: 'Help {iris}: three jobs, and what each one is for', why: 'The birdhouses, the shade cloth, the rain barrel. For each one, say what it’s for: {purpEx}{purpMood}.', done: s => jobsDone(W3(s)),
      target: () => { const w = w3(), k = JOBS3.find(j => !(w.jobs || {})[j]) || 'nest', b = MER.BUILT.azoteas, sp = b && b.spots; return sp ? T3('azoteas', sp[k].x, sp[k].z, '{mimo} points at the next job.')() : T3('azoteas', 0, 0, '')(); } },
    { c5: 'w3ahuy', text: 'The noise on {eugenia}’s roof: {ahuy}', why: 'It scares every bird away, and it won’t stop for nothing: give each order a reason, {purpEx}.', done: s => !!W3(s).ahuy, target: T3('azoteas', -13, -13.6, '{mimo} growls at the pole on {eugenia}’s roof.') },
    { c5: 'w3green', text: '{eugenia}’s greenhouse: what’s inside?', why: 'The door is open for the first time in months.', done: s => !!W3(s).green, target: T3('azoteas', -26, -17.4, '{mimo} sniffs at the greenhouse door.') },
    { c5: 'w3dusk', text: 'Wait for dusk by the water tank', why: '{camelia}: «If it’s a bird, it comes out at dusk.» From the water tank’s deck you can see the whole center.', done: s => !!W3(s).dusk, target: T3('azoteas', 27.6, -23.4, '{mimo} climbs to the water tank’s deck.') },
    { c5: 'w3celes', text: 'Tell {celes} what you saw ({pet})', why: 'A small blue bird, just like {mimo}, that repeats everything. {celes} said there were two eggs…', done: s => !!W3(s).celes, target: T3('centro', -7.4, -4.0, '{mimo} pulls you toward the old pet shop.') },
    { c5: 'more3', text: 'Meridiana is yours (for now)', why: 'The voice that repeats is {mimo}’s sibling, born in the dome of the {cityhall}. {eugenia} took its egg and never had time to talk to it. Soon the city council meets about «the rooftop ghost»… Until then: help on the roofs, look in on {noa}’s new room, and listen.', done: () => false, target: () => null, hint: '{mimo} looks up at the dome.' },
  ];
  const STORY_L = [
    { when: s => !!W3(s).sign, text: '{noa} found a room at the top of {vencejo}, in the old center. You called the landlady, read the lease, and interpreted for Dad at the bank: he’s {noa}’s guarantor now, and he said his first words in {langName}.' },
    { when: s => !!W3(s).dusk, text: 'On the rooftop gardens you explained to {noa} why everything bloomed early, quieted {ahuy}, and found a nest and a blue eggshell in {eugenia}’s greenhouse. At dusk, a small blue bird flew out of a whirl of echoes: just like {mimo}.' },
    { when: s => !!W3(s).celes, text: '{celes} told you the truth: both eggs came from the last echo-bird nest, in the dome of the {cityhall}. The other one went to {eugenia}, who never had time to talk to it. It has been calling from the dome ever since.' },
  ];
  const SIDES = [
    { id: 'mer.tap', kind: 'side', title: 'The dripping tap', giver: '{aitana}, Meridiana', started: s => !!W3(s).sign,
      steps: [{ text: 'Call the plumber about the kitchen tap (formally)', why: '{aitana}: the tap drips day and night, and {eugenia} never sent anyone. The plumber’s number is on the fridge.', done: s => !!W3S(s).tap, target: T3('piso', 5.2, -1.4, '{mimo} looks at {aitana} by the kitchen.') }] },
    { id: 'mer.bill', kind: 'side', title: 'The electricity bill', giver: '{aitana}, Meridiana', started: s => !!W3S(s).tap,
      steps: [{ text: 'Split the bill with {aitana}, and propose a way to save', why: 'Half each, then one idea so that the next bill is lower: {purpEx}.', done: s => !!W3S(s).bill, target: T3('piso', 5.2, -1.4, '{mimo} looks at {aitana} by the kitchen.') }] },
    { id: 'mer.ivan2', kind: 'side', title: 'Tutoring {ivan}: the heat island', giver: '{ivan}, Meridiana', started: s => !!(W3(s).cause && st(s).tutor),
      steps: [{ text: 'Explain to {ivan} why cities are hotter (cause, then effect)', why: 'His environment exam is tomorrow: {causeEx}.', done: s => !!W3S(s).ivan2, target: T3('uni', 18.2, -23.6, '{mimo} points at the science building.') }] },
    { id: 'mer.col', kind: 'side', title: '{noa}’s column: the rooftops', giver: '{noa}, Meridiana', started: s => !!W3(s).ahuy,
      steps: [{ text: 'Write {noa}’s column with her (her desk)', why: 'Why did the rooftops bloom early? The real cause, what the noise did, and what the gardeners are doing ({purpEx}).', done: s => !!W3S(s).col, target: T3('piso', -5.0, 3.2, '{mimo} looks at {noa}’s desk.') }] },
    { id: 'mer.santi2', kind: 'side', title: '{santi}’s second drawing', giver: '{santi}, Meridiana', started: s => !!W3(s).dusk,
      steps: [{ text: 'Look at {santi}’s new drawing on the roofs', why: 'He wants to know why the voice repeats everything: {causeEx}.', done: s => !!W3S(s).santi2, target: T3('azoteas', -19, 14.6, '{mimo} spots {santi} by the planters.') }] },
  ];
  const st = s => s.ch5 || {};
  const SLOT = /\{(?!mimo\})[A-Za-z]+(?::[A-Za-z0-9.]+)?\}/;
  const slots = (o, ...fs) => { for (const f of fs) { const raw = o[f]; if (typeof raw === 'string' && SLOT.test(raw)) Object.defineProperty(o, f, { get: () => X().q(raw, lang()), enumerable: true, configurable: true }); } return o; };
  STEPS.forEach(s0 => slots(s0, 'text', 'why', 'hint')); STORY_L.forEach(s0 => slots(s0, 'text'));
  SIDES.forEach(sd => { slots(sd, 'title', 'giver'); sd.steps.forEach(s0 => slots(s0, 'text', 'why')); });
  function hookQuests() {
    const more2 = (typeof MERP !== 'undefined' && MERP && MERP.STEPS || []).find(s0 => s0.c5 === 'more2');
    if (more2 && !more2._w3) { more2._w3 = true; more2.done = s => !!(s.ch5 && s.ch5.w3 && s.ch5.w3.msg); more2._fdone = more2.done; }
    STEPS.forEach(s0 => { if (!s0._fdone) s0._fdone = s0.done; });
    const put = list => { if (!list || !more2) return; const i = list.indexOf(more2); if (i < 0 || list.some(s0 => s0.c5 === 'w3msg')) return; list.splice(i + 1, 0, ...STEPS); };
    try { if (typeof CH4 !== 'undefined' && CH4.FINALE) put(CH4.FINALE); } catch (e) { /* */ }
    try {
      const main = QUESTS.LIST.find(q => q.id === 'main');
      STORY_L.forEach(x => { x._w3 = true; });
      const addOnce = list => { if (list) for (const x of STORY_L) if (!list.includes(x)) list.push(x); };
      if (typeof CH4 !== 'undefined' && CH4.FINALE_STORY) addOnce(CH4.FINALE_STORY);
      if (main) {
        put(main.steps);
        // (chapter4.js addCh4 copies the finale's story into the main quest's once: before it has, the copy brings these along; after,
        // they go in directly. Either way, once each: a story entry pushed twice showed twice in the journal, waves 2 and 3 alike)
        if (main.story && (main.steps.some(x => x.ch4) || typeof CH4 === 'undefined' || !CH4.FINALE_STORY)) addOnce(main.story);
        if (main.story) for (let i = main.story.length - 1; i >= 0; i--) if (main.story.indexOf(main.story[i]) !== i) main.story.splice(i, 1);
      }
      for (const q of SIDES) if (!QUESTS.LIST.some(x => x.id === q.id)) QUESTS.LIST.push(q);
    } catch (e) { console.error('[mer] w3 quests', e); }
  }
  hookQuests();
  // ------------------------------------------------------------ test seeds (?ch5=room…done3a): wave 2 done, then further on
  const SEEDS = ['room', 'call3', 'view', 'lease', 'bank', 'night', 'roof', 'para', 'ahuy', 'dusk', 'celes', 'done3a'];
  const seed0 = MER.seed;
  MER.seed = which => {
    if (!SEEDS.includes(which)) return seed0(which);
    seed0('done2');
    const s = S(), i = SEEDS.indexOf(which), w = (s.w3 = {}); s.w3s = {};
    s.stopsOpen = s.stopsOpen || {};
    w.msg = true;
    if (i >= 1) { w.home = true; }
    if (i >= 2) { w.call = true; s.noaWith = true; s.stopsOpen.viejo = true; }
    if (i >= 3) { w.arr = true; w.view = true; }
    if (i >= 4) { w.lease = true; w.clause = true; s.dadWith = true; }
    if (i >= 5) { w.bank = true; w.sign = true; s.dadWith = false; s.noaWith = false; }
    if (i >= 6) { w.night = true; w.vm = 'A'; w.morning = true; }
    if (i >= 7) { w.key = true; w.roof = true; w.cause = true; w.cicadas = true; s.noaWith = true; }
    if (i >= 8) { w.jobs = { nest: true, shade: true, rain: true }; w.ahuyMet = true; }
    if (i >= 9) { w.ahuy = true; w.green = true; }
    if (i >= 10) { w.dusk = true; }
    if (i >= 11) { w.celes = true; s.noaWith = false; }
    MER.save();
    const at = { room: ['centro', 'home'], call3: ['casa', 'door'], view: ['viejo', 'stop'], lease: ['piso', { x: 0, z: 1.6, yaw: Math.PI }], bank: ['viejo', { x: 18, z: -4.4, yaw: Math.PI / 2 }], night: ['viejo', 'out'],
      roof: ['viejo', 'stall'], para: ['azoteas', { x: -12, z: 12, yaw: Math.PI }], ahuy: ['azoteas', { x: -13, z: -11, yaw: Math.PI }], dusk: ['azoteas', 'deck'], celes: ['centro', { x: -5, z: -4.5, yaw: Math.PI / 2 }], done3a: ['centro', 'home'] }[which];
    if (at) MER.go(at[0], at[1]);
    tickQ();
    return which;
  };
  function init(game) { G = game; hookQuests(); }
  MER.INITS.push(init);
  return { STEPS, SIDES, STORY_L, cast5, stall, upToRoofs, downToPlaza, roofsArrive, causes, cicadas, job, ahuyScene, green, duskScene, celesNow, celesScene, ivanNow, ivanScene, column, santiScene, birdOf, sparrows, T3, SEEDS, jobsDone };
})();
