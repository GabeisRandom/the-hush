'use strict';
// Grammar moves in battle (zh / ja; DESIGN.md §21.35 wave 2, G). A grammar point learned at the script school (js/gram.js: the row G
// in Teacher Lin's / Mori-sensei's list) that has a natural use in a fight becomes a skill on Bruno's board (tactics_yard.js): it
// unlocks once the point is learned (GRAM.learned), Bruno shows it (the demonstration: the sentence whole, its marked words glossed),
// and a practice fight with focus 'tac:<key>' turns it on, like the other skills. zh / ja games only (the board's list, T.KEYS,
// adds them only there).
//   zh  Zr  result complements (res_comp): 打倒 · 打飞 · 踢倒 · 踢飞 · 推开 · 打败 (and the parser's own 推倒 / 推翻) + a foe, or
//           把 + who + V-result: the foe falls over and loses its next action. A boss just takes the hit.
//       Zd  V得 + how (de_how): a cheer, then the command: «打得好！再打蓝色的！», «跳得真高！跳到红色的身上！»: that command's
//           first hit is a critical one (×2). 的 / 地 for 得, typed in characters, is a slip, and no crit.
//       Zq  direction complements (dir_comp): 跳过去 · 跑过去 · 冲过去 · 绕过去 + a command: Mimo dodges the next attack;
//           跳上去 · 跳起来 + a command: it reaches one up high (a hit or a push at a flier becomes a leap at it).
//           过来 / 上来 (toward you) is a slip.
//       Zb  把 + who + 推 / 踢 / 打 + 到 + where (水里 · 河里 · 湖里 · 远处 · 外面 · 那边 · 草丛里): a foe worn to half or less is
//           sent off, out of the fight; a fresher one, or a boss, is shoved ×2. «到 + where» without 把 is a slip.
//           (It builds on the parser's own 把…推倒: «把红色的推到水里» used to read as 推倒 with a spelling slip.)
//   ja  Jm  〜てみて (te_miru): 叩いてみて！ a try: a critical hit (×2) half the time, a miss now and then (15%).
//       Js  〜てしまえ / 〜ちゃえ (te_shimau): 倒しちゃえ！ 倒してしまえ！ a finisher: ×2 on a foe worn to half or less.
//       Jn  〜ながら (nagara): よけながら叩いて！ the hit, and the foe's next attack misses. よけるながら / よけてながら: a slip.
//       Jo  〜ておいて (te_oku): 石を拾っておいて！ a whole turn to get ready (no hit); the next hit or throw is ×2.
//       (causative, 〜させる, is left out: in a fight you tell Mimo itself what to do, with a te-form request, so «make or let
//       someone do it» has no natural place in a command. It stays a school lesson.)
// Off in the time realms' fights (their own grammar of tenses: battle/timebattle.js).
// The rules: a sentence without a move's marker parses exactly as before (the wrapper hands it straight on; the moves' extra words
// live only in a copy of the battle's lexicon, used for the one parse that has a marker). Markers are read in characters and in
// pinyin / rōmaji (CJK.typed: characters must be the marker's own; in letters, a typed tone that isn't the marker's means it isn't
// the marker). A wrong form is the battle's usual slip with a «why» (L.slip / L.why). Moves stack inside chains (Y: chain.js's
// crits multiply them; a broken chain lands nothing, a move neither). The pop over the hit and the grade pill's ✦ say what landed.
// es / pt / de: nothing changes.
// Keys: Zr Zd Zq Zb (zh) and Jm Js Jn Jo (ja): a practice focus is 'tac:' + one capital and one small letter (flow.js).
// Tests: BATTLE._.gram: check() → [] (every notation string valid), regress(list) (ordinary commands parse exactly as before, with
// every move on), analyze(text, ctx), last (the last moves judged), MV, KEYS. T.force = 'Zr Zd …' turns moves on; G.auto.miru =
// 'crit' | 'miss' | 'plain' fixes the try's roll.
(() => {
  const B = window.BATTLE, _ = B && B._;
  if (!_ || !_.P || !_.tac || !_.tac.h || !_.UI || !_.CJP) return;
  const P = _.P, T = _.tac, H = T.h, X = () => _.flow;
  const CJ = () => (typeof CJK !== 'undefined' ? CJK : null);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gameOf = () => (_.RW && _.RW.game) || (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const langNow = () => {
    const x = X(); if (x && x.G && x.G.running && x.G.lang) return x.G.lang;
    const g = gameOf(); return (g && g.state && g.state.lang) || (typeof LEX !== 'undefined' && LEX.lang) || '';
  };
  const plain = (src, l) => { const C = CJ(); try { return C ? C.plain(String(src), { lang: l || langNow(), cap: false }) : String(src); } catch (e) { return String(src); } };

  // ------------------------------------------------------------ the moves
  const MV = {
    Zr: { l: 'zh', point: 'res_comp', mark: '[结果|jié guǒ]', name: 'Knock them down (结果补语)', pointEn: '结果补语 (result complements)', rung: 'a result: knock it down' },
    Zd: { l: 'zh', point: 'de_how', mark: '[得|de]', name: 'Cheer with 得 (打得好!)', pointEn: '得 + how (打得好)', rung: 'a cheer with 得, then a command' },
    Zq: { l: 'zh', point: 'dir_comp', mark: '[过去|guò qù]', name: 'Directions (跳过去, 跳上去)', pointEn: '趋向补语 (direction complements)', rung: 'a direction, then a command' },
    Zb: { l: 'zh', point: 'ba', mark: '[把|bǎ]', name: '把: push it far away', pointEn: '把 (把它推到…)', rung: '把 + who + 推到 + where' },
    Jm: { l: 'ja', point: 'te_miru', mark: 'てみて', name: 'Give it a try (〜てみて)', pointEn: '〜てみる', rung: 'a try: 〜てみて' },
    Js: { l: 'ja', point: 'te_shimau', mark: 'ちゃえ', name: 'Finish it off (〜ちゃえ)', pointEn: '〜てしまう / 〜ちゃう', rung: 'finish it: 〜ちゃえ / 〜てしまえ' },
    Jn: { l: 'ja', point: 'nagara', mark: 'ながら', name: 'At the same time (〜ながら)', pointEn: '〜ながら', rung: 'two at once: 〜ながら' },
    Jo: { l: 'ja', point: 'te_oku', mark: 'ておく', name: 'Get ready (〜ておいて)', pointEn: '〜ておく', rung: 'get ready: 〜ておいて' },
  };
  const KEYS = Object.keys(MV);
  const keysOf = l => KEYS.filter(k => MV[k].l === l);
  // (off in the time realms' fights: they have their own grammar of tenses, battle/timebattle.js)
  const realm = () => { try { return !!(_.tense && _.tense.realm && _.tense.realm()); } catch (e) { return false; } };
  const on = k => { try { return !realm() && !!T.on(k); } catch (e) { return false; } };
  const gramOn = () => typeof GRAM !== 'undefined' && GRAM && typeof GRAM.learned === 'function';
  const learnedPoint = k => { const m = MV[k]; try { return gramOn() && !!GRAM.learned(m.point, m.l); } catch (e) { return false; } };
  // «结果补语 at Teacher Lin’s (the lesson «看见·听懂·找到»)»: the term, and the school's own lesson title once there is one
  const TERM = { Zr: '结果补语', Zd: '得 + how', Zq: '趋向补语', Zb: '把', Jm: '〜てみる', Js: '〜てしまう', Jn: '〜ながら', Jo: '〜ておく' };
  const pointName = k => {
    const m = MV[k];
    let t = '';
    try { const p = gramOn() && GRAM.point ? GRAM.point(m.point, m.l) : null; if (p && p.title) t = plain(p.title, m.l); } catch (e) { t = ''; }
    const same = (x, y) => String(x).replace(/～/g, '〜').replace(/\s+/g, '') === String(y).replace(/～/g, '〜').replace(/\s+/g, '');
    return `${TERM[k]} at ${teacher(m.l)}’s${t && !same(t, TERM[k]) ? ` (the lesson «${t}»)` : ''}`;
  };
  const teacher = l => (l === 'ja' ? 'Mori-sensei' : 'Teacher Lin');
  // the pop over a hit: «GRAMMAR · 得 · CRIT ×2» (the marker in the mode's own writing)
  const tag = (k, tail, mark) => `GRAMMAR · ${plain(mark || MV[k].mark, MV[k].l)}${tail ? ' · ' + tail : ''}`;
  const UP = '[上去|shàng qù]';

  // ------------------------------------------------------------ Bruno's board: the skills, zh / ja games only, unlocked by the school
  const ex = s => plain(s);
  const SUB = {
    Zr: () => `${ex('[打倒|dǎ dǎo]')} · ${ex('[踢飞|tī fēi]')} · ${ex('[推开|tuī kāi]')} + a foe: it falls and loses its next turn`,
    Zd: () => `«${ex('[打|dǎ] [得|de] [好|hǎo] ！ [再|zài] [打|dǎ] [蓝色|lán sè] [的|de] ！')}»: a cheer, then a command: that hit is a critical one`,
    Zq: () => `«${ex('[跳|tiào] [过去|guò qù]')}» + a command: it dodges the next attack · «${ex('[跳|tiào] [上去|shàng qù]')}»: it reaches one up high`,
    Zb: () => `«${ex('[把|bǎ] [它|tā] [推|tuī] [到|dào] [远处|yuǎn chù]')}»: a worn-out foe is sent off, a fresher one shoved ×2`,
    Jm: () => `«${ex('[叩|たた]いて みて')}»: more critical hits, and a miss now and then`,
    Js: () => `«${ex('[倒|たお]しちゃえ')}» / «${ex('[倒|たお]して しまえ')}»: ×2 on a worn-out foe`,
    Jn: () => `«${ex('よけ ながら [叩|たた]いて')}»: a hit that also dodges the next attack`,
    Jo: () => `«${ex('[石|いし] を [拾|ひろ]って おいて')}»: a turn to get ready, then the next hit is ×2`,
  };
  for (const k of KEYS) {
    T.INFO[k] = {
      get name() { return MV[k].name; },
      get sub() { return SUB[k](); },
      get wait() { return `when you learn ${pointName(k)}`; },
    };
  }
  // (the board lists the skills of the game's language: these only in zh / ja games)
  let baseKeys = T.KEYS;
  try {
    Object.defineProperty(T, 'KEYS', {
      configurable: true, enumerable: true,
      get() { const mine = keysOf(langNow()); return mine.length ? baseKeys.concat(mine) : baseKeys; },
      set(v) { if (Array.isArray(v)) baseKeys = v; },
    });
  } catch (e) { console.error('[gram moves] keys', e); }
  const un0 = T.unlocked;
  T.unlocked = k => {
    if (!MV[k]) return un0(k);
    if (T.force != null) return T.force.includes(k);
    return langNow() === MV[k].l && learnedPoint(k);
  };

  // ------------------------------------------------------------ the markers: words, phrases, the lexicon's extra entries
  // zh: verb + result (a whole verb in the lexicon copy: the parser reads it as that verb with its result, like 推倒)
  const RES = { hit: ['[打倒|dǎ dǎo]', '[打飞|dǎ fēi]', '[踢倒|tī dǎo]', '[踢飞|tī fēi]', '[打败|dǎ bài]', '[揍倒|zòu dǎo]'], push: ['[推开|tuī kāi]'] };
  const RES_OLD = ['[推倒|tuī dǎo]', '[推翻|tuī fān]'];
  const PLACES = ['[水里|shuǐ lǐ]', '[河里|hé lǐ]', '[湖里|hú lǐ]', '[远处|yuǎn chù]', '[外面|wài miàn]', '[那边|nà biān]', '[草丛里|cǎo cóng lǐ]'];
  const WET = new Set(['[水里|shuǐ lǐ]', '[河里|hé lǐ]', '[湖里|hú lǐ]']);
  const BA = { push: PLACES.map(p => `[推|tuī] [到|dào] ${p}`), hit: PLACES.flatMap(p => [`[踢|tī] [到|dào] ${p}`, `[打|dǎ] [到|dào] ${p}`]) };
  const RES_SET = new Set(RES.hit.concat(RES.push, RES_OLD)), BA_SET = new Set(BA.push.concat(BA.hit));
  // zh phrases read on their own: [slots of alternatives]; a cheer «V得 (very) how (了)», a direction «V 过去 / 上去…»
  const CHEER = [
    { alts: ['[打|dǎ]', '[跳|tiào]', '[推|tuī]', '[踢|tī]', '[干|gàn]', '[做|zuò]'] },
    { alts: ['[得|de]', '[的|de]', '[地|de]'] },
    { alts: ['[很|hěn]', '[真|zhēn]', '[太|tài]', '[好|hǎo]', '[非常|fēi cháng]'], opt: true },
    { alts: ['[好|hǎo]', '[高|gāo]', '[棒|bàng]', '[漂亮|piào liang]', '[准|zhǔn]', '[不错|bù cuò]', '[快|kuài]', '[帅|shuài]'] },
    { alts: ['[了|le]', '[啊|a]', '[呀|ya]'], opt: true },
  ];
  const ZAI = '[再|zài]';
  const DIR = [{ alts: ['[跳|tiào]', '[跑|pǎo]', '[冲|chōng]', '[绕|rào]'] }, { alts: ['[过去|guò qù]', '[上去|shàng qù]', '[起来|qǐ lái]', '[过来|guò lái]', '[上来|shàng lái]'] }];
  // ja: a te-form + みて / しまえ…: whole verbs in the lexicon copy; ながら read on its own; 〜ておいて a whole turn (T.whole)
  const NAGARA = [{ alts: ['よけ ながら', '[避|よ]け ながら', 'かわし ながら', 'よける ながら', '[避|よ]ける ながら', 'よけて ながら', '[避|よ]けて ながら', 'かわす ながら', 'かわして ながら'] }];
  const NAGARA_OK = 3;                                   // (the first three are right)
  const OKU = { ok: ['[拾|ひろ]って おいて', '[拾|ひろ]っといて', '[拾|ひろ]って おいて ください', '[拾|ひろ]って おいて ね'], dict: ['[拾|ひろ]って おく', '[拾|ひろ]っとく', '[拾|ひろ]って おきます'],
    te: ['[拾|ひろ]いて おいて', '[拾|ひろ]うて おいて', '[拾|ひろ]って いて'] };
  const STONE = ['[石|いし]', '[小石|こいし]', '[石|いし]ころ'];
  function jaForms(L) {
    const out = { miru: { hit: [], jump: [], push: [] }, shimau: { hit: [], jump: [], push: [] } };
    for (const vk of ['hit', 'jump', 'push']) {
      const V = L.verbs && L.verbs[vk]; if (!V || !V.cj) continue;
      for (const [w, form, obj] of V.cj) {
        if (form !== 'te') continue;
        out.miru[vk].push([`${w} みて`, 'te', obj], [`${w} みる`, 'dict', obj], [`${w} みます`, 'masu', obj]);
        const ch = /で$/.test(w) ? w.replace(/で$/, 'じゃ') : /て$/.test(w) ? w.replace(/て$/, 'ちゃ') : null;
        out.shimau[vk].push([`${w} しまえ`, 'imp', obj], [`${w} しまって`, 'te', obj], [`${w} しまう`, 'dict', obj]);
        if (ch) out.shimau[vk].push([`${ch}え`, 'imp', obj], [`${ch}って`, 'te', obj], [`${ch}う`, 'dict', obj]);
      }
    }
    // (倒す, «knock down, beat», is how one says «finish it»: a hit)
    out.shimau.hit.push(['[倒|たお]して しまえ', 'imp'], ['[倒|たお]しちゃえ', 'imp'], ['[倒|たお]して しまって', 'te'], ['[倒|たお]しちゃって', 'te'],
      ['[倒|たお]して しまう', 'dict'], ['[倒|たお]しちゃう', 'dict'], ['[倒|たお]して しまいます', 'masu']);
    return out;
  }
  const JA_CACHE = new WeakMap();
  const jaSets = L => { let s = JA_CACHE.get(L); if (!s) { const f = jaForms(L); s = { f, miru: new Map(), shimau: new Map() }; for (const g of ['miru', 'shimau']) for (const list of Object.values(f[g])) for (const [w, form] of list) s[g].set(w, form); JA_CACHE.set(L, s); } return s; };

  // ------------------------------------------------------------ reading: units, phrases, the lexicon copy
  const W = new Map();
  const wordOf = (src, l) => { const k = l + '\u0001' + src; let w = W.get(k); if (!w) { w = CJ().wordOf(src, l); W.set(k, w); } return w; };
  // the phrase made of slots at unit i (backtracking over optional slots): → { j, picks } or null; a typed tone that isn't the
  // phrase's own, or a character that only sounds like it, means it isn't the phrase
  function seqAt(U, i, slots, l, s = 0, picks = []) {
    if (s === slots.length) return { j: i, picks: picks.slice() };
    const sl = slots[s];
    for (let a = 0; a < sl.alts.length; a++) {
      const m = CJ().matchAt(wordOf(sl.alts[a], l), U, i, l);
      if (!m || m.toneBad || m.homo || m.j <= i) continue;
      picks.push(a);
      const r = seqAt(U, m.j, slots, l, s + 1, picks);
      picks.pop();
      if (r) return r;
    }
    if (sl.opt) { picks.push(-1); const r = seqAt(U, i, slots, l, s + 1, picks); picks.pop(); if (r) return r; }
    return null;
  }
  function findSeq(U, slots, l, from = 0) { for (let i = from; i < U.length; i++) { const m = seqAt(U, i, slots, l); if (m) return Object.assign({ i }, m); } return null; }
  const hasWord = (U, srcs, l) => srcs.some(src => { const w = wordOf(src, l); for (let i = 0; i < U.length; i++) { const m = CJ().matchAt(w, U, i, l); if (m && !m.toneBad && !m.homo) return true; } return false; });
  // the text again, without some units (marks kept between what's left); pinyin syllables spaced, characters and kana joined
  function rebuild(U, marks, cuts, l) {
    const out = [];
    let last = null;
    for (let k = 0; k <= U.length; k++) {
      if (marks[k] && out.length && !cuts.some(([a, b]) => k > a && k <= b)) out.push(marks[k] === ',' ? (l === 'ja' ? '、' : '，') : '！');
      if (k === U.length) break;
      if (cuts.some(([a, b]) => k >= a && k < b)) continue;
      const u = U[k], py = l === 'zh' && !u.han && !u.digit;
      if (py && last === 'py') out.push(' ');
      out.push(u.raw != null && u.raw !== '' ? u.raw : (u.ch || u.k || ''));
      last = py ? 'py' : 'x';
    }
    return out.join('').replace(/^[，、！\s]+/, '').trim();
  }
  // the lexicon copy: the battle's own words plus the moves' (built like the parser builds its own; cached per lexicon and food list)
  const AUG = new WeakMap();
  function extraEntries(L, keys) {
    const verbs = {}, add = (vk, list, gram) => { (verbs[vk] = verbs[vk] || []).push(...list.map(x => (Array.isArray(x) ? x : [x, 'ok', 'result'])).map(x => x.concat([gram]))); };
    if (L.code === 'zh') {
      if (keys.includes('Zr')) { add('hit', RES.hit, 'Zr'); add('push', RES.push, 'Zr'); }
      if (keys.includes('Zb')) { add('push', BA.push, 'Zb'); add('hit', BA.hit, 'Zb'); }
    } else {
      const f = jaSets(L).f;
      if (keys.includes('Jm')) for (const [vk, list] of Object.entries(f.miru)) add(vk, list, 'Jm');
      if (keys.includes('Js')) for (const [vk, list] of Object.entries(f.shimau)) add(vk, list, 'Js');
    }
    const fake = { code: L.code, species: {}, positions: {}, parts: {}, adjs: {}, verbs: {}, stone: null };
    const grams = new Map();
    for (const [vk, list] of Object.entries(verbs)) { fake.verbs[vk] = { cj: list.map(x => x.slice(0, 3)) }; list.forEach(x => grams.set(x[0], x[3])); }
    const C = _.CJP.lexOf(fake);
    return C.E.filter(e => e.cat === 'verb').map(e => Object.assign(e, { gram: grams.get(e.src) || null }));
  }
  function augmented(L, keys) {
    const C = _.CJP.lexOf(L), sig = keys.slice().sort().join(' ');
    const a = AUG.get(L);
    if (a && a.base === C && a.foods === C.foods && a.sig === sig) return a.C2;
    const C2 = { l: C.l, E: C.E.concat(extraEntries(L, keys)), foods: C.foods };
    const add = (M, k, e) => { if (!k) return; let v = M.get(k); if (!v) M.set(k, v = []); v.push(e); };
    C2.bySyl = new Map(); C2.byCh = new Map(); C2.byKana = new Map();
    for (const e of C2.E.concat(C2.foods)) {
      if (C2.l === 'zh') { add(C2.bySyl, e.syl[0], e); add(C2.byCh, e.ch[0], e); continue; }
      add(C2.byKana, _.CJP.loose(e.kana[0]), e);
      if (e.segs[0].han) add(C2.byCh, [...e.segs[0].s][0], e); else add(C2.byCh, e.segs[0].s[0], e);
    }
    AUG.set(L, { base: C, foods: C.foods, sig, C2 });
    return C2;
  }
  function withLex(L, C2, fn) { _.CJP.lexOf(L); const C = L.CJ; L.CJ = C2; try { return fn(); } finally { L.CJ = C; } }
  // how many of the battle's verbs come before unit i (outside the cut phrases): which clause a phrase belongs to
  function verbsBefore(U, i, L, cuts) {
    const C = _.CJP.lexOf(L), vs = C.E.filter(e => e.cat === 'verb'), l = L.code;
    let n = 0;
    for (let k = 0; k < i;) {
      if (cuts.some(([a, b]) => k >= a && k < b)) { k++; continue; }
      let j = 0;
      for (const e of vs) { const m = CJ().matchAt(e, U, k, l); if (m && m.j > k && !m.homo) j = Math.max(j, m.j); }
      if (j) { n++; k = j; } else k++;
    }
    return n;
  }

  // what a sentence has of the moves that are on (o.all: of every move, for the hint when one isn't on yet):
  // → { text (to parse), cuts, lex: [keys whose extra words it needs], pre: [{ k, clause, src (said right), slip, info }] } or null
  function analyze(text, ctx, o = {}) {
    const L = ctx && ctx.L, l = L && L.code, C = CJ();
    if (!C || !L || !L.cjk || (l !== 'zh' && l !== 'ja')) return null;
    const live = keysOf(l).filter(k => o.all || on(k));
    if (!live.length) return null;
    let U, marks;
    try { ({ U, marks } = C.typed(String(text), l)); } catch (e) { return null; }
    if (!U.length) return null;
    const res = { text: String(text), cuts: [], lex: [], pre: [], keys: live };
    if (l === 'zh') {
      if (live.includes('Zr') && hasWord(U, RES.hit.concat(RES.push), l)) res.lex.push('Zr');
      if (live.includes('Zb') && hasWord(U, PLACES, l)) res.lex.push('Zb');
      if (live.includes('Zd')) {
        const m = findSeq(U, CHEER, l);
        if (m) {
          let j = m.j;
          const z = CJ().matchAt(wordOf(ZAI, l), U, j, l);                              // (the cheer, then maybe 再)
          const zOk = z && !z.toneBad && !z.homo;
          if (zOk) j = z.j;
          const right = [CHEER[0].alts[m.picks[0]], '[得|de]'].concat(m.picks[2] >= 0 ? [CHEER[2].alts[m.picks[2]]] : [], [CHEER[3].alts[m.picks[3]]], m.picks[4] >= 0 ? [CHEER[4].alts[m.picks[4]]] : []).join(' ');
          res.cuts.push([m.i, j]);
          res.pre.push({ k: 'Zd', at: m.i, end: j, src: right + ' ！' + (zOk ? ' ' + ZAI : ''), slip: m.picks[1] > 0 ? 'gDe' : null, zai: zOk });
        }
      }
      if (live.includes('Zq')) {
        for (let from = 0; from < U.length;) {
          const m = findSeq(U, DIR, l, from);
          if (!m) break;
          const v = m.picks[0], d = m.picks[1], up = d === 1 || d === 2, lai = d >= 3;
          // (跳 + 上去 / 起来 reach up; 跳 / 跑 / 冲 / 绕 + 过去 go past; 跑起来 is «start running», 绕上去 isn't a move)
          const fits = up ? v === 0 : lai ? v <= 2 : true;
          if (fits && !res.cuts.some(([a, b]) => m.i < b && m.j > a)) {
            const right = `${DIR[0].alts[v]} ${lai ? (d === 3 ? '[过去|guò qù]' : '[上去|shàng qù]') : DIR[1].alts[d]}`;
            res.cuts.push([m.i, m.j]);
            res.pre.push({ k: 'Zq', at: m.i, end: m.j, src: right, slip: lai ? 'gLai' : null, up: lai ? d === 4 : up });
            break;
          }
          from = m.i + 1;
        }
      }
    } else {
      const kana = U.map(u => (u.han ? '□' : u.k || '')).join('');
      if (live.includes('Jm') && /み[てるま]/.test(kana)) res.lex.push('Jm');
      if (live.includes('Js') && /(しま[えっうい]|[ちじ]ゃ[えっう])/.test(kana)) res.lex.push('Js');
      if (live.includes('Jn')) {
        const m = findSeq(U, NAGARA, l);
        if (m) {
          const a = m.picks[0], ok = a < NAGARA_OK;
          const j = m.j;
          res.cuts.push([m.i, j]);
          res.pre.push({ k: 'Jn', at: m.i, end: j, src: ok ? NAGARA[0].alts[a] : /[避]/.test(NAGARA[0].alts[a]) ? '[避|よ]け ながら' : /かわ/.test(NAGARA[0].alts[a]) ? 'かわし ながら' : 'よけ ながら', slip: ok ? null : 'gNagara' });
        }
      }
    }
    if (!res.cuts.length && !res.lex.length && !(l === 'zh' && live.includes('Zr'))) return null;
    if (res.cuts.length) {
      res.text = rebuild(U, marks, res.cuts, l);
      for (const p of res.pre) p.clause = verbsBefore(U, p.at, L, res.cuts);
    }
    return res;
  }

  // ------------------------------------------------------------ the parser, wrapped (after chain.js: its chains read the moves too)
  const parse1 = P.parse;
  const api = { last: null, MV, KEYS, analyze };
  P.parse = (text, ctx) => {
    const x = X();
    if (!x || !x.G || !x.G.running || !ctx || !ctx.L || !ctx.L.cjk || ctx.tacSkip || ctx.tacInner) return parse1(text, ctx);
    let an = null;
    try { an = analyze(text, ctx); } catch (e) { console.error('[gram moves] read', e); an = null; }
    if (!an) return parse1(text, ctx);
    let r = null;
    try {
      const go = () => parse1(an.text, ctx);
      r = an.lex.length ? withLex(ctx.L, augmented(ctx.L, an.lex), go) : go();
    } catch (e) { console.error('[gram moves] parse', e); r = null; }
    if (!r || !r.ok || r.kind !== 'command') return an.cuts.length || an.lex.length ? parse1(text, ctx) : r || parse1(text, ctx);     // (no command came of it: as before)
    try { mark(r, an, ctx, text); } catch (e) { console.error('[gram moves] mark', e); }
    return r;
  };
  // the moves on the parse: which clause, said right or a slip (the slip goes in with the clause's errors), the sentence said back whole
  function mark(r, an, ctx, text) {
    if (r.kind !== 'command') return;
    const L = ctx.L, l = L.code, moves = [];
    r.raw = String(text);
    const cs = r.clauses;
    for (const p of an.pre) {
      const c = cs[Math.min(cs.length - 1, p.clause || 0)];
      if (!c) continue;
      if (p.slip) c.errors.push({ kind: p.slip, major: false });
      moves.push({ k: p.k, ok: !p.slip, clause: cs.indexOf(c), up: !!p.up, slip: p.slip || null });
      c.canon = `${p.src} ${c.canon}`;
      if (cs.length === 1 || cs.indexOf(c) === 0) r.canon = `${p.src} ${r.canon}`;
      else r.canon = String(r.canon).replace(String(c.canon).slice(p.src.length + 1), c.canon);
    }
    const sets = l === 'ja' ? jaSets(L) : null;
    cs.forEach((c, i) => {
      const src = c.cj && c.cj.verbSrc;
      if (!src) return;
      if (l === 'zh') {
        if (on('Zr') && RES_SET.has(src) && !BA_SET.has(src)) moves.push({ k: 'Zr', ok: true, clause: i });
        if (on('Zb') && BA_SET.has(src)) {
          if (c.cj.ba) moves.push({ k: 'Zb', ok: true, clause: i, wet: [...WET].some(w => src.includes(w)) });
          else {
            c.errors.push({ kind: 'gBa', major: false });
            moves.push({ k: 'Zb', ok: false, clause: i, slip: 'gBa' });
          }
        }
      } else {
        for (const [k, g] of [['Jm', 'miru'], ['Js', 'shimau']]) {
          if (!on(k) || !sets[g].has(src)) continue;
          const form = sets[g].get(src), ok = form === 'te' || form === 'imp';
          if (!ok) {
            c.errors = c.errors.filter(e => e.kind !== 'teForm'); c.errors.push({ kind: k === 'Jm' ? 'gMiru' : 'gShimau', major: false });
            // (said back right: the request, not the plain verb the parser falls back on)
            const right = k === 'Jm' ? src.replace(/ (みる|みます)$/, ' みて') : src.replace(/ しまう$| しまいます$/, ' しまえ').replace(/([ちじ])ゃう$/, '$1ゃえ');
            const show = (L.verbs[c.baseVerb] || {}).show;
            if (show && right !== src) { const old = c.canon; c.canon = String(c.canon).replace(show, right); r.canon = String(r.canon).replace(old, c.canon); }
          }
          moves.push({ k, ok, clause: i, slip: ok ? null : k === 'Jm' ? 'gMiru' : 'gShimau' });
        }
      }
    });
    if (!moves.length) return;
    r.errors = cs.flatMap(c => c.errors);
    if (moves.some(m => m.slip)) r.recast = true;
    r.gram = moves;
  }

  // ------------------------------------------------------------ 〜ておいて: a whole turn to get ready (ja; the board's skill Jo)
  function okuRead(text, ctx) {
    const L = ctx.L; if (!L || L.code !== 'ja' || realm()) return null;
    api.last = null;
    const C = CJ(); if (!C) return null;
    let U, marks;
    try { ({ U, marks } = C.typed(String(text), 'ja')); } catch (e) { return null; }
    let hit = null;
    for (const [kind, list] of Object.entries(OKU)) for (const src of list) {
      const w = wordOf(src, 'ja');
      for (let i = 0; i < U.length && !hit; i++) { const m = C.matchAt(w, U, i, 'ja'); if (m && !m.homo && m.j > i) hit = { kind, src, i, j: m.j }; }
    }
    if (!hit) return null;
    // before it: the stone and its particle, or nothing; after it: only a filler (ね, よ, ください)
    const before = U.slice(0, hit.i);
    let stone = null, part = null, k = 0;
    for (const src of STONE) { const m = C.matchAt(wordOf(src, 'ja'), U, 0, 'ja'); if (m && m.j > 0) { stone = src; k = m.j; break; } }
    if (stone && k < hit.i) { for (const [p, q] of [['を', 'wo'], ['で', 'de'], ['に', 'ni'], ['が', 'ga'], ['は', 'wa']]) { const m = C.matchAt(wordOf(p, 'ja'), U, k, 'ja'); if (m && m.j > k) { part = q; k = m.j; break; } } }
    if ((stone ? k : 0) !== hit.i && before.length) return null;
    const rest = U.slice(hit.j).filter(u => !(u.k && /^[ねよさ]$/.test(u.k)));
    if (rest.length > 4) return null;
    const errors = [], fixes = [], soft = [];
    if (hit.kind === 'dict') errors.push({ kind: 'gOku', major: false });
    if (hit.kind === 'te') errors.push({ kind: 'teForm', major: false });
    if (stone && part && part !== 'wo') errors.push({ kind: 'wo', major: false });
    if (stone && !part) soft.push('tacWo');
    if (!stone) soft.push('gOkuWhat');
    const canon = '[石|いし] を [拾|ひろ]って おいて ！', ok = hit.kind === 'ok';
    const words = typeof LEX !== 'undefined' && LEX.item('n.stone') && ctx.knows && ctx.knows('n.stone') && stone ? ['n.stone'] : [];
    return {
      ok: true, kind: 'tac', tac: 'Jo', raw: String(text), canon, errors, fixes, soft, clauses: [], words, untaught: [], patterns: ['prepare'],
      key: 'Jo', recast: errors.length > 0 || soft.length > 0, gram: [{ k: 'Jo', ok }],
      tacPreview: ok ? `get ready: pick up the stone <span class="bonus">✦ ${esc(tag('Jo', 'the next hit ×2'))}</span>` : 'get ready: pick up the stone <span class="warn">· ask with 〜ておいて</span>',
      tacPerform: okuPerform,
    };
  }
  T.whole.push({ k: 'Jo', id: 'oku', fn: okuRead });
  async function okuPerform(r) {
    const x = X(), G = x.G, M = x.A.mimo, ok = !!(r.gram && r.gram[0] && r.gram[0].ok);
    if (r.recast) { x.say(M, P.recastHTML(r.canon, r.raw, x.UI.esc), { html: true, cls: 'mimo', dur: 2.6 }); await x.wait(1.0); }
    x.setMood(M, 'go');
    await x.tween(M, { sx: 1.2, sy: 0.8, lean: 0.35 }, 0.16, 'out');            // (it bends down…)
    x.ST.S.fx.puff(M.x + 0.25, 0.05, M.z + 0.2, 5, 0.14, '#b9b0d0');
    await x.wait(0.25);
    await x.tween(M, { sx: 0.9, sy: 1.15, lean: -0.1 }, 0.16, 'out');           // (…and comes up with it)
    x.squash(M, 1.1, 0.92, 0.06);
    if (ok) {
      G.gramPrep = true;
      M.glow = 1; x.tween(M, { glow: 0 }, 1.4);
      x.ST.S.fx.sparkle(M.x, 0.9, M.z, 12, ['#ffd166', '#fff3a0']);
      H.pop(M, tag('Jo', 'READY'), { color: '#ffd166', size: 26, dy: 0.5, life: 1.6 });
    } else H.pop(M, 'ready… sort of', { color: '#d9d1e2', size: 22, dy: 0.5, life: 1.4 });
    if (G.badgePending && x.targetable()[0]) x.showGrade(x.targetable()[0]);
    await x.wait(0.5);
    x.setMood(M, 'idle');
    await x.tween(M, { sx: 1, sy: 1, lean: 0 }, 0.2);
  }

  // ------------------------------------------------------------ what each move does: the judge hook (also run while you type: no
  // side effects here), and the moves' runs (c.tacRun: the move's own business around the usual one)
  const big = f => !!(f && (f.isBoss || (f.spec && (f.spec.giant || f.spec.queen || f.spec.boss)) || f.species === 'colonel'));
  const weak = f => !!f && f.hp <= Math.ceil(f.maxHp / 2);
  const attack = c => !!c && c.target && H.attackVerb(c.verb) && c.verb !== 'eat';
  const runOf = (c, prev) => q => (prev ? prev(q) : X().MOVES[q.verb](q));
  const pill = [];
  T.judgeHooks.push(r => {
    const x = X(), G = x && x.G;
    pill.length = 0;
    if (!G || !r || r.kind !== 'command' || !r.clauses || r.eat) { api.last = null; return; }
    const broken = !!(r.chain && r.chain.broken);
    const moves = (r.gram || []).filter(m => m.ok);
    if (!broken) for (const m of moves) {
      const c = r.clauses[m.clause]; if (!c) continue;
      try { EFFECT[m.k] && EFFECT[m.k](c, m, r, G); } catch (e) { console.error('[gram moves] ' + m.k, e); }
    }
    // a stone picked up last turn (〜ておいて): the next hit, ×2
    if (!broken && G.gramPrep) {
      const c = r.clauses.find(attack);
      if (c) {
        c.tacMult = (c.tacMult || 1) * 2; c.tacSub = tag('Jo', 'READY ×2');
        const prev = c.tacRun; c.tacRun = async q => { G.gramPrep = false; await runOf(q, prev)(q); };
        pill.push(tag('Jo', 'READY ×2'));
      }
    }
    api.last = { raw: String(r.raw || '').trim(), moves: (r.gram || []).slice(), pill: pill.slice(), broken };
  });
  const EFFECT = {
    Zr(c, m) {
      if (!attack(c)) return;
      const f = c.target, air = f.floating && c.verb !== 'jump' && c.partKey !== 'wing' && !c.flies;
      c.tacSub = tag('Zr', big(f) ? 'it holds' : 'DOWN');
      const prev = c.tacRun;
      c.tacRun = async q => { const t = q.target, hp0 = t.hp; await runOf(q, prev)(q); if (t.alive && !t.gone && t.hp < hp0) await knockOver(t); };
      pill.push(tag('Zr', big(f) ? 'a boss holds its ground' : air ? 'it flies: the hit has to reach it first' : 'it falls: no turn for it'));
    },
    Zd(c, m, r) {
      const cs = r.clauses.slice(m.clause).concat(r.clauses.slice(0, m.clause)), t = cs.find(attack);
      if (!t) return;
      t.tacMult = (t.tacMult || 1) * 2; t.tacSub = tag('Zd', 'CRIT ×2');
      const prev = t.tacRun;
      t.tacRun = async q => { const x = X(), M = x.A.mimo; x.setMood(M, 'happy', 1.2); H.pop(M, tag('Zd', 'CHEERED!'), { color: '#ffb627', size: 24, dy: 0.45, life: 1.2 }); x.emit('combo', { n: 2 }); await x.wait(0.25); await runOf(q, prev)(q); };
      pill.push(tag('Zd', 'CRIT ×2'));
    },
    Zq(c, m) {
      if (!attack(c)) return;
      const G = X().G;
      if (m.up) {
        if (c.target.floating && (c.verb === 'hit' || c.verb === 'push') && !c.partKey) { c.verb = 'jump'; c.tacSub = tag('Zq', 'UP HIGH', UP); pill.push(tag('Zq', 'up high: it reaches the flier', UP)); }
        else pill.push(tag('Zq', 'up high (for fliers)', UP));
        return;
      }
      c.tacSub = c.tacSub || tag('Zq', 'DODGE NEXT');
      const prev = c.tacRun;
      c.tacRun = async q => { await runOf(q, prev)(q); G.gramDodge = Math.max(G.gramDodge || 0, 1); H.pop(X().A.mimo, tag('Zq', 'DODGE NEXT'), { color: '#86f2e8', size: 22, dy: 0.5, life: 1.4 }); };
      pill.push(tag('Zq', 'the next attack misses'));
    },
    Zb(c, m) {
      if (!c.target) return;
      const f = c.target;
      const air = f.floating && !c.flies;
      if (!big(f) && weak(f)) {
        c.tacSub = tag('Zb', 'SENT OFF');
        const prev = c.tacRun;
        c.tacRun = async q => { const t = q.target, hp0 = t.hp; await runOf(q, prev)(q); if (t.alive && !t.gone && t.hp < hp0) await sendOff(t, m.wet); };
        pill.push(tag('Zb', air ? 'it flies: the push has to reach it first' : 'worn out: SENT OFF'));
      } else {
        c.tacMult = (c.tacMult || 1) * 2; c.tacSub = tag('Zb', 'SHOVE ×2');
        pill.push(tag('Zb', big(f) ? 'SHOVE ×2 (a boss stays)' : 'SHOVE ×2 · at half, it’s sent off'));
      }
    },
    Jm(c) {
      if (!attack(c)) return;
      const G = X().G, prev = c.tacRun;
      c.tacSub = tag('Jm');
      c.tacRun = async q => {
        const want = G.auto && G.auto.miru, roll = Math.random(), x = X();
        const how = want === 'crit' || want === 'miss' || want === 'plain' ? want : roll < 0.15 ? 'miss' : roll < 0.65 ? 'crit' : 'plain';
        if (how === 'miss') { await tryMiss(q); return; }
        if (how === 'crit') { q.tacMult = (q.tacMult || 1) * 2; q.tacSub = tag('Jm', 'CRIT ×2'); x.emit('crit'); }
        await runOf(q, prev)(q);
      };
      pill.push(tag('Jm', 'a try: crit 50% · miss 15%'));
    },
    Js(c) {
      if (!attack(c)) return;
      if (weak(c.target) && !big(c.target)) { c.tacMult = (c.tacMult || 1) * 2; c.tacSub = tag('Js', 'FINISH ×2'); pill.push(tag('Js', 'worn out: FINISH ×2')); }
      else { c.tacSub = tag('Js'); pill.push(tag('Js', big(c.target) ? 'a boss: a plain hit' : '×2 once it’s at half')); }
    },
    Jn(c) {
      if (!attack(c)) return;
      const G = X().G, prev = c.tacRun;
      c.tacSub = c.tacSub || tag('Jn', 'DODGE NEXT');
      c.tacRun = async q => { await runOf(q, prev)(q); G.gramDodge = Math.max(G.gramDodge || 0, 1); H.pop(X().A.mimo, tag('Jn', 'DODGE NEXT'), { color: '#86f2e8', size: 22, dy: 0.5, life: 1.4 }); };
      pill.push(tag('Jn', 'the next attack misses'));
    },
  };
  // a try that misses: Mimo swings at the air
  async function tryMiss(c) {
    const x = X(), M = x.A.mimo, f = c.target;
    x.setMood(M, 'go');
    await x.tween(M, { sx: 1.2, sy: 0.82, lean: -0.2 }, 0.12, 'out');
    x.emit('jump');
    const p = x.ST.worldOf(f, 'mid');
    await x.arcTo(M, M.x + (p.x - M.x) * 0.55, 0, M.z + (p.z - M.z) * 0.55, 0.3, 0.55);
    await x.tween(M, { lean: 0.7, sx: 0.88, sy: 1.1 }, 0.1, 'in');
    x.ST.S.fx.puff(M.x, 0.1, M.z, 5, 0.15); x.emit('miss');
    H.pop(f, tag('Jm', 'MISS'), { color: '#d9d1e2', size: 26, dy: 0.5, life: 1.3 });
    if (x.G.badgePending) x.showGrade(f);
    x.setMood(M, 'confused', 1.2);
    await x.wait(0.35);
    await x.tween(M, { lean: 0, sx: 1, sy: 1 }, 0.15);
    await x.hopHome(M, 0.6, 0.4);
    x.setMood(M, 'idle');
  }
  // knocked over: it lies there and sits out the foes' next turn (a flier falls the way a hit on its wings brings it down)
  async function knockOver(f) {
    const x = X();
    if (!f.alive || f.gone) return;
    if (big(f)) { H.pop(f, 'it holds its ground', { color: '#d9d1e2', size: 22, dy: 0.55, life: 1.4 }); return; }
    if (f.floating && !f.down) { await x.knockDown(f); return; }
    f.gramDown = 1;
    x.setMood(f, 'hurt', 1.4);
    if (f.species === 'dummy') await x.tween(f, { tilt: (Math.random() < 0.5 ? -1 : 1) * 0.9 }, 0.22, 'in');
    else await x.tween(f, { lean: 1.1, sy: 0.84 }, 0.2, 'in');
    x.ST.S.fx.puff(f.x, 0.05, f.z, 8, 0.2); x.ST.shake(0.22, 0.2); x.emit('knockdown');
    H.pop(f, 'DOWN · it loses its turn', { color: '#ffd166', size: 22, dy: 0.6, life: 1.8 });
  }
  // sent off: it flies off the field (a splash when it lands in the water) and is out of the fight
  async function sendOff(f, wet) {
    const x = X(), M = x.A.mimo;
    if (!f.alive || f.gone) return;
    const away = f.x >= M.x ? 1 : -1;
    H.pop(f, tag('Zb', 'SENT OFF!'), { color: '#ffb627', size: 28, dy: 0.65, life: 1.5 });
    x.emit('knockdown');
    if (f.species !== 'dummy') {
      await x.tween(f, { x: f.x + away * 6.5, z: f.z - 2, y: 1.3, lean: -0.9 }, 0.5, 'out');
      await x.tween(f, { y: 0 }, 0.25, 'in');
      if (wet && x.ST.splash) x.ST.splash(f.x, f.z, 1.1);
      else x.ST.S.fx.puff(f.x, 0.1, f.z, 10, 0.3);
    }
    f.gramDown = 0;
    await x.defeat(f);
  }
  // the next attack misses (a direction, or ながら): it swings, Mimo is already elsewhere
  async function dodged(f) {
    const x = X(), M = x.A.mimo;
    x.setMood(f, 'go');
    await x.tween(f, { sx: 1.22, sy: 0.78, lean: -0.22 }, 0.14, 'out');
    const hx = M.x;
    x.tween(M, { x: hx - 0.75 }, 0.12, 'out');
    await x.tween(f, { sx: 0.9, sy: 1.12, lean: 0.3 }, 0.12, 'in');
    x.ST.S.fx.puff(f.x, 0.1, f.z, 4, 0.14);
    H.pop(M, 'DODGED!', { color: '#86f2e8', size: 26, dy: 0.5, life: 1.3 });
    H.pop(f, 'MISS', { color: '#d9d1e2', size: 24, dy: 0.45, life: 1.1 });
    x.emit('dodge');
    await x.wait(0.3);
    x.tween(f, { sx: 1, sy: 1, lean: 0 }, 0.25);
    await x.tween(M, { x: hx }, 0.28, 'io');
    x.setMood(f, 'idle');
  }
  // (a single function in tactics.js: wrapped, so a banked dodge takes the next attack first)
  const fa0 = T.foeAttack;
  T.foeAttack = async f => {
    const x = X(), G = x && x.G;
    if (G && G.gramDodge > 0 && f && f.alive && !f.gone && !f.calmed && !f.shy && !f.states.has('asleep')) { G.gramDodge--; await dodged(f); return true; }
    return fa0 ? fa0(f) : false;
  };
  const at0 = T.attackers;
  T.attackers = async list => {
    const x = X(), out = [];
    for (const f of list) {
      if (f.gramDown > 0) { const top = x.ST.worldOf(f, 'top'); x.UI.pop(top, '✦ ✦ ✦', x.G.t, { color: '#fff3a0', size: 22, rise: 0.35, life: 1.1 }); await x.wait(0.35); continue; }
      out.push(f);
    }
    return at0 ? at0(out) : out;
  };
  T.afterHooks.push(async () => {
    const x = X(), G = x.G;
    for (const f of G.foes) {
      if (!(f.gramDown > 0)) continue;
      f.gramDown--;
      if (!f.gramDown && f.alive && !f.gone) { x.setMood(f, 'go', 0.6); if (f.species === 'dummy') await x.tween(f, { tilt: 0 }, 0.3, 'back'); else await x.tween(f, { lean: 0, sy: 1 }, 0.3, 'back'); }
    }
  });
  T.beginHooks.push(() => { const G = X().G; G.gramDodge = 0; G.gramPrep = false; for (const f of G.foes) f.gramDown = 0; });

  // ------------------------------------------------------------ the grade pill while you type, and the hint for a move not on yet
  const pv0 = _.UI.preview;
  _.UI.preview = function (h) {
    try {
      const x = X(), G = x && x.G, inp = x && x.UI.U.e && x.UI.U.e.input, L = api.last;
      if (h && L && G && G.running && G.pending && G.pending.kind === 'command' && inp && inp.value.trim() === L.raw) {
        const bad = L.moves.filter(m => m.slip);
        if (L.broken && L.moves.length) h += ' <span class="gmv warn">✦ a broken chain: no grammar move</span>';
        else if (L.pill.length) h += ` <span class="gmv">${L.pill.map(s => `✦ ${esc(s)}`).join(' ')}</span>`;
        if (bad.length) h += ` <span class="gmv warn">✦ ${esc(tag(bad[0].k, 'a slip: no move'))}</span>`;
      }
    } catch (e) { /* */ }
    return pv0.call(this, h);
  };
  // (the practice card names the skill: flow.js's card knows only its own focuses, and says «Practice · undefined» for a skill's)
  const res0 = _.UI.result;
  _.UI.result = function (html) {
    try {
      const x = X(), k = x && x.G && String(x.G.focus || '').slice(4);
      if (typeof html === 'string' && MV[k] && html.includes('Practice · undefined')) html = html.replace('Practice · undefined', `Practice · ${esc(MV[k].name)}`);
    } catch (e) { /* */ }
    return res0.apply(this, [html].concat([].slice.call(arguments, 1)));
  };
  { const s = document.createElement('style'); s.textContent = '#battle-ui .bt-preview .gmv { white-space: nowrap; margin-left: 4px; color: #b7791f; font-weight: 800; } #battle-ui .bt-preview .gmv.warn { color: #b8403a; }'; document.head.appendChild(s); }
  T.explainHooks.push(r => {
    if (!r || r.ok) return false;
    const x = X(); if (!x || !x.G || !x.G.L || !x.G.L.cjk) return false;
    let an = null; try { an = analyze(r.raw, x.ctx(), { all: true }); } catch (e) { an = null; }
    const found = an ? an.pre.map(p => p.k).concat(an.lex) : [];
    if (an && x.G.L.code === 'ja' && /[拾ひろ]/.test(String(r.raw || '')) && OKU.ok.concat(OKU.dict).some(s => CJ().contains(r.raw, s, 'ja'))) found.push('Jo');
    const k = found.find(q => !on(q));
    if (!k) return false;
    x.setMood(x.A.mimo, 'confused', 1.4);
    const ready = T.unlocked(k);
    // (the term written plainly, 趋向补语: read in pinyin / rōmaji mode by CJK.enText, as the toasts and the yard's board do; the hint's own
    // renderer reads only the words it has seen; final polish, 2026-12-11)
    const enT = s => { const C = CJ(); try { return C && C.mode(x.G.L.code) === 'roman' ? C.enText(s, x.G.L.code) : s; } catch (e) { return s; } };
    x.UI.hint(enT(`That’s a grammar move: ${MV[k].name}. ${ready ? 'Bruno can show you how to use it in a fight (the board at his training yard).' : `Learn ${pointName(k)} first, then Bruno shows you at his training yard.`}`), true);
    return true;
  });

  // ------------------------------------------------------------ the slips' names and why's (into the battle's language tables)
  const SLIP = {
    zh: { gDe: ['Particle slip (得)', 'After a verb, how well it went takes 得 (de): «[打|dǎ] [得|de] [好|hǎo] ！», «[跳|tiào] [得|de] [真|zhēn] [高|gāo] ！». 的 goes before a noun («[红色|hóng sè] [的|de]»), 地 before a verb.'],
      gLai: ['Direction slip (去 / 来)', '来 points toward you, 去 away from you. Mimo leaps away from you, toward the foe: «[跳|tiào] [过去|guò qù]», «[跳|tiào] [上去|shàng qù]».'],
      gBa: ['把 slip', 'Where it goes («[到|dào] [远处|yuǎn chù]») comes after the verb, so who it is comes first, with 把: «[把|bǎ] [它|tā] [推|tuī] [到|dào] [远处|yuǎn chù] ！».'] },
    ja: { gMiru: ['Request slip (〜てみて)', 'Asking Mimo to give it a try: the te-form + みて, «[叩|たた]いて みて ！». «[叩|たた]いて みる» only says it.'],
      gShimau: ['Request slip (〜ちゃえ)', 'Telling Mimo to finish it: «[倒|たお]して しまえ ！», or casually «[倒|たお]しちゃえ ！». «[倒|たお]して しまう» only says it happens.'],
      gNagara: ['ながら slip', 'ながら goes on the ます-stem: よけます → «よけ ながら». Not «よける ながら» or «よけて ながら».'],
      gOku: ['Request slip (〜ておいて)', 'Asking Mimo to do it ahead of time: the te-form + おいて, «[拾|ひろ]って おいて ！» (or «[拾|ひろ]っといて»). «[拾|ひろ]って おく» only says it.'] },
  };
  const SOFT = { ja: { gOkuWhat: 'Say what: «石を拾っておいて»' } };
  for (const [l, t] of Object.entries(SLIP)) {
    const L = _.LANGS && _.LANGS[l]; if (!L) continue;
    L.slip = L.slip || {}; L.why = L.why || {};
    for (const [k, [s, w]] of Object.entries(t)) { if (!L.slip[k]) L.slip[k] = s; if (!L.why[k]) L.why[k] = w; }
    L.soft = L.soft || {}; for (const [k, v] of Object.entries(SOFT[l] || {})) if (!L.soft[k]) L.soft[k] = v;
  }

  // ------------------------------------------------------------ the lessons at the yard (focus 'tac:<key>'): Bruno's words, the demonstration
  const LINES = {
    zh: {
      ZrHello: ['[今天|jīn tiān] [练|liàn] [结果|jié guǒ] [补语|bǔ yǔ] 。 [打|dǎ] [是|shì] [动作|dòng zuò] ， [倒|dǎo] [是|shì] [结果|jié guǒ] ： [打倒|dǎ dǎo] ！', 'Today: result complements. 打 is the action, 倒 the result: 打倒, knock it down!'],
      ZrWhy: ['[被|bèi] [打倒|dǎ dǎo] [的|de] [小默默|xiǎo mò mò] [会|huì] [倒|dǎo] [在|zài] [地上|dì shang] ， [下|xià] [一|yī] [回合|huí hé] [动|dòng] [不|bù] [了|liǎo] 。 [也|yě] [可以|kě yǐ] [说|shuō] [踢飞|tī fēi] [或者|huò zhě] [推开|tuī kāi] 。', 'A hushling you knock down lies on the ground and can’t move next round. You can also say 踢飞 (kick it flying) or 推开 (push it away).'],
      ZrYou: ['[现在|xiàn zài] [轮到|lún dào] [你|nǐ] [了|le] ！ [说|shuō] [一|yī] [个|gè] [带|dài] [结果|jié guǒ] [的|de] [动作|dòng zuò] 。', 'Your turn! Say a move with its result.'],
      ZrGot: ['[倒|dǎo] [了|le] ！ [打|dǎ] [得|de] [好|hǎo] ！', 'Down it goes! Nice hit!'],
      ZdHello: ['[今天|jīn tiān] [学|xué] [给|gěi] {mimo} [加油|jiā yóu] ！ [动作|dòng zuò] [后面|hòu miàn] [加|jiā] [得|de] ， [说|shuō] [它|tā] [做|zuò] [得|de] [怎么样|zěn me yàng] ： [打|dǎ] [得|de] [好|hǎo] ！ [跳|tiào] [得|de] [真|zhēn] [高|gāo] ！', 'Today: cheering {name} on! Put 得 after an action to say how it went: 打得好! (nice hit!) 跳得真高! (what a jump!)'],
      ZdWhy: ['{mimo} [听到|tīng dào] [你|nǐ] [夸|kuā] [它|tā] ， [下|xià] [一|yī] [下|xià] [就|jiù] [是|shì] [暴击|bào jī] ！ [夸|kuā] [完|wán] [马上|mǎ shàng] [说|shuō] [要|yào] [打|dǎ] [谁|shéi] 。', 'When {name} hears your praise, its next hit is a critical one! Right after the cheer, say who to hit.'],
      ZdYou: ['[现在|xiàn zài] [你|nǐ] [来|lái] ： [先|xiān] [夸|kuā] ， [再|zài] [说|shuō] [打|dǎ] [谁|shéi] 。', 'Your turn: cheer first, then say who to hit.'],
      ZdGot: ['[说|shuō] [得|de] [好|hǎo] ！', 'Well said!'],
      ZqHello: ['[今天|jīn tiān] [学|xué] [方向|fāng xiàng] ： [跳|tiào] [过去|guò qù] [是|shì] [跳|tiào] [到|dào] [那边|nà biān] [去|qù] ， [跳|tiào] [上去|shàng qù] [是|shì] [往|wǎng] [上|shàng] [跳|tiào] 。', 'Today: directions. 跳过去: jump over there. 跳上去: jump up.'],
      ZqWhy: ['[跳|tiào] [过去|guò qù] [打|dǎ] [它|tā] ， {mimo} [就|jiù] [不|bù] [在|zài] [原来|yuán lái] [的|de] [地方|dì fang] [了|le] ， [它|tā] [下|xià] [一|yī] [次|cì] [打|dǎ] [不|bù] [到|dào] 。 [去|qù] [是|shì] [离开|lí kāi] [你|nǐ] ， [来|lái] [是|shì] [到|dào] [你|nǐ] [这里|zhè lǐ] 。', 'Jump over and hit it, and {name} isn’t where it was: its next attack misses. 去 goes away from you; 来 comes toward you.'],
      ZqYou: ['[轮到|lún dào] [你|nǐ] [了|le] ！ [先|xiān] [说|shuō] [怎么|zěn me] [过去|guò qù] ， [然后|rán hòu] [说|shuō] [打|dǎ] [谁|shéi] 。', 'Your turn! First say how {name} gets there, then who to hit.'],
      ZqGot: ['[躲开|duǒ kāi] [了|le] ！ [好|hǎo] [身手|shēn shǒu] ！', 'Out of the way! Nice moves!'],
      ZbHello: ['[今天|jīn tiān] [学|xué] [把|bǎ] ： [把|bǎ] [它|tā] [推|tuī] [到|dào] [远处|yuǎn chù] ！ [先|xiān] [说|shuō] [谁|shéi] ， [再|zài] [说|shuō] [怎么|zěn me] [做|zuò] ， [最后|zuì hòu] [说|shuō] [到|dào] [哪里|nǎ lǐ] 。', 'Today: 把. 把它推到远处! First who, then what {name} does, and last where it ends up.'],
      ZbWhy: ['[被|bèi] [推|tuī] [到|dào] [远处|yuǎn chù] [的|de] [小默默|xiǎo mò mò] [就|jiù] [回|huí] [不|bù] [来|lái] [了|le] ！ [可是|kě shì] [要|yào] [先|xiān] [把|bǎ] [它|tā] [打|dǎ] [累|lèi] 。', 'A hushling pushed far away doesn’t come back! But wear it out first.'],
      ZbYou: ['[轮到|lún dào] [你|nǐ] [了|le] ！ [用|yòng] [把|bǎ] [说|shuō] [推|tuī] [到|dào] [哪里|nǎ lǐ] 。', 'Your turn! Use 把 to say where to push it.'],
      ZbGot: ['[飞|fēi] [出去|chū qù] [了|le] ！', 'Off it flies!'],
    },
    ja: {
      JmHello: ['[今日|きょう] は 「 〜 て みる 」 です 。 「 [叩|たた]いて みて 」 は 、 ためしに [叩|たた]いて 、 と いう [意味|いみ] です 。', 'Today: 〜てみる. 「叩いてみて」 means: give hitting it a try.'],
      JmWhy: ['ためしに やる と 、 クリティカル が [出|で]やすく なります 。 でも 、 たまに [外|はず]れます よ 。', 'A try makes a critical hit more likely. But now and then it misses.'],
      JmYou: ['あなた の [番|ばん] です 。 「 〜 て みて 」 で 、 {mimo} に [頼|たの]んで ください 。', 'Your turn. Ask {name} with 〜てみて.'],
      JmGot: ['いい です ね ！ ためして みる の は [大事|だいじ] です 。', 'Nice! Trying things out matters.'],
      JsHello: ['[今日|きょう] は 「 〜 て しまう 」 です 。 「 [倒|たお]して しまえ ！ 」 「 [倒|たお]しちゃえ ！ 」 は 、 [最後|さいご] まで やって 、 と いう [意味|いみ] です 。', 'Today: 〜てしまう. 「倒してしまえ!」「倒しちゃえ!」: finish it off!'],
      JsWhy: ['[弱|よわ]って いる [相手|あいて] に は 、 [二倍|にばい] の ダメージ です 。 [元気|げんき] な [相手|あいて] に は 、 ふつう の [攻撃|こうげき] です 。', 'On a worn-out foe it does double damage. On a fresh one it’s a plain hit.'],
      JsYou: ['あなた の [番|ばん] です 。 「 〜 ちゃえ 」 で 、 {mimo} に [言|い]って ください 。', 'Your turn. Tell {name} with 〜ちゃえ.'],
      JsGot: ['やりました ね ！', 'You did it!'],
      JnHello: ['[今日|きょう] は 「 〜 ながら 」 です 。 「 よけ ながら [叩|たた]いて 」 で 、 {mimo} は [二|ふた]つ の こと を [同時|どうじ]に します 。', 'Today: 〜ながら. With 「よけながら叩いて」, {name} does two things at once.'],
      JnWhy: ['よけ ながら [攻撃|こうげき] する と 、 [相手|あいて] の [次|つぎ] の [攻撃|こうげき] は [当|あ]たりません 。 「 よけます 」 の 「 ます 」 を とって 、 「 ながら 」 を つけます 。', 'Attack while dodging, and the foe’s next attack misses. Take the ます off よけます and add ながら.'],
      JnYou: ['あなた の [番|ばん] です 。 よけ ながら [攻撃|こうげき] して ください 。', 'Your turn. Attack while dodging.'],
      JnGot: ['うまい です ね ！ もう [当|あ]たりません よ 。', 'Smooth! Nothing will hit now.'],
      JoHello: ['[今日|きょう] は 「 〜 て おく 」 です 。 「 [石|いし] を [拾|ひろ]って おいて 」 は 、 [次|つぎ] の ため に [今|いま] [拾|ひろ]って 、 と いう [意味|いみ] です 。', 'Today: 〜ておく. 「石を拾っておいて」: pick up the stone now, ready for later.'],
      JoWhy: ['この ターン は [準備|じゅんび] だけ です 。 でも 、 [次|つぎ] の [攻撃|こうげき] は [二倍|にばい] に なります 。', 'This turn is only the getting ready. But the next attack hits double.'],
      JoYou: ['あなた の [番|ばん] です 。 {mimo} に [石|いし] を [拾|ひろ]って おいて もらいましょう 。', 'Your turn. Have {name} pick up the stone ahead of time.'],
      JoGot: ['これ で [準備|じゅんび] [完了|かんりょう] です ！', 'Now you’re ready!'],
    },
  };
  for (const [l, t] of Object.entries(LINES)) { const X0 = T.LX[l]; if (!X0) continue; for (const [k, v] of Object.entries(t)) if (!X0[k]) X0[k] = v; }
  // the demonstration at the board (STORY.demoLine: the sentence whole in the language, its marked words glossed)
  const DEMO = BATTLE._.tacDemo || (BATTLE._.tacDemo = {});
  Object.assign(DEMO, {
    Zr: { zh: '[看|kàn] ： [打倒|dǎ dǎo] [红色|hóng sè] [的|de] ！ [打|dǎ] [是|shì] [动作|dòng zuò] ， [倒|dǎo] [是|shì] [结果|jié guǒ] 。 [被|bèi] [打倒|dǎ dǎo] [的|de] [会|huì] [停|tíng] [一|yī] [回合|huí hé] 。',
      en: 'Watch: “Knock the red one down!” 打 is the action, 倒 the result. One that’s knocked down sits out a round.',
      marks: { zh: [['[打倒|dǎ dǎo]', 'knock down'], ['[结果|jié guǒ]', 'result'], ['[停|tíng] [一|yī] [回合|huí hé]', 'sits out a round']] } },
    Zd: { zh: '[看|kàn] ： [打|dǎ] [得|de] [好|hǎo] ！ [再|zài] [打|dǎ] [蓝色|lán sè] [的|de] ！ [先|xiān] [夸|kuā] {mimo} ， [它|tā] [下|xià] [一|yī] [下|xià] [就|jiù] [是|shì] [暴击|bào jī] 。',
      en: 'Watch: “Nice hit! Now hit the blue one!” Praise {mimo} first, and its next hit is a critical one.',
      marks: { zh: [['[打|dǎ] [得|de] [好|hǎo]', 'nice hit (hit + 得 + well)'], ['[再|zài]', 'again'], ['[暴击|bào jī]', 'critical hit']] } },
    Zq: { zh: '[看|kàn] ： [跳|tiào] [过去|guò qù] [打|dǎ] [红色|hóng sè] [的|de] ！ {mimo} [跳|tiào] [到|dào] [那边|nà biān] [去|qù] ， [下|xià] [一|yī] [次|cì] [就|jiù] [打|dǎ] [不|bù] [到|dào] [它|tā] 。',
      en: 'Watch: “Jump over and hit the red one!” {mimo} leaps over there, so the next attack can’t reach it.',
      marks: { zh: [['[跳|tiào] [过去|guò qù]', 'jump over (there)'], ['[打|dǎ] [不|bù] [到|dào]', 'can’t reach (with a hit)']] } },
    Zb: { zh: '[看|kàn] ： [把|bǎ] [它|tā] [推|tuī] [到|dào] [远处|yuǎn chù] ！ [累|lèi] [了|le] [的|de] [小默默|xiǎo mò mò] [就|jiù] [被|bèi] [推|tuī] [走|zǒu] [了|le] 。',
      en: 'Watch: “Push it far away!” A worn-out hushling gets pushed right out.',
      marks: { zh: [['[把|bǎ]', '(who comes first)'], ['[推|tuī] [到|dào]', 'push to'], ['[远处|yuǎn chù]', 'far away']] } },
    Jm: { ja: '[見|み]て ください 。 「 [赤|あか]い の を [叩|たた]いて みて ！ 」 ためしに やる と 、 クリティカル が [出|で]やすい です 。',
      en: 'Watch. “Give the red one a try!” Trying makes a critical hit more likely.',
      marks: { ja: [['[叩|たた]いて みて', 'give hitting it a try'], ['ためしに', 'as a try'], ['クリティカル', 'critical hit']] } },
    Js: { ja: '[見|み]て ください 。 「 [倒|たお]しちゃえ ！ 」 [弱|よわ]って いる [相手|あいて] なら 、 [一気|いっき]に [倒|たお]せます 。',
      en: 'Watch. “Finish it off!” If the foe is worn out, it goes down in one go.',
      marks: { ja: [['[倒|たお]しちゃえ', 'finish it off'], ['[弱|よわ]って いる', 'worn out'], ['[一気|いっき]に', 'in one go']] } },
    Jn: { ja: '[見|み]て ください 。 「 よけ ながら [叩|たた]いて ！ 」 {mimo} は よけ ながら [攻撃|こうげき] します 。',
      en: 'Watch. “Dodge while you hit!” {mimo} attacks and dodges at the same time.',
      marks: { ja: [['よけ ながら', 'while dodging'], ['[攻撃|こうげき]', 'attack']] } },
    Jo: { ja: '[見|み]て ください 。 「 [石|いし] を [拾|ひろ]って おいて ！ 」 [今|いま] [拾|ひろ]って おく と 、 [次|つぎ] の [一撃|いちげき] が [強|つよ]く なります 。',
      en: 'Watch. “Pick up the stone, ready for later!” Picked up now, the next blow is stronger.',
      marks: { ja: [['[拾|ひろ]って おいて', 'pick it up (ahead of time)'], ['[次|つぎ] の [一撃|いちげき]', 'the next blow']] } },
  });
  // the lesson's example: the move on the first dummy, by its color
  function example(k, x, G, f) {
    const L = G.L, c = f ? f.color : 'red';
    const clause = v => P.sayClause(L, v, f || x.targetable()[0], { adjs: [c] });
    const np = clause('hit').replace(/^\S+\s*/, '');                       // (zh: the verb goes first; drop it)
    const jnp = () => clause('hit').replace(/\s*\S+$/, '');                // (ja: the verb goes last)
    switch (k) {
      case 'Zr': return `[打倒|dǎ dǎo] ${np} ！`;
      case 'Zd': return `[打|dǎ] [得|de] [好|hǎo] ！ [再|zài] [打|dǎ] ${np} ！`;
      case 'Zq': return `[跳|tiào] [过去|guò qù] [打|dǎ] ${np} ！`;
      case 'Zb': return `[把|bǎ] ${np} [推|tuī] [到|dào] [远处|yuǎn chù] ！`;
      case 'Jm': return `${jnp()} [叩|たた]いて みて ！`;
      case 'Js': return `${jnp()} [倒|たお]しちゃえ ！`;
      case 'Jn': return `よけ ながら ${jnp()} [叩|たた]いて ！`;
      default: return '[石|いし] を [拾|ひろ]って おいて ！';
    }
  }
  T.specsHooks.push((specs, opts) => {
    const k = String(opts.focus || '').slice(4);
    if (!opts.practice || !MV[k]) return;
    const x = X(), cs = ['red', 'blue', 'green', 'yellow', 'white'].filter(c => x.knows('a.' + c));
    const colors = (cs.length >= 2 ? x.shuffle(cs) : ['red', 'blue']).slice(0, 2);
    specs.length = 0; colors.forEach(c => specs.push(x.normFoe({ kind: 'dummy', color: c, size: 'small', hp: 9 }, specs.length)));
  });
  for (const k of KEYS) {
    T.lessons[k] = async (x, G) => {
      await x.intro();
      x.ST.shot('coach');
      await H.coach(k + 'Hello');
      G.tacLesson = { k, got: 0 };
      const look = H.line('bLook'), d = x.targetable()[0], ex0 = example(k, x, G, d);
      await x.coachSay([`${look[0]} «${ex0}»`, `${look[1]} ${(DEMO[k] && DEMO[k].en) ? String(DEMO[k].en).replace(/^Watch:?\s*/, '').replace(/\{mimo\}/g, G.name) : ''}`]);
      // Mimo does it (the demonstration's hits don't count; a try lands its crit)
      const r = P.parse(H.plain(ex0), x.ctx());
      if (r && r.ok) {
        x.judge(r);
        const auto0 = G.auto;
        G.auto = Object.assign({}, auto0 || {}, { timing: 'perfect', miru: 'crit' });
        try {
          x.say(x.A.you, H.plain(ex0), { cls: 'you', dur: 2.6 });
          if (r.kind === 'tac') await T.perform(r);
          else for (const c of r.clauses) { if (!c.target || !c.target.alive) continue; await (c.tacRun ? c.tacRun(c) : x.MOVES[c.verb](c)); }
        } finally { G.auto = auto0; }
        for (const f of G.foes) { f.hp = f.maxHp; f.gramDown = 0; if (f.species === 'dummy') f.tilt = 0; else { f.lean = 0; f.sy = 1; } }
        G.gramDodge = 0; G.gramPrep = false;
        x.refreshLabels();
      }
      await H.coach(k + 'Why');
      await H.coach(k + 'You');
      for (;;) {
        x.setupScaffolds();
        const f0 = x.targetable()[0];
        x.UI.rung(`Skill · ${esc(MV[k].rung)}: <b>«${x.UI.esc(H.plain(example(k, x, G, f0)))}»</b>`);
        G.roundLog0 = G.stats.gradeLog.length;
        await T.lessonLoop(x, G, {
          after: async q => {
            const Ls = G.tacLesson;
            if (!q || !q.gram || !q.gram.some(m => m.k === k && m.ok)) return;
            Ls.got++;
            if (T.learn(k)) T.learnedBanner(k);
            if (Ls.got === 1) await H.coach(k + 'Got');
          },
        });
        await x.practiceCheer();
        if (!(await x.practiceCard())) break;
        G.round++;
        await T.newDummies(x, G, 2);
      }
      x.ST.shot('coach');
      await x.coachSay('pDone');
      return 'done';
    };
  }

  // ------------------------------------------------------------ the checks (tests)
  // every notation string here is valid (CJK.validate): [] when clean
  api.check = () => {
    const C = CJ(); if (!C || !C.validate) return [];
    const out = [], chk = (where, s, l) => { const p = C.validate(String(s).replace(/\{mimo\}/g, l === 'zh' ? '[米莫|Mǐ mò]' : 'ミモ'), l); if (p.length) out.push({ where, src: s, problems: p }); };
    for (const [l, t] of Object.entries(LINES)) for (const [k, v] of Object.entries(t)) chk(k, v[0], l);
    for (const k of KEYS) { const D = DEMO[k], l = MV[k].l; chk('DEMO.' + k, D[l], l); (D.marks[l] || []).forEach(([w]) => chk('DEMO.' + k + ' mark', w, l)); }
    RES.hit.concat(RES.push, RES_OLD, PLACES, BA.push, BA.hit, [ZAI]).forEach(s => chk('zh word', s, 'zh'));
    CHEER.concat(DIR).forEach(sl => sl.alts.forEach(s => chk('zh phrase', s, 'zh')));
    NAGARA[0].alts.concat(OKU.ok, OKU.dict, OKU.te, STONE).forEach(s => chk('ja phrase', s, 'ja'));
    for (const [l, t] of Object.entries(SLIP)) for (const [k, [, w]] of Object.entries(t)) for (const m of String(w).match(/«([^»]+)»/g) || []) chk('why ' + k, m.slice(1, -1), l);
    for (const k of KEYS) chk('mark ' + k, MV[k].mark, MV[k].l);
    try { const L = _.LANGS.ja; if (L) { const f = jaForms(L); for (const g of Object.values(f)) for (const list of Object.values(g)) for (const [w] of list) chk('ja form', w, 'ja'); } } catch (e) { out.push({ where: 'ja forms', problems: [String(e)] }); }
    return out;
  };
  // ordinary commands parse exactly as before with every move on (a running fight in zh or ja): [] when they all match
  api.regress = list => {
    const x = X(); if (!x || !x.G || !x.G.running) return ['start a fight first'];
    const keep = T.force;
    T.force = KEYS.join(' ') + ' ' + (keep || 'ADBECYR');
    const sum = r => JSON.stringify(r && r.ok ? { kind: r.kind, canon: r.canon, recast: !!r.recast, errors: (r.errors || []).map(e => e.kind), fixes: r.fixes || [], gram: r.gram || null,
      clauses: (r.clauses || []).map(c => [c.verb, c.target && c.target.id, c.partKey || null, (c.errors || []).map(e => e.kind).join('+')]) } : { fail: r && r.reason, word: r && r.word });
    const bad = [];
    try {
      for (const t of list) {
        const a = sum(parse1(t, x.ctx())), b = sum(P.parse(t, x.ctx()));
        if (a !== b) bad.push({ text: t, before: a, now: b });
      }
    } finally { T.force = keep; }
    return bad;
  };
  api.keys = keysOf; api.augmented = augmented; api.rebuild = rebuild; api.jaForms = jaForms;
  _.gram = api;
})();
