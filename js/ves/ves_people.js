'use strict';
// Vespera's people (wave 4, W-B1; catchup/vespera_bible.md §3): the seven hosts of its quest lines (js/ves/ves_hosts.js, VESQ) standing at
// their HOME spots as FIN.person rigs (VES.person), with the bible's looks, their names in the save's language (QLINE.HOSTS[id].name).
// The old guide meets your first evening train on the station's platform, then stands at his pier once he's rowed you in.
// Their Talk («Talk»): the first time, a one-line hello (VESTXT.HELLO) and they count as met (QLINE.HOSTS[id].meet); then a menu of their
// quest rows (QLINE.rows: chapters, errands, replays; the guide's has zh.vtown1 / ja.vtown1), the errands to the spot they stand on, and
// «Chat» (an idle line: whole in the language, EN on request, 🔊). With nothing to offer, the idle line straight away.
// Part 2 (W-B2; the bible's §10.4): six more, out from v.p2 on (VES.flag('p2')): the lantern maker, the boatwright, the musician and the
// herbalist (ja: the town doctor) on the craft street, the stage master on the old town's bank by the water stage, the teahouse keeper
// behind her counter. A look may differ by language (LOOK_L: the herbalist's robe, the doctor's white coat); small things FIN.person
// doesn't draw (a brush behind an ear, headphones, a fan) are added to the rig (DECO). The menu puts what's next first and the
// replays last; a host with two acts (the old guide) keeps the act not begun yet out of the way while the other is still going.
//   VESP.LOOK[id] · VESP.rig(id, pad) · VESP.talk(id, rig) · VESP.nameOf(id) · VESP.PART2 · VESP.tidy(id, rows)
const VESP = (() => {
  if (typeof VES === 'undefined' || !VES || typeof VESQ === 'undefined' || !VESQ || typeof QLINE === 'undefined') return null;
  // ------------------------------------------------------------ the looks (FIN.person's options; the bible's people)
  const LOOK = {
    // 78, the old guide, an ex-boatman: white hair and beard, a straw hat with an indigo band, his indigo jacket, a cane for the back
    'v.guide': { skin: '#e6c2a0', hair: '#ece8e0', hairdo: 'bald', stache: true, beard: true, hair2: '#f1eee8', hat: 'straw', hatColor: '#34477e', dress: '#45558a', sleeve: '#45558a', prop: 'cane', h: 0.94 },
    // 10, his granddaughter: pigtails with orange ribbons, her notebook
    'v.kid': { kid: true, skin: '#f0cfae', hair: '#2b2235', hairdo: 'tails', ribbon: '#ff8a3c', dress: '#e2683f', vest: '#f6e7c8', prop: 'book', h: 0.8 },
    // about 50, the innkeeper: a bun, a plum dress, an apron (always folding something)
    'v.inn': { skin: '#efc8a4', hair: '#3a2a2a', hairdo: 'bun', dress: '#7a3c5c', apron: '#f2e6d0', h: 0.98 },
    // about 30, the cook: a white headband, his stall's apron, broad
    'v.cook': { skin: '#e0b089', hair: '#2a2222', hat: 'band', hatColor: '#f4f1ea', dress: '#c8553d', apron: '#f4efe6', wide: 1.1, h: 1.04 },
    // about 45, the market's head: glasses, a navy suit, her clipboard
    'v.head': { skin: '#edc6a0', hair: '#2f2630', hairdo: 'bun', glasses: true, dress: '#2f3f66', vest: '#5a6f9a', prop: 'book', h: 1.0 },
    // about 60, the ferryman: weathered, a gray moustache, a straw hat with a green band
    'v.ferry': { skin: '#c99a70', hair: '#8a8580', stache: true, hair2: '#9a948c', hat: 'straw', hatColor: '#2f6a4a', dress: '#2f5a5a', sleeve: '#2f5a5a', h: 1.02 },
    // about 24, the streamer: a purple cap, a pink jacket, her phone
    'v.stream': { skin: '#f2d2b4', hair: '#5a3a6a', hat: 'cap', hatColor: '#7a4fc0', dress: '#e86aa0', vest: '#2fb8a8', prop: 'phone', h: 0.96 },
    // ---------------------------------------------------------- part 2 (W-B2)
    // about 70, the last lantern maker: thin white hair, round glasses, a slate work jacket, a paint-spotted apron (DECO: the spots, a
    // brush behind his ear)
    'v.lantern': { skin: '#e8c6a2', hair: '#dcd8d0', hairdo: 'bald', glasses: true, dress: '#4f5d6e', sleeve: '#4f5d6e', apron: '#e9dcc0', h: 0.93 },
    // about 40, the boatwright: strong, a teal headscarf, sleeves rolled up (bare forearms), a rust work shirt (DECO: a pencil behind her ear)
    'v.boat': { skin: '#d9a77c', hair: '#3a2a26', hat: 'scarf', hatColor: '#3f7a8a', dress: '#9a5a36', sleeve: '#d9a77c', wide: 1.12, h: 1.0 },
    // about 72, the stage master, an old actor: white hair and moustache, a long plum gown, a red scarf flung round, his cane (DECO: the
    // water stage's keys at his hip)
    'v.stage': { skin: '#ecc8a6', hair: '#f0ece6', stache: true, hair2: '#f4f0ea', robe: '#45305e', sleeve: '#45305e', shawl: '#c9443a', prop: 'cane', h: 0.97 },
    // about 22, the musician: a dark top bun, a bright orange hoodie (DECO: its hood, the headphones round her neck)
    'v.music': { skin: '#f0cca8', hair: '#2a1f2e', hairdo: 'bun', dress: '#ff7a36', sleeve: '#ff7a36', h: 0.95 },
    // about 78, the teahouse keeper: a white bun, a sage jacket, a lilac shawl (DECO zh: her folding fan; ja: a stack of story cards)
    'v.tea': { skin: '#efd0b4', hair: '#e8e3dc', hairdo: 'bun', dress: '#5a7462', sleeve: '#5a7462', shawl: '#a8809a', h: 0.88 },
    // about 40, the herbalist (zh) / the town doctor (ja): neat dark hair; the look is per language (LOOK_L)
    'v.herb': { skin: '#e9c49e', hair: '#1f1a22', dress: '#33505e', sleeve: '#33505e', h: 1.0 },
  };
  // (per language: zh Doctor Wen in a long dark-teal herbalist's jacket; ja Dr. Hamano in a white coat over a blue shirt, a stethoscope;
  // ja Yae-san holds her paper-theater cards)
  const LOOK_L = {
    'v.herb': { zh: { robe: '#2f4a58', sleeve: '#2f4a58' }, ja: { dress: '#f2f2ee', sleeve: '#f2f2ee', vest: '#7a9ac0' } },
    'v.tea': { ja: { prop: 'book' } },
  };
  const lookOf = id => { const l = VES.lang(), o = LOOK_L[id] && LOOK_L[id][l]; return o ? Object.assign({}, LOOK[id], o) : LOOK[id]; };
  Object.assign(VES.LOOKS, LOOK);
  const PART2 = ['v.lantern', 'v.boat', 'v.stage', 'v.music', 'v.tea', 'v.herb'];
  // ------------------------------------------------------------ the small things on a rig (FIN's kit: the game's toon look and ink), in the
  // rig's own frame (facing +z, the head's middle at y 1.18)
  const FAN = typeof THREE !== 'undefined' ? new THREE.CylinderGeometry(1, 1, 1, 12, 1, false, -Math.PI / 2, Math.PI) : null;
  const HY = 1.18;
  const DECO = {
    'v.lantern': (k, G0) => {
      k.rod([0.29, HY + 0.1, -0.14], [0.295, HY + 0.06, 0.13], 0.018, '#c9a25a', 0.006);
      k.add(G0.ball6, 0.296, HY + 0.055, 0.155, 0.026, 0.026, 0.045, '#2b2235', { ink: 0 });
      for (const [x, y, c] of [[-0.08, 0.5, '#d8402f'], [0.07, 0.38, '#3f6fb0'], [0.1, 0.55, '#e8b830'], [-0.06, 0.32, '#5f9a4a']]) k.add(G0.ball6, x, y, 0.355, 0.03, 0.03, 0.012, c, { ink: 0 });
    },
    'v.boat': (k, G0) => {
      k.rod([0.292, HY - 0.005, -0.12], [0.298, HY - 0.035, 0.13], 0.014, '#e8b830', 0.006);
      k.add(G0.ball6, 0.299, HY - 0.038, 0.15, 0.012, 0.012, 0.024, '#3a3036', { ink: 0 });
    },
    'v.stage': (k, G0) => {
      k.add(G0.torus, -0.395, 0.45, 0.1, 0.05, 0.05, 0.05, '#d9b25a', { ink: 0, ry: Math.PI / 2 });
      for (const [dy, dz] of [[-0.075, 0.12], [-0.065, 0.075]]) k.box(-0.4, 0.45 + dy, dz, 0.015, 0.08, 0.025, '#c9a24a', { ink: 0 });
    },
    'v.music': (k, G0) => {
      k.add(G0.sphere, 0, 0.9, -0.17, 0.2, 0.13, 0.12, '#ff7a36', { ink: 0.008 });
      k.add(G0.torus, 0, 0.885, 0.02, 0.205, 0.205, 0.205, '#2b2b35', { rx: Math.PI / 2, ink: 0 });
      for (const s of [-1, 1]) k.add(G0.ball6, s * 0.2, 0.86, 0.07, 0.06, 0.075, 0.075, '#ff4f9a', { ink: 0.006 });
    },
    'v.tea': (k, G0, l) => {
      if (l !== 'zh' || !FAN) return;
      k.add(FAN, 0.34, 0.56, 0.28, 0.17, 0.015, 0.17, '#f2d6a0', { rx: -Math.PI / 2, ry: 0.3, ink: 0.006 });
      k.add(G0.ball6, 0.34, 0.56, 0.292, 0.025, 0.025, 0.015, '#8a3a2e', { ink: 0 });
    },
    'v.herb': (k, G0, l) => {
      if (l !== 'ja') return;
      k.add(G0.torus, 0, 0.885, 0.02, 0.205, 0.205, 0.205, '#4a4a56', { rx: Math.PI / 2, ink: 0 });
      for (const s of [-1, 1]) k.rod([s * 0.1, 0.885, 0.18], [s * 0.05, 0.68, 0.37], 0.012, '#4a4a56', 0);
      k.add(G0.ball6, 0, 0.645, 0.38, 0.045, 0.045, 0.018, '#c8ccd4', { ink: 0.004 });
    },
  };
  function deco(id, P) {
    const fn = DECO[id]; if (!fn || !P || !P.body || typeof FIN === 'undefined' || !FIN.Kit || !FIN.KG) return;
    try { const k = FIN.Kit(); fn(k, FIN.KG, VES.lang()); if (k.n) k.build(P.body); } catch (e) { console.error('[ves] deco', id, e); }
  }
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const nameOf = id => VES.hostName(id);
  const X = () => VESTXT;
  // where a host stands on a pad: at its spot (a pier's host a step to the side of it, out of the ferry's way), facing as the spot does
  function standAt(b, key) {
    const s = b.spots[key]; if (!s) return null;
    const yaw = s.yaw !== undefined ? s.yaw : 0; let x = s.x, z = s.z;
    if (key === 'pier') { x += Math.cos(yaw) * 1.6; z -= Math.sin(yaw) * 1.6; }
    return { x, z, yaw };
  }
  const RIGS = {};
  const rig = (id, pad) => RIGS[id + '@' + pad] || null;
  function make(id, padId, at, o = {}) {
    const P = VES.person(id, padId, at, Object.assign({ key: o.key || id, host: id, look: lookOf(id), name: () => nameOf(id) }, o));
    if (P) { RIGS[id + '@' + padId] = P; if (!P._deco) { P._deco = true; deco(id, P); } }
    return P;
  }
  const p2 = () => { try { return !!VES.flag('p2'); } catch (e) { return false; } };
  // a pad's first build: its hosts (part 2's six out of sight until v.p2) (and the guide's second place, the station's platform, for your
  // first evening)
  VES.onBuild((padId, b) => {
    for (const [id, home] of Object.entries(VESQ.HOME)) {
      const [pd, key] = home.split('.'); if (pd !== padId || rig(id, padId)) continue;
      const at = standAt(b, key); if (at) make(id, padId, at, PART2.includes(id) ? { hidden: !p2() } : {});
    }
    // (on the platform, a few steps toward the gate: he hurries over when your first train's in, ves_train.js)
    if (padId === 'station' && !rig('v.guide', 'station')) {
      const a = standAt(b, 'platform'), g0 = b.spots.gate; let at = a;
      if (a && g0) { const d = Math.hypot(g0.x - a.x, g0.z - a.z) || 1, k = Math.min(1, 7 / d); at = { x: a.x + (g0.x - a.x) * k, z: a.z + (g0.z - a.z) * k, yaw: Math.atan2(a.x - g0.x, a.z - g0.z) }; }
      if (at) make('v.guide', 'station', at, { key: 'v.guide@station', hidden: true });
    }
  });
  // who's out: the guide on the platform until he's rowed you in, at his pier after (never while a scene or a ride holds the stage)
  VES.tick(() => {
    if (VES.busy) return;
    const st = VES.S(), a = rig('v.guide', 'station'), b = rig('v.guide', 'old');
    if (a && a.g.visible !== !st.rowed) VES.show(a, !st.rowed);
    if (b && b.g.visible !== !!st.rowed) VES.show(b, !!st.rowed);
    // (part 2's six: out from v.p2 on; a chapter that stages them itself (QLINE.busy) is left alone)
    if (QLINE.busy) return;
    const on = p2();
    for (const id of PART2) for (const [k, P] of Object.entries(RIGS)) if (k.startsWith(id + '@') && (P.g.visible !== false) !== on) VES.show(P, on);
  });
  // ------------------------------------------------------------ the Talk
  const lock = on => VES.lock(on);
  async function idle(id, P) {
    const st = VES.S(), said = st.said || (st.said = {}), keys = X().IDLE[id] || [];
    if (!keys.length) return;
    const n = said[id] || 0; said[id] = n + 1;
    await VES.say(P, keys[n % keys.length]);
  }
  // a two-shot from your side (future_scenes.js's way: between you and them, up and off to one side), on the side nearer the pad's
  // middle, so it stays inside a room (and the host isn't hidden behind you, e.g. Auntie Jian behind her counter)
  function frame2(P) {
    const g = G(), Y = g.sim.you, a = P.api, p = VES.PADS[P.pad] || a;
    const dx = a.x - Y.x, dz = a.z - Y.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, mx = (a.x + Y.x) / 2, mz = (a.z + Y.z) / 2;
    const c = k => ({ x: mx - ux * 3.0 + uz * k * 2.2, z: mz - uz * 3.0 - ux * k * 2.2 });
    const A = c(1), B = c(-1), cp = Math.hypot(A.x - p.x, A.z - p.z) <= Math.hypot(B.x - p.x, B.z - p.z) ? A : B, y = a.y || 0;
    g.cam.override = { pos: new THREE.Vector3(cp.x, y + 2.6, cp.z), look: new THREE.Vector3(mx, y + 1.2, mz), dur: 0.7 };
  }
  // the menu's order: what's next first (an errand's step, a chapter to play, an errand to run), then what's locked (it says why), the
  // replays last. A host with two acts (the old guide: vtown1, then vtown2 from v.p2 on): the act not begun yet keeps its locked row out
  // of the way while the other act still has something next, so there's one row to follow
  const RANK = { resume: 0, play: 1, errand: 2, locked: 3, replay: 4 };
  const qlOf = r => (r && r.value && r.value.ql) || {};
  function tidy(id, rows) {
    const g = G(), s = g && g.state, l = VES.lang(), q = (s && s.ql && s.ql[l]) || {};
    const own = r => { const ln = qlOf(r).line, L = ln && QLINE.line ? QLINE.line(ln) : null; return !!L && L.host === id; };
    const begun = ln => { const L = q[ln]; return !!(L && (L.cur || (L.ch && Object.keys(L.ch).length))); };
    const next = r => own(r) && (['resume', 'play', 'errand'].includes(qlOf(r).kind) || (qlOf(r).kind === 'locked' && begun(qlOf(r).line)));
    const keep = rows.filter(r => !(own(r) && qlOf(r).kind === 'locked' && !begun(qlOf(r).line) && rows.some(o => o !== r && qlOf(o).line !== qlOf(r).line && next(o))));
    return keep.map((r, i) => [r, i]).sort((a, b) => ((RANK[qlOf(a[0]).kind] ?? 5) - (RANK[qlOf(b[0]).kind] ?? 5)) || a[1] - b[1]).map(x => x[0]);
  }
  async function talk(id, P) {
    if (VES.busy) return; VES.busy = true;
    const g = G(), s = g && g.state, H = QLINE.HOSTS[id];
    try {
      if (!s || !H) return;
      lock(true);
      const Y = g.sim.you; VES.faceTo(P, Y.x, Y.z); frame2(P);
      let hello = false;
      if (!H.met(s)) { hello = true; await VES.say(P, X().HELLO[id]); H.meet(s); VES.save(); try { QUESTS.tick(); } catch (e) { /* */ } }
      // their rows: the errands to where they stand, then their lines' chapters, errands and replays
      const errs = VES.errandsAt(P.pad, P).map(e => ({ label: e.label, sub: e.why, value: { run: e.run } }));
      let rows = []; try { rows = tidy(id, QLINE.rows(id) || []); } catch (e) { rows = []; }
      const opts = errs.concat(rows);
      if (!opts.length) { if (!hello) await idle(id, P); return; }
      const pick = await UI.choose(nameOf(id), opts.concat([{ label: 'Chat', sub: 'a word or two', value: 'chat' }]));
      lock(false);
      if (pick === 'chat') { lock(true); frame2(P); await idle(id, P); }
      else if (pick && typeof pick.run === 'function') { P.api.talking = false; await pick.run(); try { QUESTS.tick(); } catch (e) { /* */ } }
    } catch (e) { console.error('[ves] talk', e); } finally { lock(false); VES.busy = false; P.api.talking = false; }
  }
  // the «Talk» prompts: every host standing on the pad you're on (who: 'ves:…', so no other module's talk hook takes it; a reach of 2.6 m:
  // some stand behind a counter or a stall)
  for (const pad of Object.keys(VES.PADS)) VES.items(pad, () => {
    const out = [];
    for (const [k, P] of Object.entries(RIGS)) {
      if (P.pad !== pad || P.g.visible === false) continue;
      const id = k.split('@')[0];
      out.push({ x: P.g.position.x, z: P.g.position.z, r: 2.6, label: 'Talk', who: 'ves:' + id, p: P.api, run: () => talk(id, P) });
    }
    return out;
  });
  return { LOOK, LOOK_L, lookOf, PART2, RIGS, rig, talk, tidy, idle, nameOf, standAt };
})();
