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
// Part 3 (W-B3; the bible's §11.4): six more, out from p3 on (VES.flag('p3')): the gatekeeper at his hut and the water engineer at the
// tunnel's mouth (the hill), the fisher on her bank and the dragon boat captain at the boat shed (the hill too), the mayor at the town hall
// and the reporter on the old stone bridge (the old town). The old guide's three acts: the ones not begun stay out of the way, and his
// replays share one row once there are two or more. The town comes out (CROWDS): townsfolk on the bridges and banks once the river is up
// (riverUp), a festival crowd in the old town and the market while it's dressed for the festival (festival): merged extras, two draw
// calls a group, placed around the pads' spots clear of walls, water, signs, spots and hosts; a few of them have a word for you (Talk).
//   VESP.LOOK[id] · VESP.rig(id, pad) · VESP.talk(id, rig) · VESP.nameOf(id) · VESP.PART2 · VESP.PART3 · VESP.tidy(id, rows) ·
//   VESP.CROWDS · VESP.crowd(key) (its { root, members } on the pad's build) · VESP.frame2(rig)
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
    // ---------------------------------------------------------- part 3 (W-B3; the bible's §11.4)
    // about 76, the gatekeeper: tall and thin, bald with a white fringe, a dark green fisherman's raincoat (DECO: bushy white eyebrows, its
    // collar, the ring of big iron keys at his belt)
    'v.keeper': { skin: '#d4a67e', hair: '#ebe7e0', hairdo: 'bald', dress: '#3c5449', sleeve: '#3c5449', wide: 0.9, h: 1.08 },
    // about 30, the water engineer from Meridiana: a white hard hat, the bureau's blue jacket, a yellow safety vest (DECO: the hat's ridge,
    // her tablet, the tape measure clipped to her belt)
    'v.eng': { skin: '#f0cba6', hair: '#2a2230', hat: 'cap', hatColor: '#f3f1ea', dress: '#2f5f8f', sleeve: '#2f5f8f', vest: '#f2c94a', h: 0.97 },
    // about 60, the mayor: gray hair, glasses, a gray suit over a white shirt, a folder of forms (DECO: a red tie; at the festival, his sash)
    'v.mayor': { skin: '#e9c39f', hair: '#8e8882', glasses: true, dress: '#4a5060', sleeve: '#4a5060', vest: '#efe9dd', prop: 'book', wide: 1.1, h: 0.98 },
    // about 35, the reporter from the Noon Paper: a khaki jacket, her notebook (DECO: the camera on its strap)
    'v.reporter': { skin: '#efc9a4', hair: '#3a2a28', hairdo: 'bun', dress: '#b49a6c', sleeve: '#b49a6c', vest: '#f4efe6', prop: 'book', h: 0.98 },
    // about 50, the last river fisher: sun-browned, a straw hat with a blue band, a light work shirt, olive waders up to the chest (DECO: a
    // towel round her neck)
    'v.fisher': { skin: '#b9875c', hair: '#3a2a26', hat: 'straw', hatColor: '#3f6f8a', dress: '#4e5a3c', sleeve: '#d9c7a0', vest: '#55623f', wide: 1.08, h: 1.0 },
    // about 19, the dragon boat captain: a red headband, the team's red shirt, bare arms (DECO: the team's gold mark, his paddle)
    'v.dragon': { skin: '#e3b48c', hair: '#1f1a22', hat: 'band', hatColor: '#d6352c', dress: '#d6352c', sleeve: '#e3b48c', wide: 1.05, h: 1.04 },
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
    // ---------------------------------------------------------- part 3 (W-B3)
    // the gatekeeper: bushy white eyebrows, the raincoat's turned-up collar, the ring of big iron keys at his left hip
    'v.keeper': (k, G0) => {
      for (const s of [-1, 1]) k.add(G0.ball6, s * 0.105, HY + 0.088, 0.236, 0.078, 0.034, 0.036, '#f4f0ea', { ink: 0.004, rz: s * 0.2 });
      k.add(G0.torus, 0, 0.905, 0, 0.19, 0.19, 0.34, '#33493f', { rx: Math.PI / 2, ink: 0.008 });
      k.add(G0.torus, -0.31, 0.45, 0.12, 0.07, 0.07, 0.07, '#6e6e76', { ry: Math.PI / 2, ink: 0 });
      for (const [dz, rz] of [[0.07, 0.25], [0.12, -0.12], [0.17, 0.4]]) {
        k.box(-0.31, 0.33, dz, 0.022, 0.15, 0.022, '#55555e', { ink: 0, rx: rz });
        k.box(-0.31, 0.26, dz + 0.01, 0.02, 0.035, 0.05, '#55555e', { ink: 0 });
      }
    },
    // the water engineer: her hard hat's ridge, the tablet in her right hand (its screen lit), the tape measure clipped to her belt
    'v.eng': (k, G0) => {
      k.box(0, HY + 0.3, -0.01, 0.05, 0.05, 0.3, '#e2dfd6', { ink: 0.004 });
      k.box(0.3, 0.62, 0.27, 0.22, 0.3, 0.025, '#2b2b35', { ink: 0.006, rx: -0.5 });
      k.box(0.3, 0.62, 0.283, 0.19, 0.26, 0.01, '#8ac4e0', { ink: 0, rx: -0.5 });
      k.box(-0.3, 0.45, 0.15, 0.1, 0.1, 0.05, '#f2c94a', { ink: 0.005 });
      k.add(G0.ball6, -0.3, 0.45, 0.18, 0.028, 0.028, 0.01, '#9aa0ad', { ink: 0 });
    },
    // the mayor: a red tie on his white shirt front (his festival sash is its own piece: SASH)
    'v.mayor': (k, G0) => {
      k.box(0, 0.66, 0.37, 0.05, 0.2, 0.02, '#b8322a', { ink: 0.004, rx: -0.12 });
      k.add(G0.ball6, 0, 0.77, 0.355, 0.03, 0.025, 0.02, '#b8322a', { ink: 0 });
    },
    // the reporter: her camera on its strap (across from the left shoulder), its lens
    'v.reporter': (k, G0) => {
      k.add(G0.torus, 0, 0.64, 0.02, 0.3, 0.3, 0.12, '#2b2b35', { rx: Math.PI / 2, ry: Math.PI - 0.7, ink: 0 });
      k.box(0.08, 0.57, 0.4, 0.2, 0.13, 0.08, '#2b2b35', { ink: 0.005 });
      k.add(G0.cyl, 0.08, 0.565, 0.46, 0.05, 0.06, 0.05, '#4a4a56', { rx: Math.PI / 2, ink: 0.004 });
      k.add(G0.ball6, 0.08, 0.565, 0.492, 0.034, 0.034, 0.01, '#8ac4e0', { ink: 0 });
    },
    // the fisher: a towel round her neck, its ends down her front
    'v.fisher': (k, G0) => {
      k.add(G0.torus, 0, 0.9, 0.01, 0.2, 0.2, 0.3, '#ece6d6', { rx: Math.PI / 2, ink: 0.006 });
      for (const s of [-1, 1]) k.box(s * 0.1, 0.78, 0.21, 0.07, 0.2, 0.03, '#ece6d6', { ink: 0.004, rx: -0.25 });
    },
    // the dragon boat captain: the team's gold mark on his shirt, his paddle upright at his side, blade down by his foot
    'v.dragon': (k, G0) => {
      k.add(G0.ball6, 0, 0.66, 0.33, 0.07, 0.07, 0.015, '#f2c14e', { ink: 0.004 });
      k.rod([0.38, 0.06, 0.2], [0.38, 1.24, 0.2], 0.022, '#b07a48', 0.006);
      k.box(0.38, 0.21, 0.2, 0.13, 0.36, 0.025, '#c9443a', { ink: 0.006 });
      k.box(0.38, 1.27, 0.2, 0.11, 0.06, 0.045, '#2b2235', { ink: 0 });
    },
  };
  // (the mayor's festival sash, red with a gold edge, across from his right shoulder: shown while the town's dressed for the festival)
  const SASH = (k, G0) => {
    k.add(G0.torus, 0, 0.64, 0.02, 0.35, 0.35, 0.16, '#d6352c', { rx: Math.PI / 2, ry: Math.PI - 0.72, ink: 0.006 });
    k.add(G0.ball6, -0.17, 0.5, 0.33, 0.06, 0.06, 0.02, '#f2c14e', { ink: 0.004 });
  };
  function deco(id, P) {
    const fn = DECO[id]; if (!fn || !P || !P.body || typeof FIN === 'undefined' || !FIN.Kit || !FIN.KG) return;
    try { const k = FIN.Kit(); fn(k, FIN.KG, VES.lang()); if (k.n) k.build(P.body); } catch (e) { console.error('[ves] deco', id, e); }
    // (the mayor's sash: a piece of its own, shown with the festival)
    if (id === 'v.mayor') try { const k = FIN.Kit(), g = new THREE.Group(); SASH(k, FIN.KG); k.build(g); g.visible = false; P.body.add(g); P.sash = g; } catch (e) { console.error('[ves] sash', e); }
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
    // (talks: a host with a Talk, who takes the errands to the spot they stand on into it; other modules' extras don't)
    if (P) { RIGS[id + '@' + padId] = P; P.talks = true; if (!P._deco) { P._deco = true; deco(id, P); } }
    return P;
  }
  const p2 = () => { try { return !!VES.flag('p2'); } catch (e) { return false; } };
  const p3 = () => { try { return !!VES.flag('p3'); } catch (e) { return false; } };
  const PART3 = ['v.keeper', 'v.eng', 'v.mayor', 'v.reporter', 'v.fisher', 'v.dragon'];
  const outNow = id => (PART2.includes(id) ? p2() : PART3.includes(id) ? p3() : true);
  // a pad's first build: its hosts (part 2's six out of sight until v.p2, part 3's until p3) (and the guide's second place, the station's
  // platform, for your first evening)
  VES.onBuild((padId, b) => {
    for (const [id, home] of Object.entries(VESQ.HOME)) {
      const [pd, key] = home.split('.'); if (pd !== padId || rig(id, padId)) continue;
      const at = standAt(b, key); if (at) make(id, padId, at, PART2.includes(id) || PART3.includes(id) ? { hidden: !outNow(id) } : {});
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
    // (part 2's six: out from v.p2 on; part 3's six from p3; a chapter that stages them itself (QLINE.busy) is left alone)
    if (QLINE.busy) return;
    const on = p2(), on3 = p3();
    for (const id of PART2) for (const [k, P] of Object.entries(RIGS)) if (k.startsWith(id + '@') && (P.g.visible !== false) !== on) VES.show(P, on);
    for (const id of PART3) for (const [k, P] of Object.entries(RIGS)) if (k.startsWith(id + '@') && (P.g.visible !== false) !== on3) VES.show(P, on3);
    // (the mayor's sash, while the town's dressed for the festival)
    const m = rig('v.mayor', 'old'); if (m && m.sash) { const f = !!VES.flag('festival'); if (m.sash.visible !== f) m.sash.visible = f; }
  });
  // ------------------------------------------------------------ the Talk
  const lock = on => VES.lock(on);
  async function idle(id, P) {
    // (part 3: the lines for the story so far: the river up, the festival, the keeper's lantern; VESTXT.idleNow)
    const st = VES.S(), said = st.said || (st.said = {}), keys = (X().idleNow ? X().idleNow(id, n => VES.flag(n)) : X().IDLE[id]) || [];
    if (!keys.length) return;
    // (each story state counts its own chats, so the first after the news is the new line: said['v.guide@riverUp'])
    const sk = X().idleState ? X().idleState(id, n => VES.flag(n)) : '', ck = sk ? id + '@' + sk : id;
    const n = said[ck] || 0; said[ck] = n + 1;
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
    const sorted = keep.map((r, i) => [r, i]).sort((a, b) => ((RANK[qlOf(a[0]).kind] ?? 5) - (RANK[qlOf(b[0]).kind] ?? 5)) || a[1] - b[1]).map(x => x[0]);
    // (part 3: the old guide's three acts: their replays share one row once there are two or more, which story first, then its chapter)
    const reps = sorted.filter(r => own(r) && qlOf(r).kind === 'replay');
    if (reps.length < 2) return sorted;
    const one = { label: 'A chapter again', sub: `practice: ${reps.length} stories; your best letter is kept`, value: { ql: { kind: 'replay', line: null, merged: reps.length },
      run: async () => { const pick = await UI.choose(nameOf(id), reps.map(r => ({ label: r.label, sub: r.sub, value: r.value }))); if (pick && typeof pick.run === 'function') await pick.run(); } } };
    return sorted.filter(r => !reps.includes(r)).concat([one]);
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
  // ------------------------------------------------------------ part 3: the town comes out (CROWDS). Each group is one merged kit (FIN.Kit:
  // a mesh and its ink hull) made the first time it's wanted on the pad you're on, plus a few who'll talk (rigs of their own: they turn
  // to you). Never solid (no path is ever blocked); placed around the pad's spots by a seeded draw, clear of the spots, the signs, the
  // hosts, the walls, stalls and water (the build's solids), each other and the pad's edge. Made again when the pad is.
  const fl = n => { try { return !!VES.flag(n); } catch (e) { return false; } };
  const festDone = () => { try { const s = G() && G().state, l = VES.lang(), L = s && s.ql && s.ql[l] && s.ql[l][l + '.vtown3']; return !!(L && L.ch && L.ch[5]); } catch (e) { return false; } };
  const CROWDS = {
    'old.river': { pad: 'old', on: () => fl('riverUp') && !fl('festival'), n: 9, talk: 3, near: ['bridge', 'willow', 'pier', 'stage', 'well'], looks: 'folk' },
    'old.fest': { pad: 'old', on: () => fl('festival'), n: 16, talk: 4, near: ['lanterngate', 'stage', 'bridge', 'hall', 'pier', 'teahouse', 'shrine', 'willow'], looks: 'fest' },
    'market.river': { pad: 'market', on: () => fl('riverUp') && !fl('festival'), n: 4, talk: 1, near: ['pier', 'bench', 'lamp'], looks: 'folk' },
    'market.fest': { pad: 'market', on: () => fl('festival'), n: 12, talk: 3, near: ['gate', 'stall', 'board', 'table', 'pier', 'lamp', 'bench'], looks: 'fest' },
    'craft.river': { pad: 'craft', on: () => fl('riverUp'), n: 4, talk: 1, near: ['slip', 'pier', 'bench', 'rack'], looks: 'folk' },
  };
  // (original townsfolk; the festival's visitors carry lanterns, baskets, a phone)
  const FOLK = [
    { skin: '#f0cfae', hair: '#2b2235', hairdo: 'bun', dress: '#4f7a9a', sleeve: '#4f7a9a', h: 0.97 },
    { skin: '#e0b089', hair: '#1f1a22', hat: 'flat', hatColor: '#5a4a3a', dress: '#6a7a4a', sleeve: '#6a7a4a', wide: 1.06, h: 1.02 },
    { skin: '#c99a70', hair: '#d8d2c8', hairdo: 'bald', stache: true, hair2: '#e4dfd6', dress: '#7a5a4a', sleeve: '#7a5a4a', prop: 'cane', h: 0.94 },
    { kid: true, skin: '#f2d2b4', hair: '#3a2a28', hairdo: 'tails', ribbon: '#4fb0e0', dress: '#e85a7a', h: 0.78 },
    { skin: '#efc8a4', hair: '#5a3a2a', dress: '#a8643c', sleeve: '#a8643c', apron: '#f2e6d0', h: 0.98 },
    { skin: '#d9a77c', hair: '#2a2222', hat: 'cap', hatColor: '#3f7a8a', dress: '#e2b23e', sleeve: '#e2b23e', h: 1.0 },
    { skin: '#f0cca8', hair: '#8a5a3a', hairdo: 'braids', dress: '#6f5aa8', sleeve: '#6f5aa8', vest: '#f4efe6', h: 0.96 },
    { skin: '#e8c6a2', hair: '#2f2630', glasses: true, dress: '#33505e', sleeve: '#33505e', prop: 'book', h: 1.0 },
    { kid: true, skin: '#e3b48c', hair: '#1f1a22', hat: 'cap', hatColor: '#d6352c', dress: '#2fb8a8', h: 0.76 },
    { skin: '#ecc8a6', hair: '#ece8e0', hairdo: 'bun', dress: '#5a7462', sleeve: '#5a7462', shawl: '#c9443a', h: 0.9 },
  ];
  const FEST = [
    { skin: '#f2d2b4', hair: '#3a2a28', hat: 'straw', hatColor: '#e05a4b', dress: '#f4efe6', sleeve: '#f4efe6', prop: 'basket', h: 0.98 },
    { skin: '#e0b089', hair: '#2a2222', dress: '#c8553d', sleeve: '#c8553d', prop: 'lantern', h: 1.0 },
    { kid: true, skin: '#f0cfae', hair: '#2b2235', hairdo: 'tails', ribbon: '#ff8a3c', dress: '#f2c14e', prop: 'lantern', h: 0.78 },
    { skin: '#d9a77c', hair: '#5a3a6a', hat: 'beret', hatColor: '#7a4fa0', dress: '#2f5a5a', sleeve: '#2f5a5a', prop: 'phone', h: 0.96 },
    { skin: '#c99a70', hair: '#1f1a22', hat: 'band', hatColor: '#d6352c', dress: '#d6352c', sleeve: '#c99a70', wide: 1.05, h: 1.03 },
    { skin: '#efc9a4', hair: '#e8e3dc', hairdo: 'bun', dress: '#7a3c5c', sleeve: '#7a3c5c', shawl: '#f2c14e', prop: 'lantern', h: 0.9 },
  ].concat(FOLK.slice(0, 6));
  const MADE = {};             // key → { b (the build it's in), g (the merged group), talkers: [rigs], at: [places] }
  const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hashS = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1; };
  // the places: around the anchor spots, 2–6 m out, facing the anchor more or less (pad coordinates; y the ground there)
  function placesFor(key, def, b) {
    const p = VES.PADS[def.pad], wk = b.walk || [-p.w / 2 + 2, p.w / 2 - 2, -p.d / 2 + 2, p.d / 2 - 2], R = rnd(hashS(key));
    const anchors = def.near.map(k => b.spots[k]).filter(Boolean); if (!anchors.length) return [];
    const avoid = [];
    for (const s of Object.values(b.spots)) avoid.push([s.x, s.z, 1.8]);
    for (const s of b.signs || []) avoid.push([s.x, s.z, 2.0]);
    for (const home of Object.values(VESQ.HOME)) { const [pd, k] = home.split('.'); if (pd !== def.pad) continue; const a = standAt(b, k); if (a) avoid.push([a.x, a.z, 1.7]); }
    const out = [];
    for (let t = 0; out.length < def.n && t < def.n * 80; t++) {
      const a = anchors[t % anchors.length], ang = R() * Math.PI * 2, d = 2 + R() * 4, x = a.x + Math.sin(ang) * d, z = a.z + Math.cos(ang) * d;
      if (x < wk[0] + 0.6 || x > wk[1] - 0.6 || z < wk[2] + 0.6 || z > wk[3] - 0.6) continue;
      if (avoid.some(([ax, az, r]) => Math.hypot(x - ax, z - az) < r) || out.some(o => Math.hypot(x - o.x, z - o.z) < 1.15)) continue;
      const wx = p.x + x, wz = p.z + z; let qx = wx, qz = wz;
      for (const c of b.solids || []) { if (Math.abs(wx - c.x) > 16 || Math.abs(wz - c.z) > 16) continue; [qx, qz] = VES._.pushOne(c, qx, qz, 0.45); }
      if (Math.hypot(qx - wx, qz - wz) > 1e-3) continue;                 // (in a wall, a stall, the water)
      const y = b.ground ? b.ground(x, z) : 0; if (!Number.isFinite(y) || y < -0.5) continue;
      out.push({ x, z, y, yaw: Math.atan2(a.x - x, a.z - z) + (R() - 0.5) * 0.9 });
    }
    return out;
  }
  // what a talker says (the story so far: after the festival's night, the festival, the river up) and who they are
  const poolNow = () => (festDone() ? X().CROWD.after : fl('festival') ? X().CROWD.fest : X().CROWD.river) || [];
  const lineOf = (key, i) => { const pool = poolNow(); return pool.length ? pool[(i + hashS(key)) % pool.length] : null; };
  const whoOf = k => plainT(X().pick(X().NAMES[(X().CROWD_WHO || {})[k] || 'folk'] || {}, VES.lang()));
  const plainT = s => VES.plainT(s);
  function make3(key) {
    const def = CROWDS[key], b = VES.BUILT[def.pad]; if (!b || typeof FIN === 'undefined' || !FIN.Kit || typeof TK === 'undefined') return null;
    const old = MADE[key], at = placesFor(key, def, b), looks = def.looks === 'fest' ? FEST : FOLK, nT = Math.min(def.talk, at.length);
    const g = new THREE.Group(); g.name = 'ves-crowd:' + key; g.visible = false;
    const k = FIN.Kit(), R = rnd(hashS(key) + 3);
    // (the talkers: spread out over the group, every few places)
    const tIdx = new Set(Array.from({ length: nT }, (_, i) => Math.floor((i + 0.5) * at.length / Math.max(1, nT))));
    at.forEach((q, i) => {
      if (tIdx.has(i)) return;
      const o = looks[(i * 7 + Math.floor(R() * looks.length)) % looks.length], h = o.h || (o.kid ? 0.78 : 1);
      k.at(TK.M4(q.x, q.y, q.z, h, h, h, q.yaw)); FIN.drawPerson(k, o);
    });
    k.at(null, null); if (k.n) k.build(g);
    b.root.add(g);
    const talkers = [];
    [...tIdx].forEach((i, j) => {
      const q = at[i]; if (!q) return;
      const o = looks[(j * 5 + 2) % looks.length], rk = `crowd:${key}:${j}`;
      const P = VES.person(rk, def.pad, { x: q.x, z: q.z, yaw: q.yaw }, { key: rk, look: o, name: () => whoOf(lineOf(key, j)), hidden: true, r: 0.3 });
      if (!P) return;
      // (never solid: out of the pad's people's solids)
      if (P.solid) { const ex = b.extra || [], n = ex.indexOf(P.solid); if (n >= 0) ex.splice(n, 1); P.solid = null; }
      P.crowd = key; P.ci = j; talkers.push(P);
    });
    if (old && old.talkers) for (const P of old.talkers) if (!talkers.includes(P)) VES.show(P, false);
    return (MADE[key] = { b, g, talkers, at });
  }
  // shown while their state holds (checked twice a second; on the pad you're on, made again with it)
  let crowdT = 0;
  VES.tick((dt) => {
    if ((crowdT -= dt || 0.016) > 0 || !VES.inside) return;
    crowdT = 0.5;
    for (const [key, def] of Object.entries(CROWDS)) {
      if (def.pad !== VES.cur) continue;
      const on = !!def.on(), m = MADE[key];
      if (on && (!m || m.b !== VES.BUILT[def.pad])) make3(key);
      const M = MADE[key]; if (!M) continue;
      if (M.g.visible !== on) M.g.visible = on;
      if (!VES.busy || !on) for (const P of M.talkers) if ((P.g.visible !== false) !== on) VES.show(P, on);
    }
  });
  async function crowdTalk(P) {
    if (VES.busy) return; VES.busy = true;
    try {
      const k = lineOf(P.crowd, P.ci); if (!k) return;
      lock(true); const Y = G().sim.you; VES.faceTo(P, Y.x, Y.z); frame2(P);
      await VES.say(P, k);
    } catch (e) { console.error('[ves] crowd', e); } finally { lock(false); VES.busy = false; P.api.talking = false; }
  }
  for (const pad of [...new Set(Object.values(CROWDS).map(d => d.pad))]) VES.items(pad, () => {
    const out = [];
    for (const [key, M] of Object.entries(MADE)) {
      if (CROWDS[key].pad !== pad || !M.g.visible) continue;
      for (const P of M.talkers) if (P.g.visible !== false) out.push({ x: P.g.position.x, z: P.g.position.z, r: 2.0, label: 'Talk', who: 'ves:crowd', p: P.api, run: () => crowdTalk(P) });
    }
    return out;
  });
  // (tests: a crowd made now, on the pad you're on)
  const crowd = key => MADE[key] || null;
  return { LOOK, LOOK_L, lookOf, PART2, PART3, RIGS, rig, talk, tidy, idle, nameOf, standAt, frame2, CROWDS, crowd, make3 };
})();
