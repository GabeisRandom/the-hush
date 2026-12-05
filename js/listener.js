'use strict';
// LISTENER: the neighbor who listens (every language). She sits on the bench at the plaza's east-north-east side (the bench at
// 340°, (−1.17, −149.2), facing the fountain) with a notebook, a headset round her neck (thirty years as Alba's telephone
// operator) and a thermos of tea that's always gone cold. When the Hush came people went quiet; she kept listening, so she
// knows who could use a hand. She never gossips (gossip is noise: Chapter 5's `din_chis`); she only says who needs help.
// Her words are in listener_text.js (LISTXT): es Doña Nati · pt Dona Zélia · de Frau Mertens · zh 许阿姨 · ja トモエさん.
//   She's there once you've met Rosa (flags.rosa), in today's world, outdoors. E «Talk»: the first time, who she is and her
//   number (a chat on the phone, PHONE.contact); then her panel (#lis, body.ls-open: UI.cardUp() holds toasts and stamps):
//   1 Who needs help: rumors, the side quests you haven't found yet that you can reach now (their region, their world,
//     their language, their chapter), nearest first, one line each (a template per language from the quest's data: its giver,
//     its place; a quest's own line where it deserves one). «Pin it» puts its giver on the compass and the mini-map
//     (QUESTS.pins); once that quest starts it's tracked for you (you picked it: QUESTS.track(id, 'user')).
//   2 Your favors: the open side quests, nearest / quickest (fewest steps left) / by region, «n of N done» and per region;
//     Track (QUESTS.track(id, 'user'): the compass, the mini-map and Q follow it).
//   3 I'm stuck: a hint ladder for the tracked side quest, one rung per ask: where to go (its place, on the compass), who and
//     why (the step's own text), then a word you'll need (the step's word, a {w.} word, or how a model starts; never a graded
//     answer whole).
//   Every ten favors done, a thank-you and a little something: coins, and at 10 and 20 a cosmetic for Mimo (TALK's People page).
// The phone: her chat «Who needs help near me?» (the three nearest rumors, «📍 Pin» buttons), «I'm stuck on…» (the ladder),
// «Thank you!»; anywhere, Meridiana and the time worlds too.
//   LISTENER.init(game) · update(dt, t, you) · mapMark(dpr) · open(tab) · close() · check() → [] · measure() · _ (tests)
// State: G.state.lis { met, pin, rungs: { id: { step, n } }, thanked, again, seen }.
const LISTENER = (() => {
  let G = null, B = null;
  const X = () => LISTXT;
  const lang = () => (G && G.state && G.state.lang) || (typeof UI !== 'undefined' && UI.lang) || 'es';
  const isCL = l => l === 'zh' || l === 'ja';
  const isC = () => isCL(lang());
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plainL = (s, l = lang()) => (isCL(l) && typeof CJK !== 'undefined' ? CJK.plain(String(s || ''), { lang: l }) : String(s || ''));
  const cap = s => String(s || '').replace(/^(\s*[¿¡«"“'(]*)(\p{Ll})/u, (m, p, c) => p + c.toUpperCase());
  const snd = k => { try { Sound.play(k); } catch (e) { /* (no audio yet) */ } };
  const S = () => { const s = G.state; return s.lis || (s.lis = { met: false, pin: null, rungs: {}, thanked: 0, again: 0, seen: false }); };
  const fl = () => (G && G.state && G.state.flags) || {};
  // her name in the language (plain, in the mode), and in English lines ({lis})
  const myName = (l = lang()) => plainL(X().NAME[l] || X().NAME.es, l);
  const mimoName = () => (G && G.state && G.state.mimoName) || 'Mimo';

  // ================================================================ where: the bench, the regions
  const PLAZA = { x: -10, z: -146 };
  const BENCH = (() => { const a = 340 * Math.PI / 180, x = PLAZA.x + Math.cos(a) * 9.4, z = PLAZA.z + Math.sin(a) * 9.4; return { x, z, yaw: Math.atan2(PLAZA.x - x, PLAZA.z - z) }; })();
  // along the bench (its long side) and forward (toward the fountain)
  const along = (d, f = 0) => ({ x: BENCH.x + Math.cos(BENCH.yaw) * d + Math.sin(BENCH.yaw) * f, z: BENCH.z - Math.sin(BENCH.yaw) * d + Math.cos(BENCH.yaw) * f });
  const SEAT = along(-0.36, 0.06), FLASK = along(0.42, 0);
  const STATION = { x: 2.2, z: 64.5 };
  // the regions (today's map), for "what you're looking for is in…": a center and a size each
  const CENTERS = { alba: [-10, -150, 48], oldq: [-25, -232, 45], corn: [20, -88, 22], molinar: [215, -152, 70], remanso: [-160, -150, 95], quarry: [90, -262, 40],
    gardens: [200, -70, 45], peaks: [205, -258, 40], port: [-205, -82, 60], ruins: [142, 12, 70], marsh: [-20, -345, 90] };
  function regionAt(x, z) { let best = 'alba', bd = 1e9; for (const [k, [cx, cz, r]] of Object.entries(CENTERS)) { const d = Math.hypot(x - cx, z - cz) / r; if (d < bd) { bd = d; best = k; } } return best; }
  const centerOf = key => { const c = CENTERS[key]; return c ? { x: c[0], z: c[1] } : (key === 'meridiana' ? STATION : { x: PLAZA.x, z: PLAZA.z }); };
  // TIME's region ids for her places (Chapter 4's worlds)
  const TREG = { alba: 'alba', molinar: 'molinar', remanso: 'lake', quarry: 'quarry', gardens: 'gardens', peaks: 'peaks', port: 'port', ruins: 'ruins', marsh: 'marsh' };

  // ================================================================ the quests: where each one is, when you can reach it, who gives it
  // only in their own language (the languages' own characters)
  const LANG_ONLY = { domino: ['es'], mu: ['es'], lu: ['es'], phonk: ['pt'], cv: ['pt'], fm: ['pt'], adolf: ['de'], 'adolf.round': ['de'], wm: ['de'], dn: ['de'],
    zc: ['zh'], ny: ['zh'], mt: ['ja'], sg: ['ja'], anime: ['ja'], dance: ['ja'], school: ['zh', 'ja'] };
  // started by the story itself (a letter, a debate, a beat of Chapter 5): nothing to find, so never a rumor
  const AUTO = new Set(['academy', 'life.mail', 'life.hall', 'mer.pet', 'mer.tutor', 'mer.fish', 'mer.scale', 'mer.rec', 'mer.fau', 'mer.santi', 'mer.cor', 'mer.wil',
    'mer.car', 'mer.tap', 'mer.bill', 'mer.ivan2', 'mer.col', 'mer.santi2', 'mer.permit', 'mer.port', 'mer.hearing']);
  // the time worlds' givers: their names come from each world's own cast (every language, zh / ja in the notation)
  const TXT = { PTXT: () => (typeof PTXT !== 'undefined' ? PTXT : null), APTXT: () => (typeof APTXT !== 'undefined' ? APTXT : null), AFTXT: () => (typeof AFTXT !== 'undefined' ? AFTXT : null),
    MPTXT: () => (typeof MPTXT !== 'undefined' ? MPTXT : null), MFTXT: () => (typeof MFTXT !== 'undefined' ? MFTXT : null), LPTXT: () => (typeof LPTXT !== 'undefined' ? LPTXT : null),
    LFTXT: () => (typeof LFTXT !== 'undefined' ? LFTXT : null), QPTXT: () => (typeof QPTXT !== 'undefined' ? QPTXT : null), QFTXT: () => (typeof QFTXT !== 'undefined' ? QFTXT : null),
    GPTXT: () => (typeof GPTXT !== 'undefined' ? GPTXT : null), GFTXT: () => (typeof GFTXT !== 'undefined' ? GFTXT : null), PKPTXT: () => (typeof PKPTXT !== 'undefined' ? PKPTXT : null),
    PKFTXT: () => (typeof PKFTXT !== 'undefined' ? PKFTXT : null), PTPTXT: () => (typeof PTPTXT !== 'undefined' ? PTPTXT : null), PTFTXT: () => (typeof PTFTXT !== 'undefined' ? PTFTXT : null),
    RUPTXT: () => (typeof RUPTXT !== 'undefined' ? RUPTXT : null), RUFTXT: () => (typeof RUFTXT !== 'undefined' ? RUFTXT : null), MHPTXT: () => (typeof MHPTXT !== 'undefined' ? MHPTXT : null),
    MHFTXT: () => (typeof MHFTXT !== 'undefined' ? MHFTXT : null) };
  const CAST = { 'time.seed': 'PTXT.helper', 'ap.page': 'APTXT.felix', 'ap.letter': 'APTXT.rosita', 'ap.robes': 'APTXT.clara', 'ap.mistakes': 'APTXT.julian', 'ap.bread': 'APTXT.elena',
    'af.capsule': 'AFTXT.beto', 'af.pond': 'AFTXT.sofi', 'af.sami': 'AFTXT.luci', 'af.book': 'AFTXT.luci', 'af.bread': 'AFTXT.nilo',
    'mol.stone': 'MPTXT.builder', 'mol.wheel': 'MPTXT.ciro', 'mol.marbles': 'MPTXT.kid', 'mol.warn': 'MFTXT.ciro', 'mol.pinwheel': 'MFTXT.dani', 'mol.market': 'MFTXT.lupe',
    'lk.bench': 'LPTXT.builder', 'lk.shells': 'LPTXT.marina', 'lk.oar': 'LPTXT.bartolo', 'lk.warn': 'LFTXT.bartolo', 'lk.boat': 'LFTXT.lucho', 'lk.party': 'LFTXT.marina',
    'qr.song': 'QPTXT.efrain', 'qr.canary': 'QPTXT.cande', 'qr.menu': 'QPTXT.cook', 'qr.warn': 'QFTXT.rocio', 'qr.letters': 'QFTXT.rocio', 'qr.day': 'QFTXT.efrain',
    'gd.paint': 'GPTXT.painter', 'gd.kite': 'GPTXT.polo', 'gd.hive': 'GPTXT.keeper', 'gd.warn': 'GFTXT.melisa', 'gd.tea': 'GFTXT.bento', 'gd.seeds': 'GFTXT.dalia',
    'pk.cuckoo': 'PKPTXT.tobias', 'pk.book': 'PKPTXT.teo', 'pk.sled': 'PKPTXT.pili', 'pk.warn': 'PKFTXT.tobias', 'pk.board': 'PKFTXT.ines', 'pk.snow': 'PKFTXT.teo',
    'pb.plaque': 'PTPTXT.fisher', 'pb.spyglass': 'PTPTXT.dora', 'pb.cat': 'PTPTXT.fishmonger', 'pf.gulls': 'PTFTXT.marino', 'pf.soup': 'PTFTXT.wei', 'pf.miso': 'PTFTXT.yuki',
    'ru.mark': 'RUPTXT.farmer', 'ru.trowel': 'RUPTXT.fermin', 'ru.photo': 'RUPTXT.photo', 'rf.casts': 'RUFTXT.salome', 'rf.tales': 'RUFTXT.dario', 'rf.garden': 'RUFTXT.nadia',
    'mp.note': 'MHPTXT.ramiro', 'mp.willow': 'MHPTXT.nieves', 'mp.lantern': 'MHPTXT.marisol', 'mf.warn': 'MHFTXT.marisol', 'mf.shadows': 'MHFTXT.lolo', 'mf.punt': 'MHFTXT.tadeo' };
  const castOf = id => { const c = CAST[id]; if (!c) return null; const [m, k] = c.split('.'), M = TXT[m] && TXT[m](); const T = M && (M.CAST || M.NAMES); return (T && T[k]) || null; };     // (AFTXT keeps its people in NAMES)
  // the time worlds by id: [place, world]
  const TIMEQ = [[/^(ap\.|time\.seed)/, 'alba', 'past'], [/^(af\.|time\.promise)/, 'alba', 'future'], [/^mol\.(stone|wheel|marbles)$/, 'molinar', 'past'], [/^mol\./, 'molinar', 'future'],
    [/^lk\.(bench|shells|oar)$/, 'remanso', 'past'], [/^lk\./, 'remanso', 'future'], [/^qr\.(song|canary|menu)$/, 'quarry', 'past'], [/^qr\./, 'quarry', 'future'],
    [/^gd\.(paint|kite|hive)$/, 'gardens', 'past'], [/^gd\./, 'gardens', 'future'], [/^pk\.(cuckoo|book|sled)$/, 'peaks', 'past'], [/^pk\./, 'peaks', 'future'],
    [/^pb\./, 'port', 'past'], [/^pf\./, 'port', 'future'], [/^ru\./, 'ruins', 'past'], [/^rf\./, 'ruins', 'future'], [/^mp\./, 'marsh', 'past'], [/^mf\./, 'marsh', 'future']];
  // the place of the others: by id, then by the giver's words
  const PLACE_ID = { 'tl.cat': 'alba', 'tl.parcel': 'alba', 'tl.kite': 'molinar', 'tl.sign': 'molinar', 'tl.shy': 'remanso', 'mg.plaza': 'alba', 'mg.hustlers': 'molinar',
    corn: 'corn', cemetery: 'oldq', 'port.crabs': 'port', 'port.travel': 'port', 'marsh.shadows': 'marsh', 'marsh.drill': 'marsh', 'ruins.jar': 'ruins' };
  const PLACE_RX = [['meridiana', /Meridiana/], ['marsh', /Candil|Gray Marsh/], ['ruins', /Sunken Ruins|dig camp/], ['port', /Port Brisa/], ['peaks', /Frost Peaks|Escarcha/],
    ['gardens', /Bloom Gardens/], ['quarry', /Quarry Caves/], ['remanso', /Mirror Lake|Remanso/], ['molinar', /Molinar/], ['corn', /corn maze/], ['oldq', /gravekeeper|Old Quarter/]];
  // when you can reach a place: you've been there (its arrival flags), or a later bell says you have (the bells go in order:
  // Molinar's mill 1, the lake 2, the quarry 3, the gardens 4, the peaks 5, the port 6, the ruins 7, the marsh 8)
  const bells = s => s.flags.bells || 0;
  const REACH = {
    alba: s => !!s.flags.rosa, oldq: s => !!s.flags.rosa, corn: s => !!(s.flags.rosa || s.flags.guide), molinar: s => !!(s.flags.molinar || s.flags.ciro || bells(s) >= 1),
    remanso: s => !!(s.flags.remanso || s.flags.marina || bells(s) >= 2), quarry: s => !!(s.flags.camp || s.flags.quarry || s.flags.cande || bells(s) >= 3),
    gardens: s => !!(s.flags.gardens || s.flags.gardenGate || s.flags.melisa || bells(s) >= 4), peaks: s => !!(s.flags.peaks || s.flags.drift || s.flags.tobias || bells(s) >= 5),
    port: s => !!(s.flags.portGate || s.flags.port || s.flags.dora || bells(s) >= 6), ruins: s => !!(s.flags.ruins || s.flags.ruinsSlide || bells(s) >= 7),
    marsh: s => !!(s.flags.marsh || s.flags.marshFog || bells(s) >= 8), meridiana: s => !!(s.ch5 && (s.ch5.arrived || s.ch5.home)),
    vespera: s => !!(s.ves && s.ves.arrived),      // (Vespera, js/ves/: its quest lines' place; ves_train.js tags them and keeps them out of the rumors)
  };
  const readOn = k => { try { return typeof READ !== 'undefined' && !!READ.on && !!READ.on(k); } catch (e) { return false; } };
  const startedId = id => { try { const q = QUESTS.LIST.find(x => x.id === id); return !!(q && q.started(G.state)); } catch (e) { return false; } };
  // a quest's own extra condition, on top of its place (its chapter, a story beat, the module it needs)
  const GATE = {
    'adolf.round': s => (s.flags.bells || 0) >= 1 && !!(s.adolf && s.adolf.job), 'port.crabs': s => !!s.flags.dora, 'marsh.shadows': s => !!s.flags.candil,
    'ruins.jar': s => !!s.flags.ruinsChief, 'mer.notebook': s => !!(s.ch5 && s.ch5.uniArr),
    library: () => readOn('books'), 'read-clock': () => readOn('books'), club: () => readOn('books') && startedId('library'), 'club.cat': () => readOn('books') && startedId('club'),
    quiz: () => readOn(), serial: () => readOn(), 'life.jobs': () => { try { return typeof LIFE !== 'undefined' && !!LIFE.ready && !!LIFE.ready(); } catch (e) { return false; } },
  };
  // where the giver is, when a quest's first step points somewhere else (or nowhere yet)
  const store = p => ({ x: p.x + Math.sin(p.yaw) * 1.6, z: p.z + Math.cos(p.yaw) * 1.6 });
  const npc = id => { try { const n = G.sim.npc(id); return n ? { x: n.x, z: n.z } : null; } catch (e) { return null; } };
  const AT = {
    bread: () => npc('baker'), corn: () => ({ x: 8.6, z: -81.4 }), romance: () => ({ x: -29.2, z: -165.6 }),
    'tl.cat': () => ({ x: -7.4, z: -187.3 }), 'tl.parcel': () => store({ x: -1.25, z: -188.6, yaw: -Math.PI / 2 }), 'tl.kite': () => ({ x: 252.5, z: -165.0 }),
    'tl.sign': () => store({ x: 249.6, z: -162.6, yaw: -Math.PI / 2 }), 'tl.shy': () => ({ x: -138.7, z: -153.5 }),
    phonk: () => ({ x: 16.6, z: -180.2 }), adolf: () => ({ x: -31, z: -184 }), 'adolf.round': () => ({ x: -31, z: -184 }),
    mu: () => ({ x: -22.5, z: -168.2 }), mt: () => ({ x: -22.5, z: -168.2 }), cv: () => ({ x: -22.5, z: -168.2 }), wm: () => ({ x: -22.5, z: -168.2 }), ny: () => ({ x: -22.5, z: -168.2 }),
    fm: () => ({ x: -19.35, z: -170.2 }), lu: () => ({ x: 20.8, z: -153.0 }), domino: () => ({ x: -47.6, z: -161.4 }), zc: () => ({ x: -47.6, z: -161.4 }), sg: () => ({ x: -47.1, z: -161.2 }),
    'read-clock': () => ({ x: 6.0, z: -176.4 }), quiz: () => ({ x: -5.2, z: -127.4 }), serial: () => ({ x: -5.2, z: -127.4 }), club: () => ({ x: -8.7, z: -160.8 }), 'club.cat': () => ({ x: -8.7, z: -160.8 }),
    'port.crabs': () => { try { return (PORT.person && PORT.person('omar')) || PORT.SPOT.omar; } catch (e) { return null; } },
    'port.travel': () => { try { return (PORT.person && PORT.person('dora')) || null; } catch (e) { return null; } },
    'ruins.jar': () => { try { return (RUINS.person && RUINS.person('tula')) || RUINS.SPOT.tula; } catch (e) { return null; } },
  };
  // a home's quest (interiors_quests.js): its house, and its giver
  const hqDef = id => { try { return typeof HQ !== 'undefined' && HQ && HQ.quests ? HQ.quests.find(q => q.id === id) : null; } catch (e) { return null; } };
  function meta(q) {
    if (!q) return null;
    if (q._lis) return q._lis;
    const id = q.id, m = { id, place: 'alba', era: null, langs: LANG_ONLY[id] || null, auto: AUTO.has(id) };
    const tq = TIMEQ.find(([rx]) => rx.test(id));
    if (tq) { m.place = tq[1]; m.era = tq[2]; }
    else if (PLACE_ID[id]) m.place = PLACE_ID[id];
    else if (/^mer\./.test(id)) m.place = 'meridiana';
    else if (/^hq\./.test(id)) { const d = hqDef(id), h = d && d.home || ''; m.place = /^molinar/.test(h) ? 'molinar' : /^remanso/.test(h) ? 'remanso' : 'alba'; }
    else { let g = ''; try { g = String(q.giver || ''); } catch (e) { g = ''; } const hit = PLACE_RX.find(([, rx]) => rx.test(g)); if (hit) m.place = hit[0]; }
    q._lis = m; return m;
  }
  // a Chapter 4 world you can step into: its region's open cracks to that world (time.js)
  function cracksTo(place, era) {
    if (typeof TIME === 'undefined' || !TIME.CRACKS) return [];
    const r = TREG[place]; if (!r) return [];
    let open = false; try { open = !!TIME.open(r); } catch (e) { open = false; }
    if (!open) return [];
    return Object.values(TIME.CRACKS).filter(c => { if (c.region !== r || !(c.worlds || []).includes(era)) return false; try { return !c.gate || !!c.gate(G.state); } catch (e) { return false; } });
  }
  function reachable(q, m = meta(q), s = G.state) {
    if (m.langs && !m.langs.includes(s.lang)) return false;
    if (m.era) { if (!cracksTo(m.place, m.era).length) return false; }
    else { const r = REACH[m.place]; if (r && !r(s)) return false; }
    const g = GATE[q.id]; if (g) { try { if (!g(s)) return false; } catch (e) { return false; } }
    return true;
  }
  // the side quests that exist in this language
  const inLang = (q, l = lang()) => { const m = meta(q); return !m.langs || m.langs.includes(l); };
  const sides = () => (typeof QUESTS !== 'undefined' ? QUESTS.LIST.filter(q => q.kind !== 'main' && inLang(q)) : []);
  const started = q => { try { return !!q.started(G.state); } catch (e) { return false; } };
  const cur = q => { try { return QUESTS.current(q); } catch (e) { return null; } };
  const isDone = q => started(q) && !cur(q);
  const isOpen = q => started(q) && !!cur(q);

  // ------------------------------------------------------------ distances: from you (a room: its door; Meridiana: the station)
  function from() {
    const Y = G.sim.you, room = G.indoorMod && G.indoorMod();
    if (room && typeof MER !== 'undefined' && room === MER) return { x: Y.x, z: Y.z, mer: true };
    if (room && typeof VES !== 'undefined' && room === VES) return { x: Y.x, z: Y.z, ves: true };      // (Vespera, js/ves/ves_city.js: like Meridiana, a world of its own)
    if (room && room.OUTSIDE && !(typeof TIME !== 'undefined' && room === TIME)) return { x: room.OUTSIDE.x, z: room.OUTSIDE.z };
    return { x: Y.x, z: Y.z };
  }
  const distTo = (p, place) => { if (!p) return 1e6; const f = from(); if (f.mer && place !== 'meridiana') return Math.hypot(p.x - STATION.x, p.z - STATION.z) + 400; if (f.ves && place !== 'vespera') return Math.hypot(p.x - STATION.x, p.z - STATION.z) + 400; return Math.hypot(p.x - f.x, p.z - f.z); };
  // where a rumor's pin goes: the way into its world (the nearest open crack), the giver, the quest's own first goal, its place
  function pinOf(q, m = meta(q)) {
    if (m.era) {
      const inThere = typeof TIME !== 'undefined' && TIME.world() === m.era && TIME.regionNow() === TREG[m.place];
      if (inThere) { try { const p = q.steps[0].target(); if (p && isFinite(p.x)) return { x: p.x, z: p.z }; } catch (e) { /* */ } }
      const f = from(), cs = cracksTo(m.place, m.era).map(c => ({ x: c.x, z: c.z }));
      if (cs.length) return cs.reduce((b, c) => (Math.hypot(c.x - f.x, c.z - f.z) < Math.hypot(b.x - f.x, b.z - f.z) ? c : b));
      return centerOf(m.place);
    }
    if (AT[q.id]) { try { const p = AT[q.id](); if (p && isFinite(p.x)) return { x: p.x, z: p.z }; } catch (e) { /* */ } }
    try { const st = q.steps[0], p = st && st.target && st.target(); if (p && isFinite(p.x) && isFinite(p.z)) return { x: p.x, z: p.z }; } catch (e) { /* */ }
    return centerOf(m.place);
  }
  // where a quest's current step points (the favor list, the ladder)
  function goalOf(q) { const st = cur(q); try { const p = st && st.target && st.target(); if (p && isFinite(p.x) && isFinite(p.z)) return { x: p.x, z: p.z }; } catch (e) { /* */ } return pinOf(q); }

  // ================================================================ rumors
  const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const level = () => { try { return typeof DICT !== 'undefined' && DICT.bands ? DICT.bands().overall : 0; } catch (e) { return 0; } };
  // the giver's name in a language: the world's cast, the house's people, CJK.md's names, or the quest's giver (es / pt / de)
  const HON_JA = /(さん|ちゃん|くん|先生|せんせい|親方\|おやかた\]|親方|おやかた|おばあちゃん|おじいちゃん|じい|ばあ|様)$/;
  const jaSan = n => (HON_JA.test(String(n).trim()) ? n : `${n} さん`);
  function latinWho(q) {
    let g = ''; try { g = String(q.giver || ''); } catch (e) { g = ''; }
    g = g.replace(/\s*\([^)]*\)/g, '').split(',')[0].trim().replace(/^(young|little|old)\s+/i, '');
    if (!g || /^(the|a|an|something|someone)\b/i.test(g) || /[぀-ヿ一-鿿]/.test(g)) return null;
    return g;
  }
  function whoOf(q, l = lang()) {
    const c = castOf(q.id);
    let tl = c ? (c[l] || null) : null;
    if (!tl && /^hq\./.test(q.id)) {
      const d = hqDef(q.id), pid = d && d.talk && Object.keys(d.talk)[0];
      if (pid && isCL(l)) {
        try {
          const prof = INTERIORS.profileOf(d.home) || INTERIORS.homes[d.home], ppl = [].concat((prof && prof.people) || [], (prof && prof.up && prof.up.people) || []);
          const p = ppl.find(x => x.id === pid), nm = p && INTERIORS._.NAME_CJ[p.name];
          if (nm && nm[l]) tl = nm[l] + (l === 'zh' && p.role === 'grandma' ? ' [奶奶|nǎi nai]' : l === 'zh' && p.role === 'grandpa' ? ' [爷爷|yé ye]' : '');
        } catch (e) { tl = null; }
      } else if (pid && l === lang()) { try { tl = HQ.n(pid); } catch (e) { tl = null; } }
    }
    if (!tl && isCL(l)) { const n = X().CJ_NAMES[q.id]; tl = n ? n[l] : null; }
    if (!tl && !isCL(l)) tl = latinWho(q);
    if (!tl) return { tl: X().SOMEONE[l], en: 'someone', named: false };
    if (!isCL(l)) tl = tl.replace(/ and /g, X().AND[l]);
    if (l === 'ja') tl = jaSan(tl);
    return { tl, en: isCL(l) ? plainL(tl, l) : tl, named: true };
  }
  // a rumor in a language: { t (the language; zh / ja in the notation), en }
  function rumorLine(q, l = lang(), m = meta(q)) {
    const c = X().CUSTOM[q.id];
    if (c && c[l]) return { t: c[l], en: c.en, custom: true };
    const tier = level() >= 2 ? 1 : 0, who = whoOf(q, l);
    const tpls = X().TPL.filter(tp => (who.named || !tp.name) && !(tp.now && m.era)), tp = tpls[hash(q.id) % tpls.length];
    const at = X().place(m.place, l, m.era), t = X().fill(tp[l][tier], isCL(l) ? { who: who.tl, pl: at } : { who: who.tl, at }, l);
    const en = X().fill(tp.en[tier], { who: who.en, at: X().place(m.place, 'en', m.era) }, 'en');
    return { t: isCL(l) ? t : cap(t), en: cap(en) };
  }
  function rumors() {
    if (!G || typeof QUESTS === 'undefined') return [];
    const s = G.state, out = [];
    for (const q of sides()) {
      const m = meta(q); if (m.auto || started(q) || !reachable(q, m, s)) continue;
      const at = pinOf(q, m); out.push({ q, m, at, d: distTo(at, m.place) });
    }
    return out.sort((a, b) => a.d - b.d || (a.q.id < b.q.id ? -1 : 1));
  }
  // ------------------------------------------------------------ the favor list
  function counts() {
    const all = sides(), by = {};
    let done = 0;
    for (const q of all) { const m = meta(q), r = by[m.place] || (by[m.place] = { done: 0, total: 0 }); r.total++; if (isDone(q)) { r.done++; done++; } }
    return { done, total: all.length, by };
  }
  const stepsLeft = q => { const st = cur(q); return st ? q.steps.length - q.steps.indexOf(st) : 0; };
  function favors(sort = 'near') {
    const list = sides().filter(isOpen).map(q => { const m = meta(q), at = goalOf(q); return { q, m, at, d: distTo(at, m.place), left: stepsLeft(q) }; });
    const ri = k => X().ORDER.indexOf(k);
    if (sort === 'quick') list.sort((a, b) => a.left - b.left || a.d - b.d);
    else if (sort === 'region') list.sort((a, b) => ri(a.m.place) - ri(b.m.place) || a.d - b.d);
    else list.sort((a, b) => a.d - b.d);
    return list;
  }
  // ------------------------------------------------------------ the hint ladder (one rung per ask; it starts again at a new step)
  const fillN = (text, st) => String(text || '').replace(/\{n\}/g, st && st.n ? st.n(G.state) : '');
  const W_SLOT = /\{(w\.[a-z_]+)(?::pl)?\}/g;
  // the word the step needs: its own (st.word), a {w.} word in it you haven't been taught, then any; else how its «model» starts
  function wordOf(st) {
    if (!st) return null;
    const known = id => { try { return LEX.taught(id); } catch (e) { return false; } };
    const has = id => { try { return !!LEX.item(id) && (!isC() || LEX.has(id)); } catch (e) { return false; } };
    if (st.word && has(st.word)) return { id: st.word };
    let text = ''; try { text = `${st.text || ''} ${st.why || ''}`; } catch (e) { text = ''; }
    const ids = [...text.matchAll(W_SLOT)].map(m => m[1]).filter(has);
    const pick = ids.find(id => !known(id)) || ids[0];
    if (pick) return { id: pick };
    const mo = text.match(/«([^»]{2,80})»/);
    if (mo) {
      const s = mo[1].trim(), parts = isC() && typeof CJK !== 'undefined' && CJK.mode(lang()) === 'chars' ? [...s.replace(/\s+/g, '')] : s.split(/\s+/);
      const n = parts.length > 3 ? 2 : 1, start = parts.slice(0, n).join(isC() && CJK.mode(lang()) === 'chars' ? '' : ' ');
      if (parts.length > n) return { start: start.replace(/[,.!?;:，。！？、]+$/, '') + '…' };
    }
    return null;
  }
  function ladder(q, ask) {
    const st = cur(q); if (!st) return null;
    const i = q.steps.indexOf(st), R = S().rungs[q.id] || (S().rungs[q.id] = { step: i, n: 0 });
    if (R.step !== i) { R.step = i; R.n = 0; }
    let max = false;
    if (ask) { if (R.n >= 3) max = true; else R.n++; }
    if (R.n >= 1) try { QUESTS.track(q.id, 'user'); } catch (e) { /* */ }
    const m = meta(q), goal = goalOf(q), crack = m.era && typeof TIME !== 'undefined' && TIME.world() === 'now';
    const place = crack ? m.place : (from().mer ? 'meridiana' : from().ves && m.place === 'vespera' ? 'vespera' : regionAt(goal.x, goal.z)), era = crack ? m.era : null;
    return { q, st, i, n: R.n, max, place, era, word: wordOf(st) };
  }

  // ================================================================ her lines (said in the plaza; mixed on her panel)
  const lis = () => myName();
  // (vars: the slots; a place's slot carries its English too, vars.en: { at })
  function lineOf(key, vars = {}) {
    const v = X().L[key]; if (!v) return { t: '', en: key };
    const l = lang(), t = X().fill(v[l] || '', vars, l), en = X().fill(v.en || '', Object.assign({ lis: lis() }, vars, vars.en || {}), 'en');
    return { t, en };
  }
  // the place in a line ({at} / {pl}) for a language, and in English
  const placeVars = (place, era, l = lang()) => Object.assign(isCL(l) ? { pl: X().place(place, l, era) } : { at: X().place(place, l, era) }, { en: { at: X().place(place, 'en', era) } });
  // a line through the mix, as HTML for her panel (cached while it's open, so its words count once)
  let mixCache = new Map();
  function mix(t, en, key) {
    const k = key + '|' + t + '|' + en;
    if (mixCache.has(k)) return mixCache.get(k);
    let r;
    try { r = STORY.mixHTML(t, en, { key }); } catch (e) { r = { html: E(isC() ? plainL(t) : t), en, full: true, say: t }; }
    mixCache.set(k, r); return r;
  }
  // said in the plaza: a speech bubble over her (the mix, the voice blips; E goes on)
  function say(key, vars) {
    const ln = lineOf(key, vars), p = B && B.p; if (!p) return Promise.resolve();
    p.id = 'lis'; p.name = lis(); p.lines = { en: ln.en, [lang()]: ln.t };
    return STORY.sayInline(p, false);
  }

  // ================================================================ the 3D: her on the bench, her notebook, the thermos
  const LOOK = { skin: '#d9a37a', hair: '#d4cfdb', shirt: '#3f8f86', sleeve: '#3f8f86', pants: '#7a4a6a', shoes: '#5a3a33', glasses: true, old: true, collar: '#fffaf0' };
  const FACE = { skin: '#d9a37a', hair: '#d4cfdb', hairdo: 'bun', dress: '#3f8f86', glasses: true, bg: '#d6efe9' };
  function build() {
    if (B || !G || !G.w3d || !G.w3d.scene || typeof ZHF === 'undefined') return;
    const scene = G.w3d.scene, gy = (x, z) => { try { return WORLD.groundAt ? WORLD.groundAt(x, z) : WORLD.terrainAt(x, z); } catch (e) { return 0.25; } };
    const root = new THREE.Group(); root.name = 'listener'; root.visible = false; scene.add(root);
    const p = ZHF.person(LOOK, { sit: true, seatY: 0.53 });
    // her bun, and her old operator's headset, still on after all these years (a band over her hair, two cups, the mouthpiece)
    { const kh = ZHF.Kit(), r = 0.25;
      kh.ball(0, 0.12, -0.22, 0.12, 0.11, 0.1, LOOK.hair, { ink: 0.012 }).add(ZHF.GEO.tor, '#e8b84a', 0, 0.13, -0.3, 0.035, 0.035, 0.035, 0, 0, 0, { ink: 0 });
      for (let i = 0; i < 8; i++) { const a0 = Math.PI * i / 8, a1 = Math.PI * (i + 1) / 8, R = r * 1.1; kh.rod([Math.cos(a0) * R, Math.sin(a0) * R * 1.02, -0.02], [Math.cos(a1) * R, Math.sin(a1) * R * 1.02, -0.02], 0.02, '#3a3444', { ink: 0.005 }); }
      for (const s of [-1, 1]) kh.cyl(s * r * 1.06, -0.01, -0.01, 0.065, 0.05, '#2b2235', { rz: Math.PI / 2, ink: 0.008 }).cyl(s * r * 1.1, -0.01, -0.01, 0.045, 0.02, '#c2412f', { rz: Math.PI / 2, ink: 0 });
      kh.rod([-r * 1.06, -0.04, 0.02], [-0.12, -0.13, r * 0.95], 0.011, '#2b2235', { ink: 0 }).ball(-0.1, -0.135, r * 0.98, 0.028, 0.024, 0.024, '#2b2235', { ink: 0 });
      ZHF.bake(p.head, kh); }
    // two buttons on her cardigan; her notebook, open on her lap (she's always writing in it); a pencil in her hand
    { const kb = ZHF.Kit(), y = p.hipY;
      for (const by of [0.42, 0.26]) kb.ball(0, y + by, 0.275, 0.024, 0.024, 0.012, '#fffaf0', { ink: 0.004 });
      kb.frame(0, y + 0.2, 0.36, 0).box(0, 0, 0, 0.3, 0.02, 0.2, '#c2412f', { rx: -0.55, ink: 0.007 }).box(0, 0.012, 0, 0.28, 0.012, 0.18, '#fffaf0', { rx: -0.55, ink: 0 });
      for (let i = 0; i < 4; i++) kb.box(0.075, 0.02 + i * 0.025, -0.03 + i * 0.03, 0.1, 0.004, 0.006, '#9aa6c8', { rx: -0.55, ink: 0 });
      kb.free(); ZHF.bake(p.body, kb); }
    { const g = new THREE.Group(), k = ZHF.Kit(); k.rod([0, -0.06, 0.03], [0, 0.08, 0.06], 0.012, '#f2c14e', { ink: 0.004 }).cone(0, -0.075, 0.03, 0.012, 0.03, '#e6c9a0', { rx: Math.PI, ink: 0 });
      ZHF.bake(g, k); g.rotation.set(-0.6, 0, 0.3); p.arms[0].userData.hand.add(g); }
    // (her own pose: both hands in front, on the notebook; and writing, now and then)
    if (ZHF.POSE && !ZHF.POSE.lisNote) { ZHF.POSE.lisNote = [[0.75, -0.32], [0.75, -0.32]]; ZHF.POSE.lisWrite = [[0.95, -0.42], [0.72, -0.3]]; }
    const y0 = gy(SEAT.x, SEAT.z);
    p.x = SEAT.x; p.z = SEAT.z; p.y = y0; p.yaw = p.baseYaw = BENCH.yaw; p.noTurn = true; p.pose = 'lisNote';
    root.add(p.root);
    // on the bench beside her: the thermos and its cup (tea, always gone cold), a little cushion under her
    { const k = ZHF.Kit(), fy = gy(FLASK.x, FLASK.z) + 0.525, cy = y0 + 0.525;
      k.frame(FLASK.x, fy, FLASK.z, BENCH.yaw).cyl(0, 0.14, 0, 0.065, 0.28, '#d9493b', { ink: 0.008 }).cyl(0, 0.3, 0, 0.055, 0.05, '#fffaf0', { ink: 0.006 })
        .cyl(0.16, 0.035, 0.04, 0.045, 0.07, '#fffaf0', { ink: 0.006 }).cyl(0.16, 0.068, 0.04, 0.038, 0.006, '#b07a4a', { ink: 0 });
      k.frame(SEAT.x, cy, SEAT.z, BENCH.yaw).box(0, 0.015, -0.02, 0.5, 0.05, 0.38, '#e8b84a', { ink: 0.006 });
      k.free(); ZHF.bake(root, k); }
    B = { root, p, gy, waveT: 0, lookT: 0 };
  }
  const shownNow = () => {
    if (!G || !G.state || !G.state.flags || !G.state.flags.hatched || !G.state.flags.rosa) return false;
    if (G.indoors && G.indoors()) return false;
    if (typeof TIME !== 'undefined' && TIME.world && TIME.world() !== 'now') return false;
    return !(typeof document !== 'undefined' && document.body && document.body.classList.contains('on-title'));
  };

  // ================================================================ the panel (#lis): keyboard and mouse
  const UI_ = { open: false, tab: 0, sel: 0, sort: 'near', en: false, rows: [], said: null, resolve: null, stuckId: null, note: '' };
  const CSS = `
#lis { position: fixed; inset: 0; z-index: 11; display: grid; place-items: center; font-family: "Trebuchet MS", "Segoe UI", system-ui, sans-serif; color: #2b2235; -webkit-font-smoothing: antialiased; }
#lis.hidden { display: none; } #lis * { box-sizing: border-box; }
#lis .ls-shade { position: absolute; inset: 0; background: rgba(30,22,40,.42); }
#lis .ls-panel { position: relative; width: min(780px, calc(100vw - 16px)); height: min(620px, calc(100vh - 16px)); display: flex; flex-direction: column; background: #fffaf0;
  border: 3px solid #2b2235; border-radius: 20px; box-shadow: 0 0 0 6px #fff, 0 12px 0 5px rgba(43,34,53,.22); overflow: hidden; }
#lis button { font: inherit; font-weight: 800; font-size: 13px; color: #2b2235; background: #fffaf0; border: 2.5px solid #2b2235; border-radius: 11px; padding: 3px 10px; cursor: pointer; box-shadow: 0 3px 0 rgba(43,34,53,.18); }
#lis button:hover { background: #e3f4ef; } #lis button:active { transform: translateY(2px); box-shadow: 0 1px 0 rgba(43,34,53,.18); }
#lis button.go { background: #3f8f86; color: #fff; } #lis button.on { background: #2b2235; color: #fffaf0; }
#lis ruby rt { font-size: 52%; font-weight: 600; opacity: .85; }
#lis .ls-head { display: flex; gap: 12px; align-items: center; padding: 10px 14px 9px; border-bottom: 2px dashed rgba(43,34,53,.2); background: linear-gradient(90deg, #e3f4ef, #fffaf0); }
#lis .ls-face { width: 64px; height: 64px; border-radius: 50%; border: 3px solid #2b2235; background: #fff; flex: 0 0 auto; }
#lis .ls-who { flex: 0 0 auto; max-width: 150px; } #lis .ls-who b { display: block; font: 800 17px Bahnschrift, "Segoe UI", sans-serif; } #lis .ls-who small { display: block; font-size: 11.5px; opacity: .65; line-height: 1.25; }
#lis .ls-say { flex: 1; min-width: 0; position: relative; background: #fff; border: 2.5px solid #2b2235; border-radius: 14px; padding: 6px 10px; font-size: 15.5px; font-weight: 700; line-height: 1.42; box-shadow: 0 3px 0 rgba(43,34,53,.12); }
#lis .ls-say::before { content: ""; position: absolute; left: -11px; top: 18px; border: 8px solid transparent; border-right-color: #2b2235; border-left: 0; }
#lis .w { border-bottom: 2px dotted #3f8f86; } #lis .gl { font-size: .72em; opacity: .7; margin-left: 2px; }
#lis .enl { display: none; font-size: 12px; font-style: italic; font-weight: 600; opacity: .62; margin-top: 2px; } #lis.en .enl { display: block; }
#lis .ls-tools { display: flex; flex-direction: column; gap: 5px; } #lis .ls-tools button { padding: 2px 8px; }
#lis .ls-tabs { display: flex; gap: 6px; padding: 8px 14px 0; } #lis .ls-tabs button { border-radius: 11px 11px 0 0; border-bottom: 0; box-shadow: none; opacity: .62; }
#lis .ls-tabs button.on { opacity: 1; background: #3f8f86; color: #fff; } #lis .ls-tabs kbd { font: 800 10px "Segoe UI", sans-serif; border: 1.5px solid currentColor; border-radius: 4px; padding: 0 3px; margin-right: 5px; }
#lis .ls-tabs i { font-style: normal; font-size: 11px; background: rgba(43,34,53,.12); border-radius: 99px; padding: 0 6px; margin-left: 5px; } #lis .ls-tabs button.on i { background: rgba(255,255,255,.25); }
#lis .ls-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 7px 14px; border-top: 3px solid #3f8f86; background: #f1faf7; font-size: 12.5px; font-weight: 700; }
#lis .ls-bar .chip { background: #fff; border: 1.5px solid rgba(43,34,53,.2); border-radius: 99px; padding: 1px 8px; font-size: 11.5px; } #lis .ls-bar .chip.full { background: #d6efe9; border-color: #3f8f86; }
#lis .ls-bar .sp { flex: 1; } #lis .ls-bar button { font-size: 12px; padding: 1px 8px; }
#lis .ls-list { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 12px 10px; }
#lis .ls-row { display: flex; gap: 10px; align-items: center; padding: 8px 10px; margin: 0 0 6px; border: 2px solid rgba(43,34,53,.14); border-radius: 13px; background: #fff; cursor: pointer; }
#lis .ls-row.sel { border-color: #3f8f86; box-shadow: 0 0 0 3px rgba(63,143,134,.25); background: #f6fffc; }
#lis .ls-row .tx { flex: 1; min-width: 0; } #lis .ls-row .ln { font-size: 15px; font-weight: 700; line-height: 1.4; }
#lis .ls-row .tag { font-size: 11.5px; font-weight: 700; color: #1f6f67; margin-top: 2px; } #lis .ls-row .tag b { color: #2b2235; }
#lis .ls-row .qn { font-size: 14px; font-weight: 800; } #lis .ls-row .qs { font-size: 13px; color: #1f5fb8; font-weight: 700; margin-top: 1px; }
#lis .ls-row .bt { display: flex; flex-direction: column; gap: 4px; flex: 0 0 auto; align-items: flex-end; } #lis .ls-row .bt small { font-size: 11px; opacity: .6; }
#lis .ls-row.pinned { border-color: #3b7ddd; } #lis .ls-row.tracked { border-color: #3b7ddd; background: #f3f7ff; }
#lis .ls-empty { padding: 26px 18px; text-align: center; font-size: 14px; opacity: .65; }
#lis .ls-rung { margin: 0 0 9px; padding: 8px 11px; border-radius: 13px; background: #fff; border: 2px solid rgba(43,34,53,.14); }
#lis .ls-rung .k { font: 800 10.5px "Segoe UI", sans-serif; letter-spacing: .07em; text-transform: uppercase; color: #3f8f86; } #lis .ls-rung .ln { font-size: 15px; font-weight: 700; line-height: 1.4; }
#lis .ls-rung .qd { margin-top: 5px; font-size: 13.5px; line-height: 1.4; background: #f3f7ff; border-radius: 9px; padding: 5px 8px; } #lis .ls-rung .qd b { color: #1f5fb8; }
#lis .ls-rung .wd { margin-top: 6px; display: inline-flex; gap: 8px; align-items: center; background: #fffbe6; border: 2px solid #e8c547; border-radius: 11px; padding: 3px 10px; font-size: 17px; font-weight: 800; }
#lis .ls-rung .wd i { font-size: 12.5px; font-weight: 700; font-style: normal; opacity: .7; } #lis .ls-rung .wd canvas { width: 30px; height: 30px; }
#lis .ls-qhead { font-size: 15px; font-weight: 800; margin: 2px 0 8px; } #lis .ls-qhead small { font-weight: 700; opacity: .6; margin-left: 6px; }
#lis .ls-foot { padding: 6px 14px 8px; font-size: 11.5px; font-weight: 700; opacity: .62; border-top: 2px dashed rgba(43,34,53,.15); display: flex; gap: 10px; }
#lis .ls-foot .nt { margin-left: auto; color: #1f6f67; opacity: 1; }
body.ls-open #objective, body.ls-open #compass, body.ls-open #minimap, body.ls-open #help, body.ls-open .bubble, body.ls-open #thought, body.ls-open .prompt { display: none !important; }
@media (max-width: 720px) { #lis .ls-panel { height: calc(100vh - 8px); width: calc(100vw - 8px); } #lis .ls-who { display: none; } #lis .ls-row { flex-wrap: wrap; } }
`;
  const D = {};
  function dom() {
    if (D.root) return D;
    if (!document.getElementById('lis-css')) { const st = document.createElement('style'); st.id = 'lis-css'; st.textContent = CSS; document.head.appendChild(st); }
    const r = document.createElement('div'); r.id = 'lis'; r.className = 'hidden';
    r.innerHTML = `<div class="ls-shade"></div><div class="ls-panel" role="dialog" aria-label="The listener"><div class="ls-head"><canvas class="ls-face" width="128" height="128"></canvas>`
      + `<div class="ls-who"><b></b><small>on the bench by the fountain · she listens</small></div><div class="ls-say"><div class="ln"></div><div class="enl"></div></div>`
      + `<div class="ls-tools"><button class="ls-hear" title="Hear it">🔊</button><button class="ls-entog" title="Each line in English">EN</button><button class="ls-x" title="Close (Esc)">✕</button></div></div>`
      + `<div class="ls-tabs"></div><div class="ls-bar"></div><div class="ls-list"></div><div class="ls-foot"><span class="ks"></span><span class="nt"></span></div></div>`;
    document.body.appendChild(r);
    const q = s => r.querySelector(s);
    Object.assign(D, { root: r, face: q('.ls-face'), name: q('.ls-who b'), say: q('.ls-say .ln'), sayEn: q('.ls-say .enl'), hear: q('.ls-hear'), en: q('.ls-entog'), x: q('.ls-x'),
      tabs: q('.ls-tabs'), bar: q('.ls-bar'), list: q('.ls-list'), keys: q('.ls-foot .ks'), note: q('.ls-foot .nt') });
    D.x.onclick = () => close();
    q('.ls-shade').onclick = () => close();
    D.en.onclick = () => { UI_.en = !UI_.en; r.classList.toggle('en', UI_.en); D.en.classList.toggle('on', UI_.en); };
    D.hear.onclick = () => { if (UI_.said && UI_.said.say) { try { UI.speak(UI_.said.say); } catch (e) { /* (no voice) */ } } };
    return D;
  }
  // her line at the top of the panel
  function sayTop(key, vars) {
    const ln = lineOf(key, vars), m = mix(ln.t, ln.en, 'lis.' + key);
    UI_.said = m; D.say.innerHTML = m.html; D.sayEn.textContent = m.en || ln.en;
    try { if (isC() && typeof CJK !== 'undefined' && CJK.seen) CJK.seen(ln.t, { lang: lang() }); } catch (e) { /* */ }
  }
  const TABS = () => X().UIX.tabs;
  function render() {
    if (!UI_.open) return;
    const cn = counts(), rs = rumors(), fv = favors(UI_.sort);
    D.tabs.innerHTML = TABS().map((t, i) => `<button data-tab="${i}" class="${UI_.tab === i ? 'on' : ''}"><kbd>${i + 1}</kbd>${E(t)}${i === 0 ? `<i>${rs.length}</i>` : i === 1 ? `<i>${fv.length}</i>` : ''}</button>`).join('');
    D.tabs.querySelectorAll('button').forEach(b => b.onclick = () => setTab(+b.dataset.tab));
    D.keys.textContent = X().UIX.keys; D.note.textContent = UI_.note || '';
    if (UI_.tab === 0) renderRumors(rs);
    else if (UI_.tab === 1) renderFavors(fv, cn);
    else renderStuck(fv);
    const sel = D.list.querySelector('.ls-row.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
  }
  const placeTag = m => `${E(X().REGION_EN[m.place] || m.place)}${m.era ? ` · ${m.era === 'past' ? 'long ago' : 'tomorrow'}` : ''}`;
  const meters = d => (d >= 1e5 ? '' : d > 380 ? 'far' : Math.round(d) + 'm');
  function renderRumors(rs) {
    UI_.rows = rs.map(r => ({ kind: 'rumor', r }));
    sayTop(rs.length ? 'rumors' : 'calm');
    D.bar.innerHTML = `<span>${rs.length ? `${rs.length} ${rs.length === 1 ? 'person' : 'people'} could use a hand · nearest first` : 'Nobody new right now. Come back after the story moves on!'}</span><span class="sp"></span>`
      + (S().pin ? `<button class="unpin">Unpin</button>` : '');
    const ub = D.bar.querySelector('.unpin'); if (ub) ub.onclick = () => { S().pin = null; UI_.note = 'Pin removed.'; render(); };
    if (!rs.length) { D.list.innerHTML = '<div class="ls-empty">She looks around the plaza, smiling. Everyone she knows is busy being fine.</div>'; return; }
    UI_.sel = Math.min(UI_.sel, rs.length - 1);
    D.list.innerHTML = rs.map((r, i) => {
      const ln = rumorLine(r.q, lang(), r.m), mx = mix(ln.t, ln.en, 'lis.r.' + r.q.id), pinned = S().pin === r.q.id;
      let giver = ''; try { giver = String(r.q.giver || ''); } catch (e) { giver = ''; }
      return `<div class="ls-row ${i === UI_.sel ? 'sel' : ''} ${pinned ? 'pinned' : ''}" data-i="${i}"><div class="tx"><div class="ln">${mx.html}</div><div class="enl">${E(mx.en || ln.en)}</div>`
        + `<div class="tag">◆ <b>${UI.weave(r.q.title)}</b> · ${E(UI.enCJ ? UI.enCJ(giver) : giver)} · ${placeTag(r.m)}</div></div>`
        + `<div class="bt"><button class="${pinned ? 'on' : 'go'}" data-pin="${i}">${E(pinned ? X().UIX.pinned : X().UIX.pin)}</button><small>${E(meters(r.d))}</small></div></div>`;
    }).join('');
    wireRows();
    D.list.querySelectorAll('[data-pin]').forEach(b => b.onclick = e => { e.stopPropagation(); UI_.sel = +b.dataset.pin; act(); });
  }
  function renderFavors(fv, cn) {
    UI_.rows = fv.map(f => ({ kind: 'favor', f }));
    sayTop(cn.done ? 'favors' : fv.length ? 'favors0' : 'nofavors', { n: cn.done, total: cn.total });
    // (only the places you've been: the others' names would give the story away)
    const chips = X().ORDER.filter(k => cn.by[k] && (!REACH[k] || REACH[k](G.state))).map(k => { const b = cn.by[k]; return `<span class="chip ${b.done >= b.total ? 'full' : ''}" title="${E(X().REGION_EN[k])}">${E(X().REGION_EN[k])} ${b.done}/${b.total}</span>`; }).join('');
    const sorts = Object.entries(X().UIX.sorts).map(([k, t]) => `<button data-sort="${k}" class="${UI_.sort === k ? 'on' : ''}">${E(t)}</button>`).join('');
    D.bar.innerHTML = `<span><b>${cn.done} of ${cn.total}</b> favors done</span>${chips}<span class="sp"></span>${sorts}`;
    D.bar.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { UI_.sort = b.dataset.sort; UI_.sel = 0; render(); });
    if (!fv.length) { D.list.innerHTML = `<div class="ls-empty">No open favors. The first tab has people who could use you!</div>`; return; }
    UI_.sel = Math.min(UI_.sel, fv.length - 1);
    let t = null; try { t = QUESTS.tracked(); } catch (e) { t = null; }
    let lastPlace = null;
    D.list.innerHTML = fv.map((f, i) => {
      const st = cur(f.q), isT = t === f.q, head = UI_.sort === 'region' && f.m.place !== lastPlace ? `<div class="tag" style="margin:8px 2px 4px;font-size:12px">${E(X().REGION_EN[f.m.place])}</div>` : '';
      lastPlace = f.m.place;
      return head + `<div class="ls-row ${i === UI_.sel ? 'sel' : ''} ${isT ? 'tracked' : ''}" data-i="${i}"><div class="tx"><div class="qn">◆ ${UI.weave(f.q.title)}</div>`
        + `<div class="qs">${st ? UI.weave(fillN(st.text, st)) : ''}</div><div class="tag">${placeTag(f.m)} · ${f.left} ${f.left === 1 ? 'step' : 'steps'} left${f.d < 1e5 ? ' · ' + E(meters(f.d)) : ''}</div></div>`
        + `<div class="bt"><button class="${isT ? 'on' : 'go'}" data-track="${i}">${E(isT ? X().UIX.tracking : X().UIX.track)}</button><button data-hint="${i}">${E(X().UIX.hint)}</button></div></div>`;
    }).join('');
    wireRows();
    D.list.querySelectorAll('[data-track]').forEach(b => b.onclick = e => { e.stopPropagation(); UI_.sel = +b.dataset.track; act(); });
    D.list.querySelectorAll('[data-hint]').forEach(b => b.onclick = e => { e.stopPropagation(); UI_.sel = +b.dataset.hint; hintFor(fv[UI_.sel].q); });
  }
  // the quest the ladder is about: the one you're tracking (a side quest), or the one you picked here
  function stuckQuest() {
    let t = null; try { t = QUESTS.tracked(); } catch (e) { t = null; }
    if (t && t.kind !== 'main' && isOpen(t)) return t;
    const q = UI_.stuckId && QUESTS.LIST.find(x => x.id === UI_.stuckId);
    return q && isOpen(q) ? q : null;
  }
  function rungHTML(L) {
    let h = '';
    const block = (k, key, vars, extra) => { const ln = lineOf(key, vars), mx = mix(ln.t, ln.en, 'lis.' + key + '.' + L.q.id); return `<div class="ls-rung"><div class="k">${E(k)}</div><div class="ln">${mx.html}</div><div class="enl">${E(mx.en || ln.en)}</div>${extra || ''}</div>`; };
    if (L.n >= 1) h += block('Where', 'rung1', placeVars(L.place, L.era));
    if (L.n >= 2) { const why = (() => { try { return L.st.why || ''; } catch (e) { return ''; } })(); h += block('Who and why', 'rung2', {}, `<div class="qd"><b>◆ ${UI.weave(fillN(L.st.text, L.st))}</b><br>${UI.weave(why)}</div>`); }
    if (L.n >= 3) {
      const w = L.word;
      if (w && w.id) {
        const it = LEX.item(w.id) || {}, src = isC() ? LEX.src(w.id) : LEX.form(w.id), shown = isC() ? CJK.html(src, { lang: lang(), ruby: 'always' }) : E(src);
        try { LEX.expose(w.id); } catch (e) { /* */ }
        h += block('A word', 'rung3', {}, `<div class="wd">${it.icon ? `<canvas data-icon="${E(it.icon)}" width="60" height="60"></canvas>` : ''}<span>${shown}</span><i>${E(it.en || '')}</i><button data-sayw="${E(w.id)}" title="Hear it">🔊</button></div>`);
      } else if (w && w.start) h += block('How it starts', 'rung3s', {}, `<div class="wd"><span>«${E(w.start)}»</span></div>`);
      else h += block('A word', 'rung3none', {});
    }
    if (L.max) h += block('That’s all', 'rungmax', {});
    return h;
  }
  function renderStuck(fv) {
    const q = stuckQuest();
    if (!q) {
      UI_.rows = fv.map(f => ({ kind: 'pick', f }));
      sayTop(fv.length ? 'pick' : 'nofavors');
      D.bar.innerHTML = `<span>${fv.length ? 'Pick the favor you’re stuck on: she’ll track it for you.' : 'No open favors yet.'}</span>`;
      if (!fv.length) { D.list.innerHTML = '<div class="ls-empty">Ask her who needs help first (tab 1).</div>'; return; }
      UI_.sel = Math.min(UI_.sel, fv.length - 1);
      D.list.innerHTML = fv.map((f, i) => { const st = cur(f.q); return `<div class="ls-row ${i === UI_.sel ? 'sel' : ''}" data-i="${i}"><div class="tx"><div class="qn">◆ ${UI.weave(f.q.title)}</div><div class="qs">${st ? UI.weave(fillN(st.text, st)) : ''}</div><div class="tag">${placeTag(f.m)}</div></div><div class="bt"><button class="go" data-pick="${i}">Pick</button></div></div>`; }).join('');
      wireRows();
      D.list.querySelectorAll('[data-pick]').forEach(b => b.onclick = e => { e.stopPropagation(); UI_.sel = +b.dataset.pick; act(); });
      return;
    }
    UI_.rows = [{ kind: 'next', q }];
    const L = ladder(q, false);
    sayTop(L.n >= 1 ? (L.n >= 3 ? 'rung3' : L.n >= 2 ? 'rung2' : 'rung1') : 'pick', L.n >= 1 && L.n < 2 ? placeVars(L.place, L.era) : {});
    D.bar.innerHTML = `<span>◆ ${UI.weave(q.title)} · step ${L.i + 1} of ${q.steps.length}</span><span class="sp"></span><button class="go ls-next">${E(L.n >= 3 ? X().UIX.more : X().UIX.next)} (Enter)</button><button class="ls-other">Another favor</button>`;
    D.bar.querySelector('.ls-next').onclick = () => act();
    D.bar.querySelector('.ls-other').onclick = () => { try { QUESTS.track('main'); } catch (e) { /* */ } UI_.stuckId = null; UI_.sel = 0; render(); };
    D.list.innerHTML = `<div class="ls-qhead">◆ ${UI.weave(q.title)}<small>${E(X().REGION_EN[meta(q).place] || '')}</small></div>` + (L.n ? rungHTML(L) : `<div class="ls-empty">Press Enter: she’ll tell you where to go first, then who, then a word you’ll need. One hint at a time.</div>`);
    D.list.querySelectorAll('canvas[data-icon]').forEach(cv => { try { ICONS.draw(cv, cv.dataset.icon); } catch (e) { /* */ } });
    D.list.querySelectorAll('[data-sayw]').forEach(b => b.onclick = () => { const id = b.dataset.sayw; try { UI.speak(isC() ? LEX.src(id) : LEX.form(id)); } catch (e) { /* */ } });
  }
  function wireRows() { D.list.querySelectorAll('.ls-row[data-i]').forEach(el => { el.onclick = () => { UI_.sel = +el.dataset.i; render(); }; el.ondblclick = () => { UI_.sel = +el.dataset.i; act(); }; }); }
  function setTab(i) { UI_.tab = (i + 3) % 3; UI_.sel = 0; UI_.note = ''; snd('click'); render(); }
  // the selected row's action: pin a rumor, track a favor, pick a quest to be stuck on, the next rung
  function act() {
    const row = UI_.rows[UI_.sel] || UI_.rows[0]; if (!row) return;
    if (row.kind === 'rumor') { pin(row.r.q.id); UI_.note = S().pin ? '📍 On your compass and your map.' : 'Pin removed.'; render(); if (S().pin) sayTop('pinned'); return; }
    if (row.kind === 'favor') { const id = row.f.q.id; let t = null; try { t = QUESTS.tracked(); } catch (e) { t = null; } QUESTS.track(t === row.f.q ? 'main' : id, 'user'); snd('click'); UI_.note = t === row.f.q ? '★ Back to the main quest.' : '◆ Tracking it. The main quest stays in the corner.'; render(); return; }
    if (row.kind === 'pick') { hintFor(row.f.q); return; }
    if (row.kind === 'next') { const L = ladder(row.q, true); snd(L && L.max ? 'click' : 'pip'); UI_.note = L ? (L.max ? 'That’s every hint she has.' : `Hint ${L.n} of 3.`) : ''; render(); }
  }
  function hintFor(q) { UI_.stuckId = q.id; try { QUESTS.track(q.id, 'user'); } catch (e) { /* */ } UI_.tab = 2; UI_.sel = 0; const L = ladder(q, true); UI_.note = L ? `Hint ${L.n} of 3.` : ''; snd('pip'); render(); }
  function onKey(e) {
    if (!UI_.open) return;
    const k = e.code, stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (k === 'Escape') { stop(); close(); return; }
    if (/^(Digit|Numpad)[1-3]$/.test(k)) { stop(); setTab(+k.slice(-1) - 1); return; }
    if (k === 'Tab' || k === 'ArrowRight' || k === 'ArrowLeft') { stop(); setTab(UI_.tab + (k === 'ArrowLeft' || (k === 'Tab' && e.shiftKey) ? -1 : 1)); return; }
    if (k === 'ArrowDown' || k === 'ArrowUp') { stop(); const n = UI_.rows.length; if (n) { UI_.sel = (UI_.sel + (k === 'ArrowDown' ? 1 : -1) + n) % n; render(); } return; }
    if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'KeyE') { stop(); act(); return; }
    if (k === 'KeyS' && UI_.tab === 1) { stop(); const ks = Object.keys(X().UIX.sorts); UI_.sort = ks[(ks.indexOf(UI_.sort) + 1) % ks.length]; UI_.sel = 0; render(); return; }
    if (k === 'KeyH') { stop(); const row = UI_.rows[UI_.sel]; if (row && row.f) hintFor(row.f.q); else if (UI_.tab === 2) act(); else setTab(2); return; }
    if (k === 'KeyQ' && UI_.tab === 0) { stop(); S().pin = null; UI_.note = 'Pin removed.'; render(); return; }
    if (k === 'KeyN') { stop(); D.en.click(); return; }
  }
  function open(tab) {
    if (!G) return Promise.resolve();
    dom(); mixCache = new Map();
    UI_.open = true; UI_.tab = tab != null ? tab : (rumors().length ? 0 : 1); UI_.sel = 0; UI_.note = ''; UI_.en = false;
    D.root.classList.remove('hidden', 'en'); D.en.classList.remove('on'); document.body.classList.add('ls-open');
    D.name.textContent = lis();
    try { TALKUI.face(D.face, FACE, 'happy'); } catch (e) { /* */ }
    if (typeof Input !== 'undefined') Input.typing = true;
    if (G.state) { G.state.teaching = true; G.prompt = null; }
    addEventListener('keydown', onKey, true);
    snd('page');
    render();
    return new Promise(r => { UI_.resolve = r; });
  }
  function close() {
    if (!UI_.open) return;
    UI_.open = false; removeEventListener('keydown', onKey, true);
    D.root.classList.add('hidden'); document.body.classList.remove('ls-open');
    if (typeof Input !== 'undefined') Input.typing = false;
    if (G && G.state) G.state.teaching = false;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (G && G.save) G.save();
    const r = UI_.resolve; UI_.resolve = null; if (r) r();
  }
  // ------------------------------------------------------------ pins: one rumor at a time, on the compass and the map (QUESTS.pins)
  function pin(id) { const s = S(); if (s.pin === id) { s.pin = null; snd('click'); return false; } s.pin = id; snd('chime'); try { G.save(); } catch (e) { /* */ } return true; }
  function pinMark() {
    const s = G && G.state && G.state.lis; if (!s || !s.pin) return null;
    const q = QUESTS.LIST.find(x => x.id === s.pin); if (!q) return null;
    const p = pinOf(q); return p ? { x: p.x, z: p.z, kind: 'side', tracked: true, lis: true } : null;
  }

  // ================================================================ talking at the bench, and every ten favors
  const busy = () => (typeof STORY !== 'undefined' && (STORY.line || STORY.busy)) || (G && G.state && G.state.teaching) || (typeof document !== 'undefined' && document.body.classList.contains('in-battle'));
  async function waitCards() { for (let i = 0; i < 120 && typeof UI !== 'undefined' && UI.cardUp && UI.cardUp(); i++) await new Promise(r => setTimeout(r, 100)); }
  async function talk() {
    const s = S();
    if (B) { B.p.headTurn = 0; B.p.pose = 'lisNote'; }
    if (!s.met) {
      for (const k of ['hello', 'name', 'hush', 'gossip']) await say(k);
      s.met = true; G.save();
      phoneHello();
    }
    if (thanksDue()) await giveThanks('bench');
    if (B) B.p.pose = 'lisNote';
    await waitCards();
    if (!s.again) s.again = 0;
    await open();
    s.again++;
  }
  // how many favors are done, and whether a thank-you is due (one at a time)
  const doneCount = () => sides().filter(isDone).length;
  const thanksDue = () => { const s = S(); return s.met && Math.floor(doneCount() / 10) > (s.thanked || 0); };
  // her gifts for {mimo}: a pencil behind the ear (10), a little notebook pin (20); then coins
  function cosmetics() {
    if (typeof TALK === 'undefined' || !TALK.cosmetic || typeof TK === 'undefined') return;
    const Pt = (geo, col, pos, sc, o) => TK.part(geo, col, pos, sc, o || { ink: 0.005 });
    TALK.cosmetic('lis.pencil', { name: { get en() { return `a pencil behind the ear, from ${G ? lis() : 'the listener'}`; } }, build(M) {
      if (!M || !M.ears || !M.ears[1]) return null;
      const g = new THREE.Group(); g.position.set(-0.03, 0.08, 0.07); g.rotation.set(0.2, 0.3, 1.25);
      g.add(Pt(TK.G.cyl || TK.G.sphere, '#f2c14e', [0, 0, 0], [0.018, 0.2, 0.018], { ink: 0.005 }));
      g.add(Pt(TK.G.cone || TK.G.sphere, '#e6c9a0', [0, -0.12, 0], [0.018, 0.045, 0.018], { ink: 0.004 }));
      g.add(Pt(TK.G.cyl || TK.G.sphere, '#ff8fae', [0, 0.11, 0], [0.019, 0.03, 0.019], { ink: 0.004 }));
      M.ears[1].add(g); return g;
    } });
    TALK.cosmetic('lis.pin', { name: { get en() { return `a little notebook pin, from ${G ? lis() : 'the listener'}`; } }, build(M) {
      if (!M || !M.body) return null;
      const g = new THREE.Group(); g.position.set(0, 0.13, 0.31); g.rotation.set(-0.35, 0, 0.12);
      g.add(Pt(TK.G.box, '#c2412f', [0, 0, 0], [0.085, 0.105, 0.016], { ink: 0.005 }));
      g.add(Pt(TK.G.box, '#fffaf0', [0.004, 0.002, 0.009], [0.068, 0.088, 0.006], { ink: 0 }));
      g.add(Pt(TK.G.box, '#9aa6c8', [0.004, 0.02, 0.013], [0.05, 0.006, 0.003], { ink: 0 }));
      M.body.add(g); return g;
    } });
  }
  function giveCos(id) { try { if (typeof TALK !== 'undefined' && TALK.state && TALK._.COS[id] && !TALK.state.cos[id]) { TALK.state.cos[id] = { on: true, from: 'lis' }; return TALK._.COS[id].name.en; } } catch (e) { console.error('[listener] cosmetic', e); } return null; }
  async function giveThanks(where) {
    const s = S(); if (!thanksDue()) return false;
    const k = (s.thanked || 0) + 1; s.thanked = k;
    const key = k === 1 ? 'thanks10' : k === 2 ? 'thanks20' : 'thanksN', coins = k <= 2 ? 10 : 15;
    G.state.coins = (G.state.coins || 0) + coins;
    const gift = k === 1 ? giveCos('lis.pencil') : k === 2 ? giveCos('lis.pin') : null;
    G.save();
    if (where === 'bench') {
      await say(key, { n: k * 10 });
      snd('chest');
      await UI.card(`<div class="tag">${E(lis())} · ${k * 10} favors</div><div style="font-size:44px;line-height:1.2">${gift ? (k === 1 ? '✏️' : '📒') : '🪙'}</div>`
        + `<div class="note">${gift ? `For ${E(mimoName())}: ${E(gift)}<br><small>(${E(mimoName())} wears it now; the People page has its switch)</small><br>` : ''}🪙 +${coins} coins</div><div class="sub">E</div>`, { kind: 'note' });
    } else {
      const ln = lineOf(key, { n: k * 10 });
      phonePost(ph(ln), true);
      try { UI.toast(`🎁 ${lis()}: ${gift ? gift + ' · ' : ''}🪙 +${coins}`); } catch (e) { /* */ }
    }
    return true;
  }

  // ================================================================ the phone: her chat (PHONE.contact)
  const PH = { api: null, mode: null, picks: [] };
  const phoneOK = () => typeof PHONE !== 'undefined' && !!PHONE.contact;
  // (a line for her chat: {mimo} filled the way the phone's own threads fill it, TALK.fill)
  const ph = ln => { try { return { t: TALK.fill(ln.t || '', {}), en: TALK.fill(ln.en || '', {}, true) }; } catch (e) { return { t: ln.t, en: ln.en }; } };
  function phonePost(line, banner) { if (!phoneOK()) return; try { PHONE.contactPost('lis', line, { banner }); } catch (e) { console.error('[listener] phone', e); } }
  function phoneHello() { const ln = lineOf('phoneHi'); phonePost(ph(ln), true); }
  const meText = key => { const v = X().L[key]; return { t: plainL(v[lang()] || v.en), en: v.en }; };
  async function phoneNear(api) {
    const me = meText('meNear'); api.me(me.t, me.en);
    const a = lineOf('near'); await api.say(ph(a));
    const rs = rumors().slice(0, 3);
    if (!rs.length) { const c = lineOf('calm'); await api.say(ph(c)); PH.mode = null; return; }
    for (const r of rs) { const ln = rumorLine(r.q, lang(), r.m); await api.say(ph(ln)); }
    PH.mode = 'pins'; PH.picks = rs.map(r => r.q.id);
  }
  async function phonePin(api, id) {
    pin(id); if (S().pin !== id) pin(id);
    const a = lineOf('pinned'); await api.say(ph(a)); PH.mode = null;
  }
  async function phoneStuck(api) {
    const me = meText('meStuck'); api.me(me.t, me.en);
    let q = null; try { const t = QUESTS.tracked(); q = t && t.kind !== 'main' && isOpen(t) ? t : null; } catch (e) { q = null; }
    if (!q) { const a = lineOf('pick'); await api.say(ph(a)); PH.mode = 'stuck'; PH.picks = favors('near').slice(0, 4).map(f => f.q.id); if (!PH.picks.length) { const n = lineOf('nofavors'); await api.say(ph(n)); PH.mode = null; } return; }
    await phoneRung(api, q);
  }
  async function phoneRung(api, q) {
    const L = ladder(q, true); if (!L) return;
    if (L.max) { const a = lineOf('rungmax'); await api.say(ph(a)); return; }
    if (L.n === 1) { const a = lineOf('rung1', placeVars(L.place, L.era)); await api.say(ph(a)); }
    else if (L.n === 2) {
      const a = lineOf('rung2'); await api.say(ph(a));
      let why = ''; try { why = L.st.why || ''; } catch (e) { why = ''; }
      api.note(UI.weavePlain(`${fillN(L.st.text, L.st)}. ${why}`), `<b>◆ ${UI.weave(fillN(L.st.text, L.st))}</b><br>${UI.weave(why)}`);
    } else {
      const w = L.word;
      if (w && w.id) { const a = lineOf('rung3'); await api.say(ph(a)); const it = LEX.item(w.id) || {}; try { LEX.expose(w.id); } catch (e) { /* */ } api.word({ id: w.id, t: isC() ? plainL(LEX.src(w.id)) : LEX.form(w.id), src: isC() ? LEX.src(w.id) : null, en: it.en || '' }); }
      else if (w && w.start) { const a = lineOf('rung3s'); await api.say(ph(a)); api.note(`«${w.start}»`, `<b style="font-size:16px">«${E(w.start)}»</b>`); }
      else { const a = lineOf('rung3none'); await api.say(ph(a)); }
    }
    PH.mode = 'more'; PH.picks = [q.id];
  }
  async function phoneThanks(api) { const me = meText('meThanks'); api.me(me.t, me.en); const a = lineOf('welcome'); await api.say(ph(a)); PH.mode = null; }
  const titleOf = id => { const q = QUESTS.LIST.find(x => x.id === id); return q ? UI.weavePlain(q.title) : id; };
  function phoneQuick() {
    const U = X().UIX, out = [];
    if (PH.mode === 'pins') PH.picks.forEach(id => out.push({ label: `📍 Pin: ${titleOf(id)}`, run: api => phonePin(api, id) }));
    if (PH.mode === 'stuck') PH.picks.forEach(id => out.push({ label: `◆ ${titleOf(id)}`, run: api => { const q = QUESTS.LIST.find(x => x.id === id); try { QUESTS.track(id, 'user'); } catch (e) { /* */ } return phoneRung(api, q); } }));
    if (PH.mode === 'more') { const q = QUESTS.LIST.find(x => x.id === PH.picks[0]); if (q && isOpen(q)) out.push({ label: 'Another hint, please', run: api => { const me = meText('meStuck'); api.me(me.t, me.en); return phoneRung(api, q); } }); }
    out.push({ label: U.btnNear, run: phoneNear }, { label: U.btnStuck, run: phoneStuck }, { label: U.btnThanks, run: phoneThanks });
    return out;
  }
  function phoneContact() {
    if (!phoneOK()) return;
    PHONE.contact({ id: 'lis', name: () => X().NAME[lang()] || X().NAME.es, sub: () => 'the bench by the fountain · she listens', color: '#3f8f86',
      look: () => FACE, visible: () => !!(G && G.state && G.state.lis && G.state.lis.met), quick: () => phoneQuick(), opened: () => { if (!PH.mode) PH.picks = []; } });
  }

  // ================================================================ every frame: her, the pin, the thank-yous
  let slow = 0, thankT = 6;
  function update(dt, t, you) {
    if (!G) return;
    if (!B) build();
    const on = !!B && shownNow();
    if (B) B.root.visible = on && Math.hypot(G.sim.you.x - BENCH.x, G.sim.you.z - BENCH.z) < 160;
    if (on && B.root.visible) {
      const p = B.p, Y = G.sim.you, d = Math.hypot(Y.x - p.x, Y.z - p.z), talking = STORY.line && STORY.line.at === p;
      // she looks up from her notebook when you come near (and waves the first time), then back down
      if (d < 6 || talking) { const a = Math.atan2(Y.x - p.x, Y.z - p.z), da = ((a - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.headTurn = Math.max(-1, Math.min(1, da)); }
      else if ((B.lookT -= dt) <= 0) {      // (alone: she writes in her notebook a while, looks round the plaza, nods to herself)
        B.lookT = 3 + Math.random() * 4; p.headTurn = Math.random() < 0.3 ? (Math.random() - 0.5) * 0.8 : 0; p.nod = Math.random() < 0.25 ? 0.4 : 0;
        if (p.pose !== 'wave') p.pose = !p.headTurn && Math.random() < 0.55 ? 'lisWrite' : 'lisNote';
      }
      if (d < 5 && !B.waved && !talking) { B.waved = true; B.waveT = 1.6; }
      if (d > 9) B.waved = false;
      if (B.waveT > 0) { B.waveT -= dt; p.pose = 'wave'; } else if (p.pose === 'wave' || ((d < 6 || talking) && p.pose === 'lisWrite')) p.pose = 'lisNote';
      if (p.pose === 'lisWrite' && ZHF.POSE.lisWrite) ZHF.POSE.lisWrite[0][0] = 0.95 + Math.sin(t * 9) * 0.06;      // (the pencil moves)
      ZHF.animate(p, dt, t, null);
    }
    if ((slow -= dt) > 0) return;
    slow = 0.5;
    const s = G.state && G.state.lis;
    // a pinned rumor that started: tracked for you (you picked it), and the pin goes
    if (s && s.pin) {
      const q = QUESTS.LIST.find(x => x.id === s.pin);
      if (!q || isDone(q)) s.pin = null;
      else if (started(q)) { s.pin = null; try { QUESTS.track(q.id, 'user'); UI.toast(`◆ Tracking: ${UI.weavePlain(q.title)} (you picked it with ${lis()})`); } catch (e) { /* */ } }
    }
    // a thank-you that's due, by phone, when nothing else is going on (at the bench, she says it there)
    if (s && s.met && (thankT -= 0.5) <= 0) { thankT = 20; if (thanksDue() && !busy() && !UI_.open) giveThanks('phone'); }
  }
  // the first time you see her (a thought)
  const PROVIDER = {
    interactables() {
      if (!B || !shownNow() || UI_.open) return [];
      const p = B.p, Y = G.sim.you; if (Math.hypot(Y.x - p.x, Y.z - p.z) > 8) return [];
      // (in front of her, on the fountain's side: her own E, never a passer-by's)
      return [{ x: p.x + Math.sin(BENCH.yaw) * 0.5, z: p.z + Math.cos(BENCH.yaw) * 0.5, y: p.y, r: 2.3, label: 'Talk', who: 'lis', p, run: talk }];
    },
    tick(dt, Y) {
      if (!B || !shownNow()) return;
      const s = S();
      if (!s.seen && Math.hypot(Y.x - B.p.x, Y.z - B.p.z) < 9) { s.seen = true; STORY.think('A lady on a bench writes in a notebook, a cup of tea going cold beside her. She smiles as if she knows you.', 5); }
    },
  };
  // the mini-map: her bench (a teal badge with a little open notebook)
  const MARK = {};
  function mapMark(dpr) {
    if (!B || !shownNow()) return null;
    if (!MARK[dpr]) {
      const cv = document.createElement('canvas'), s = 18; cv.width = cv.height = Math.ceil(s * dpr);
      const c = cv.getContext('2d'); c.scale(dpr, dpr);
      c.fillStyle = '#3f8f86'; c.strokeStyle = '#2b2235'; c.lineWidth = 1.4; c.beginPath(); c.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#fffaf0'; c.fillRect(4.6, 5.6, 4, 6.4); c.fillRect(9.4, 5.6, 4, 6.4); c.fillStyle = '#2b2235'; c.fillRect(8.6, 5.2, 0.8, 7.2);
      MARK[dpr] = cv;
    }
    return { x: B.p.x, z: B.p.z, img: MARK[dpr] };
  }
  // Teo (town.js) walks from the east street's corner to the fountain straight through this bench (it was empty): two more points
  // on his way take him round its far end, behind the thermos, and on as before (both ways). Nothing else about his walk changes.
  function teoDetour() {
    const T = G.town && G.town.people && G.town.people.find(p => p.id === 'teo'), path = T && T._d && T._d.path;
    if (!path || T._d._lis) return;
    const k = path.findIndex(q => Math.abs(q[0] - 0.8) < 0.05 && Math.abs(q[1] + 149.6) < 0.05);
    if (k < 0 || !path[k + 1]) return;
    const w = (u, v) => [BENCH.x + Math.cos(BENCH.yaw) * u + Math.sin(BENCH.yaw) * v, BENCH.z - Math.sin(BENCH.yaw) * u + Math.cos(BENCH.yaw) * v];
    path.splice(k + 1, 0, w(1.3, -0.65), w(1.2, 1.25)); T._d._lis = true;
    if (T._S && T._S.i > k) T._S.i += 2;
  }
  function init(game) {
    G = game;
    try { teoDetour(); } catch (e) { console.error('[listener] teo', e); }
    if (typeof STORY !== 'undefined') { STORY.extra = STORY.extra || []; if (!STORY.extra.includes(PROVIDER)) STORY.extra.push(PROVIDER); }
    if (typeof QUESTS !== 'undefined' && QUESTS.pins && !QUESTS.pins.includes(pinMark)) QUESTS.pins.push(pinMark);
    cosmetics(); phoneContact();
  }

  // ================================================================ check() and the measures
  function check() {
    const out = X().check().slice();
    if (!G || typeof QUESTS === 'undefined') return out;
    const leftover = /\{(?!mimo\}|w\.|c\.)[a-zA-Z]+\}/;
    for (const q of QUESTS.LIST.filter(x => x.kind !== 'main')) {
      const m = meta(q);
      if (!X().PLACES[m.place]) out.push(`${q.id}: no place «${m.place}»`);
      for (const l of X().LANGS) {
        if (m.langs && !m.langs.includes(l)) continue;
        let r; try { r = rumorLine(q, l, m); } catch (e) { out.push(`${q.id} ${l}: ${e.message}`); continue; }
        if (!r.t) out.push(`${q.id} ${l}: no line`);
        if (leftover.test(r.t) || leftover.test(r.en)) out.push(`${q.id} ${l}: a slot left «${r.t}» / «${r.en}»`);
        if (isCL(l) && typeof CJK !== 'undefined') { const p = CJK.validate(r.t, l); if (p.length) out.push(`${q.id} ${l}: ${p.join('; ')} «${r.t}»`); }
      }
    }
    return out;
  }
  // how many side quests she'd tell you about right now (and the rest of the picture)
  function measure() {
    const cn = counts(), rs = rumors(), by = {};
    for (const r of rs) by[r.m.place + (r.m.era ? '/' + r.m.era : '')] = (by[r.m.place + (r.m.era ? '/' + r.m.era : '')] || 0) + 1;
    return { lang: lang(), side: cn.total, done: cn.done, open: sides().filter(isOpen).length, rumors: rs.length, byPlace: by, ids: rs.map(r => r.q.id) };
  }
  return {
    init, update, mapMark, open, close, check, measure, rumors, favors, counts,
    get isOpen() { return UI_.open; }, BENCH,
    _: { S, meta, reachable, rumorLine, whoOf, pinOf, goalOf, ladder, wordOf, regionAt, sides, talk, say, pin, pinMark, giveThanks, thanksDue, doneCount, phoneQuick,
      PH, UI: UI_, get B() { return B; }, PROVIDER, act, setTab, render, X,
      t: {
        // a test save: you've met Rosa and are standing by her bench
        setup(fl) { Object.assign(G.state.flags, { hatched: true, rosa: true }, fl || {}); },
        at() { const f = along(-0.36, 1.6); __g.teleport(f.x, f.z, BENCH.yaw + Math.PI); },
        meet() { S().met = true; phoneHello(); },
        key(code, o = {}) { onKey(Object.assign({ code, shiftKey: false, preventDefault() {}, stopPropagation() {} }, o)); },
        get rows() { return UI_.rows.length; }, get tab() { return UI_.tab; },
      } },
  };
})();
