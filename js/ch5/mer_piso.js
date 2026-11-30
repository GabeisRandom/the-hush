'use strict';
// Chapter 5, «Meridiana», wave 3a (CH5-W3a; DESIGN.md 21.22): Noa's room in the old center. The family's mediation thread («the doctor,
// the bank and the landlord») closes here: the landlady on the phone, the lease, Dad at the bank as Noa's guarantor.
//   Noa's message (she found a room) → home (whole English): the ad, then the call to doña Eugenia (formal, on the phone: talk.js's phone
//   panel; at B2 her lines are heard before they're read) → the tram to Centro Viejo with Noa → ring at El Vencejo: doña Eugenia, always
//   on the phone; the viewing (formal: two problems and a polite request, then the noise at night: «son los gatos»); Aitana is the other
//   tenant → the lease (a card): explain the money part to Noa (casual), then get clause 7 («no access to the roof») changed (formal) →
//   the bank on the plaza: you interpret for Dad, Noa's guarantor (formal), and tell him what Lic. Olmos said (pick it in English) → the
//   signing on the plaza: Dad's first try in the language («Mucho gusto, señora»: his own line, the English beside it) → Noa moves in →
//   the first night: a voice on the roof repeats the day's words; a voicemail for doña Eugenia (graded like a writing task, formal) →
//   the next morning, her voice message: the key is at Camelia's flower stall (mer_azoteas.js takes it from there).
//   Side quests: the dripping tap (the plumber, on the phone), the electricity bill with Aitana («para que»).
// State: G.state.ch5.w3 = { msg, home, call, arr, view, lease, clause, bank, sign, night, vm, morning, … (mer_azoteas.js: key, roof, …) },
// ch5.w3s = { tap, bill, … } (the side quests).
const MERW3A = (() => {
  if (typeof MER === 'undefined' || !MER || typeof MERS === 'undefined' || !MERS || typeof MERH === 'undefined' || !MERH || typeof DIN === 'undefined' || !DIN) return null;
  let G = null;
  const X = () => MERTXT, S = () => MER.S(), lang = () => MER.lang(), plainT = s => MER.plainT(s);
  const w3 = () => (S().w3 = S().w3 || {}), w3s = () => (S().w3s = S().w3s || {});
  const st = s => s.ch5 || {}, W3 = s => st(s).w3 || {}, W3S = s => st(s).w3s || {};
  const P = MERS.P, who = (k, pad, at, o) => MERS.who(k, pad, at, o), run = fn => MERS.run(fn), tickQ = () => MERS.tickQ(), coins = n => MERS.coins(n);
  const snd = k => { try { Sound.play(k); } catch (e) { /* */ } };
  const enCard = (tag, k) => MERH.enCard(tag, k);
  // (a person or a place in an English label: its name in the save's language, «Dona Eugenia», «Haus Mauersegler»)
  const nm = k => plainT(X().name(k, lang())), place = k => plainT(X().q('{' + k + '}', lang()));
  // ------------------------------------------------------------ the pads: the old center (a third row, z −150: mer_city.js's box reaches it)
  MER.pad('viejo', { x: -400, z: -150, w: 84, d: 72, sky: ['#5ea6e6', '#f6dcb0'], fog: ['#efe3cc', 90, 420], song: 'mer_roofs' });
  // (the rooftops have a dusk of their own: mer_azoteas.js sets DUSK.on for the bird's scene; they're reached by the stair tower, no tram)
  const DUSK = { on: false, sky: ['#4a5aa8', '#ff9a5a'], fog: ['#e8a878', 60, 300], day: ['#5aa6e6', '#f2e8cc'], dayFog: ['#e6ead8', 90, 420] };
  const ROOFS = MER.pad('azoteas', { x: -320, z: -150, w: 80, d: 72, song: 'mer_roofs', noStop: true });
  Object.defineProperty(ROOFS, 'sky', { get: () => (DUSK.on ? DUSK.sky : DUSK.day), configurable: true });
  Object.defineProperty(ROOFS, 'fog', { get: () => (DUSK.on ? DUSK.fog : DUSK.dayFog), configurable: true });
  MER.pad('piso', { x: -240, z: -150, w: 16, d: 12, indoor: true, fog: ['#3a2c26', 18, 60], song: 'mer_flat' });
  // ------------------------------------------------------------ the people
  const anon = p => { Object.defineProperty(p.api, 'name', { get: () => '…', configurable: true }); return p; };
  const PASS = [{ skin: '#d9a87e', hair: '#2e2420', hairdo: 'short', dress: '#5a7fb8', vest: '#e8dcc0', h: 1.0, hat: 'flat', hatColor: '#3a3440' }, { skin: '#f0c9a2', hair: '#8a4a2a', hairdo: 'bun', dress: '#c9443a', h: 0.96 },
    { skin: '#c98e62', hair: '#1f1a18', hairdo: 'braids', ribbon: '#f2c94c', dress: '#3f8a6a', h: 0.94 }];
  function cast4(pad) {
    const b = MER.built(pad); if (!b) return;
    const sp = b.spots, s = w3();
    if (pad === 'viejo') {
      const ca = who('camelia', 'viejo', sp.camelia); ca.story = true; MER.show(ca, true);
      const ol = who('olmos', 'viejo', sp.olmos); ol.story = true; MER.show(ol, true);
      const eu = who('eugenia', 'viejo', sp.eugenia, { key: 'eugeniaPlaza' }); eu.story = true; MER.show(eu, !!(s.bank && !s.sign));
      if (s.bank && !s.sign) MER.place(eu, sp.sign);
      [[-12, -2, 1.2], [8, 14, -2.2], [-18, 20, 2.6]].forEach(([x, z, yaw], i) => { const p = anon(who('noa', 'viejo', { x, z, yaw }, { key: 'pass' + i, look: PASS[i] })); p.crowd = i; p.still = true; });
    }
    if (pad === 'piso') {
      const ai = who('aitana', 'piso', sp.aitana, { key: 'aitanaPiso' }); ai.story = true; MER.show(ai, !!s.view);
      const n = who('noa', 'piso', sp.noa, { key: 'noaPiso' }); n.story = true; MER.show(n, !!s.sign);
      const eu = who('eugenia', 'piso', sp.eugenia, { key: 'eugeniaPiso' }); eu.story = true; MER.show(eu, !!(s.view && !s.clause));
      b.drip = !w3s().tap;                     // (the tap drips until the plumber comes)
    }
  }
  // ------------------------------------------------------------ Noa's message (anywhere in the city, a while after wave 2's last scene)
  async function message() {
    const s = w3(); if (s.msg) return;
    MER.lock(true); snd('chime');
    await MER.card(enCard('📱 A message from {noa}', 'msg.noa3'));
    s.msg = true; MER.save(); tickQ();
    MER.lock(false); MER.think('think.msg3', 5);
  }
  // ------------------------------------------------------------ home: the ad (whole English with the family), then the call
  async function homeScene() {
    MERS.cast('casa'); MERH.cast2('casa');
    const m = P['casa:mom'], d = P['casa:dad'], o = P['casa:ollieSofa'], b = MER.BUILT.casa;
    const n = who('noa', 'casa', b.spots.noa); n.story = true; MER.show(n, true); if (d) MER.show(d, true);
    MER.lock(true); MER.shot([0.5, 3.2, 6.2], [0, 1.0, -0.4], 0.9);
    await MER.fam(n, 'b.noa1'); await MER.card(X().CARDS.ad);
    if (m) await MER.fam(m, 'b.mom1'); if (d) await MER.fam(d, 'b.dad1'); if (o) await MER.fam(o, 'b.ollie1'); await MER.fam(n, 'b.noa2');
    await MER.you('you.call');
    w3().home = true; MER.save(); tickQ();
    MER.lock(false);
    await callScene();
  }
  // the landlady, on the phone (a person in the talk panel only)
  const phoneP = id => ({ api: { name: plainT(X().name(id, lang())), x: 0, y: 0, z: 0, top: 1.8 }, look: (X().CAST[id] || {}).look });
  async function callScene() {
    const s = w3(); if (s.call) return;
    MER.lock(true); snd('chime');
    const r = await MER.talk('eugenia1', phoneP('eugenia'), { phone: true });
    if (!r || r.quit) { MER.lock(false); MER.think('look.phone', 4); return; }
    s.call = true; S().noaWith = true; (S().stopsOpen = S().stopsOpen || {}).viejo = true; MER.save(); tickQ();
    const n = P['casa:noa'], o = P['casa:ollieSofa'];
    if (MER.cur === 'casa') { if (n) await MER.fam(n, 'b.noa3'); if (o) await MER.fam(o, 'b.ollie2'); }
    if (n) MER.show(n, false);
    MER.lock(false); MER.think('think.viejo', 6);
  }
  // ------------------------------------------------------------ Centro Viejo: arriving, ringing at El Vencejo, the viewing
  async function arrive() {
    const s = w3(); s.arr = true; MER.save(); tickQ();
    const N = MERS.noa(); MER.lock(true);
    MER.shot([22, 6, 18], [-4, 9, -28], 1.0);
    if (N) { await MER.say(N, 'v.noa1'); await MER.say(N, 'v.noa2'); }
    MER.lock(false); MER.think('think.vencejo', 6);
  }
  async function walkTo(Pp, to, dur) { return MERH.walk(Pp, to, dur); }
  async function ring() {
    const s = w3(); if (s.view) { await goIn(); return; }
    const b = MER.BUILT.viejo, sp = b.spots;
    MER.lock(true); snd('bell');
    const eu = who('eugenia', 'viejo', sp.eugenia, { key: 'eugeniaPlaza' }); eu.story = true;
    MER.place(eu, { x: -10, z: 2, yaw: -Math.PI / 2 }); MER.show(eu, true);
    MER.shot([-16, 3.2, 6], [-22, 1.3, -3], 0.9);
    const walking = walkTo(eu, sp.eugenia, 2.4);
    await MER.say(eu, 'eu.phone1'); await walking;
    await MER.say(eu, 'eu.hi');
    await UI.fade(1, 420);
    MER.show(eu, false);
    MER.go('piso', 'door', { quiet: true }); cast4('piso');
    await UI.fade(0, 420);
    await viewing();
  }
  async function viewing() {
    const s = w3(), b = MER.BUILT.piso, sp = b.spots;
    const eu = P['piso:eugeniaPiso'], ai = P['piso:aitanaPiso']; if (!eu) return;
    MER.lock(true);
    MER.show(eu, true); MER.place(eu, sp.eugenia); MER.show(ai, true);
    const N = MERS.noa();
    if (!s.view) {
      MER.shot([2.5, 3.0, 4.4], [-1, 1.2, -2.6], 0.9);
      await MER.say(eu, 'eu.room1');
      if (ai) { MER.shot([2, 2.6, 2], [5.2, 1.2, -1.4], 0.7); await MER.say(ai, 'ait.v1'); }
      if (N) { await MER.say(N, 'noa.v1'); await MER.say(N, 'noa.v2'); }
      MER.shot([2.5, 3.0, 4.4], [1.2, 1.3, -2.6], 0.7);
      const r = await MER.talk('viewing', eu); if (!r || r.quit) { MER.lock(false); return; }
      s.view = true; MER.save(); tickQ();
      MER.lock(true);
    }
    await lease();
  }
  async function lease() {
    const s = w3(), b = MER.BUILT.piso, eu = P['piso:eugeniaPiso']; if (!eu || s.clause) return;
    const N = MERS.noa();
    MER.lock(true);
    if (!s.lease) {
      await MER.say(eu, 'eu.lease'); await MER.say(eu, 'eu.phone2');
      await MER.card(X().CARDS.lease);
      if (N) await MER.say(N, 'noa.l1');
      const r = await MER.talk('leaseNoa', N || eu); if (!r || r.quit) { MER.lock(false); return; }
      s.lease = true; MER.save(); tickQ();
      MER.lock(true); MER.think('think.clause', 5); await MER.wait(1.0);
    }
    const r = await MER.talk('clause', eu); if (!r || r.quit) { MER.lock(false); return; }
    s.clause = true; MER.save(); tickQ();
    MER.lock(true);
    await MER.say(eu, 'eu.aval');
    if (N) await MER.say(N, 'noa.l2');
    MER.show(eu, false);
    // back down to the plaza: Dad comes running
    await UI.fade(1, 420); MER.go('viejo', 'out', { quiet: true }); await UI.fade(0, 420);
    S().dadWith = true; MER.save(); tickQ();
    await MER.wait(0.6);
    const D = MERS.dad(); if (D) { MER.shot([-16, 3.0, 2], [-23, 1.2, -4], 0.8); await MER.fam(D, 'bk.dad1'); }
    MER.lock(false);
  }
  async function goIn() {
    await UI.fade(1, 380); MER.go('piso', 'door'); cast4('piso'); await UI.fade(0, 380);
    const s = w3();
    if (s.view && !s.clause) { await lease(); return; }
    if (s.sign && !s.vm) await nightScene();
  }
  // ------------------------------------------------------------ the bank: you interpret for Dad (formal), then tell Dad what Lic. Olmos said
  async function bank() {
    const s = w3(), ol = P['viejo:olmos']; if (!ol) return;
    MER.lock(true); MER.shot([20.6, 2.6, -3], [26.8, 1.3, -7], 0.8);
    if (!s.clause) { await MER.say(ol, 'ol.chat'); MER.lock(false); return; }
    if (s.bank) { await MER.say(ol, 'ol.chat'); MER.lock(false); return; }
    const D = MERS.dad();
    await MER.say(ol, 'ol.hi');
    if (D) await MER.fam(D, 'bk.dad2');
    const r = await MER.talk('olmos', ol); if (!r || r.quit) { MER.lock(false); return; }
    MER.lock(true);
    if (D) await MER.fam(D, 'bk.dad3');
    const opts = [['bk.pick1', 1], ['bk.pick2', 0], ['bk.pick3', 0]].sort(() => Math.random() - 0.5).map(([k, v]) => ({ label: X().en(k, lang()), value: v }));
    const v = await UI.choose(X().en('bk.pick', lang()), opts);
    try { DICT.log('listen', 4, v ? 1 : 0); } catch (e) { /* */ }
    if (!v) { MER.think('think.bkNo', 8); await MER.wait(2.2); }
    if (D) await MER.fam(D, 'bk.dad4');
    await UI.fade(1, 500); await UI.fade(0, 500);
    await MER.say(ol, 'ol.done'); await MER.card(X().CARDS.bankLetter);
    s.bank = true; MER.save(); tickQ(); cast4('viejo');
    MER.lock(false);
  }
  // ------------------------------------------------------------ the signing on the plaza: Dad's first try in the language
  async function sign() {
    const s = w3(), eu = P['viejo:eugeniaPlaza'], b = MER.BUILT.viejo, sp = b.spots; if (!eu || !s.bank || s.sign) return;
    const D = MERS.dad(), N = MERS.noa();
    MER.lock(true); MER.shot([sp.sign.x + 4.5, 2.8, sp.sign.z + 4], [sp.sign.x, 1.3, sp.sign.z], 0.9);
    await MER.say(eu, 'eu.phone3');
    if (D) {
      MER.think('think.dadTry', 3); await MER.wait(1.6);
      await firstTry(D, 'dad.try');
      await MER.say(eu, 'eu.dad');
      await MER.fam(D, 'bk.dad5');
    }
    await MER.say(eu, 'eu.keys');
    snd('chest');
    await UI.fade(1, 700);
    await MER.card(enCard('That weekend', 'w3.movein'));
    MER.show(eu, false);
    s.sign = true; S().dadWith = false; S().noaWith = false; MER.save(); tickQ();
    await UI.fade(0, 700);
    MER.lock(false);
  }
  // a family member's own first try in the language: the line whole in the language, the English beside it (story.js demoLine: the
  // phrase highlighted, its gloss after it), said aloud. The rest of the family's lines stay whole English (mer_city.js fam).
  function firstTry(Pp, k) {
    const l = lang(), x = X().line(k, l), t = String(x.t || ''); if (!t) return MER.fam(Pp, k);
    const a = Pp.api || Pp, phrase = t.replace(/[.!?。！？]+\s*$/, '').trim();
    return STORY.demoLine(a, { en: x.en, [l]: t }, { [l]: [[phrase, String(x.en || '').replace(/^[“"«]|[”"»]$/g, '').replace(/[.!?]+$/, '')]] });
  }
  // ------------------------------------------------------------ the first night: the voice, the voicemail; the next morning
  async function nightScene() {
    const s = w3(), b = MER.BUILT.piso, sp = b.spots; if (s.vm) return;
    const ai = P['piso:aitanaPiso'], N = P['piso:noaPiso'];
    MER.lock(true);
    if (!s.night) {
      await UI.fade(1, 600);
      await MER.card(enCard('That night', 'w3.night'));
      if (b.night) b.night(true); NIGHT.on = true;
      if (N) { MER.show(N, true); MER.place(N, { x: -1.6, z: -2.4, yaw: Math.PI }); }
      if (ai) { MER.show(ai, true); MER.place(ai, { x: 0.8, z: -2.6, yaw: Math.PI }); }
      await UI.fade(0, 600);
      MER.shot([0.5, 2.6, 3.6], [-0.4, 2.4, -3], 0.9);
      const p0 = MER.PADS.piso, voice = { api: { x: p0.x - 0.4, y: p0.y + 3.4, z: p0.z - 3.2, top: 0.2, name: plainT(X().line('bird.name', lang()).t) || '…' } };
      for (const k of ['vo.1', 'vo.2', 'vo.3', 'vo.4']) { await MER.say(voice, k, { whole: true }); try { G.sim.mimo.look = { x: voice.api.x, z: voice.api.z }; } catch (e) { /* */ } }
      try { snd('chirp'); G.sim.mimoSay('!!', 1.6); G.sim.mimo.glow = 1; } catch (e) { /* */ }
      if (ai) await MER.say(ai, 'ait.n1');
      if (N) { await MER.say(N, 'noa.n1'); }
      MER.think('think.n1', 6); await MER.wait(1.4);
      if (N) { await MER.say(N, 'noa.n2'); await MER.say(N, 'noa.n3'); }
      try { G.sim.mimo.look = null; } catch (e) { /* */ }
      s.night = true; MER.save(); tickQ();
    }
    const grade = await voicemail(); if (!grade) { MER.lock(false); return; }
    s.vm = grade; MER.save(); tickQ();
    MER.think('think.vm', 4); await MER.wait(1.2);
    await morning();
    MER.lock(false);
  }
  // the voicemail: four points, graded like a writing task (EXAM.grade.write); the formal register checked on top (REG)
  async function voicemail() {
    const l = lang(), pts = (X().VM3 || {})[l] || X().VM3.es, fr = X().line('vm.frame', l), md = X().line('vm.model', l);
    const p0 = MER.PADS.piso, beep = { api: { x: G.sim.you.x, y: p0.y + 2.6, z: G.sim.you.z, top: 0.2, name: '📞' } };
    snd('chime'); await MER.say(beep, 'vm.beep', { whole: true });
    let tries = 0;
    for (;;) {
      const r = await UI.command({ name: G.state.mimoName || 'Mimo', icon: 'star', title: X().en('vm.title', l), verbs: [], model: md.t, modelEn: md.en, placeholder: plainT(fr.t), hint: X().en('vm.hint', l) });
      if (!r || r.cancelled) return null;
      let g = null; try { g = EXAM.grade.write(r.text, { points: pts.map(p => ({ want: p.want })), min: 14, max: 90 }, 4, l); } catch (e) { console.error('[w3] voicemail', e); }
      const met = g ? g.points.filter(Boolean).length : 4, k = g ? g.score / g.max : 0.9;
      let letter = k >= 0.85 ? 'S' : k >= 0.7 ? 'A' : k >= 0.55 ? 'B' : k >= 0.4 ? 'C' : 'D', tip = g && g.tips && g.tips[0] ? g.tips[0] : '';
      // (casual to the landlady: a real mistake, a B at best)
      try { const rg = REG.grade(r.text, 'formal', l); if (rg && rg.sev === 'major') { letter = 'SAB'.includes(letter) ? 'B' : letter; tip = rg.tip || tip; } } catch (e) { /* */ }
      try { DICT.log('write', 4, k); } catch (e) { /* */ }
      if (met >= 3 || tries >= 2) { const fin = tries >= 2 && met < 3 ? 'D' : letter; try { UI.toast(`${fin} · your message${tip ? ' · ' + tip : ''}`); } catch (e) { /* */ } return fin; }
      tries++;
      const miss = pts.filter((p, i) => g && !g.points[i]).map(p => p.en).join(', ');
      STORY.think(`Almost: say ${miss}. (? shows a whole model.)`, 6); await MER.wait(0.4);
    }
  }
  async function morning() {
    const s = w3(), b = MER.BUILT.piso; if (s.morning) return;
    await UI.fade(1, 600);
    if (b.night) b.night(false); NIGHT.on = false;
    // (the night put Noa and Aitana by the window; in the morning they're back in their places: Aitana by the kitchen, where the tap
    // and the bill quests point)
    { const sp = b.spots, ai = P['piso:aitanaPiso'], N = P['piso:noaPiso']; if (ai) MER.place(ai, sp.aitana); if (N) MER.place(N, sp.noa); }
    await MER.card(enCard('The next morning', 'w3.morning'));
    await UI.fade(0, 600);
    const l = lang(), C0 = X().CARDS.callback;
    try { UI.speak(plainT(X().pick(C0, l))); } catch (e) { /* */ }
    await MER.card(C0);
    const q = X().line('cb.q', l), opts = [['cb.a1', 1], ['cb.a2', 0], ['cb.a3', 0]].sort(() => Math.random() - 0.5).map(([k, v]) => { const x = X().line(k, l); return { label: plainT(x.t) || x.en, value: v }; });
    const v = await UI.choose(plainT(q.t) || q.en, opts);
    try { DICT.log('listen', 4, v ? 1 : 0); } catch (e) { /* */ }
    s.morning = true; MER.save(); tickQ();
    MER.think(v ? 'think.cbOK' : 'think.cbNo', 7);
  }
  // ------------------------------------------------------------ the side quests: the dripping tap, the electricity bill
  async function tap() {
    const s = w3s(), ai = P['piso:aitanaPiso']; if (!ai) return;
    MER.lock(true); MER.shot([1.4, 2.4, 1.6], [4.6, 1.2, -2.2], 0.8);
    if (!s.tap) {
      await MER.say(ai, 'ait.tap');
      const r = await MER.talk('plomero', phoneP('pascual'), { phone: true });
      if (r && !r.quit) { s.tap = true; coins(10); const b = MER.BUILT.piso; if (b) b.drip = false; MER.save(); tickQ(); MER.lock(true); await MER.say(ai, 'ait.tapDone'); }
    } else if (!s.bill && s.tap) { await bill(); return; }
    else await MER.say(ai, s.tap ? 'ait.chat' : 'ait.tap');
    MER.lock(false);
  }
  async function bill() {
    const s = w3s(), ai = P['piso:aitanaPiso']; if (!ai) return;
    MER.lock(true);
    await MER.say(ai, 'ait.bill'); await MER.card(X().CARDS.bill);
    const r = await MER.talk('bill', ai);
    if (r && !r.quit) { s.bill = true; coins(8); MER.save(); tickQ(); }
    MER.lock(false);
  }
  // ------------------------------------------------------------ what you can press E on
  MER.items('casa', () => {
    const s = w3(), b = MER.BUILT.casa; if (!b || !s.home || s.call) return [];
    return [{ x: -6.5, z: -6.0, r: 1.8, label: `Call ${nm('eugenia')} (the phone)`, run: () => run(callScene) }];
  });
  MER.items('viejo', () => {
    const s = w3(), b = MER.BUILT.viejo, sp = b.spots, out = [], p0 = MER.PADS.viejo, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    out.push({ x: sp.stop.x, z: sp.stop.z, r: 2.4, label: 'Take the tram (line 2)', run: () => run(MERS.takeTram) });
    out.push({ x: sp.vencejo.x, z: sp.vencejo.z, r: 1.9, label: !s.view ? `Ring the bell: ${place('vencejo')}` : `Go in: ${place('vencejo')} ({noa}’s room)`, run: () => run(ring) });
    const ol = P['viejo:olmos']; if (ol && ol.g.visible) out.push({ x: sp.bank.x, z: sp.bank.z, r: 2.0, label: s.clause && !s.bank ? 'Talk (the bank: Dad’s letter)' : 'Talk', run: () => run(bank) });
    const eu = P['viejo:eugeniaPlaza']; if (eu && eu.g.visible && s.bank && !s.sign) out.push(Object.assign(at(eu), { r: 2.0, label: 'Sign the lease', run: () => run(sign) }));
    for (let i = 0; i < 3; i++) { const p = P['viejo:pass' + i]; if (p && p.g.visible) out.push(Object.assign(at(p), { r: 1.4, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(p, 'vc.' + (1 + ((i + (s.ahuy ? 3 : 0)) % 6))); MER.lock(false); }) })); }
    return out;
  });
  MER.items('piso', () => {
    const s = w3(), ss = w3s(), b = MER.BUILT.piso, sp = b.spots, out = [], p0 = MER.PADS.piso, at = p => ({ x: p.api.x - p0.x, z: p.api.z - p0.z });
    out.push({ x: sp.door.x, z: sp.door.z, r: 1.6, label: 'Go down to the plaza', run: () => run(async () => { await UI.fade(1, 380); MER.go('viejo', 'out'); await UI.fade(0, 380); }) });
    const eu = P['piso:eugeniaPiso']; if (eu && eu.g.visible && s.view && !s.clause) out.push(Object.assign(at(eu), { r: 2.0, label: `Talk (${nm('eugenia')})`, run: () => run(lease) }));
    const ai = P['piso:aitanaPiso']; if (ai && ai.g.visible) out.push(Object.assign(at(ai), { r: 1.8, label: s.sign && !ss.tap ? 'Talk (the dripping tap)' : s.sign && !ss.bill ? 'Talk (the electricity bill)' : 'Talk', run: () => run(tap) }));
    if (s.sign && !s.vm && s.night) out.push({ x: sp.window.x, z: sp.window.z + 1.2, r: 2.2, label: `Leave ${nm('eugenia')} a message`, run: () => run(nightScene) });
    const N = P['piso:noaPiso']; if (N && N.g.visible && s.morning) out.push(Object.assign(at(N), { r: 1.8, label: 'Talk', run: () => run(async () => { MER.lock(true); await MER.say(N, 'noa.chat3'); MER.lock(false); }) }));
    return out;
  });
  // ------------------------------------------------------------ every frame: the message, the scenes on arrival, the night's light
  const NIGHT = { on: false };
  let wasPad = null, msgT = 0, waitT = 0;
  MER.tick((dt, t, pad) => {
    const s = w3(), pr = st(G.state).pr || {};
    if (pad !== wasPad) { wasPad = pad; cast4(pad); waitT = 0; if (pad !== 'piso' && NIGHT.on) NIGHT.on = false; }
    // the night in Noa's room: the lamp's warm light, the hemisphere dimmed
    if (pad === 'piso' && NIGHT.on) { try { const sc = G.w3d.scene, hemi = sc.children.find(o => o.isHemisphereLight), sun = sc.children.find(o => o.isDirectionalLight); if (hemi) { hemi.intensity = 0.2; hemi.color.set('#9aa8e8'); } if (sun) sun.intensity = 0.05; } catch (e) { /* */ } }
    if (STORY.busy || MER.busy || G.state.teaching) return;
    waitT += dt;
    // (Noa's message: wave 2 is done and you've been in the city a little while; not at home)
    if (pr.home && !s.msg && pad !== 'casa') { msgT += dt; if (msgT > 8) { msgT = 0; run(message); } return; }
    if (pad === 'casa' && waitT > 0.6 && s.msg && !s.home) { run(homeScene); return; }
    if (pad === 'viejo' && s.call && !s.arr && waitT > 0.5) { run(arrive); return; }
    if (pad === 'piso' && waitT > 0.6 && s.sign && !s.night) { run(nightScene); return; }
  });
  function init(game) {
    G = game;
    try { if (typeof CJK !== 'undefined' && CJK.addNames) CJK.addNames(['エウヘニア', 'カメリア', 'イリス', 'オルモス', 'パスクアル', 'アイタナ']); } catch (e) { /* */ }
  }
  MER.INITS.push(init);
  return { cast4, message, homeScene, callScene, arrive, ring, viewing, lease, goIn, bank, sign, firstTry, nightScene, voicemail, morning, tap, bill, phoneP, DUSK, NIGHT, w3, w3s, W3, W3S };
})();
