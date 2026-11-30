'use strict';
// Chapter 5, «Meridiana», wave 2 (CH5-W2): the newsroom («El Mediodía», on the Plaza de la Imprenta). Noa's turn to speak for herself.
//   The next morning (after the hospital: mer_hosp.js) Dad reads the paper: «A doctor says the noise is contagious» → the tram to the
//   newsroom with Noa → its noise (chismes: a story fight) → Aitana, the intern from Noa's lab class, wrote it from something someone heard:
//   tell her what the doctor really said (casual, reported speech with the tenses shifted back) → Lic. Solís won't listen to «una
//   estudiante de primer año»: present Noa's data (formal: two facts in the indicative, then what you don't believe, in the subjunctive)
//   → the presses roll, el Teléfono Descompuesto (mer_boss.js) → write the correction (the reporter job's writing view: what she said, a
//   fact, a rumor that isn't true; kept with your Radio Alba items, so Alba's paper reprints it) → Noa gets a science column → home: the
//   noon edition → «Meridiana is yours (for now)».
//   Side quests: «Corresponsal» (Meridiana's stories for the reporter job's shifts: JOBS._.newsTasks(b, { where: 'mer' })), «Fe de
//   erratas» (don Lisandro was misquoted: reported speech), doña Carmela's kiosk (rumors with the headlines: a fact, then a doubt).
//   This file also splices wave 2's steps after wave 1's last («Meridiana is yours (for now)»), merges the packs' LIFE content (the
//   reception's cases, the stories) and holds wave 2's test seeds (?ch5=call…done2).
// State: G.state.ch5.pr = { paper, arr, sala, aitana, editor, tel, article (its grade), home }, cor, corDay, wil, car.
const MERP = (() => {
  if (typeof MER === 'undefined' || !MER || typeof MERS === 'undefined' || !MERS || typeof MERH === 'undefined' || !MERH || typeof DIN === 'undefined' || !DIN) return null;
  let G = null;
  const X = () => MERTXT, S = () => MER.S(), lang = () => MER.lang(), plainT = s => MER.plainT(s);
  const pr = () => (S().pr = S().pr || {}), hs = () => (S().hs = S().hs || {});
  const st = s => s.ch5 || {}, P2 = s => st(s).pr || {};
  const P = MERS.P, who = (k, pad, at, o) => MERS.who(k, pad, at, o), run = fn => MERS.run(fn), tickQ = () => MERS.tickQ(), coins = n => MERS.coins(n);
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const T = (pad, x, z, hint) => MERS.target(pad, x, z, hint);
  const paperName = () => plainT(X().pick(X().NAMES.paper, lang()));
  // ------------------------------------------------------------ the people on the square
  const anon = p => { Object.defineProperty(p.api, 'name', { get: () => '…', configurable: true }); return p; };
  const LOOKS = [{ skin: '#d9a87e', hair: '#2e2420', hairdo: 'short', dress: '#5a7fb8', vest: '#e8dcc0', h: 1.0, glasses: true }, { skin: '#f0c9a2', hair: '#8a4a2a', hairdo: 'bun', dress: '#c9443a', h: 0.96 }, { skin: '#c98e62', hair: '#1f1a18', hairdo: 'short', dress: '#3f8a6a', vest: '#f2c94c', h: 1.02 }];
  function cast3(pad) {
    const b = MER.built(pad); if (!b) return;
    const sp = b.spots, s = S(), p = pr();
    if (pad === 'prensa') {
      const so = who('solis', 'prensa', sp.solis); so.story = true; MER.show(so, true);
      const ai = who('aitana', 'prensa', sp.aitana); ai.story = true; MER.show(ai, true);
      const ca = who('carmela', 'prensa', sp.carmela); ca.story = true; MER.show(ca, true);
      const li = who('lisandro', 'prensa', sp.lisandro); li.story = !!p.tel; MER.show(li, !!p.tel);
      [[-14, -13.6, Math.PI], [-20, -8.6, Math.PI], [-2, -3.6, Math.PI]].forEach(([x, z, yaw], i) => { const q = anon(who('noa', 'prensa', { x, z, yaw }, { key: 'rep' + i, look: LOOKS[i] })); q.crowd = i; q.still = true; });
    }
  }
  // ------------------------------------------------------------ the steps
  const STEPS = [
    { c5: 'w2paper', text: 'Go to {prensa}: get the truth printed', why: 'The paper says the doctor called the noise contagious. She said the opposite, and {noa} has the data. {paper}’s newsroom is on line 2.', done: s => !!P2(s).arr, target: T('prensa', 28, 8, '{mimo} hops toward the newspaper.') },
    { c5: 'w2redac', text: 'The newsroom’s noise: say it another way', why: 'Phones, shouting, gossip folded into paper… quiet the newsroom first.', done: s => !!P2(s).sala, target: T('prensa', -10, -11, '{mimo} growls at the desks.') },
    { c5: 'w2aitana', text: 'Tell {aitana} what the doctor really said', why: 'She wrote the article from something someone heard. Report the doctor’s words{saidHow}: {saidEx}.', done: s => !!P2(s).aitana, target: T('prensa', -8, -7.2, '{mimo} points at the intern at the middle desk.') },
    { c5: 'w2solis', text: '{solis}: facts, not opinions', why: 'Nobody here listens to a first-year student yet. Present {noa}’s data: what’s certain ({factEx}) and what you don’t believe ({doubtEx}).', done: s => !!P2(s).editor, target: T('prensa', 10.6, -8.6, '{mimo} points at the glass office.') },
    { c5: 'w2tel', text: 'The presses roll: {tel}', why: 'Every rumor in the newsroom, passed from mouth to mouth. Pass your orders on through {noa}: {msgEx}.', done: s => !!P2(s).tel, target: T('prensa', -4, -9, '{mimo} growls at the middle of the newsroom.') },
    { c5: 'w2fix', text: 'Write the correction for the noon edition', why: 'Three things: what the doctor said, one fact, one rumor that isn’t true.', done: s => !!P2(s).article, target: T('prensa', 10.6, -8.6, '{mimo} points at the glass office.') },
    { c5: 'w2read', text: 'Home: the noon edition is out', why: 'The correction is in the paper, and so is someone else’s name.', done: s => !!P2(s).home, target: T('casa', 0, 0, '{mimo} heads for home.') },
    { c5: 'more2', text: 'Meridiana is yours (for now)', why: 'Ollie is coaching from the bench, Mom understood a doctor for the first time, and the paper printed the truth with {noa}’s name on it. Her map points at the old rooftops, where the noise is loudest… More of the city opens soon: the rooftop gardens and city hall. Until then: ride the tram, help at the hospital’s reception, write for {paper}, and listen.', done: () => false, target: () => null, hint: '{mimo} looks out over the rooftops.' },
  ];
  const STORY_L = [{ when: s => !!P2(s).home, text: 'The city’s paper twisted the doctor’s words. With {noa}’s data you sorted fact from rumor, quieted {tel}, and wrote the correction. {noa} got a science column of her own, and her map points at the old rooftops.' }];
  const SIDES = [
    { id: 'mer.cor', kind: 'side', title: 'Correspondent for {paper}', giver: '{solis}, Meridiana', started: s => !!P2(s).tel,
      steps: [{ text: 'Write a story for {paper} (a shift)', why: '{solis} has a story for you: interview two people, then write it up.', done: s => (st(s).cor || 0) >= 1, target: T('prensa', 10.6, -8.6, '{mimo} points at the glass office.') }] },
    { id: 'mer.wil', kind: 'side', title: 'The correction for {lisandro}', giver: '{lisandro}, Meridiana', started: s => !!P2(s).tel,
      steps: [{ text: 'Read {lisandro} his correction (reported speech)', why: 'The paper says he hates dogs. He said he’s afraid of big ones: {saidEx}.', done: s => !!st(s).wil, target: T('prensa', 23.8, -0.8, '{mimo} looks at the man by the corrections board.') }] },
    { id: 'mer.car', kind: 'side', title: '{carmela}’s headlines', giver: '{carmela}, Meridiana', started: s => !!P2(s).arr,
      steps: [{ text: 'Tell {carmela} what’s true and what isn’t', why: 'She shouts rumors along with the headlines. Today’s paper says otherwise: {factEx}, {doubtEx}.', done: s => !!st(s).car, target: T('prensa', -16, 13.4, '{mimo} trots to the green kiosk.') }] },
  ];
  const SLOT = /\{(?!mimo\})[A-Za-z]+(?::[A-Za-z0-9.]+)?\}/;
  const slots = (o, ...fs) => { for (const f of fs) { const raw = o[f]; if (typeof raw === 'string' && SLOT.test(raw)) Object.defineProperty(o, f, { get: () => X().q(raw, lang()), enumerable: true, configurable: true }); } return o; };
  STEPS.forEach(s0 => slots(s0, 'text', 'why', 'hint')); STORY_L.forEach(s0 => slots(s0, 'text'));
  SIDES.forEach(sd => { slots(sd, 'title', 'giver'); sd.steps.forEach(s0 => slots(s0, 'text', 'why')); });
  // wave 2's steps go right after wave 1's last («Meridiana is yours (for now)», which is done once Mom's message has come)
  function hookQuests() {
    const more = MERS.STEPS.find(s0 => s0.c5 === 'more');
    if (more && !more._w2) { more._w2 = true; more.done = s => !!(s.ch5 && s.ch5.w2); more._fdone = more.done; }
    const all = MERH.STEPS.concat(STEPS); all.forEach(s0 => { if (!s0._fdone) s0._fdone = s0.done; });
    const put = list => { if (!list || !more) return; const i = list.indexOf(more); if (i < 0 || list.some(s0 => s0.c5 === 'w2home')) return; list.splice(i + 1, 0, ...all); };
    try { if (typeof CH4 !== 'undefined' && CH4.FINALE) put(CH4.FINALE); } catch (e) { /* */ }
    try {
      const main = QUESTS.LIST.find(q => q.id === 'main');
      if (main) { put(main.steps); if (main.story && !main.story.some(x => x._w2)) { const ls = MERH.STORY_L.concat(STORY_L).map(x => Object.assign(x, { _w2: true })); main.story.push(...ls); } }
      if (typeof CH4 !== 'undefined' && CH4.FINALE_STORY && !CH4.FINALE_STORY.some(x => x._w2)) CH4.FINALE_STORY.push(...MERH.STORY_L, ...STORY_L);
      for (const q of MERH.SIDES.concat(SIDES)) if (!QUESTS.LIST.some(x => x.id === q.id)) QUESTS.LIST.push(q);
    } catch (e) { console.error('[mer] w2 quests', e); }
  }
  hookQuests();
  // ------------------------------------------------------------ the noise on the square
  DIN.group('redac', { pad: 'prensa', x: -10, z: -11, story: true, hp: 6, foes: [{ kind: 'din_chis', color: 'red' }, { kind: 'din_chis', color: 'blue' }, { color: 'yellow' }], show: s => !!(s.pr && s.pr.arr && !s.pr.sala) });
  DIN.group('kiosko', { pad: 'prensa', x: -6, z: 20, foes: [{ kind: 'din_chis', color: 'green' }, { kind: 'din_chis', color: 'yellow' }], show: s => !!(s.pr && s.pr.tel) });
  DIN.group('imprenta', { pad: 'prensa', x: -24, z: -14, foes: [{ kind: 'din_chis', color: 'white' }, { color: 'blue' }, { kind: 'din_est', color: 'red' }], show: s => !!(s.pr && s.pr.tel) });
  // ------------------------------------------------------------ the next morning: the paper (whole English at home)
  async function paperScene() {
    const p = pr(); if (p.paper) return;
    if (MER.cur !== 'casa') return;
    MERS.cast('casa'); MERH.cast2('casa');      // (wave 1's cast first: it shows the standing Ollie, wave 2's hides him)
    const m = P['casa:mom'], d = P['casa:dad'], o = P['casa:ollieSofa'], b = MER.BUILT.casa;
    const n = who('noa', 'casa', b.spots.noa); n.story = true; MER.show(n, true); if (d) MER.show(d, true);
    MER.lock(true); MER.shot([0.5, 3.2, 6.2], [0, 1.0, -0.4], 0.9);
    if (d) await MER.fam(d, 'p.dad1');
    await MER.card(X().CARDS.paperBad);
    if (m) await MER.fam(m, 'p.mom1');
    await MER.fam(n, 'p.noa1');
    if (o) await MER.fam(o, 'p.ollie1');
    await MER.you('p.you');
    p.paper = true; S().noaWith = true; (S().stopsOpen = S().stopsOpen || {}).prensa = true; MER.show(n, false); MER.save(); tickQ();
    MER.lock(false);
  }
  // ------------------------------------------------------------ the newsroom: arriving, its noise, Aitana
  const reporter = i => P['prensa:rep' + i];
  async function arrive() {
    const p = pr(); p.arr = true; MER.save(); tickQ();
    cast3('prensa');
    MER.lock(true); MER.shot([4, 4.4, 6], [-8, 1.2, -10], 1.0);
    for (let i = 0; i < 3; i++) { const q = reporter(i); if (q) await MER.say(q, 'nc.' + (i + 1)); }
    const N = MERS.noa(); if (N) await MER.say(N, 'noa.p1');
    MER.lock(false); MER.think('think.redac', 5);
  }
  async function redacFight() {
    const p = pr(); if (p.sala) return;
    const r = await DIN.battle('redac');
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    p.sala = true; MER.BUILT.prensa.crowd[0].on = 0.3; MER.save(); tickQ();
  }
  async function aitana() {
    const p = pr(), ai = P['prensa:aitana']; if (!ai) return;
    MER.lock(true); MER.shot([-4.5, 2.6, -5], [-8, 1.3, -8.7], 0.8);
    if (!p.sala) { await MER.say(ai, 'nc.3'); MER.lock(false); return; }
    if (!p.aitana) {
      await MER.say(ai, 'ait.hi'); const N = MERS.noa(); if (N) await MER.say(N, 'noa.p2'); await MER.say(ai, 'ait.2');
      const r = await MER.talk('aitana', ai); if (!r || r.quit) { MER.lock(false); return; }
      p.aitana = true; MER.save(); tickQ();
    } else await MER.say(ai, p.article ? 'noa.p4' : 'aitana.said.r');
    MER.lock(false);
  }
  // ------------------------------------------------------------ Lic. Solís: facts, not opinions; the presses; el Teléfono Descompuesto; the correction
  async function solis() {
    const p = pr(), so = P['prensa:solis']; if (!so) return;
    MER.lock(true); MER.shot([10.6, 2.8, -5.4], [13, 1.3, -13.4], 0.8);
    if (!p.aitana) { await MER.say(so, 'sol.2'); MER.lock(false); return; }
    if (!p.editor) {
      await MER.say(so, 'sol.1'); const N = MERS.noa(); if (N) await MER.say(N, 'noa.p3'); await MER.say(so, 'sol.2');
      MER.think('think.solis', 5); await MER.wait(0.8);
      await MER.card(X().CARDS.noaData);
      const r = await MER.talk('solis', so); if (!r || r.quit) { MER.lock(false); return; }
      p.editor = true; MER.save(); tickQ();
      MER.lock(false);
      await telScene();
      return;
    }
    if (!p.tel) { MER.lock(false); await telScene(); return; }
    if (!p.article) { MER.lock(false); await article(); return; }
    MER.lock(false); await corresponsal();
  }
  async function telScene() {
    const p = pr(), b = MER.BUILT.prensa; if (p.tel) return;
    MER.lock(true);
    b.crowd[2].on = 1; b.crowd[0].on = 1; snd('wrong');
    const p0 = MER.PADS.prensa, tl = { api: { x: p0.x - 4, y: p0.y + 3.6, z: p0.z - 9, top: 0.4, name: plainT(X().pick(X().NAMES.tel, lang())) } };
    MER.shot([2, 4.2, 2], [-4, 2, -9], 0.9);
    for (let i = 3; i < 6; i++) { const q = reporter(i - 3); if (q) await MER.say(q, 'nc.' + (i + 1)); }
    await MER.say(tl, 'tel.1', { whole: true });
    MER.think('think.tel', 6); await MER.wait(1.0);
    MER.lock(false);
    const r = await DIN.fight([{ kind: 'din_tel', color: 'white', size: 'big', hp: 24 }, { kind: 'din_chis', color: 'red', hp: 5 }, { kind: 'din_chis', color: 'blue', hp: 5 }], { boss: 'din_tel' });
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    p.tel = true; b.crowd[2].on = 0; b.crowd[0].on = 0.15; MER.save(); tickQ();
    cast3('prensa');
    await article();
  }
  // the correction: the reporter job's writing view (LIFEUI 'write', graded like an item for Radio Alba: MAIL.grade), with the three
  // structures read on top (a missing one is a B at best, a wrong mood too: the tips say which); kept with your Radio Alba items
  async function article() {
    const p = pr(), so = P['prensa:solis']; if (p.article) return;
    const l = lang(), b = 4, L2 = k => { const x = X().line(k, l); return [x.t, x.en]; };
    MER.lock(true);
    if (so) { MER.shot([10.6, 2.8, -5.4], [13, 1.3, -13.4], 0.8); await MER.say(so, 'sol.3'); }
    MER.lock(false);
    const pts = [['art.said', 'art.s1'], ['art.fact', 'art.s2'], ['art.rumor', 'art.s3']].map(([k, s0]) => ({ k, t: L2(k + '.t'), starter: L2(s0), want: (X().W[k] || {})[l] || { any: true } }));
    const lt = { band: b, min: 30, max: 130, points: pts.map(x => ({ want: x.want })) };
    const look = (X().CAST.solis || {}).look, boss = { name: plainT(X().name('solis', l)), look, role: paperName() };
    const card = `<h4>📰 ${LIFEUI.tl(X().line('w.write.head', l).t)}</h4><p class="lf-note">${X().en('w.write.title', l)}</p>`;
    const task = { kind: 'write', who: boss, lines: [LIFE.line(L2('sol.3'))].filter(Boolean), board: card + `<p>${LIFEUI.tl(X().line('art.board', l).t)}</p>`, min: lt.min, max: lt.max,
      goal: X().en('art.goal', l), points: pts.map(x => ({ t: LIFE.line(x.t), starter: LIFE.line(x.starter) })), model: LIFE.line(L2('art.model')),
      check: text => MAIL.checkPoints(text, lt), count: MAIL.countWords,
      grade(text, go = {}) {
        const g = MAIL.grade(lt, text, { model: !!go.model });
        // the three structures, on top of the writing grade
        const issues = [], tips = [];
        for (const [k, n] of [['said', 'said'], ['fact', 'fact'], ['doubt', 'doubt']]) {
          let v = null; try { v = X().structCheck(k, text, l); } catch (e) { v = null; }
          if (v && (v.sev === 'miss' || v.sev === 'err')) { issues.push(k); tips.push((v.sev === 'err' && v.tip) || (X().NEED_TIP[n === 'doubt' ? 'doubt' : n] || {})[l] || ''); }
          else if (v && v.sev === 'note') tips.push(v.tip || '');
        }
        const cap = issues.length >= 2 ? 'C' : issues.length === 1 ? 'B' : null;
        const ORD = 'SABCD', worse = (a, c) => (c && ORD.indexOf(c) > ORD.indexOf(a) ? c : a);
        const grade = g.zero ? g.grade : worse(g.grade, cap);
        const out = { grade, score: (g.score || 0) / 12.5, points: g.points, fixed: g.fixed, tips: tips.concat(g.tips || []).filter(Boolean).slice(0, 4), zero: g.zero || '', words: g.words };
        if (!go.test && !g.zero) {
          try { DICT.log('write', b, out.score, 3); } catch (e) { /* */ }
          try { JOBS._.saveNews({ id: 'mer.fix', outlet: 'mer', outletName: paperName }, { title: L2('art.title') }, b, text, { grade, score: out.score }); } catch (e) { console.error('[mer] saveNews', e); }
          p.article = grade; MER.save();
        }
        return out;
      } };
    const res = await LIFEUI.shift({ title: `📰 ${paperName()}`, sub: X().en('w.write.title', l), band: b, tasks: [task] });
    if (!p.article) { MER.think('think.fix', 5); return; }
    tickQ(); coins(15);
    MER.lock(true);
    const N = MERS.noa();
    if (so) { MER.shot([10.6, 2.8, -5.4], [13, 1.3, -13.4], 0.8); await MER.say(so, 'sol.4'); }
    if (N) { await MER.say(N, 'noa.p4'); await MER.say(N, 'noa.p5'); }
    S().noaWith = false; MER.save(); tickQ();
    MER.lock(false);
    return res;
  }
  // ------------------------------------------------------------ home: the noon edition (whole English); then «Meridiana is yours (for now)»
  async function readScene() {
    const p = pr(); if (p.home || !p.article) return;
    MERS.cast('casa'); MERH.cast2('casa');      // (wave 1's cast first: it shows the standing Ollie, wave 2's hides him)
    const m = P['casa:mom'], d = P['casa:dad'], o = P['casa:ollieSofa'], b = MER.BUILT.casa;
    const n = who('noa', 'casa', b.spots.noa); n.story = true; MER.show(n, true); if (d) MER.show(d, true);
    MER.lock(true); MER.shot([0.5, 3.2, 6.2], [0, 1.0, -0.4], 0.9);
    await MER.card(X().CARDS.paperGood);
    if (d) await MER.fam(d, 'r.dad');
    if (o) await MER.fam(o, 'r.ollie');
    if (m) await MER.fam(m, 'r.mom');
    await MER.fam(n, 'r.noa');
    p.home = true; MER.show(n, false); MER.save(); tickQ();
    snd('chest');
    MER.lock(false); MER.think('think.more2', 6);
  }
  // ------------------------------------------------------------ the side quests
  // a story for «El Mediodía»: the reporter job's shift (jobs.js newsTasks) with Meridiana's stories; one a day
  async function corresponsal() {
    const s = S(), so = P['prensa:solis']; if (!so) return;
    const day = (() => { try { return LIFE.day(); } catch (e) { return 0; } })();
    MER.lock(true);
    if (s.corDay === day && (s.cor || 0) >= 1) { await MER.say(so, 'sol.corNo'); MER.lock(false); return; }
    await MER.say(so, 'sol.cor');
    const band = (() => { try { const j = JOBS.state.news; return Math.max(3, Math.min(4, (j && j.rank) || LIFE.band())); } catch (e) { return 3; } })();
    const pool = (JOBS._.STORIES || []).filter(x => x.where === 'mer'), story = pool[(s.cor || 0) % Math.max(1, pool.length)];
    let tasks = [];
    try { tasks = JOBS._.newsTasks(band, { where: 'mer', story: story && story.id, boss: { name: plainT(X().name('solis', lang())), look: (X().CAST.solis || {}).look, role: paperName() }, goal: X().en('cor.goal', lang()), write: (() => { const x = X().line('sol.cor', lang()); return [x.t, x.en]; })(), starters: { what: (() => { const x = X().line('cor.what', lang()); return [x.t, x.en]; })() } }); } catch (e) { console.error('[mer] corresponsal', e); tasks = []; }
    MER.lock(false);
    if (!tasks.length) return;
    const res = await LIFEUI.shift({ title: `📰 ${paperName()}`, sub: `${['A0', 'A1', 'A2', 'B1', 'B2'][band]} · a story`, band, tasks });
    if (!res || res.quit) return;
    const sc = res.results.map(x => x.score || 0), avg = sc.reduce((a, x) => a + x, 0) / Math.max(1, sc.length), tips = res.grades.filter(g => g === 'S' || g === 'A').length;
    coins(Math.round([0, 8, 12, 16, 20][band] * (0.4 + 0.6 * avg)) + Math.min(6, tips));
    s.cor = (s.cor || 0) + 1; s.corDay = day; MER.save(); tickQ();
    MER.lock(true); await MER.say(so, 'sol.corDone'); MER.lock(false);
  }
  async function lisandro() {
    const s = S(), li = P['prensa:lisandro']; if (!li) return;
    MER.lock(true); MER.shot([19.6, 2.4, 2.6], [23.8, 1.2, -0.8], 0.8);
    if (!s.wil) {
      await MER.say(li, 'lis.hi');
      const r = await MER.talk('lisandro', li); if (r && !r.quit) { s.wil = true; coins(10); MER.save(); tickQ(); }
    } else await MER.say(li, 'lis.chat');
    MER.lock(false);
  }
  async function carmela() {
    const s = S(), ca = P['prensa:carmela']; if (!ca) return;
    MER.lock(true); MER.shot([-12.6, 2.4, 10.6], [-16, 1.2, 15.6], 0.8);
    if (!s.car) {
      await MER.say(ca, 'car.hi');
      await MER.card(X().CARDS.kiosk);
      const r = await MER.talk('carmela', ca); if (r && !r.quit) { s.car = true; coins(8); MER.save(); tickQ(); }
    } else await MER.say(ca, 'car.chat');
    MER.lock(false);
  }
  // ------------------------------------------------------------ what you can press E on
  MER.items('prensa', () => {
    const p = pr(), b = MER.BUILT.prensa, sp = b.spots, out = [], p0 = MER.PADS.prensa, at = q => ({ x: q.api.x - p0.x, z: q.api.z - p0.z });
    out.push({ x: sp.stop.x, z: sp.stop.z, r: 2.4, label: 'Take the tram (line 2)', run: () => run(MERS.takeTram) });
    if (p.arr && !p.sala) out.push({ x: -10, z: -11, r: 3.2, label: 'Face the noise', run: () => run(redacFight) });
    const ai = P['prensa:aitana']; if (ai && ai.g.visible) out.push(Object.assign(at(ai), { r: 2.0, label: 'Talk', run: () => run(aitana) }));
    // (after a lost fight the Teléfono waits in the middle of the newsroom, where the step's target points)
    if (p.editor && !p.tel) out.push({ x: -4, z: -9, r: 3.2, label: 'Face ' + plainT(X().pick(X().NAMES.tel, lang())), run: () => run(telScene) });
    else out.push({ x: sp.office.x, z: sp.office.z, r: 2.2, label: !p.editor ? 'Talk (the editor)' : !p.article ? 'Write the correction' : 'Write a story for the paper (a shift)', run: () => run(solis) });
    const ca = P['prensa:carmela']; if (ca && ca.g.visible) out.push(Object.assign(at(ca), { r: 2.0, label: 'Talk', run: () => run(carmela) }));
    const li = P['prensa:lisandro']; if (li && li.g.visible) out.push(Object.assign(at(li), { r: 1.8, label: 'Talk', run: () => run(lisandro) }));
    for (let i = 0; i < 3; i++) { const q = reporter(i); if (q && q.g.visible) out.push(Object.assign(at(q), { r: 1.3, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(q, 'nc.' + (1 + ((i + (p.sala ? 3 : 0)) % 6))); MER.lock(false); }) })); }
    return out;
  });
  // ------------------------------------------------------------ every frame: the scenes on arrival
  let wasPad = null, waitT = 0;
  MER.tick((dt, t, pad) => {
    const p = pr(), h = hs();
    if (pad !== wasPad) { wasPad = pad; cast3(pad); waitT = 0; }
    if (STORY.busy || MER.busy || G.state.teaching) return;
    waitT += dt;
    if (pad === 'casa' && waitT > 0.6) {
      if (h.ollie && !p.paper) { run(paperScene); return; }
      if (p.article && !p.home) { run(readScene); return; }
    }
    if (pad === 'prensa' && p.paper && !p.arr && waitT > 0.4) run(arrive);
  });
  // ------------------------------------------------------------ the packs' LIFE content (MERTXT.add(lang, { LIFE: { to, cases, stories } })) and the
  // shared English side (jobs.js: the visitors, their cases, the stories' notes), merged once LIFE's own content is in
  const VIS = {
    kit: { name: 'Kit', role: 'an exchange student', look: { skin: '#f0c7a0', hair: '#c98a4a', hairdo: 'short', dress: '#5b8fd6' } },
    haldane: { name: 'Mr Haldane', role: 'a tourist', look: { skin: '#e6b48c', hair: '#8a5a2c', hairdo: 'short', dress: '#e6a92e', beard: true } },
    okonjo: { name: 'Mrs Okonjo', role: 'a mom from the international school', look: { skin: '#6b4a32', hair: '#1f1a1a', hairdo: 'bun', dress: '#7a2f45' } },
    wren: { name: 'Grandma Wren', role: 'a worried grandmother', look: { skin: '#f0c7a0', hair: '#e0ddd6', hairdo: 'bun', dress: '#3f6fb5', glasses: true, old: true } },
  };
  const CASES = [
    { id: 'mer.fever', where: 'mer', band: 3, to: 'nurse', vis: 'kit', en: 'I’ve got a fever and my throat really hurts. It started last night. Can I see a doctor today?', need: ['the fever', 'the sore throat', 'seeing a doctor today'],
      opts: ['Yes: take a number, and a doctor will see you in about half an hour. Drink some water while you wait.', 'No: the doctors only see patients with an appointment.', 'Go to the pharmacy across the plaza instead.'] },
    { id: 'mer.sting', where: 'mer', band: 3, to: 'nurse', vis: 'haldane', en: 'A bee stung me in the garden. It’s a bit swollen. Should I worry?', need: ['the bee sting', 'the swelling'],
      opts: ['It’s normal: put ice on it for ten minutes. If it gets much bigger, come back right away.', 'You’ll have to stay in the hospital tonight.', 'It’s nothing: don’t do anything at all.'] },
    { id: 'mer.form', where: 'mer', band: 3, to: 'nurse', vis: 'okonjo', en: 'My daughter needs a check-up form signed for summer camp. Where do I go?', need: ['the form', 'the check-up', 'summer camp'],
      opts: ['Window 2, on Tuesday or Thursday morning, with her vaccination card.', 'Any doctor can sign it right now, here at the counter.', 'Summer camps don’t need any forms.'] },
    { id: 'mer.cough', where: 'mer', band: 4, to: 'nurse', vis: 'wren', en: 'I’m so sorry to bother you… my grandson has been coughing every night for a week, and I’m worried. Would it be possible to see a doctor today?', need: ['the cough at night', 'for a week', 'a doctor today'],
      opts: ['Of course: the children’s doctor can see him at five. Don’t worry, it’s very common.', 'Come back next week.', 'Coughs are only treated at the pharmacy.'] },
  ];
  const STORIES = [
    { id: 'mer.tram100', where: 'mer', outlet: 'mer', outletName: paperName, picks: [['She has ridden line 2 since she was a girl, and the new cars will have bigger windows.', 'She thinks the tram is too slow.', 'She never takes the tram.'],
      ['He rides it to school, even on crutches, and the drivers wave at him.', 'He prefers the bus.', 'He has never been on the tram.']] },
    { id: 'mer.choir', where: 'mer', outlet: 'mer', outletName: paperName, picks: [['The new university choir sings on Friday, in the open-air theater, and anyone can come.', 'The concert is cancelled.', 'Only teachers may sing.'],
      ['He passed the audition on Thursday: he’s nervous, but happy.', 'He failed the audition.', 'He plays the drums in the choir.']] },
    { id: 'mer.mango', where: 'mer', outlet: 'mer', outletName: paperName, picks: [['On Sunday there’s a mango festival at the market, with free tastings and a contest for the best mango juice.', 'The mangoes didn’t arrive this year.', 'The festival is only for vendors.'],
      ['He’ll lend blenders for the juice contest, and he’s one of the judges.', 'He doesn’t like mangoes.', 'He’s selling his stall.']] },
  ];
  function lifeMerge() {
    if (typeof JOBS === 'undefined' || !JOBS._ || typeof LIFE === 'undefined') return;
    Object.assign(JOBS._.VIS, VIS);
    for (const c of CASES) if (!JOBS._.CASES.some(x => x.id === c.id)) JOBS._.CASES.push(c);
    for (const s0 of STORIES) if (!JOBS._.STORIES.some(x => x.id === s0.id)) JOBS._.STORIES.push(s0);
    for (const [l, X0] of Object.entries(X().LIFEX || {})) {
      const c = LIFE.content(l); if (!c || !c.shifts) continue;
      const I = c.shifts.interp || (c.shifts.interp = {}); I.cases = Object.assign(I.cases || {}, X0.cases || {}); I.to = Object.assign(I.to || {}, X0.to || {});
      const N = c.shifts.news || (c.shifts.news = {}); N.stories = Object.assign(N.stories || {}, X0.stories || {});
    }
  }
  lifeMerge();
  // ------------------------------------------------------------ test seeds (?ch5=call…done2): wave 1 done, then further on
  const W2 = ['call', 'hosp', 'sala', 'doctor', 'cura', 'pharm', 'ollie2', 'paper', 'press', 'aitana', 'editor', 'tel', 'article', 'done2'];
  const seed0 = MER.seed;
  MER.seed = which => {
    if (!W2.includes(which)) return seed0(which);
    seed0('done');
    const s = S(), i = W2.indexOf(which), h = (s.hs = {}), p = (s.pr = {});
    if (i >= 1) { s.w2 = 'msg'; h.home = true; s.momWith = true; s.stopsOpen.hosp = true; }
    if (i >= 2) { h.arr = true; h.triage = true; }
    if (i >= 3) { h.sala = true; }
    if (i >= 4) { h.doctor = true; }
    if (i >= 5) { h.cura = true; s.noaWith = true; }
    if (i >= 6) { h.pharm = true; h.noa = true; s.noaWith = false; s.momWith = false; }
    if (i >= 7) { h.ollie = true; }
    if (i >= 8) { p.paper = true; s.noaWith = true; s.stopsOpen.prensa = true; }
    if (i >= 9) { p.arr = true; p.sala = true; }
    if (i >= 10) { p.aitana = true; }
    if (i >= 11) { p.editor = true; }
    if (i >= 12) { p.tel = true; }
    if (i >= 13) { p.article = 'A'; p.home = true; s.noaWith = false; }
    MER.save();
    const at = { call: ['centro', { x: 0, z: -2, yaw: Math.PI }], hosp: ['hosp', 'stop'], sala: ['hosp', { x: -8, z: -1, yaw: Math.PI }], doctor: ['hosp', { x: -18.8, z: 1.4, yaw: -Math.PI / 2 }], cura: ['hosp', { x: -6, z: -1, yaw: Math.PI }],
      pharm: ['hosp', { x: -22.6, z: 14.6, yaw: Math.PI }], ollie2: ['centro', 'home'], paper: ['centro', 'home'], press: ['prensa', 'stop'], aitana: ['prensa', { x: -6, z: -6.2, yaw: Math.PI }], editor: ['prensa', { x: 10.6, z: -6.6, yaw: Math.PI }],
      tel: ['prensa', { x: -4, z: -4, yaw: Math.PI }], article: ['prensa', { x: 10.6, z: -6.6, yaw: Math.PI }], done2: ['centro', 'home'] }[which];
    if (which === 'paper') { pr().paper = false; s.noaWith = false; s.stopsOpen.prensa = false; MER.save(); }
    if (at) MER.go(at[0], at[1]);
    tickQ();
    return which;
  };
  function init(game) { G = game; hookQuests(); lifeMerge(); }
  MER.INITS.push(init);
  return { STEPS, SIDES, STORY_L, cast3, paperScene, arrive, redacFight, aitana, solis, telScene, article, readScene, corresponsal, lisandro, carmela, hookQuests, lifeMerge, CASES, STORIES, VIS, W2 };
})();
