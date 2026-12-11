'use strict';
// Chapter 5, «Meridiana», wave 3b (CH5-W3b; DESIGN.md 21.22): the council session, the Listening Minute, noon in the dome, the bird's name,
// and the goodbyes. The structure: a concession («aunque…»: MERTXT.NEED.conc; pt «embora» + the subjunctive, de «obwohl» with the verb
// last, zh 虽然…但是…, ja 〜ても).
//   Noa's message (the council votes tomorrow on a bird-scarer for every roof) → home (whole English): Ollie's slang letter (a card), you
//   rewrite it formally (the writing view: four points, the formal register checked), Mom's statement in English (a card) → the Palacio
//   Municipal's doors open: the council chamber. Sra. Quintanilla opens the session, Alcaldesa Garza gives Arriaga the floor (his motion),
//   Quintanilla reads your letter's last line, Ollie beams → Mom's statement, said for her at the lectern (formal; «aunque» + a polite
//   request), then Mom's own first try: «Gracias por escucharnos» (her line, the English beside it) → Arriaga wants data, not feelings:
//   Noa stands up and presents her own measurements (she speaks for herself now) → the debate (formal: concede and counter; propose the
//   Listening Minute, «para que…») → el Orador Eterno rises from the microphone (+ two abucheos: your slips heal them) → the vote (even
//   Arriaga: «Aunque no estoy convencido del todo… a favor») and Resolution 12 → doña Eugenia on the plaza: concede that she never has
//   time, and ask her to come anyway → the next day at noon, up the spiral stair to the dome's gallery: la Tormenta de Ecos (+ two ecos);
//   no game over (Ollie: "Say it another way!", and it starts again); in its middle, the bird: you answer it kindly → noon: the bells, the
//   sunbeam through the eye, the Listening Minute (the music stops); you name the bird; its first words are its own («Hola. Ya no estoy
//   solo.»); the city comes back as a groove; doña Eugenia switches off her phone; Don Celestino: «Alguien le habló con cariño.» → the
//   next morning, the bird at Noa's window → the party on the plaza: goodbyes from the people of all three waves → Mom and Dad's first
//   class with Iván → the station: the family and Noa see you off; on the train, the bird flies beside the window, then turns back.
//   Side quests: a permit for Ollie's team (the permits window), Dad's crane at noon (interpreting at the port), a public hearing.
// State: G.state.ch5.w3b = { msg, home, letter, statement, session, momUp, mom, noaUp, debate, orador, vote, eugenia, storm, bird, finale,
// window, partyCard, bye: {…}, party, classes, train }, ch5.w3bs = { permit, port, hearing }.
const MERW3C = (() => {
  if (typeof MER === 'undefined' || !MER || typeof MERS === 'undefined' || !MERS || typeof MERW3A === 'undefined' || !MERW3A || typeof MERW3B === 'undefined' || !MERW3B || typeof DIN === 'undefined' || !DIN) return null;
  let G = null;
  const X = () => MERTXT, S = () => MER.S(), lang = () => MER.lang(), plainT = s => MER.plainT(s);
  const A = MERW3A, W3 = A.W3;
  const wb = () => (S().w3b = S().w3b || {}), wbs = () => (S().w3bs = S().w3bs || {});
  const st = s => s.ch5 || {}, WB = s => st(s).w3b || {}, WBS = s => st(s).w3bs || {};
  const P = MERS.P, who = (k, pad, at, o) => MERS.who(k, pad, at, o), run = fn => MERS.run(fn), tickQ = () => MERS.tickQ(), coins = n => MERS.coins(n);
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // the bird's name (yours to give, at noon); {bird} in the English lines
  const birdDefault = () => ((X().QV[lang()] || {}).birdDefault || X().QV.es.birdDefault || 'Eco');
  // (zh's default is written in the notation, [啾啾|Jiū jiū]: it shows in the reading mode's script; a name you typed shows as typed;
  // ja's default, エコ, is read in rōmaji mode too, «Eko»; batch 4)
  const nice = s => { try { if (typeof CJK !== 'undefined' && CJK.isCJK(lang()) && (/\[[^\]]*\|/.test(s) || s === (X().QV[lang()] || {}).birdDefault)) return CJK.plain(s); } catch (e) { /* */ } return s; };
  const birdName = () => nice((G && WB(G.state).bird) || birdDefault());
  const enB = k => String(X().en(k, lang()) || k).replace(/\{bird\}/g, birdName()).replace(/\{mimo\}/g, (G && G.state.mimoName) || 'Mimo');
  const thinkB = (k, d) => STORY.think(enB(k), d);
  const famB = (Pp, k) => { const a = Pp && (Pp.api || Pp); if (!a) return Promise.resolve(); a.lines = { en: enB(k) }; return STORY.sayInline(a); };
  const enCardB = (tag, k) => { const t = enB(k); return { tag: { en: tag }, en: t, es: t, pt: t, de: t, zh: t, ja: t }; };
  // (a person or a place in an English label: its name in the save's language)
  const nm = k => plainT(X().name(k, lang())), place = k => plainT(X().q('{' + k + '}', lang()));
  // ------------------------------------------------------------ the pads: city hall's chamber and its dome (a fourth row, z −240: mer_city.js's box reaches it)
  MER.pad('salon', { x: -400, z: -240, w: 48, d: 44, indoor: true, fog: ['#5a4436', 40, 130], song: 'mer_hall', noStop: true });
  const DOME = MER.pad('cupula', { x: -320, z: -240, w: 36, d: 36, sky: ['#4f9fe8', '#f2ead4'], fog: ['#e2ecf0', 70, 420], noStop: true });
  DOME.song = () => (G && WB(G.state).finale ? 'mer_listen' : 'mer_bird');
  // (the party on the plaza: an evening of its own)
  const V0 = MER.PADS.viejo, VSKY = V0.sky, VFOG = V0.fog, PARTY = { on: false, sky: ['#3a4a9a', '#ff9a6a'], fog: ['#d8a080', 60, 320] };
  const partyNow = () => { if (!G || !G.state || !G.state.ch5) return false; const w = WB(G.state); return !!(w.window && !w.party); };
  Object.defineProperty(V0, 'sky', { get: () => (partyNow() ? PARTY.sky : VSKY), configurable: true });
  Object.defineProperty(V0, 'fog', { get: () => (partyNow() ? PARTY.fog : VFOG), configurable: true });
  // ------------------------------------------------------------ the bird: {mimo}'s shape in blue with noon's gold gem (mer_azoteas.js birdOf's
  // look, without the whirl of words: it has words of its own now)
  function makeBird(scale = 1) {
    const m = ACTORS.mimo(), MAP = { fbf1df: '#7fb0ea', fffaf2: '#cfe4ff', ff9b88: '#ffc48a' };
    m.root.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.material.isMeshBasicMaterial) return; const to = MAP[o.material.color.getHexString()]; if (!to) return; const mt = TK.toon(to).clone(); mt.emissive = new THREE.Color(to).multiplyScalar(0.3); o.material = mt; });
    try { m.gem.material = new THREE.MeshToonMaterial({ color: '#f2c94c', emissive: new THREE.Color('#a8780e'), gradientMap: TK.grad }); } catch (e) { /* */ }
    try { m.glow.material = m.glow.material.clone(); m.glow.material.color.set('#ffe27a'); m.glow.material.opacity = 0.4; } catch (e) { /* */ }
    const g = new THREE.Group(); g.add(m.root); m.root.scale.setScalar(scale);
    return { g, m };
  }
  // a bird you can talk to on a pad: { g, api } (pad coordinates in place())
  const BIRDS = {};
  function birdOn(pad, at, scale) {
    if (BIRDS[pad]) return BIRDS[pad];
    const b = MER.built(pad); if (!b) return null;
    const B0 = makeBird(scale); b.root.add(B0.g); B0.g.visible = false;
    const api = { x: 0, y: 0, z: 0, top: 0.5 * scale + 0.2 };
    Object.defineProperty(api, 'name', { get: () => birdName(), set() {}, configurable: true });
    const o = { g: B0.g, m: B0.m, api, pad, home: Object.assign({}, at), place(p) { const p0 = MER.PADS[pad]; B0.g.position.set(p.x, p.y || 0, p.z); if (p.yaw !== undefined) B0.g.rotation.y = p.yaw; api.x = p0.x + p.x; api.y = p0.y + (p.y || 0); api.z = p0.z + p.z; } };
    o.place(at);
    return (BIRDS[pad] = o);
  }
  // ------------------------------------------------------------ the people on the pads
  const anon = p => { Object.defineProperty(p.api, 'name', { get: () => '…', configurable: true }); return p; };
  let DOORS = null, LIGHTS = null;
  const PARTY_AT = { ramon: { x: -11, z: 2, yaw: Math.PI / 2 }, mari: { x: -10, z: 8.6, yaw: Math.PI * 0.75 }, ibarra: { x: -4, z: 11.6, yaw: Math.PI }, valdes: { x: 3, z: 9.6, yaw: -Math.PI * 0.75 },
    solis: { x: 4.6, z: 3.4, yaw: -Math.PI / 2 }, carmela: { x: 3, z: -3.6, yaw: -Math.PI * 0.25 }, iris: { x: -10.6, z: -4, yaw: Math.PI * 0.25 }, santi: { x: -6, z: -6.6, yaw: 0 }, aitana: { x: 0.6, z: -6.6, yaw: 0 } };
  const BYE_NEED = 6;
  function cast6(pad) {
    const b = MER.built(pad); if (!b) return;
    const sp = b.spots, w = wb();
    if (pad === 'casa') {
      // (by 3b Ollie's ankle is better: he's up and about again)
      if (w.msg) { if (P['casa:ollieSofa']) MER.show(P['casa:ollieSofa'], false); if (P['casa:ollie']) MER.show(P['casa:ollie'], true); }
    }
    if (pad === 'salon') {
      const during = !!(w.statement && !w.vote), after = !!w.vote;
      const seat = { look: { seat: true } };
      const ga = who('garza', 'salon', sp.garza, seat); ga.story = true; ga.still = true; MER.show(ga, true);
      const ar = who('arriaga', 'salon', sp.arriaga, seat); ar.story = true; ar.still = true; MER.show(ar, during);
      const qu = who('quintanilla', 'salon', sp.quintanilla, seat); qu.story = true; qu.still = true; MER.show(qu, during);
      const qw = who('quintanilla', 'salon', sp.quinWin, { key: 'quinWin' }); qw.story = true; qw.still = true; MER.show(qw, after);
      const am = who('arriaga', 'salon', sp.arrMesa, { key: 'arrMesa', look: { seat: true } }); am.story = true; am.still = true; MER.show(am, after);
      for (const k of ['noa', 'mom', 'ollie', 'dad']) {
        const p = who(k, 'salon', sp[k], { key: k + 'Hall', look: { seat: true } }); p.story = true; p.still = true;
        MER.show(p, during && !(k === 'noa' && w.noaUp) && !(k === 'mom' && w.momUp));
      }
      const mu = who('mom', 'salon', sp.momUp, { key: 'momUp' }); mu.story = true; mu.still = true; MER.show(mu, during && !!w.momUp && !w.mom);
      const nu = who('noa', 'salon', sp.noaUp, { key: 'noaUp' }); nu.story = true; nu.still = true; MER.show(nu, during && !!w.noaUp);
      // (the public: neighbors on the benches)
      [3, 9, 12, 16, 21, 26, 30, 33, 40, 47, 52, 61].forEach((si, i) => { const at = sp.seats[si]; if (!at) return; const p = anon(who('noa', 'salon', at, { key: 'pub' + i, look: Object.assign({}, MERS.CROWD[i % 4], { seat: true }) })); p.crowd = i; p.still = true; MER.show(p, during || (after && i % 3 === 0)); });
      if (b.crowd) { b.crowd[0].on = w.debate && !w.orador ? 1 : 0; b.crowd[1].on = during && !w.orador ? 0.6 : 0; }
      if (b.setBeam) b.setBeam(w.finale ? 0.22 : 0.07);
    }
    if (pad === 'cupula') {
      const noon = !!(w.eugenia && !w.finale);
      for (const k of ['noa', 'mom', 'dad', 'ollie']) { const p = who(k, 'cupula', sp[k], { key: k + 'Dome' }); p.story = true; MER.show(p, noon); }
      const ce = who('celes', 'cupula', sp.celes, { key: 'celesDome' }); ce.story = true; MER.show(ce, noon);
      const eu = who('eugenia', 'cupula', sp.eugenia, { key: 'eugeniaDome', look: { prop: null } }); eu.story = true; MER.show(eu, false);
      if (b.storm) b.storm.on = w.storm ? 0 : 1;
      const bd = birdOn('cupula', { x: sp.perch.x, y: sp.perch.y, z: sp.perch.z, yaw: Math.PI }, 0.55); if (bd) bd.g.visible = !!w.storm && !w.finale;
    }
    // (after noon the old center's noise is gone: its clouds of shouting, over the plaza and the roofs)
    if ((pad === 'viejo' || pad === 'azoteas') && w.finale && b.crowd) b.crowd.forEach(c => { c.on = 0; });
    if (pad === 'viejo') {
      if (w.statement && !DOORS && MERB.cityDoors) DOORS = MERB.cityDoors(b.root);
      if (DOORS) DOORS.visible = !!w.statement;
      const eu = who('eugenia', 'viejo', sp.sign, { key: 'eugenia3b' }); eu.story = true; MER.show(eu, !!(w.vote && !w.window));
      const pn = partyNow();
      for (const [k, at] of Object.entries(PARTY_AT)) { const p = who(k, 'viejo', at, { key: 'party' + k }); p.story = true; MER.show(p, pn); }
      if (pn && !LIGHTS) LIGHTS = partyLights(b);
      if (LIGHTS) LIGHTS.visible = pn;
    }
    if (pad === 'piso') {
      const bd = birdOn('piso', { x: -1.4, y: 0.95, z: -5.7, yaw: 0 }, 0.42); if (bd) bd.g.visible = !!w.finale;
    }
    if (pad === 'uni') {
      const cls = !!(w.party && !w.classes);
      // (the class faces its teacher: they don't turn to you)
      const iv = who('ivan', 'uni', { x: 21.2, z: 17.0, yaw: -Math.PI / 2 }, { key: 'ivanClass' }); iv.story = true; iv.still = true; MER.show(iv, cls);
      const mo = who('mom', 'uni', { x: 18.8, z: 16.4, yaw: Math.PI / 2 }, { key: 'momClass', look: { prop: 'book' } }); mo.story = true; mo.still = true; MER.show(mo, cls);
      const da = who('dad', 'uni', { x: 18.8, z: 17.8, yaw: Math.PI / 2 }, { key: 'dadClass', look: { prop: 'book' } }); da.story = true; da.still = true; MER.show(da, cls);
      if (cls && P['uni:ivan']) MER.show(P['uni:ivan'], false);
    }
    if (pad === 'puerto') {
      const on = !!(w.vote && !wbs().port);
      const be = who('benavides', 'puerto', { x: 24.4, z: -19.6, yaw: 0 }); be.story = true; MER.show(be, !!w.vote);
      const da = who('dad', 'puerto', { x: 26.4, z: -19.0, yaw: -0.5 }, { key: 'dadPort', look: { hat: 'cap', hatColor: '#f2c94c' } }); da.story = true; MER.show(da, on);
    }
    if (pad === 'centro') {
      const on = !!(w.classes && !w.train);
      for (const [k, at] of [['noa', { x: 3.0, z: -20.6, yaw: Math.PI }], ['mom', { x: 0.2, z: -20.2, yaw: Math.PI }], ['dad', { x: -1.2, z: -21.0, yaw: Math.PI * 0.85 }], ['ollie', { x: 4.4, z: -21.6, yaw: -Math.PI * 0.85 }]]) { const p = who(k, 'centro', at, { key: k + 'Bye' }); p.story = true; MER.show(p, on); }
    }
  }
  // the party's string lights round the bandstand, and its banner
  function partyLights(b) {
    const g = new THREE.Group(); b.root.add(g);
    const ball = new THREE.SphereGeometry(0.09, 6, 4), cols = ['#fff3a0', '#ff8fb1', '#7fe0ff', '#ffd84a', '#b8ff9a'].map(c => new THREE.MeshBasicMaterial({ color: c }));
    const top = { x: -4, y: 6.3, z: 3 }, ends = [[-18, -16], [10, -16], [-18, 18], [10, 18], [-26, 2], [18, 6]];
    for (const [x, z] of ends) for (let i = 1; i < 14; i++) { const k = i / 14, sag = Math.sin(k * Math.PI) * 1.2, m = new THREE.Mesh(ball, cols[i % cols.length]); m.position.set(top.x + (x - top.x) * k, top.y + (3.9 - top.y) * k - sag, top.z + (z - top.z) * k); g.add(m); }
    const s = MERB.sign(plainT(X().pick(X().SIGNS.fiesta, lang())), 7.0, 0.8, { bg: '#c9443a', fg: '#fff3d8', px: 768 }); s.position.set(-4, 4.6, 7.7); g.add(s);
    return g;
  }
  // ------------------------------------------------------------ Noa's message (anywhere in the city but home, after Don Celestino's story)
  async function message4() {
    const w = wb(); if (w.msg) return;
    MER.lock(true); snd('chime');
    await MER.card(MERH.enCard('📱 A message from {noa}', 'msg.noa4'));
    w.msg = true; MER.save(); tickQ();
    MER.lock(false); MER.think('think.msg4', 6);
  }
  // ------------------------------------------------------------ home (whole English): Ollie's letter (you rewrite it), Mom's statement
  async function homeScene4() {
    const w = wb(); if (w.home && w.statement) return;
    MERS.cast('casa'); MERH.cast2('casa'); cast6('casa');
    const m = P['casa:mom'], d = P['casa:dad'], o = P['casa:ollie'] && P['casa:ollie'].g.visible ? P['casa:ollie'] : P['casa:ollieSofa'], b = MER.BUILT.casa;
    const n = who('noa', 'casa', b.spots.noa); n.story = true; MER.show(n, true);
    MER.lock(true); MER.shot([0.5, 3.2, 6.2], [0, 1.0, -0.4], 0.9);
    if (!w.home) {
      await MER.fam(n, 'b3.noa1'); if (o) await MER.fam(o, 'b3.ollie1');
      await MER.card(MERH.enCard('Ollie’s letter', 'ol3.letter'));
      await MER.fam(n, 'b3.noa2'); if (o) await MER.fam(o, 'b3.ollie2');
      await MER.you('you.letter');
      w.home = true; MER.save(); tickQ();
    }
    MER.lock(false);
    const g = await letterTask(); if (!g) { MER.think('look.letter', 5); return; }
    await momPart();
  }
  async function momPart() {
    const w = wb(); if (w.statement) return;
    const m = P['casa:mom'], d = P['casa:dad'], o = P['casa:ollie'] && P['casa:ollie'].g.visible ? P['casa:ollie'] : P['casa:ollieSofa'];
    MER.lock(true);
    if (o) await MER.fam(o, 'carta.done');
    if (m) await MER.fam(m, 'b3.mom1');
    await MER.card(MERH.enCard('Mom’s statement', 'mom3.statement'));
    if (m) await MER.fam(m, 'b3.mom2'); if (d) await MER.fam(d, 'b3.dad1');
    w.statement = true; MER.save(); tickQ();
    const n = P['casa:noa']; if (n) MER.show(n, false);
    MER.lock(false); MER.think('think.hall', 6);
  }
  // the letter: the writing view (four points: who writes, what the «ghost» is, what you ask, a formal goodbye); the formal register on top
  async function letterTask() {
    const w = wb(); if (w.letter) return w.letter;
    const l = lang(), band = 4, L2 = k => { const x = X().line(k, l); return [x.t, x.en]; };
    const pts = (X().LET3 || {})[l] || X().LET3.es;
    const lt = { band, min: 30, max: 120, points: pts.map(x => ({ want: x.want })) };
    const look = (X().CAST.noa || {}).look, boss = { name: plainT(X().name('noa', l)), look, role: plainT(X().pick(X().NAMES.cityhall, l)) };
    const card = `<h4>✉️ ${LIFEUI.tl(X().line('carta.title', l).t)}</h4>`;
    const goal = X().en('carta.goal', l).replace('{min}', lt.min).replace('{max}', lt.max);
    const task = { kind: 'write', who: boss, lines: [LIFE.line(L2('carta.noa'))].filter(Boolean), board: card + `<p>${esc(X().en('carta.board', l))}</p>`, min: lt.min, max: lt.max, goal,
      points: ['carta.p1', 'carta.p2', 'carta.p3', 'carta.p4'].map((k, i) => ({ t: LIFE.line(L2(k)), starter: LIFE.line(L2(['carta.s1', 'carta.s2', 'carta.s3', 'carta.s4'][i])) })), model: LIFE.line(L2('carta.model')),
      check: text => MAIL.checkPoints(text, lt), count: MAIL.countWords,
      grade(text, go = {}) {
        const g = MAIL.grade(lt, text, { model: !!go.model });
        // (casual to the council: a real mistake, a B at best)
        const tips = []; let cap = null;
        try { const rg = REG.grade(text, 'formal', l); if (rg && rg.sev === 'major') { cap = 'B'; tips.push(rg.tip || ''); } } catch (e) { /* */ }
        const ORD = 'SABCD', worse = (a, c) => (c && ORD.indexOf(c) > ORD.indexOf(a) ? c : a);
        const grade = g.zero ? g.grade : worse(g.grade, cap);
        const out = { grade, score: (g.score || 0) / 12.5, points: g.points, fixed: g.fixed, tips: tips.concat(g.tips || []).filter(Boolean).slice(0, 4), zero: g.zero || '', words: g.words };
        if (!go.test && !g.zero) { try { DICT.log('write', band, out.score, 3); } catch (e) { /* */ } w.letter = grade; MER.save(); }
        return out;
      } };
    await LIFEUI.shift({ title: `✉️ ${plainT(X().line('carta.title', l).t)}`, sub: goal, band, tasks: [task] });
    if (w.letter) { coins(10); tickQ(); }
    return w.letter || null;
  }
  // ------------------------------------------------------------ the Palacio Municipal: in through its open doors
  async function enterHall() {
    await UI.fade(1, 420); MER.go('salon', 'door'); cast6('salon'); await UI.fade(0, 420);
    const w = wb();
    if (w.statement && !w.session) await sessionScene();
  }
  async function outToPlaza() { await UI.fade(1, 420); MER.go('viejo', { x: -4, z: -18.6, yaw: 0 }); await UI.fade(0, 420); }
  // ------------------------------------------------------------ the council session
  const H = k => P['salon:' + k];
  async function sessionScene() {
    const w = wb(); if (w.session) { await lectern(); return; }
    MER.lock(true);
    await UI.fade(1, 400); MER.go('salon', 'lectern', { quiet: true }); cast6('salon'); await UI.fade(0, 400);
    MER.shot([0, 6.4, 13.5], [0, 1.6, -14], 1.0);
    await MER.card(X().CARDS.agenda);
    MER.shot([-3.6, 3.0, -10.2], [-5.5, 2.0, -15.6], 0.8); await MER.say(H('quintanilla'), 'q.open');
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); await MER.say(H('garza'), 'garza.1');
    MER.shot([3.6, 3.0, -10.2], [5.5, 2.0, -15.6], 0.8); await MER.say(H('arriaga'), 'arri.1');
    if (MER.BUILT.salon.crowd) MER.BUILT.salon.crowd[1].on = 1; snd('wrong'); await MER.wait(0.8); if (MER.BUILT.salon.crowd) MER.BUILT.salon.crowd[1].on = 0.6;
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); await MER.say(H('garza'), 'garza.2');
    MER.shot([-3.6, 3.0, -10.2], [-5.5, 2.0, -15.6], 0.8); await MER.say(H('quintanilla'), 'q.letter');
    MER.shot([-1.0, 2.3, -6.6], [-4.6, 1.0, -2.0], 0.8); await MER.fam(H('ollieHall'), 'ol3.hall');
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); await MER.say(H('garza'), 'garza.3');
    MER.shot([-1.0, 2.3, -6.6], [-4.6, 1.0, -2.0], 0.8); await MER.fam(H('momHall'), 'mom3.up');
    w.session = true; w.momUp = true; MER.save(); tickQ(); cast6('salon');
    MER.lock(false);
    await lectern();
  }
  // the lectern: whatever is next (Mom's statement, the debate, el Orador)
  async function lectern() {
    const w = wb();
    if (!w.mom) { await momStatement(); if (!wb().mom) return; }
    if (!w.debate) { await debateScene(); if (!wb().debate) return; }
    if (!w.orador) { await oradorFight(); if (!wb().orador) return; }
    if (!w.vote) await voteScene();
  }
  async function momStatement() {
    const w = wb(); if (w.mom) return;
    const ga = H('garza'), mu = H('momUp'); if (!ga) return;
    MER.lock(true);
    if (mu) { MER.show(mu, true); MER.shot([-5.4, 2.5, -8.8], [-3.0, 1.35, -4.4], 0.8); await MER.wait(0.6); }
    MER.shot([1.8, 2.4, -6.2], [0, 1.7, -15.6], 0.9);
    const r = await MER.talk('mama3', ga); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    // Mom's own first try (her line, the English beside it)
    if (mu) { MER.shot([-5.4, 2.5, -8.8], [-3.0, 1.35, -4.4], 0.8); MER.think('think.momTry', 3); await MER.wait(1.6); await A.firstTry(mu, 'mom.try'); }
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); await MER.say(ga, 'garza.mom');
    if (mu) { MER.shot([-5.4, 2.5, -8.8], [-3.0, 1.35, -4.4], 0.8); await MER.fam(mu, 'mom3.after'); }
    w.mom = true; w.momUp = false; MER.save(); tickQ(); cast6('salon');
    MER.lock(false);
  }
  async function debateScene() {
    const w = wb(); if (w.debate) return;
    const ar = H('arriaga'), ga = H('garza'); if (!ar) return;
    MER.lock(true);
    if (!w.noaUp) {
      MER.shot([3.6, 3.0, -10.2], [5.5, 2.0, -15.6], 0.8); await MER.say(ar, 'arri.2');
      w.noaUp = true; MER.save(); cast6('salon');
      const nu = H('noaUp');
      MER.shot([0.6, 2.5, -8.6], [-1.9, 1.3, -3.6], 0.8); MER.think('think.noaUp', 3); await MER.wait(1.4);
      if (nu) await MER.say(nu, 'noa.data1');
      await MER.card(X().CARDS.noaData3);
      if (nu) await MER.say(nu, 'noa.data2');
      MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); if (ga) await MER.say(ga, 'garza.data');
      MER.think('think.debate', 5); await MER.wait(0.8);
    }
    MER.shot([2.8, 2.4, -6.4], [5.5, 1.7, -15.6], 0.9);
    const r = await MER.talk('debate', ar); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    MER.shot([3.6, 3.0, -10.2], [5.5, 2.0, -15.6], 0.8); await MER.say(ar, 'arri.3');
    // the noise rises from the microphone
    const b = MER.BUILT.salon; if (b.crowd) { b.crowd[0].on = 1; b.crowd[1].on = 1; }
    snd('wrong');
    MER.shot([2.6, 2.2, -5.2], [0, 2.4, -9.2], 0.8);
    const q = H('quintanilla'); if (q) await MER.say(q, 'q.noise');
    w.debate = true; MER.save(); tickQ();
    MER.think('think.orador', 6); await MER.wait(1.0);
    MER.lock(false);
  }
  async function oradorFight() {
    const w = wb(); if (w.orador || !w.debate) return;
    const r = await DIN.fight([{ kind: 'din_orador', color: 'white', size: 'big', hp: 24 }, { kind: 'din_abu', color: 'red', hp: 5 }, { kind: 'din_abu', color: 'yellow', hp: 5 }], { boss: 'din_orador' });
    if (!r || r.outcome !== 'win') { MER.think('think.oradorAgain', 6); return; }
    w.orador = true; MER.save(); tickQ();
    const b = MER.BUILT.salon; if (b.crowd) { b.crowd[0].on = 0; b.crowd[1].on = 0.2; }
  }
  async function voteScene() {
    const w = wb(); if (w.vote || !w.orador) return;
    const ga = H('garza'), ar = H('arriaga'), q = H('quintanilla'), N = H('noaUp') && H('noaUp').g.visible ? H('noaUp') : H('noaHall'), D = H('dadHall');
    MER.lock(true);
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); if (ga) await MER.say(ga, 'garza.vote');
    // every hand goes up (the chamber sparkles)
    snd('chime'); try { const p0 = MER.PADS.salon; for (const x of [-7, -3, 3, 7]) G.w3d.fx.sparkle(p0.x + x, p0.y + 2.2, p0.z + 3, 10); } catch (e) { /* */ }
    MER.shot([3.6, 3.0, -10.2], [5.5, 2.0, -15.6], 0.8); if (ar) await MER.say(ar, 'arri.vote');
    MER.shot([-3.6, 3.0, -10.2], [-5.5, 2.0, -15.6], 0.8); if (q) await MER.say(q, 'q.result');
    await MER.card(X().CARDS.acuerdo);
    MER.shot([0, 3.0, -9.8], [0, 2.0, -15.6], 0.8); if (ga) await MER.say(ga, 'garza.close');
    MER.shot([0.6, 2.5, -8.6], [-3.4, 1.1, -2.4], 0.8); if (N) await MER.say(N, 'noa.v3'); if (D) await MER.fam(D, 'dad3.vote');
    w.vote = true; w.noaUp = false; MER.save(); tickQ(); snd('chest');
    await UI.fade(1, 500); cast6('salon'); await UI.fade(0, 500);
    MER.lock(false); MER.think('think.eugenia', 7);
  }
  // ------------------------------------------------------------ doña Eugenia, on the plaza (formal: concede, then ask)
  async function eugeniaScene() {
    const w = wb(), eu = P['viejo:eugenia3b']; if (!eu) return;
    MER.lock(true);
    const sp = MER.BUILT.viejo.spots;
    MER.shot([sp.sign.x + 4.5, 2.8, sp.sign.z + 4], [sp.sign.x, 1.3, sp.sign.z], 0.9);
    if (w.eugenia) { await MER.say(eu, 'eu.chat3'); MER.lock(false); return; }
    await MER.say(eu, 'eu.busy');
    const r = await MER.talk('eugenia3', eu); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    await MER.say(eu, 'eu.yes');
    w.eugenia = true; MER.save(); tickQ();
    MER.lock(false); MER.think('think.noon', 7);
  }
  // ------------------------------------------------------------ noon in the dome: la Tormenta de Ecos (no game over), then the bird
  async function upToDome() {
    await UI.fade(1, 500); MER.go('cupula', 'arrive'); cast6('cupula'); await UI.fade(0, 500);
    const w = wb();
    if (w.eugenia && !w.storm) await noonScene();
    else if (w.storm && !w.finale) await finale();
  }
  async function downToHall() { await UI.fade(1, 500); MER.go('salon', 'stair'); cast6('salon'); await UI.fade(0, 500); }
  async function noonScene() {
    const w = wb(), b = MER.BUILT.cupula, sp = b.spots; if (w.storm) return;
    MER.lock(true);
    if (!w.noonCard) {
      await UI.fade(1, 500); await MER.card(MERH.enCard('The next day', 'w3b.noon')); await UI.fade(0, 500);
      w.noonCard = true; MER.save();
    }
    MER.shot([0, 3.6, 13.5], [0, 2.2, 0], 1.0);
    const N = P['cupula:noaDome']; if (N) await MER.say(N, 'noa.d0');
    b.storm.on = 1; snd('wrong');
    const voice = { api: { x: MER.PADS.cupula.x, y: MER.PADS.cupula.y + 4.6, z: MER.PADS.cupula.z, top: 0.3, name: plainT(X().line('bird.name', lang()).t) || '…' } };
    MER.shot([2.4, 2.6, 9.4], [0, 3.4, 0], 0.8);
    await MER.say(voice, 'tor.rise', { whole: true });
    MER.think('think.storm', 6); await MER.wait(1.0);
    MER.lock(false);
    await stormFight();
  }
  async function stormFight() {
    const w = wb(); if (w.storm) return;
    for (let tries = 0; ; tries++) {
      const r = await DIN.fight([{ kind: 'din_tormenta', color: 'blue', size: 'big', hp: 26 }, { kind: 'din_eco', color: 'white', hp: 5 }, { kind: 'din_eco', color: 'yellow', hp: 5 }], { boss: 'din_tormenta' });
      if (r && r.outcome === 'win') break;
      if (!r || r.outcome !== 'lose') { MER.think('think.storm', 5); return; }          // (fled: try again from the gallery)
      // (no game over: Ollie shouts, and it starts again)
      MER.lock(true); const O = P['cupula:ollieDome']; if (O && O.g.visible) await MER.fam(O, 'ol3.again'); await MER.wait(0.4); MER.lock(false);
    }
    w.storm = true; MER.save(); tickQ();
    await finale();
  }
  async function finale() {
    const w = wb(), b = MER.BUILT.cupula, sp = b.spots, p0 = MER.PADS.cupula; if (w.finale) return;
    MER.lock(true);
    b.storm.on = 0;
    const bd = birdOn('cupula', { x: sp.perch.x, y: sp.perch.y, z: sp.perch.z, yaw: Math.PI }, 0.55); bd.g.visible = true;
    MER.shot([sp.perch.x + 2.4, 2.1, sp.perch.z - 3.4], [sp.perch.x, 1.4, sp.perch.z], 0.9);
    try { snd('chirp'); G.sim.mimoSay('!!', 1.4); G.sim.mimo.look = { x: bd.api.x, z: bd.api.z }; G.sim.mimo.glow = 1; } catch (e) { /* */ }
    thinkB('think.bird', 5); await MER.wait(1.6);
    // noon: the bells, the sunbeam through the eye, and the city goes quiet
    MER.songOverride = 'mer_quiet';
    for (let i = 0; i < 3; i++) { snd('bell'); await MER.wait(0.8); }
    MER.shot([9.5, 7.5, 12.5], [0, 2.2, 0], 1.4);
    await STORY.tween(1.6, k => { b.beamOn = k; });
    await MER.card(enCardB('Noon', 'w3b.bell'));
    // the name
    MER.shot([sp.perch.x + 2.0, 2.0, sp.perch.z - 2.6], [sp.perch.x, 1.35, sp.perch.z], 0.8);
    thinkB('think.name', 4); await MER.wait(1.2);
    let nm = ''; try { nm = await UI.ask(enB('ask.name'), nice(birdDefault())); } catch (e) { nm = ''; }
    nm = String(nm || '').trim().slice(0, 14); w.bird = !nm || nm === nice(birdDefault()) ? birdDefault() : nm; MER.save();
    // its first words, its own
    await MER.say(bd, 'bird.first', { whole: true }); snd('chirp');
    thinkB('think.first', 5); await MER.wait(1.4);
    // the groove: the city comes back as music
    MER.songOverride = 'mer_listen';
    await MER.card(enCardB('The City Listens', 'w3b.groove'));
    // doña Eugenia comes up the stairs, her phone switched off
    const eu = P['cupula:eugeniaDome'];
    if (eu) { MER.place(eu, sp.hut); MER.show(eu, true); MER.shot([sp.eugenia.x - 3.4, 2.4, sp.eugenia.z + 4.0], [sp.eugenia.x + 0.4, 1.3, sp.eugenia.z - 0.8], 0.9); await MERH.walk(eu, sp.eugenia, 2.2); MER.faceTo(eu, bd.api.x, bd.api.z); await MER.say(eu, 'eu.fin1'); thinkB('think.eu', 5); await MER.wait(1.0); }
    const ce = P['cupula:celesDome'], N = P['cupula:noaDome'], M = P['cupula:momDome'], D = P['cupula:dadDome'], O = P['cupula:ollieDome'];
    MER.shot([1.2, 2.4, 2.6], [1.6, 1.3, 6.4], 0.9);
    if (ce) await MER.say(ce, 'cel.fin');
    if (N) await MER.say(N, 'noa.fin');
    MER.shot([-1.2, 2.3, 1.6], [-4.4, 1.2, 4.6], 0.9);
    if (M) await famB(M, 'mom3.fin'); if (D) await famB(D, 'dad3.fin'); if (O) await famB(O, 'ol3.fin');
    try { G.sim.mimo.look = null; } catch (e) { /* */ }
    w.finale = true; MER.save(); tickQ(); snd('chest');
    await UI.fade(1, 700);
    await MER.card(enCardB('That afternoon', 'w3b.end'));
    b.beamOn = 0; MER.songOverride = null; cast6('cupula');
    await UI.fade(0, 700);
    MER.lock(false);
  }
  // ------------------------------------------------------------ the next morning: the bird at Noa's window
  async function windowScene() {
    const w = wb(), b = MER.BUILT.piso; if (w.window || !w.finale) return;
    const N = P['piso:noaPiso'];
    MER.lock(true);
    await UI.fade(1, 500);
    await MER.card(MERH.enCard('The next morning', 'w3b.morning'));
    const bd = birdOn('piso', { x: -1.4, y: 0.95, z: -5.7, yaw: 0 }, 0.42); bd.g.visible = true;
    if (N) { MER.show(N, true); MER.place(N, { x: -2.8, z: -4.2, yaw: Math.PI * 0.85 }); }
    await UI.fade(0, 500);
    MER.shot([0.6, 2.2, -1.4], [-1.8, 1.2, -5.2], 0.9);
    if (N) await MER.say(N, 'noa.w1');
    await MER.say(bd, 'bird.w1', { whole: true }); snd('chirp');
    if (N) await MER.say(N, 'noa.w2');
    w.window = true; MER.save(); tickQ();
    if (N && b && b.spots.noa) MER.place(N, b.spots.noa);
    MER.lock(false); MER.think('think.party', 7);
  }
  let birdN = 0;
  async function birdTalk(bd) { MER.lock(true); await MER.say(bd, 'bird.s' + (1 + (birdN++ % 5)), { whole: true }); snd('chirp'); MER.lock(false); }
  // ------------------------------------------------------------ the party on the plaza: goodbyes
  async function partyIntro() {
    const w = wb(); if (w.partyCard) return;
    MER.lock(true);
    await MER.card(MERH.enCard('That evening', 'w3b.party'));
    w.partyCard = true; MER.save();
    MER.lock(false); STORY.think(MER.plainT(X().en('think.bye', lang())).replace('{n}', 0).replace('{all}', BYE_NEED), 5);
  }
  async function bye(k, Pp) {
    const w = wb();
    MER.lock(true); await MER.say(Pp, 'bye.' + k);
    (w.bye = w.bye || {})[k] = true; const n = Object.keys(w.bye).length;
    if (n >= BYE_NEED && !w.party) { w.party = true; MER.save(); tickQ(); MER.lock(false); MER.think('think.byeDone', 7); return; }
    MER.save(); tickQ(); MER.lock(false);
    if (!w.party) STORY.think(X().en('think.bye', lang()).replace('{n}', n).replace('{all}', BYE_NEED), 3);
  }
  // ------------------------------------------------------------ Mom and Dad's first class with Iván (the parents: whole English)
  async function classScene() {
    const w = wb(); if (w.classes || !w.party) return;
    const iv = P['uni:ivanClass'], M = P['uni:momClass'], D = P['uni:dadClass']; if (!iv) return;
    MER.lock(true);
    if (!w.classCard) { await MER.card(MERH.enCard('The next morning', 'w3b.class')); w.classCard = true; MER.save(); }
    MER.shot([16.8, 2.4, 20.4], [20, 1.1, 17], 0.9);
    await MER.say(iv, 'ivan.c1', { whole: true }); if (D) await MER.fam(D, 'dad3.c1');     // (the listening: Iván's line whole, never woven into English)
    const l = lang(), opts = [['class.p1', 1], ['class.p2', 0], ['class.p3', 0]].sort(() => Math.random() - 0.5).map(([k, v]) => ({ label: X().en(k, l), value: v }));
    const v = await UI.choose(X().en('class.pick', l), opts);
    try { DICT.log('listen', 4, v ? 1 : 0); } catch (e) { /* */ }
    if (!v) { MER.think('think.classNo', 8); await MER.wait(2.2); }
    if (M) await MER.fam(M, 'mom3.c1');
    await MER.say(iv, 'ivan.c2'); if (D) await MER.fam(D, 'dad3.c2');
    w.classes = true; MER.save(); tickQ();
    MER.lock(false); MER.think('think.train', 7);
  }
  // ------------------------------------------------------------ the station: goodbye, and the train home (the bird flies beside it)
  async function trainScene() {
    const w = wb(); if (w.train || !w.classes) return;
    const N = P['centro:noaBye'], M = P['centro:momBye'], D = P['centro:dadBye'], O = P['centro:ollieBye'];
    MER.lock(true);
    const p0 = MER.PADS.centro, Y = G.sim.you; Y.x = p0.x + 1.6; Y.z = p0.z - 23.2; Y.yaw = 0; G.sim.mimo.x = Y.x - 1; G.sim.mimo.z = Y.z - 0.4; G.sim.snap();
    MER.shot([2.8, 2.5, -25.2], [1.4, 1.2, -20.8], 0.9);
    if (N) await MER.say(N, 'noa.t1');
    if (M) await famB(M, 'mom3.t1'); if (D) await famB(D, 'dad3.t1'); if (O) await famB(O, 'ol3.t1');
    if (N) await MER.say(N, 'noa.t2');
    snd('whistle');
    try { await G.cutaway('meridiana3', ['ride.bye1', 'ride.bye2', 'ride.bye3', 'ride.bye4'].map(enB)); } catch (e) { console.error('[w3b] train', e); }
    w.train = true; MER.save(); cast6('centro');
    MER.leave('alba');
    try { G.w3d.train.gone(60); } catch (e) { /* */ }
    await UI.fade(0, 600);
    MER.lock(false); tickQ();
  }
  // the beat: the carriage (Noa stays in Meridiana now), the bird beside the window, then turning back (mer_train.js's carriage, extras)
  let BYE = null;
  function byeBird(K) { if (BYE) return BYE; const b = makeBird(0.36); K.CMP.scene.userData.under.add(b.g); b.g.visible = false; return (BYE = b); }
  function byeExtras(K, on) {
    const E = MTRAIN._.extras(K);
    E.noa.g.visible = false; E.exitS.visible = on; E.led.visible = on; E.city.visible = on;
    if (K.CMP.front) K.CMP.front.visible = !on;
    if (E.mimo) E.mimo.root.visible = on;
    const egg = K.KIT.egg; if (egg) egg.root.visible = !on;
    byeBird(K).g.visible = false;
  }
  if (typeof INTERLUDE !== 'undefined' && INTERLUDE.addBeat && typeof MTRAIN !== 'undefined' && MTRAIN && MTRAIN._ && MTRAIN._.extras) {
    INTERLUDE.addBeat('meridiana3', K => [
      { id: 'seat', scene: 'cmp', dur: 5.0, capAt: 0.5, fadeIn: 0.6,
        enter() { byeExtras(K, true); K.seat({ look: 0.9, kick: 0.5 }); K.CMP.front.visible = false; K.CMP.mood(0, true); try { if (Sound.songs.includes('mer_listen')) Sound.setSong('mer_listen'); } catch (e) { /* */ } },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); MTRAIN._.extras(K).city.position.x = 30 - lt * 10; K.dolly([0.45, 1.5, 3.0], [-0.4, 1.55, 0.2], [0.1, 1.1, -1.0], [-0.1, 1.26, -3.2], 42, K.ease(lt / 5)); },
        exit() { if (BYE) BYE.g.visible = false; } },
      { id: 'bird', scene: 'cmp', dur: 6.0, capAt: 0.4,
        enter() { K.seat({ look: 1.05, pitch: 0.04 }); const b = byeBird(K); b.g.visible = true; b.g.rotation.y = Math.PI / 2; },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); MTRAIN._.extras(K).city.position.x = -20 - lt * 12; BYE.g.position.set(0.2 + Math.sin(lt * 0.9) * 0.18, 1.95 + Math.sin(lt * 6.5) * 0.05, -3.0); K.dolly([-0.5, 1.6, 0.45], [-0.46, 1.55, 0.05], [-0.12, 1.62, -3.2], [-0.1, 1.64, -3.2], 46, K.ease(lt / 6)); },
        exit() { if (BYE) BYE.g.visible = false; } },
      { id: 'turn', scene: 'cmp', dur: 5.0, capAt: 0.3,
        enter() { K.seat({ look: 1.05, pitch: 0.04 }); const b = byeBird(K); b.g.visible = true; },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); const k = K.ease(Math.min(1, lt / 1.2)), f = Math.max(0, lt - 1.2); BYE.g.rotation.y = Math.PI / 2 + k * Math.PI; BYE.g.position.set(0.2 - f * f * 1.6, 1.95 + Math.sin(lt * 6.5) * 0.05 + f * 0.25, -3.0 - f * 1.5); BYE.g.visible = f < 3.2; K.camAt([-0.46, 1.55, 0.05], [-0.1, 1.64, -3.2], 46); },
        exit() { if (BYE) BYE.g.visible = false; } },
      { id: 'end', scene: 'cmp', dur: 4.6, capAt: 0.4, fadeOut: 0.8,
        enter() { if (BYE) BYE.g.visible = false; K.seat({ look: -0.75, pitch: 0.3, kick: 0.3 }); },
        frame(lt, dt) { K.poseHero(dt, K.S.clock); const E = MTRAIN._.extras(K); if (E.mimo) E.mimo.root.position.y = 0.16 + Math.abs(Math.sin(lt * 1.1)) * 0.01; K.camAt(K.mix3([-0.1, 1.2, 1.15], [-0.25, 1.15, 1.05], K.ease(lt / 4.6)), [-1.1, 0.86, 0.18], 38); },
        exit() { byeExtras(K, false); } },
    ], ['Back on the line.', 'A small blue bird flew beside the window…', '…then it turned back.', 'Meridiana listens now.']);
  }
  // ------------------------------------------------------------ the side quests: a permit for Ollie's team, Dad's crane, a public hearing
  async function permitScene() {
    const s = wbs(), q = P['salon:quinWin']; if (!q) return;
    MER.lock(true); MER.shot([-18.4, 2.4, 14.6], [-23.3, 1.4, 12], 0.8);
    // (the reply and the card follow the day and the hours you asked for, when the game could read them: mer_text3b.js X.permitRead)
    if (s.permit) { try { X().permitApply(lang(), s.permitAsk || null); } catch (e) { /* */ } await MER.say(q, 'quin.chat'); MER.lock(false); return; }
    await MER.say(q, 'quin.hi');
    X().permitAsk = null; try { X().permitApply(lang(), null); } catch (e) { /* */ }
    const r = await MER.talk('permiso', q); if (!r || r.quit) { MER.lock(false); return; }
    s.permitAsk = X().permitAsk ? Object.assign({}, X().permitAsk) : null;
    try { X().permitApply(lang(), s.permitAsk); } catch (e) { /* */ }
    MER.lock(true); await MER.card(X().CARDS.permit);
    s.permit = true; coins(12); MER.save(); tickQ(); snd('chest');
    MER.lock(false); STORY.think(enB('ol3.permitDone'), 6);
  }
  async function portScene() {
    const s = wbs(), be = P['puerto:benavides'], D = P['puerto:dadPort']; if (!be) return;
    MER.lock(true); MER.shot([23.6, 2.4, -14.4], [24.8, 1.3, -19.6], 0.8);
    if (s.port) { await MER.say(be, 'ben.chat'); MER.lock(false); return; }
    if (D) await MER.fam(D, 'dad3.port1');
    await MER.say(be, 'ben.hi');
    const r = await MER.talk('capitania', be); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    const l = lang(), opts = [['port.p1', 1], ['port.p2', 0], ['port.p3', 0]].sort(() => Math.random() - 0.5).map(([k, v]) => ({ label: X().en(k, l), value: v }));
    const v = await UI.choose(X().en('port.pick', l), opts);
    try { DICT.log('listen', 4, v ? 1 : 0); } catch (e) { /* */ }
    if (!v) { MER.think('think.portNo', 8); await MER.wait(2.2); }
    if (D) await MER.fam(D, 'dad3.port2');
    s.port = true; coins(12); MER.save(); tickQ(); cast6('puerto');
    MER.lock(false);
  }
  async function hearingScene() {
    const s = wbs(), ar = P['salon:arrMesa']; if (!ar) return;
    MER.lock(true); MER.shot([16.4, 2.4, 9.6], [22.2, 1.2, 12], 0.8);
    if (s.hearing) { await MER.say(ar, 'arri.chat'); MER.lock(false); return; }
    await MER.say(ar, 'arri.hear');
    const r = await MER.talk('audiencia', ar); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true); await MER.say(ar, 'arri.hearDone');
    s.hearing = true; coins(12); MER.save(); tickQ();
    MER.lock(false);
  }
  // ------------------------------------------------------------ the noise in the chamber between the vote and noon (an ordinary group)
  DIN.group('salonG', { pad: 'salon', x: 12, z: -6, foes: [{ kind: 'din_abu', color: 'red' }, { kind: 'din_eco', color: 'blue' }, { color: 'green' }], show: s => !!(s.w3b && s.w3b.vote && !s.w3b.finale) });
  // (after noon, the old center's own noise is gone: the bird's echoes were its heart)
  for (const id of ['plazaV', 'tejado2']) { const g0 = DIN.GROUPS[id]; if (g0 && !g0._w3b) { const s0 = g0.show; g0.show = s => (!s0 || s0(s)) && !(s.w3b && s.w3b.finale); g0._w3b = true; } }
  // ------------------------------------------------------------ what you can press E on
  MER.items('casa', () => {
    const w = wb(); if (!w.home || w.statement) return [];
    return [{ x: 0, z: -1.0, r: 2.2, label: w.letter ? 'Talk (Mom’s statement)' : 'Rewrite Ollie’s letter (the table)', run: () => run(async () => { const g = w.letter || await letterTask(); if (g) await momPart(); }) }];
  });
  MER.items('viejo', () => {
    const w = wb(), out = [], p0 = MER.PADS.viejo, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    if (w.statement) out.push({ x: -4, z: -20.4, r: 2.2, label: `Go in: ${place('cityhall')}`, run: () => run(enterHall) });
    const eu = P['viejo:eugenia3b']; if (eu && eu.g.visible) out.push(Object.assign(at(eu), { r: 2.0, label: w.eugenia ? 'Talk' : `Talk (${nm('eugenia')}: noon tomorrow)`, run: () => run(eugeniaScene) }));
    if (partyNow()) {
      for (const k of Object.keys(PARTY_AT)) { const p = P['viejo:party' + k]; if (p && p.g.visible) out.push(Object.assign(at(p), { r: 1.6, label: (w.bye || {})[k] ? 'Talk' : 'Say goodbye', run: () => run(() => bye(k, p)) })); }
      for (const [k, key] of [['camelia', 'viejo:camelia'], ['olmos', 'viejo:olmos']]) { const p = P[key]; if (p && p.g.visible && !(w.bye || {})[k]) out.push(Object.assign(at(p), { r: k === 'olmos' ? 2.2 : 1.8, label: 'Say goodbye', run: () => run(() => bye(k, p)) })); }
    }
    return out;
  });
  MER.items('salon', () => {
    const w = wb(), b = MER.BUILT.salon, sp = b.spots, out = [], p0 = MER.PADS.salon, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    out.push({ x: sp.door.x, z: sp.door.z + 0.6, r: 2.0, label: 'Go out to the plaza', run: () => run(outToPlaza) });
    if (w.session && !w.vote) out.push({ x: sp.lectern.x, z: sp.lectern.z, r: 2.2, label: !w.mom ? 'The lectern: speak for Mom' : !w.debate ? 'The lectern: answer {arriaga}' : !w.orador ? 'Face ' + plainT(X().pick(X().NAMES.orador, lang())) : 'The vote', run: () => run(lectern) });
    if (w.vote) out.push({ x: 0, z: -10.6, r: 2.4, label: 'Talk (the mayor)', run: () => run(async () => { MER.lock(true); await MER.say(P['salon:garza'], 'garza.chat'); MER.lock(false); }) });
    const qw = P['salon:quinWin']; if (qw && qw.g.visible) out.push({ x: sp.permit.x, z: sp.permit.z, r: 2.0, label: wbs().permit ? 'Talk' : 'Talk (the permits window)', run: () => run(permitScene) });
    const am = P['salon:arrMesa']; if (am && am.g.visible) out.push({ x: sp.hearing.x, z: sp.hearing.z, r: 2.0, label: wbs().hearing ? 'Talk' : 'Talk (public hearing)', run: () => run(hearingScene) });
    if (w.eugenia) out.push({ x: sp.stair.x, z: sp.stair.z, r: 2.0, label: 'Go up: the dome', run: () => run(upToDome) });
    void at;
    return out;
  });
  MER.items('cupula', () => {
    const w = wb(), b = MER.BUILT.cupula, sp = b.spots, out = [];
    out.push({ x: sp.hut.x, z: sp.hut.z, r: 1.8, label: 'Go down to the council chamber', run: () => run(downToHall) });
    if (w.eugenia && !w.storm) out.push({ x: 0, z: 4.2, r: 3.0, label: 'Face ' + plainT(X().pick(X().NAMES.tormenta, lang())), run: () => run(stormFight) });
    return out;
  });
  MER.items('piso', () => {
    const w = wb(), bd = BIRDS.piso; if (!w.finale || !bd || !bd.g.visible) return [];
    return [{ x: -1.6, z: -4.6, r: 1.8, label: 'Talk (' + birdName() + ')', run: () => run(() => birdTalk(bd)) }];
  });
  MER.items('uni', () => {
    const w = wb(), iv = P['uni:ivanClass']; if (!iv || !iv.g.visible || w.classes) return [];
    return [{ x: 20.4, z: 18.4, r: 2.4, label: 'Mom and Dad’s class (the café)', run: () => run(classScene) }];
  });
  MER.items('puerto', () => {
    const be = P['puerto:benavides']; if (!be || !be.g.visible) return [];
    return [{ x: 24.4, z: -17.8, r: 2.2, label: wbs().port ? 'Talk' : 'Talk (the port office: Dad’s crane)', run: () => run(portScene) }];
  });
  // ------------------------------------------------------------ every frame: the scenes on arrival, the party's evening light
  let wasPad = null, msgT = 0, waitT = 0;
  MER.tick((dt, t, pad) => {
    const w = wb();
    if (pad !== wasPad) { wasPad = pad; cast6(pad); waitT = 0; }
    PARTY.on = pad === 'viejo' && partyNow();
    if (pad === 'viejo' && PARTY.on) { try { const sc = G.w3d.scene, hemi = sc.children.find(o => o.isHemisphereLight), sun = sc.children.find(o => o.isDirectionalLight); if (hemi) { hemi.intensity = 0.46; hemi.color.set('#ffc9a0'); hemi.groundColor.set('#6a4a6a'); } if (sun) { sun.intensity = 0.5; sun.color.set('#ffa060'); } } catch (e) { /* */ } }
    // (the birds bob a little on their perches)
    for (const bd of Object.values(BIRDS)) if (bd.pad === pad && bd.g.visible) bd.g.position.y = (bd.home.y || 0) + Math.abs(Math.sin(t * 2.4)) * 0.04;
    if (STORY.busy || MER.busy || G.state.teaching) return;
    waitT += dt;
    if (W3(G.state).celes && !w.msg && pad !== 'casa') { msgT += dt; if (msgT > 10) { msgT = 0; run(message4); } return; }
    if (pad === 'casa' && waitT > 0.6 && w.msg && !w.home) { run(homeScene4); return; }
    if (pad === 'salon' && waitT > 0.6 && w.statement && !w.session) { run(sessionScene); return; }
    if (pad === 'salon' && waitT > 0.6 && w.orador && !w.vote) { run(voteScene); return; }
    if (pad === 'cupula' && waitT > 0.8 && w.eugenia && !w.storm && !w.noonCard) { run(noonScene); return; }
    if (pad === 'cupula' && waitT > 0.6 && w.storm && !w.finale) { run(finale); return; }
    if (pad === 'piso' && waitT > 0.6 && w.finale && !w.window) { run(windowScene); return; }
    if (pad === 'viejo' && waitT > 0.6 && w.window && !w.partyCard) { run(partyIntro); return; }
    if (pad === 'uni' && waitT > 0.6 && w.party && !w.classes && !w.classCard) { run(classScene); return; }
    if (pad === 'centro' && w.classes && !w.train) { const Y = G.sim.you, p0 = MER.PADS.centro; if (Math.hypot(Y.x - p0.x - 1.2, Y.z - p0.z + 22.6) < 4.2) { run(trainScene); return; } }
  });
  // ------------------------------------------------------------ the steps (after wave 3a's last, «Meridiana is yours (for now)»)
  const T4 = (pad, x, z, hint) => {
    const base = MERW3B.T3(pad, x, z, hint);
    return () => {
      if (!MER.inside) return base();
      const cur = MER.cur, p0 = MER.PADS[cur], b = MER.BUILT[cur];
      if (!b || cur === pad) return base();
      const sp = b.spots, P0 = (s0, h) => ({ x: p0.x + s0.x, z: p0.z + s0.z, hint: h });
      if (cur === 'cupula') return P0(sp.hut, '{mimo} points at the stair hut: the way down.');
      if (cur === 'salon' && pad === 'cupula') return P0(sp.stair, '{mimo} points at the spiral stair: up to the dome.');
      if (cur === 'salon') return P0(sp.door, '{mimo} trots to the doors: out to the plaza.');
      if (cur === 'viejo' && (pad === 'salon' || pad === 'cupula')) return P0({ x: -4, z: -20.4 }, X().q('{mimo} trots to the open doors of the {cityhall}.', lang()));
      if (pad === 'salon' || pad === 'cupula') return MERW3B.T3('viejo', 0, 0, hint)();
      return base();
    };
  };
  const STEPS = [
    { c5: 'w3bmsg', text: 'Go home: the council votes tomorrow', why: '{noa}’s message: {arriaga} wants a bird-scarer on every roof in {viejo}. The council votes tomorrow, and the public can speak.', done: s => !!WB(s).home, target: T4('casa', 0, 0, '{mimo} heads for home.') },
    { c5: 'w3bletter', text: 'Rewrite Ollie’s letter to the council (formally)', why: 'Ollie’s letter is sweet, but the council only reads formal letters: «{usted}», a polite request, a formal goodbye. Then Mom has something to ask you.', done: s => !!WB(s).statement, target: T4('casa', 0, -1.0, '{mimo} looks at the letter on the table.') },
    { c5: 'w3bhall', text: 'The council session: the {cityhall} ({viejo})', why: 'Ten o’clock. The doors of the {cityhall} are open: go in, to the council chamber.', done: s => !!WB(s).session, target: T4('salon', 0, -7.4, '{mimo} points at the lectern.') },
    { c5: 'w3bmom', text: 'Say Mom’s statement for her (formally, {concEx})', why: 'At the lectern: the noise is a real problem, but scaring the birds away isn’t the solution. Concede first ({concEx}), then ask politely ({condEx}).', done: s => !!WB(s).mom, target: T4('salon', 0, -7.4, '{mimo} points at the lectern.') },
    { c5: 'w3bdebate', text: 'The debate: answer {arriaga}', why: 'He wants data, not feelings, and {noa} has data. Concede his point first ({concEx}), then propose a better idea, and what it’s for ({purpEx}).', done: s => !!WB(s).debate, target: T4('salon', 0, -7.4, '{mimo} points at the lectern.') },
    { c5: 'w3borador', text: 'The noise in the chamber: {orador}', why: 'Every speech ever given in this hall, all at once. It talks over every plain order: concede first, {concEx}.', done: s => !!WB(s).orador, target: T4('salon', 0, -7.4, '{mimo} growls at the microphone.') },
    { c5: 'w3bvote', text: 'The vote', why: 'The proposal: {minute}, every day at noon.', done: s => !!WB(s).vote, target: T4('salon', 0, -7.4, '{mimo} looks at the bench.') },
    { c5: 'w3beugenia', text: 'Persuade {eugenia} to come at noon', why: 'The bird hatched from her egg, and she never has time. She’s by the bandstand. Concede it ({concEx}), then ask her politely ({condEx}).', done: s => !!WB(s).eugenia, target: T4('viejo', -12, -8, '{mimo} points at {eugenia} by the bandstand.') },
    { c5: 'w3bnoon', text: 'Noon: the dome of the {cityhall}', why: 'Up the spiral stair in the council chamber: 214 steps. The bird is calling from the dome, and the storm of its echoes is around it.', done: s => !!WB(s).storm, target: T4('cupula', 0, 4.2, '{mimo} looks up at the lantern.') },
    { c5: 'w3bname', text: '{minute}', why: 'Noon. The sun touches the line, and the whole city listens.', done: s => !!WB(s).finale, target: T4('cupula', 1.4, 7.0, '{mimo} looks at the little blue bird on the rail.') },
    { c5: 'w3bwindow', text: 'The next morning: {noa}’s window ({vencejo})', why: '{noa} says she has a new neighbor.', done: s => !!WB(s).window, target: T4('piso', -2.0, -4.0, '{mimo} trots up the stairs to {noa}’s room.') },
    { c5: 'w3bparty', text: 'The party on the plaza: say goodbye', why: 'Everyone you helped is on the plaza of {viejo} tonight. Talk to them before you go.', done: s => !!WB(s).party, target: T4('viejo', -4, 10, '{mimo} bounces toward the lights around the bandstand.') },
    { c5: 'w3bclass', text: 'Mom and Dad’s first class with {ivan} ({uni})', why: 'Mom and Dad signed up for {ivan}’s class, at the university café. They want you there for the first one.', done: s => !!WB(s).classes, target: T4('uni', 20.4, 18.4, '{mimo} points at the café tables.') },
    { c5: 'w3btrain', text: 'The train home', why: 'Everyone is coming to the station on {street} to see you off.', done: s => !!WB(s).train, target: T4('centro', 1.2, -22.6, '{mimo} trots to the platform.') },
    { c5: 'more4', text: 'Meridiana listens', why: 'Every day at noon, the city listens for a minute, and a small blue bird talks with {noa} at her window. The train goes back any time: everyone is there.', done: () => false, target: () => null, hint: '{mimo} looks back toward the city.' },
  ];
  const STORY_L = [
    { when: s => !!WB(s).vote, text: 'At the council you rewrote Ollie’s letter, spoke for Mom (and then she said her own first words: «{L:mom.try}»), and answered {arriaga} with {noa}’s own data. {orador} yielded the floor, and the council voted for {minute}: every day at noon.' },
    { when: s => !!WB(s).finale, text: 'At noon, in the dome, {tormenta} came apart: in its middle was the little blue bird, with only the words it had heard. You answered it kindly, the whole city listened, and you named it {bird}. Its first words were its own.' },
    { when: s => !!WB(s).train, text: 'You said goodbye on the plaza, sat in on Mom and Dad’s first class with {ivan}, and took the train home. {bird} flew beside the window for a while, then turned back, toward {noa}’s window.' },
  ];
  const SIDES = [
    { id: 'mer.permit', kind: 'side', title: 'A permit for {oli}’s team', giver: 'Ollie, Meridiana', started: s => !!WB(s).vote,
      steps: [{ text: 'Ask for a permit at the permits window ({salon}), formally', why: 'Ollie: «Our team needs a field for Saturday! The plaza’s perfect. Can you ask city hall?» The window is in the council chamber.', done: s => !!WBS(s).permit, target: T4('salon', -20.8, 12, '{mimo} points at the permits window.') }] },
    { id: 'mer.port', kind: 'side', title: 'Dad’s crane at noon', giver: 'Dad, Meridiana', started: s => !!WB(s).vote,
      steps: [{ text: '{puerto}: interpret for Dad at the port office', why: 'Dad’s crane horn goes off right at noon, in the middle of {minute}. Ask {benavides}, formally, and concede that the cranes need it ({concEx}).', done: s => !!WBS(s).port, target: T4('puerto', 24.4, -17.8, '{mimo} points at the port office.') }] },
    { id: 'mer.hearing', kind: 'side', title: 'A public hearing', giver: '{arriaga}, Meridiana', started: s => !!WB(s).vote,
      steps: [{ text: 'Give your opinion at the public hearing ({salon})', why: '{arriaga} listens to the public now. Today: live music on the plaza on Sundays. Concede the other side’s point ({concEx}), then propose a rule ({purpEx}).', done: s => !!WBS(s).hearing, target: T4('salon', 18.6, 12, '{mimo} points at the public hearings’ table.') }] },
  ];
  // (the slots: MERTXT.q's words, and {bird}, the name you gave it)
  const SLOT = /\{(?!mimo\})[A-Za-z]+(?::[A-Za-z0-9.]+)?\}/;
  const slots = (o, ...fs) => { for (const f of fs) { const raw = o[f]; if (typeof raw === 'string' && SLOT.test(raw)) Object.defineProperty(o, f, { get: () => String(X().q(raw, lang())).replace(/\{bird\}/g, birdName()), enumerable: true, configurable: true }); } return o; };
  STEPS.forEach(s0 => slots(s0, 'text', 'why', 'hint')); STORY_L.forEach(s0 => slots(s0, 'text'));
  SIDES.forEach(sd => { slots(sd, 'title', 'giver'); sd.steps.forEach(s0 => slots(s0, 'text', 'why')); });
  function hookQuests() {
    const more3 = (MERW3B.STEPS || []).find(s0 => s0.c5 === 'more3');
    if (more3 && !more3._w3b) { more3._w3b = true; more3.done = s => !!(s.ch5 && s.ch5.w3b && s.ch5.w3b.msg); more3._fdone = more3.done; }
    STEPS.forEach(s0 => { if (!s0._fdone) s0._fdone = s0.done; });
    const put = list => { if (!list || !more3) return; const i = list.indexOf(more3); if (i < 0 || list.some(s0 => s0.c5 === 'w3bmsg')) return; list.splice(i + 1, 0, ...STEPS); };
    try { if (typeof CH4 !== 'undefined' && CH4.FINALE) put(CH4.FINALE); } catch (e) { /* */ }
    try {
      const main = QUESTS.LIST.find(q => q.id === 'main');
      const addOnce = list => { if (list) for (const x of STORY_L) if (!list.includes(x)) list.push(x); };
      if (typeof CH4 !== 'undefined' && CH4.FINALE_STORY) addOnce(CH4.FINALE_STORY);
      if (main) {
        put(main.steps);
        if (main.story && (main.steps.some(x => x.ch4) || typeof CH4 === 'undefined' || !CH4.FINALE_STORY)) addOnce(main.story);
        if (main.story) for (let i = main.story.length - 1; i >= 0; i--) if (main.story.indexOf(main.story[i]) !== i) main.story.splice(i, 1);
      }
      for (const q of SIDES) if (!QUESTS.LIST.some(x => x.id === q.id)) QUESTS.LIST.push(q);
    } catch (e) { console.error('[mer] w3b quests', e); }
  }
  hookQuests();
  // ------------------------------------------------------------ test seeds (?ch5=letter…done3): wave 3a done, then further on
  const SEEDS = ['letter', 'hall', 'mom3', 'debate', 'orador', 'vote', 'eugenia', 'noon', 'eco', 'bird', 'finale', 'done3'];
  const seed0 = MER.seed;
  MER.seed = which => {
    if (!SEEDS.includes(which)) return seed0(which);
    seed0('done3a');
    const s = S(), i = SEEDS.indexOf(which), w = (s.w3b = {}); s.w3bs = {};
    s.noaWith = false; s.dadWith = false;
    w.msg = true; w.home = true;
    if (i >= 1) { w.letter = 'A'; w.statement = true; }
    if (i >= 2) { w.session = true; w.momUp = true; }
    if (i >= 3) { w.mom = true; w.momUp = false; }
    if (i >= 4) { w.debate = true; w.noaUp = true; }
    if (i >= 5) { w.orador = true; }
    if (i >= 6) { w.vote = true; w.noaUp = false; }
    if (i >= 7) { w.eugenia = true; }
    if (i >= 9) { w.noonCard = true; w.storm = true; }
    if (i >= 10) { w.bird = birdDefault(); w.finale = true; }
    if (i >= 11) { w.window = true; w.partyCard = true; w.bye = { ramon: 1, mari: 1, ibarra: 1, valdes: 1, solis: 1, carmela: 1 }; w.party = true; w.classCard = true; w.classes = true; w.train = true; }
    MER.save();
    const at = { letter: ['casa', 'door'], hall: ['viejo', { x: -4, z: -17.4, yaw: Math.PI }], mom3: ['salon', 'lectern'], debate: ['salon', 'lectern'], orador: ['salon', 'lectern'], vote: ['salon', 'lectern'],
      eugenia: ['viejo', { x: -16.6, z: -6.4, yaw: -Math.PI / 2 - 0.6 }], noon: ['salon', 'stair'], eco: ['cupula', 'arrive'], bird: ['cupula', 'arrive'], finale: ['piso', 'door'], done3: ['centro', 'home'] }[which];
    if (at) MER.go(at[0], at[1]);
    tickQ();
    return which;
  };
  function init(game) {
    G = game; hookQuests();
    try { if (typeof CJK !== 'undefined' && CJK.addNames) CJK.addNames(['ガルサ', 'アリアガ', 'キンタニージャ', 'ベナビデス']); } catch (e) { /* */ }
  }
  MER.INITS.push(init);
  return { STEPS, SIDES, STORY_L, SEEDS, cast6, message4, homeScene4, letterTask, momPart, enterHall, sessionScene, lectern, momStatement, debateScene, oradorFight, voteScene, eugeniaScene,
    upToDome, noonScene, stormFight, finale, windowScene, partyIntro, bye, classScene, trainScene, permitScene, portScene, hearingScene, birdOn, makeBird, BIRDS, PARTY, T4, birdName };
})();
