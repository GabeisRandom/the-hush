'use strict';
// Vespera (wave 4, W-B1; catchup/vespera_bible.md; DESIGN.md §21.35): the river town, a room module in main.js's ROOMS like Meridiana's
// MER (js/ch5/mer_city.js, its template), in a layer of its own at y 900. Its pads sit over the same unwalkable far west as MER's
// (x −470…−200, z −300…62): only the pad you're in is shown, its ground is a WORLD platform that answers only while you're in Vespera
// (MER's answers only while you're in Meridiana, and going into one leaves the other), and its solids are its own. Always dusk or
// night: a sky of its own, warm low light, haze, lanterns. zh / ja games only, after the ending (ves_train.js sells the ticket).
//   VES.PADS / pad(id, def)   station · old · market (outdoors) · inn (indoors): { x, z, w, d, sky: [top, mid, horizon], fog, light, song }
//   VES.go(id, at, o)         into a pad (at: a spot name of the build's, or { x, z, yaw } in pad coordinates); VES.leave(to)
//   VES.spotAt(name)          world { x, z } of a named spot (VESQ.SPOTS, 'market.stall'…): QLINE.spots.at answers with it while you're
//                             here (from another pad: the way there), and with Alba's ticket office (VESQ.OFFICE) anywhere else
//   VES.hostAt(id)            where a host stands (VESQ.HOME; the guide meets your first train on the station's platform)
//   VES.items(id, fn) / tick(fn) / onBuild(fn)   E prompts on a pad, per-frame hooks, a pad's first build (ves_people.js, ves_train.js)
//   VES.ferry.ride(to)        the ferry between the piers (a boat at each one); the walking links between pads are E prompts
//   ownMap / mapMarks / mapDots / areaAt (minimap.js), inside / OUTSIDE / interactables / update / song (main.js ROOMS)
// The build is VE1's VESB.build(id, pad, T) (js/ves/ves_build.js), MERB.build's contract: { root, solids, ground(lx, lz), map(ctx, K),
// spots, anim(dt, t), signs, walk? }, spots in pad coordinates { x, z, yaw }. A pad it doesn't build yet gets a placeholder (a plane
// with its spots marked). Spot keys: the named spots after the dot, plus entry, pier (station, old, market), the walking links (station
// toOld; old toStation, toMarket, innDoor; market toOld; inn door) and, if the build likes, boatAt { x, z, ry, y } (where the ferry
// moors; else behind the pier: a pier's yaw faces inland, the way you face stepping off the boat).
// State: G.state.ves = { v, tix, arrived, rowed, inVes, at: { pad, x, z, yaw }, met (VESQ), seen, rides, said, testGates, testFlags }.
// Part 2 (W-B2, «Workshops and the water stage»; the bible's §10): two more pads, craft (the craft street, outdoors, a ferry stop) and tea
// (the teahouse, indoors, behind the old town's teahouse door), both open with part 2 (v.p2): until then the old town's lane says the street
// is closed for the evening, the teahouse door is shut, and the ferry has no craft stop. The story's states for the builds:
//   VES.flag(name) / T.flag(name)   p2 (part 2 is open: main act 1's chapter 5) · stageLit (main act 2's chapter 2: the water stage's
//                             lanterns are lit) · carpLanterns (main act 2's chapter 5: carp lanterns line the canals) · teaOpen (the
//                             teahouse keeper's chapter 1: open for business again; only the teahouse sign's card reads it); the test gates turn
//                             them all on, and state.ves.testFlags { name: true / false } overrides one (tests only). A build reads them
//                             when it's made: VES notes what it read, and a pad whose flags have changed is made again, on the way in
//                             (VES.go) or, for the pad you're on, as soon as nothing's going on (after the chapter's panel closes: a fade).
// Spot keys, part 2: craft gate · lantern · music · herb · boatyard · slip · bench · rack · pier · entry · toOld; tea door · counter · table ·
// stage · window · garden · entry; old toCraft (the lane). Seeds ?ves=craft | tea | p2 | p2all (ves_train.js).
const VES = (() => {
  if (typeof THREE === 'undefined' || typeof WORLD === 'undefined' || typeof VESTXT === 'undefined') return null;
  const Y0 = 900;
  let G = null, inside = false, cur = null, busy = false, lightsWas = null, skyM = null;
  const PADS = {}, BUILT = {}, ITEMS = {}, PEOPLE = {}, MAPS = {}, TICKS = [], MARKS = [], INITS = [], BUILDS = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lang = () => (G && G.state && G.state.lang) || 'zh';
  const isCl = l => l === 'zh' || l === 'ja';
  const X = () => VESTXT;
  const plainT = (s, l = lang()) => (isCl(l) && typeof CJK !== 'undefined' ? CJK.plain(String(s || ''), { lang: l }) : String(s || ''));
  const snd = (k, ...a) => { try { Sound.play(k, ...a); } catch (e) { /* (no audio yet) */ } };
  const S = () => { const s = G.state; return s.ves || (s.ves = { v: 1 }); };
  const save = () => { try { G.save(); } catch (e) { /* */ } };
  const fwd = yaw => ({ x: Math.sin(yaw), z: Math.cos(yaw) });          // (the way a yaw faces: Y.yaw, FIN.person's, the spots')
  function pad(id, def) { PADS[id] = Object.assign({ id, y: Y0, w: 80, d: 70 }, def); return PADS[id]; }
  // the pads (inside MER's box, none overlapping: station x −460…−400, old −390…−300, market −297…−207, all at z ≈ −240; the inn
  // north of the station; part 2's craft street x −390…−300, z −165…−115 (north of the old town) and the teahouse north of the inn,
  // x −442…−418, z −149…−131). sky: [top, middle, horizon]; fog: [color, near, far]; light: dusk | night | lamp; sun: the glow's strength;
  // song: a name, or a function (the first of its songs ves_music.js has: part 2's, else part 1's)
  const songOf = (...names) => names.find(n => hasSong(n)) || names[names.length - 1];
  pad('station', { x: -430, z: -240, w: 60, d: 40, sky: ['#26306c', '#d47a90', '#f2a160'], fog: ['#d28a84', 70, 340], light: 'dusk', sun: 1, song: 'ves_dusk' });
  pad('old', { x: -345, z: -240, w: 90, d: 80, sky: ['#212a64', '#c56e8e', '#ec985e'], fog: ['#c98583', 70, 330], light: 'dusk', sun: 0.8, song: () => (nearStage() ? songOf('ves_stage', 'ves_dusk') : 'ves_dusk') });
  pad('market', { x: -252, z: -240, w: 90, d: 50, sky: ['#10163a', '#352c66', '#9c5478'], fog: ['#46344f', 55, 270], light: 'night', sun: 0.12, stars: 1, song: 'ves_market' });
  pad('inn', { x: -430, z: -180, w: 24, d: 18, indoor: true, fog: ['#3a2a22', 18, 60], light: 'lamp', song: 'ves_inn' });
  // part 2 (W-B2): the craft street, the last of the dusk over a side canal (between the old town's rose and the market's night), and
  // the teahouse's lamplight
  pad('craft', { x: -345, z: -140, w: 90, d: 50, sky: ['#1a2152', '#8c5a86', '#d8875e'], fog: ['#a06f78', 60, 300], light: 'dusk', sun: 0.45, stars: 0.5, song: () => songOf('ves_craft', 'ves_dusk') });
  pad('tea', { x: -430, z: -140, w: 24, d: 18, indoor: true, fog: ['#36301f', 18, 60], light: 'lamp', song: () => songOf('ves_tea', 'ves_inn') });
  const P = () => (cur && PADS[cur]) || null;
  const toW = (id, lx, lz) => { const p = PADS[id]; return { x: p.x + lx, z: p.z + lz }; };
  // ------------------------------------------------------------ the story's states (part 2): what the builds draw and the town opens
  const qlDone = (s, name, n) => { const l = s && s.lang, L = l && s.ql && s.ql[l] && s.ql[l][l + '.' + name]; return !!(L && L.ch && L.ch[n]); };
  const testing = s => !!(s && s.ves && s.ves.testGates);
  const FLAGS = {
    p2: s => { try { const g = QLINE.GATES['v.p2']; if (g && g.ok) return !!g.ok(s); } catch (e) { /* */ } return testing(s) || qlDone(s, 'vtown1', 5); },
    stageLit: s => testing(s) || qlDone(s, 'vtown2', 2),
    carpLanterns: s => testing(s) || qlDone(s, 'vtown2', 5),
    // (lead: the teahouse opens for business in its keeper's chapter 1, «Reopening»; before that its door is open from v.p2, for main
    // act 2's chapter 2, but it isn't open to customers)
    teaOpen: s => testing(s) || qlDone(s, 'vtea', 1),
  };
  function flag(name) {
    const s = G && G.state; if (!s || !FLAGS[name]) return false;
    const o = s.ves && s.ves.testFlags; if (o && Object.prototype.hasOwnProperty.call(o, name)) return !!o[name];
    return !!FLAGS[name](s);
  }
  let reading = null;            // (while a pad is being built: the flags it read, so a change can make it again)
  // the text in the save's language, plain (the builds' boards): T.sign('station'), T.stop('old'); T.flag('stageLit') (part 2)
  const T = { sign: k => plainT(X().sign(k, lang())), stop: k => plainT(X().stop(k, lang())), lang: () => lang(),
    flag: name => { const v = flag(name); if (reading) reading[name] = v; return v; } };

  // ------------------------------------------------------------ the placeholder build (until VE1's VESB.build has the pad)
  const PI = Math.PI, HP = Math.PI / 2;
  const PH = {
    station: { spots: { platform: [-6, -11, 0], gate: [14, 4, -HP], map: [6, 2, PI], entry: [0, 0, PI], pier: [-18, 10, PI], toOld: [25, 6, -HP] },
      water: [[-30, 30, 13, 20]], signs: [['station', -6, -15], ['timetable', 3, -14], ['map', 6, 0.6], ['gate', 14, 1.6], ['ferry', -14, 9]], ground: '#857a8a' },
    // (old's toCraft: the lane to the craft street, at the east end of the north street, by the canal; a stand-in until the build has one)
    old: { spots: { pier: [-20, 24, PI], bridge: [0, -6, 0], stage: [24, 24, PI], willow: [-30, -10, 0], well: [-12, -20, 0], innDoor: [-36, -26, 0], shrine: [34, -18, 0],
      teahouse: [14, -24, 0], entry: [-38, 12, HP], toStation: [-42, 10, HP], toMarket: [42, 10, -HP], toCraft: [42.4, -5, -HP] },
    water: [[-45, 45, -3, 3], [-45, 45, 28, 40]], bridges: [[-2, 2, -3, 3], [-26, -22, -3, 3]], signs: [['bridge', 3.5, -6], ['stage', 26, 22], ['teahouse', 14, -27], ['shrine', 34, -21],
      ['well', -12, -22.5], ['inn', -36, -29], ['ferry', -16, 23]], ground: '#7a7186' },
    market: { spots: { gate: [-34, -4, HP], stall: [-12, -8, 0], board: [6, -9, 0], table: [18, 2, 0], pier: [26, 12, PI], lamp: [-4, 7, 0], bench: [2, 8, 0],
      entry: [-38, 4, HP], toOld: [-42, 2, HP] },
    water: [[-45, 45, 15, 25]], signs: [['market', -34, -7.5], ['notice', 8.5, -11], ['stall', -12, -11.5], ['lamp', -6.5, 6], ['ferry', 30, 11]], ground: '#696178' },
    inn: { spots: { door: [0, 8, PI], desk: [-5, -1, 0], room: [8, -6, 0], kitchen: [-9, -6, 0], yard: [6, 2, 0], entry: [0, 6, PI] },
      water: [[3, 9, 2.5, 6]], signs: [['desk', -5, -3.4], ['rules', 1, -8.4], ['kitchen', -9, -8.4]], ground: '#8a6248' },
    // part 2: the craft street (the lane from the old town in the west, the workshops along its north side facing the lane, the boatyard
    // and its slipway at the east end, the side canal along the south with the ferry's pier) and the teahouse (its door in the south
    // wall, the counter at the back left, the storytelling platform at the back right, the window over the canal in the west wall, the
    // little garden through the back)
    craft: { spots: { gate: [-36, 2, HP], lantern: [-24, -6, 0], music: [-6, -6, 0], herb: [12, -6, 0], boatyard: [33, -2, -HP], slip: [38, 9, 0], bench: [-14, 8, PI],
      rack: [2, 3, 0], pier: [-2, 13, PI], entry: [-40, 2, HP], toOld: [-43, 2, HP] },
    water: [[-45, 45, 15, 25]], signs: [['craft', -36, -1.5], ['lantern', -24, -8.5], ['music', -6, -8.5], ['herb', 12, -8.5], ['boatyard', 30, -4.5], ['ferry', 2, 12]], ground: '#7c7480' },
    tea: { spots: { door: [0, 8, PI], counter: [-7, -4, 0], table: [3, 1, 0], stage: [8, -5, 0], window: [-10, 3, -HP], garden: [4, -7.5, PI], entry: [0, 6, PI] },
      signs: [['tea', 0, -8.4], ['menu', -7, -8.4]], ground: '#7a5a3e' },
  };
  const textTex = (s, o = {}) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
    c.fillStyle = o.bg || 'rgba(30,24,48,0.72)'; c.fillRect(0, 0, 256, 64); c.fillStyle = o.fg || '#ffe6b0'; c.font = '600 26px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(s).slice(0, 18), 128, 33); const t = new THREE.CanvasTexture(cv); return t;
  };
  function placeholder(id, p) {
    const L = PH[id], root = new THREE.Group(), spots = {};
    root.position.set(p.x, p.y, p.z);
    const lam = c => new THREE.MeshLambertMaterial({ color: c });
    const plane = (x0, x1, z0, z1, y, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-HP), lam(c)); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; root.add(m); return m; };
    plane(-p.w / 2, p.w / 2, -p.d / 2, p.d / 2, 0, L.ground);
    for (const w of L.water || []) plane(w[0], w[1], w[2], w[3], 0.03, p.indoor ? '#4f7aa0' : '#3c5688');
    for (const b of L.bridges || []) plane(b[0], b[1], b[2], b[3], 0.06, '#9a8a78');
    if (p.indoor) for (const [x0, x1, z0, z1] of [[-p.w / 2, p.w / 2, -p.d / 2 - 0.2, -p.d / 2], [-p.w / 2 - 0.2, -p.w / 2, -p.d / 2, p.d / 2], [p.w / 2, p.w / 2 + 0.2, -p.d / 2, p.d / 2]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 3, z1 - z0), lam('#c9b294')); m.position.set((x0 + x1) / 2, 1.5, (z0 + z1) / 2); root.add(m);
    }
    const postG = new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), capG = new THREE.SphereGeometry(0.16, 10, 8);
    const kindOf = k => (k === 'entry' ? '#ffffff' : k === 'pier' ? '#5aa8ff' : /^(to|door|innDoor)/.test(k) ? '#6fdc8c' : '#ffc94a');
    for (const [k, [x, z, yaw]] of Object.entries(L.spots)) {
      spots[k] = { x, z, yaw };
      const post = new THREE.Mesh(postG, lam('#3a3048')); post.position.set(x, 0.55, z); root.add(post);
      const cap = new THREE.Mesh(capG, new THREE.MeshBasicMaterial({ color: kindOf(k) })); cap.position.set(x, 1.15, z); root.add(cap);
      const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(k), depthWrite: false })); lab.scale.set(1.6, 0.4, 1); lab.position.set(x, 1.6, z); root.add(lab);
    }
    const signs = (L.signs || []).map(([k, x, z]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: textTex(T.sign(k) || k, { bg: '#3a2a1e', fg: '#ffe2a8' }), side: THREE.DoubleSide }));
      m.position.set(x, 1.7, z); root.add(m); return { k, x, z };
    });
    // lanterns: warm glows on posts (outdoors), a lamp or two (indoors)
    const glowM = typeof TK !== 'undefined' && TK.glowTex ? new THREE.SpriteMaterial({ map: TK.glowTex, color: '#ffb35a', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }) : null;
    const lanterns = [];
    const lp = p.indoor ? [[-8, -4], [8, 4]] : Array.from({ length: 8 }, (_, i) => [-p.w / 2 + 6 + i * (p.w - 12) / 7, (i % 2 ? -1 : 1) * (p.d / 2 - 7)]);
    for (const [x, z] of lp) {
      const lt = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff9a3c' })); lt.position.set(x, 2.4, z); root.add(lt);
      if (glowM) { const g = new THREE.Sprite(glowM); g.scale.setScalar(2.2); g.position.set(x, 2.4, z); root.add(g); lanterns.push(g); }
    }
    const map = (c, K) => {
      c.fillStyle = L.ground; c.fillRect(0, 0, p.w * K, p.d * K);
      const R = (x0, x1, z0, z1, col) => { c.fillStyle = col; c.fillRect((x0 + p.w / 2) * K, (z0 + p.d / 2) * K, (x1 - x0) * K, (z1 - z0) * K); };
      for (const w of L.water || []) R(w[0], w[1], w[2], w[3], '#41609a');
      for (const b of L.bridges || []) R(b[0], b[1], b[2], b[3], '#a8977f');
      for (const [k, s] of Object.entries(spots)) { c.fillStyle = kindOf(k); c.beginPath(); c.arc((s.x + p.w / 2) * K, (s.z + p.d / 2) * K, 1.2 * K, 0, 2 * PI); c.fill(); }
    };
    const anim = (dt, t) => { lanterns.forEach((g, i) => { g.material.opacity = 0.75 + Math.sin(t * 3 + i) * 0.08; }); };
    return { root, solids: [], ground: () => 0, map, spots, anim, signs, placeholder: true };
  }
  // a pad's build: VE1's, or the placeholder (spots it lacks come from the placeholder's layout, so a half-done build still works).
  // o.reads: the story's flags it read (T.flag), and their values then
  function built(id, keep) {
    if (BUILT[id]) return BUILT[id];
    const p = PADS[id]; if (!p) return null;
    let o = null; const reads = reading = {};
    try { if (typeof VESB !== 'undefined' && VESB && VESB.build) o = VESB.build(id, p, T); } catch (e) { console.error('[ves] build', id, e); o = null; }
    if (!o || !o.root) o = placeholder(id, p);
    else { o.spots = o.spots || {}; for (const [k, [x, z, yaw]] of Object.entries(PH[id].spots)) if (!o.spots[k]) { o.spots[k] = { x, z, yaw }; (o.missing = o.missing || []).push(k); } }
    reading = null; o.reads = reads;
    o.root.visible = false; G.w3d.scene.add(o.root);
    o.solids = o.solids || []; o.extra = keep ? keep.extra : [];          // (extra: people's solids, moved with them)
    BUILT[id] = o;
    for (const fn of BUILDS) { try { fn(id, o); } catch (e) { console.error('[ves] onBuild', e); } }
    return o;
  }
  // ------------------------------------------------------------ a pad made again (part 2: the story moved on, and its build read a flag
  // that's changed): the people move into the new one (their rigs keep their state), the onBuild hooks run on it (the boats, the train),
  // the old one leaves the scene and its own geometry is freed (shared materials, textures and geometry stay)
  const stale = id => { const b = BUILT[id]; return !!b && Object.entries(b.reads || {}).some(([k, v]) => flag(k) !== v); };
  // (lead: a person at one of the old build's spots, a host at their place, goes with that spot into the new build, at the same
  // offset: a build can move a spot with the story, as the craft street's hosts step up to their counters once the workshops open)
  function follow(old, o, Pp) {
    const x = Pp.g.position.x, z = Pp.g.position.z; let k0 = null, bd = 2;
    for (const [k, s] of Object.entries(old.spots || {})) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd && o.spots && o.spots[k]) { bd = d; k0 = k; } }
    if (!k0) return { x, z };
    const s0 = old.spots[k0], s1 = o.spots[k0], at = { x: s1.x + (x - s0.x), z: s1.z + (z - s0.z) };
    if (s0.yaw !== undefined && s1.yaw !== undefined && s0.yaw !== s1.yaw) at.yaw = Pp.api.yaw + (s1.yaw - s0.yaw);
    return at;
  }
  function rebuild(id) {
    const old = BUILT[id]; if (!old) return built(id);
    delete BUILT[id]; delete MAPS[id];
    const o = built(id, old);
    for (const Pp of Object.values(PEOPLE)) if (Pp.pad === id) {
      const was = Pp.g.visible, at = follow(old, o, Pp); o.root.add(Pp.g);
      place(Pp, at); show(Pp, was);
    }
    G.w3d.scene.remove(old.root);
    try {
      const keep = new Set();
      for (const lib of [typeof TK !== 'undefined' && TK.G, typeof FIN !== 'undefined' && FIN.KG]) if (lib) for (const g of Object.values(lib)) if (g && g.isBufferGeometry) keep.add(g);
      for (const b of Object.values(BUILT)) b.root.traverse(m => { if (m.geometry) keep.add(m.geometry); });
      old.root.traverse(m => { if (m.geometry && !keep.has(m.geometry)) m.geometry.dispose(); });
    } catch (e) { console.error('[ves] rebuild: dispose', e); }
    if (cur === id) showOnly(id);
    return o;
  }
  // ------------------------------------------------------------ the ground and the walls (only while you're in Vespera)
  function groundY(x, z) { const p = P(), b = p && BUILT[cur]; if (!b) return null; const lx = x - p.x, lz = z - p.z; if (Math.abs(lx) > p.w / 2 + 6 || Math.abs(lz) > p.d / 2 + 6) return null; return p.y + (b.ground ? b.ground(lx, lz) : 0); }
  WORLD.addPlatforms([{ box: [-470, -200, -300, 62], top: Y0, fn: (x, z) => (inside ? groundY(x, z) : null) }]);
  function pushOne(c, x, z, r) {
    if (c.obox) {
      const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
      let lx = (x - c.x) * cs - (z - c.z) * sn, lz = (x - c.x) * sn + (z - c.z) * cs;
      const qx = clamp(lx, -c.hw, c.hw), qz = clamp(lz, -c.hd, c.hd), dx = lx - qx, dz = lz - qz, d = Math.hypot(dx, dz);
      if (d >= r) return [x, z];
      if (d > 1e-4) { lx = qx + dx / d * r; lz = qz + dz / d * r; } else if (c.hw - Math.abs(lx) < c.hd - Math.abs(lz)) lx = Math.sign(lx || 1) * (c.hw + r); else lz = Math.sign(lz || 1) * (c.hd + r);
      return [c.x + lx * cs + lz * sn, c.z - lx * sn + lz * cs];
    }
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
    if (d < m && d > 1e-4) return [c.x + dx / d * m, c.z + dz / d * m];
    return [x, z];
  }
  // (MER wraps WORLD.pushOut first; while you're in Vespera, MER isn't in Meridiana, so its wrapper just passes through)
  const p0 = WORLD.pushOut;
  WORLD.pushOut = function (x, z, r, y) {
    if (!inside || !cur || !BUILT[cur]) return p0.call(this, x, z, r, y);
    const b = BUILT[cur], p = P();
    for (const c of b.solids) { if (Math.abs(x - c.x) > 16 || Math.abs(z - c.z) > 16) continue; [x, z] = pushOne(c, x, z, r); }
    for (const c of b.extra) { if (Math.abs(x - c.x) > 4 || Math.abs(z - c.z) > 4) continue; [x, z] = pushOne(c, x, z, r); }
    const wk = b.walk || [-p.w / 2 + 2, p.w / 2 - 2, -p.d / 2 + 2, p.d / 2 - 2];
    return [clamp(x, p.x + wk[0], p.x + wk[1]), clamp(z, p.z + wk[2], p.z + wk[3])];
  };
  // ------------------------------------------------------------ the sky (a dome that follows the camera): deep blue above, rose, then the
  // orange of the horizon; a low sun's glow in the west; stars over the night market
  function sky() {
    if (skyM) return skyM;
    const u = { uTop: { value: new THREE.Color('#26306c') }, uMid: { value: new THREE.Color('#d47a90') }, uHor: { value: new THREE.Color('#f2a160') },
      uSun: { value: V(-0.92, 0.07, 0.38).normalize() }, uSunK: { value: 1 }, uStars: { value: 0 } };
    skyM = new THREE.Mesh(new THREE.SphereGeometry(460, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSun; uniform float uSunK; uniform float uStars; varying vec3 vDir;',
        'float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
        'void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, -0.2, 1.0);',
        '  vec3 col = mix(uHor, uMid, smoothstep(-0.04, 0.2, h)); col = mix(col, uTop, smoothstep(0.2, 0.78, h));',
        '  float s = max(dot(d, uSun), 0.0); col += vec3(1.0, 0.6, 0.3) * (pow(s, 5.0) * 0.38 + pow(s, 160.0) * 0.9) * uSunK;',
        '  if (uStars > 0.0) { float n = hash(floor(d * 230.0)); col += vec3(0.92, 0.94, 1.0) * step(0.9972, n) * smoothstep(0.12, 0.55, h) * uStars; }',
        '  gl_FragColor = vec4(col, 1.0); }'].join('\n') }));
    skyM.renderOrder = -1; skyM.frustumCulled = false; skyM.visible = false; skyM.userData.u = u; G.w3d.scene.add(skyM);
    return skyM;
  }
  // the light: dusk (a warm low sun, a rose sky's fill), night (blue air, the lanterns' warmth), lamp (indoors)
  const LIGHT = {
    dusk: { hc: '#ffc4ae', hg: '#3c3460', hi: 0.56, sc: '#ff9c5c', si: 0.66 },
    night: { hc: '#8e98d8', hg: '#2a2242', hi: 0.48, sc: '#ffbe78', si: 0.32 },
    lamp: { hc: '#ffe0b6', hg: '#5a3a2a', hi: 0.46, sc: '#ffcf8a', si: 0.26 },
  };
  function lights(on) {
    const sc = G.w3d.scene, hemi = sc.children.find(o => o.isHemisphereLight), sun = sc.children.find(o => o.isDirectionalLight);
    if (on) { if (!lightsWas) lightsWas = { hc: hemi && hemi.color.clone(), hg: hemi && hemi.groundColor.clone(), hi: hemi && hemi.intensity, sc: sun && sun.color.clone(), si: sun && sun.intensity }; }
    else if (lightsWas) {
      if (hemi) { hemi.color.copy(lightsWas.hc); hemi.groundColor.copy(lightsWas.hg); hemi.intensity = lightsWas.hi; }
      if (sun) { sun.color.copy(lightsWas.sc); sun.intensity = lightsWas.si; }
      lightsWas = null;
    }
    return { hemi, sun };
  }
  function lightPad(p) {
    const L = lights(true), k = LIGHT[p.light] || LIGHT.dusk;
    if (L.hemi) { L.hemi.color.set(k.hc); L.hemi.groundColor.set(k.hg); L.hemi.intensity = k.hi; }
    if (L.sun) { L.sun.color.set(k.sc); L.sun.intensity = k.si; }
  }
  // ------------------------------------------------------------ in and out
  function showOnly(id) { for (const [k, b] of Object.entries(BUILT)) b.root.visible = k === id; }
  // into a pad: at = a spot name of the build's, or { x, z, yaw } in the pad's own coordinates; o: { quiet, world: true (at in world coordinates) }
  function go(id, at, o = {}) {
    const p = PADS[id]; if (!p) return false;
    if (!G || !G.w3d) return false;
    if (stale(id)) rebuild(id);            // (part 2: the story moved on since it was made)
    const b = built(id); if (!b) return false;
    try { if (G.indoorMod && G.indoorMod() && G.indoorMod() !== api && G.indoorMod().leave) G.indoorMod().leave(); } catch (e) { /* */ }
    inside = true; cur = id; showOnly(id);
    const s = sky(); s.visible = !p.indoor;
    if (!p.indoor) { const u = s.userData.u; u.uTop.value.set(p.sky[0]); u.uMid.value.set(p.sky[1]); u.uHor.value.set(p.sky[2]); u.uSunK.value = p.sun || 0; u.uStars.value = p.stars || 0; }
    G.w3d.setInterior({ fog: p.fog[0], near: p.fog[1], far: p.fog[2] });
    lightPad(p);
    const sp = typeof at === 'string' ? (b.spots[at] || b.spots.entry || {}) : (at || b.spots.entry || { x: 0, z: 0 });
    const wx = o.world ? sp.x : p.x + (sp.x || 0), wz = o.world ? sp.z : p.z + (sp.z || 0), yaw = sp.yaw !== undefined ? sp.yaw : PI;
    const Y = G.sim.you; Y.x = wx; Y.z = wz; Y.yaw = yaw; Y.y = groundY(wx, wz) || p.y;
    const M = G.sim.mimo; M.x = wx + Math.sin(yaw + 2.4) * 1.1; M.z = wz + Math.cos(yaw + 2.4) * 1.1; M.wander = null; M.station = null;
    G.sim.snap(); G.cam.snap(yaw, 0.3, p.indoor ? 7.5 : 8.5);
    G.fx.birds = 0;
    const st = S(); st.inVes = true; st.at = { pad: id, x: wx - p.x, z: wz - p.z, yaw };
    (st.seen = st.seen || {})[id] = true;
    if (!o.quiet) save();
    return true;
  }
  // out of Vespera (to Alba's platform, by train; or quietly, when another room takes over): the outdoors come back
  function leave(to) {
    if (!inside) return;
    inside = false; showOnly(null); if (skyM) skyM.visible = false;
    G.w3d.setInterior(null); lights(false); G.fx.birds = null;
    G.cam.override = null; api.songOverride = null;
    const st = S(); st.inVes = false;
    if (to === 'alba') { const Y = G.sim.you; Y.x = 2.2; Y.z = 62.2; Y.yaw = PI; G.sim.mimo.x = 3.2; G.sim.mimo.z = 61.2; G.sim.snap(); G.cam.snap(PI, 0.28, 8.5); save(); }
  }
  // ------------------------------------------------------------ people standing on a pad (finale.js FIN.person rigs; the hosts: ves_people.js)
  // o: { key, host (its QLINE host id), look, name: () → the name shown, hidden, r }
  function person(id, padId, at, o = {}) {
    const b = built(padId); if (!b || typeof FIN === 'undefined' || !FIN.person) return null;
    const key = padId + ':' + (o.key || id);
    if (PEOPLE[key]) { place(PEOPLE[key], at); show(PEOPLE[key], !o.hidden); return PEOPLE[key]; }
    const look = Object.assign({}, o.look || {});
    const Pp = FIN.person(id, look, b.root, { x: at.x, y: 0, z: at.z, yaw: at.yaw || 0 });
    Pp.pad = padId; Pp.key = key; Pp.host = o.host || null; Pp.look = look;
    Object.defineProperty(Pp.api, 'name', { get: () => (o.name ? o.name() : id), set() {}, configurable: true });
    Pp.api.look = look;
    Pp.solid = { x: 1e5, z: 1e5, r: o.r || (look.kid ? 0.34 : 0.42) }; b.extra.push(Pp.solid);
    PEOPLE[key] = Pp; place(Pp, at);
    if (o.hidden) show(Pp, false);
    return Pp;
  }
  // place someone at pad coordinates (the rig lives in the pad's group; its api in world coordinates, for bubbles and distances)
  function place(Pp, at) {
    const p = PADS[Pp.pad], b = BUILT[Pp.pad], lx = at.x, lz = at.z, gy = (b && b.ground ? b.ground(lx, lz) : 0) + (at.y || 0);
    Pp.g.position.set(lx, gy, lz); if (at.yaw !== undefined) { Pp.api.yaw = at.yaw; Pp.g.rotation.y = at.yaw; }
    Pp.api.x = p.x + lx; Pp.api.z = p.z + lz; Pp.api.y = p.y + gy;
    if (Pp.solid) { Pp.solid.x = Pp.g.visible === false ? 1e5 : Pp.api.x; Pp.solid.z = Pp.g.visible === false ? 1e5 : Pp.api.z; }
  }
  function show(Pp, on) { if (!Pp) return; Pp.g.visible = !!on; if (Pp.solid) { Pp.solid.x = on ? Pp.api.x : 1e5; Pp.solid.z = on ? Pp.api.z : 1e5; } }
  const faceTo = (Pp, x, z) => { Pp.api.yaw = Math.atan2(x - Pp.api.x, z - Pp.api.z); Pp.g.rotation.y = Pp.api.yaw; };
  // a line (VESTXT.L): whole in the language, EN on request, 🔊 (o.whole === false: through the weave, like the regions' people)
  const fillM = (t, l) => (typeof FIN !== 'undefined' && FIN.fillMimo ? FIN.fillMimo(t, l) : String(t || ''));
  function say(Pp, k, o = {}) {
    const a = Pp && (Pp.api || Pp); if (!a) return Promise.resolve();
    const l = lang(), x = X().line(k, l);
    a.lines = { en: x.en, [l]: fillM(x.t || '', l) };
    return STORY.sayInline(a, o.whole === false ? undefined : 'tl');
  }
  const think = (k, d) => STORY.think(X().en(k, lang()), d);
  const lock = on => { G.sim.lock = on ? 1 : 0; if (!on) G.cam.override = null; };
  // a camera shot in pad coordinates: [x, y, z] from, [x, y, z] at
  function shot(f, at, dur = 0.9) { const p = P(); if (!p) return; G.cam.override = { pos: V(p.x + f[0], p.y + f[1], p.z + f[2]), look: V(p.x + at[0], p.y + at[1], p.z + at[2]), dur }; }
  // a card to read (the language; EN on request): T0 = { tag: {…}, zh, ja, en }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function card(T0) {
    const l = lang(), src = X().pick(T0, l), txt = plainT(src);
    const body = isCl(l) && typeof CJK !== 'undefined' && T0[l] != null ? CJK.html(src, { lang: l }) : esc(txt);
    snd('page');
    await UI.card(`<div class="tag">${esc(plainT(X().pick(T0.tag || {}, l)))}</div><div class="caption">${body}</div><div class="row"><button data-act="say" data-text="${esc(txt)}">🔊</button><button data-act="en">EN</button></div><div class="en">${esc(X().q(X().enOf(T0, l), l))}</div><div class="sub">E to close</div>`, { kind: 'page' });
    try { if (typeof DICT !== 'undefined' && DICT.log) DICT.log('read', 4, 1); } catch (e) { /* */ }
  }
  // (a sign whose card changes with the story reads its variant: the teahouse open again, the stage in rehearsal, the ferry's fourth stop)
  async function readSign(k) { const T0 = X().SIGNS[X().signNow ? X().signNow(k, flag) : k]; if (!T0) return; await card(Object.assign({ tag: { en: 'A sign', zh: '[牌子|pái zi]', ja: '[看板|かんばん]' } }, T0)); }
  // ------------------------------------------------------------ the named spots and the hosts, in world coordinates
  // (from a pad, the way toward another: the walking link to take; part 2's craft street and teahouse are reached from the old town)
  const WAY = { station: { old: 'toOld', market: 'toOld', inn: 'toOld', craft: 'toOld', tea: 'toOld' }, old: { station: 'toStation', market: 'toMarket', inn: 'innDoor', craft: 'toCraft', tea: 'teahouse' },
    market: { old: 'toOld', station: 'toOld', inn: 'toOld', craft: 'toOld', tea: 'toOld' }, inn: { station: 'door', old: 'door', market: 'door', craft: 'door', tea: 'door' },
    craft: { old: 'toOld', station: 'toOld', market: 'toOld', inn: 'toOld', tea: 'toOld' }, tea: { old: 'door', station: 'door', market: 'door', inn: 'door', craft: 'door' } };
  function spotW(padId, key) { const b = built(padId), p = PADS[padId], s = b && b.spots[key]; return s ? { x: p.x + s.x, z: p.z + s.z } : null; }
  // spotAt('market.stall') → { x, z }: on the pad you're on, the spot; from another pad, the way there (o.exact: the spot itself)
  function spotAt(name, o = {}) {
    const [padId, key] = String(name || '').split('.'); if (!PADS[padId] || !key || !G || !G.w3d) return null;
    if (!inside || o.exact || padId === cur) return spotW(padId, key);
    const via = (WAY[cur] || {})[padId]; return (via && spotW(cur, via)) || spotW(padId, key);
  }
  const homeOf = id => (typeof VESQ !== 'undefined' && VESQ && VESQ.HOME && VESQ.HOME[id]) || null;
  function hostAt(id) {
    const rigs = Object.values(PEOPLE).filter(Pp => Pp.host === id && Pp.g.visible !== false), here = rigs.find(Pp => Pp.pad === cur);
    if (here) return { x: here.api.x, z: here.api.z };
    const padId = rigs.length ? rigs[0].pad : String(homeOf(id) || '').split('.')[0];
    if (!PADS[padId]) return null;
    if (inside && cur && padId !== cur) { const via = (WAY[cur] || {})[padId]; if (via) return spotW(cur, via); }
    if (rigs.length) return { x: rigs[0].api.x, z: rigs[0].api.z };
    return spotAt(homeOf(id), { exact: true });
  }
  // QLINE's named spots: here while you're in Vespera; Alba's ticket office (the way here) anywhere else
  try {
    if (typeof QLINE !== 'undefined' && QLINE.spots) QLINE.spots.at = name => {
      try {
        if (inside) {
          const [pd, key] = String(name || '').split('.'), e = pd === cur ? errandXZ(pd, key) : null;
          if (e) return { x: PADS[pd].x + e.x, z: PADS[pd].z + e.z };          // (where its prompt is, on the pad you're on)
          const p = spotAt(name); if (p) return p;
        }
      } catch (e) { /* */ }
      return typeof VESQ !== 'undefined' && VESQ && VESQ.OFFICE ? VESQ.OFFICE() : null;
    };
  } catch (e) { console.error('[ves] spots', e); }
  // ------------------------------------------------------------ what you can press E on: the providers' things (people, the train), the
  // open spot errands, the signs, the walking links and the ferry
  function items(id, fn) { (ITEMS[id] = ITEMS[id] || []).push(fn); }
  // the open errands to a named spot on a pad ([{ x, z (pad coordinates), r, label, run, spot, line, why }])
  function errandsHere(padId) {
    const out = []; if (typeof QLINE === 'undefined' || !QLINE.errands) return out;
    let list = []; try { list = QLINE.errands() || []; } catch (e) { list = []; }
    for (const e of list) {
      const g = e.go; if (!g || typeof g !== 'object' || typeof g.spot !== 'string') continue;
      const [pd, key] = g.spot.split('.'); if (pd !== padId) continue;
      const at = errandXZ(pd, key); if (!at) continue;
      out.push({ x: at.x, z: at.z, r: g.r || 2.2, label: String(g.label || e.label || 'Look'), run: e.run, spot: g.spot, line: e.line, why: e.why });
    }
    return out;
  }
  // where a spot errand's prompt stands (pad coordinates): on the spot; on a spot that's also a walking link (e.g. the inn's door), a step
  // out toward the pad's middle, so both prompts show
  function errandXZ(pd, key) {
    const b = BUILT[pd], s = b && b.spots[key]; if (!s) return null;
    let x = s.x, z = s.z;
    if (Object.keys(LINKS[pd] || {}).some(k => b.spots[k] && Math.hypot(b.spots[k].x - x, b.spots[k].z - z) < 1.0)) { const d = Math.hypot(x, z) || 1; x -= x / d * 1.6; z -= z / d * 1.6; }
    return { x, z };
  }
  // (a person standing on the spot takes its errand into their Talk menu: two prompts on one spot would hide one of them)
  const someoneAt = (padId, x, z) => Object.values(PEOPLE).find(Pp => Pp.pad === padId && Pp.g.visible !== false && Math.hypot(Pp.g.position.x - x, Pp.g.position.z - z) < 1.2) || null;
  const errandsAt = (padId, Pp) => errandsHere(padId).filter(it => someoneAt(padId, it.x, it.z) === Pp);
  // the walking links: [the pad it goes to, the spot you come in by there, the prompt]
  const LINKS = {
    station: { toOld: ['old', 'toStation', 'Walk into the old town'] },
    old: { toStation: ['station', 'toOld', 'To the station'], toMarket: ['market', 'toOld', 'To the night market'], innDoor: ['inn', 'door', 'Into the inn'],
      toCraft: ['craft', 'toOld', 'To the craft street'], teahouse: ['tea', 'door', 'Into the teahouse'] },
    market: { toOld: ['old', 'toMarket', 'To the old town'] },
    inn: { door: ['old', 'innDoor', 'Out to the old town'] },
    craft: { toOld: ['old', 'toCraft', 'To the old town'] },
    tea: { door: ['old', 'teahouse', 'Out to the old town'] },
  };
  // links that wait for the story (part 2): until the flag's on, the prompt says why, and E reads the notice or thinks a line
  const SHUT = {
    'old.toCraft': { flag: 'p2', label: 'The craft street: closed for the evening', run: () => readSign('closed') },
    'old.teahouse': { flag: 'p2', label: 'The teahouse: shut', run: async () => { think('tea.shut', 4); } },
  };
  const linkOpen = (pd, k) => { const g = SHUT[pd + '.' + k]; return !g || flag(g.flag); };
  function interactables() {
    if (!inside || !cur || busy || STORY.busy) return [];
    const p = P(), b = BUILT[cur], out = [];
    const W = it => { const gy = it.y !== undefined ? it.y : (b.ground ? b.ground(it.x, it.z) : 0); out.push(Object.assign({}, it, { x: p.x + it.x, z: p.z + it.z, y: p.y + gy })); };
    for (const fn of ITEMS[cur] || []) { try { for (const it of fn() || []) if (it) W(it); } catch (e) { console.error('[ves] items', e); } }
    for (const it of errandsHere(cur)) if (!someoneAt(cur, it.x, it.z)) W(it);
    for (const s of b.signs || []) W({ x: s.x, z: s.z, r: 1.7, label: 'Read', run: () => readSign(s.k) });
    for (const [k, [to, at, label]] of Object.entries(LINKS[cur] || {})) {
      const s = b.spots[k]; if (!s) continue;
      if (linkOpen(cur, k)) W({ x: s.x, z: s.z, r: 1.8, label, run: () => walk(to, at) });
      else { const g = SHUT[cur + '.' + k]; W({ x: s.x, z: s.z, r: 1.8, label: g.label, run: g.run }); }
    }
    const bs = boatSpot(cur); if (bs && S().arrived) W({ x: bs.px, z: bs.pz, r: 2.0, label: 'Ferry', run: () => ferry.ride() });
    // (people first: a sign right by someone you can talk to waits until you step away from them, e.g. the inn's desk sign in front of
    // Auntie Jian, who stands behind her counter)
    const Y = G.sim.you, talkNear = out.some(it => it.label === 'Talk' && Math.hypot(it.x - Y.x, it.z - Y.z) < it.r);
    return talkNear ? out.filter(it => it.label !== 'Read') : out;
  }
  // a walk to the next pad (a short fade; you come in a few steps past the link, facing in)
  async function walk(to, at) {
    if (busy) return; busy = true; lock(true);
    try {
      snd((PADS[to] && PADS[to].indoor) || (PADS[cur] && PADS[cur].indoor) ? 'wood' : 'step');
      await UI.fade(1, 320);
      const b = built(to), s = b && b.spots[at];
      let pos = at;
      if (s) { const L = Math.hypot(s.x, s.z) || 1, k = Math.min(2.4, L * 0.5); pos = { x: s.x - s.x / L * k, z: s.z - s.z / L * k, yaw: Math.atan2(-s.x, -s.z) }; }
      go(to, pos);
      await UI.fade(0, 320);
    } finally { lock(false); busy = false; }
  }
  // ------------------------------------------------------------ the boats: one moored at each pier (VESB.boat(), or a little one of ours:
  // its long side along its own x, the waterline at y 0)
  // (part 2: the craft street's pier is the fourth stop, from v.p2 on)
  const BOATS = {}, PIERS = ['station', 'old', 'market', 'craft'], STOP_FLAG = { craft: 'p2' };
  const stopOpen = id => !STOP_FLAG[id] || flag(STOP_FLAG[id]);
  function boatMesh() {
    try { if (typeof VESB !== 'undefined' && VESB && VESB.boat) { const m = VESB.boat(); if (m) return m; } } catch (e) { console.error('[ves] boat', e); }
    const g = new THREE.Group(), lam = c => new THREE.MeshLambertMaterial({ color: c });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.4, 1.1), lam('#6e4a30')); hull.position.y = 0.1; g.add(hull);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.8), lam('#5e3e28')); e.position.set(s * 1.75, 0.22, 0); e.rotation.z = s * 0.28; g.add(e); }
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 12, 1, true, 0, PI), new THREE.MeshLambertMaterial({ color: '#3d4a68', side: THREE.DoubleSide }));
    roof.rotation.z = HP; roof.position.set(-0.1, 0.32, 0); g.add(roof);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 5), lam('#3a2a20')); pole.position.set(1.55, 0.75, 0); g.add(pole);
    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff9a3c' })); lan.position.set(1.55, 1.22, 0); g.add(lan);
    if (typeof TK !== 'undefined' && TK.glowTex) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: '#ffb35a', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.scale.setScalar(1.6); gl.position.copy(lan.position); g.add(gl); }
    const oar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.1), lam('#8a6a48')); oar.position.set(-1.9, 0.45, 0.2); oar.rotation.set(0, 0.25, -0.35); g.add(oar);
    return g;
  }
  // where a pad's boat moors: the build's boatAt, or behind the pier (a pier's yaw faces inland); px / pz: the «Ferry» prompt, at the edge
  function boatSpot(id) {
    const b = BUILT[id], s = b && b.spots.pier; if (!s) return null;
    const yaw = s.yaw !== undefined ? s.yaw : PI, f = fwd(yaw), ba = b.spots.boatAt || null;
    return { x: ba ? ba.x : s.x - f.x * 2.4, z: ba ? ba.z : s.z - f.z * 2.4, ry: ba && ba.ry !== undefined ? ba.ry : yaw,
      y: ba && ba.y !== undefined ? ba.y : b.water !== undefined ? b.water : b.placeholder ? 0.02 : -0.35, px: s.x - f.x * 1.4, pz: s.z - f.z * 1.4, pier: s, yaw };
  }
  BUILDS.push((id, b) => {
    if (!PIERS.includes(id)) return;
    const bs = boatSpot(id); if (!bs) return;
    const m = boatMesh(); m.position.set(bs.x, bs.y, bs.z); m.rotation.y = bs.ry; b.root.add(m); BOATS[id] = m; m.userData.home = { x: bs.x, y: bs.y, z: bs.z, ry: bs.ry };
  });
  // the boatman in a boat (a host's look: LOOKS, filled by ves_people.js), standing at the stern
  const LOOKS = {};
  const hostName = id => { try { const H = QLINE.HOSTS[id], n = H && H.name && H.name[lang()]; return n ? plainT(n) : (H ? H.en : id); } catch (e) { return id; } };
  function boatman(boat, id) {
    const U = boat.userData; U.men = U.men || {};
    for (const [k, m] of Object.entries(U.men)) m.g.visible = k === id;
    if (U.men[id]) return U.men[id];
    if (typeof FIN === 'undefined' || !FIN.person) return null;
    const st = U.stand || { x: -1.15, z: 0, yaw: HP }, y = U.deck !== undefined ? U.deck : 0.28;        // (VESB.boat(): where the boatman stands, its deck)
    const m = FIN.person(id + '@boat', LOOKS[id] || {}, U.inner || boat, { x: st.x, y, z: st.z, yaw: st.yaw !== undefined ? st.yaw : HP });
    U.men[id] = m; return m;
  }
  // a boat ride to another pad's pier: a fade, the boat glides in with its boatman (o.man: a host id, the ferryman by default) and his
  // lines (o.lines: said as it comes in; o.arrive: once it's moored); you step off onto the pier. Resolves true when you're there.
  async function boatRide(to, o = {}) {
    const manId = o.man || 'v.ferry', was = api.songOverride;
    api.songOverride = o.song || 'ves_ferry';
    await UI.fade(1, 420);
    go(to, 'pier', { quiet: true });
    const p = PADS[to], bs = boatSpot(to), boat = BOATS[to];
    if (!bs || !boat) { api.songOverride = was; await UI.fade(0, 300); return false; }
    const dir = { x: Math.cos(bs.ry), z: -Math.sin(bs.ry) }, f = fwd(bs.yaw), from = { x: bs.x - dir.x * 26, z: bs.z - dir.z * 26 };
    boat.position.set(from.x, bs.y, from.z); boat.rotation.set(0, bs.ry, 0);
    const man = boatman(boat, manId);
    const home = Object.values(PEOPLE).filter(Pp => Pp.host === manId && Pp.g.visible !== false);
    home.forEach(Pp => show(Pp, false));
    const sp = { api: { x: 0, y: 0, z: 0, top: 1.9, talking: false, get name() { return hostName(manId); } } };
    const track = () => { sp.api.x = p.x + boat.position.x; sp.api.z = p.z + boat.position.z; sp.api.y = p.y + bs.y + 0.3; };
    track();
    shot([bs.x + f.x * 11 + dir.x * 3, 4.2, bs.z + f.z * 11 + dir.z * 3], [bs.x - dir.x * 5, 0.8, bs.z - dir.z * 5], 0.01);
    const cast = G.cast || {}, hide = on => { try { cast.hero.root.visible = !on; cast.heroShadow.visible = !on; cast.mimo.root.visible = !on; cast.mimoShadow.visible = !on; } catch (e) { /* */ } };
    hide(true);
    try {
      await UI.fade(0, 380);
      snd('chime');
      const glide = STORY.tween(3.2, k => { const e = 1 - Math.pow(1 - k, 3); boat.position.x = from.x + (bs.x - from.x) * e; boat.position.z = from.z + (bs.z - from.z) * e; track(); });
      for (const k of o.lines || []) await say(sp, k);
      await glide;
      if (o.arrive) await say(sp, o.arrive);
    } finally {
      hide(false);
      const s = bs.pier, Y = G.sim.you; Y.x = p.x + s.x; Y.z = p.z + s.z; Y.yaw = bs.yaw; Y.y = groundY(Y.x, Y.z) || p.y;
      G.sim.mimo.x = Y.x + Math.sin(bs.yaw + 2.4) * 1.1; G.sim.mimo.z = Y.z + Math.cos(bs.yaw + 2.4) * 1.1; G.sim.snap(); G.cam.snap(bs.yaw, 0.3, 8.5);
      G.cam.override = null;
      const H = boat.userData.home; boat.position.set(H.x, H.y, H.z); boat.rotation.set(0, H.ry, 0);
      if (man) man.g.visible = false;
      home.forEach(Pp => show(Pp, true));
      api.songOverride = was;
      S().at = { pad: to, x: s.x, z: s.z, yaw: bs.yaw };
    }
    save();
    return true;
  }
  // the ferry: «Ferry» at a pier, where to, the ride (the ferryman calls out the stop: whole in the language, EN on request)
  const ferry = {
    stops: () => PIERS.filter(stopOpen),
    async ride(to) {
      if (busy) return false; busy = true; lock(true);
      try {
        const l = lang();
        if (!to) {
          const opts = ferry.stops().filter(id => id !== cur).map(id => ({ label: T.stop(id), sub: X().STOPS[id].en, value: id }));
          to = await UI.choose(plainT(X().line('ferry.where', l).t) || 'Where to?', opts);
        }
        if (!to || to === cur || !PADS[to] || !stopOpen(to)) return false;
        const st = S(), first = (st.rides || 0) < 2;
        const ok = await boatRide(to, { man: 'v.ferry', lines: first ? ['ferry.call'] : [], arrive: 'ferry.arr.' + to });
        if (ok) { st.rides = (st.rides || 0) + 1; save(); try { DICT.log('listen', 2, 1); } catch (e) { /* */ } }
        return ok;
      } finally { lock(false); busy = false; }
    },
  };
  // ------------------------------------------------------------ every frame, inside
  let atT = 0;
  function update(dt, t) {
    if (!inside || !cur) return;
    const p = P(), b = BUILT[cur], Y = G.sim.you;
    if (G.sim.lock && !STORY.busy && !busy) { G.sim.lock = 0; G.cam.override = null; }      // (a scene that broke off never leaves you frozen)
    if (skyM && skyM.visible) skyM.position.copy(G.w3d.camera.position);
    try { if (typeof VESB !== 'undefined' && VESB && VESB.U && VESB.U.uFocus) VESB.U.uFocus.value.set(Y.x, (Y.ry !== undefined ? Y.ry : Y.y) + 1.0, Y.z); } catch (e) { /* */ }
    lightPad(p); G.fx.birds = 0;
    try { if (b.anim) b.anim(dt, t); } catch (e) { /* */ }
    const bt = BOATS[cur];
    if (bt && bt.userData.anim) bt.userData.anim(t);          // (VESB.boat()'s own rocking, in its inner group)
    else if (bt && bt.userData.home && !busy) { bt.position.y = bt.userData.home.y + Math.sin(t * 1.3) * 0.025; bt.rotation.z = Math.sin(t * 0.9) * 0.02; }
    // the people: a little bob as they talk, turning to you when you're near
    for (const Pp of Object.values(PEOPLE)) {
      if (Pp.pad !== cur || !Pp.g.visible) continue;
      const a = Pp.api, near = Math.hypot(Y.x - a.x, Y.z - a.z) < 4;
      Pp.body.position.y = a.talking ? Math.abs(Math.sin(t * 12 + Pp.ph)) * 0.05 : 0;
      if ((near || a.talking) && !Pp.still) Pp.g.rotation.y = dampAngle(Pp.g.rotation.y, Math.atan2(Y.x - a.x, Y.z - a.z), 4, dt);
    }
    for (const fn of TICKS) { try { fn(dt, t, cur); } catch (e) { console.error('[ves] tick', e); } }
    // where you are, for a load (the save itself puts you on Alba's platform: OUTSIDE)
    if ((atT -= dt) <= 0) {
      atT = 1; S().at = { pad: cur, x: Y.x - p.x, z: Y.z - p.z, yaw: Y.yaw };
      // (part 2: a chapter that just ended here moved the story on: the pad you're on is made again once nothing's going on)
      if (!refreshing && stale(cur) && calm()) refresh();
    }
  }
  // nothing going on: no scene, no ride, no chapter's panel, no menu or card open, you're free to walk
  const shown = id => { try { const el = document.getElementById(id); return !!el && !el.classList.contains('hidden'); } catch (e) { return false; } };
  const calm = () => !busy && !(typeof STORY !== 'undefined' && STORY.busy) && !(typeof QLINE !== 'undefined' && QLINE.busy) && !G.sim.lock && !shown('choose') && !shown('card');
  let refreshing = false;
  async function refresh() {
    const id = cur; refreshing = true; busy = true; lock(true);
    try {
      await UI.fade(1, 260);
      if (inside && cur === id && stale(id)) { rebuild(id); lightPad(PADS[id]); G.sim.snap(); }
      await UI.fade(0, 420);
    } catch (e) { console.error('[ves] refresh', e); } finally { lock(false); busy = false; refreshing = false; }
  }
  // the old town's song near the lit water stage (about 15 m from its bank, a little more to leave it): the rehearsal's
  let stageNear = false;
  function nearStage() {
    if (!inside || cur !== 'old' || !G || !flag('stageLit')) return (stageNear = false);
    const b = BUILT.old, s = b && b.spots.stage, p = PADS.old, Y = G.sim.you; if (!s) return (stageNear = false);
    const d = Math.hypot(Y.x - (p.x + s.x), Y.z - (p.z + s.z));
    return (stageNear = d < (stageNear ? 18 : 15));
  }
  const tick = fn => TICKS.push(fn);
  // ------------------------------------------------------------ the mini-map: each pad's picture (drawn once), people, marks
  const KM = 3;
  function ownMap() {
    if (!inside || !cur) return null;
    const p = P(), b = BUILT[cur]; if (!b || !b.map) return null;
    if (!MAPS[cur]) { const cv = document.createElement('canvas'); cv.width = Math.ceil(p.w * KM); cv.height = Math.ceil(p.d * KM); const c = cv.getContext('2d'); try { b.map(c, KM); } catch (e) { console.error('[ves] map', e); } MAPS[cur] = cv; }
    return { cv: MAPS[cur], X0: p.x - p.w / 2, Z0: p.z - p.d / 2, K: KM, bg: p.indoor ? '#4a3628' : '#2c3150' };
  }
  function mapMarks(dpr) { const out = []; for (const fn of MARKS) { try { out.push(...(fn(cur, dpr) || [])); } catch (e) { /* */ } } return out; }
  // (a host with a chapter or an errand for you shows as a story dot; checked once a second)
  let storyT = -1, storyS = new Set();
  function storyHosts() {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (now - storyT < 1) return storyS;
    storyT = now; storyS = new Set();
    try { for (const id of Object.keys(LOOKS)) if ((QLINE.rows(id) || []).some(r => r.value && r.value.ql && (r.value.ql.kind === 'play' || r.value.ql.kind === 'resume'))) storyS.add(id); } catch (e) { /* */ }
    return storyS;
  }
  function mapDots() {
    const out = [], hs = storyHosts();
    for (const Pp of Object.values(PEOPLE)) if (Pp.pad === cur && Pp.g.visible) out.push({ x: Pp.api.x, z: Pp.api.z, kind: Pp.host && hs.has(Pp.host) ? 'story' : 'folk' });
    return out;
  }
  const areaAt = () => (inside && cur ? { id: 'ves-' + cur, name: T.stop(cur) + ' · ' + plainT(X().pick(X().NAMES.town, lang())), color: (X().STOPS[cur] || {}).color || '#e0894a' } : null);
  // the song: the pad's (ves_music.js), unless a scene holds another (VES.songOverride: the ferry's)
  const hasSong = n => typeof Sound !== 'undefined' && Sound.songs && Sound.songs.includes(n);
  function song() { if (!inside) return null; if (api.songOverride && hasSong(api.songOverride)) return api.songOverride; const p = P(), n = p && (typeof p.song === 'function' ? p.song() : p.song); return n && hasSong(n) ? n : null; }
  // ------------------------------------------------------------ init: a load inside Vespera, the hooks, the test seeds (ves_train.js's VES.seed)
  const SEED = (typeof location !== 'undefined' && (location.search.match(/[?&]ves=(ticket|arrive|old|market|inn|app|all|craft|tea|p2all|p2)\b/) || [])[1]) || null;
  const OUTER = {
    // (outside: a save made in Vespera reopens there; zh / ja only)
    tick() {
      if (!G || inside || busy || !isCl(lang())) return;
      const st = G.state.ves;
      if (st && st.inVes && st.at && PADS[st.at.pad]) go(st.at.pad, { x: st.at.x, z: st.at.z, yaw: st.at.yaw }, { quiet: true });
    },
  };
  function init(game) {
    G = game;
    if (typeof STORY !== 'undefined') { STORY.extra = STORY.extra || []; if (!STORY.extra.includes(OUTER)) STORY.extra.push(OUTER); }
    try { if (typeof CJK !== 'undefined' && CJK.addNames) CJK.addNames(['ベスペラ', 'チセ', 'マユ', 'ミテミテ']); } catch (e) { /* */ }
    for (const fn of INITS) { try { fn(game); } catch (e) { console.error('[ves] init', e); } }
    // (a test seed, ?ves=…, once the game's begun: the language is the save's by then, zh / ja only)
    if (SEED && !init.seeded) {
      init.seeded = true; let done = false, wt = 0;
      STORY.extra.push({ tick(dt) { if (done || (wt += dt || 0.016) < 1.2) return; done = true; if (!isCl(lang())) return; try { api.seed(SEED); } catch (e) { console.error('[ves] seed', e); } } });
    }
  }
  // tests, in a running game (window.__g steps the frames): every pad in and out, its save, and a reload's way back in; a second of
  // frames on each with nothing turning NaN; every named spot and host somewhere on its pad. VES._.padTests() → { pass, fail, fails }
  async function padTests() {
    const out = { pass: 0, fail: 0, fails: [] }, ok = (c, m) => { if (c) out.pass++; else { out.fail++; out.fails.push(m); } };
    const step = async s => { if (typeof window !== 'undefined' && window.__g && window.__g.go) await window.__g.go(s); };
    const keep = JSON.parse(JSON.stringify(S())), back = cur, Y = G.sim.you, M = G.sim.mimo;
    for (const id of Object.keys(PADS)) {
      const p = PADS[id];
      ok(go(id, null, { quiet: true }) && inside && cur === id, `${id}: go in`);
      ok(!(typeof MER !== 'undefined' && MER && MER.inside) && G.indoorMod && G.indoorMod() === api, `${id}: another room answers too`);
      await step(1);
      ok([Y.x, Y.y, Y.z, M.x, M.z].every(Number.isFinite), `${id}: a NaN after a second of frames`);
      ok(Math.abs(Y.x - p.x) <= p.w / 2 + 1 && Math.abs(Y.z - p.z) <= p.d / 2 + 1, `${id}: you're off the pad (${Y.x.toFixed(1)}, ${Y.z.toFixed(1)})`);
      ok(Math.abs(Y.y - p.y) < 6, `${id}: the ground is at ${Y.y.toFixed(2)}, the pad at ${p.y}`);
      ok(Math.abs(WORLD.groundAt(Y.x, Y.z, Y.y) - groundY(Y.x, Y.z)) < 1e-6, `${id}: WORLD's ground isn't the pad's`);
      save(); const at = Object.assign({}, S().at);
      ok(at.pad === id && S().inVes, `${id}: the save doesn't say where you are`);
      leave('alba');
      ok(!inside && Math.hypot(Y.x - 2.2, Y.z - 62.2) < 1, `${id}: leaving didn't bring you to Alba's platform`);
      ok(WORLD.groundAt(-430, -240, 905) < 100, `${id}: the pads' ground still answers outside`);
      S().inVes = true; S().at = at; OUTER.tick();
      ok(inside && cur === id && Math.hypot(Y.x - (p.x + at.x), Y.z - (p.z + at.z)) < 0.6, `${id}: a reload didn't bring you back to your spot`);
    }
    // every named spot on its pad; every host's spot answers; the ferry and the links have their spots
    const sp = typeof VESQ !== 'undefined' && VESQ ? VESQ.SPOTS : [];
    for (const name of sp) {
      const [pd] = name.split('.'), w = spotAt(name, { exact: true }), p = PADS[pd];
      ok(w && Number.isFinite(w.x) && Number.isFinite(w.z) && Math.abs(w.x - p.x) <= p.w / 2 + 0.5 && Math.abs(w.z - p.z) <= p.d / 2 + 0.5, `spot ${name}: not on its pad`);
    }
    for (const [pd, L] of Object.entries(LINKS)) for (const [k, [to, at]] of Object.entries(L)) ok(built(pd).spots[k] && built(to).spots[at], `link ${pd}.${k} → ${to}.${at}: a spot's missing`);
    for (const pd of PIERS) ok(!!boatSpot(pd) && !!BOATS[pd], `${pd}: no pier or no boat`);
    try { await part2Tests(ok, step); } catch (e) { ok(false, `part 2's tests broke: ${e && e.message}`); }
    const st = S(); for (const k of Object.keys(st)) delete st[k]; Object.assign(st, keep);
    if (back) go(back, st.at && st.at.pad === back ? { x: st.at.x, z: st.at.z, yaw: st.at.yaw } : null, { quiet: true }); else leave();
    return out;
  }
  // part 2's (W-B2): the pads' places, the gates on the lane, the teahouse door and the ferry, the six new people, the flags and a pad
  // made again, a spot errand's prompt on the new pads, the songs. (padTests saves and puts back state.ves around it.)
  async function part2Tests(ok, step) {
    const st = S(), ids = Object.keys(PADS), Q = typeof VESQ !== 'undefined' && VESQ ? VESQ : null, VP = typeof VESP !== 'undefined' && VESP ? VESP : null;
    // every pad inside the far west's platform box, at y 900, and no two overlapping
    for (const id of ids) { const p = PADS[id]; ok(p.x - p.w / 2 >= -470 && p.x + p.w / 2 <= -200 && p.z - p.d / 2 >= -300 && p.z + p.d / 2 <= 62 && p.y === Y0, `${id}: outside the far west's box`); }
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = PADS[ids[i]], b = PADS[ids[j]];
      ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2, `${ids[i]} and ${ids[j]} overlap`);
    }
    const near = (items, pd, k, re) => { const s = BUILT[pd].spots[k], p = PADS[pd]; return items.some(it => re.test(it.label) && Math.hypot(it.x - (p.x + s.x), it.z - (p.z + s.z)) < 0.5); };
    const p2Host = id => Q && Q.HOME[id] && /^(craft|tea)\.|^old\.stage$/.test(Q.HOME[id]);
    const rigs2 = () => (VP ? Object.entries(VP.RIGS).filter(([k]) => p2Host(k.split('@')[0])).map(([, P]) => P) : []);
    // before part 2: the lane's notice, the teahouse shut, no craft stop, nobody new about
    st.testFlags = { p2: false };
    go('old', null, { quiet: true }); await step(0.2);
    let its = interactables();
    ok(near(its, 'old', 'toCraft', /closed for the evening/) && !its.some(it => it.label === 'To the craft street'), 'part 1: the lane to the craft street isn’t closed');
    ok(near(its, 'old', 'teahouse', /shut/) && !its.some(it => it.label === 'Into the teahouse'), 'part 1: the teahouse door isn’t shut');
    ok(!ferry.stops().includes('craft'), 'part 1: the ferry stops at the craft street');
    ok(rigs2().length === 6 && rigs2().every(P => P.g.visible === false), 'part 1: part 2’s people are out already');
    // part 2: the lane and the door open, the fourth stop, the six at their places
    st.testFlags = { p2: true };
    // (lead: in again, so the old town is made again now; otherwise the once-a-second refresh can start its fade inside the step,
    // and a fading pad offers no prompts)
    go('old', null, { quiet: true }); await step(0.2); its = interactables();
    ok(near(its, 'old', 'toCraft', /^To the craft street$/), 'part 2: no way to the craft street');
    ok(near(its, 'old', 'teahouse', /^Into the teahouse$/), 'part 2: no way into the teahouse');
    ok(ferry.stops().join() === 'station,old,market,craft', `part 2: the ferry's stops are ${ferry.stops().join()}`);
    ok(rigs2().length === 6 && rigs2().every(P => P.g.visible !== false), 'part 2: part 2’s people aren’t out');
    // every host on their home pad, at their spot (a pier's a step aside)
    if (Q) for (const [id, home] of Object.entries(Q.HOME)) {
      const [pd, k] = home.split('.'), P = VP && VP.rig(id, pd), s = built(pd).spots[k];
      ok(!!P && !!s && Math.hypot(P.g.position.x - s.x, P.g.position.z - s.z) < 1.8, `${id}: not at ${home}`);
    }
    // the flags: the overrides, and a pad whose build read a flag that's changed since is made again on the way in, people and boat moved over
    st.testFlags = { p2: true, stageLit: true, carpLanterns: false };
    ok(T.flag('stageLit') === true && T.flag('carpLanterns') === false && flag('p2') === true, 'the flags don’t follow state.ves.testFlags');
    const b0 = BUILT.old; b0.reads = Object.assign({}, b0.reads, { carpLanterns: true });
    ok(stale('old'), 'a pad that read a flag that’s changed isn’t stale');
    go('old', null, { quiet: true });
    const b1 = BUILT.old;
    ok(b1 !== b0 && !b0.root.parent && b1.root.parent === G.w3d.scene && b1.root.visible, 'the old town wasn’t made again on the way in');
    ok(Object.values(PEOPLE).filter(Pp => Pp.pad === 'old').every(Pp => Pp.g.parent === b1.root) && !!BOATS.old && BOATS.old.parent === b1.root, 'the people or the boat stayed in the old build');
    ok(!stale('old') && b1.extra === b0.extra, 'the new build is stale too, or lost the people’s solids');
    // (and on the pad you're on: once nothing's going on, a fade and it's made again)
    b1.reads = Object.assign({}, b1.reads, { carpLanterns: true });
    for (let k = 0; k < 8 && BUILT.old === b1; k++) { await step(1.1); await new Promise(r => setTimeout(r, 400)); }
    for (let k = 0; k < 8 && refreshing; k++) await new Promise(r => setTimeout(r, 400));
    ok(BUILT.old !== b1 && BUILT.old.root.visible && !busy && !G.sim.lock, 'the pad you’re on wasn’t made again after the flag changed');
    // the old town's song near the lit stage, the new pads' songs
    const so = BUILT.old.spots.stage, Y = G.sim.you, po = PADS.old;
    Y.x = po.x + so.x; Y.z = po.z + so.z; stageNear = false;
    ok(PADS.old.song() === songOf('ves_stage', 'ves_dusk'), 'by the lit stage: not the rehearsal’s song');
    Y.x = po.x - 40; Y.z = po.z; ok(PADS.old.song() === 'ves_dusk', 'far from the stage: not the old town’s song');
    go('craft', null, { quiet: true }); ok(['ves_craft', 'ves_dusk'].includes(PADS.craft.song()), 'the craft street’s song');
    go('tea', null, { quiet: true }); ok(['ves_tea', 'ves_inn'].includes(PADS.tea.song()), 'the teahouse’s song');
    // a spot errand's E prompt on the craft street and in the teahouse; on a spot someone stands at, it's in their Talk
    if (typeof QLINE !== 'undefined' && QLINE.errands) {
      const e0 = QLINE.errands, mk = (spot, label) => ({ line: 'test', go: { spot, label }, label, why: 'a test', run: () => null });
      QLINE.errands = () => [mk('craft.bench', 'TEST bench'), mk('craft.lantern', 'TEST lantern'), mk('tea.window', 'TEST window')];
      // (lead: part 2's hosts are out only from v.p2 on, so the test gates open it for this check, whatever the save, then go back)
      const tg0 = S().testGates; S().testGates = true;
      try {
        go('craft', null, { quiet: true }); await step(0.3); its = interactables();
        ok(near(its, 'craft', 'bench', /^TEST bench$/), 'no errand prompt at craft.bench');
        const L = VP && VP.rig('v.lantern', 'craft');
        ok(!its.some(it => it.label === 'TEST lantern') && !!L && errandsAt('craft', L).some(e => e.label === 'TEST lantern'), 'the errand at craft.lantern isn’t in the lantern maker’s Talk');
        go('tea', null, { quiet: true }); its = interactables();
        ok(near(its, 'tea', 'window', /^TEST window$/), 'no errand prompt at tea.window');
      } finally { QLINE.errands = e0; if (tg0 === undefined) delete S().testGates; else S().testGates = tg0; }
    }
  }
  if (typeof STORY !== 'undefined' && STORY.init && !STORY.init._ves) {
    const i0 = STORY.init;
    STORY.init = function (game) { const v = i0.apply(this, arguments); try { init(game); } catch (e) { console.error('[ves] init', e); } return v; };
    STORY.init._ves = true;
  }
  const api = {
    Y0, PADS, BUILT, PEOPLE, BOATS, LOOKS, pad, go, leave, built, person, place, show, faceTo, say, think, lock, shot, card, readSign, items, tick, toW,
    spotAt, hostAt, errandsAt, boatRide, boatSpot, ferry, interactables, update, song, areaAt, ownMap, mapMarks, mapDots, MARKS, INITS,
    flag, FLAGS, rebuild, stale,
    onBuild: fn => { BUILDS.push(fn); for (const [id, b] of Object.entries(BUILT)) { try { fn(id, b); } catch (e) { console.error('[ves] onBuild', e); } } },
    songOverride: null, S: () => S(), save, plainT, lang, hostName, T,
    get inside() { return inside; }, get cur() { return cur; }, get busy() { return busy; }, set busy(v) { busy = !!v; },
    // (saved while inside: you're on Alba's platform in the save; Vespera's own spot is in state.ves.at, and a load takes you back there)
    get OUTSIDE() { return { x: 2.2, z: 62.2, yaw: PI }; },
    leaveRoom() { leave(); },
    seed() {},
    _: { pushOne, groundY, MAPS, SEED, OUTER, padTests, part2Tests, PH, LINKS, WAY, SHUT, linkOpen, walk, refresh, nearStage },
  };
  return api;
})();
