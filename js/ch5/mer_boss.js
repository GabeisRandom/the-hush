'use strict';
// Chapter 5, «Meridiana», wave 2 (CH5-W2): the two bosses' rules, on the noise's fights (mer_noise.js DIN.ext: the judge, the parse, the
// start of your turn, the preview, the rung) and the battle's plug-in seam for their floors (BATTLE._.plugins: setup and floor only, so
// battleMain runs the fight as usual: the meet lesson, the rung, the win scene). The «say it another way» rule stays on top.
//   el Curalotodo (din_cura, the hospital): a bottle of every remedy shouted in a waiting room. It only knows orders: a plain command at it
//     bounces off (no harm); advice lands ×2: «Te recomiendo que golpees al rojo», «Es mejor que saltes sobre el curalotodo» (the
//     subjunctive). Natural advice without it («Deberías golpear…») lands ×1, a B with the tip toward it; the indicative after the trigger
//     («…que golpeas») is a real slip (a B, and Mimo says it back right). At half its hearts it goes hoarse: its sneezes leave, it stops
//     attacking, and at the start of each turn it says what's wrong (its throat, then it can't sleep); you answer with advice for it, read
//     as a whole sentence (MERTXT.structCheck 'adv'). Two answers and it's calm: the fight is won.
//   el Teléfono Descompuesto (din_tel, the newsroom): every rumor passed from mouth to mouth. A command said straight at it gets garbled
//     (×½); passed on through someone it lands ×2: «Noa dice que golpees al rojo», «Aitana dijo que golpearas…». A quote («Noa dice:
//     "¡Golpea…!"») is natural: ×1, a B; «dice que golpeas» is news, not a request: a real slip (a B, the fix). At half its hearts it plays
//     back two rumors; you say what isn't true (a doubt + the subjunctive: the contagion) and what is (a fact + the indicative: March),
//     as Noa's data says. The wrong way round is the rumor again: no progress, and the tip.
//   MERBOSS.adviceOf(cmd, lang) · relayOf(cmd, lang, who): a plain command said as advice / passed on (the rung's example)
//   MERBOSS.answer(kind, ask, text, lang) → { letter, errors, soft, canon, wrong, tip } | null   · MERBOSS.tests(lang)
const MERBOSS = (() => {
  if (typeof DIN === 'undefined' || !DIN || typeof BATTLE === 'undefined' || !BATTLE._ || typeof MERTXT === 'undefined') return null;
  //   el Ahuyentador (din_ahuy, the rooftop gardens; wave 3a): a bird-scarer that won't move without a reason. A plain order bounces off;
  //     an order with a purpose lands ×2: «Golpea al rojo para que se calle» («para que» + the subjunctive; pt «para que» / the personal
  //     infinitive, de «damit», zh 好让 / 以便, ja 〜ように). Natural purpose without it («…para callarlo», «um … zu», 为了, 〜ために) lands ×1,
  //     a B with the tip; the indicative after «para que» is a real slip. At half its hearts it falls quiet and asks why the birds left,
  //     then why everything bloomed so early: you answer with a cause (MERTXT.NEED.cause: «porque…», «como…», «por eso…»; de: the verb
  //     at the end of a «weil» clause). Two answers and it's calm.
  //   el Orador Eterno (din_orador, the council chamber; wave 3b): every speech ever given in the hall, never finished. It talks over a plain
  //     order (×½); conceding first lands ×2: «Aunque hable mucho, salta sobre él» (mer_noise.js concOf: es «aunque», pt «embora» + the
  //     subjunctive, de «obwohl», zh 虽然, ja 〜ても). «…, pero…» is natural (×1, a B with the tip). At half its hearts its papers run out
  //     and it argues back twice («¡Los pájaros solo hacen ruido!», «¡Nadie tiene tiempo para escuchar!»): you concede and counter
  //     (MERTXT.NEED.conc, its topic's words). Two answers and it yields the floor.
  //   la Tormenta de Ecos (din_tormenta, the dome; wave 3b): each turn it speaks with one district's voice, in turn: the university's
  //     («¿Puedes…?»), the hospital's («Te recomiendo que…»), the newsroom's («Noa dice que…»), the rooftops' («…para que…»), city hall's
  //     («Aunque…, …»); an order said in that voice lands ×2. Its echoes (mer_noise.js din_eco) throw a repeat back. At half its hearts the
  //     storm thins out: in its middle, the blue bird, echoing «¡No tengo tiempo!», «¿Hay alguien?», «¿Por qué nadie me contesta?». {mimo}
  //     won't attack it (orders bounce); you answer it kindly, in your own words (any understood answer counts; its topic's words make it
  //     an S). Three answers and it's calm: the storm is gone.
  const _ = BATTLE._;
  const BOSS = ['din_cura', 'din_tel', 'din_ahuy', 'din_orador', 'din_tormenta'];
  const isCl = l => l === 'zh' || l === 'ja';
  const plain = (s, l) => (isCl(l) && typeof CJK !== 'undefined' ? CJK.plain(String(s || ''), { lang: l }) : String(s || ''));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const line = (k, l) => { const x = MERTXT.line(k, l); return { t: plain(x.t, l) || x.en, en: x.en }; };
  // (a tip's {mimo}: your companion's name; the weave keeps it in the lines, but a tip is shown as it is)
  const tipOf = (k, l) => String(MERTXT.en(k, l)).replace(/\{mimo\}/g, (typeof UI !== 'undefined' && UI.mimoName) || 'Mimo');
  const BG = () => (_.api && _.api.G) || {};
  // the fight's state: the boss, its phase (1 fighting · 2 hoarse / playing back rumors · 3 calm), the asks answered, the floor
  const FX = { cur: null };
  // (phase 2: the floor steps down with each answer, so every answer shows on the bar: ½ then ¼ for a two-ask boss, ½ ⅓ ⅙ for the
  // storm's three; a flat ¼ left the storm's second answer with nothing to show)
  const floorK = () => { const c = FX.cur; if (!c) return 0; if (c.phase >= 3) return 0; if (c.phase !== 2) return 0.5; const n = (ASKS[c.kind] || []).length || 2; return 0.5 * Math.max(0, 1 - Math.min(c.answered, n) / n); };
  // ------------------------------------------------------------ the slips' names, the notes, the why's (the battle language's tables)
  const SLIP = { dinPlain: 'Advice, but not the structure', dinQuote: 'A quote, not passed on', dinAnsMood: 'Mood slip', dinAnsPlain: 'Good, but not the structure', dinWrong: 'That’s the rumor',
    dinPlainP: 'A reason, but not the structure', dinAnsOrder: 'Word order', dinPlainC: 'A concession, but not the structure' };
  // (the tense note only comes up where the subjunctive has a past: es / pt)
  const SOFT = { dinTense: 'With «dijo», the subjunctive goes back too: «golpearas»', dinBirdOff: 'Kind! Now answer what it says' };
  const SOFT_L = { pt: { dinTense: 'With «pediu», the subjunctive goes back too: «batesse»' } };
  function merge() {
    for (const [id, L] of Object.entries(_.LANGS || {})) { if (!L) continue; L.slip = Object.assign({}, SLIP, L.slip || {}); L.soft = Object.assign({}, SOFT, L.soft || {}, SOFT_L[id] || {}); }
    try { if (_.P && _.P.MAJOR && _.P.MAJOR.add) _.P.MAJOR.add('dinWrong'); } catch (e) { /* */ }
  }
  // ------------------------------------------------------------ a plain command said as advice, or passed on (the rung's example, the tips)
  const vinfo = w => (DIN.rule && DIN.rule.vinfo ? DIN.rule.vinfo(w) : null);
  const inf = (id, f) => { try { return (id && DICT.inflect(id, f)) || ''; } catch (e) { return ''; } };
  function split(cmd) { const t = String(cmd || '').replace(/^[¡¿]+/, '').replace(/[!！.。?？]+$/, '').trim(); const m = t.match(/^(\S+)\s*(.*)$/); return m ? { v: m[1], rest: m[2] } : { v: t, rest: '' }; }
  function adviceOf(cmd, l) {
    const s = String(cmd || '').trim();
    if (l === 'es') { const { v, rest } = split(s), vi = vinfo(v); const sb = vi ? inf(vi.id, { tense: 'pres', mood: 'subj', person: 2, number: 's' }) : ''; return sb ? `Te recomiendo que ${sb}${rest ? ' ' + rest : ''}.` : s; }
    if (l === 'pt') { const { v, rest } = split(s), vi = vinfo(v); const sb = vi ? inf(vi.id, { tense: 'pres', mood: 'subj', person: 3, number: 's' }) : ''; return sb ? `É melhor que você ${sb}${rest ? ' ' + rest : ''}.` : s; }
    if (l === 'de') { const { v, rest } = split(s), vi = vinfo(v); const lem = vi && vi.lemma ? String(vi.lemma).replace(/^de:/, '') : ''; return lem ? `Du solltest ${rest ? rest + ' ' : ''}${lem}.` : s; }
    // (zh / ja: spaced like CJK.md's tokens, so the rōmaji of the rung reads word by word: «tonda hō ga ii yo»)
    if (l === 'zh') return `我 建议 你 ${s.replace(/[!！。]+$/, '').trim()} 。`;
    if (l === 'ja') { const t = s.replace(/[!！。]+$/, '').trim(); return /て$/.test(t) ? t.replace(/て$/, 'た') + ' ほう が いい よ 。' : /で$/.test(t) ? t.replace(/で$/, 'だ') + ' ほう が いい よ 。' : s; }
    return s;
  }
  // (wave 3a) a plain command with a purpose (the rung's example for the bird-scarer): «¡Golpea al rojo para que se calle!»
  // (pt / de: the pronoun agrees with the one the order names, read off its article: «Pula na cigarra verde para que ela se cale!», «Schlag die
  // Grüne, damit sie still ist!»; o Espantador, der Echosturm stay «ele» / «er»)
  const PT_ART = { no: 'm', do: 'm', o: 'm', ao: 'm', pelo: 'm', na: 'f', da: 'f', a: 'f', 'à': 'f', pela: 'f', nos: 'mp', dos: 'mp', os: 'mp', aos: 'mp', pelos: 'mp', nas: 'fp', das: 'fp', as: 'fp', 'às': 'fp', pelas: 'fp' };
  const DE_ART = { den: 'er', dem: 'er', der: 'er', die: 'sie', das: 'es' };
  function purposeOf(cmd, l) {
    const s = String(cmd || '').trim(), body = s.replace(/^[¡¿]+/, '').replace(/[!！.。?？]+$/, '').trim();
    const words = body.toLowerCase().split(/[\s,]+/).slice(1);
    if (l === 'es') return `¡${body} para que se calle!`;
    if (l === 'pt') { const g = PT_ART[words.find(w => PT_ART[w]) || 'o']; const pron = { m: 'ele', f: 'ela', mp: 'eles', fp: 'elas' }[g]; return `${body} para que ${pron} se cale${/p$/.test(g) ? 'm' : ''}!`; }
    if (l === 'de') { const pron = DE_ART[words.find(w => DE_ART[w]) || 'den']; return `${body}, damit ${pron} still ist!`; }
    if (l === 'zh') return `${body} ， 好让 它 安静 。`;
    if (l === 'ja') return `静か に なる よう に 、 ${body} 。`;
    return s;
  }
  // (wave 3b) a plain command, conceding first (el Orador's rung; the storm's city-hall voice): «Aunque hable mucho, ¡golpea al rojo!»
  function concedeOf(cmd, l) {
    const s = String(cmd || '').trim(), body0 = s.replace(/^[¡¿]+/, '').replace(/[!！.。?？]+$/, '').trim();
    // (the command goes on after the comma, so its verb is lowercase: «…, ¡golpea al rojo!», «…, schlag den Roten!»)
    const body = /^(es|pt|de)$/.test(l) ? body0.charAt(0).toLowerCase() + body0.slice(1) : body0;
    if (l === 'es') return `Aunque hable mucho, ¡${body}!`;
    if (l === 'pt') return `Embora fale muito, ${body}!`;     // (no pronoun: o orador is «ele», a tempestade «ela»)
    if (l === 'de') return `Obwohl er viel redet, ${body}!`;
    if (l === 'zh') return `虽然 它 话 很 多 ， 还是 ${body} ！`;
    if (l === 'ja') return `よく しゃべって も 、 ${body} ！`;
    return s;
  }
  // (wave 3b) a plain command as a question (the storm's university voice): «¿Puedes golpear al rojo?»
  function askOf(cmd, l) {
    const s = String(cmd || '').trim(), { v, rest } = split(s), vi = vinfo(v), lem = vi && vi.lemma ? String(vi.lemma).replace(/^[a-z]{2}:/, '') : '';
    if (l === 'es') return lem ? `¿Puedes ${lem}${rest ? ' ' + rest : ''}?` : s;
    if (l === 'pt') return lem ? `Você pode ${lem}${rest ? ' ' + rest : ''}?` : s;
    if (l === 'de') return lem ? `Kannst du ${rest ? rest + ' ' : ''}${lem}?` : s;
    if (l === 'zh') return `你 能不能 ${s.replace(/[!！。]+$/, '').trim()} ？`;
    if (l === 'ja') { const t = s.replace(/[!！。]+$/, '').trim(); return /[てで]$/.test(t) ? `${t} くれる ？` : s; }
    return s;
  }
  function relayOf(cmd, l, who) {
    const s = String(cmd || '').trim(), w = who || plain(MERTXT.name('noa', l), l);
    if (l === 'es') { const { v, rest } = split(s), vi = vinfo(v); const sb = vi ? inf(vi.id, { tense: 'pres', mood: 'subj', person: 2, number: 's' }) : ''; return sb ? `${w} dice que ${sb}${rest ? ' ' + rest : ''}.` : s; }
    if (l === 'pt') { const { v, rest } = split(s), vi = vinfo(v); const lem = vi && vi.lemma ? String(vi.lemma).replace(/^pt:/, '') : ''; return lem ? `A ${w} disse pra você ${lem}${rest ? ' ' + rest : ''}.` : s; }
    if (l === 'de') { const { v, rest } = split(s), vi = vinfo(v); const lem = vi && vi.lemma ? String(vi.lemma).replace(/^de:/, '') : ''; return lem ? `${w} sagt, du sollst ${rest ? rest + ' ' : ''}${lem}.` : s; }
    if (l === 'zh') return `${w} 让 你 ${s.replace(/[!！。]+$/, '').trim()} 。`;
    if (l === 'ja') return `${w} が ${s.replace(/[!！。]+$/, '').trim()} って 。`;
    return s;
  }
  // ------------------------------------------------------------ the answers to its questions (phase 2): advice for the Curalotodo, the truth
  // about a rumor for the Teléfono. TALK understands it first; then the structure (MERTXT.structCheck) and, for a rumor, which way it says it
  // (MERTXT.BOSS[lang]: the rumors' words, a negation's words). A sentence the battle reads as a command is a command, not an answer.
  function answer(kind, ask, text, l) {
    const t = String(text || '').trim(); if (!t) return null;
    let j = null; try { j = TALK.judge(t, { any: true }, { band: 4, bridge: false }); } catch (e) { j = null; }
    if (!j || !j.understood) return null;
    const BQ = (MERTXT.BOSS || {})[l] || {}, errors = [], soft = [];
    let canon = t, tip = '', wrong = false;
    if (kind === 'din_cura') {
      const v = MERTXT.structCheck('adv', t, l);
      if (v && v.sev === 'err') { errors.push({ kind: 'dinAnsMood' }); if (v.fixed) canon = v.fixed; tip = v.tip || (MERTXT.NEED_TIP.advice || {})[l] || ''; }
      else if (v && v.sev === 'miss') { errors.push({ kind: 'dinAnsPlain' }); tip = (MERTXT.NEED_TIP.advice || {})[l] || ''; }
      else if (v && v.sev === 'note') soft.push('dinTense');
    } else if (kind === 'din_ahuy') {
      // (its question's topic must be there: the birds, or the early bloom; then a cause, MERTXT.NEED.cause: in German, a «weil» clause
      // ends with its verb)
      const words = BQ[ask] || []; let met = false;
      try { const m = TALK.judge(t, { lemmas: words }, { band: 4, bridge: false }); met = !!(m && m.understood && m.met); } catch (e) { met = false; }
      if (!met) return null;
      let v = null; try { v = ((MERTXT.NEED.cause || {})[l] || (() => null))(t); } catch (e) { v = null; }
      if (v && v.sev === 'err') { errors.push({ kind: 'dinAnsOrder' }); if (v.fixed) canon = v.fixed; tip = v.tip || (MERTXT.NEED_TIP.cause || {})[l] || ''; }
      else if (v && v.sev === 'miss') { errors.push({ kind: 'dinAnsPlain' }); tip = (MERTXT.NEED_TIP.cause || {})[l] || (MERTXT.NEED_TIP.cause || {}).es || ''; }
    } else if (kind === 'din_tel') {
      // (its topic must be there: the contagion, or March)
      const words = BQ[ask] || []; let met = false;
      try { const m = TALK.judge(t, { lemmas: words }, { band: 4, bridge: false }); met = !!(m && m.understood && m.met); } catch (e) { met = false; }
      if (!met) return null;
      const truth = ask === 'r2';           // (the contagion is false; March is true)
      const d = MERTXT.structCheck('doubt', t, l), f = MERTXT.structCheck('fact', t, l);
      const denies = d === null || (d && d.sev !== 'miss') || (BQ.neg && BQ.neg.test(t + ' ' + (isCl(l) && typeof CJK !== 'undefined' ? CJK.canon(t, l) : '')));
      const affirms = !denies && (f === null || (f && f.sev !== 'miss'));
      if (truth ? denies : affirms || (!denies && !affirms)) { wrong = true; errors.push({ kind: 'dinWrong' }); tip = tipOf('tel.tip1', l); }
      else if (truth) {
        if (f && f.sev === 'err') { errors.push({ kind: 'dinAnsMood' }); if (f.fixed) canon = f.fixed; tip = f.tip || (MERTXT.NEED_TIP.fact || {})[l] || ''; }
        else if (f && f.sev === 'miss') { errors.push({ kind: 'dinAnsPlain' }); tip = (MERTXT.NEED_TIP.fact || {})[l] || ''; }
      } else {
        // (the false one: «No es cierto que sea…» is the structure; «Es cierto que no es…», a fact in the indicative, is right too)
        if (d && d.sev === 'err') { errors.push({ kind: 'dinAnsMood' }); if (d.fixed) canon = d.fixed; tip = d.tip || (MERTXT.NEED_TIP.doubt || {})[l] || ''; }
        else if (d && d.sev === 'miss' && f !== null) { errors.push({ kind: 'dinAnsPlain' }); tip = (MERTXT.NEED_TIP.doubt || {})[l] || ''; }
      }
    } else if (kind === 'din_orador') {
      // (wave 3b: its argument's topic must be there; then a concession, MERTXT.NEED.conc: in German, an «obwohl» clause ends with its verb)
      const words = BQ[ask] || []; let met = false;
      try { const m = TALK.judge(t, { lemmas: words }, { band: 4, bridge: false }); met = !!(m && m.understood && m.met); } catch (e) { met = false; }
      if (!met) return null;
      let v = null; try { v = ((MERTXT.NEED.conc || {})[l] || (() => null))(t); } catch (e) { v = null; }
      if (v && v.sev === 'err') { errors.push({ kind: l === 'de' ? 'dinAnsOrder' : 'dinAnsMood' }); if (v.fixed) canon = v.fixed; tip = v.tip || (MERTXT.NEED_TIP.conc || {})[l] || ''; }
      else if (v && v.sev === 'miss') { errors.push({ kind: 'dinAnsPlain' }); tip = (MERTXT.NEED_TIP.conc || {})[l] || (MERTXT.NEED_TIP.conc || {}).es || ''; }
    } else if (kind === 'din_tormenta') {
      // (wave 3b: the bird. Any kind answer it understands counts; its call's words make it an S, otherwise an A with a nudge)
      const words = BQ[ask] || []; let met = false;
      try { const m = TALK.judge(t, { lemmas: words }, { band: 4, bridge: false }); met = !!(m && m.understood && m.met); } catch (e) { met = false; }
      if (!met) { soft.push('dinBirdOff'); tip = tipOf('bird.tipOff', l); }
    }
    const letter = wrong ? 'C' : errors.length ? 'B' : soft.length ? 'A' : 'S';
    return { letter, errors, soft, canon, wrong, tip };
  }
  // ------------------------------------------------------------ the fight
  const boss = () => { const c = FX.cur; return c && c.f && c.f.alive ? c.f : null; };
  const L0 = () => BG().lang || 'es';
  async function sayBoss(k, dur = 3.2) { const f = boss() || (FX.cur && FX.cur.f); if (!f || !_.flow) return; const x = line(k, L0()); try { _.flow.say(f, x.t, { cls: 'foe shout boss', en: x.en, dur }); } catch (e) { /* */ } await _.flow.wait(Math.min(2.4, dur * 0.7)); }
  function tip(k) { try { _.UI.tip(esc(tipOf(k, L0()))); } catch (e) { /* */ } }
  // the hoarse phase: its noise leaves (each hops off, calmed), it stops attacking
  async function toPhase2() {
    const c = FX.cur, F = _.flow, G0 = BG(); if (!c || !F) return;
    c.phase = 2; c.f.dinQuiet = true;
    for (const x of G0.foes || []) {
      if (x === c.f || !x.alive || x.gone) continue;
      x.alive = false; x.calmed = true;
      try { _.UI.labelRemove(x); _.UI.tagRemove('pos:' + x.id); } catch (e) { /* */ }
      F.tween(x, { x: x.x + 9, y: 1.2, sx: 0.4, sy: 0.4 }, 0.8, 'in').then(() => { x.hidden = true; x.gone = true; });
    }
    F.refreshLabels();
    try { F.ST.shot('focus', F.A.mimo, c.f, { up: 1.0, dist: 10 }); } catch (e) { /* */ }
    await F.wait(0.6);
  }
  // a command it won't take: Mimo goes, and it bounces off (no harm; battle/flow.js's own bounce is the colonel's cape, so this is ours,
  // a clause's tacRun). The first time, the boss says why.
  async function bounceRun(c) {
    const F = _.flow, f = c.target, cur = FX.cur; if (!F || !f) return;
    try {
      F.setMood(F.A.mimo, 'go'); F.turnTo(F.A.mimo, F.yawTo(F.A.mimo, f.x, f.z), 0.1);
      await F.tween(F.A.mimo, { lean: 0.35 }, 0.14, 'in');
      const p = F.ST.worldOf(f, 'mid');
      try { F.ST.S.fx.puff(p.x, p.y, p.z, 8, 0.2, '#e8f4ff'); F.ST.shake(0.2, 0.25); } catch (e) { /* */ }
      F.UI.pop(p.clone().add(new THREE.Vector3(0.45, 0.35, 0)), c.tacSub || 'BOUNCE!', F.G.t, { color: '#f1e3b0', size: 32, dx: 0.25 });
      F.showGrade(f); F.squashFoe(f, 1.06, 0.96); F.setMood(F.A.mimo, 'confused', 1.2);
      F.tween(F.A.mimo, { lean: 0 }, 0.3, 'back');
      if (cur && !cur.bounceTold) { cur.bounceTold = true; await sayBoss(cur.kind === 'din_cura' ? (cur.phase >= 2 ? 'cura.huh' : 'cura.bounce') : cur.kind === 'din_ahuy' ? (cur.phase >= 2 ? 'ahuy.huh' : 'ahuy.bounce') : cur.kind === 'din_orador' ? 'orador.huh' : cur.kind === 'din_tormenta' ? 'bird.huh' : 'tel.garble', 2.2); }
    } catch (e) { console.error('[merboss] bounce', e); }
    await F.wait(0.3);
  }
  const ASKS = { din_cura: [['throat', 'cura.hoarse', 'cura.tip2', 'cura.m1'], ['sleep', 'cura.hoarse2', 'cura.tip3', 'cura.m2']], din_tel: [['r1', 'tel.r1', 'tel.tip1', 'tel.m1'], ['r2', 'tel.r2', 'tel.tip1', 'tel.m2']],
    din_ahuy: [['a1', 'ahuy.q1', 'ahuy.tip1', 'ahuy.m1'], ['a2', 'ahuy.q2', 'ahuy.tip2', 'ahuy.m2']],
    din_orador: [['o1', 'orador.q1', 'orador.tip1', 'orador.m1'], ['o2', 'orador.q2', 'orador.tip2', 'orador.m2']],
    din_tormenta: [['b1', 'bird.q1', 'bird.tip1', 'bird.m1'], ['b2', 'bird.q2', 'bird.tip2', 'bird.m2'], ['b3', 'bird.q3', 'bird.tip3', 'bird.m3']] };
  // (wave 3b) the storm's voices, one per turn, in turn; which structure a command was said in (mer_noise.js frameOf's frame and din)
  const VOICES = ['ask', 'adv', 'said', 'purp', 'conc'];
  function voiceOf(r) {
    const fr = r.dinFr || {}, base = String(r.frame || 'imp').split('+').pop().split(':')[0], k = String(fr.kind || '');
    return { ask: ['ask', 'need', 'pol', 'help'].includes(base) ? 'ask' : null, adv: /^adv/.test(k) ? k : null, said: /^said/.test(k) ? k : null, purp: fr.purp || null, conc: fr.conc || null };
  }
  const inVoice = (ex, v, l) => (v === 'ask' ? askOf(ex, l) : v === 'adv' ? adviceOf(ex, l) : v === 'said' ? relayOf(ex, l) : v === 'purp' ? purposeOf(ex, l) : v === 'conc' ? concedeOf(ex, l) : ex);
  const askNow = () => { const c = FX.cur; return c && c.phase === 2 ? (ASKS[c.kind] || [])[c.answered] || null : null; };
  // the answer, in the box: a whole-turn sentence (battle/tactics.js 'tac': graded by gradeOf from its slips, carried out by tacPerform)
  function answerResult(text, a, ask) {
    const l = L0(), c = FX.cur;
    let key = ''; try { key = _.P.tokenize(text).map(t => t.n).join(' '); } catch (e) { key = text; }
    const what = c.kind === 'din_cura' ? 'advice for its ' + (ask[0] === 'throat' ? 'throat' : 'sleep') : c.kind === 'din_ahuy' ? 'the cause: ' + (ask[0] === 'a1' ? 'why the birds left' : 'why it all bloomed early')
      : c.kind === 'din_orador' ? 'concede and counter: ' + (ask[0] === 'o1' ? 'the birds’ noise' : 'nobody has time') : c.kind === 'din_tormenta' ? 'a kind answer' : 'the truth about the rumor';
    const need = (ASKS[c.kind] || []).length || 2;
    return { ok: true, kind: 'tac', tac: 'din', raw: text, canon: a.canon, errors: a.errors, fixes: [], soft: a.soft, clauses: [], words: [], untaught: [], patterns: ['din-answer'], key,
      recast: a.canon !== text, tacPreview: a.wrong ? `${what} <span class="warn">that’s the rumor, not the facts</span>` : `${what} <span class="bonus">it’s listening</span>`,
      tacPerform: async r => {
        const F = _.flow, f = c.f;
        if (r.recast) { try { F.say(F.A.mimo, _.P.recastHTML(r.canon, r.raw, esc), { html: true, cls: 'mimo', dur: 2.8 }); } catch (e) { /* */ } await F.wait(1.1); }
        try { F.showGrade(f); } catch (e) { /* */ }
        if (a.wrong) {
          await sayBoss('tel.wrong', 2.4); f.dinLoud = Math.min(3, (f.dinLoud || 0) + 1);
          if (a.tip) try { _.UI.tip(esc(a.tip)); } catch (e) { /* */ }
          return;
        }
        c.answered++;
        try { F.ST.S.fx.sparkle(f.x, 2, f.z, 24, ['#fff3a0', '#7ff7ea', '#ffffff']); F.ST.star(F.ST.worldOf(f, 'top'), '#fff3a0', 1.4); } catch (e) { /* */ }
        if (c.answered >= need) {
          c.phase = 3; await sayBoss(c.kind === 'din_cura' ? 'cura.calm' : c.kind === 'din_ahuy' ? 'ahuy.calm' : c.kind === 'din_orador' ? 'orador.calm' : c.kind === 'din_tormenta' ? 'bird.calm' : 'tel.calm', 3.6);
          F.hurtFoe(f, f.hp); F.refreshLabels();
          if (f.hp <= 0) await F.defeat(f);
          return;
        }
        const to = Math.ceil(f.maxHp * floorK()); if (f.hp > to) F.hurtFoe(f, f.hp - to);
        F.refreshLabels();
        await sayBoss(c.kind === 'din_cura' ? 'cura.better' : c.kind === 'din_ahuy' ? 'ahuy.better' : c.kind === 'din_orador' ? 'orador.better' : c.kind === 'din_tormenta' ? 'bird.better' : 'tel.better', 2.6);
        if (a.tip) try { _.UI.tip(esc(a.tip)); } catch (e) { /* */ }
      } };
  }
  const RULE = {
    begin(opts) {
      const spec = (opts && opts.foes || []).find(f => f && BOSS.includes(String(f.kind)));
      FX.cur = spec ? { kind: String(spec.kind), phase: 1, answered: 0, f: null, told: false, turn: 0 } : null;
    },
    judge(r) {
      const c = FX.cur; if (!c) return;
      const fr = r.dinFr || {}, k = fr.kind || '';
      for (const cl of r.clauses || []) {
        if (!cl.target || cl.target.species !== c.kind) continue;
        if (c.phase >= 2) { cl.tacRun = bounceRun; cl.dinBounce = true; cl.tacSub = c.kind === 'din_cura' ? 'IT’S HOARSE: ADVICE' : c.kind === 'din_ahuy' ? 'IT ASKS WHY: ANSWER' : c.kind === 'din_orador' ? 'IT ARGUES: ANSWER' : c.kind === 'din_tormenta' ? 'MIMO WON’T ATTACK IT' : 'ANSWER THE RUMOR'; continue; }
        if (c.kind === 'din_cura') {
          if (k === 'adv') { cl.tacMult = (cl.tacMult || 1) * 2; cl.tacSub = 'GOOD ADVICE ×2'; }
          else if (k === 'advInd') { cl.tacSub = 'ADVICE (MOOD SLIP)'; }
          else if (k === 'advN') { cl.errors.push({ kind: 'dinPlain' }); cl.tacSub = 'ADVICE ×1'; }
          else { cl.tacRun = bounceRun; cl.dinBounce = true; cl.tacSub = 'ORDERS BOUNCE'; }
        } else if (c.kind === 'din_ahuy') {
          // (wave 3a: an order with a purpose; mer_noise.js frameOf: din.purp)
          const pk = fr.purp || '';
          if (pk === 'purp') { cl.tacMult = (cl.tacMult || 1) * 2; cl.tacSub = 'WITH A REASON ×2'; }
          else if (pk === 'purpInd') { cl.tacSub = 'A REASON (MOOD SLIP)'; }
          else if (pk === 'purpN') { cl.errors.push({ kind: 'dinPlainP' }); cl.tacSub = 'A REASON ×1'; }
          else { cl.tacRun = bounceRun; cl.dinBounce = true; cl.tacSub = 'NO REASON: IT WON’T MOVE'; }
        } else if (c.kind === 'din_orador') {
          // (wave 3b: conceding first; mer_noise.js frameOf: din.conc)
          const ck = fr.conc || '';
          if (ck === 'conc') { cl.tacMult = (cl.tacMult || 1) * 2; cl.tacSub = 'CONCEDED FIRST ×2'; c.hit2 = true; }
          else if (ck === 'concInd') { cl.tacSub = 'A CONCESSION (MOOD SLIP)'; }
          else if (ck === 'concN') { cl.errors.push({ kind: 'dinPlainC' }); cl.tacSub = 'A CONCESSION ×1'; }
          else { cl.tacMult = (cl.tacMult || 1) * 0.5; cl.tacSub = 'TALKED OVER ½'; c.over = true; }
        } else if (c.kind === 'din_tormenta') {
          // (wave 3b: this turn's voice; any other way of saying it lands as usual)
          const got = voiceOf(r)[c.voice || 'ask'];
          if (got && !/(Ind|N)$/.test(got)) { cl.tacMult = (cl.tacMult || 1) * 2; cl.tacSub = 'IN ITS VOICE ×2'; c.hit2 = true; }
          else if (got && /Ind$/.test(got)) cl.tacSub = 'ITS VOICE (MOOD SLIP)';
          else if (got) cl.tacSub = 'ITS VOICE ×1';
        } else {
          if (k === 'said') { cl.tacMult = (cl.tacMult || 1) * 2; cl.tacSub = 'PASSED ON ×2'; if (fr.soft === 'tense') (cl.soft = cl.soft || []).push('dinTense'); }
          else if (k === 'saidInd') { cl.tacSub = 'PASSED ON (MOOD SLIP)'; }
          else if (k === 'saidN') { cl.errors.push({ kind: 'dinQuote' }); cl.tacSub = 'QUOTED ×1'; }
          else { cl.tacMult = (cl.tacMult || 1) * 0.5; cl.tacSub = 'GARBLED ½'; }
        }
      }
    },
    parse(text, ctx, parse0, self) {
      const c = FX.cur, ask = askNow(); if (!c || !ask) return null;
      // (a command the battle reads, plain or in a frame, «te recomiendo que golpees…», is a command: it bounces off a hoarse boss)
      let r0 = null; try { const fr = DIN.rule.frameOf(String(text), L0(), BG().L); r0 = parse0.call(self, fr.text, ctx); } catch (e) { r0 = null; }
      if (r0 && r0.ok !== false && r0.kind === 'command' && (r0.clauses || []).length) return null;
      // (an order at one that's gone, «Du solltest den Gelben schieben!» once the sneezes have left, is still an order: «Where?», never
      // advice for its throat)
      if (r0 && r0.ok === false && r0.reason === 'none') return null;
      const a = answer(c.kind, ask[0], text, L0()); if (!a) return null;
      return answerResult(String(text), a, ask);
    },
    async turn() {
      const c = FX.cur; if (!c) return;
      const G0 = BG(); c.turn++;
      if (!c.f) c.f = (G0.foes || []).find(f => f.species === c.kind) || null;
      if (!c.f) return;
      if (c.turn === 1 && c.kind !== 'din_tormenta') tip(c.kind === 'din_cura' ? 'cura.tip' : c.kind === 'din_ahuy' ? 'ahuy.tip' : c.kind === 'din_orador' ? 'orador.tip' : 'tel.tip');
      if (c.phase === 1 && c.f.alive && c.f.hp <= Math.ceil(c.f.maxHp * 0.5)) {
        await toPhase2();
        if (c.kind === 'din_ahuy') await sayBoss('ahuy.quiet', 3.0);
        if (c.kind === 'din_orador') await sayBoss('orador.quiet', 3.0);
        // (the storm thins out: the bird in its middle, its own little song)
        if (c.kind === 'din_tormenta') { try { if (Sound.songs && Sound.songs.includes('mer_bird')) Sound.setSong('mer_bird'); } catch (e) { /* */ } await sayBoss('tor.clear', 3.0); }
      }
      // (wave 3b) the storm's voice for this turn, said out loud, and the tip for it
      if (c.kind === 'din_tormenta' && c.phase === 1) {
        c.voice = VOICES[(c.turn - 1) % VOICES.length];
        // (the rung's example again, in this turn's voice)
        try { if (DIN.FX && DIN.FX.rungRaw) _.UI.rung(DIN.FX.rungRaw); } catch (e) { /* */ }
        await sayBoss('tor.v.' + c.voice, 2.6);
        try { _.UI.tip(esc((c.turn === 1 ? tipOf('tor.tip', L0()) + ' ' : '') + tipOf('tor.tipV.' + c.voice, L0()))); } catch (e) { /* */ }
      }
      const ask = askNow();
      if (ask) {
        await sayBoss(ask[1], 3.4);
        tip(ask[2]);
        try { const m = MERTXT.line(ask[3], L0()); _.UI.rung(`Answer it · <b>«${esc(plain(m.t, L0()))}»</b>`); } catch (e) { /* */ }
      }
    },
    preview(html, r) {
      const c = FX.cur; if (!c) return html;
      const atBoss = r && r.kind === 'command' && (r.clauses || []).some(cl => cl.target && cl.target.species === c.kind);
      if (atBoss && (r.clauses || []).some(cl => cl.dinBounce)) html += ` <span class="warn">· ${c.phase >= 2 ? (c.kind === 'din_cura' ? 'it’s hoarse: give it advice for what’s wrong, not an order' : c.kind === 'din_ahuy' ? 'it asks why: answer with a cause, not an order' : c.kind === 'din_orador' ? 'it argues: concede, then counter, not an order' : c.kind === 'din_tormenta' ? 'Mimo won’t attack the bird: answer it kindly' : 'answer the rumor: true or not?') : c.kind === 'din_ahuy' ? 'it won’t move without a reason: add a purpose, ' + esc(MERTXT.q('{purpEx}', L0())) : 'orders bounce off it: say it as advice, ' + esc(MERTXT.q('{adviceEx}', L0()))}</span>`;
      if (c.kind === 'din_tel' && c.phase === 1 && atBoss && !/^said/.test((r.dinFr || {}).kind || '')) html += ` <span class="warn">· garbled ½: pass it on, ${esc(MERTXT.q('{msgEx}', L0()))}</span>`;
      // (wave 3b)
      if (c.kind === 'din_orador' && c.phase === 1 && atBoss && !(r.dinFr || {}).conc) html += ` <span class="warn">· talked over ½: concede first, ${esc(MERTXT.q('{concEx}', L0()))}</span>`;
      if (c.kind === 'din_tormenta' && c.phase === 1 && atBoss) { const got = voiceOf(r)[c.voice || 'ask']; html += got && !/(Ind|N)$/.test(got) ? ' <span class="bonus">· in its voice ×2</span>' : ` <span class="warn">· say it in this turn’s voice for ×2</span>`; }
      return html;
    },
    rung(html) {
      const c = FX.cur; if (!c || c.phase >= 2) return html;
      return String(html).replace(/«([^»]+)»/, (all, ex) => `«${esc(c.kind === 'din_cura' ? adviceOf(ex, L0()) : c.kind === 'din_ahuy' ? purposeOf(ex, L0()) : c.kind === 'din_orador' ? concedeOf(ex, L0()) : c.kind === 'din_tormenta' ? inVoice(ex, c.voice || 'ask', L0()) : relayOf(ex, L0()))}»`);
    },
    // (wave 3b) after their turn: the first time it talks over you, it says so; the first ×2, it feels it
    async after() {
      const c = FX.cur; if (!c || c.phase >= 2) return;
      if (c.over && !c.overTold && c.kind === 'din_orador') { c.overTold = true; await sayBoss('orador.over', 2.2); }
      if (c.hit2 && !c.hit2Told && (c.kind === 'din_orador' || c.kind === 'din_tormenta')) { c.hit2Told = true; await sayBoss(c.kind === 'din_orador' ? 'orador.ouch' : 'tor.ouch', 2.2); }
      c.over = false; c.hit2 = false;
    },
  };
  // the floors (the plug-in seam: setup and floor only; battleMain runs the fight)
  for (const k of BOSS) {
    _.plugins = _.plugins || {};
    if (!_.plugins[k]) _.plugins[k] = {
      setup(K) { const f = (K.G.foes || []).find(x => x.species === k); if (FX.cur && FX.cur.kind === k) FX.cur.f = f || null; if (f) f.isBoss = true; },
      floor(f) { const c = FX.cur; return c && f && f.species === c.kind ? Math.ceil((f.maxHp || 0) * floorK()) : 0; },
    };
  }
  DIN.ext(RULE);
  merge();
  // ------------------------------------------------------------ tests (no fight needed): the answers read right, both scripts in zh / ja
  // MERTXT.BOSSTESTS[lang] = [[kind, ask, text, letter]]
  function tests(l) {
    const out = { pass: 0, fail: 0, fails: [] }, was = typeof LEX !== 'undefined' ? LEX.lang : null, cj = isCl(l) && typeof CJK !== 'undefined';
    try {
      if (typeof LEX !== 'undefined') LEX.lang = l;
      for (const [kind, ask, t, want] of ((MERTXT.BOSSTESTS || {})[l] || [])) for (const form of cj ? ['chars', 'roman'] : ['plain']) {
        const txt = form === 'roman' ? CJK.roman(t, { lang: l }) : cj ? CJK.chars(t, { lang: l }) : t;
        let a = null; try { a = answer(kind, ask, txt, l); } catch (e) { a = { letter: 'ERR ' + e.message }; }
        const got = a ? a.letter : 'null';
        if (got === want) out.pass++; else { out.fail++; out.fails.push(`${l} ${kind}.${ask} (${form}) → ${got}, want ${want}: «${txt}»`); }
      }
    } finally { if (typeof LEX !== 'undefined' && was) LEX.lang = was; }
    return out;
  }
  return { FX, RULE, adviceOf, relayOf, purposeOf, concedeOf, askOf, answer, tests, ASKS, VOICES, voiceOf, floorK };
})();
