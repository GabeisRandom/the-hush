'use strict';
// Chapter 5, «Meridiana», wave 2 (CH5-W2): the hospital (Hospital del Mirador). Mom's turn, as the market was Dad's: you speak for her.
//   Mom's message (Ollie twisted his ankle playing football) → home (whole English) → the tram to the hospital with Mom (she follows you)
//   → triage with Horacio (formal: what happened, the symptoms, then Ollie's slang said formally) → the waiting room's noise (estornudos:
//   a story fight) → room 4: Dra. Valdés (you ask Mom's questions formally; she answers with advice in the subjunctive; Mom asks what she
//   said: pick it in English) → Noa arrives sneezing, the waiting room shouts remedies at her, el Curalotodo (mer_boss.js) → the pharmacy
//   (don Cirilo: Noa's symptoms, formally) → Noa asks your advice (casual, the subjunctive) → home: Ollie wants to play Saturday's match
//   (casual advice, two turns) → the next morning, the paper (mer_prensa.js).
//   Side quests: the reception (the visitors' desk's shifts with hospital cases: JOBS._.interpTasks(b, { where: 'mer' })), don Faustino's
//   cold (formal advice), Santi's drawing («la voz que repite»: an opinion, a doubt + the subjunctive; wave 3's first breadcrumb).
// State: G.state.ch5.hs = { home, arr, triage, sala, doctor, cura, pharm, noa, ollie }, ch5.w2 ('msg'), momWith, fau, santi, rec, recDay.
const MERH = (() => {
  if (typeof MER === 'undefined' || !MER || typeof MERS === 'undefined' || !MERS || typeof DIN === 'undefined' || !DIN) return null;
  let G = null;
  const X = () => MERTXT, S = () => MER.S(), lang = () => MER.lang(), plainT = s => MER.plainT(s);
  const hs = () => (S().hs = S().hs || {});
  const st = s => s.ch5 || {}, H2 = s => st(s).hs || {};
  const P = MERS.P, who = (k, pad, at, o) => MERS.who(k, pad, at, o), run = fn => MERS.run(fn), tickQ = () => MERS.tickQ(), coins = n => MERS.coins(n);
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  // an English-only card (a message, a time skip): the English for every language
  const enCard = (tag, k) => { const t = X().en(k, lang()); return { tag: { en: tag }, en: t, es: t, pt: t, de: t, zh: t, ja: t }; };
  // someone walks from where they stand to a spot (pad coordinates)
  async function walk(Pp, to, dur = 1.2) {
    if (!Pp) return; const a = Pp.api, p0 = MER.PADS[Pp.pad], x0 = a.x - p0.x, z0 = a.z - p0.z;
    MER.faceTo(Pp, p0.x + to.x, p0.z + to.z);
    await STORY.tween(dur, k => { const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; MER.place(Pp, { x: x0 + (to.x - x0) * e, z: z0 + (to.z - z0) * e }); Pp.body.position.y = Math.abs(Math.sin(k * 18)) * 0.05; });
    Pp.body.position.y = 0; if (to.yaw !== undefined) { Pp.api.yaw = to.yaw; Pp.g.rotation.y = to.yaw; }
  }
  const mom = () => { const p = P[(MER.cur || '') + ':with-mom']; return p && p.g.visible ? p : P['casa:mom']; };
  // ------------------------------------------------------------ the people on the pads
  const anon = p => { Object.defineProperty(p.api, 'name', { get: () => '…', configurable: true }); return p; };
  function cast2(pad) {
    const b = MER.built(pad); if (!b) return;
    const sp = b.spots, s = S(), h = hs();
    if (pad === 'hosp') {
      const ho = who('horacio', 'hosp', sp.horacio); ho.story = true; MER.show(ho, true);
      const va = who('valdes', 'hosp', sp.valdes); va.story = true; MER.show(va, true);
      const ci = who('cirilo', 'hosp', sp.cirilo); ci.story = true; MER.show(ci, true);
      // (the seated don't swivel on their chairs: the shots of them come from the side they face, the TV's)
      const fa = who('faustino', 'hosp', sp.faustino); fa.story = !!h.cura; fa.still = true; MER.show(fa, true);
      const sa = who('santi', 'hosp', sp.santi); sa.story = !!h.cura; MER.show(sa, !!h.cura);
      const ol = who('ollie', 'hosp', sp.ollie, { key: 'ollieSeat', look: { seat: true, prop: 'cane' } }); ol.story = true; ol.still = true; MER.show(ol, !!h.arr && !h.noa);
      sp.seats.forEach((at, i) => { if (i === 3 || i === 5) return; const p = anon(who('noa', 'hosp', at, { key: 'pat' + i, look: Object.assign({}, MERS.CROWD[i % 4], { seat: true }) })); p.crowd = i; p.still = true; });
    }
    if (pad === 'casa') {
      // (from the ankle on, Ollie rests on the sofa with his crutches; Dad is at work until the evening Ollie gives in)
      // (the sofa's seat is higher than a chair's: he sits on it, facing the room, and doesn't swivel)
      const so = who('ollie', 'casa', { x: -6.6, z: 3.45, y: 0.62, yaw: Math.PI * 0.9 }, { key: 'ollieSofa', look: { seat: true, prop: 'cane' } }); so.story = true; so.still = true;
      const sofa = !!s.w2 && !(h.arr && !h.noa);          // (from Mom's message on; at the hospital, from your arrival until the pharmacy)
      MER.show(so, sofa); if (P['casa:ollie']) MER.show(P['casa:ollie'], !s.w2);
      if (P['casa:dad'] && s.w2 && !h.ollie) MER.show(P['casa:dad'], false);
    }
  }
  // ------------------------------------------------------------ the steps (after wave 1's «Meridiana is yours (for now)»: mer_prensa.js splices)
  const T = (pad, x, z, hint) => MERS.target(pad, x, z, hint);
  const STEPS = [
    { c5: 'w2home', text: 'Go home: Ollie hurt his ankle', why: 'Mom’s message: Ollie twisted his ankle playing football, and he keeps saying he’s fine.', done: s => !!H2(s).home, target: T('casa', 0, 0, '{mimo} heads for home.') },
    { c5: 'w2hosp', text: 'Take Mom and Ollie to {hosp} (tram line 2)', why: 'Mom needs you to do the talking: every time she sees a doctor here, she nods and hopes.', done: s => !!H2(s).arr, target: T('hosp', 28, 2, '{mimo} hops toward the hospital.') },
    { c5: 'w2triage', text: 'Reception: tell the nurse what happened (formally)', why: 'The triage nurse needs to know what happened, where it hurts and since when. Speak formally: «{usted}».', done: s => !!H2(s).triage, target: T('hosp', -14, -14.6, '{mimo} points at the reception counter.') },
    { c5: 'w2sala', text: 'The waiting room’s noise: nobody hears the names', why: 'The {dins} are here too, and new ones that sneeze. Say it another way, so the names can be heard again.', done: s => !!H2(s).sala, target: T('hosp', -8, -7, '{mimo} growls at the noise in the waiting room.') },
    { c5: 'w2doctor', text: 'Room 4: {valdes} (Mom has questions)', why: 'Ask the doctor what Mom wants to know, formally, then tell Mom what she said.', done: s => !!H2(s).doctor, target: T('hosp', -20.6, 0.6, '{mimo} points at room 4.') },
    { c5: 'w2cura', text: 'The waiting room shouts remedies: {cura}', why: 'Everyone is shouting cures at {noa}. It only listens to advice: {adviceEx}.', done: s => !!H2(s).cura, target: T('hosp', -8, -6, '{mimo} growls at the middle of the waiting room.') },
    { c5: 'w2pharm', text: 'At the pharmacy: help {noa} (her symptoms, then your advice)', why: '{noa} can’t stop sneezing. Tell the pharmacist at {pharm} what’s wrong, formally; then she wants your advice.', done: s => !!H2(s).noa, target: T('hosp', -22.6, 16.4, '{mimo} points at the green cross.') },
    { c5: 'w2ollie', text: 'Home: Ollie wants to play on Saturday', why: 'The doctor said two weeks without football. Ollie says the match is on Saturday. Win the argument in {langName}: {adviceEx}.', done: s => !!H2(s).ollie, target: T('casa', 0, 0, '{mimo} heads for home.') },
  ];
  const STORY_L = [{ when: s => !!H2(s).ollie, text: 'At {hosp} you spoke for Mom and Ollie: the symptoms at triage, the doctor’s advice, a bottle of shouted remedies quieted by good advice, and {noa}’s first allergy. Ollie will coach Saturday’s match from the bench.' }];
  const SIDES = [
    { id: 'mer.rec', kind: 'side', title: 'Reception at {hosp}', giver: '{horacio}, Meridiana', started: s => !!H2(s).cura,
      steps: [{ text: 'Help at reception: one shift with English-speaking patients', why: '{horacio} needs someone who speaks English and {langName}. You speak both.', done: s => (st(s).rec || 0) >= 1, target: T('hosp', -14, -14.6, '{mimo} points at the reception counter.') }] },
    { id: 'mer.fau', kind: 'side', title: '{faustino} “never gets sick”', giver: '{faustino}, Meridiana', started: s => !!H2(s).cura,
      steps: [{ text: 'Convince {faustino} to see the doctor (formally)', why: 'He’s been coughing for days. Give him advice, with «{usted}»: {adviceExU}.', done: s => !!st(s).fau, target: T('hosp', -17.4, -3.4, '{mimo} looks at the old man with the red scarf.') }] },
    { id: 'mer.santi', kind: 'side', title: '{santi}’s drawing', giver: '{santi}, Meridiana', started: s => !!H2(s).cura,
      steps: [{ text: 'Look at {santi}’s drawing in the kids’ corner', why: 'He wants to know what you think it is: {doubtEx}.', done: s => !!st(s).santi, target: T('hosp', 7.4, -0.6, '{mimo} trots to the kids’ corner.') }] },
  ];
  // (their words in the save's language: a slot makes it a getter)
  const SLOT = /\{(?!mimo\})[A-Za-z]+(?::[A-Za-z0-9.]+)?\}/;
  const slots = (o, ...fs) => { for (const f of fs) { const raw = o[f]; if (typeof raw === 'string' && SLOT.test(raw)) Object.defineProperty(o, f, { get: () => X().q(raw, lang()), enumerable: true, configurable: true }); } return o; };
  STEPS.forEach(s0 => slots(s0, 'text', 'why')); STORY_L.forEach(s0 => slots(s0, 'text'));
  SIDES.forEach(sd => { slots(sd, 'title', 'giver'); sd.steps.forEach(s0 => slots(s0, 'text', 'why')); });
  // ------------------------------------------------------------ the noise on the pad (the waiting room's story fight; two that gather again)
  DIN.group('sala', { pad: 'hosp', x: -8, z: -7, story: true, hp: 6, foes: [{ kind: 'din_est', color: 'yellow' }, { kind: 'din_est', color: 'blue' }, { color: 'red' }], show: s => !!(s.hs && s.hs.triage && !s.hs.sala) });
  DIN.group('jardin', { pad: 'hosp', x: 19, z: 14, foes: [{ kind: 'din_est', color: 'green' }, { color: 'yellow' }], show: s => !!(s.hs && s.hs.cura) });
  DIN.group('farmacia', { pad: 'hosp', x: -10, z: 22, foes: [{ kind: 'din_est', color: 'red' }, { kind: 'din_est', color: 'white' }, { color: 'blue' }], show: s => !!(s.hs && s.hs.noa) });
  // ------------------------------------------------------------ Mom's message (anywhere in the city, a little after wave 1's last scene)
  async function message() {
    if (S().w2) return;
    MER.lock(true);
    snd('chime');
    await MER.card(enCard('📱 A message from Mom', 'msg.mom'));
    S().w2 = 'msg'; MER.save(); tickQ();
    MER.lock(false); MER.think('think.msg', 5);
  }
  // ------------------------------------------------------------ home: Ollie's ankle (whole English)
  async function homeScene() {
    cast2('casa');
    const m = P['casa:mom'], o = P['casa:ollieSofa'];
    MER.lock(true); MER.shot([-5.6, 2.2, -0.9], [-7.9, 0.9, 3.4], 0.9);      // (from the front: Ollie on the sofa, left of the talk panel)
    await MER.fam(o, 'h.ollie1'); await MER.fam(m, 'h.mom1'); await MER.fam(o, 'h.ollie2'); await MER.fam(m, 'h.mom2'); await MER.fam(m, 'h.mom3');
    await MER.you('h.you'); await MER.fam(o, 'h.ollie3');
    const h = hs(); h.home = true; S().momWith = true; (S().stopsOpen = S().stopsOpen || {}).hosp = true; MER.save(); tickQ();
    MER.lock(false); MER.think('think.hosp', 5);
  }
  // ------------------------------------------------------------ the hospital: arriving, triage, the waiting room's noise
  const patient = i => P['hosp:pat' + [0, 1, 2, 4][i % 4]];
  async function arrive() {
    const h = hs(); h.arr = true; MER.save(); tickQ();
    cast2('hosp');
    MER.lock(true); MER.shot([2, 4.4, 4], [-10, 1.2, -10], 1.0);
    await MER.wait(0.4);
    for (let i = 0; i < 3; i++) { const p = patient(i); if (p) await MER.say(p, 'hc.' + (i + 1)); }
    const m = mom(); if (m) await MER.fam(m, 'h.mom4');
    MER.lock(false); MER.think('think.triage', 5);
  }
  async function triage() {
    const h = hs(), ho = P['hosp:horacio']; if (!ho) return;
    MER.lock(true); MER.shot([-10.5, 2.8, -11.6], [-14, 1.3, -18.4], 0.8);
    if (!h.triage) {
      let r = await MER.talk('triage', ho, { only: ['what', 'sym'] }); if (!r || r.quit) { MER.lock(false); return; }
      const ol = P['hosp:ollieSeat']; MER.lock(true);
      if (ol) { MER.shot([0.8, 2.4, -8.4], [-1.4, 0.9, -4.9], 0.6); await MER.say(ol, 'ollie.neta'); }
      MER.shot([-10.5, 2.8, -11.6], [-14, 1.3, -18.4], 0.6); await MER.say(ho, 'hor.what');
      r = await MER.talk('triage', ho, { only: ['ollie'] }); if (!r || r.quit) { MER.lock(false); return; }
      await MER.card(X().CARDS.triage);
      const p0 = MER.PADS.hosp, sp = { api: { x: p0.x - 6, y: p0.y + 4.0, z: p0.z - 20, top: 0.2, name: plainT(X().name('speaker', lang())) } };
      MER.BUILT.hosp.crowd[0].on = 1; snd('wrong');
      await MER.say(sp, 'pa.call1', { whole: true }); await MER.say(ho, 'hor.noise');
      h.triage = true; MER.save(); tickQ();
      MER.lock(false); MER.think('think.sala', 5); await MER.wait(0.8);
      await salaFight();
      return;
    }
    if (h.cura) { MER.lock(false); await reception(); return; }
    await MER.say(ho, h.sala ? 'hor.thanks' : 'hor.noise');
    MER.lock(false);
  }
  async function salaFight() {
    const h = hs(); if (h.sala) return;
    const r = await DIN.battle('sala');
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    h.sala = true; MER.BUILT.hosp.crowd[0].on = 0.35; MER.save(); tickQ();
    MER.lock(true);
    const p0 = MER.PADS.hosp, sp = { api: { x: p0.x - 6, y: p0.y + 4.0, z: p0.z - 20, top: 0.2, name: plainT(X().name('speaker', lang())) } };
    snd('chime'); await MER.say(sp, 'pa.oliver', { whole: true });
    const ol = P['hosp:ollieSeat']; if (ol) await MER.fam(ol, 'h.ollie4');
    const m = mom(); if (m) await MER.fam(m, 'h.mom5');
    MER.lock(false);
  }
  // ------------------------------------------------------------ room 4: Dra. Valdés; Mom's questions; what she said (pick it in English)
  async function doctor() {
    const h = hs(), va = P['hosp:valdes']; if (!va) return;
    MER.lock(true); MER.shot([-17.6, 2.6, 4.6], [-23.6, 1.3, 0.6], 0.8);
    if (!h.doctor) {
      await MER.say(va, 'val.1'); await MER.card(X().CARDS.xray);
      const m = mom(); if (m) await MER.fam(m, 'h.mom6');
      const r = await MER.talk('doctor', va); if (!r || r.quit) { MER.lock(false); return; }
      MER.lock(true);
      if (m) await MER.fam(m, 'h.mom7');
      const opts = shuffle([['h.pick1', 1], ['h.pick2', 0], ['h.pick3', 0]]).map(([k, v]) => ({ label: X().en(k, lang()), value: v }));
      const v = await UI.choose(X().en('h.pick', lang()), opts);
      try { DICT.log('listen', 4, v ? 1 : 0); } catch (e) { /* */ }
      if (!v) { MER.think('think.pickNo', 8); await MER.wait(2.2); }
      if (m) await MER.fam(m, 'h.mom8');
      const ol = P['hosp:ollieSeat']; if (ol) await MER.fam(ol, 'h.ollie5');
      if (m) await MER.fam(m, 'h.mom9');
      h.doctor = true; MER.save(); tickQ();
      MER.lock(false);
      await curaScene();
      return;
    }
    await MER.say(va, h.cura ? 'val.2' : 'val.1');
    MER.lock(false);
  }
  // ------------------------------------------------------------ Noa arrives; the remedies; el Curalotodo
  async function curaScene() {
    const h = hs(); if (h.cura) return;
    const b = MER.BUILT.hosp;
    MER.lock(true);
    const n = who('noa', 'hosp', { x: 22, z: 2, yaw: -Math.PI / 2 }, { key: 'noaHosp' }); n.story = true; MER.show(n, true); MER.place(n, { x: 22, z: 2, yaw: -Math.PI / 2 });
    MER.shot([4, 3.8, 6], [-2, 1.3, -2], 0.9);
    await walk(n, { x: 0, z: -1 }, 1.6);
    await MER.say(n, 'noa.h1'); snd('pop'); await MER.say(n, 'noa.h2');
    for (let i = 0; i < 4; i++) { const p = patient(i); if (p) await MER.say(p, 'rem.' + (i + 1)); }
    b.crowd[2].on = 1; b.crowd[0].on = 1; snd('wrong');
    const p0 = MER.PADS.hosp, cu = { api: { x: p0.x - 8, y: p0.y + 3.6, z: p0.z - 6, top: 0.4, name: plainT(X().pick(X().NAMES.cura, lang())) } };
    await MER.say(cu, 'cura.1', { whole: true });
    MER.think('think.cura', 6); await MER.wait(1.0);
    MER.lock(false);
    await curaFight();
  }
  async function curaFight() {
    const h = hs(), b = MER.BUILT.hosp; if (h.cura) return;
    const r = await DIN.fight([{ kind: 'din_cura', color: 'white', size: 'big', hp: 24 }, { kind: 'din_est', color: 'yellow', hp: 5 }, { kind: 'din_est', color: 'green', hp: 5 }], { boss: 'din_cura' });
    if (!r || r.outcome !== 'win') { MER.think('think.din', 5); return; }
    h.cura = true; b.crowd[2].on = 0; b.crowd[0].on = 0.15; S().noaWith = true; MER.show(P['hosp:noaHosp'], false); MER.save(); tickQ();
    cast2('hosp');
    MER.lock(true);
    // the doctor comes out to the waiting room: what she says there is what the paper will twist
    const va = P['hosp:valdes'], sp = b.spots;
    if (va) { MER.place(va, { x: -11, z: -2.5, yaw: Math.PI * 0.2 }); MER.shot([-6, 2.8, 3], [-11, 1.4, -2.5], 0.8); await MER.say(va, 'val.2'); }
    const ho = P['hosp:horacio']; if (ho) { MER.shot([-10.5, 2.8, -11.6], [-14, 1.3, -18.4], 0.8); await MER.say(ho, 'hor.thanks'); }
    if (va) MER.place(va, sp.valdes);
    MER.lock(false); MER.think('think.pharm', 5);
  }
  // ------------------------------------------------------------ the pharmacy: Noa's symptoms (formal), then Noa asks your advice (casual)
  async function pharmacy() {
    const h = hs(), ci = P['hosp:cirilo']; if (!ci) return;
    MER.lock(true); MER.shot([-18.4, 2.6, 12.4], [-22.6, 1.3, 18.6], 0.8);
    if (!h.cura) { await MER.say(ci, 'cir.chat'); MER.lock(false); return; }
    if (!h.pharm) {
      const r = await MER.talk('pharm', ci); if (!r || r.quit) { MER.lock(false); return; }
      MER.lock(true); await MER.card(X().CARDS.leaflet);
      h.pharm = true; MER.save();
    }
    if (!h.noa) {
      const N = MERS.noa();
      if (N) await MER.say(N, 'noa.h3');
      const r = await MER.talk('noaAdv', N || ci); if (!r || r.quit) { MER.lock(false); return; }
      MER.lock(true);
      h.noa = true; S().noaWith = false; S().momWith = false; MER.save(); tickQ();
      const m = mom(); if (m) await MER.fam(m, 'h.mom10');
      MER.lock(false); return;
    }
    await MER.say(ci, 'cir.chat');
    MER.lock(false);
  }
  // ------------------------------------------------------------ home: Ollie and Saturday's match (casual advice, two turns), Dad, the next morning
  async function ollieScene() {
    cast2('casa');
    const h = hs(), m = P['casa:mom'], o = P['casa:ollieSofa'], b = MER.BUILT.casa;
    const n = who('noa', 'casa', b.spots.noa); n.story = true; MER.show(n, true);
    MER.lock(true); MER.shot([-5.6, 2.2, -0.9], [-7.9, 0.9, 3.4], 0.9);      // (from the front: Ollie on the sofa, left of the talk panel)
    await MER.fam(o, 'h.ollie6'); await MER.fam(m, 'h.mom11'); await MER.fam(o, 'h.ollie7');
    const r = await MER.talk('ollieAdv', o); if (!r || r.quit) { MER.show(n, false); MER.lock(false); return; }
    MER.lock(true);
    await MER.fam(o, 'h.ollie8'); await MER.fam(m, 'h.mom12');
    const d = P['casa:dad']; if (d) { MER.show(d, true); await MER.fam(d, 'h.dad1'); }
    await MER.fam(o, 'h.ollie9');
    h.ollie = true; MER.show(n, false); MER.save(); tickQ();
    await UI.fade(1, 700);
    await MER.card(enCard('The next morning', 'h.morning'));
    await UI.fade(0, 700);
    MER.lock(false);
    if (typeof MERP !== 'undefined' && MERP && MERP.paperScene) await MERP.paperScene();
  }
  // ------------------------------------------------------------ the side quests
  // the reception: one shift of the visitors' desk (jobs.js) with the hospital's English-speaking patients; Horacio answers. A shift a day.
  async function reception() {
    const s = S(), ho = P['hosp:horacio']; if (!ho) return;
    MER.lock(true);
    const day = (() => { try { return LIFE.day(); } catch (e) { return 0; } })();
    if (s.recDay === day && (s.rec || 0) >= 1) { await MER.say(ho, 'hor.recNo'); MER.lock(false); return; }
    await MER.say(ho, 'hor.rec');
    let tasks = []; const band = (() => { try { const j = JOBS.state.interp; return Math.max(3, Math.min(4, (j && j.rank) || LIFE.band())); } catch (e) { return 3; } })();
    try { tasks = JOBS._.interpTasks(band, { where: 'mer' }); } catch (e) { console.error('[mer] reception', e); tasks = []; }
    if (!tasks.length) { MER.lock(false); return; }
    MER.lock(false);
    const res = await LIFEUI.shift({ title: `🗣 ${plainT(X().pick(X().STOPS.hosp, lang()))}`, sub: `${['A0', 'A1', 'A2', 'B1', 'B2'][band]} · a shift at reception`, band, tasks });
    if (!res || res.quit) return;
    const sc = res.results.map(x => x.score || 0), avg = sc.reduce((a, x) => a + x, 0) / Math.max(1, sc.length), tips = res.grades.filter(g => g === 'S' || g === 'A').length;
    const pay = Math.round([0, 8, 12, 16, 20][band] * (0.4 + 0.6 * avg)) + Math.min(6, tips);
    coins(pay); s.rec = (s.rec || 0) + 1; s.recDay = day; MER.save(); tickQ();
    MER.lock(true); await MER.say(ho, 'hor.rec2'); MER.lock(false);
  }
  async function faustino() {
    const s = S(), fa = P['hosp:faustino']; if (!fa) return;
    MER.lock(true); MER.shot([-15.0, 2.4, -8.4], [-17.4, 0.9, -4.9], 0.8);
    if (!s.fau) {
      await MER.say(fa, 'fau.hi');
      const r = await MER.talk('fau', fa); if (r && !r.quit) { s.fau = true; coins(10); MER.save(); tickQ(); }
    } else await MER.say(fa, 'fau.chat');
    MER.lock(false);
  }
  async function santi() {
    const s = S(), sa = P['hosp:santi']; if (!sa) return;
    MER.lock(true); MER.shot([10.5, 2.4, 1.5], [7.8, 1.0, -3.6], 0.8);
    if (!s.santi) {
      await MER.say(sa, 'san.hi');
      await MER.card(X().CARDS.santiDraw);
      try { snd('chirp'); G.sim.mimoSay('!!', 1.6); } catch (e) { /* */ }
      MER.think('think.santi', 4); await MER.wait(1.0);
      await MER.say(sa, 'san.2');
      const r = await MER.talk('santi', sa); if (r && !r.quit) { s.santi = true; coins(5); MER.save(); tickQ(); }
    } else await MER.say(sa, 'san.chat');
    MER.lock(false);
  }
  // ------------------------------------------------------------ what you can press E on
  MER.items('hosp', () => {
    const h = hs(), b = MER.BUILT.hosp, sp = b.spots, out = [], p0 = MER.PADS.hosp, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    out.push({ x: sp.stop.x, z: sp.stop.z, r: 2.4, label: 'Take the tram (line 2)', run: () => run(MERS.takeTram) });
    out.push({ x: sp.counter.x, z: sp.counter.z, r: 2.2, label: !h.triage ? 'Talk (reception)' : h.cura ? 'Help at reception (a shift)' : 'Talk', run: () => run(triage) });
    if (h.triage && !h.sala) out.push({ x: -8, z: -7, r: 3.2, label: 'Face the noise', run: () => run(salaFight) });
    if (h.sala) out.push({ x: sp.bay4.x, z: sp.bay4.z, r: 2.4, label: h.doctor ? 'Talk' : 'Room 4', run: () => run(doctor) });
    if (h.doctor && !h.cura) out.push({ x: -8, z: -6, r: 3.2, label: 'Face ' + plainT(X().pick(X().NAMES.cura, lang())), run: () => run(curaFight) });
    out.push({ x: sp.pharm.x, z: sp.pharm.z, r: 2.4, label: h.cura && !h.noa ? 'Talk (the pharmacy)' : 'Talk', run: () => run(pharmacy) });
    const fa = P['hosp:faustino']; if (fa && fa.g.visible && h.cura) out.push(Object.assign(at(fa), { r: 1.6, label: 'Talk', run: () => run(faustino) }));
    const sa = P['hosp:santi']; if (sa && sa.g.visible) out.push(Object.assign(at(sa), { r: 1.8, label: S().santi ? 'Talk' : 'Look at the drawing', run: () => run(santi) }));
    const ol = P['hosp:ollieSeat']; if (ol && ol.g.visible) out.push(Object.assign(at(ol), { r: 1.6, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.fam(ol, h.doctor ? 'h.ollie5' : 'h.ollie3'); MER.lock(false); }) }));
    for (const i of [0, 1, 2, 4]) { const p = P['hosp:pat' + i]; if (p && p.g.visible) out.push(Object.assign(at(p), { r: 1.3, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(p, h.sala ? 'hc.' + (4 + (i % 3)) : 'hc.' + (1 + (i % 3))); MER.lock(false); }) })); }
    return out;
  });
  // (home: the seated Ollie can be talked to)
  MER.items('casa', () => {
    const o = P['casa:ollieSofa'], p0 = MER.PADS.casa; if (!o || !o.g.visible) return [];
    return [{ x: o.api.x - p0.x, z: o.api.z - p0.z, r: 1.6, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.fam(o, hs().ollie ? 'h.ollie8' : hs().noa ? 'h.ollie6' : 'h.ollie3'); MER.lock(false); }) }];
  });
  // ------------------------------------------------------------ every frame: the message, the scenes on arrival, Mom following you
  let wasPad = null, msgT = 0, waitT = 0;
  MER.tick((dt, t, pad) => {
    const s = S(), h = hs();
    if (pad !== wasPad) { wasPad = pad; cast2(pad); waitT = 0; }
    try { MERS.follower('mom', !!s.momWith && pad !== 'casa', dt, t); } catch (e) { /* */ }
    if (STORY.busy || MER.busy || G.state.teaching) return;
    waitT += dt;
    if (s.home3 && !s.w2 && pad !== 'casa') { msgT += dt; if (msgT > 6) { msgT = 0; run(message); } return; }
    if (pad === 'casa' && waitT > 0.6) {
      if (s.w2 && !h.home) { run(homeScene); return; }
      if (h.noa && !h.ollie) { run(ollieScene); return; }
    }
    if (pad === 'hosp' && h.home && !h.arr && waitT > 0.4) run(arrive);
  });
  function init(game) {
    G = game;
    try { if (typeof CJK !== 'undefined' && CJK.addNames) CJK.addNames(['オラシオ', 'バルデス', 'シリロ', 'ファウスティーノ', 'サンティ', 'ソリス', 'アイタナ', 'カルメラ', 'リサンドロ']); } catch (e) { /* */ }
  }
  MER.INITS.push(init);
  return { STEPS, SIDES, STORY_L, cast2, message, homeScene, arrive, triage, salaFight, doctor, curaScene, curaFight, pharmacy, ollieScene, reception, faustino, santi, walk, mom, enCard };
})();
