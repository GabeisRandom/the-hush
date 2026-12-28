'use strict';
// GRAM, the grammar lessons for zh / ja (DESIGN.md §21.35 wave 2, G: grammar up to B1 = HSK 3.0 band 4 / JLPT N3).
// The data: js/gram_zh.js and js/gram_ja.js set window.GRAM_DATA[lang] = { v, units: [{ id, title, seal }], points: [{ id, unit,
// level, title, en, audit, scene, card, pick, order, fix, say, wild? }] }, in CJK.md's notation (the format is in the wave's brief and
// in check() below). APPEND-ONLY: saves keep the learned ids. No data: no lessons, and nothing else changes.
//   At the script school (SCHOOL.extras: the row G in the teacher's list, zh and ja, once you've met the teacher): the grammar menu
//   (a unit at a time, ◀ ▶; each lesson opens when the one before it is passed, learned ones replay; the teacher suggests about 2 a
//   day and never locks), a lesson ({mimo} learns it with you: the scene, whole in the language with EN on request (its English
//   under it for a beginner, before the weave's whole lines begin), never mixed by the weave; the card; 6–9 practice questions: pick, put in order, fix {mimo}'s sentence, say it, graded S–D like the time worlds;
//   stars by mistakes), each finished unit's seal and 30 coins, a TALK cosmetic once every unit is stamped, and the grammar book
//   (every point; a learned one opens its card and can be practiced again). GRAM.open() opens the book anywhere (the level page's
//   Grammar row), in the school's panel.
//   Elsewhere: flashcards.js turns each learned point into a grammar card (state.flash.gr); talk/meter.js shows a Grammar row.
//   Spotting: a point's `wild` regex is tested on every line the speech bubble shows whole in the language (UI.drawLine, wrapped
//   here); the book shows "Seen 37 times in the game, e.g. «…»" for points not learned yet.
// State: G.state.gram[lang] = { learned: { id: { t, stars, n } }, seals: { unit: t }, day: { d, n }, seen: { id: { n, ex } }, intro,
//   gift }, made on the first write (es / pt / de never get one); the review schedule is flashcards.js's state.flash.gr.
// API: data(lang) · point(id, lang?) · learned(id, lang?) · learnedIds(lang?) · grade(sayItem, text, lang?) → { ok, letter, kind, tip }
//   · ask(sayItem, o) (UI.command, anywhere) → { ok, letter, text, ms, kind } or null · card(id) (UI.card) · open(o?) · summary(lang?)
//   · _.check(lang) → [] (every problem, as a sentence) · _.t (test drivers: learn, forget, lesson, step, drive, …)
const GRAM = (() => {
  let GG = null;
  const G = () => GG || (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const isCJ = l => l === 'zh' || l === 'ja';
  const LANG = () => { const g = G(); return (g && g.state && g.state.lang) || (typeof LEX !== 'undefined' && LEX.lang) || 'es'; };
  const INK = '#2b2235', PAPER = '#fffaf0', RED = '#c8322a';
  const PER_DAY = 2, COINS = 30;
  const TAG = l => (l === 'zh' ? 'zh-Hans' : 'ja');
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const snd = k => { try { Sound.play(k); } catch (e) { /* (no sound) */ } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const down = (letter, n) => 'SABCD'[Math.max(0, Math.min(4, 'SABCD'.indexOf(letter) + n))];
  const todayN = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const cmode = l => { try { return CJK.mode(l); } catch (e) { return 'roman'; } };
  const str = s => (typeof s === 'string' ? s : s == null ? '' : String(s));
  const plain = (src, l, o) => { try { return CJK.plain(str(src), Object.assign({ lang: l }, o || {})); } catch (e) { return str(src); } };
  const chars = (src, l) => { try { return CJK.chars(str(src), { lang: l }); } catch (e) { return str(src); } };
  const jh = (src, l, o) => { try { return CJK.html(str(src), Object.assign({ lang: l }, o || {})); } catch (e) { return E(src); } };
  const sameS = (a, b, l) => { try { return CJK.same(a, b, l); } catch (e) { return a === b; } };
  const mimoName = () => { const g = G(); return (g && g.state && g.state.mimoName) || 'Mimo'; };
  // English from the data, escaped, with {mimo} filled in
  // (in pinyin / rōmaji mode, a word written plainly in the English is read the way the mode shows it: «呢 after a word» → «ne after
  // a word», CJK.enText. The final polish pass, 2026-12-11)
  const EN = s => { const t = str(s).replace(/\{mimo\}/g, mimoName()); try { return E(CJK.enText(t, LANG())); } catch (e) { return E(t); } };
  // {mimo} as a speaker's tag, in the language (CJK.md: the default name is 米莫 / ミモ)
  const mimoTag = l => plain(CJK.mimoSrc(l), l);      // (the name you gave it there: mimoname.js)
  const met = () => { const g = G(); return !!(g && g.state && g.state.school && g.state.school.met); };
  const teacherWho = l => (l === 'ja' ? 'Mori-sensei' : 'Teacher Lin');

  // ------------------------------------------------------------ the teacher's own lines (the say bar: mixed by the weave, like the school's)
  const LN = {
    zh: {
      first: ['[语法|yǔ fǎ] [就|jiù] [像|xiàng] [句子|jù zi] [的|de] [骨架|gǔ jià] 。 [我们|wǒ men] [一|yī] [步|bù] [一|yī] [步|bù] [来|lái] 。', 'Grammar is like a sentence’s skeleton. Let’s take it one step at a time.'],
      menu: ['[今天|jīn tiān] [学|xué] [哪|nǎ] [一|yī] [课|kè] ？', 'Which lesson today?'],
      enough: ['[今天|jīn tiān] [已经|yǐ jīng] [学|xué] [了|le] [两|liǎng] [课|kè] ， [真|zhēn] [不错|bù cuò] 。 [还|hái] [想|xiǎng] [学|xué] [也|yě] [可以|kě yǐ] 。', 'You’ve already done two lessons today. Nice work. You can keep going if you like.'],
      scene: ['[先|xiān] [听|tīng] [一|yī] [听|tīng] 。', 'First, have a listen.'],
      card: ['[记住|jì zhù] [这个|zhè ge] [句型|jù xíng] 。', 'Remember this pattern.'],
      pick: ['[哪|nǎ] [句|jù] [对|duì] ？', 'Which one is right?'],
      meaning: ['[这|zhè] [句|jù] [话|huà] [是|shì] [什么|shén me] [意思|yì si] ？', 'What does this sentence mean?'],
      order: ['[把|bǎ] [这些|zhè xiē] [词|cí] [排|pái] [好|hǎo] 。', 'Put these words in order.'],
      fix: ['{mimo} [说错|shuō cuò] [了|le] 。 [你|nǐ] [来|lái] [改|gǎi] [一下|yī xià] 。', '{mimo} got it wrong. You fix it.'],
      say: ['[你|nǐ] [会|huì] [怎么|zěn me] [说|shuō] ？', 'How would you say it?'],
      end: ['[学会|xué huì] [了|le] ！', 'You’ve got it!'],
      unit: ['[这个|zhè ge] [单元|dān yuán] [学完|xué wán] [了|le] ！ [盖|gài] [个|gè] [章|zhāng] 。', 'This unit is done! Time for a stamp.'],
      book: ['[这|zhè] [是|shì] [你|nǐ] [的|de] [语法|yǔ fǎ] [笔记|bǐ jì] 。', 'These are your grammar notes.'],
      all: ['[所有|suǒ yǒu] [的|de] [单元|dān yuán] [都|dōu] [学完|xué wán] [了|le] ！ [太|tài] [棒|bàng] [了|le] ！', 'Every unit is done! Wonderful!'],
      gift: ['[送|sòng] [给|gěi] {mimo} [一|yī] [个|gè] [小|xiǎo] [礼物|lǐ wù] 。', 'A little present for {mimo}.'],
    },
    ja: {
      first: ['[文法|ぶんぽう] は 、 [文|ぶん] の [骨組|ほねぐ]み です 。 [一|ひと]つ ずつ [覚|おぼ]えましょう 。', 'Grammar is the frame of a sentence. Let’s learn it one piece at a time.'],
      menu: ['[今日|きょう] は どれ に します か ？', 'Which one will you do today?'],
      enough: ['[今日|きょう] は もう [二|ふた]つ やりました ね 。 よく できました 。 もっと やって も いい です よ 。', 'You’ve already done two today. Well done. You can do more if you like.'],
      scene: ['まず 、 [聞|き]いて みましょう 。', 'First, let’s listen.'],
      card: ['この [文型|ぶんけい] を [覚|おぼ]えましょう 。', 'Let’s remember this pattern.'],
      pick: ['どれ が [正|ただ]しい です か ？', 'Which one is right?'],
      meaning: ['この [文|ぶん] は どういう [意味|いみ] です か ？', 'What does this sentence mean?'],
      order: ['[言葉|ことば] を [正|ただ]しい [順番|じゅんばん] に [並|なら]べて ください 。', 'Put the words in the right order.'],
      fix: ['{mimo} が [間違|まちが]えました 。 [直|なお]して ください 。', '{mimo} made a mistake. Please fix it.'],
      say: ['どう [言|い]います か ？', 'How would you say it?'],
      end: ['よく できました ！', 'Well done!'],
      unit: ['この [単元|たんげん] は おしまい です 。 はんこ を [押|お]しましょう ！', 'This unit is finished. Let’s stamp it!'],
      book: ['[文法|ぶんぽう] ノート です よ 。 [習|なら]った こと が ぜんぶ [書|か]いて あります 。', 'Here’s your grammar notebook. Everything you’ve learned is written in it.'],
      all: ['ぜんぶ の [単元|たんげん] が [終|お]わりました 。 すばらしい ！', 'Every unit is finished. Wonderful!'],
      gift: ['{mimo} に 、 [小|ちい]さな プレゼント です 。', 'A little present for {mimo}.'],
    },
  };

  // ------------------------------------------------------------ the data, indexed (rebuilt when the data object or its size changes)
  const EMPTY = Object.freeze({ v: 1, units: [], points: [] });
  function data(l) {
    l = l || LANG();
    const d = typeof window !== 'undefined' && window.GRAM_DATA && window.GRAM_DATA[l];
    return d && typeof d === 'object' ? d : EMPTY;
  }
  // every notation string in a point
  function strings(p) {
    const out = [], add = s => { if (typeof s === 'string' && s) out.push(s); }, each = (a, f) => { if (Array.isArray(a)) a.forEach(x => { if (x) f(x); }); };
    add(p.title);
    each(p.scene, x => add(x.t));
    each((p.card || {}).ex, e => { if (Array.isArray(e)) add(e[0]); });
    each(p.pick, x => each(x.opts, add));
    each(p.order, x => { each(x.tiles, add); each(x.alt, a => each(a, add)); });
    each(p.fix, x => { add(x.bad); add(x.good); });
    each(p.say, x => { add(x.frame); add(x.model); each(x.want, w => [].concat(w).forEach(add)); each(x.no, n => each(n.has, h => [].concat(h).forEach(add))); });
    return out;
  }
  const IX = {};
  function ix(l) {
    l = l || LANG();
    const d = data(l), P = Array.isArray(d.points) ? d.points : [], U = Array.isArray(d.units) ? d.units : [];
    const k = IX[l];
    if (k && k.d === d && k.np === P.length && k.nu === U.length) return k;
    const byId = new Map(), units = [], uById = new Map(), unitOf = new Map();
    U.forEach(u => { if (u && typeof u.id === 'string' && u.id && !uById.has(u.id)) { const x = { id: u.id, title: str(u.title), seal: str(u.seal), points: [] }; uById.set(u.id, x); units.push(x); } });
    P.forEach(p => { if (!p || typeof p.id !== 'string' || !p.id || byId.has(p.id)) return; const u = uById.get(p.unit); if (!u) return; byId.set(p.id, p); u.points.push(p); unitOf.set(p.id, u); });
    const shown = units.filter(u => u.points.length);
    shown.forEach((u, i) => { u.n = i + 1; });
    // (the teaching order: unit by unit, as the menu shows them; inside a unit, the data's order)
    const I = { l, d, np: P.length, nu: U.length, byId, units: shown, unitOf, list: shown.flatMap(u => u.points) };
    IX[l] = I;
    return I;
  }
  // the lessons' words for the IME, typed answers (CJK.canon) and readings: fed to CJK's dictionary once, when a lesson, a card, a
  // review or an answer first needs them (never by the spotting, which runs on every line the bubble shows)
  const SRC = {};
  function sources(l) {
    const I = ix(l);
    if (SRC[l] === I || !isCJ(l) || typeof CJK === 'undefined') return;
    SRC[l] = I;
    if (I.list.length) { try { CJK.addSource(I.list.flatMap(strings), l); } catch (e) { console.error('[gram] sources', e); } }
  }
  const point = (id, l) => ix(l || LANG()).byId.get(id) || null;

  // ------------------------------------------------------------ the save's part
  function peek(l) { const g = G(), s = g && g.state && g.state.gram; return (s && s[l]) || null; }
  function S(l) {
    const g = G();
    if (!g || !g.state || !isCJ(l)) return { learned: {}, seals: {}, seen: {}, day: null };
    const s = g.state.gram || (g.state.gram = { v: 1 }), o = s[l] || (s[l] = {});
    o.learned = o.learned || {}; o.seals = o.seals || {}; o.seen = o.seen || {};
    return o;
  }
  const save = () => { const g = G(); if (g && g.save) { try { g.save(); } catch (e) { /* (storage blocked) */ } } };
  function learned(id, l) { const s = peek(l || LANG()); return !!(s && s.learned && s.learned[id]); }
  function learnedIds(l) { l = l || LANG(); const s = peek(l); if (!s || !s.learned) return []; const out = ix(l).list.filter(p => s.learned[p.id]).map(p => p.id); if (out.length) sources(l); return out; }
  const todayCount = l => { const s = peek(l), d = s && s.day; return d && d.d === todayN() ? d.n || 0 : 0; };
  const pay = n => { const g = G(); if (g && g.state) g.state.coins = (g.state.coins || 0) + n; };
  function sparkle(n) { try { const g = G(), M = g.sim.mimo; M.happy = 1.5; M.glow = 1; g.w3d.fx.sparkle(M.x, M.ry + 0.8, M.z, n || 18); } catch (e) { /* (no Mimo in view) */ } }

  // ------------------------------------------------------------ grading (the time worlds' grader, js/time_molinar.js: a fragment matches when
  // its characters are in what you typed, or CJK.contains finds it (pinyin / rōmaji / kana typing); a list needs all of its fragments)
  function hasCJ(text, src, l) {
    if (typeof CJK === 'undefined') return false;
    try { const ch = CJK.chars(src, { lang: l }).replace(/\s+/g, ''); if (/[぀-ヿ一-鿿0-9]/.test(ch) && String(text || '').replace(/\s+/g, '').includes(ch)) return true; } catch (e) { /* */ }
    try { return !!CJK.contains(text, src, l); } catch (e) { return false; }
  }
  // numbers typed in digits (ASCII or full-width, 1,000 too) count as the language's own numerals, so «100块» says «一百块»:
  // zh 100 一百, 15 十五, 1001 一千零一, 2 二 or 两 (两百, 两千…), 2026 also 二〇二六 / 二零二六; ja 100 百, 1000 千 or 一千, 10000 一万
  const HD = '〇一二三四五六七八九';
  function hanNum(n, l) {
    const four = (m, first) => {      // 1 ≤ m < 10000, place by place
      let s = '', gap = false;
      for (const [u, c] of [[1000, '千'], [100, '百'], [10, '十'], [1, '']]) {
        const d = Math.floor(m / u) % 10;
        if (!d) { if (s) gap = true; continue; }
        if (gap && l === 'zh') s += '零';
        gap = false;
        const bare = l === 'ja' ? d === 1 && u > 1 : u === 10 && d === 1 && !s && first;
        s += (bare ? '' : HD[d]) + c;
      }
      return s;
    };
    if (!(n >= 0) || n >= 1e8 || n !== Math.floor(n)) return [];
    if (n === 0) return l === 'zh' ? ['零', '〇'] : ['〇', 'ゼロ'];
    let s;
    if (n < 1e4) s = four(n, true);
    else {
      const a = Math.floor(n / 1e4), b = n % 1e4;
      s = (l === 'ja' && a === 1 ? '一' : four(a, true)) + '万' + (b ? (l === 'zh' && b < 1000 ? '零' : '') + four(b, false) : '');
    }
    const out = [s];
    if (l === 'zh') { const t = s.replace(/^二(?=[百千万])|(?<=[万])二(?=[千])/g, '两'); if (n === 2) out.push('两'); else if (t !== s) out.push(t); }
    if (l === 'ja' && /^千/.test(s)) out.push('一' + s);
    return out;
  }
  function numForms(text, l) {
    const t = String(text || '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
    if (!/[0-9]/.test(t) || (l !== 'zh' && l !== 'ja')) return [t];
    const runs = [];
    const mk = k => t.replace(/[0-9](?:[0-9]|,(?=[0-9]{3}))*/g, run => {
      const digits = run.replace(/,/g, ''), n = Number(digits), R = hanNum(n, l);
      if (digits.length >= 3 && !run.includes(',')) for (const z of l === 'zh' ? ['〇', '零'] : ['〇']) R.push([...digits].map(d => d === '0' ? z : HD[+d]).join(''));
      runs.push(R.length);
      return R.length ? R[Math.min(k, R.length - 1)] : run;
    });
    const out = [t, mk(0)];
    const most = Math.max(0, ...runs);
    for (let k = 1; k < most && k < 4; k++) out.push(mk(k));
    return [...new Set(out)];
  }
  function has(text, item, l) {
    if (Array.isArray(item)) return item.length > 0 && item.every(x => has(text, x, l));
    if (typeof item !== 'string' || !item.trim()) return false;
    const srcs = /[0-9０-９]/.test(item) && !/\[/.test(item) ? numForms(item, l) : [item];
    // (the name you gave Mimo there, mimoname.js, says 米莫 / ミモ where a line wants that)
    const tc = typeof CJK !== 'undefined' && CJK.mimoCanon ? CJK.mimoCanon(str(text), l) : str(text);
    return [...numForms(text, l), ...(tc !== str(text) ? numForms(tc, l) : [])].some(t => srcs.some(s => hasCJ(t, s, l)));
  }
  const keyLen = (s, l) => { try { return CJK.canonLoose(str(s), l).length; } catch (e) { return str(s).length; } };
  // (polish round 5) zh: a mistake's fragment found only by its sound (CJK.contains goes by syllables, so toneless «hui qu» is 会去
  // as much as 回去) where the model says the same syllables with its own words, and the answer says them that way (回去, «hui qu»,
  // «huiqu», «huí qù»): it reads as the model, not the mistake. Typed in the mistake's characters (会去) or with its tones (huì qù),
  // it's still the mistake.
  function modelSays(t, frag, model, l) {
    if (l !== 'zh' || typeof frag !== 'string' || typeof CJK === 'undefined' || !CJK.wordOf || !CJK.typed || !CJK.matchAt) return false;
    try {
      const ch = CJK.chars(frag, { lang: l }).replace(/\s+/g, '');
      if (ch && t.replace(/\s+/g, '').includes(ch)) return false;
      const f = CJK.wordOf(frag, l), m = CJK.wordOf(str(model), l), n = f.syl.length;
      if (!n) return false;
      let U = null;
      for (let p = 0; p + n <= m.syl.length; p++) {
        if (!f.syl.every((s, k) => s === m.syl[p + k]) || f.ch.every((c, k) => c === m.ch[p + k])) continue;
        const w = { src: '', l, ch: m.ch.slice(p, p + n), syl: m.syl.slice(p, p + n), tone: m.tone.slice(p, p + n) };
        U = U || CJK.typed(t, l).U;
        for (let i = 0; i < U.length; i++) { const r = CJK.matchAt(w, U, i, l); if (r && !r.toneBad) return true; }
      }
    } catch (e) { /* */ }
    return false;
  }
  // a say item: { en, frame?, model, want: [fragment | [fragments]], no?: [{ has: [fragments], tip }] }. The classic mistakes (no)
  // come first, since one can share the right answer's fragments (是…了…的 has 是 and 的). The right form is an S; about half the
  // model or less is an A ("the whole sentence for an S", the time worlds' «more»).
  function grade(item, text, l) {
    l = l || LANG();
    sources(l);
    const t = str(text).trim();
    if (!item || !t) return { ok: false, letter: 'D', kind: t ? 'none' : 'empty', tip: '' };
    for (const n of Array.isArray(item.no) ? item.no : []) if (n && Array.isArray(n.has) && n.has.length && has(t, n.has, l) && !n.has.some(f => modelSays(t, f, item.model, l))) return { ok: false, letter: 'D', kind: 'no', tip: str(n.tip) };
    if (!(Array.isArray(item.want) ? item.want : []).some(x => has(t, x, l))) return { ok: false, letter: 'D', kind: 'none', tip: '' };
    const mk = keyLen(item.model, l), tk = Math.max(...numForms(t, l).map(f => keyLen(f, l)));
    if (mk && tk < mk * 0.5) return { ok: true, letter: 'A', kind: 'short', tip: `Right! The whole sentence for an S: «${plain(item.model, l)}»` };
    return { ok: true, letter: 'S', kind: 'right', tip: '' };
  }
  // one say item in the command box (UI.command, the time worlds' ask), anywhere in the world: asked until it's said, or the box is
  // closed (null). A miss lowers the letter one step, «?» (the whole sentence) two. o: { title, icon, hint, placeholder, onMiss(g, n) }
  async function ask(item, o = {}) {
    const l = LANG();
    if (!item || !isCJ(l) || typeof UI === 'undefined' || !UI.command) return null;
    sources(l);
    const frame = item.frame ? plain(item.frame, l) : '', model = str(item.model);
    let misses = 0;
    for (;;) {
      const r = await UI.command({ name: mimoName(), icon: o.icon || 'star', title: o.title || str(item.en).replace(/\{mimo\}/g, mimoName()) || 'Say it', verbs: [], model, modelEn: o.modelEn || '',
        placeholder: frame ? `«${frame}»` : o.placeholder || '', hint: `${frame ? `«${frame}». ` : ''}${o.hint ? o.hint + ' ' : ''}Stuck? ? shows the whole sentence.` });
      if (!r || r.cancelled) return null;
      const h = typeof document !== 'undefined' && document.getElementById('command-hint'), peeked = !!(h && /^Try/.test(h.textContent || ''));
      const g = grade(item, r.text, l);
      if (g.ok) {
        const letter = down(g.letter, misses + (peeked ? 2 : 0));
        const why = g.kind === 'short' ? g.tip : peeked ? 'Right, with the example' : misses ? 'Right, on another try' : 'Just right!';
        try { UI.toast(`${letter} · ${why}`); } catch (e) { /* */ }
        snd(letter === 'S' ? 'chest' : 'review');
        try { if (cmode(l) === 'chars') CJK.used(r.text, model, { lang: l }); } catch (e) { /* */ }
        return { ok: true, letter, text: r.text, ms: r.ms, kind: g.kind, misses, peeked };
      }
      misses++; snd('wrong');
      try { G().sim.mimo.tiltT = 1.4; } catch (e) { /* */ }
      if (o.onMiss) { try { await o.onMiss(g, misses); } catch (e) { /* */ } }
      try { STORY.think(g.kind === 'no' && g.tip ? g.tip : misses >= 2 ? `Like this: «${plain(model, l)}»` : `Not quite… ${frame ? `«${frame}»` : 'use the pattern'}`, 6.5); } catch (e) { /* */ }
    }
  }

  // ------------------------------------------------------------ a point's card in the middle of the screen (UI.card, like the time worlds' cards)
  async function card(id, o = {}) {
    const l = o.lang || LANG(), p = point(id, l);
    if (!p || typeof UI === 'undefined' || !UI.card) return;
    css(); sources(l);
    const C = p.card || {};
    const ex = (Array.isArray(C.ex) ? C.ex : []).filter(e => Array.isArray(e) && typeof e[0] === 'string' && e[0])
      .map(([w, e]) => `<b>${jh(w, l, { ruby: 'always' })}</b><span>${EN(e)} <button data-act="say" data-text="${E(w)}" title="Hear it">🔊</button></span>`).join('');
    await UI.card(`<div class="tag">Grammar · ${E(p.level || '')}</div><div class="gtitle">${jh(p.title, l, { ruby: 'always', cap: false })}</div><div class="gen">${EN(p.en)}</div>`
      + (C.pattern ? `<div class="pat">${mixedHTML(C.pattern, p, l, { ruby: 'always' })}</div>` : '') + (ex ? `<div class="ex">${ex}</div>` : '')
      + (C.note ? `<div class="gnote">${mixedHTML(C.note, p, l)}</div>` : '') + '<div class="sub">E</div>', { kind: 'gr-card' });
  }

  // ------------------------------------------------------------ English with characters in it (a card's pattern and note, a prompt, a tip):
  // each run of characters in the mode, with the point's own readings (its notation says 了 is le, 得 is de) where it has them
  const RD = new WeakMap();
  // { c: char → syllable (zh), or kanji run → kana (ja); w: a bracket's whole word → its reading }, the most common of each
  function readings(p, l) {
    let m = RD.get(p); if (m) return m;
    const cnt = new Map(), wc = new Map(), bump = (M, k, r) => { let e = M.get(k); if (!e) M.set(k, e = {}); e[r] = (e[r] || 0) + 1; };
    for (const s of strings(p)) {
      let toks = []; try { toks = CJK.parse(s, l); } catch (e) { continue; }
      for (const t of toks) for (const g of t.segs || []) {
        if (!g.han || !g.r) continue;
        bump(wc, g.s, g.r);
        if (l === 'zh') { const ch = [...g.s], sy = g.r.split(' '); if (ch.length === sy.length) ch.forEach((c, i) => bump(cnt, c, sy[i])); }
        else bump(cnt, g.s, g.r);
      }
    }
    const top = M => { const out = new Map(); for (const [k, e] of M) { let b = '', n = 0; for (const r in e) if (e[r] > n) { n = e[r]; b = r; } out.set(k, b); } return out; };
    m = { c: top(cnt), w: top(wc) };
    RD.set(p, m);
    return m;
  }
  const HAN = /[㐀-䶿一-鿿豈-﫿々]/;
  const CJRUN = /(\[[^\]|]+\|[^\]]*\][぀-ゟ]*)|([぀-ヿ㐀-䶿一-鿿豈-﫿々，。！？、：；「」『』（）《》]+)/g;
  // a run written plainly → the notation: zh word by word (the point's own word, else the dictionary's, with the point's reading
  // of a one-character word: 了 le, 得 de, 呢 ne); ja: its kanji with the point's readings (the rest the dictionary reads)
  function runSrc(run, p, l) {
    const m = p ? readings(p, l) : { c: new Map(), w: new Map() };
    if (l === 'zh') {
      let segs = null; try { segs = CJK.lookup(run, 'zh'); } catch (e) { segs = null; }
      if (!segs) return [...run].map(c => (HAN.test(c) && m.c.get(c) ? `[${c}|${m.c.get(c)}]` : c)).join(' ');
      return segs.map(g => {
        const ch = [...g.s], r = m.w.get(g.s) || (ch.length === 1 && m.c.get(g.s)) || g.r || '';
        return ch.every(c => HAN.test(c)) && r && r.split(' ').length === ch.length ? `[${g.s}|${r}]` : g.s;
      }).join(' ');
    }
    return run.replace(/[㐀-䶿一-鿿豈-﫿々]+/g, k => (m.w.get(k) || m.c.get(k) ? `[${k}|${m.w.get(k) || m.c.get(k)}]` : k));
  }
  function mixedHTML(text, p, l, o) {
    const s = str(text).replace(/\{mimo\}/g, mimoName()); let out = '', last = 0;
    s.replace(CJRUN, (m, br, run, at) => { out += E(s.slice(last, at)) + jh(br || runSrc(run, p, l), l, Object.assign({ cap: false }, o || {})); last = at + m.length; return m; });
    return out + E(s.slice(last));
  }

  // ------------------------------------------------------------ the look (the school's panel and its sc-* classes; these are the extras)
  function css() {
    if (typeof document === 'undefined' || document.getElementById('gr-css')) return;
    const s = document.createElement('style'); s.id = 'gr-css';
    s.textContent = `
body #sc-panel .sc-body .cjk rt { font: 600 .42em/1.1 "Segoe UI", sans-serif; color: ${RED}; opacity: .85; }
body #sc-panel .gr-scene { display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 660px; text-align: left; }
body #sc-panel .gr-ln { display: flex; align-items: flex-start; gap: 8px; padding: 6px 10px; border-radius: 14px; background: #fff; border: 2px solid rgba(43,34,53,.16); box-shadow: 0 3px 0 rgba(43,34,53,.08); animation: scpop .35s ease-out; }
body #sc-panel .gr-ln.t { border-color: rgba(200,50,42,.5); background: #fffdf6; }
body #sc-panel .gr-ln.m { border-color: #21a493; background: #effaf6; flex-direction: row-reverse; } body #sc-panel .gr-ln.m .bx { text-align: right; }
body #sc-panel .gr-ln.o { border-color: #3f7fc9; background: #f1f6fc; }
body #sc-panel .gr-ln.old { opacity: .6; box-shadow: none; animation: none; }
body #sc-panel .gr-ln.bad .tx { text-decoration: underline wavy rgba(200,50,42,.6); text-underline-offset: 7px; }
body #sc-panel .gr-ln .who { flex: 0 0 auto; font: 800 12px "Segoe UI", sans-serif; padding: 2px 9px; border-radius: 99px; background: ${INK}; color: ${PAPER}; margin-top: 6px; white-space: nowrap; }
body #sc-panel .gr-ln.t .who { background: ${RED}; } body #sc-panel .gr-ln.m .who { background: #21a493; } body #sc-panel .gr-ln.o .who { background: #3f7fc9; }
body #sc-panel .gr-ln .bx { flex: 1; min-width: 0; }
body #sc-panel .gr-ln .tx, body #sc-panel .gr-ex .tx, body #sc-panel .gr-sent .tx, body #sc-panel .gr-line .tx { font-size: 22px; line-height: 1.6; }
body #sc-panel .gr-ln .en { display: none; font: italic 600 14px "Segoe UI", sans-serif; opacity: .75; margin-top: 2px; }
body #sc-panel .gr-ln.en-on .en { display: block; }
body #sc-panel .gr-ln .tools { flex: 0 0 auto; display: flex; gap: 4px; align-items: center; margin-top: 3px; }
body #sc-panel .gr-enb { height: 24px; font: 800 11px "Segoe UI", sans-serif; border: 2px solid ${INK}; border-radius: 8px; background: #fff; color: ${INK}; padding: 0 6px; cursor: pointer; }
body #sc-panel .gr-ln.en-on .gr-enb { background: #f2c14e; }
body #sc-panel .gr-card { width: 100%; max-width: 660px; box-sizing: border-box; text-align: left; background: #fff; border: 3px solid ${INK}; border-radius: 16px; padding: 10px 16px 12px; box-shadow: 0 5px 0 rgba(43,34,53,.15); }
body #sc-panel .gr-ttl { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; } body #sc-panel .gr-ttl .tx { font-size: 30px; line-height: 1.5; }
body #sc-panel .gr-lv { flex: 0 0 auto; font: 900 11px Bahnschrift, "Segoe UI", sans-serif; color: #fff; background: #3f7fc9; border: 2px solid ${INK}; border-radius: 8px; padding: 1px 6px; white-space: nowrap; }
body #sc-panel .gr-mean { font: 700 16px "Segoe UI", sans-serif; opacity: .75; }
body #sc-panel .gr-pat { margin: 8px 0 6px; padding: 6px 12px; background: #fff3c4; border: 2px dashed #d9a03a; border-radius: 12px; font: 700 19px/1.7 "Segoe UI", sans-serif; }
body #sc-panel .gr-note { font: 600 15px/1.5 "Segoe UI", sans-serif; }
body #sc-panel .gr-exs { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; border-top: 2px dashed rgba(43,34,53,.15); padding-top: 6px; }
body #sc-panel .gr-ex { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; } body #sc-panel .gr-ex .e { font: 600 14px "Segoe UI", sans-serif; opacity: .7; }
body #sc-panel .gr-opts .sc-opt { min-width: 0; max-width: 100%; text-align: left; font-size: 20px; }
body #sc-panel .gr-opts .sc-opt .tx { line-height: 1.6; }
body #sc-panel .gr-opts.en .sc-opt { font-size: 16px; }
body #sc-panel .gr-sent { display: flex; align-items: center; gap: 8px; padding: 6px 16px; border: 3px solid #8a5f3e; border-radius: 12px; background: #fdf3dc; }
body #sc-panel .gr-line { min-height: 64px; width: min(560px, 100%); box-sizing: border-box; border: 3px dashed rgba(43,34,53,.35); border-radius: 14px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; padding: 6px 10px; }
body #sc-panel .gr-line.right { border-style: solid; border-color: #2f8a4a; background: #e4f5e7; } body #sc-panel .gr-line.shown { border-style: solid; border-color: #d9a03a; background: #fff3c4; }
body #sc-panel .gr-line.wrong { border-color: ${RED}; animation: scshake .35s; }
body #sc-panel .gr-line .gr-ph { opacity: .35; font-size: 22px; }
body #sc-panel .gr-tiles { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; max-width: 660px; }
body #sc-panel .gr-tile { position: relative; min-width: 54px; padding: 6px 12px 6px 18px; border: 3px solid ${INK}; border-radius: 12px; background: #fff; color: ${INK}; cursor: pointer; font-size: 22px; box-shadow: 0 4px 0 rgba(43,34,53,.18); }
body #sc-panel .gr-tile:hover { background: #fff3c4; } body #sc-panel .gr-tile.used { visibility: hidden; }
body #sc-panel .gr-tile kbd { position: absolute; left: 5px; top: 2px; font: 800 10px "Segoe UI", sans-serif; opacity: .5; }
body #sc-panel .gr-piece { font-size: 22px; padding: 2px 9px; border: 2px solid #d9a03a; border-radius: 10px; background: #fff3c4; color: ${INK}; cursor: pointer; }
body #sc-panel .gr-frame { font-size: 22px; padding: 2px 12px; border-radius: 10px; background: #f3eadb; }
body #sc-panel input.gr-in { width: min(540px, calc(100% - 8px)); font: 600 22px "Segoe UI", sans-serif; text-align: left; }
body #sc-panel input.gr-in.right { border-color: #2f8a4a; background: #e4f5e7; } body #sc-panel input.gr-in.wrong { border-color: ${RED}; animation: scshake .35s; }
body #sc-panel .gr-show, body #sc-panel .gr-check, body #sc-panel .gr-undo, body #sc-panel .gr-prac { white-space: nowrap; }
body #sc-panel .gr-why { font: 600 15px/1.5 "Segoe UI", sans-serif; color: ${INK}; max-width: 640px; }
body #sc-panel .gr-why .ok { color: #2f6f4a; } body #sc-panel .gr-why .no { color: ${RED}; }
body #sc-panel .gr-grade { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 3px solid ${INK}; font: 900 18px Bahnschrift, sans-serif; color: #fff; vertical-align: middle; margin-right: 6px; }
body #sc-panel .gr-grade.S { background: #e0a020; } body #sc-panel .gr-grade.A { background: #21a493; } body #sc-panel .gr-grade.B { background: #3f7fc9; } body #sc-panel .gr-grade.C { background: #8a5ab0; } body #sc-panel .gr-grade.D { background: #8a8f9e; }
body #sc-panel .gr-row .t b { font-size: 21px; font-weight: 600; }
body #sc-panel .gr-bp { display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; margin: 3px 0; padding: 4px 8px; border-radius: 10px; background: #fff; border: 2px solid rgba(43,34,53,.14); color: ${INK}; font: inherit; text-align: left; cursor: pointer; }
body #sc-panel button.gr-bp:hover { background: #fff3c4; } body #sc-panel .gr-bp.off { cursor: default; background: #faf6ec; } body #sc-panel .gr-bp.off .t b { opacity: .55; }
body #sc-panel .gr-bp .t { flex: 1; min-width: 0; } body #sc-panel .gr-bp .t > b { display: block; font-size: 20px; font-weight: 600; } body #sc-panel .gr-bp .t > span { display: block; font-size: 12.5px; opacity: .7; }
body #sc-panel .gr-bp .t > span.seen { opacity: 1; color: #2f6f4a; font-weight: 700; } body #sc-panel .gr-bp .t > span.seen .cjk { font-size: 15px; font-weight: 600; }
body #sc-panel .gr-bp .st { width: 54px; text-align: right; color: #d9a03a; letter-spacing: 1px; }
body #sc-panel .gr-seal { display: flex; justify-content: center; margin: 6px 0; }
body #sc-panel .gr-seal span { display: grid; place-items: center; width: 110px; height: 110px; background: ${RED}; color: ${PAPER}; border-radius: 10px; transform: rotate(-6deg); font-size: 76px; font-weight: 400; box-shadow: inset 0 0 0 6px ${RED}, inset 0 0 0 9px ${PAPER}; animation: grstamp .5s cubic-bezier(.3,1.6,.5,1); }
@keyframes grstamp { from { transform: rotate(-6deg) scale(1.8); opacity: 0; } }
.card.gr-card { max-width: min(600px, calc(100vw - 24px)); }
.card.gr-card .gtitle { font-size: 30px; margin: 4px 0 0; } .card.gr-card .gen { font-size: 14px; opacity: .7; font-weight: 700; }
.card.gr-card .pat { display: inline-block; margin: 8px 0 2px; padding: 4px 12px; background: #fff3c4; border: 2px dashed #d9a03a; border-radius: 12px; font: 700 17px/1.7 "Segoe UI", sans-serif; }
.card.gr-card .ex { display: grid; grid-template-columns: auto auto; gap: 4px 14px; justify-content: center; align-items: center; margin: 8px 0; font-size: 18px; text-align: left; }
.card.gr-card .ex b { color: #b05a1e; font-weight: 600; } .card.gr-card .ex button { border: 2px solid ${INK}; border-radius: 8px; background: transparent; font-size: 11px; padding: 0 5px; cursor: pointer; }
.card.gr-card .gnote { max-width: 460px; margin: 6px auto; font-size: 14px; line-height: 1.45; }
@media (max-width: 560px) { body #sc-panel .gr-ln .tx, body #sc-panel .gr-tile, body #sc-panel .gr-piece { font-size: 19px; } body #sc-panel .gr-ttl .tx { font-size: 24px; } }`;
    document.head.appendChild(s);
  }

  // ------------------------------------------------------------ a session in the school's panel. Inside the school (the row's run(kit)) every
  // wait goes through the kit (kit.wait() resolves { quit } on Esc or ✕); on our own (GRAM.open: the book from the level page) the panel
  // is the same, and closing it (Esc, ✕) ends the session. Each question resolves its own promise, raced against that wait.
  let CUR = null, SESSION = null;
  function host(kit, own) {
    css();
    const l = kit.lang ? kit.lang() : LANG();
    sources(l);
    const R = { kit, own, l, closed: false };
    Object.defineProperty(R, 'P', { get: () => kit.panel });
    let resolve = null, obs = null;
    const closedP = own ? new Promise(r => { resolve = r; }) : null;
    R.open = (title, sub) => {
      if (R.closed) return;
      kit.open(title, sub);
      if (own && !obs && kit.panel && typeof MutationObserver !== 'undefined') {
        const el = kit.panel.el;
        obs = new MutationObserver(() => { if (el.classList.contains('sc-hidden') && !R.closed) { R.closed = true; try { obs.disconnect(); } catch (e) { /* */ } resolve({ quit: true }); } });
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    };
    R.head = (title, sub) => { const P = kit.panel; if (P && !R.closed) P.title.innerHTML = E(title) + (sub ? `<small>${E(sub)}</small>` : ''); };
    R.wait = () => (own ? closedP : kit.wait());
    R.race = p => (R.closed ? Promise.resolve({ quit: true }) : Promise.race([p, R.wait()]));
    // (Esc in an answer box leaves the box first, so a slip never ends the lesson; the IME's own Esc stays the IME's)
    R.keys = fn => kit.keys((e, inInput) => {
      if (e.code === 'Escape' && inInput) {
        if (e.isComposing || e.keyCode === 229 || (typeof CJK !== 'undefined' && CJK.ime && CJK.ime.c)) return false;
        try { e.target.blur(); } catch (x) { /* */ }
        return true;
      }
      return fn ? !!fn(e, inInput) : false;
    });
    R.cur = o => { CUR = o; if (!own) { try { kit.cur(o); } catch (e) { /* */ } } };
    R.say = k => { const x = (LN[l] || LN.zh)[k]; if (x) kit.say(x[0], x[1].replace(/\{mimo\}/g, mimoName())); };
    R.done = () => { CUR = null; if (obs) { try { obs.disconnect(); } catch (e) { /* */ } obs = null; } if (SESSION === R) SESSION = null; };
    SESSION = R;
    return R;
  }
  // a Next button (E / Enter / Space / click); o: { foot, extra (more buttons' HTML), wire(foot, go), keys(e, go), auto (ms) }
  function nextP(R, label = 'Next ▸', o = {}) {
    const P = R.P;
    P.foot.innerHTML = `<span>${E(o.foot || 'E / Enter / Space')}</span><span>${o.extra || ''}<button class="sc-btn sc-next">${E(label)}</button></span>`;
    return new Promise(res => {
      const b = P.foot.querySelector('.sc-next'); let done = false, tm = null;
      const go = v => { if (done) return; done = true; if (tm) clearTimeout(tm); res(v || { ok: true }); };
      b.onclick = () => go();
      if (o.wire) o.wire(P.foot, go);
      R.keys((e, inInput) => {
        if (inInput) return false;
        if (['KeyE', 'Enter', 'Space', 'NumpadEnter'].includes(e.code)) { if (!e.repeat) go(); return true; }
        return o.keys ? !!o.keys(e, go) : false;
      });
      R.cur({ kind: 'next', label, next: () => go(), alt: v => go(v) });
      if (o.auto) tm = setTimeout(() => go(), o.auto);
    });
  }
  const next = (R, label, o) => R.race(nextP(R, label, o));
  const shake = el => { if (!el) return; el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); };
  const usedChars = (R, typed, expected) => { try { if (cmode(R.l) === 'chars') CJK.used(typed, expected, { lang: R.l }); } catch (e) { /* */ } };
  const seenLine = (R, src) => { try { if (cmode(R.l) === 'chars') CJK.seen(src, { lang: R.l }); } catch (e) { /* */ } };
  const typeHint = l => (cmode(l) === 'chars' ? (l === 'zh' ? 'Pinyin, then Space picks the characters' : 'Rōmaji turns into kana; Space picks the kanji')
    : (l === 'zh' ? 'Pinyin (tones optional)' : 'Rōmaji'));

  // ------------------------------------------------------------ lines: the scene's speakers (teacher, {mimo}, or someone the game knows)
  function whoOf(R, who) {
    const l = R.l;
    if (!who || who === 'teacher') { let t = ''; try { t = R.kit.teacher().teacher; } catch (e) { /* */ } return { cls: 't', name: t ? plain(t, l) : teacherWho(l) }; }
    if (who === 'mimo') return { cls: 'm', name: mimoTag(l) };
    return { cls: 'o', name: plain(who, l) };                              // (a plain name as it is; kana or notation in the mode's script)
  }
  // (a beginner, before the weave's whole lines begin: a line's English shows under it from the start, EN hides it. The lesson's
  // sentences stay whole, the grammar is in them; the user, 2026-12-28: no text all in the language for a beginner)
  const enFirst = () => typeof UI !== 'undefined' && UI.wholeStarted && typeof LEX !== 'undefined' && !UI.wholeStarted(LEX.weave());
  function lineHTML(R, who, src, en, o = {}) {
    const w = whoOf(R, who);
    return `<div class="gr-ln ${w.cls}${o.cls ? ' ' + o.cls : ''}${en && enFirst() ? ' en-on' : ''}"><span class="who">${E(w.name)}</span><div class="bx"><div class="tx">${jh(src, R.l)}</div>${en ? `<div class="en">${EN(en)}</div>` : ''}</div>`
      + `<span class="tools">${o.noSay ? '' : `<button class="sc-say-btn sm" data-say="${E(src)}" title="Hear it">🔊</button>`}${en ? '<button class="gr-enb" title="This line in English">EN</button>' : ''}</span></div>`;
  }
  function wire(R, el) {
    el.querySelectorAll('[data-say]').forEach(b => { if (b._gr) return; b._gr = 1; b.onclick = e => { e.stopPropagation(); R.kit.speak(b.dataset.say); b.blur(); }; });
    el.querySelectorAll('.gr-enb').forEach(b => { if (b._gr) return; b._gr = 1; b.onclick = e => { e.stopPropagation(); const ln = b.closest('.gr-ln'); if (ln) ln.classList.toggle('en-on'); b.blur(); }; });
  }
  function cardHTML(p, l) {
    const C = p.card || {};
    const ex = (Array.isArray(C.ex) ? C.ex : []).filter(e => Array.isArray(e) && typeof e[0] === 'string' && e[0])
      .map(([w, e]) => `<div class="gr-ex"><span class="tx">${jh(w, l)}</span><button class="sc-say-btn sm" data-say="${E(w)}" title="Hear it">🔊</button><span class="e">${EN(e)}</span></div>`).join('');
    return `<div class="gr-card"><div class="gr-ttl"><span class="tx">${jh(p.title, l, { cap: false })}</span><span class="gr-lv">${E(p.level || '')}</span><span class="gr-mean">${EN(p.en)}</span></div>`
      + (C.pattern ? `<div class="gr-pat">${mixedHTML(C.pattern, p, l)}</div>` : '') + (C.note ? `<div class="gr-note">${mixedHTML(C.note, p, l)}</div>` : '')
      + (ex ? `<div class="gr-exs">${ex}</div>` : '') + '</div>';
  }

  // ------------------------------------------------------------ a lesson: a. the scene, b. the card, c. practice, d. the end (and the unit's seal)
  async function scene(R, p, head) {
    const lines = (Array.isArray(p.scene) ? p.scene : []).filter(x => x && typeof x.t === 'string' && x.t);
    if (!lines.length) return {};
    R.head(head, `${mimoName()} learns it with you`);
    R.say('scene');
    const P = R.P;
    P.body.innerHTML = '<div class="gr-scene"></div>';
    const box = P.body.querySelector('.gr-scene');
    for (let i = 0; i < lines.length; i++) {
      box.querySelectorAll('.gr-ln').forEach(x => x.classList.add('old'));
      box.insertAdjacentHTML('beforeend', lineHTML(R, lines[i].who, lines[i].t, lines[i].en));
      wire(R, box); seenLine(R, lines[i].t); R.kit.speak(lines[i].t);
      const r = await next(R, i < lines.length - 1 ? 'Next ▸' : 'The pattern ▸', { foot: 'E: on · 🔊 hear it again · EN: that line in English' });
      if (r && r.quit) return r;
    }
    return {};
  }
  async function cardScreen(R, p, head, label) {
    R.head(head, 'The pattern');
    R.say('card');
    R.P.body.innerHTML = cardHTML(p, R.l);
    wire(R, R.P.body);
    ((p.card || {}).ex || []).forEach(e => { if (Array.isArray(e) && e[0]) seenLine(R, e[0]); });
    return next(R, label || 'Practice ▸', { foot: '🔊 hears an example · E: on' });
  }
  // the practice: every pick, order, fix and say item (an easy start, the free answers last); fewer than 6, and the examples' meanings
  // (then the order and pick items again) fill it up
  const okPick = it => it && typeof it.q === 'string' && Array.isArray(it.opts) && it.opts.length >= 2 && it.opts.every(o => typeof o === 'string' && o) && Number.isInteger(it.a) && it.a >= 0 && it.a < it.opts.length;
  const okOrder = it => it && Array.isArray(it.tiles) && it.tiles.length >= 2 && it.tiles.every(t => typeof t === 'string' && t);
  const okFix = it => it && typeof it.bad === 'string' && typeof it.good === 'string' && it.bad && it.good;
  const okSay = it => it && typeof it.model === 'string' && it.model && Array.isArray(it.want) && it.want.length > 0;
  function practiceSet(p) {
    const A = k => (Array.isArray(p[k]) ? p[k] : []);
    const picks = A('pick').filter(okPick).map(it => ({ k: 'pick', it })), orders = A('order').filter(okOrder).map(it => ({ k: 'order', it }));
    const fixes = A('fix').filter(okFix).map(it => ({ k: 'fix', it })), says = A('say').filter(okSay).map(it => ({ k: 'say', it }));
    const ex = ((p.card || {}).ex || []).filter(e => Array.isArray(e) && typeof e[0] === 'string' && e[0] && typeof e[1] === 'string' && e[1]);
    const easy = picks.slice(), again = [];
    let n = picks.length + orders.length + fixes.length + says.length;
    if (ex.length >= 3) for (const e of shuffle(ex.slice())) { if (n >= 6) break; easy.push({ k: 'meaning', ex: e, all: ex }); n++; }
    for (let i = 0; n < 6 && orders.length && i < 3; i++, n++) again.push({ k: 'order', it: orders[i % orders.length].it, again: true });
    for (let i = 0; n < 6 && picks.length && i < 3; i++, n++) easy.push({ k: 'pick', it: picks[i % picks.length].it, again: true });
    return shuffle(easy).concat(orders, again, fixes, says);
  }
  const STOP = new Set(['the', 'a', 'an', 'to', 'of', 'in', 'on', 'and', 'or', 'is', 'are', 'be', 'it', 'i', 'you', 'we', 'my', 'your']);
  const enWords = s => str(s).toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(w => w.length > 2 && !STOP.has(w));
  const overlap = (a, b) => str(a).trim().toLowerCase() === str(b).trim().toLowerCase() || (() => { const A = new Set(enWords(a)), B = enWords(b); return B.length > 0 && B.filter(w => A.has(w)).length >= Math.max(2, Math.ceil(B.length * 0.7)); })();

  // pick the right sentence (number keys or click); a wrong pick shows why and waits, a right one moves on
  async function qPick(R, q, p) {
    const it = q.it, l = R.l, P = R.P, order = shuffle(it.opts.map((_, i) => i)), right = order.indexOf(it.a);
    R.say('pick');
    P.body.innerHTML = `<div class="sc-q">${mixedHTML(it.q, p, l)}</div><div class="sc-opts gr-opts">${order.map((oi, k) => `<button class="sc-opt gr-opt" data-k="${k}"><kbd>${k + 1}</kbd><span class="tx">${jh(it.opts[oi], l)}</span></button>`).join('')}</div><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>1–${order.length} or click to pick</span><span></span>`;
    const btns = [...P.body.querySelectorAll('.gr-opt')];
    const r = await R.race(new Promise(res => {
      let done = false;
      const pick = k => { if (done || !btns[k]) return; done = true; res({ k }); };
      btns.forEach((b, k) => { b.onclick = () => pick(k); });
      R.keys((e, inInput) => { if (inInput) return false; const m = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (m && +m[2] <= btns.length) { pick(+m[2] - 1); return true; } return false; });
      R.cur({ kind: 'choice', right, n: btns.length, pick });
    }));
    if (r.quit) return r;
    const ok = r.k === right;
    btns[r.k].classList.add(ok ? 'right' : 'wrong'); if (!ok && btns[right]) btns[right].classList.add('right');
    btns.forEach((b, k) => { if (k !== r.k && k !== right) b.classList.add('dim'); b.disabled = true; });
    snd(ok ? 'review' : 'wrong'); R.kit.cheer(ok);
    P.body.querySelector('.gr-why').innerHTML = `<span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'}</span> ${it.why ? mixedHTML(it.why, p, l) : ''}`;
    R.kit.speak(it.opts[it.a]);
    const n = await next(R, 'Next ▸', ok ? { auto: 2200 } : {});
    if (n && n.quit) return n;
    return { ok, bad: ok ? 0 : 1 };
  }
  // an example from the card: what does it mean? (its English among two others)
  async function qMeaning(R, q, p) {
    const l = R.l, P = R.P, [src, en] = q.ex;
    const wrong = shuffle(q.all.filter(e => e[1] !== en && !overlap(e[1], en)).map(e => e[1])).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    if (wrong.length < 2) return { ok: true, bad: 0 };
    const opts = shuffle([en].concat(wrong)), right = opts.indexOf(en);
    R.say('meaning');
    P.body.innerHTML = `<div class="sc-q">What does it mean?</div><div class="gr-sent"><span class="tx">${jh(src, l)}</span><button class="sc-say-btn sm" data-say="${E(src)}" title="Hear it">🔊</button></div>`
      + `<div class="sc-opts gr-opts en">${opts.map((o, k) => `<button class="sc-opt gr-opt" data-k="${k}"><kbd>${k + 1}</kbd><span>${EN(o)}</span></button>`).join('')}</div><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>1–${opts.length} or click to pick</span><span></span>`;
    wire(R, P.body); seenLine(R, src); R.kit.speak(src);
    const btns = [...P.body.querySelectorAll('.gr-opt')];
    const r = await R.race(new Promise(res => {
      let done = false;
      const pick = k => { if (done || !btns[k]) return; done = true; res({ k }); };
      btns.forEach((b, k) => { b.onclick = () => pick(k); });
      R.keys((e, inInput) => { if (inInput) return false; const m = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (m && +m[2] <= btns.length) { pick(+m[2] - 1); return true; } return false; });
      R.cur({ kind: 'choice', right, n: btns.length, pick });
    }));
    if (r.quit) return r;
    const ok = r.k === right;
    btns[r.k].classList.add(ok ? 'right' : 'wrong'); if (!ok && btns[right]) btns[right].classList.add('right');
    btns.forEach((b, k) => { if (k !== r.k && k !== right) b.classList.add('dim'); b.disabled = true; });
    snd(ok ? 'review' : 'wrong'); R.kit.cheer(ok);
    P.body.querySelector('.gr-why').innerHTML = `<span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'}</span> ${jh(src, l, { ruby: 'always' })}: ${EN(en)}`;
    const n = await next(R, 'Next ▸', ok ? { auto: 2000 } : {});
    if (n && n.quit) return n;
    return { ok, bad: ok ? 0 : 1 };
  }
  // put the pieces in order: click them (or 1–n), Backspace takes the last one back, a placed piece goes back with a click.
  // Right when it matches the tiles or an alt; two wrong tries and it shows the order.
  async function qOrder(R, q, p) {
    const it = q.it, l = R.l, P = R.P, tiles = it.tiles, n = tiles.length;
    const alts = [tiles].concat((Array.isArray(it.alt) ? it.alt : []).filter(a => Array.isArray(a) && a.length === n));
    let tray = shuffle(tiles.map((_, i) => i));
    for (let k = 0; k < 8 && n > 1 && alts.some(a => a.every((t, i) => t === tiles[tray[i]])); k++) tray = shuffle(tray);
    R.say('order');
    P.body.innerHTML = `<div class="sc-q">Put it in order<small>«${EN(it.en)}»</small></div><div class="gr-line"></div>`
      + `<div class="gr-tiles">${tray.map((ti, k) => `<button class="gr-tile" data-k="${k}"><kbd>${k + 1}</kbd><span class="tx">${jh(tiles[ti], l, { cap: false })}</span></button>`).join('')}</div><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>Click the pieces in order (or 1–${n}) · Backspace: take one back</span><span><button class="sc-btn light gr-undo">↶ Back</button></span>`;
    const line = P.body.querySelector('.gr-line'), btns = [...P.body.querySelectorAll('.gr-tile')], why = P.body.querySelector('.gr-why');
    const res = await R.race(new Promise(res => {
      let placed = [], misses = 0, busy = false;
      const draw = () => {
        line.innerHTML = placed.map((k, i) => `<button class="gr-piece" data-i="${i}">${jh(tiles[tray[k]], l, { cap: false })}</button>`).join('') || '<span class="gr-ph">…</span>';
        btns.forEach((b, k) => b.classList.toggle('used', placed.includes(k)));
        line.querySelectorAll('.gr-piece').forEach(b => { b.onclick = () => { if (busy) return; placed = placed.slice(0, +b.dataset.i); snd('click'); draw(); }; });
      };
      const undo = () => { if (busy || !placed.length) return; placed.pop(); snd('click'); draw(); };
      const place = k => {
        if (busy || placed.includes(k) || !btns[k]) return;
        placed.push(k); snd('click'); draw();
        if (placed.length < n) return;
        const seq = placed.map(x => tiles[tray[x]]), ok = alts.some(a => a.every((t, i) => t === seq[i]));
        busy = true;
        if (ok) { line.classList.add('right'); line.innerHTML = `<span class="tx">${jh(seq.join(' '), l)}</span>`; snd('perfect'); R.kit.cheer(true); R.kit.speak(seq.join(' ')); why.innerHTML = '<span class="ok">✓</span> ' + EN(it.en); res({ ok: misses === 0, bad: misses }); return; }
        misses++; snd('wrong'); R.kit.cheer(false); shake(line);
        if (misses >= 2) {
          setTimeout(() => { line.classList.remove('wrong'); line.classList.add('shown'); line.innerHTML = `<span class="tx">${jh(tiles.join(' '), l)}</span>`; why.textContent = 'Like this. Read it once, then go on.'; R.kit.speak(tiles.join(' ')); res({ ok: false, bad: misses }); }, 600);
          return;
        }
        why.textContent = 'Not quite. Try another order!';
        setTimeout(() => { line.classList.remove('wrong'); placed = []; busy = false; draw(); }, 650);
      };
      btns.forEach((b, k) => { b.onclick = () => place(k); });
      P.foot.querySelector('.gr-undo').onclick = undo;
      R.keys((e, inInput) => { if (inInput) return false; const m = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (m && +m[2] <= n) { place(+m[2] - 1); return true; } if (e.code === 'Backspace') { undo(); return true; } return false; });
      const solution = () => { const usedK = new Set(); return tiles.map(t => { const k = tray.findIndex((ti, kk) => !usedK.has(kk) && tiles[ti] === t); usedK.add(k); return k; }); };
      R.cur({ kind: 'order', n, place, solve: () => { placed = []; draw(); solution().forEach(place); },
        wrong: () => { placed = []; draw(); const s = solution(); if (s.length > 1) [s[0], s[s.length - 1]] = [s[s.length - 1], s[0]]; s.forEach(place); } });
      draw();
    }));
    if (res.quit) return res;
    const nx = await next(R, 'Next ▸', res.ok ? { auto: 2000 } : {});
    if (nx && nx.quit) return nx;
    return { ok: res.ok, bad: res.bad };
  }
  // a typed answer (fix and say): the box with the IME (character mode) and the speaking mode's 🎤 (speak.js attaches itself to a
  // focused box); «?» or Show me gives the answer. check(v) → { done: result } or a note; o: { top, ph, want, show }
  function typed(R, o) {
    const P = R.P, l = R.l;
    P.body.innerHTML = `${o.top}<input class="sc-in gr-in" autocomplete="off" spellcheck="false" placeholder="${E(o.ph || 'type it…')}"><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>${E(typeHint(l))} · Enter: check · ?: show me</span><span><button class="sc-btn light gr-show">Show me</button> <button class="sc-btn gr-check">Check</button></span>`;
    wire(R, P.body);
    const inp = P.body.querySelector('.gr-in'), why = P.body.querySelector('.gr-why');
    try { CJK.attachIME(inp); } catch (e) { /* */ }
    return R.race(new Promise(res => {
      let done = false;
      const show = () => { if (done) return; o.show(why); inp.value = ''; try { inp.focus(); } catch (e) { /* */ } };
      const check = () => {
        if (done) return;
        const v = inp.value.trim(); if (!v) return;
        if (/^[?？]+$/.test(v)) { show(); return; }
        const r = o.check(v, why, inp);
        if (r && r.done) { done = true; inp.disabled = true; inp.classList.remove('wrong'); inp.classList.add('right'); res(r.done); return; }
        shake(inp); try { inp.select(); } catch (e) { /* */ }
      };
      P.foot.querySelector('.gr-check').onclick = check;
      P.foot.querySelector('.gr-show').onclick = show;
      inp.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); check(); } });
      R.keys(() => false);
      setTimeout(() => { try { inp.focus(); } catch (e) { /* */ } }, 40);
      R.cur({ kind: 'type', want: o.want, spell: o.spell, type: v => { inp.value = v; check(); return wait(0); } });
    }));
  }
  // {mimo} said it with the classic mistake: say it right (CJK.same as the good sentence, or a sentence that passes a say item)
  async function qFix(R, q, p) {
    const it = q.it, l = R.l, says = (Array.isArray(p.say) ? p.say : []).filter(okSay);
    let misses = 0, shown = false;
    R.say('fix');
    const res = await typed(R, {
      top: `<div class="sc-q">${E(mimoName())} said this. Say it right!</div><div class="gr-scene">${lineHTML(R, 'mimo', it.bad, '', { cls: 'bad', noSay: true })}</div>`,
      ph: 'say it right…', want: chars(it.good, l), spell: plain(it.good, l),
      show: why => { shown = true; why.innerHTML = `Like this: ${jh(it.good, l)} · Type it!`; R.kit.speak(it.good); },
      check: (v, why) => {
        if (sameS(v, it.bad, l)) { misses++; snd('wrong'); why.textContent = `That’s what ${mimoName()} said. Find the mistake!`; return null; }
        const exact = sameS(v, it.good, l), ok = exact || says.some(s => grade(s, v, l).ok);
        if (ok) {
          snd('review'); R.kit.cheer(true); usedChars(R, v, it.good); R.kit.speak(it.good);
          why.innerHTML = `<span class="ok">✓</span> ${it.why ? mixedHTML(it.why, p, l) : ''}${exact ? '' : `<br>${jh(it.good, l)}`}`;
          return { done: { ok: !misses && !shown, bad: misses + (shown ? 1 : 0) } };
        }
        misses++; snd('wrong'); R.kit.cheer(false);
        why.innerHTML = misses >= 2 ? `${it.why ? mixedHTML(it.why, p, l) + '<br>' : ''}Like this: ${jh(it.good, l)}` : `Not quite. What did ${E(mimoName())} get wrong?`;
        return null;
      },
    });
    if (res.quit) return res;
    const nx = await next(R, 'Next ▸');
    if (nx && nx.quit) return nx;
    return res;
  }
  // say it: a free answer, graded S–D (a miss lowers the letter, «?» two steps), the classic mistake's tip on a miss
  async function qSay(R, q, p) {
    const it = q.it, l = R.l, model = it.model;
    let misses = 0, peeked = false;
    R.say('say');
    const res = await typed(R, {
      top: `<div class="sc-q">${mixedHTML(it.en, p, l)}</div>${it.frame ? `<div class="gr-frame">${jh(it.frame, l)}</div>` : ''}`,
      ph: it.frame ? plain(it.frame, l) : 'say it…', want: chars(model, l), spell: plain(model, l),
      show: why => { peeked = true; why.innerHTML = `Like this: ${jh(model, l)} · Type it!`; R.kit.speak(model); },
      check: (v, why) => {
        const g = grade(it, v, l);
        if (g.ok) {
          const letter = down(g.letter, misses + (peeked ? 2 : 0));
          const w = g.kind === 'short' ? 'Right! The whole sentence next time.' : peeked ? 'Right, with the example.' : misses ? 'Right, on another try.' : 'Just right!';
          snd(letter === 'S' ? 'chest' : 'review'); R.kit.cheer(true); usedChars(R, v, model); R.kit.speak(v);
          why.innerHTML = `<span class="gr-grade ${letter}">${letter}</span>${E(w)}${sameS(v, model, l) ? '' : `<br>${E(mimoName())} would say: ${jh(model, l)}`}`;
          return { done: { ok: letter === 'S' || letter === 'A', letter, bad: misses + (peeked ? 1 : 0) } };
        }
        misses++; snd('wrong'); R.kit.cheer(false);
        try { G().sim.mimo.tiltT = 1.4; } catch (e) { /* */ }
        why.innerHTML = g.kind === 'no' && g.tip ? `<span class="no">✗</span> ${mixedHTML(g.tip, p, l)}`
          : misses >= 2 ? `Like this: ${jh(model, l)}` : `Not quite… ${it.frame ? jh(it.frame, l) : 'use the pattern.'}`;
        return null;
      },
    });
    if (res.quit) return res;
    const nx = await next(R, 'Next ▸');
    if (nx && nx.quit) return nx;
    return res;
  }
  const QK = { pick: qPick, meaning: qMeaning, order: qOrder, fix: qFix, say: qSay };

  function stopped(R) { if (!R.closed) { try { UI.toast('Lesson stopped. Start it again any time.'); } catch (e) { /* */ } } return { quit: true }; }
  // a whole lesson (o.practice: the practice alone, from the book). Learned (and saved) before its end card shows.
  async function playLesson(R, id, o = {}) {
    const l = R.l, I = ix(l), p = I.byId.get(id); if (!p) return {};
    const first = !learned(id, l), n = I.list.indexOf(p) + 1, head = `${o.practice ? 'Practice' : `Lesson ${n}`} · ${plain(p.title, l, { cap: false })}`;
    R.open(head, `${mimoName()} learns it with you`);
    let r;
    if (!o.practice) {
      r = await scene(R, p, head); if (r && r.quit) return stopped(R);
      r = await cardScreen(R, p, head); if (r && r.quit) return stopped(R);
    }
    const Q = practiceSet(p);
    let bad = 0;
    for (let i = 0; i < Q.length; i++) {
      R.head(head, `Practice ${i + 1} / ${Q.length}`); R.kit.dots(Q.length, i);
      r = await QK[Q[i].k](R, Q[i], p);
      if (!r || r.quit) return stopped(R);
      bad += r.bad || 0;
    }
    R.kit.dots(Q.length, Q.length);
    const stars = bad <= 1 ? 3 : bad <= 4 ? 2 : 1, s = S(l), rec = s.learned[id];
    if (rec) { rec.stars = Math.max(rec.stars || 0, stars); rec.n = (rec.n || 1) + 1; rec.last = Date.now(); }
    else s.learned[id] = { t: Date.now(), stars, n: 1 };
    if (first) { const d = todayN(); if (!s.day || s.day.d !== d) s.day = { d, n: 0 }; s.day.n++; }
    save();
    await endScreen(R, p, stars, first, head);
    if (first && !R.closed) await rewards(R, p);
    save();
    return { stars, bad };
  }
  async function endScreen(R, p, stars, first, head) {
    const l = R.l, P = R.P, ex = ((p.card || {}).ex || []).find(e => Array.isArray(e) && typeof e[0] === 'string' && e[0]);
    R.head(head, first ? 'Learned!' : 'Practiced!');
    R.say('end');
    P.body.innerHTML = `<div class="sc-q">${E(mimoName())} ${first ? 'learned' : 'practiced'} ${jh(p.title, l, { cap: false })}!<small>${EN(p.en)}</small></div>`
      + (ex ? `<div class="gr-scene">${lineHTML(R, 'mimo', ex[0], ex[1] || '')}</div>` : '')
      + `<div class="sc-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>`
      + `<div class="sc-note">${first ? `It’s in your grammar book now (B in the grammar list), and ${E(mimoName())} will ask about it in the review cards (F).` : 'The book keeps your best stars.'}</div>`;
    wire(R, P.body);
    if (ex) { seenLine(R, ex[0]); R.kit.speak(ex[0]); }
    snd('learned'); sparkle(18);
    return next(R, 'Finish ▸');
  }
  const sealHTML = (glyph, l) => `<div class="gr-seal"><span class="sc-${l}" lang="${TAG(l)}">${E(glyph)}</span></div>`;
  // a finished unit: its seal and 30 coins (once); every unit stamped: a TALK cosmetic for Mimo (once)
  async function rewards(R, p) {
    const l = R.l, I = ix(l), s = S(l), U = I.unitOf.get(p.id);
    if (U && U.points.every(q => s.learned[q.id]) && !s.seals[U.id]) {
      s.seals[U.id] = Date.now(); pay(COINS); save();
      R.head(`Unit ${U.n} · ${U.title}`, 'Stamped!'); R.say('unit'); snd('chest'); sparkle(20);
      R.P.body.innerHTML = `<div class="sc-q">Unit ${U.n} of ${I.units.length}: stamped!<small>${U.points.length} grammar points: «${E(U.title)}». Its seal goes in your grammar book.</small></div>${sealHTML(U.seal, l)}<div class="sc-score">🪙 +${COINS}</div>`;
      const r = await next(R, 'Wonderful ▸');
      if (r && r.quit) return;
    }
    if (I.units.length && I.units.every(u => s.seals[u.id]) && !s.gift) {
      s.gift = Date.now();
      const name = giveCos('gr.book'); save();
      R.head('Every unit', 'A present'); R.say('all'); snd('fanfare'); sparkle(26);
      R.P.body.innerHTML = `<div class="sc-q">Every grammar unit, stamped!<small>Everything up to ${l === 'zh' ? 'HSK 4' : 'JLPT N3'}, from ${E(teacherWho(l))}.</small></div><div style="font-size:60px;line-height:1.2">📖</div>`
        + `<div class="sc-note">${name ? `${E(name)}: ${E(mimoName())} wears it now (the People page has its switch).` : ''}</div>`;
      await next(R, 'Thank you ▸');
    }
  }
  // Mimo's charm for the whole grammar course (TALK's cosmetics: the People page switches it), beside the school's seal charm
  function cosmetics() {
    if (typeof TALK === 'undefined' || !TALK.cosmetic || typeof TK === 'undefined' || typeof THREE === 'undefined') return;
    const Pt = (geo, col, pos, sc, o) => TK.part(geo, col, pos, sc, o || { ink: 0.005 });
    TALK.cosmetic('gr.book', { name: { get en() { return `a little grammar book charm, from ${teacherWho(LANG())}`; } }, build(M) {
      if (!M || !M.body) return null;
      const g = new THREE.Group(); g.position.set(0.11, 0.1, 0.3); g.rotation.set(-0.3, -0.25, -0.08);
      g.add(Pt(TK.G.cyl || TK.G.sphere, INK, [-0.02, 0.09, -0.02], [0.006, 0.16, 0.006], { ink: 0, rot: [0.4, 0, -0.3] }));
      g.add(Pt(TK.G.box, '#27406b', [0, 0, 0], [0.08, 0.066, 0.026], { ink: 0.005 }));
      g.add(Pt(TK.G.box, PAPER, [0.036, 0, 0], [0.012, 0.058, 0.02], { ink: 0 }));
      g.add(Pt(TK.G.box, '#e0b040', [-0.006, 0.012, 0.014], [0.04, 0.008, 0.003], { ink: 0 }));
      g.add(Pt(TK.G.box, RED, [0.012, -0.045, 0.01], [0.008, 0.03, 0.004], { ink: 0 }));
      M.body.add(g); return g;
    } });
  }
  function giveCos(id) {
    try { if (typeof TALK !== 'undefined' && TALK.state && TALK._ && TALK._.COS[id] && !TALK.state.cos[id]) { TALK.state.cos[id] = { on: true, from: 'school' }; return TALK._.COS[id].name.en; } }
    catch (e) { console.error('[gram] cosmetic', e); }
    return null;
  }

  // ------------------------------------------------------------ the grammar menu (a unit at a time), the book, a learned point's card
  async function menuScreen(R, o = {}) {
    const l = R.l, I = ix(l), st = peek(l) || {}, Lr = st.learned || {}, P0 = R.P;
    const total = I.list.length, done = I.list.filter(p => Lr[p.id]).length, nx = I.list.find(p => !Lr[p.id]) || null;
    R.open('Grammar', total ? `${done} / ${total} learned` : '');
    const P = R.P || P0;
    if (!total) {
      R.kit.say(null, `${teacherWho(l)}’s grammar lessons are on their way.`);
      P.body.innerHTML = '<div class="sc-q">The grammar lessons aren’t here yet.</div>';
      await next(R, 'Back');
      return { quit: true };
    }
    const today = todayCount(l);
    if (!st.intro) { S(l).intro = Date.now(); R.say('first'); } else if (today >= PER_DAY) R.say('enough'); else R.say('menu');
    const open = nx ? I.units.indexOf(I.unitOf.get(nx.id)) : I.units.length - 1;
    const u = Math.max(0, Math.min(open, o.unit != null ? o.unit : open)), U = I.units[u];
    const ud = U.points.filter(p => Lr[p.id]).length, sealed = !!((st.seals || {})[U.id]);
    const rows = [], keys = {}; let kn = 0;
    rows.push(`<div class="sc-uhead"><button class="sc-ub" data-x="uprev"${u > 0 ? '' : ' disabled'} title="The unit before ([)">◀</button>`
      + `<span class="sc-useal${sealed ? ' on' : ''} sc-${l}" lang="${TAG(l)}">${E(U.seal)}</span><b>Unit ${U.n} <small>of ${I.units.length} · ${E(U.title)}</small></b><span class="sc-uprog">${ud} / ${U.points.length}</span>`
      + `<button class="sc-ub" data-x="unext"${u < open ? '' : ' disabled'} title="The next unit (])">▶</button></div>`);
    if (u > 0) keys.BracketLeft = { pick: 'unit', unit: u - 1 };
    if (u < open) keys.BracketRight = { pick: 'unit', unit: u + 1 };
    U.points.forEach(p => {
      const isDone = !!Lr[p.id], isNext = p === nx, locked = !isDone && !isNext;
      const k = locked ? '' : ++kn <= 9 ? String(kn) : kn === 10 ? '0' : '';
      if (k) keys['Digit' + k] = keys['Numpad' + k] = { pick: 'lesson', id: p.id };
      const i = I.list.indexOf(p), prev = i > 0 ? I.list[i - 1] : null;
      const sub = locked ? `After «${prev ? plain(prev.title, l, { cap: false }) : ''}»` : `${isNext ? 'Next: ' : ''}${str(p.en).replace(/\{mimo\}/g, mimoName())}${isDone ? ' · again?' : ''}`;
      rows.push(`<button class="sc-lesson gr-row${isNext ? ' next' : ''}${locked ? ' locked' : ''}" data-id="${E(p.id)}"${locked ? ' disabled' : ''}><span class="n">${locked ? '🔒' : k}</span>`
        + `<span class="t"><b>${jh(p.title, l, { cap: false })}</b><span>${E(sub)}</span></span><span class="gr-lv">${E(p.level || '')}</span>`
        + `<span class="st">${isDone ? '★'.repeat(Lr[p.id].stars || 1) : ''}</span>`
        + (isDone ? `<span class="stamp sc-${l}" lang="${TAG(l)}">${E(U.seal)}</span>` : '<span style="width:28px"></span>') + '</button>');
    });
    rows.push(`<div class="sc-today">${E(teacherWho(l))} suggests about ${PER_DAY} grammar lessons a day${today ? `: ${today} today${today >= PER_DAY ? ', plenty! More is fine too.' : '.'}` : '.'}</div>`);
    const seals = I.units.filter(x => (st.seals || {})[x.id]).length;
    rows.push(`<button class="sc-lesson" data-x="book"><span class="n">B</span><span class="t"><b>Your grammar book</b><span>Every point, unit by unit: ${done} / ${total} learned${seals ? ` · ${seals} seal${seals > 1 ? 's' : ''}` : ''}</span></span></button>`);
    keys.KeyB = { pick: 'book' };
    P.body.innerHTML = `<div class="sc-list">${rows.join('')}</div>`;
    P.foot.innerHTML = '<span>A number, or click · [ ]: units · B: the book · Esc: back</span><span></span>';
    return R.race(new Promise(res => {
      P.body.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => { if (!b.disabled) res({ pick: 'lesson', id: b.dataset.id }); }; });
      P.body.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { if (b.disabled) return; const x = b.dataset.x; res(x === 'uprev' ? { pick: 'unit', unit: u - 1 } : x === 'unext' ? { pick: 'unit', unit: u + 1 } : { pick: x }); }; });
      R.keys((e, inInput) => { if (inInput) return false; const v = keys[e.code]; if (v) { res(v); return true; } return false; });
      R.cur({ kind: 'gmenu', next: nx ? nx.id : null, unit: u, pick: v => res(v) });
    }));
  }
  async function bookScreen(R) {
    const l = R.l;
    for (let guard = 0; guard < 500; guard++) {
      const I = ix(l), st = peek(l) || {}, Lr = st.learned || {}, seenM = st.seen || {};
      const total = I.list.length, done = I.list.filter(p => Lr[p.id]).length;
      R.open('Your grammar book', total ? `${done} / ${total} points learned` : '');
      R.say('book');
      const units = I.units.map(U => {
        const ud = U.points.filter(p => Lr[p.id]).length, on = !!((st.seals || {})[U.id]);
        const pts = U.points.map(p => {
          if (Lr[p.id]) return `<button class="gr-bp" data-id="${E(p.id)}"><span class="t"><b>${jh(p.title, l, { cap: false })}</b><span>${EN(p.en)}</span></span><span class="gr-lv">${E(p.level || '')}</span><span class="st">${'★'.repeat(Lr[p.id].stars || 1)}</span></button>`;
          const sn = seenM[p.id];
          return `<div class="gr-bp off"><span class="t"><b>${jh(p.title, l, { cap: false })}</b>${sn && sn.n ? `<span class="seen">Seen ${sn.n} time${sn.n === 1 ? '' : 's'} in the game${sn.ex ? `, e.g. «${jh(sn.ex, l)}»` : ''}</span>` : ''}</span><span class="gr-lv">${E(p.level || '')}</span><span class="st">🔒</span></div>`;
        }).join('');
        return `<div class="sc-unit"><div class="sc-uh"><span class="sc-useal${on ? ' on' : ''} sc-${l}" lang="${TAG(l)}">${E(U.seal)}</span><b>Unit ${U.n} · ${E(U.title)}</b><small>${ud} / ${U.points.length}</small></div>${pts}</div>`;
      }).join('');
      R.P.body.innerHTML = total ? `<div class="sc-q">${done} of ${total} grammar points learned<small>A learned point opens its card, and you can practice it again. The others show their level until you learn them.</small></div><div class="sc-book gr-book">${units}</div>`
        : '<div class="sc-q">Nothing here yet.</div>';
      const r = await R.race(new Promise(res => {
        R.P.body.querySelectorAll('.gr-bp[data-id]').forEach(b => { b.onclick = () => res({ pick: 'card', id: b.dataset.id }); });
        R.P.foot.innerHTML = '<span>Click a learned point to open its card · Esc: back</span><span><button class="sc-btn sc-next">Close</button></span>';
        R.P.foot.querySelector('.sc-next').onclick = () => res({ pick: 'back' });
        R.keys((e, inInput) => { if (inInput) return false; if (['KeyE', 'Enter', 'KeyB'].includes(e.code) && !e.repeat) { res({ pick: 'back' }); return true; } return false; });
        R.cur({ kind: 'gbook', learned: I.list.filter(p => Lr[p.id]).map(p => p.id), pick: v => res(v) });
      }));
      if (!r || r.quit || r.pick !== 'card') return r || { quit: true };
      const c = await cardView(R, r.id);
      if (R.closed || (c && c.close)) return { quit: true };
    }
    return { quit: true };
  }
  async function cardView(R, id) {
    const l = R.l, p = point(id, l); if (!p) return {};
    for (let guard = 0; guard < 100; guard++) {
      const rec = (peek(l) || { learned: {} }).learned[id];
      R.open(plain(p.title, l, { cap: false }), `${p.level || ''}${rec ? ` · ${'★'.repeat(rec.stars || 1)}` : ''}`);
      R.say('card');
      R.P.body.innerHTML = cardHTML(p, l);
      wire(R, R.P.body);
      const r = await next(R, 'Back', { foot: '🔊 hears an example · P: practice again · Esc / E: back', extra: '<button class="sc-btn light gr-prac">Practice again (P)</button> ',
        wire: (foot, go) => { foot.querySelector('.gr-prac').onclick = () => go({ practice: true }); },
        keys: (e, go) => { if (e.code === 'KeyP') { go({ practice: true }); return true; } return false; } });
      if (!r || r.quit) return r || { quit: true };
      if (r.practice) { await playLesson(R, id, { practice: true }); if (R.closed) return { quit: true }; continue; }
      return r;
    }
    return {};
  }

  // ------------------------------------------------------------ the school's row (SCHOOL.extras) and the book from anywhere (GRAM.open)
  function rowSub() {
    const l = LANG(), s = summary(l);
    if (!s.total) return 'Coming soon';
    if (!s.next) return `All ${s.total} points learned · your grammar book`;
    return `Unit ${s.next.unit} · ${plain(s.next.title, l, { cap: false })} · ${s.learned} / ${s.total} learned`;
  }
  async function runSchool(kit) {
    if (SESSION) { try { SESSION.done(); } catch (e) { /* */ } }
    const R = host(kit, false);
    try {
      let unit = null;
      for (let guard = 0; guard < 400; guard++) {
        const r = await menuScreen(R, { unit });
        if (!r || r.quit) return 'menu';
        if (r.pick === 'unit') { unit = r.unit; snd('page'); continue; }
        if (r.pick === 'book') { await bookScreen(R); unit = null; continue; }
        if (r.pick === 'lesson') { await playLesson(R, r.id); unit = null; continue; }
        return 'menu';
      }
    } catch (e) { console.error('[gram]', e); } finally { R.done(); }
    return 'menu';
  }
  const ROW = { id: 'grammar', key: 'G', lang: null, label: () => 'Grammar', sub: () => rowSub(), ok: () => met() && ix(LANG()).list.length > 0, run: kit => runSchool(kit) };
  function canOpen() {
    const g = G(), l = LANG();
    if (!g || !g.state || !isCJ(l) || typeof SCHOOL === 'undefined' || !SCHOOL.kit || SESSION) return false;
    const P = SCHOOL.kit.panel; if (P && !P.el.classList.contains('sc-hidden')) return false;
    const b = document.body.classList;
    if (b.contains('in-battle') || b.contains('on-title') || b.contains('talk-open') || b.contains('phone-open') || b.contains('fc-open')) return false;
    if (g.journalOpen || g.state.teaching || (typeof STORY !== 'undefined' && (STORY.line || STORY.busy))) return false;
    return true;
  }
  // the grammar book (or one point's card: o.id) in the school's panel, wherever you are; Esc closes it
  function open(o = {}) {
    if (!canOpen()) return false;
    const R = host(SCHOOL.kit, true);
    (async () => {
      try { R.open('Your grammar book', ''); if (o.id && learned(o.id, R.l)) await cardView(R, o.id); else await bookScreen(R); }
      catch (e) { console.error('[gram] book', e); }
      finally { R.done(); if (!R.closed) { try { SCHOOL.kit.close(); } catch (e) { /* */ } } }
    })();
    return true;
  }

  // ------------------------------------------------------------ how far along: the level page's Grammar row (talk/meter.js), the row's sub
  const BAND = { zh: { 'HSK 1': 1, 'HSK 2': 2, 'HSK 3': 2, 'HSK 4': 3 }, ja: { N5: 1, N4: 2, N3: 3 } };
  function summary(l) {
    l = l || LANG();
    const I = ix(l), s = peek(l) || {}, Lr = s.learned || {}, total = I.list.length, got = I.list.filter(p => Lr[p.id]).length;
    const bandOf = p => (BAND[l] || {})[p.level] || 0;
    let band = 0;
    for (let b = 1; b <= 3; b++) {
      const up = I.list.filter(p => bandOf(p) && bandOf(p) <= b);
      if (!up.length || !up.every(p => Lr[p.id])) break;
      if (I.list.some(p => bandOf(p) === b)) band = b;
    }
    const nx = I.list.find(p => !Lr[p.id]) || null, U = nx ? I.unitOf.get(nx.id) : null;
    return { lang: l, total, learned: got, band, top: l === 'zh' ? 'HSK 4' : 'JLPT N3', who: teacherWho(l), units: I.units.length, seals: I.units.filter(u => (s.seals || {})[u.id]).length, met: met(),
      next: nx ? { id: nx.id, title: nx.title, en: str(nx.en), level: str(nx.level), unit: U ? U.n : 0, unitTitle: U ? U.title : '', seal: U ? U.seal : '' } : null };
  }

  // ------------------------------------------------------------ spotting the points in the game's own lines (their `wild` regexes, over a
  // line's characters): every line the speech bubble shows whole in the language (UI.drawLine's L.text), once per line
  const RX = {};
  function rxList(l) {
    const I = ix(l);
    if (RX[l] && RX[l].I === I) return RX[l].list;
    const list = [];
    for (const p of I.list) if (typeof p.wild === 'string' && p.wild) { try { list.push({ id: p.id, re: new RegExp(p.wild) }); } catch (e) { /* (check() says so) */ } }
    RX[l] = { I, list };
    return list;
  }
  function spot(src) {
    const l = LANG(); if (!isCJ(l) || typeof CJK === 'undefined') return 0;
    const list = rxList(l); if (!list.length) return 0;
    const txt = chars(src, l).replace(/\s+/g, ''); if (!txt) return 0;
    let hits = 0;
    for (const x of list) {
      if (!x.re.test(txt)) continue;
      const seen = S(l).seen, e = seen[x.id] || (seen[x.id] = { n: 0 });
      e.n++; hits++;
      if (!e.ex || txt.length <= 30) e.ex = src;              // (a short line as the example, the latest one)
    }
    return hits;
  }
  const SEEN_L = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function hookLines() {
    if (typeof UI === 'undefined' || typeof UI.drawLine !== 'function' || UI.drawLine._gram || !SEEN_L) return;
    const base = UI.drawLine;
    const wrapped = function (L) {
      if (L && typeof L.text === 'string' && L.text && !SEEN_L.has(L)) { SEEN_L.add(L); try { spot(L.text); } catch (e) { /* */ } }
      return base.apply(this, arguments);
    };
    wrapped._gram = true;
    UI.drawLine = wrapped;
  }

  // ------------------------------------------------------------ the check (GRAM._.check(lang): [] when the data is clean; one sentence per problem)
  const LEVELS = { zh: ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4'], ja: ['N5', 'N4', 'N3'] };
  const NEED = { zh: ['ba', 'res_comp', 'dir_comp', 'de_how', 'potential'], ja: ['potential', 'te_miru', 'te_oku', 'te_shimau', 'nagara', 'causative'] };
  const NO_ALC = { zh: /酒|干杯|喝醉|醉了/, ja: /ビール|酒|乾杯|酔/, en: /\b(alcohol|beer|wine|sake|drunk|booze|cocktails?|whisk(e)?y|vodka|liquor)\b/i };
  // a sentence as a player would type it: its characters (no spaces: the IME's output) and its roman spelling (pinyin / rōmaji)
  const typedForms = (src, l) => { const out = []; try { const c = CJK.chars(src, { lang: l }).replace(/\s+/g, ''); if (c) out.push(['characters', c]); const r = CJK.roman(src, { lang: l }); if (r) out.push([l === 'zh' ? 'pinyin' : 'rōmaji', r]); } catch (e) { /* */ } return out; };
  function check(l) {
    const out = [], add = m => { if (!out.includes(m)) out.push(m); };
    if (!isCJ(l)) return [`the grammar lessons are zh / ja only (not ${l})`];
    const d = typeof window !== 'undefined' && window.GRAM_DATA && window.GRAM_DATA[l];
    if (!d || typeof d !== 'object') return [`no data for ${l} (window.GRAM_DATA.${l})`];
    if (!Array.isArray(d.units)) add('units should be a list');
    if (!Array.isArray(d.points)) add('points should be a list');
    const U = Array.isArray(d.units) ? d.units : [], P = Array.isArray(d.points) ? d.points : [];
    const val = (src, at) => {
      if (typeof src !== 'string' || !src.trim()) { add(`${at}: empty`); return false; }
      let pr = []; try { pr = CJK.validate(src, l); } catch (e) { pr = [String((e && e.message) || e)]; }
      if (pr.length) add(`${at} «${src}»: ${pr.join('; ')}`);
      if (NO_ALC[l].test(src.replace(/\|[^\]]*\]/g, ']'))) add(`${at} «${src}»: no alcohol words (PG)`);
      return !pr.length;
    };
    const txt = (s, at) => { if (typeof s !== 'string' || !s.trim()) { add(`${at}: needs English`); return; } if (NO_ALC.en.test(s) || NO_ALC[l].test(s)) add(`${at}: no alcohol words (PG)`); };
    const uids = new Set();
    U.forEach((u, i) => {
      if (!u || typeof u.id !== 'string' || !u.id) { add(`unit #${i + 1}: no id`); return; }
      const at = `unit ${u.id}`;
      if (uids.has(u.id)) add(`${at}: the id is used twice`);
      uids.add(u.id);
      txt(u.title, `${at}: title`);
      if (typeof u.seal !== 'string' || [...u.seal].length !== 1) add(`${at}: seal should be one character`);
      if (!P.some(p => p && p.unit === u.id)) add(`${at}: no points`);
    });
    const ids = new Set();
    P.forEach((p, i) => {
      if (!p || typeof p.id !== 'string' || !p.id) { add(`point #${i + 1}: no id`); return; }
      const at = p.id;
      if (!/^[A-Za-z0-9_.-]+$/.test(p.id)) add(`${at}: an id is letters, digits, _ . -`);
      if (ids.has(p.id)) add(`${at}: the id is used twice`);
      ids.add(p.id);
      if (!uids.has(p.unit)) add(`${at}: unit «${p.unit}» isn’t in units`);
      if (!LEVELS[l].includes(p.level)) add(`${at}: level «${p.level}» should be one of ${LEVELS[l].join(', ')}`);
      val(p.title, `${at}: title`); txt(p.en, `${at}: en`);
      if (p.audit != null && (!Array.isArray(p.audit) || p.audit.some(x => typeof x !== 'string' || !x))) add(`${at}: audit should be a list of ids`);
      const sc = Array.isArray(p.scene) ? p.scene : [];
      if (sc.length < 2 || sc.length > 4) add(`${at}: scene has ${sc.length} lines (2–4)`);
      sc.forEach((x, k) => {
        const w = `${at}: scene[${k}]`;
        if (!x) { add(`${w} is empty`); return; }
        if (typeof x.who !== 'string' || !x.who) add(`${w}: who`); else if (/[[{]/.test(x.who)) val(x.who, `${w}.who`);
        val(x.t, w); txt(x.en, `${w}.en`);
      });
      const C = p.card;
      if (!C || typeof C !== 'object') add(`${at}: no card`);
      else {
        txt(C.pattern, `${at}: card.pattern`); txt(C.note, `${at}: card.note`);
        const ex = Array.isArray(C.ex) ? C.ex : [];
        if (ex.length < 3 || ex.length > 5) add(`${at}: card.ex has ${ex.length} examples (3–5)`);
        ex.forEach((e, k) => { if (!Array.isArray(e)) { add(`${at}: card.ex[${k}] should be [notation, English]`); return; } val(e[0], `${at}: card.ex[${k}]`); txt(e[1], `${at}: card.ex[${k}] English`); });
      }
      const pk = Array.isArray(p.pick) ? p.pick : [];
      if (pk.length < 1 || pk.length > 2) add(`${at}: pick has ${pk.length} (1–2)`);
      pk.forEach((x, k) => {
        const w = `${at}: pick[${k}]`;
        if (!x) { add(`${w} is empty`); return; }
        txt(x.q, `${w}.q`); txt(x.why, `${w}.why`);
        const o = Array.isArray(x.opts) ? x.opts : [];
        if (o.length < 2 || o.length > 4) add(`${w}: ${o.length} options (2–4)`);
        o.forEach((s, j) => val(s, `${w}.opts[${j}]`));
        if (!Number.isInteger(x.a) || x.a < 0 || x.a >= o.length) add(`${w}: a = ${x.a} is out of range`);
        else o.forEach((s, j) => { if (j !== x.a && typeof s === 'string' && typeof o[x.a] === 'string' && sameS(s, o[x.a], l)) add(`${w}: opts[${j}] is the same as the right one`); });
      });
      const od = Array.isArray(p.order) ? p.order : [];
      if (od.length < 1 || od.length > 2) add(`${at}: order has ${od.length} (1–2)`);
      od.forEach((x, k) => {
        const w = `${at}: order[${k}]`;
        if (!x) { add(`${w} is empty`); return; }
        txt(x.en, `${w}.en`);
        const t = Array.isArray(x.tiles) ? x.tiles : [];
        if (t.length < 3 || t.length > 7) add(`${w}: ${t.length} tiles (3–7)`);
        t.forEach((s, j) => val(s, `${w}.tiles[${j}]`));
        if (t.length && t.every(s => typeof s === 'string' && s)) val(t.join(' '), `${w} (the whole sentence)`);
        if (x.alt != null && !Array.isArray(x.alt)) add(`${w}.alt should be a list of tile lists`);
        (Array.isArray(x.alt) ? x.alt : []).forEach((a, j) => { if (!Array.isArray(a) || a.length !== t.length || a.slice().sort().join('\u0001') !== t.slice().sort().join('\u0001')) add(`${w}.alt[${j}]: not the same tiles`); });
      });
      const sy = Array.isArray(p.say) ? p.say : [];
      const fx = p.fix == null ? [] : Array.isArray(p.fix) ? p.fix : null;
      if (!fx) add(`${at}: fix should be a list`);
      else {
        if (fx.length > 2) add(`${at}: fix has ${fx.length} (0–2)`);
        fx.forEach((x, k) => {
          const w = `${at}: fix[${k}]`;
          if (!x) { add(`${w} is empty`); return; }
          val(x.bad, `${w}.bad`); val(x.good, `${w}.good`); txt(x.why, `${w}.why`);
          if (typeof x.bad === 'string' && typeof x.good === 'string' && sameS(x.bad, x.good, l)) add(`${w}: bad and good are the same`);
          if (typeof x.bad === 'string') sy.forEach((s, j) => { if (s && grade(s, x.bad, l).ok) add(`${w}: the bad sentence passes say[${j}]`); });
          // the good sentence as a player types it (characters with the IME, or the roman spelling) is accepted, the way qFix checks
          if (typeof x.good === 'string') typedForms(x.good, l).forEach(([k, v]) => { if (!(sameS(v, x.good, l) || sy.some(s => s && grade(s, v, l).ok))) add(`${w}: the good sentence typed in ${k} isn’t accepted («${v}»)`); });
        });
      }
      if (sy.length < 2 || sy.length > 3) add(`${at}: say has ${sy.length} (2–3)`);
      sy.forEach((x, k) => {
        const w = `${at}: say[${k}]`;
        if (!x) { add(`${w} is empty`); return; }
        txt(x.en, `${w}.en`);
        if (x.frame != null) val(x.frame, `${w}.frame`);
        val(x.model, `${w}.model`);
        const want = Array.isArray(x.want) ? x.want : [];
        if (!want.length) add(`${w}: no want`);
        want.forEach((f, j) => [].concat(f).forEach((s, m) => val(s, `${w}.want[${j}]${Array.isArray(f) ? `[${m}]` : ''}`)));
        if (typeof x.model === 'string' && want.length && !want.some(f => has(x.model, f, l))) add(`${w}: model fails want`);
        else if (typeof x.model === 'string' && want.length) typedForms(x.model, l).forEach(([k, v]) => { const g = grade(x, v, l); if (!g.ok || g.letter !== 'S') add(`${w}: the model typed in ${k} grades ${g.letter} («${v}»)`); });
        if (x.no != null && !Array.isArray(x.no)) add(`${w}.no should be a list`);
        (Array.isArray(x.no) ? x.no : []).forEach((n, j) => {
          if (!n || !Array.isArray(n.has) || !n.has.length) { add(`${w}.no[${j}]: has should be a list of fragments`); return; }
          n.has.forEach((s, m) => [].concat(s).forEach(z => val(z, `${w}.no[${j}].has[${m}]`)));
          txt(n.tip, `${w}.no[${j}].tip`);
          if (typeof x.model === 'string' && has(x.model, n.has, l)) add(`${w}: model matches no[${j}]`);
        });
      });
      if (p.wild != null) { if (typeof p.wild !== 'string') add(`${at}: wild should be a regex's source`); else { try { new RegExp(p.wild); } catch (e) { add(`${at}: wild doesn’t compile (${e.message})`); } } }
    });
    NEED[l].forEach(id => { if (!ids.has(id)) add(`the battle moves need the point «${id}»`); });
    Object.entries(LN[l] || {}).forEach(([k, x]) => val(x[0], `gram.js line ${k}`));
    return out;
  }

  // ------------------------------------------------------------ test drivers (GRAM._.t, for the console and test pages; the game never calls them)
  const TT = {
    learn(id, l) { l = l || LANG(); const s = S(l); if (!s.learned[id]) s.learned[id] = { t: Date.now(), stars: 3, n: 1 }; return learned(id, l); },
    forget(id, l) { l = l || LANG(); const s = peek(l); if (s && s.learned) delete s.learned[id]; return !learned(id, l); },
    reset(l) { const g = G(); if (g && g.state && g.state.gram) delete g.state.gram[l || LANG()]; },
    get cur() { return CUR; }, get session() { return SESSION; },
    // a lesson in the school's panel, on its own (like the book from the level page): resolves when it's over; step / drive answer it
    lesson(id, o = {}) {
      if (SESSION || typeof SCHOOL === 'undefined') return Promise.resolve(null);
      const R = host(SCHOOL.kit, true);
      R.open('Grammar', '');
      return playLesson(R, id, o).catch(e => { console.error('[gram] lesson', e); return null; }).finally(() => { R.done(); if (!R.closed) { try { SCHOOL.kit.close(); } catch (e) { /* */ } } });
    },
    // one answer: right (o.wrong: wrong; o.typed: this text), the menu's next lesson (o.pick), Next (o.alt: Next's other button)
    async step(o = {}) {
      const c = CUR; if (!c) return 'none';
      const k = c.kind;
      if (k === 'next') { if (o.alt && c.alt) c.alt(o.alt); else c.next(); }
      else if (k === 'choice') c.pick(o.wrong ? (c.right + 1) % (c.n || 3) : c.right);
      else if (k === 'order') { if (o.wrong && c.wrong) c.wrong(); else c.solve(); }
      else if (k === 'type') await c.type(o.typed != null ? o.typed : c.want);
      else if (k === 'gmenu') c.pick(o.pick || { pick: 'lesson', id: c.next });
      else if (k === 'gbook') c.pick(o.pick || { pick: 'back' });
      for (let i = 0; i < 70; i++) { await wait(50); if (CUR !== c) break; }
      return k + ' → ' + (CUR ? CUR.kind : 'done');
    },
    async drive(o = {}) { const log = []; for (let i = 0; i < (o.max || 80); i++) { if (!CUR || (o.stopAt && CUR.kind === o.stopAt)) break; log.push(await TT.step(o.each || {})); } return log; },
    practiceSet, mixedHTML, readings, spot, rxList, hookLines, ix, summary, rowSub,
  };

  // ------------------------------------------------------------ the game side: the row in the school's list now; the rest at STORY.init
  // (main.js has no GRAM.init of its own: like the regions' modules, this one starts with STORY's)
  function init(game) { GG = game || GG; css(); hookLines(); try { cosmetics(); } catch (e) { console.error('[gram] cosmetics', e); } }
  if (typeof STORY !== 'undefined' && STORY.init && !STORY.init._gram) {
    const i0 = STORY.init;
    STORY.init = function (game) { const v = i0.apply(this, arguments); try { init(game); } catch (e) { console.error('[gram] init', e); } return v; };
    STORY.init._gram = true;
  }
  if (typeof SCHOOL !== 'undefined' && Array.isArray(SCHOOL.extras) && !SCHOOL.extras.some(x => x && x.id === ROW.id)) SCHOOL.extras.push(ROW);

  return {
    init, data: l => data(l || LANG()), point, learned, learnedIds, grade, ask, card, open, summary,
    get busy() { return !!SESSION; },
    _: { check, t: TT, LN, ROW, has, numForms, hanNum, host, playLesson, menuScreen, bookScreen, cardView, runSchool, canOpen, get CUR() { return CUR; } },
  };
})();
