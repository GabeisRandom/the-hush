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
//   VES.wayHome(p)            a quest goal on none of the pads (back home): the way to the train home (QUESTS.target routes through it)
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
// Part 3 (W-B3, «The Dragon Gate»; the bible's §11; the helpers' contract): two more pads, hill (outdoors, the upriver end of town: the
// path, the tunnel's mouth, the keeper's hut, the boat shed, the fishers' bank, the lookout; the ferry's fifth stop) and tunnel (the dungeon
// under the hill, indoors and dark: five rooms in a row along a towpath). The old town's path upriver (old toHill) is there from p3 (before
// it, nothing of part 3 shows); the iron door (hill ironDoor ↔ tunnel toHill) is locked until tunnelOpen (the keeper: «Nobody goes in.»);
// the ferry lists the hill from p3 but only goes once the river is up (riverUp; before that the ferryman says it's too low up there).
//   VES.flag(name), part 3: p3 (v.p3: main act 2's chapter 5) · tunnelOpen (main act 3's chapter 2) · riverUp (its chapter 4) · festival
//                             (its chapter 4 and v.fest, or its chapter 5; it stays on) · keeperLamp (the keeper's chapter 5) · the dungeon's
//                             progress tSluice tLamps tGrille tSilt tCarp (state.ves.tunnel = { sluice, lamps, grille, silt, carp }; all on
//                             once riverUp). The test gates turn them all on, but state.ves.testNot (['riverUp', …]: the tunnel / boss
//                             seeds) keeps those few to the story, so the dungeon can be played with the gates open.
//   VES.tunnelSet(key, on = true)   the dungeon's progress (key: sluice · lamps · grille · silt · carp; opened: the wheel turned, the river up
//                             from that moment, riverUp): saved, and the tunnel pad (if its
//                             build read the flag) is made again as soon as nothing's going on: a fade, like part 2's. Anything a module
//                             adds to a pad's build goes in through VES.onBuild(fn(id, b)), which runs again on every new build.
//   VES.beforeErrand(spot, fn)   one hook per spot name ('tunnel.gate'): E on a QLINE spot errand there awaits fn({ spot, line, label,
//                             why }) first, with VES.busy on (no other prompts): true → the errand's own run goes on (the chapter
//                             resumes); false → nothing, and the errand stays open. fn = null takes it off. (QLINE._.t.play's errands
//                             never meet it: the chapter tests don't need the fights.)
//   VES.songOverride          a song name a scene holds (the ferry's; VG2's ves_carp at the boss: set it, then put back what was there)
// Spot keys, part 3: hill foot · shed · bank · hut · mouth · lookout · entry · toOld · ironDoor · pier; tunnel door · sluice · gallery · silt ·
// gate · wheel · entry · toHill · levers · lamp1 · lamp2 · lamp3 · grille · boat; old hall · lanterngate · toHill. Seeds ?ves=p3 | hill |
// tunnel | boss | river | fest | p3all (ves_train.js).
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
  // (part 3: the festival's groove in the old town and the market while the town is dressed for it)
  pad('old', { x: -345, z: -240, w: 90, d: 80, sky: ['#212a64', '#c56e8e', '#ec985e'], fog: ['#c98583', 70, 330], light: 'dusk', sun: 0.8,
    song: () => (flag('festival') ? songOf('ves_fest', 'ves_stage', 'ves_dusk') : nearStage() ? songOf('ves_stage', 'ves_dusk') : 'ves_dusk') });
  pad('market', { x: -252, z: -240, w: 90, d: 50, sky: ['#10163a', '#352c66', '#9c5478'], fog: ['#46344f', 55, 270], light: 'night', sun: 0.12, stars: 1,
    song: () => (flag('festival') ? songOf('ves_fest', 'ves_market') : 'ves_market') });
  pad('inn', { x: -430, z: -180, w: 24, d: 18, indoor: true, fog: ['#3a2a22', 18, 60], light: 'lamp', song: 'ves_inn' });
  // part 2 (W-B2): the craft street, the last of the dusk over a side canal (between the old town's rose and the market's night), and
  // the teahouse's lamplight
  pad('craft', { x: -345, z: -140, w: 90, d: 50, sky: ['#1a2152', '#8c5a86', '#d8875e'], fog: ['#a06f78', 60, 300], light: 'dusk', sun: 0.45, stars: 0.5, song: () => songOf('ves_craft', 'ves_dusk') });
  pad('tea', { x: -430, z: -140, w: 24, d: 18, indoor: true, fog: ['#36301f', 18, 60], light: 'lamp', song: () => songOf('ves_tea', 'ves_inn') });
  // part 3 (W-B3): the hill, the upriver end of town east of the craft street, x −297…−207, z −170…−110: dusk going on night over the
  // hill (a little later than the old town's); the tunnel under it, north of everything, x −410…−270, z −72…−48: a long dark towpath,
  // cold air (fog and light: dark until the murk is gone and the carp free, tCarp / riverUp; then calm and lantern-lit)
  pad('hill', { x: -252, z: -140, w: 90, d: 60, sky: ['#1b2256', '#a0608a', '#e2875a'], fog: ['#9c6f80', 60, 300], light: 'dusk', sun: 0.55, stars: 0.35,
    song: () => songOf('ves_hill', 'ves_dusk') });
  pad('tunnel', { x: -340, z: -60, w: 140, d: 24, indoor: true, fog: () => (flag('tCarp') ? ['#16232b', 10, 64] : ['#0a1216', 7, 44]),
    light: () => (flag('tCarp') ? 'tunnelLit' : 'tunnel'), song: () => songOf('ves_tunnel', 'ves_inn') });
  const fogOf = p => (typeof p.fog === 'function' ? p.fog() : p.fog);
  const P = () => (cur && PADS[cur]) || null;
  const toW = (id, lx, lz) => { const p = PADS[id]; return { x: p.x + lx, z: p.z + lz }; };
  // ------------------------------------------------------------ the story's states (part 2): what the builds draw and the town opens
  const qlDone = (s, name, n) => { const l = s && s.lang, L = l && s.ql && s.ql[l] && s.ql[l][l + '.' + name]; return !!(L && L.ch && L.ch[n]); };
  // (the test gates turn every flag on; part 3: state.ves.testNot lists the few they leave to the story, the tunnel seeds' riverUp…)
  const testing = (s, name) => !!(s && s.ves && s.ves.testGates) && !(name && Array.isArray(s.ves.testNot) && s.ves.testNot.includes(name));
  const gateOk = (s, id) => { try { const g = QLINE.GATES[id]; if (g && g.ok) return !!g.ok(s); } catch (e) { /* */ } return null; };
  const tun = (s, k) => !!(s && s.ves && s.ves.tunnel && s.ves.tunnel[k]) || fl(s, 'riverUp');
  const FLAGS = {
    p2: s => { const g = gateOk(s, 'v.p2'); return g !== null ? g : testing(s) || qlDone(s, 'vtown1', 5); },
    stageLit: s => testing(s) || qlDone(s, 'vtown2', 2),
    carpLanterns: s => testing(s) || qlDone(s, 'vtown2', 5),
    // (lead: the teahouse opens for business in its keeper's chapter 1, «Reopening»; before that its door is open from v.p2, for main
    // act 2's chapter 2, but it isn't open to customers)
    teaOpen: s => testing(s) || qlDone(s, 'vtea', 1),
    // part 3 (W-B3; the helpers' contract): the hill and the path from v.p3, the iron door from main act 3's chapter 2 (the keeper's keys),
    // the river up from its chapter 4 (the carp free, the gate open), the town dressed for the festival from its chapter 5's opening (and
    // after), the keeper's lantern from his chapter 5; the dungeon's progress (VES.tunnelSet), all of it on once the river is up
    p3: s => { const g = gateOk(s, 'v.p3'); return g !== null ? g : testing(s) || qlDone(s, 'vtown2', 5); },
    tunnelOpen: s => testing(s, 'tunnelOpen') || qlDone(s, 'vtown3', 2),
    // (lead: the river is up from the moment the wheel lifts the gate, VES.tunnelSet('opened'), so chapter 4's walk back and the boats
    // afloat at Grandpa Yu's pier happen on high water; the chapter done keeps it up)
    riverUp: s => testing(s, 'riverUp') || qlDone(s, 'vtown3', 4) || !!(s && s.ves && s.ves.tunnel && s.ves.tunnel.opened),
    festival: s => testing(s, 'festival') || qlDone(s, 'vtown3', 5) || (qlDone(s, 'vtown3', 4) && gateOk(s, 'v.fest') === true),
    keeperLamp: s => testing(s, 'keeperLamp') || qlDone(s, 'vkeeper', 5),
    tSluice: s => tun(s, 'sluice'), tLamps: s => tun(s, 'lamps'), tGrille: s => tun(s, 'grille'), tSilt: s => tun(s, 'silt'), tCarp: s => tun(s, 'carp'),
  };
  // a flag in a state: state.ves.testFlags { name: true / false } overrides one (tests only)
  function fl(s, name) {
    if (!s || !FLAGS[name]) return false;
    const o = s.ves && s.ves.testFlags; if (o && Object.prototype.hasOwnProperty.call(o, name)) return !!o[name];
    return !!FLAGS[name](s);
  }
  function flag(name) { return fl(G && G.state, name); }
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
    // (part 3's three, stand-ins in VE1's old town until its build has them: hall in front of the house on the little square south of the
    // big bridge, lanterngate on the river's quay by the water stage, toHill at the middle street's east end, upriver)
    old: { spots: { pier: [-20, 24, PI], bridge: [0, -6, 0], stage: [24, 24, PI], willow: [-30, -10, 0], well: [-12, -20, 0], innDoor: [-36, -26, 0], shrine: [34, -18, 0],
      teahouse: [14, -24, 0], entry: [-38, 12, HP], toStation: [-42, 10, HP], toMarket: [42, 10, -HP], toCraft: [42.4, -5, -HP],
      hall: [8.2, 14.5, -HP], lanterngate: [16.5, 24.6, 0], toHill: [42.4, 6.8, -HP] },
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
    // part 3: the hill (the path in from the old town in the west, the river along the south coming out of the hill's arch in the east;
    // the keeper's hut and the lookout up the slope in the north, the boat shed, the fishers' bank and the pier on the river) and the
    // tunnel (the iron door at the west end, the towpath along the north wall, the dark water along the south; its rooms in a row: the
    // door, the sluice hall, the echo gallery, the silt chamber, the Dragon Gate and its wheel at the east end)
    hill: { spots: { foot: [-30, 2, HP], shed: [-10, 12, PI], bank: [8, 14, PI], hut: [20, -4, 0], mouth: [35, 12, HP], lookout: [26, -22, -HP],
      entry: [-40, 6, HP], toOld: [-43, 6, HP], ironDoor: [40.5, 5, HP], pier: [-24, 16, PI] },
    water: [[-45, 45, 18, 30]], signs: [['hill', -38, 2.6], ['hut', 22, -8.4], ['gauge', 38, 15.6], ['irondoor', 42.4, 3.2], ['team', -10, 8.4], ['lookout', 26, -25.4]], ground: '#6f6a74' },
    tunnel: { spots: { door: [-58, -5, HP], sluice: [-34, -5, HP], gallery: [-8, -5, HP], silt: [16, -5, HP], gate: [50, -4, HP], wheel: [56, -9, HP], entry: [-63, -5, HP],
      toHill: [-67, -5, -HP], levers: [-34, -9.5, PI], lamp1: [-15, -9, PI], lamp2: [-7, -9, PI], lamp3: [1, -9, PI], grille: [10, -5, HP], boat: [26, 1.2, PI] },
    water: [[-70, 70, 2, 12]], signs: [['tdoor', -58, -11.6], ['tsluice', -34, -11.6], ['tgallery', -8, -11.6], ['tsilt', 16, -11.6], ['tgate', 50, -11.6]], ground: '#4a4a50',
    lamps: [[-60, -10], [-36, -10], [-10, -10], [14, -10], [44, -10]] },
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
    const lp = L.lamps || (p.indoor ? [[-8, -4], [8, 4]] : Array.from({ length: 8 }, (_, i) => [-p.w / 2 + 6 + i * (p.w - 12) / 7, (i % 2 ? -1 : 1) * (p.d / 2 - 7)]));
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
    // (part 3, the tunnel: cold blue-green air and the lanterns' warm key; once the murk's gone, the carp free, a calm lit cave)
    tunnel: { hc: '#6d8aa0', hg: '#0e1418', hi: 0.4, sc: '#ffb070', si: 0.22 },
    tunnelLit: { hc: '#a6bccb', hg: '#2a2622', hi: 0.52, sc: '#ffc98e', si: 0.34 },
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
    const L = lights(true), k = LIGHT[typeof p.light === 'function' ? p.light() : p.light] || LIGHT.dusk;
    if (L.hemi) { L.hemi.color.set(k.hc); L.hemi.groundColor.set(k.hg); L.hemi.intensity = k.hi; }
    if (L.sun) { L.sun.color.set(k.sc); L.sun.intensity = k.si; }
  }
  // the pad's fog (and an indoor pad's background): set again only when it changes (part 3: the tunnel's clears once the carp is free)
  let fogKey = null;
  function fogNow(p) {
    const f = fogOf(p), k = f.join();
    if (k !== fogKey) { fogKey = k; G.w3d.setInterior({ fog: f[0], near: f[1], far: f[2] }); }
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
    fogKey = null; fogNow(p);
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
    G.w3d.setInterior(null); fogKey = null; lights(false); G.fx.birds = null;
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
  // (from a pad, the way toward another: the walking link to take; part 2's craft street and teahouse are reached from the old town;
  // part 3's hill from the old town (its path upriver), the tunnel from the hill (the iron door))
  const WAY = { station: { old: 'toOld', market: 'toOld', inn: 'toOld', craft: 'toOld', tea: 'toOld', hill: 'toOld', tunnel: 'toOld' },
    old: { station: 'toStation', market: 'toMarket', inn: 'innDoor', craft: 'toCraft', tea: 'teahouse', hill: 'toHill', tunnel: 'toHill' },
    market: { old: 'toOld', station: 'toOld', inn: 'toOld', craft: 'toOld', tea: 'toOld', hill: 'toOld', tunnel: 'toOld' }, inn: { station: 'door', old: 'door', market: 'door', craft: 'door', tea: 'door', hill: 'door', tunnel: 'door' },
    craft: { old: 'toOld', station: 'toOld', market: 'toOld', inn: 'toOld', tea: 'toOld', hill: 'toOld', tunnel: 'toOld' }, tea: { old: 'door', station: 'door', market: 'door', inn: 'door', craft: 'door', hill: 'door', tunnel: 'door' },
    hill: { old: 'toOld', station: 'toOld', market: 'toOld', inn: 'toOld', craft: 'toOld', tea: 'toOld', tunnel: 'ironDoor' },
    tunnel: { hill: 'toHill', old: 'toHill', station: 'toHill', market: 'toHill', inn: 'toHill', craft: 'toHill', tea: 'toHill' } };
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
  // the open errands to a named spot on a pad ([{ x, z (pad coordinates), r, label, run, spot, line, why }]); part 3: a spot with a
  // beforeErrand hook runs it first (hooked: the prompt or the Talk row runs the hook, then the errand's own run if it says true)
  function errandsHere(padId) {
    const out = []; if (typeof QLINE === 'undefined' || !QLINE.errands) return out;
    let list = []; try { list = QLINE.errands() || []; } catch (e) { list = []; }
    for (const e of list) {
      const g = e.go; if (!g || typeof g !== 'object' || typeof g.spot !== 'string') continue;
      const [pd, key] = g.spot.split('.'); if (pd !== padId) continue;
      const at = errandXZ(pd, key); if (!at) continue;
      const label = String(g.label || e.label || 'Look');
      out.push({ x: at.x, z: at.z, r: g.r || 2.2, label, run: hooked(g.spot, { spot: g.spot, line: e.line, label, why: e.why, run: e.run }), spot: g.spot, line: e.line, why: e.why });
    }
    return out;
  }
  // ------------------------------------------------------------ part 3: a hook before a spot errand (VES.beforeErrand; the contract): VG2's
  // fights at the Dragon Gate and the wheel, VG3's leap at the gate of lanterns. fn(errand) → true (the errand goes on) | false (it stays
  // open: a fight lost, to try again). VES.busy is on while it runs, so nothing else offers itself.
  const BEFORE = {};
  function beforeErrand(spot, fn) { if (typeof fn === 'function') BEFORE[String(spot)] = fn; else delete BEFORE[String(spot)]; }
  let hooking = false;
  function hooked(spot, e) {
    if (!BEFORE[spot]) return e.run;
    return async () => {
      const fn = BEFORE[spot]; if (!fn) return e.run();
      if (hooking) return false;
      hooking = true; const was = busy; busy = true; let goOn = false;
      try { goOn = (await fn({ spot: e.spot, line: e.line, label: e.label, why: e.why })) === true; } catch (err) { console.error('[ves] beforeErrand', spot, err); goOn = false; }
      finally { busy = was; hooking = false; }
      return goOn && typeof e.run === 'function' ? e.run() : false;
    };
  }
  // ------------------------------------------------------------ part 3: the dungeon's progress (VG2: the sluice opened, the lanterns lit, the
  // grille unlocked, the silt chamber calm, the carp free): saved; the tunnel pad, if its build read the flag, is made again as soon as
  // nothing's going on (update's once-a-second check, brought forward)
  const TKEYS = ['sluice', 'lamps', 'grille', 'silt', 'carp', 'opened'];      // (opened: the wheel turned, the gate up: the river rises)
  function tunnelSet(key, on = true) {
    if (!TKEYS.includes(key) || !G) { console.warn('[ves] tunnelSet: no such key', key); return false; }
    const st = S(), t = st.tunnel || (st.tunnel = {});
    if (on) t[key] = true; else delete t[key];
    save();
    if (inside && cur === 'tunnel') atT = 0;
    return true;
  }
  // where a spot errand's prompt stands (pad coordinates): on the spot; on a spot that's also a walking link (e.g. the inn's door), a step
  // out toward the pad's middle, so both prompts show
  function errandXZ(pd, key) {
    const b = BUILT[pd], s = b && b.spots[key]; if (!s) return null;
    let x = s.x, z = s.z;
    if (Object.keys(LINKS[pd] || {}).some(k => b.spots[k] && Math.hypot(b.spots[k].x - x, b.spots[k].z - z) < 1.0)) { const d = Math.hypot(x, z) || 1; x -= x / d * 1.6; z -= z / d * 1.6; }
    return { x, z };
  }
  // (a person standing on the spot: two prompts on one spot would hide one of them, so the errand's prompt takes their Talk's place
  // (interactables) and their Talk menu lists it too (errandsAt). Part 3: only a host with a Talk (VESP's: Pp.talks); someone another
  // module stands there for a scene leaves the prompt where it is)
  const someoneAt = (padId, x, z) => Object.values(PEOPLE).find(Pp => Pp.talks && Pp.pad === padId && Pp.g.visible !== false && Math.hypot(Pp.g.position.x - x, Pp.g.position.z - z) < 1.2) || null;
  const errandsAt = (padId, Pp) => errandsHere(padId).filter(it => someoneAt(padId, it.x, it.z) === Pp);
  // the walking links: [the pad it goes to, the spot you come in by there, the prompt]
  const LINKS = {
    station: { toOld: ['old', 'toStation', 'Walk into the old town'] },
    old: { toStation: ['station', 'toOld', 'To the station'], toMarket: ['market', 'toOld', 'To the night market'], innDoor: ['inn', 'door', 'Into the inn'],
      toCraft: ['craft', 'toOld', 'To the craft street'], teahouse: ['tea', 'door', 'Into the teahouse'], toHill: ['hill', 'toOld', 'The path upriver'] },
    market: { toOld: ['old', 'toMarket', 'To the old town'] },
    inn: { door: ['old', 'innDoor', 'Out to the old town'] },
    craft: { toOld: ['old', 'toCraft', 'To the old town'] },
    tea: { door: ['old', 'teahouse', 'Out to the old town'] },
    hill: { toOld: ['old', 'toHill', 'Down to the old town'], ironDoor: ['tunnel', 'toHill', 'Through the iron door'] },
    tunnel: { toHill: ['hill', 'ironDoor', 'Out to the hill'] },
  };
  // links that wait for the story (part 2): until the flag's on, the prompt says why, and E reads the notice or thinks a line; hide: no
  // prompt at all until then (part 3's path upriver: before p3 nothing of part 3 shows)
  const SHUT = {
    'old.toCraft': { flag: 'p2', label: 'The craft street: closed for the evening', run: () => readSign('closed') },
    'old.teahouse': { flag: 'p2', label: 'The teahouse: shut', run: async () => { think('tea.shut', 4); } },
    'old.toHill': { flag: 'p3', hide: true },
    'hill.ironDoor': { flag: 'tunnelOpen', label: 'The iron door: locked', run: () => doorShut() },
  };
  const linkOpen = (pd, k) => { const g = SHUT[pd + '.' + k]; return !g || flag(g.flag); };
  // the iron door before the keeper's keys: the keeper calls from his hut, «Nobody goes in.» (his rig on the hill; your own thought if
  // he isn't out)
  async function doorShut() {
    if (busy) return; busy = true;
    try {
      const K = Object.values(PEOPLE).find(Pp => Pp.host === 'v.keeper' && Pp.pad === cur && Pp.g.visible !== false);
      snd('wood');
      if (!K) { think('door.shut', 4); return; }
      lock(true);
      const Y = G.sim.you; faceTo(K, Y.x, Y.z);
      const mx = (K.api.x + Y.x) / 2, mz = (K.api.z + Y.z) / 2, p = P();
      shot([Y.x - p.x + (Y.x - K.api.x) * 0.35 + 1.4, 3.0, Y.z - p.z + (Y.z - K.api.z) * 0.35 + 2.2], [mx - p.x, 1.2, mz - p.z], 0.6);
      await say(K, 'door.no');
    } finally { lock(false); busy = false; }
  }
  function interactables() {
    if (!inside || !cur || busy || STORY.busy) return [];
    const p = P(), b = BUILT[cur], out = [];
    const W = it => { const gy = it.y !== undefined ? it.y : (b.ground ? b.ground(it.x, it.z) : 0); out.push(Object.assign({}, it, { x: p.x + it.x, z: p.z + it.z, y: p.y + gy })); };
    for (const fn of ITEMS[cur] || []) { try { for (const it of fn() || []) if (it) W(it); } catch (e) { console.error('[ves] items', e); } }
    // (a host standing on an open errand's spot steps aside: the errand's own prompt takes their Talk's place, where they stand and as far
    // as their Talk reaches, until it's done; in their Talk menu it came first behind a choice, the bridge's and the stage's errands)
    const aside = new Set();
    for (const it of errandsHere(cur)) {
      const Pp = someoneAt(cur, it.x, it.z);
      if (!Pp) { W(it); continue; }
      aside.add(Pp.api);
      W(Object.assign({}, it, { x: Pp.g.position.x, z: Pp.g.position.z, r: Math.max(it.r || 0, 2.6), atHost: true }));
    }
    if (aside.size) for (let i = out.length - 1; i >= 0; i--) if (out[i].label === 'Talk' && aside.has(out[i].p)) out.splice(i, 1);
    for (const s of b.signs || []) W({ x: s.x, z: s.z, r: 1.7, label: 'Read', run: () => readSign(s.k) });
    for (const [k, [to, at, label]] of Object.entries(LINKS[cur] || {})) {
      const s = b.spots[k]; if (!s) continue;
      if (linkOpen(cur, k)) W({ x: s.x, z: s.z, r: 1.8, label, run: () => walk(to, at) });
      else { const g = SHUT[cur + '.' + k]; if (!g.hide) W({ x: s.x, z: s.z, r: 1.8, label: g.label, run: g.run }); }
    }
    // (the ferry at a pier; part 3: the hill's pier before the river's up has no boat, just your own thought)
    const bs = boatSpot(cur);
    if (bs && S().arrived) W(stopOpen(cur) ? { x: bs.px, z: bs.pz, r: 2.0, label: 'Ferry', run: () => ferry.ride() } : { x: bs.px, z: bs.pz, r: 2.0, label: 'The ferry pier', run: async () => { think('ferry.dry', 4); } });
    // (people first: a sign right by someone you can talk to waits until you step away from them, e.g. the inn's desk sign in front of
    // Auntie Jian, who stands behind her counter)
    const Y = G.sim.you, talkNear = out.some(it => (it.label === 'Talk' || it.atHost) && Math.hypot(it.x - Y.x, it.z - Y.z) < it.r);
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
  // (part 2: the craft street's pier is the fourth stop, from v.p2 on; part 3: the hill's is the fifth, listed from p3 but closed until
  // the river is up: STOP_SEEN)
  const BOATS = {}, PIERS = ['station', 'old', 'market', 'craft', 'hill'], STOP_FLAG = { craft: 'p2', hill: 'riverUp' }, STOP_SEEN = { hill: 'p3' };
  const stopOpen = id => !STOP_FLAG[id] || flag(STOP_FLAG[id]);
  const stopListed = id => stopOpen(id) || (!!STOP_SEEN[id] && flag(STOP_SEEN[id]));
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
  // (part 3: a pier that reaches past the ground you can walk on, like the hill's, whose walk box ends at the bank, has its prompt at the
  // pier's foot on the bank instead, so the ferry can always be reached)
  function boatSpot(id) {
    const b = BUILT[id], s = b && b.spots.pier; if (!s) return null;
    const yaw = s.yaw !== undefined ? s.yaw : PI, f = fwd(yaw), ba = b.spots.boatAt || null, p = PADS[id];
    let px = s.x - f.x * 1.4, pz = s.z - f.z * 1.4;
    const wk = b.walk || (p ? [-p.w / 2 + 2, p.w / 2 - 2, -p.d / 2 + 2, p.d / 2 - 2] : null);
    if (wk) { const cx = clamp(px, wk[0] + 0.3, wk[1] - 0.3), cz = clamp(pz, wk[2] + 0.3, wk[3] - 0.3); if (Math.hypot(px - cx, pz - cz) > 1.2) { px = cx; pz = cz; } }
    return { x: ba ? ba.x : s.x - f.x * 2.4, z: ba ? ba.z : s.z - f.z * 2.4, ry: ba && ba.ry !== undefined ? ba.ry : yaw,
      y: ba && ba.y !== undefined ? ba.y : b.water !== undefined ? b.water : b.placeholder ? 0.02 : -0.35, px, pz, pier: s, yaw };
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
    listed: () => PIERS.filter(stopListed),
    async ride(to) {
      if (busy) return false; busy = true; lock(true);
      try {
        const l = lang();
        if (!to) {
          const opts = ferry.listed().filter(id => id !== cur).map(id => ({ label: T.stop(id), sub: stopOpen(id) ? X().STOPS[id].en : `${X().STOPS[id].en}: ${X().en('ferry.low.sub', l)}`, value: id }));
          to = await UI.choose(plainT(X().line('ferry.where', l).t) || 'Where to?', opts);
        }
        if (to && to !== cur && PADS[to] && !stopOpen(to) && stopListed(to)) { await lowWater(); return false; }
        if (!to || to === cur || !PADS[to] || !stopOpen(to)) return false;
        const st = S(), first = (st.rides || 0) < 2;
        const ok = await boatRide(to, { man: 'v.ferry', lines: first ? ['ferry.call'] : [], arrive: 'ferry.arr.' + to });
        if (ok) { st.rides = (st.rides || 0) + 1; save(); try { DICT.log('listen', 2, 1); } catch (e) { /* */ } }
        return ok;
      } finally { lock(false); busy = false; }
    },
  };
  // (part 3: the hill's stop before the river's up: the ferryman says it's too low up there; himself if he's on this pad, else his voice
  // from the pier)
  async function lowWater() {
    const man = Object.values(PEOPLE).find(Pp => Pp.host === 'v.ferry' && Pp.pad === cur && Pp.g.visible !== false), bs = boatSpot(cur), p = P();
    const sp = man || (bs ? { api: { x: p.x + bs.px, y: p.y + 0.2, z: p.z + bs.pz, top: 1.9, talking: false, get name() { return hostName('v.ferry'); } } } : null);
    if (sp) await say(sp, 'ferry.low'); else think('ferry.dry', 4);
  }
  // ------------------------------------------------------------ every frame, inside
  let atT = 0;
  function update(dt, t) {
    if (!inside || !cur) return;
    const p = P(), b = BUILT[cur], Y = G.sim.you;
    if (G.sim.lock && !STORY.busy && !busy) { G.sim.lock = 0; G.cam.override = null; }      // (a scene that broke off never leaves you frozen)
    if (skyM && skyM.visible) skyM.position.copy(G.w3d.camera.position);
    try { if (typeof VESB !== 'undefined' && VESB && VESB.U && VESB.U.uFocus) VESB.U.uFocus.value.set(Y.x, (Y.ry !== undefined ? Y.ry : Y.y) + 1.0, Y.z); } catch (e) { /* */ }
    lightPad(p); fogNow(p); G.fx.birds = 0;
    try { if (b.anim) b.anim(dt, t); } catch (e) { /* */ }
    const bt = BOATS[cur];
    if (bt && STOP_FLAG[cur] && !busy) bt.visible = stopOpen(cur);          // (part 3: no boat up at the hill until the river's up)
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
  // ------------------------------------------------------------ the way home (QUESTS.target, so the mini-map's pin and Ask Mimo): a
  // goal on none of the pads is back home (a quest of Alba's, Meridiana's: theirs answer with Alba's spots while you're here), so the
  // way there is the train on the station's platform, from another pad the way to the station (final polish, 2026-12-11)
  const onPads = p => Object.values(PADS).some(q => Math.abs(p.x - q.x) <= q.w / 2 + 4 && Math.abs(p.z - q.z) <= q.d / 2 + 4);
  function wayHome(p) {
    if (!inside || !cur || !p || !isFinite(p.x) || !isFinite(p.z) || onPads(p)) return null;
    const w = spotAt('station.platform'); if (!w) return null;
    return { x: w.x, z: w.z, home: true, hint: cur === 'station' ? '{mimo} hops onto the platform. The way home is the evening train!' : '{mimo} looks back toward the station. The way home is the evening train!' };
  }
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
  const SEED = (typeof location !== 'undefined' && (location.search.match(/[?&]ves=(ticket|arrive|old|market|inn|app|all|craft|tea|p2all|p2|p3all|p3|hill|tunnel|boss|river|fest)\b/) || [])[1]) || null;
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
    const keep = JSON.parse(JSON.stringify(S())), back = cur, Y = G.sim.you, M = G.sim.mimo, pos0 = { x: Y.x, y: Y.y, z: Y.z, yaw: Y.yaw, mx: M.x, mz: M.z };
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
    try { await part3Tests(ok, step); } catch (e) { ok(false, `part 3's tests broke: ${e && e.stack || e}`); }
    const st = S(); for (const k of Object.keys(st)) delete st[k]; Object.assign(st, keep);
    if (back) go(back, st.at && st.at.pad === back ? { x: st.at.x, z: st.at.z, yaw: st.at.yaw } : null, { quiet: true });
    else {
      // (outside before: back where you stood, so a test never leaves you at Alba's platform, where a new game's prologue greets you
      // and waits; final polish, 2026-12-11)
      leave(); Object.assign(Y, { x: pos0.x, y: pos0.y, z: pos0.z, yaw: pos0.yaw }); M.x = pos0.mx; M.z = pos0.mz; G.sim.snap();
    }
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
    // (part 3's flags off, whatever the save: these are part 2's checks)
    const P3OFF = { p3: false, tunnelOpen: false, riverUp: false, festival: false, keeperLamp: false };
    // before part 2: the lane's notice, the teahouse shut, no craft stop, nobody new about
    st.testFlags = Object.assign({ p2: false }, P3OFF);
    go('old', null, { quiet: true }); await step(0.2);
    let its = interactables();
    ok(near(its, 'old', 'toCraft', /closed for the evening/) && !its.some(it => it.label === 'To the craft street'), 'part 1: the lane to the craft street isn’t closed');
    ok(near(its, 'old', 'teahouse', /shut/) && !its.some(it => it.label === 'Into the teahouse'), 'part 1: the teahouse door isn’t shut');
    ok(!ferry.stops().includes('craft'), 'part 1: the ferry stops at the craft street');
    ok(rigs2().length === 6 && rigs2().every(P => P.g.visible === false), 'part 1: part 2’s people are out already');
    // part 2: the lane and the door open, the fourth stop, the six at their places
    st.testFlags = Object.assign({ p2: true }, P3OFF);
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
    st.testFlags = Object.assign({ p2: true, stageLit: true, carpLanterns: false }, P3OFF);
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
    // a spot errand's E prompt on the craft street and in the teahouse; on a spot someone stands at, it takes their Talk's place
    if (typeof QLINE !== 'undefined' && QLINE.errands) {
      const e0 = QLINE.errands, mk = (spot, label) => ({ line: 'test', go: { spot, label }, label, why: 'a test', run: () => null });
      QLINE.errands = () => [mk('craft.bench', 'TEST bench'), mk('craft.lantern', 'TEST lantern'), mk('tea.window', 'TEST window')];
      // (lead: part 2's hosts are out only from v.p2 on, so the test gates open it for this check, whatever the save, then go back)
      const tg0 = S().testGates; S().testGates = true;
      try {
        go('craft', null, { quiet: true }); await step(0.3); its = interactables();
        ok(near(its, 'craft', 'bench', /^TEST bench$/), 'no errand prompt at craft.bench');
        const L = VP && VP.rig('v.lantern', 'craft'), pc = PADS.craft;
        ok(!!L && its.some(it => it.label === 'TEST lantern' && it.atHost && Math.hypot(it.x - (pc.x + L.g.position.x), it.z - (pc.z + L.g.position.z)) < 0.05) && !its.some(it => it.label === 'Talk' && it.p === L.api), 'the errand at craft.lantern doesn’t take the lantern maker’s Talk prompt, where they stand');
        go('tea', null, { quiet: true }); its = interactables();
        ok(near(its, 'tea', 'window', /^TEST window$/), 'no errand prompt at tea.window');
      } finally { QLINE.errands = e0; if (tg0 === undefined) delete S().testGates; else S().testGates = tg0; }
    }
  }
  // part 3's (W-B3; the helpers' contract): the flags from the story, the test gates, testNot and the overrides; the dungeon's progress
  // (tunnelSet); the path upriver, the iron door, the ferry's fifth stop, each locked then open; the hook before a spot errand (a hill spot
  // and a tunnel spot: false, then true; VES.busy while it runs); on a host's spot the errand's prompt takes their Talk's place; the
  // spots from afar; the six new people; the songs and the tunnel's fog; the crowds; the idle lines; the seeds. (padTests puts back
  // state.ves; this, state.ql.)
  async function part3Tests(ok, step) {
    const s = G.state, st = S(), l = lang(), ql0 = JSON.stringify(s.ql || {}), VP = typeof VESP !== 'undefined' && VESP ? VESP : null;
    const near = (items, pd, k, re) => { const sp = BUILT[pd].spots[k], p = PADS[pd]; return !!sp && items.some(it => re.test(it.label) && Math.hypot(it.x - (p.x + sp.x), it.z - (p.z + sp.z)) < 0.6); };
    const setQL = (name, ns) => { const q = s.ql || (s.ql = {}), L = q[l] || (q[l] = {}); if (!ns) delete L[l + '.' + name]; else L[l + '.' + name] = { ch: Object.fromEntries(ns.map(n => [n, { best: 'B', plays: 1, t: 1 }])), cur: null }; };
    const clear = () => { for (const k of ['testFlags', 'testGates', 'testNot', 'tunnel']) delete st[k]; };
    const F7 = ['p3', 'tunnelOpen', 'riverUp', 'festival', 'keeperLamp', 'tSluice', 'tCarp'];
    const e0 = typeof QLINE !== 'undefined' ? QLINE.errands : null, b0 = Object.assign({}, BEFORE);
    try {
      ok(PADS.hill && !PADS.hill.indoor && PADS.tunnel && PADS.tunnel.indoor, 'part 3: the hill outdoors, the tunnel indoors');
      // the flags from the story
      clear(); for (const n of ['vtown2', 'vtown3', 'vkeeper']) setQL(n, null);
      ok(!F7.some(flag), `part 3: flags on before the story: ${F7.filter(flag).join()}`);
      setQL('vtown2', [1, 2, 3, 4, 5]); ok(flag('p3') && !flag('tunnelOpen'), 'part 3: main act 2 done, and p3 isn’t on');
      setQL('vtown3', [1, 2]); ok(flag('tunnelOpen') && !flag('riverUp') && !flag('tSluice'), 'part 3: act 3’s chapter 2 done, and the iron door isn’t open');
      setQL('vtown3', [1, 2, 3, 4]); ok(flag('riverUp') && flag('tSluice') && flag('tCarp') && flag('festival') === (gateOk(s, 'v.fest') === true), 'part 3: act 3’s chapter 4 done, and the river isn’t up (or the festival isn’t v.fest’s)');
      setQL('vtown3', [1, 2, 3, 4, 5]); ok(flag('festival'), 'part 3: act 3 done, and no festival');
      setQL('vkeeper', [1, 2, 3, 4, 5]); ok(flag('keeperLamp'), 'part 3: the keeper’s chapter 5 done, and his lantern isn’t lit');
      for (const n of ['vtown3', 'vkeeper']) setQL(n, null);
      // the test gates (all on), testNot (left to the story), testFlags (one overridden)
      st.testGates = true; ok(F7.every(flag), `part 3: the test gates leave flags off: ${F7.filter(k => !flag(k)).join()}`);
      st.testNot = ['riverUp', 'festival', 'keeperLamp'];
      ok(flag('tunnelOpen') && !flag('riverUp') && !flag('festival') && !flag('keeperLamp') && !flag('tSluice'), 'part 3: testNot doesn’t leave the river to the story');
      setQL('vtown3', [1, 2, 3, 4]); ok(flag('riverUp') && flag('tCarp'), 'part 3: with testNot, the story can’t raise the river'); setQL('vtown3', null);
      st.testFlags = { tunnelOpen: false }; ok(!flag('tunnelOpen') && flag('p3'), 'part 3: testFlags doesn’t override a part 3 flag'); delete st.testFlags;
      // the dungeon's progress
      ok(tunnelSet('sluice') && st.tunnel.sluice === true && flag('tSluice') && !flag('tLamps'), 'part 3: tunnelSet(sluice)');
      // (a key that isn't one: tunnelSet says so in the console, which this check expects, so it's kept quiet here)
      const bad = (() => { const w0 = console.warn; console.warn = () => { }; try { return tunnelSet('nope'); } finally { console.warn = w0; } })();
      ok(tunnelSet('sluice', false) && !flag('tSluice') && !bad, 'part 3: tunnelSet(sluice, false), or a key that isn’t one');
      st.testNot = ['riverUp', 'festival', 'keeperLamp'];
      ok(!flag('riverUp') && tunnelSet('opened') && flag('riverUp') && flag('tLamps') && !flag('festival'), 'part 3: the wheel turned (tunnelSet(opened)), and the river isn’t up');
      tunnelSet('opened', false); ok(!flag('riverUp'), 'part 3: tunnelSet(opened, false), and the river stays up'); delete st.testNot;
      // the path upriver: no prompt before p3; then there, and it walks to the hill and back (lead: as someone who's been to Vespera, the
      // piers' prompts are theirs; a plain load hasn't arrived: padTests puts state.ves back after)
      clear(); setQL('vtown2', null); st.arrived = true; st.rowed = true;      // (and rowed in: arrived alone is a first evening cut short, ves_train.js)
      go('old', null, { quiet: true }); await step(0.2); let its = interactables();
      ok(!near(its, 'old', 'toHill', /./) && !Object.values(PEOPLE).some(Pp => VP && VP.PART3.includes(Pp.host) && Pp.g.visible !== false), 'part 3: before p3, the path upriver or a part 3 host shows');
      ok(!ferry.listed().includes('hill'), 'part 3: before p3, the ferry lists the hill');
      st.testGates = true; st.testNot = ['tunnelOpen', 'riverUp', 'festival', 'keeperLamp']; setQL('vtown2', [1, 2, 3, 4, 5]);
      go('old', null, { quiet: true }); await step(0.2); its = interactables();
      ok(near(its, 'old', 'toHill', /^The path upriver$/), 'part 3: no path upriver from the old town');
      ok(!!BUILT.old.spots.hall && !!BUILT.old.spots.lanterngate, 'part 3: no town hall or lantern gate spot in the old town');
      ok(ferry.listed().includes('hill') && !ferry.stops().includes('hill'), `part 3: the hill’s stop before the river is up: listed ${ferry.listed().join()}, open ${ferry.stops().join()}`);
      await walk('hill', 'toOld'); ok(cur === 'hill' && inside, 'part 3: the path upriver doesn’t reach the hill');
      // the iron door, locked; the hill's pier, dry
      its = interactables();
      ok(near(its, 'hill', 'ironDoor', /^The iron door: locked$/) && !its.some(it => it.label === 'Through the iron door'), 'part 3: the iron door isn’t locked before the keeper’s keys');
      ok(near(its, 'hill', 'toOld', /^Down to the old town$/), 'part 3: no way down to the old town');
      const bsH = boatSpot('hill'), pH = PADS.hill;
      ok(!!bsH && its.some(it => it.label === 'The ferry pier' && Math.hypot(it.x - (pH.x + bsH.px), it.z - (pH.z + bsH.pz)) < 0.6) && !its.some(it => it.label === 'Ferry'), 'part 3: the hill’s pier offers a ferry before the river is up');
      // (every pier's prompt within reach (2 m) of the ground you can walk on: the hill's walk box ends at the bank, short of its pier)
      for (const id of PIERS) {
        const b = built(id), bs = boatSpot(id), pd = PADS[id]; if (!b || !bs) continue;
        const wk = b.walk || [-pd.w / 2 + 2, pd.w / 2 - 2, -pd.d / 2 + 2, pd.d / 2 - 2], d = Math.hypot(bs.px - clamp(bs.px, wk[0], wk[1]), bs.pz - clamp(bs.pz, wk[2], wk[3]));
        ok(d < 1.5, `part 3: ${id}’s ferry prompt is ${d.toFixed(1)} m past the ground you can walk on`);
      }
      // (the iron door opens with tunnelOpen; the tunnel and back)
      st.testNot = ['riverUp', 'festival', 'keeperLamp']; its = interactables();
      ok(near(its, 'hill', 'ironDoor', /^Through the iron door$/), 'part 3: the iron door doesn’t open with tunnelOpen');
      await walk('tunnel', 'toHill'); ok(cur === 'tunnel' && inside && PADS.tunnel.indoor, 'part 3: the iron door doesn’t lead into the tunnel');
      its = interactables(); ok(near(its, 'tunnel', 'toHill', /^Out to the hill$/), 'part 3: no way out of the tunnel');
      ok(fogOf(PADS.tunnel)[2] < 50 && PADS.tunnel.light() === 'tunnel', 'part 3: the tunnel isn’t dark before the carp is free');
      tunnelSet('carp'); ok(fogOf(PADS.tunnel)[2] > 50 && PADS.tunnel.light() === 'tunnelLit', 'part 3: the tunnel doesn’t clear once the carp is free'); tunnelSet('carp', false);
      ok(['ves_tunnel', 'ves_inn'].includes(PADS.tunnel.song()) && ['ves_hill', 'ves_dusk'].includes(PADS.hill.song()), 'part 3: the hill’s or the tunnel’s song');
      // the spots from afar: from the tunnel the way out, from the old town the way up; on the pad, the spot itself
      const sw = (pd, k) => { const b = BUILT[pd], sp = b && b.spots[k]; return sp ? { x: PADS[pd].x + sp.x, z: PADS[pd].z + sp.z } : null; };
      const same = (a, b) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < 0.05;
      ok(same(QLINE.spots.at('tunnel.gate'), sw('tunnel', 'gate')) && same(QLINE.spots.at('old.hall'), sw('tunnel', 'toHill')), 'part 3: the spots from the tunnel');
      go('old', null, { quiet: true }); ok(same(QLINE.spots.at('tunnel.sluice'), sw('old', 'toHill')) && same(QLINE.spots.at('hill.hut'), sw('old', 'toHill')), 'part 3: the spots from the old town');
      // the hook before a spot errand: a hill spot and a tunnel spot (nobody stands there), false then true; a host's spot in their Talk
      if (e0) {
        const ran = [], mk = (spot, label) => ({ line: 'test', go: { spot, label }, label, why: 'a test', run: () => { ran.push(spot); return 'ran'; } });
        QLINE.errands = () => [mk('hill.lookout', 'TEST lookout'), mk('tunnel.sluice', 'TEST sluice'), mk('hill.mouth', 'TEST mouth')];
        let say = false, busyIn = null, got = null;
        const hook = async e => { busyIn = busy; got = e; return say; };
        beforeErrand('hill.lookout', hook); beforeErrand('tunnel.sluice', hook); beforeErrand('hill.mouth', hook);
        for (const [pd, k, label] of [['hill', 'lookout', 'TEST lookout'], ['tunnel', 'sluice', 'TEST sluice']]) {
          go(pd, null, { quiet: true }); await step(0.2); its = interactables();
          const it = its.find(i => i.label === label);
          ok(!!it && near(its, pd, k, new RegExp('^' + label + '$')), `part 3: no errand prompt at ${pd}.${k}`);
          if (!it) continue;
          say = false; ran.length = 0; const r1 = await it.run();
          ok(r1 === false && !ran.length && busyIn === true && !busy && got && got.spot === `${pd}.${k}` && got.label === label, `part 3: the hook said false at ${pd}.${k}, and the errand ran (or VES.busy was off)`);
          say = true; const r2 = await it.run();
          ok(r2 === 'ran' && ran[0] === `${pd}.${k}` && !busy, `part 3: the hook said true at ${pd}.${k}, and the errand didn’t run`);
        }
        go('hill', null, { quiet: true }); await step(0.2);
        const E = VP && VP.rig('v.eng', 'hill'), itsH = interactables(), mouth = itsH.find(i => i.label === 'TEST mouth');
        ok(!!E && E.g.visible !== false && !!mouth && mouth.atHost && !itsH.some(i => i.label === 'Talk' && i.p === E.api), 'part 3: the errand at hill.mouth doesn’t take the engineer’s Talk prompt');
        if (mouth) { say = true; ran.length = 0; await mouth.run(); ok(ran[0] === 'hill.mouth', 'part 3: the hook doesn’t wrap the errand where a host stands'); }
      }
      // the six new people, at their places, out from p3
      if (VP) for (const id of VP.PART3) {
        const home = VESQ.HOME[id], [pd] = home.split('.'), R = VP.rig(id, pd);
        ok(!!R && R.g.visible !== false && !!X().HELLO[id] && (X().IDLE[id] || []).length === 3, `part 3: ${id} isn’t out at ${home}, or has no words`);
      }
      // the idle lines for the story so far: the guide's low river goes once it's up
      const idl = f => X().idleNow('v.guide', n => n === f);
      ok(idl('none').includes('idle.guide.2') && !idl('riverUp').includes('idle.guide.2') && idl('festival').includes('idle.guide.f1'), 'part 3: the guide’s idle lines don’t follow the river');
      // (the news first: each state's list starts with its new line, and counts its own chats)
      const fresh = Object.keys(X().IDLE_STATE).every(id => X().IDLE_STATE[id].every(([f, ks]) => new RegExp(`\\.(${f === 'keeperLamp' ? 'lamp' : f === 'festival' ? 'f1' : 'r1'})$`).test(ks[0])));
      ok(fresh && X().idleState('v.keeper', n => n === 'festival' || n === 'keeperLamp') === 'keeperLamp' && X().idleState('v.guide', () => false) === '', 'part 3: a state’s idle list doesn’t start with its news');
      // the crowds: the river up (the old town's banks), then the festival (the old town and the market); never in a wall or the water
      st.testNot = ['festival', 'keeperLamp'];
      go('old', null, { quiet: true }); await step(1.2);
      const cr = k => (VP && VP.crowd ? VP.crowd(k) : null);
      let C = cr('old.river');
      ok(!!C && C.g.visible && C.at.length >= 6 && C.talkers.length >= 2 && C.talkers.every(P => P.g.visible !== false && !P.solid), `part 3: the river crowd in the old town (${C ? C.at.length + ' placed, ' + C.talkers.length + ' talking' : 'none'})`);
      if (C) {
        const p = PADS.old, bad = C.at.filter(q => { let x = p.x + q.x, z = p.z + q.z; for (const c of BUILT.old.solids) [x, z] = pushOne(c, x, z, 0.4); return Math.hypot(x - p.x - q.x, z - p.z - q.z) > 1e-3; });
        ok(!bad.length, `part 3: crowd members in a wall or the water: ${bad.length}`);
        its = interactables(); ok(C.talkers.every(P => its.some(it => it.label === 'Talk' && it.who === 'ves:crowd' && Math.hypot(it.x - P.api.x, it.z - P.api.z) < 0.6)), 'part 3: a crowd talker without a Talk prompt');
      }
      st.testNot = ['keeperLamp']; go('old', null, { quiet: true }); await step(1.2);
      const C2 = cr('old.fest');
      ok(!!C2 && C2.g.visible && C2.at.length >= 10 && (!C || (!C.g.visible && C.talkers.every(P => P.g.visible === false))), `part 3: the festival crowd in the old town (${C2 ? C2.at.length : 'none'}), the river crowd gone`);
      go('market', null, { quiet: true }); await step(1.2);
      const C3 = cr('market.fest'); ok(!!C3 && C3.g.visible && C3.at.length >= 8, `part 3: the festival crowd in the market (${C3 ? C3.at.length : 'none'})`);
      ok([songOf('ves_fest', 'ves_market')].includes(PADS.market.song()), 'part 3: the market’s festival song');
      go('old', null, { quiet: true }); ok(PADS.old.song() === songOf('ves_fest', 'ves_stage', 'ves_dusk'), 'part 3: the old town’s festival song');
      // the seeds: each where the contract says, with its flags (state.ves and state.ql put back after)
      const v0 = JSON.stringify(st), q1 = JSON.stringify(s.ql || {});
      const SEEDS = { p3: ['old', { p3: true, tunnelOpen: false }], hill: ['hill', { tunnelOpen: true, riverUp: false }], tunnel: ['tunnel', { tunnelOpen: true, riverUp: false, tSluice: false }],
        boss: ['tunnel', { tGrille: true, tSilt: false, tCarp: false, riverUp: false }], river: ['old', { riverUp: true, festival: gateOk(s, 'v.fest') === true }], fest: ['old', { riverUp: true, festival: true }],
        p3all: ['hill', { riverUp: true, festival: true, keeperLamp: true }] };
      if (typeof api.seed === 'function') for (const [k, [pd, want]] of Object.entries(SEEDS)) {
        try { api.seed(k); } catch (e) { ok(false, `part 3: seed ${k}: ${e && e.message}`); continue; }
        if (k === 'river') want.festival = gateOk(s, 'v.fest') === true;
        const bad = Object.entries(want).filter(([f, v]) => flag(f) !== v).map(([f]) => f);
        ok(cur === pd && inside && !bad.length, `part 3: seed ${k}: at ${cur}, flags off: ${bad.join()}`);
        if (k === 'p3') ok(VP && VP.PART3.every(id => !QLINE.HOSTS[id].met(s)), 'part 3: seed p3 meets part 3’s people');
        if (k === 'tunnel') ok(QLINE.status(l + '.vtown3', 3).k !== 'locked', 'part 3: seed tunnel: main act 3’s chapter 3 is locked');
      }
      const st2 = S(); for (const k of Object.keys(st2)) delete st2[k]; Object.assign(st2, JSON.parse(v0)); s.ql = JSON.parse(q1);
    } finally {
      if (e0) QLINE.errands = e0;
      for (const k of Object.keys(BEFORE)) delete BEFORE[k]; Object.assign(BEFORE, b0);
      s.ql = JSON.parse(ql0);
    }
  }
  if (typeof STORY !== 'undefined' && STORY.init && !STORY.init._ves) {
    const i0 = STORY.init;
    STORY.init = function (game) { const v = i0.apply(this, arguments); try { init(game); } catch (e) { console.error('[ves] init', e); } return v; };
    STORY.init._ves = true;
  }
  const api = {
    Y0, PADS, BUILT, PEOPLE, BOATS, LOOKS, pad, go, leave, built, person, place, show, faceTo, say, think, lock, shot, card, readSign, items, tick, toW,
    spotAt, hostAt, errandsAt, boatRide, boatSpot, ferry, interactables, update, song, areaAt, ownMap, mapMarks, mapDots, MARKS, INITS, wayHome,
    flag, FLAGS, rebuild, stale,
    // part 3 (W-B3): the dungeon's progress, the hook before a spot errand, a flag in a given state (tests)
    tunnelSet, beforeErrand, flagIn: fl, TKEYS,
    onBuild: fn => { BUILDS.push(fn); for (const [id, b] of Object.entries(BUILT)) { try { fn(id, b); } catch (e) { console.error('[ves] onBuild', e); } } },
    songOverride: null, S: () => S(), save, plainT, lang, hostName, T,
    get inside() { return inside; }, get cur() { return cur; }, get busy() { return busy; }, set busy(v) { busy = !!v; },
    // (saved while inside: you're on Alba's platform in the save; Vespera's own spot is in state.ves.at, and a load takes you back there)
    get OUTSIDE() { return { x: 2.2, z: 62.2, yaw: PI }; },
    leaveRoom() { leave(); },
    seed() {},
    _: { pushOne, groundY, MAPS, SEED, OUTER, padTests, part2Tests, PH, LINKS, WAY, SHUT, linkOpen, walk, refresh, nearStage, BEFORE, errandsHere, stopOpen, stopListed, lowWater, doorShut },
  };
  return api;
})();
