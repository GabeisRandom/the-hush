'use strict';
// QLINE: the zh / ja quest lines (DESIGN.md §21.35, wave 3 «W-A»). A quest line belongs to a side character the player already
// knows (Grandma Mei, Otoha…): up to five chapters of story that teach new words in context, scenes in the language, tasks where
// you say things (output first, graded S–D, never failed), and errands around Alba. zh and ja games only: an es / pt / de game
// gets no words, quests, rows or hooks from here. This file is the engine; each line is data in its own file, js/ql/<lang>_<host>.js,
// one QLINE.add(line) call (index.html loads them right after this file, and build_site.py ships every script it loads).
//
// ================================================================ THE DATA (one line = one QLINE.add call)
// QLINE.add({
//   id: 'zh.mei',               // '<lang>.<name>': the save's key, the quest's id (ql.zh.mei), the middle of the LEX ids (ql.zh.mei.3)
//   lang: 'zh',                 // 'zh' or 'ja'
//   host: 'mei',                // whose menu shows the line's row (HOSTS below). zh: mei · longlong · chen (his card table: a line
//                               //   there can have Grandpa Hu in it too) · lin · librarian. ja: otoha · susumu · shige · natsu · mori ·
//                               //   librarian. Every host needs one tiny hook (see HOSTS); they're all in already. lin / mori get a
//                               //   row (key S) in the school's list, the librarian options in his menu: both only once a line is
//                               //   hosted there or sends an errand there.
//   title: '[梅|Méi] [奶奶|nǎi nai] …',   // the line's name, in notation (CJK.md)
//   en: 'Grandma Mei’s …',      // its English: the quest's title in the quest log
//   seal: '梅',                  // optional: one character for the panel's red seal (default: the host's)
//   cast: { mila: { zh: '[米拉|Mǐ lā]', en: 'Mila' } },    // optional: other speakers (story / town NPC ids: story.js puts them on
//                               //   their Talk as `who`), with their names in the line's language (CJK.md's names table)
//   chapters: [CHAPTER, …],     // n = 1, 2, 3… in order, up to 5 (a later wave can add the rest: same file, same line)
// });
// CHAPTER = {
//   n: 1,                       // 1–5
//   gate: 'rosa',               // optional; by default 1 'rosa' (after Rosa's welcome) · 2 'boss' (the big Hushling on the hill) ·
//                               //   3 'bell1' · 4 'bell2' · 5 'bell3' (game/SIDES.md). Chapter 1 also needs the host met, and each
//                               //   chapter the one before it done. A locked chapter shows «later: after …» in the host's row.
//   title: '[第|dì] …', en: 'Your first …',      // the chapter's name in notation, and in English
//   coins: 40,                  // optional: coins the first time it's finished (default 40)
//   words: [[1, '[准备|zhǔn bèi]', 'get ready, prepare', 2], …],   // [n, notation, English, band?]: what it teaches, 8–20.
//                               //   n numbers the word in the LINE (not the chapter) and is APPEND-ONLY: never renumber or reuse
//                               //   one (it's the LEX id ql.<line>.<n> in saves). Each word must be new: not another line's, not a
//                               //   LEX item, not the script school's (QLINE._.check says). Use it in the chapter's own lines.
//   phrases: [{ k: 1, t: '[吃饱|chī bǎo] [了|le] [吗|ma] ？', en: 'Have you eaten your fill?', note: '…' }],   // 1–2 for the
//                               //   Phrasebook: LEX kind 'phrase', id ph.ql.<line>.<k> (k numbers them in the line, append-only too)
//   keep: { zh: '[碗|wǎn]', en: 'Grandma Mei’s …', icon: 'gm_bowl' },   // chapter 5, optional: a keepsake key item (bag id
//                               //   k.ql.<line>; icon: an ICONS key)
//   steps: [STEP, …],           // played in order
// };
// STEP is one of:
//   a line   { who: 'mei', t: '[孩子|hái zi] ， …', en: 'Child, …' }
//            who: the host's id, 'mimo', 'you', another host's id, or a cast id. The line shows in the language with its English
//            under it and 🔊 (never woven). A chapter word in it for the first time gets its card under the line (NEW).
//   say      { say: { en: 'Ask Mila for two jin of grapes.', frame?: '[我|wǒ] [要|yào] …', model: '…', want: [fragment | [fragments]],
//            no?: [{ has: [fragments], tip: '…' }] } }: a free answer, graded by GRAM.grade (gram.js): one want must be in it (a
//            list: all of its fragments); the classic mistakes (no) come first, each with its tip.
//   word     { word: 5, en?: 'grapes' }: say chapter word 5 (its n) from its English (en: another prompt for it)
//   pick     { pick: { q: 'English (it may hold [字|zì])', opts: ['[葡萄|pú tao]', 'English…', …], a: 0, why?: '…' } }: 2–4 options
//   listen   { listen: { t: '[两|liǎng] …', en: 'Two jin of…', opts?: ['English…', …], a?: 0, want?: [fragments] } }: 🔊 a line,
//            then pick what it means (opts), or with no opts, type what you heard (graded like say: model t, want or [t])
//   gram     { gram: 'times', say?: { …a say item… } }: a wave-2 grammar point (an id in gram_zh.js / gram_ja.js). Its card comes
//            first unless GRAM.learned; then its say item is asked (default: the point's first say item).
//   errand   { go: 'mila' | 'mei' | { x, z, label, r? } | { spot: 'market.stall', label }, why: 'Buy two jin of grapes at Mila’s stall.',
//            label?: 'Grapes for Grandma' }   ({ spot }: a named place in another module's own world, Vespera's for now: QLINE.spots)
//            The panel closes, and the quest log (the compass, when you track it) points at the target. The steps after it run
//            when you get there: a host (a row in its menu), a story / town NPC (an option on its Talk), or a spot outdoors (E
//            there; label: the prompt). An errand can't be a chapter's last step. Send errands to people the player has surely
//            met by then (a host's first talk is its own meeting scene, the row shows from the next one) and to the line's own
//            language's hosts; spots are outdoors (an errand spot indoors never shows).
// Grading: every task is S–D. 2 misses show the answer (in a pick of two, 1: the other one is the answer), it's a D, and it goes on:
// nothing ever fails. The chapter's letter is the tasks' average; the best one is kept. A finished chapter replays from the host's
// row as practice (no errands, no rewards).
// The first time: coins, the phrases into the Phrasebook, chapter 5's keepsake. Words: LEX items ql.<line>.<n> (kind 'word', the
// save's language only; a word that's a LEX item already keeps that item), LEX.expose when met, LEX.attempt in the tasks,
// LEX.learnt at the end for any still below LEARNING. Leaving a chapter (Esc) keeps it at its last errand (or its start).
// Progress: G.state.ql[lang][lineId] = { ch: { [n]: { best, plays, t } }, cur: { n, at, go, letters, met } | null }.
//
// ================================================================ CHECKS AND TEST DRIVERS (the game never calls these)
// QLINE._.check(lang) → [] when every line of that language is right; its .warnings (an array on the result) are the softer notes.
//   It checks the shapes and gates, every notation (CJK.validate), each word's reading against DICT, words taught twice (another
//   line, a LEX item, the script school), words not used in their chapter, every say model graded S when typed in characters AND
//   in pinyin / rōmaji, picks' right answers, errand targets, 8–20 words a chapter, and no alcohol (PG).
// QLINE._.used(lang) → every word (token) the lines use, as characters. QLINE._.taught(lang) → the words the lines teach.
// QLINE._.t: setup(lineId, n) (flags and host so the chapter is open) · play(lineId, n, { answer: 'chars' | 'roman' | 'wrong',
//   practice }) drives a chapter headless, errands included → { letter, log } · state(lineId) · reset(lineId) · step(o) · drive(o)
//   · cur (the open question, like GRAM._.t.cur).
const QLINE = (() => {
  let GG = null, TICK = null;
  const G = () => GG || (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const isCJ = l => l === 'zh' || l === 'ja';
  const LANG = () => { const g = G(); return (g && g.state && g.state.lang) || (typeof LEX !== 'undefined' && LEX.lang) || 'es'; };
  const INK = '#2b2235', RED = '#c8322a';
  const COINS = 40;
  const TAG = l => (l === 'zh' ? 'zh-Hans' : 'ja');
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const str = s => (typeof s === 'string' ? s : s == null ? '' : String(s));
  const snd = k => { try { Sound.play(k); } catch (e) { /* (no sound) */ } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LETTERS = 'SABCD';
  const down = (letter, n) => LETTERS[Math.max(0, Math.min(4, LETTERS.indexOf(letter) + n))];
  const better = (a, b) => (!a ? b : !b ? a : LETTERS.indexOf(a) <= LETTERS.indexOf(b) ? a : b);
  const cmode = l => { try { return CJK.mode(l); } catch (e) { return 'roman'; } };
  const plain = (src, l, o) => { try { return CJK.plain(str(src), Object.assign({ lang: l }, o || {})); } catch (e) { return str(src); } };
  const jh = (src, l, o) => { try { return CJK.html(str(src), Object.assign({ lang: l }, o || {})); } catch (e) { return E(src); } };
  const sameS = (a, b, l) => { try { return CJK.same(a, b, l); } catch (e) { return a === b; } };
  // a text's characters as typed (no spaces): the key words are compared by, exactly like the school's ensureCourse
  const keyOf = (src, l) => { try { return CJK.plain(str(src), { lang: l, mode: 'chars' }).replace(/\s/g, ''); } catch (e) { return str(src).replace(/\s/g, ''); } };
  const romanOf = (src, l, o) => { try { return CJK.roman(str(src), Object.assign({ lang: l }, o || {})); } catch (e) { return ''; } };
  const mimoName = () => { const g = G(); return (g && g.state && g.state.mimoName) || 'Mimo'; };
  // English for the screen: {mimo} filled in, and any words written plainly in it as the mode shows them (CJK.enText: «sān yàng»
  // in pinyin mode, the characters in character mode). ENs: as text (a header, a toast, a menu row)
  const ENs = s => { const t = str(s).replace(/\{mimo\}/g, mimoName()); try { return CJK.enText(t, LANG()); } catch (e) { return t; } };
  const EN = s => E(ENs(s));
  const mimoTag = l => (mimoName() === 'Mimo' ? plain(l === 'zh' ? '[米莫|Mǐ mò]' : 'ミモ', l) : mimoName());
  // English with characters in it (a question, a tip): GRAM's renderer, else as it is
  const mixed = (s, l, o) => { try { if (typeof GRAM !== 'undefined' && GRAM._ && GRAM._.t && GRAM._.t.mixedHTML) return GRAM._.t.mixedHTML(str(s), null, l, o); } catch (e) { /* */ } return EN(s); };
  const save = () => { const g = G(); if (g && g.save) { try { g.save(); } catch (e) { /* (storage blocked) */ } } };
  const toast = m => { try { UI.toast(m); } catch (e) { /* */ } };

  // ------------------------------------------------------------ the lines
  const LINES = [], BY = new Map();
  function add(line) {
    if (!line || typeof line.id !== 'string' || !line.id) { console.error('[qline] a line needs an id', line); return null; }
    if (BY.has(line.id)) { const k = LINES.indexOf(BY.get(line.id)); if (k >= 0) LINES.splice(k, 1); }       // (a reload of the same data)
    if (!Array.isArray(line.chapters)) line.chapters = [];
    LINES.push(line); BY.set(line.id, line);
    if (INIT) { try { pushQuest(line); libraryHook(); schoolHook(); } catch (e) { console.error('[qline] quest', e); } }
    return line;
  }
  const chapterOf = (line, n) => (line && Array.isArray(line.chapters) ? line.chapters.find(c => c && c.n === n) : null) || null;
  const wordOf = (line, n) => { for (const c of line.chapters || []) for (const w of c.words || []) if (w && w[0] === n) return w; return null; };

  // ------------------------------------------------------------ the hosts: who they are, whether you've met them, where they stand
  // (the menu hooks are one line in each host's file: its rows come from QLINE.rows(hostId); the school's teachers get a row in
  // the school's list (SCHOOL.extras), the librarian options in his menu (LIBRARY.person.options): both added at init below)
  const mod = name => {
    switch (name) {
      case 'GRANDMA': return typeof GRANDMA !== 'undefined' ? GRANDMA : null;
      case 'SCHOOL': return typeof SCHOOL !== 'undefined' ? SCHOOL : null;
      case 'LIBRARY': return typeof LIBRARY !== 'undefined' ? LIBRARY : null;
      case 'ANIME': return typeof ANIME !== 'undefined' ? ANIME : null;
      default: return null;
    }
  };
  // a room's host: where they stand when you're inside, else the room's door (its mini-map mark)
  const roomAt = name => () => {
    const M = mod(name); if (!M) return null;
    try { if (M.inside) { const t = M.target(); if (t && isFinite(t.x)) return { x: t.x, z: t.z }; } } catch (e) { /* */ }
    try { const m = M.mapMark ? M.mapMark(1) : M.mapMarks ? (M.mapMarks(1) || [])[0] : null; if (m && isFinite(m.x)) return { x: m.x, z: m.z }; } catch (e) { /* */ }
    return null;
  };
  const metSt = (k, f = 'met') => s => !!(s && s[k] && s[k][f]);
  // (meet: for the test drivers only. Two hosts' own state getters don't fill a missing chapter count, so it starts at 0 here)
  const MEET0 = { dance: { ch: 0 }, anime: { told: 'heard', ch: 0 } };
  const setSt = k => s => { s[k] = Object.assign({}, MEET0[k] || {}, s[k] || {}); s[k].met = true; };
  const HOSTS = {
    mei: { langs: ['zh'], en: 'Grandma Mei', name: { zh: '[梅|Méi] [奶奶|nǎi nai]', ja: 'メイ おばあちゃん' }, seal: '梅', where: 'at the Plum Garden in Alba',
      met: metSt('gm'), meet: setSt('gm'), at: roomAt('GRANDMA') },
    longlong: { langs: ['zh'], en: 'Longlong', name: { zh: '[龙龙|Lóng long]' }, seal: '龙', where: 'by the bell tower in Alba',
      met: metSt('ny'), meet: setSt('ny'), at: () => ({ x: -22.5, z: -169.1 }) },
    chen: { langs: ['zh'], en: 'Grandpa Chen', name: { zh: '[陈|Chén] [爷爷|yé ye]' }, seal: '陈', where: 'at the card table in Alba’s game corner',
      met: metSt('zc'), meet: setSt('zc'), at: () => ({ x: -46.6, z: -162.6 }) },
    lin: { langs: ['zh'], en: 'Teacher Lin', name: { zh: '[林|Lín] [老师|lǎo shī]' }, seal: '林', where: 'at the calligraphy house in Alba',
      met: metSt('school'), meet: setSt('school'), at: roomAt('SCHOOL') },
    librarian: { langs: ['zh', 'ja'], en: 'the librarian', name: { zh: '[白|Bái] [爷爷|yé ye]', ja: '[文田|ふみた] さん' }, seal: { zh: '书', ja: '本' }, where: 'at the library in Alba',
      met: () => { try { return !!LIBRARY._.S().met; } catch (e) { return false; } }, meet: () => { try { LIBRARY._.S().met = true; } catch (e) { /* */ } }, at: roomAt('LIBRARY') },
    otoha: { langs: ['ja'], en: 'Otoha', name: { ja: 'オトハ' }, seal: '音', where: 'at the pink house on Alba’s north street',
      met: metSt('anime'), meet: setSt('anime'), at: roomAt('ANIME') },
    susumu: { langs: ['ja'], en: 'Susumu', name: { ja: 'ススム' }, seal: '進', where: 'in the game room of the pink house on Alba’s north street',
      met: metSt('dance'), meet: setSt('dance'), at: roomAt('ANIME') },
    shige: { langs: ['ja'], en: 'Shige', name: { ja: 'シゲ さん' }, seal: '歩', where: 'at the shogi bench in Alba’s game corner',
      met: metSt('sg'), meet: setSt('sg'), at: () => ({ x: -48.5, z: -162.6 }) },
    natsu: { langs: ['ja'], en: 'Natsu', name: { ja: 'ナツ' }, seal: '夏', where: 'by the bell tower in Alba',
      met: metSt('mt'), meet: setSt('mt'), at: () => ({ x: -22.5, z: -169.1 }) },
    mori: { langs: ['ja'], en: 'Mori-sensei', name: { ja: '[森|もり] [先生|せんせい]' }, seal: '森', where: 'at the terakoya in Alba',
      met: metSt('school'), meet: setSt('school'), at: roomAt('SCHOOL') },
  };
  const hostName = (id, l) => { const H = HOSTS[id]; return H ? (H.name[l] ? plain(H.name[l], l) : H.en) : id; };
  // a host in English text (hints, the quest log, «talk to…»): the name in the language and the script mode, with the English after
  // it when that says something else: «Bái yéye (the librarian)», «梅奶奶 (Grandma Mei)»; «Otoha», «Mori-sensei», «Xiǎoyú» alone, and
  // «Shige-san», «Kamei-san» (not «Kamei-san (Mr. Kamei)»: a -san or a Mr. says nothing new)
  const flatName = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const coreName = s => flatName(String(s || '').replace(/-(san|kun|chan|sama|sensei|senpai)$/i, '').replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, ''));
  const hostLabel = (id, l) => { const H = HOSTS[id]; if (!H) return id; const n = hostName(id, l); return n && coreName(n) !== coreName(H.en) ? `${n} (${H.en})` : (n || H.en); };
  const sealOf = line => { const H = HOSTS[line.host], s = line.seal || (H && (typeof H.seal === 'string' ? H.seal : H.seal && H.seal[line.lang])); return s || (line.lang === 'ja' ? '話' : '话'); };
  // a story / town NPC by its id: the story's own (Rosa, Bruno…), or one of Alba's, Molinar's or Remanso's people
  function npcAt(id) {
    const g = G(); if (!g || !id) return null;
    try { const n = g.sim && g.sim.npc && g.sim.npc(id); if (n && isFinite(n.x)) return { x: n.x, z: n.z }; } catch (e) { /* */ }
    for (const k of ['town', 'molinar', 'lake']) { try { const P = g[k] && g[k].people, p = P && P.find(x => x.id === id); if (p && isFinite(p.x)) return { x: p.x, z: p.z }; } catch (e) { /* */ } }
    return null;
  }

  // ------------------------------------------------------------ the gates (game/SIDES.md): chapter n opens after…
  const bells = s => (s && s.flags && s.flags.bells) || 0;
  const GATES = {
    rosa: { ok: s => !!(s.flags && s.flags.rosa), en: 'Rosa’s welcome' },
    boss: { ok: s => !!(s.flags && s.flags.boss), en: 'the big Hushling on the hill' },
    bell1: { ok: s => bells(s) >= 1, en: 'the first bell' },
    bell2: { ok: s => bells(s) >= 2, en: 'the second bell' },
    bell3: { ok: s => bells(s) >= 3, en: 'the third bell' },
  };
  const GATE_N = [null, 'rosa', 'boss', 'bell1', 'bell2', 'bell3'];
  const gateOf = ch => ch.gate || GATE_N[ch.n] || 'bell3';

  // ------------------------------------------------------------ progress (G.state.ql[lang][lineId]; never made for es / pt / de)
  function peekS(line) { const g = G(), q = g && g.state && g.state.ql; return (q && q[line.lang] && q[line.lang][line.id]) || null; }
  function S(line) {
    const s = G().state; if (!s.ql) s.ql = {};
    const L = s.ql[line.lang] || (s.ql[line.lang] = {}), o = L[line.id] || (L[line.id] = { ch: {}, cur: null });
    o.ch = o.ch || {}; if (o.cur === undefined) o.cur = null;
    return o;
  }
  const isDone = (line, n) => { const L = peekS(line); return !!(L && L.ch && L.ch[n]); };
  // a chapter: { k: 'done' | 'open' | 'locked' | 'after' | 'none', why }
  function status(line, n, s) {
    const g = G(); s = s || (g && g.state); const ch = chapterOf(line, n);
    if (!ch || !s) return { k: 'none' };
    if (isDone(line, n)) return { k: 'done', best: peekS(line).ch[n].best };
    if (n > 1 && !isDone(line, n - 1)) return { k: 'after', why: `after chapter ${n - 1}` };
    const H = HOSTS[line.host];
    if (n === 1 && H && !H.met(s)) return { k: 'locked', why: `after you meet ${hostLabel(line.host, line.lang)}` };
    const gt = GATES[gateOf(ch)];
    if (gt && !gt.ok(s)) return { k: 'locked', why: `after ${gt.en}` };
    return { k: 'open' };
  }
  // the next chapter to play: the first not done (null when every written one is)
  const nextN = line => { for (const c of line.chapters) if (c && !isDone(line, c.n)) return c.n; return null; };
  const errandStep = (line, cur) => { if (!cur || !cur.go) return null; const ch = chapterOf(line, cur.n), st = ch && ch.steps[cur.at - 1]; return st && st.go != null ? st : null; };
  // named spots in a module's own world (wave 4: Vespera, js/ves/): the module fills these in. at(name) → { x, z } in world coordinates
  // (or where to go first, e.g. Alba's ticket office), known(name) → whether it's a real spot (the check), here(name) → whether the
  // module shows its E prompt itself (then the outdoor PROVIDER leaves it alone)
  const SPOTS = { at: null, known: null };
  const spotPos = name => { try { return (SPOTS.at && SPOTS.at(name)) || null; } catch (e) { return null; } };
  // where an errand points: a host, a story / town NPC, or a spot
  function goPos(line, go) {
    if (go && typeof go === 'object' && go.spot != null) return spotPos(go.spot);
    if (go && typeof go === 'object') return isFinite(go.x) && isFinite(go.z) ? { x: go.x, z: go.z } : null;
    if (HOSTS[go]) { try { return HOSTS[go].at(); } catch (e) { return null; } }
    return npcAt(go);
  }
  const goName = (line, go) => {
    const l = line.lang;
    if (go && typeof go === 'object') return go.label || 'the spot';
    if (HOSTS[go]) return hostLabel(go, l);
    const c = line.cast && line.cast[go]; return (c && c.en) || go;
  };

  // ------------------------------------------------------------ words, phrases, keepsakes (LEX), in the save's language only
  const REG = {};                      // lang → what's registered (a new line, or a new language, registers again)
  const WID = new Map();               // 'zh.mei.3' → the LEX id that word uses: its own ql.zh.mei.3, or an item that had it already
  const wid = (line, n) => WID.get(`${line.id}.${n}`) || `ql.${line.id}.${n}`;
  const phId = (line, k) => `ph.ql.${line.id}.${k}`;
  const keepId = line => `k.ql.${line.id}`;
  // every notation a line holds (CJK.addSource, the check, QLINE._.used)
  function textsOf(line) {
    const out = [], push = s => { if (typeof s === 'string' && s.trim()) out.push(s); };
    const sayT = it => { if (!it) return; push(it.model); push(it.frame); (it.want || []).forEach(f => [].concat(f).forEach(push)); (it.no || []).forEach(n => (n && n.has || []).forEach(f => [].concat(f).forEach(push))); };
    push(line.title);
    Object.values(line.cast || {}).forEach(c => push(c && c[line.lang]));
    for (const ch of line.chapters || []) {
      if (!ch) continue;
      push(ch.title);
      (ch.words || []).forEach(w => push(w && w[1]));
      (ch.phrases || []).forEach(p => push(p && p.t));
      if (ch.keep) push(ch.keep[line.lang]);
      for (const s of ch.steps || []) {
        if (!s) continue;
        if (s.t != null) push(s.t);
        if (s.say) sayT(s.say);
        if (s.pick) (s.pick.opts || []).forEach(o => { if (isNote(o)) push(o); });
        if (s.listen) { push(s.listen.t); (s.listen.want || []).forEach(f => [].concat(f).forEach(push)); (s.listen.opts || []).forEach(o => { if (isNote(o)) push(o); }); }
      }
    }
    return out;
  }
  // a string in the language (notation), not English: brackets, kana or Han in it
  const isNote = s => typeof s === 'string' && /[[぀-ヿ㐀-鿿]/.test(s) && !/[A-Za-z]{3,}(?![^[]*\])/.test(s.replace(/\[[^\]]*\]/g, ''));
  function ensure(l) {
    l = l || LANG();
    if (!isCJ(l) || l !== LANG() || typeof LEX === 'undefined' || !LEX.register || typeof CJK === 'undefined') return;
    const sig = LINES.filter(x => x.lang === l).map(x => `${x.id}:${(x.chapters || []).length}`).join('|');
    if (REG[l] === sig) return;
    REG[l] = sig;
    try {
      try { if (typeof SCHOOL !== 'undefined' && SCHOOL.course) SCHOOL.course(l); } catch (e) { /* (the school's sc.* items come first) */ }
      const have = new Map();
      for (const id of LEX.ids()) { const it = LEX.item(id); if (it && typeof it[l] === 'string' && it.kind !== 'phrase' && it.kind !== 'key') { const k = keyOf(it[l], l); if (k && !have.has(k)) have.set(k, id); } }
      const add = [], src = [];
      for (const line of LINES) {
        if (line.lang !== l) continue;
        const region = line.en || (HOSTS[line.host] && HOSTS[line.host].en) || 'a quest line';
        for (const ch of line.chapters || []) {
          if (!ch) continue;
          for (const w of ch.words || []) {
            if (!Array.isArray(w) || !w[1]) continue;
            const id = `ql.${line.id}.${w[0]}`, k = keyOf(w[1], l), own = have.get(k);
            if (own && own !== id) { WID.set(`${line.id}.${w[0]}`, own); continue; }
            WID.set(`${line.id}.${w[0]}`, id); have.set(k, id);
            if (!LEX.item(id)) add.push({ id, kind: 'word', [l]: w[1], en: w[2], ql: line.id });
          }
          for (const p of ch.phrases || []) {
            if (!p || !p.t) continue;
            const id = phId(line, p.k);
            if (!LEX.item(id)) add.push({ id, kind: 'phrase', [l]: p.t, en: p.en, note: p.note || '', region, register: 'casual', icon: line.icon || 'note' });
          }
          if (ch.keep && ch.keep[l] && !LEX.item(keepId(line))) add.push({ id: keepId(line), kind: 'key', [l]: ch.keep[l], en: ch.keep.en, icon: ch.keep.icon || 'star' });
        }
        src.push(...textsOf(line));
      }
      if (add.length) LEX.register(add);
      if (src.length) CJK.addSource(src, l);
      if (typeof DICT !== 'undefined') { const p = DICT.pack(l); if (p && p.sync) p.sync(); }
    } catch (e) { console.error('[qline] words', e); }
  }
  const lexOK = () => typeof LEX !== 'undefined' && LEX.item;
  const expose = id => { try { if (lexOK() && LEX.item(id)) LEX.expose(id); } catch (e) { /* */ } };
  const attempt = (id, o) => { try { if (lexOK() && LEX.item(id)) LEX.attempt(id, Object.assign({ mode: 'teach' }, o)); } catch (e) { /* */ } };
  function teachPhrase(id, l) {
    if (!lexOK() || !LEX.item(id) || LEX.lang !== l) return;
    const s = LEX.st(id), t = Date.now() / 1000; LEX.expose(id);
    if (s.stage < 3) s.stage = 3; s.str = Math.max(s.str || 0, 30 * 86400); s.due = t + 30 * 86400; s.last = t;
  }
  const coinsUp = n => { const g = G(); g.state.coins = (g.state.coins || 0) + n; toast(`🪙 +${n} coins`); snd('chest'); };

  // ------------------------------------------------------------ which chapter words a text holds: its tokens' characters (a word
  // can be one token, a run of tokens, or, in ja, the stem of an inflected token: 落ち着いて has 落ち着く). A name never counts
  // (米拉, Mila, isn't 米).
  const TOKS = new Map();
  function tokens(src, l) {
    const k = l + '\u0001' + src; let t = TOKS.get(k);
    if (t) return t;
    t = [];
    try { for (const x of CJK.parse(str(src), l)) { if (x.kind === 'punct') { t.push(null); continue; } t.push({ s: str(x.s), name: l === 'zh' ? /^[A-ZĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]/.test(str(x.r)) : false }); } } catch (e) { t = []; }
    if (TOKS.size > 4000) TOKS.clear();
    TOKS.set(k, t);
    return t;
  }
  const JA_END = /(する|ます|[うくぐすつぬぶむるいだ])$/;
  // a one-kanji stem (断る, 喜ぶ, 痛い) only counts with a kana its own word inflects with (断ります, 喜んで, 痛くて; る also takes the
  // ichidan forms: 見ます, 見て)
  const JA_ROW = { う: 'わいうえおっ', く: 'かきくけこい', ぐ: 'がぎぐげごい', す: 'さしすせそ', つ: 'たちつてとっ', ぬ: 'なにぬねのん', ぶ: 'ばびぶべぼん',
    む: 'まみむめもん', る: 'らりるれろっまなてたよ', い: 'かくけさそ' };
  function inText(w, src, l) {
    const key = keyOf(w, l); if (!key || !src) return false;
    const T = tokens(src, l);
    for (let i = 0; i < T.length; i++) {
      let run = '';
      for (let j = i; j < T.length && T[j]; j++) {
        if (T[j].name) break;
        run += T[j].s;
        if (run === key) return true;
        if (run.length >= key.length) break;
      }
      const x = T[i];
      if (x && !x.name && x.s.length > key.length && x.s.includes(key) && (l === 'ja' || key.length >= 2)) return true;
    }
    if (l === 'ja') {                                                 // an inflected verb / adjective: its stem in a token
      const stem = key.replace(JA_END, '');
      // (a する verb written apart, «[展示|てんじ] して» / «します» / «した», counts for «[展示|てんじ]する»: the stem, then a する form)
      if (/する$/.test(key) && stem && T.some((x, k) => x && !x.name && x.s === stem && T[k + 1] && /^[しすさせ]/.test(T[k + 1].s))) return true;
      if (stem !== key && stem.length >= 2) return T.some(x => x && !x.name && x.s.startsWith(stem) && x.s.length > stem.length);
      const row = stem.length === 1 && /[一-鿿々]/.test(stem) && JA_ROW[key.slice(-1)];
      if (row) return T.some(x => x && !x.name && x.s.length > 1 && x.s[0] === stem && row.includes(x.s[1]));
    }
    return false;
  }
  const wordsIn = (line, ch, src) => (ch.words || []).filter(w => Array.isArray(w) && inText(w[1], src, line.lang));
  // the notation a step shows or wants (the words it uses)
  function stepTexts(s, l) {
    if (!s) return [];
    if (s.t != null) return [s.t];
    if (s.say) return [s.say.model, s.say.frame].filter(Boolean);
    if (s.gram) { const it = gramSay(s, l); return it ? [it.model] : []; }
    if (s.pick) return (s.pick.opts || []).filter(isNote).concat(isNote(s.pick.q) ? [s.pick.q] : []);
    if (s.listen) return [s.listen.t];
    return [];
  }
  const gramPoint = (id, l) => { try { return typeof GRAM !== 'undefined' && GRAM.point ? GRAM.point(id, l) : null; } catch (e) { return null; } };
  function gramSay(s, l) {
    if (s.say) return s.say;
    const p = gramPoint(s.gram, l), say = p && Array.isArray(p.say) ? p.say.filter(x => x && x.model && Array.isArray(x.want)) : [];
    return say[0] || null;
  }
  const kindOf = s => (!s ? '?' : s.t != null ? 'line' : s.go != null ? 'errand' : s.gram ? 'gram' : s.say ? 'say' : s.word != null ? 'word' : s.pick ? 'pick' : s.listen ? 'listen' : '?');

  // ------------------------------------------------------------ the look (the school's panel, gram.js's gr-* classes; these are the extras)
  function css() {
    if (typeof document === 'undefined' || document.getElementById('ql-css')) return;
    const s = document.createElement('style'); s.id = 'ql-css';
    s.textContent = `
body #sc-panel.ql-on .sc-say:empty { display: none; }
body #sc-panel .ql-scene .gr-ln .en { display: block; }
body #sc-panel .ql-scene .gr-ln.old .en { opacity: .8; }
body #sc-panel .gr-ln.y { border-color: #d9a03a; background: #fffaf0; flex-direction: row-reverse; } body #sc-panel .gr-ln.y .bx { text-align: right; }
body #sc-panel .gr-ln.y .who { background: #d9a03a; }
body #sc-panel .ql-words { margin-top: 8px; }
body #sc-panel .ql-words:empty { display: none; }
body #sc-panel .ql-words .sc-word { animation: scpop .35s ease-out; }
body #sc-panel .ql-ear { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 4px 0 8px; }
body #sc-panel .ql-ear button { font-size: 34px; width: 74px; height: 74px; border-radius: 50%; border: 3px solid ${INK}; background: #fff3c4; cursor: pointer; box-shadow: 0 4px 0 rgba(43,34,53,.18); }
body #sc-panel .ql-ear .ql-heard { font-size: 24px; line-height: 1.6; }
body #sc-panel .ql-task { font: 800 12px Bahnschrift, "Segoe UI", sans-serif; letter-spacing: .5px; text-transform: uppercase; color: ${RED}; margin-bottom: 2px; }
body #sc-panel .ql-go { width: 100%; max-width: 620px; box-sizing: border-box; text-align: left; background: #fff; border: 3px dashed #d9a03a; border-radius: 16px; padding: 12px 18px; }
body #sc-panel .ql-go b { display: block; font: 800 20px "Segoe UI", sans-serif; margin-bottom: 4px; }
body #sc-panel .ql-go span { font: 600 15px/1.5 "Segoe UI", sans-serif; opacity: .8; }
body #sc-panel .ql-end { display: flex; flex-direction: column; align-items: center; gap: 8px; }
body #sc-panel .ql-end .gr-grade { width: 58px; height: 58px; font-size: 32px; }
body #sc-panel .ql-gift { font: 700 15px/1.5 "Segoe UI", sans-serif; }
body #sc-panel .ql-menu { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 560px; }`;
    document.head.appendChild(s);
  }

  // ------------------------------------------------------------ a session in the school's panel (like GRAM's). From a host's menu (own:
  // QLINE.open) the panel is ours, and closing it (Esc, ✕) ends the session; from the school's list (SCHOOL.extras) every wait goes
  // through its kit. Each question resolves its own promise, raced against that wait.
  let CUR = null, SESSION = null;
  function host(kit, own, line) {
    css();
    const R = { kit, own, line, l: line.lang, closed: false };
    Object.defineProperty(R, 'P', { get: () => kit.panel });
    let resolve = null, obs = null;
    const closedP = own ? new Promise(r => { resolve = r; }) : null;
    R.seal = () => { try { const P = kit.panel; P.seal.textContent = sealOf(line); P.seal.lang = TAG(R.l); P.seal.className = 'sc-seal sc-' + R.l; } catch (e) { /* */ } };
    R.open = (title, sub) => {
      if (R.closed) return;
      kit.open(title, sub); R.seal(); try { kit.panel.el.classList.add('ql-on'); } catch (e) { /* */ }
      if (own && !obs && kit.panel && typeof MutationObserver !== 'undefined') {
        const el = kit.panel.el;
        obs = new MutationObserver(() => { if (el.classList.contains('sc-hidden') && !R.closed) { R.closed = true; try { obs.disconnect(); } catch (e) { /* */ } resolve({ quit: true }); } });
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    };
    R.head = (title, sub) => { const P = kit.panel; if (P && !R.closed) P.title.innerHTML = E(title) + (sub ? `<small>${E(sub)}</small>` : ''); };
    R.wait = () => (own ? closedP : kit.wait());
    R.race = p => (R.closed ? Promise.resolve({ quit: true }) : Promise.race([p, R.wait()]));
    // (Esc in an answer box leaves the box first, so a slip never ends the chapter; the IME's own Esc stays the IME's)
    R.keys = fn => kit.keys((e, inInput) => {
      if (e.code === 'Escape' && inInput) {
        if (e.isComposing || e.keyCode === 229 || (typeof CJK !== 'undefined' && CJK.ime && CJK.ime.c)) return false;
        try { e.target.blur(); } catch (x) { /* */ }
        return true;
      }
      return fn ? !!fn(e, inInput) : false;
    });
    R.cur = o => { CUR = o; if (!own) { try { kit.cur(o); } catch (e) { /* */ } } };
    R.done = () => { CUR = null; try { kit.panel.el.classList.remove('ql-on'); } catch (e) { /* */ } if (obs) { try { obs.disconnect(); } catch (e) { /* */ } obs = null; } if (SESSION === R) SESSION = null; };
    // (in the school's list the panel is open already: the teacher's greeting gives way to the chapter)
    if (!own) { try { kit.panel.el.classList.add('ql-on'); kit.panel.say.innerHTML = ''; } catch (e) { /* */ } }
    SESSION = R;
    return R;
  }
  // the host's voice over the panel (praise, a nudge): in the language, its English under it, never woven
  const CHEER = {
    zh: { ok: [['[对|duì] ！', 'Right!'], ['[很|hěn] [好|hǎo] ！', 'Very good!'], ['[太|tài] [棒|bàng] [了|le] ！', 'Great!']], no: [['[再|zài] [试|shì] [试|shi] 。', 'Try again.'], ['[没|méi] [关系|guān xi] ， [再|zài] [来|lái] ！', 'No problem, again!']] },
    ja: { ok: [['そう ！', 'Yes!'], ['いい ね ！', 'Nice!'], ['すごい ！', 'Amazing!']], no: [['もう [一回|いっかい] ！', 'One more time!'], ['だいじょうぶ 、 もう [一度|いちど] ！', 'It’s okay, once more!']] },
  };
  function hostSay(R, src, en) {
    const P = R.P; if (!P || R.closed) return;
    P.say.classList.remove('en-only'); P.say.classList.add('en-on');
    P.say.innerHTML = `<span class="who">${E(hostName(R.line.host, R.l))}</span>${src ? jh(src, R.l) : ''}${en ? `<span class="en">${EN(en)}</span>` : ''}`;
  }
  const cheer = (R, ok) => { const a = (CHEER[R.l] || CHEER.zh)[ok ? 'ok' : 'no'], x = a[rnd(a.length)]; hostSay(R, x[0], x[1]); };
  // a Next button (E / Enter / Space / click); o: { foot, auto (ms) }
  function nextP(R, label = 'Next ▸', o = {}) {
    const P = R.P;
    P.foot.innerHTML = `<span>${E(o.foot || 'E / Enter / Space')}</span><span><button class="sc-btn sc-next">${E(label)}</button></span>`;
    return new Promise(res => {
      const b = P.foot.querySelector('.sc-next'); let done = false, tm = null;
      const go = v => { if (done) return; done = true; if (tm) clearTimeout(tm); res(v || { ok: true }); };
      b.onclick = () => go();
      R.keys((e, inInput) => {
        if (inInput) return false;
        if (['KeyE', 'Enter', 'Space', 'NumpadEnter'].includes(e.code)) { if (!e.repeat) go(); return true; }
        return false;
      });
      R.cur({ kind: 'next', label, next: () => go() });
      if (o.auto) tm = setTimeout(() => go(), o.auto);
    });
  }
  const next = (R, label, o) => R.race(nextP(R, label, o));
  const shake = el => { if (!el) return; el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); };
  const usedChars = (R, typed, expected) => { try { if (cmode(R.l) === 'chars') CJK.used(typed, expected, { lang: R.l }); } catch (e) { /* */ } };
  const seenLine = (R, src) => { try { if (cmode(R.l) === 'chars') CJK.seen(src, { lang: R.l }); } catch (e) { /* */ } };
  const typeHint = l => (cmode(l) === 'chars' ? (l === 'zh' ? 'Pinyin, then Space picks the characters' : 'Rōmaji turns into kana; Space picks the kanji')
    : (l === 'zh' ? 'Pinyin (tones optional)' : 'Rōmaji'));

  // ------------------------------------------------------------ lines and word cards
  function whoOf(R, who) {
    const l = R.l, line = R.line;
    if (who === 'mimo') return { cls: 'm', name: mimoTag(l) };
    if (who === 'you') return { cls: 'y', name: 'You' };
    if (HOSTS[who]) return { cls: who === line.host ? 't' : 'o', name: hostName(who, l) };
    const c = line.cast && line.cast[who];
    if (c) return { cls: 'o', name: c[l] ? plain(c[l], l) : c.en || who };
    return { cls: 'o', name: str(who) };
  }
  function lineHTML(R, who, src, en) {
    const w = whoOf(R, who);
    return `<div class="gr-ln ${w.cls}"><span class="who">${E(w.name)}</span><div class="bx"><div class="tx">${jh(src, R.l)}</div>${en ? `<div class="en">${EN(en)}</div>` : ''}</div>`
      + `<span class="tools"><button class="sc-say-btn sm" data-say="${E(src)}" title="Hear it">🔊</button></span></div>`;
  }
  function wire(R, el) {
    el.querySelectorAll('[data-say]').forEach(b => { if (b._ql) return; b._ql = 1; b.onclick = e => { e.stopPropagation(); R.kit.speak(b.dataset.say); b.blur(); }; });
  }
  function cardHTML(R, w) {
    const id = wid(R.line, w[0]); let fresh = true;
    try { if (lexOK() && LEX.item(id)) fresh = LEX.st(id).stage < LEX.STAGE.LEARNING; } catch (e) { /* */ }
    return `<span class="sc-word${fresh ? ' new' : ''}">${fresh ? '<em>NEW</em>' : ''}<span class="wbig">${jh(w[1], R.l, { ruby: 'always', cap: false })}</span>`
      + `<span>${EN(w[2])}</span><button class="sc-say-btn sm" data-say="${E(w[1])}" title="Hear it">🔊</button></span>`;
  }
  // the chapter words a text brings up for the first time in this play: their cards (and LEX.expose)
  function newCards(R, ch, srcs) {
    const out = [];
    for (const src of [].concat(srcs || [])) for (const w of wordsIn(R.line, ch, src)) {
      if (R.met.has(w[0])) continue;
      R.met.add(w[0]); out.push(w); expose(wid(R.line, w[0]));
    }
    return out.map(w => cardHTML(R, w)).join('');
  }
  // one line of the scene: the last few stay above it, faded; its new words' cards under it
  async function sceneLine(R, ch, s) {
    const P = R.P;
    let box = P.body.querySelector('.ql-scene');
    if (!box) { P.body.innerHTML = '<div class="gr-scene ql-scene"></div><div class="sc-words ql-words"></div>'; box = P.body.querySelector('.ql-scene'); }
    const old = [...box.querySelectorAll('.gr-ln')];
    old.forEach(x => x.classList.add('old'));
    if (old.length >= 3) old.slice(0, old.length - 2).forEach(x => x.remove());
    box.insertAdjacentHTML('beforeend', lineHTML(R, s.who, s.t, s.en));
    const cards = P.body.querySelector('.ql-words');
    cards.innerHTML = newCards(R, ch, s.t);
    wire(R, P.body); seenLine(R, s.t); R.kit.speak(s.t);
    intoView(P, box.lastElementChild, cards);
    return next(R, 'Next ▸', { foot: 'E: on · 🔊 hear it again' });
  }
  // (the card scrolls, its foot row stuck to the bottom: in a small window two faded lines and a long new one left the new words' cards,
  // or the line's end, under the foot. Scroll the new line and its cards up above the foot, never past the new line's own top)
  function intoView(P, el, cards) {
    try {
      const sc = P.body.closest('.sc-card'); if (!sc || !el || sc.scrollHeight <= sc.clientHeight + 2) return;
      const v = sc.getBoundingClientRect(), f = P.foot ? P.foot.getBoundingClientRect().height : 0, r = el.getBoundingClientRect();
      const rc = cards && cards.childElementCount ? cards.getBoundingClientRect() : null;
      const low = Math.max(r.bottom, rc ? rc.bottom : 0) - (v.bottom - f - 10);
      if (low > 0) sc.scrollTop += Math.min(low, Math.max(0, r.top - v.top - 10));
    } catch (e) { /* */ }
  }

  // ------------------------------------------------------------ the tasks. Each resolves { letter: 'S'…'D', misses, ms } or { quit }.
  // A typed answer: the box with the IME (character mode) and the speaking mode's 🎤 (speak.js attaches itself to a focused box);
  // «?» or Show me gives the answer (o.show). o.check(v, why) → { done: result } | { shown: true } (2 misses: the answer is out,
  // Go on ▸ moves on with a D) | null (try again).
  function typed(R, o) {
    const P = R.P, l = R.l;
    P.body.innerHTML = `${o.top}<input class="sc-in gr-in" autocomplete="off" spellcheck="false" placeholder="${E(o.ph || 'type it…')}"><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>${E(typeHint(l))} · Enter: check · ?: show me</span><span><button class="sc-btn light gr-show">Show me</button> <button class="sc-btn gr-check">Check</button></span>`;
    wire(R, P.body);
    const inp = P.body.querySelector('.gr-in'), why = P.body.querySelector('.gr-why');
    try { CJK.attachIME(inp); } catch (e) { /* */ }
    return R.race(new Promise(res => {
      let done = false;
      const fin = v => { if (done) return; done = true; inp.disabled = true; res(v); };
      const goOn = () => fin(o.giveUp());
      const show = () => { if (done) return; o.show(why); inp.value = ''; try { inp.focus(); } catch (e) { /* */ } };
      const cur = { kind: 'type', want: o.want, roman: o.roman, type: v => { inp.value = v; check(); return wait(0); } };
      const check = () => {
        if (done) return;
        const v = inp.value.trim(); if (!v) return;
        if (/^[?？]+$/.test(v)) { show(); return; }
        const r = o.check(v, why, inp);
        if (r && r.done) { inp.classList.remove('wrong'); inp.classList.add('right'); fin(r.done); return; }
        shake(inp); try { inp.select(); } catch (e) { /* */ }
        if (r && r.shown && !P.foot.querySelector('.ql-on')) {
          P.foot.querySelector('span:last-child').insertAdjacentHTML('beforeend', ' <button class="sc-btn ql-on">Go on ▸</button>');
          P.foot.querySelector('.ql-on').onclick = goOn;
          R.cur(Object.assign({}, cur, { kind: 'next', label: 'Go on', next: goOn }));
        }
      };
      P.foot.querySelector('.gr-check').onclick = check;
      P.foot.querySelector('.gr-show').onclick = show;
      inp.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); check(); } });
      R.keys(() => false);
      setTimeout(() => { try { inp.focus(); } catch (e) { /* */ } }, 40);
      R.cur(cur);
    }));
  }
  // the cards of the chapter words a task's answer brought up for the first time (shown with the result)
  const cardsBox = (R, src) => { const h = src && R.cards ? R.cards(src) : ''; return h ? `<div class="sc-words ql-words">${h}</div>` : ''; };
  const gradeSay = (it, v, l) => {
    try { if (typeof GRAM !== 'undefined' && GRAM.grade) return GRAM.grade(it, v, l); } catch (e) { /* */ }
    return sameS(v, it.model, l) ? { ok: true, letter: 'S', kind: 'right', tip: '' } : { ok: false, letter: 'D', kind: 'none', tip: '' };
  };
  // a say item (say, gram, a typed listen): graded by GRAM.grade; a miss lowers the letter, Show me two steps, 2 misses show it
  async function askSay(R, it, top, o = {}) {
    const l = R.l, model = it.model, t0 = Date.now();
    let misses = 0, peeked = false, shown = false;
    const res = await typed(R, {
      top: top + (it.frame ? `<div class="gr-frame">${jh(it.frame, l)}</div>` : ''),
      ph: it.frame ? plain(it.frame, l) : o.ph || 'say it…', want: keyOf(model, l), roman: romanOf(model, l),
      show: why => { peeked = true; why.innerHTML = `${o.showText || 'Like this'}: ${jh(model, l)} · Type it!`; R.kit.speak(model); },
      giveUp: () => ({ letter: 'D', misses, ms: Date.now() - t0, shown: true }),
      check: (v, why) => {
        const g = gradeSay(it, v, l);
        if (g.ok) {
          const letter = shown ? 'D' : down(g.letter, misses + (peeked ? 2 : 0));
          const w = g.kind === 'short' ? 'Right! The whole sentence next time.' : shown || peeked ? 'Right, with the example.' : misses ? 'Right, on another try.' : 'Just right!';
          snd(letter === 'S' ? 'chest' : 'review'); cheer(R, true); usedChars(R, v, model); R.kit.speak(v);
          why.innerHTML = `<span class="gr-grade ${letter}">${letter}</span>${E(w)}${sameS(v, model, l) ? '' : `<br>${jh(model, l)}`}${cardsBox(R, model)}`; wire(R, why);
          return { done: { letter, misses, ms: Date.now() - t0, text: v } };
        }
        misses++; snd('wrong'); cheer(R, false);
        try { G().sim.mimo.tiltT = 1.4; } catch (e) { /* */ }
        if (misses >= 2 && !shown) { shown = true; why.innerHTML = `${g.kind === 'no' && g.tip ? `<span class="no">✗</span> ${mixed(g.tip, l)}<br>` : ''}Like this: ${jh(model, l)} · type it, or Go on${cardsBox(R, model)}`; wire(R, why); R.kit.speak(model); return { shown: true }; }
        why.innerHTML = g.kind === 'no' && g.tip ? `<span class="no">✗</span> ${mixed(g.tip, l)}` : shown ? `Like this: ${jh(model, l)}` : `Not quite… ${it.frame ? jh(it.frame, l) : 'try again.'}`;
        return null;
      },
    });
    if (res.quit) return res;
    if (!res.shown) { const nx = await next(R, 'Next ▸', res.letter === 'S' ? { auto: 2400 } : {}); if (nx && nx.quit) return nx; }
    return res;
  }
  const taskTop = (kind, q, l) => `<div class="sc-q"><div class="ql-task">${E(kind)}</div>${mixed(q, l)}</div>`;
  async function tSay(R, ch, s) { return askSay(R, s.say, taskTop('Say it', s.say.en, R.l)); }
  async function tGram(R, ch, s) {
    const l = R.l, p = gramPoint(s.gram, l), it = gramSay(s, l);
    if (!it) return { letter: 'S', misses: 0, skip: true };
    let learned = false; try { learned = GRAM.learned(s.gram, l); } catch (e) { learned = false; }
    if (p && !learned) {                                               // the point's card first, in the panel
      const C = p.card || {};
      const ex = (Array.isArray(C.ex) ? C.ex : []).filter(e => Array.isArray(e) && typeof e[0] === 'string' && e[0]).slice(0, 3)
        .map(([w, e]) => `<div class="gr-ex"><span class="tx">${jh(w, l)}</span><button class="sc-say-btn sm" data-say="${E(w)}" title="Hear it">🔊</button><span class="e">${EN(e)}</span></div>`).join('');
      R.P.body.innerHTML = `<div class="sc-q"><div class="ql-task">A grammar point</div></div><div class="gr-card"><div class="gr-ttl"><span class="tx">${jh(p.title, l, { cap: false })}</span><span class="gr-lv">${E(p.level || '')}</span><span class="gr-mean">${EN(p.en)}</span></div>`
        + (C.pattern ? `<div class="gr-pat">${mixed(C.pattern, l)}</div>` : '') + (C.note ? `<div class="gr-note">${mixed(C.note, l)}</div>` : '') + (ex ? `<div class="gr-exs">${ex}</div>` : '') + '</div>';
      wire(R, R.P.body);
      const r = await next(R, 'Try it ▸', { foot: '🔊 hears an example · E: on' });
      if (r && r.quit) return r;
    }
    return askSay(R, it, taskTop(p ? `Grammar · ${plain(p.title, l, { cap: false })}` : 'Say it', it.en, l));
  }
  async function tWord(R, ch, s) {
    const l = R.l, w = wordOf(R.line, s.word); if (!w) return { letter: 'S', misses: 0, skip: true };
    const id = wid(R.line, w[0]), t0 = Date.now();
    let misses = 0, peeked = false, shown = false;
    const isIt = v => { try { if (lexOK() && LEX.item(id) && LEX.lang === l) return LEX.check(id, v).ok; } catch (e) { /* */ } return sameS(v, w[1], l); };
    const res = await typed(R, {
      // (an English with its own «…» in it gets “…” inside ours: never «… «…» …»; the word is a word, not a sentence: no capital in
      // pinyin / rōmaji, «joōbachi», as newCards shows it)
      top: taskTop('A word', `How do you say «${str(s.en || w[2]).replace(/«/g, '“').replace(/»/g, '”')}»?`, l), ph: 'the word…', want: keyOf(w[1], l), roman: romanOf(w[1], l, { cap: false }),
      show: why => { peeked = true; why.innerHTML = `It’s ${jh(w[1], l, { ruby: 'always', cap: false })} · Type it!`; R.kit.speak(w[1]); },
      giveUp: () => ({ letter: 'D', misses, ms: Date.now() - t0, shown: true }),
      check: (v, why) => {
        if (isIt(v)) {
          const letter = shown ? 'D' : peeked ? 'C' : misses ? 'B' : 'S';
          snd(letter === 'S' ? 'chest' : 'review'); cheer(R, true); usedChars(R, v, w[1]); R.kit.speak(w[1]);
          why.innerHTML = `<span class="gr-grade ${letter}">${letter}</span>${jh(w[1], l, { ruby: 'always', cap: false })} · ${EN(w[2])}`;
          return { done: { letter, misses, ms: Date.now() - t0 } };
        }
        misses++; snd('wrong'); cheer(R, false);
        if (misses >= 2 && !shown) { shown = true; why.innerHTML = `It’s ${jh(w[1], l, { ruby: 'always', cap: false })} · type it, or Go on`; R.kit.speak(w[1]); return { shown: true }; }
        why.innerHTML = shown ? `It’s ${jh(w[1], l, { ruby: 'always', cap: false })}` : 'Not quite… it’s in this chapter.';
        return null;
      },
    });
    if (res.quit) return res;
    attempt(id, { ok: res.letter === 'S' || res.letter === 'B', hints: misses + (peeked ? 1 : 0) + (shown ? 1 : 0), ms: res.ms });
    if (!res.shown) { const nx = await next(R, 'Next ▸', res.letter === 'S' ? { auto: 2000 } : {}); if (nx && nx.quit) return nx; }
    return res;
  }
  // pick one (number keys or click): a wrong one is marked and you pick again; a second miss shows the right one (D). With two options
  // the first miss does: the one left is the answer, so there's no second try to grade. o.shape: a question about how characters
  // look (朋 is 月 + 月): in pinyin / rōmaji mode too, its options and its why show the characters, with the reading over them
  async function choose(R, opts, a, o = {}) {
    const l = R.l, P = R.P, order = shuffle(opts.map((_, i) => i)), right = order.indexOf(a), t0 = Date.now();
    const so = o.shape && cmode(l) !== 'chars' ? { mode: 'chars', ruby: 'always' } : undefined;
    P.body.innerHTML = `${o.top || ''}<div class="sc-opts gr-opts${opts.every(x => !isNote(x)) ? ' en' : ''}">${order.map((oi, k) => `<button class="sc-opt gr-opt" data-k="${k}"><kbd>${k + 1}</kbd><span class="tx">${isNote(opts[oi]) ? jh(opts[oi], l, so) : mixed(opts[oi], l, so)}</span></button>`).join('')}</div><div class="sc-note gr-why"></div>`;
    P.foot.innerHTML = `<span>1–${order.length} or click to pick${o.peek ? ' · S: show the words' : ''}</span><span>${o.peek ? '<button class="sc-btn light ql-peek">Show the words</button>' : ''}</span>`;
    wire(R, P.body); if (o.wire) o.wire(P.body);
    const btns = [...P.body.querySelectorAll('.gr-opt')], why = P.body.querySelector('.gr-why');
    let peeked = false;
    const peek = () => { if (peeked || !o.peek) return; peeked = true; o.peek(P.body); const b = P.foot.querySelector('.ql-peek'); if (b) b.disabled = true; };
    if (o.peek) P.foot.querySelector('.ql-peek').onclick = peek;
    const r = await R.race(new Promise(res => {
      let done = false, misses = 0;
      const pick = k => {
        if (done || !btns[k] || btns[k].disabled) return;
        if (o.pickAny) { done = true; snd('click'); res({ k: order[k], letter: 'S' }); return; }          // (a menu, not a question)
        if (k === right) {
          done = true; btns[k].classList.add('right'); btns.forEach((b, j) => { if (j !== k) b.classList.add('dim'); b.disabled = true; });
          const letter = down(misses ? 'B' : 'S', peeked ? 2 : 0);
          snd('review'); cheer(R, true);
          why.innerHTML = `<span class="gr-grade ${letter}">${letter}</span>${o.why ? mixed(o.why, l, so) : ''}${cardsBox(R, o.cardsSrc)}`; wire(R, why);
          res({ letter, misses, ms: Date.now() - t0 }); return;
        }
        misses++; btns[k].classList.add('wrong'); btns[k].disabled = true; snd('wrong'); cheer(R, false);
        if (misses >= Math.min(2, btns.length - 1)) {
          done = true; btns[right].classList.add('right'); btns.forEach((b, j) => { if (j !== right && !b.classList.contains('wrong')) b.classList.add('dim'); b.disabled = true; });
          why.innerHTML = `<span class="gr-grade D">D</span>${o.why ? mixed(o.why, l, so) : 'The right one is marked. Read it once, then go on.'}${cardsBox(R, o.cardsSrc)}`; wire(R, why);
          res({ letter: 'D', misses, ms: Date.now() - t0 }); return;
        }
        why.innerHTML = '<span class="no">✗</span> Not that one. Pick again!';
        R.cur({ kind: 'choice', right, n: btns.length, pick: kk => pick(kk), wrongK: () => btns.findIndex((b, j) => j !== right && !b.disabled) });
      };
      btns.forEach((b, k) => { b.onclick = () => pick(k); });
      R.keys((e, inInput) => {
        if (inInput) return false;
        const m = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (m && +m[2] <= btns.length) { pick(+m[2] - 1); return true; }
        if (e.code === 'KeyS' && o.peek) { peek(); return true; }
        return false;
      });
      R.cur({ kind: 'choice', right, n: btns.length, pick: kk => pick(kk), wrongK: () => btns.findIndex((b, j) => j !== right && !b.disabled) });
    }));
    if (r.quit || o.pickAny) return r;
    if (o.after) o.after(P.body);
    const nx = await next(R, 'Next ▸', r.letter === 'S' ? { auto: 2200 } : {});
    if (nx && nx.quit) return nx;
    return r;
  }
  async function tPick(R, ch, s) {
    const it = s.pick, l = R.l;
    const r = await choose(R, it.opts, it.a, { top: taskTop('Pick one', it.q, l), why: it.why, shape: !!it.shape, cardsSrc: isNote(it.opts[it.a]) ? it.opts[it.a] : '' });
    if (!r.quit) R.kit.speak(isNote(it.opts[it.a]) ? it.opts[it.a] : '');
    return r;
  }
  // listen: 🔊 the line (again with a click), then its meaning, or type it; the words show after you answer (or with a peek)
  async function tListen(R, ch, s) {
    const it = s.listen, l = R.l;
    const ear = `<div class="ql-ear"><button class="ql-play" data-say="${E(it.t)}" title="Hear it again">🔊</button><span class="ql-heard"></span></div>`;
    const reveal = body => { const h = body.querySelector('.ql-heard'); if (h) h.innerHTML = `${jh(it.t, l)}${it.en ? `<div class="gr-mean">${EN(it.en)}</div>` : ''}`; seenLine(R, it.t); };
    setTimeout(() => { if (!R.closed) R.kit.speak(it.t); }, 250);
    if (Array.isArray(it.opts) && it.opts.length >= 2) {
      return choose(R, it.opts, it.a, { top: taskTop('Listen', 'What did you hear?', l) + ear, peek: reveal, after: reveal, cardsSrc: it.t });
    }
    const say = { model: it.t, want: Array.isArray(it.want) && it.want.length ? it.want : [it.t] };
    const r = await askSay(R, say, taskTop('Listen', 'Type what you hear.', l) + ear, { ph: 'what you heard…', showText: 'It was' });
    return r;
  }
  const TASK = { say: tSay, gram: tGram, word: tWord, pick: tPick, listen: tListen };
  // the chapter words a task used (its right answer): LEX.attempt (a word task does its own)
  function tried(R, ch, s, r) {
    if (!r || r.quit || r.skip || s.word != null) return;
    const ok = r.letter === 'S' || r.letter === 'A' || r.letter === 'B';
    const srcs = s.pick ? [isNote(s.pick.opts[s.pick.a]) ? s.pick.opts[s.pick.a] : ''] : stepTexts(s, R.l);
    const seen = new Set();
    for (const src of srcs) for (const w of wordsIn(R.line, ch, src)) { if (seen.has(w[0])) continue; seen.add(w[0]); attempt(wid(R.line, w[0]), { ok, hints: r.misses || 0, ms: r.ms || 8000 }); }
  }

  // ------------------------------------------------------------ a chapter: its steps from `from` (0, or just after an errand)
  async function playSteps(R, ch, o) {
    const steps = ch.steps || [], l = R.l;
    // (one dot per thing you do: the tasks, and the errands unless it's practice; the scene lines between them don't count)
    const beat = x => !!x && x.t == null && !(o.practice && x.go != null), beats = Math.max(1, steps.filter(beat).length), beatAt = i => steps.slice(0, i).filter(beat).length;
    R.head(`${plain(R.line.title, l, { cap: false })} · ${o.practice ? 'Practice' : `Chapter ${ch.n}`}`, `${plain(ch.title, l, { cap: false })} · ${ENs(ch.en)}`);
    for (let i = o.from || 0; i < steps.length; i++) {
      const s = steps[i]; if (!s) continue;
      R.kit.dots(beats, beatAt(i));
      if (s.go != null) { if (o.practice) continue; return { errand: i }; }          // (practice skips the walk: the lines after it say where you are)
      if (s.t != null) { const r = await sceneLine(R, ch, s); if (r && r.quit) return { quit: true }; continue; }
      const k = kindOf(s), fn = TASK[k]; if (!fn) continue;
      try { R.P.say.innerHTML = ''; } catch (e) { /* */ }
      R.cards = src => newCards(R, ch, src);
      const r = await fn(R, ch, s);
      if (!r || r.quit) return { quit: true };
      tried(R, ch, s, r);
      if (!r.skip) R.letters.push(r.letter);
      R.log.push(`${k}:${r.letter}`);
    }
    R.kit.dots(beats, beats);
    return { done: true };
  }
  async function errandScreen(R, ch, s) {
    const line = R.line, P = R.P, spot = s.go && typeof s.go === 'object';
    R.head(`${plain(line.title, R.l, { cap: false })} · Chapter ${ch.n}`, 'An errand');
    try { P.say.innerHTML = ''; } catch (e) { /* */ }
    P.body.innerHTML = `<div class="ql-go"><b>${EN(s.label || 'An errand')}</b><span>${EN(s.why)}</span></div>`
      + `<div class="sc-note">It’s in your quest log (J): track it there and the compass points the way. ${spot ? `Press E at ${E(s.go.label || 'the spot')} when you get there.` : `Talk to ${E(goName(line, s.go))} when you get there.`}</div>`;
    return next(R, 'Off I go ▸', { foot: 'The chapter goes on there' });
  }
  const avg = letters => { if (!letters.length) return 'S'; const v = letters.reduce((a, x) => a + (4 - LETTERS.indexOf(x)), 0) / letters.length; return LETTERS[4 - Math.round(v)]; };
  // a chapter from its start (o.practice: again, as practice) or from just after its errand (o.resume)
  async function runChapter(R, ch, o = {}) {
    const line = R.line, practice = !!o.practice, L = practice ? null : S(line), cur = !practice && o.resume ? L.cur : null;
    R.met = new Set((cur && cur.met) || []); R.letters = ((cur && cur.letters) || []).slice(); R.log = [];
    if (!practice && !cur) L.cur = null;
    const r = await playSteps(R, ch, { practice, from: cur ? cur.at : 0 });
    if (r.quit) { if (!R.closed) toast('Stopped. The chapter goes on from its last errand (or its start) next time.'); save(); return { quit: true }; }
    if (r.errand != null) {
      const s = ch.steps[r.errand];
      L.cur = { n: ch.n, at: r.errand + 1, go: true, letters: R.letters.slice(), met: [...R.met] };
      save();
      const nx = await errandScreen(R, ch, s);
      toast(`◆ ${ENs(s.why)}`);
      return { errand: s, quit: !!(nx && nx.quit), log: R.log };
    }
    return finish(R, ch, practice);
  }
  async function finish(R, ch, practice) {
    const line = R.line, l = R.l, letter = avg(R.letters), L = S(line), was = L.ch[ch.n], first = !practice && !was;
    if (!practice) { L.ch[ch.n] = { best: better(was && was.best, letter), plays: ((was && was.plays) || 0) + 1, t: Date.now() }; L.cur = null; }
    else if (was) { was.best = better(was.best, letter); was.plays = (was.plays || 0) + 1; }
    const best = (L.ch[ch.n] && L.ch[ch.n].best) || letter;
    for (const w of ch.words || []) { const id = wid(line, w[0]); try { if (lexOK() && LEX.item(id) && LEX.st(id).stage < LEX.STAGE.LEARNING) LEX.learnt(id); } catch (e) { /* */ } }
    const gifts = [];
    if (first) {
      const c = Number.isFinite(ch.coins) ? ch.coins : COINS;
      if (c > 0) { coinsUp(c); gifts.push(`🪙 ${c} coins`); }
      const ph = (ch.phrases || []).filter(p => p && p.t);
      ph.forEach(p => teachPhrase(phId(line, p.k), l));
      if (ph.length) gifts.push(`${ph.length} new phrase${ph.length > 1 ? 's' : ''} in your Phrasebook`);
      if (ch.keep && ch.keep[l]) {
        const g = G(); g.state.bag = g.state.bag || {}; g.state.bag[keepId(line)] = 1; expose(keepId(line));
        const k = `Key item: ${plain(ch.keep[l], l)} (${ENs(ch.keep.en)})`; gifts.push(k); toast(k);
      }
      try { const g = G(), M = g.sim.mimo; M.happy = 1.5; g.w3d.fx.sparkle(M.x, M.ry + 0.8, M.z, 18); } catch (e) { /* (no Mimo in view) */ }
    }
    save();
    const nx = nextN(line), st = nx ? status(line, nx) : null;
    // (the host by name, in the language and the script mode: «白爷爷 (the librarian)» / «Bái yéye (the librarian)»; hostLabel)
    const after = practice ? 'Practice keeps your best letter.' : !nx ? 'That’s the whole story so far.' : st.k === 'open' ? `Chapter ${nx} is open: talk to ${HOSTS[line.host] ? hostLabel(line.host, l) : 'them'} again.` : st.why ? `Chapter ${nx} comes ${st.why}.` : '';
    R.head(`${plain(line.title, l, { cap: false })} · ${practice ? 'Practice' : `Chapter ${ch.n}`}`, practice ? 'Practiced!' : 'Chapter done!');
    const words = (ch.words || []).filter(Array.isArray).map(w => `<span class="sc-word"><span class="wbig">${jh(w[1], l, { cap: false })}</span><span>${EN(w[2])}</span></span>`).join('');
    R.P.body.innerHTML = `<div class="ql-end"><div class="sc-q">${jh(ch.title, l, { cap: false })}<small>${EN(ch.en)}</small></div>`
      + `<div><span class="gr-grade ${letter}">${letter}</span>${best !== letter ? ` <span class="sc-note">best ${E(best)}</span>` : ''}</div>`
      + (gifts.length ? `<div class="ql-gift">${gifts.map(E).join(' · ')}</div>` : '') + `<div class="sc-words">${words}</div><div class="sc-note">${E(after)}</div></div>`;
    cheer(R, true);
    snd('learned');
    await next(R, 'Finish ▸');
    return { done: true, letter, best, first, log: R.log };
  }

  // ------------------------------------------------------------ opening a chapter (from a host's menu, an errand's target, a test)
  function canOpen() {
    const g = G();
    if (!g || !g.state || !isCJ(LANG()) || typeof SCHOOL === 'undefined' || !SCHOOL.kit || SESSION) return false;
    const P = SCHOOL.kit.panel; if (P && !P.el.classList.contains('sc-hidden')) return false;
    if (typeof document !== 'undefined') { const b = document.body.classList; if (b.contains('in-battle') || b.contains('on-title') || b.contains('phone-open') || b.contains('fc-open')) return false; }
    if (g.journalOpen || g.state.teaching) return false;
    return true;
  }
  // resolves when the chapter is over ({ done, letter } · { errand } · { quit }), or false when it can't open
  function open(lineId, n, o = {}) {
    const line = BY.get(lineId);
    if (!line || line.lang !== LANG() || !canOpen()) return Promise.resolve(false);
    ensure(line.lang);
    if (o.resume) { const L = peekS(line); if (!L || !errandStep(line, L.cur)) return Promise.resolve(false); n = L.cur.n; }
    const ch = chapterOf(line, n); if (!ch) return Promise.resolve(false);
    if (o.practice ? !isDone(line, n) : !o.resume && status(line, n).k !== 'open') return Promise.resolve(false);
    const R = host(SCHOOL.kit, true, line);
    R.open(plain(line.title, line.lang, { cap: false }), ENs(ch.en));
    return runChapter(R, ch, o).catch(e => { console.error('[qline] chapter', e); return { error: true }; })
      .finally(() => { R.done(); if (!R.closed) { try { SCHOOL.kit.close(); } catch (e) { /* */ } } });
  }
  const resume = lineId => open(lineId, 0, { resume: true });
  async function replay(line) {
    const done = line.chapters.filter(c => c && isDone(line, c.n));
    if (!done.length) return false;
    let n = done[0].n;
    if (done.length > 1) {
      const L = peekS(line);
      try { G().sim.lock = 1; } catch (e) { /* */ }
      n = await UI.choose('Which chapter?', done.map(c => ({ label: `Chapter ${c.n}: ${plain(c.title, line.lang, { cap: false })}`, sub: `${str(c.en)} · best ${L.ch[c.n].best || '–'}`, value: c.n })));
      try { G().sim.lock = 0; } catch (e) { /* */ }
      if (!n) return false;
    }
    return open(line.id, n, { practice: true });
  }
  // a row's action from a host's own menu
  async function act(a) {
    const line = BY.get(a.line); if (!line) return false;
    const L = peekS(line), es = errandStep(line, L && L.cur);
    if (a.kind === 'play') return open(line.id, a.n);
    if (a.kind === 'resume') return resume(line.id);
    if (a.kind === 'replay') return replay(line);
    if (a.kind === 'locked') { const st = status(line, a.n); toast(`${plain(line.title, line.lang, { cap: false })}, chapter ${a.n}: later, ${st.why || 'not yet'}.`); return false; }
    if (a.kind === 'errand' && es) {
      try { G().sim.lock = 1; } catch (e) { /* */ }
      const v = await UI.choose(ENs(es.label || 'The errand'), [{ label: 'Where do I go?', sub: ENs(es.why), value: 'where' }, { label: 'Start the chapter over', sub: 'from its first line', value: 'over' }]);
      try { G().sim.lock = 0; } catch (e) { /* */ }
      if (v === 'where') { toast(`◆ ${ENs(es.why)}`); try { QUESTS.track('ql.' + line.id, 'user'); } catch (e) { /* */ } return false; }
      if (v === 'over') { S(line).cur = null; save(); return open(line.id, L.cur ? L.cur.n : nextN(line)); }
    }
    return false;
  }

  // ------------------------------------------------------------ a host's rows: QLINE.rows(hostId) → [{ label, sub, value }] for its
  // UI.choose menu; value.run() plays it (value.ql says what it is). [] outside zh / ja, or with no line for this host.
  const T = line => plain(line.title, line.lang, { cap: false });
  const mk = (line, kind, label, sub, n) => { const a = { kind, line: line.id, n }; return { label: ENs(label), sub: ENs(sub), value: { ql: a, run: () => act(a) } }; };
  function rows(hostId) {
    const out = [];
    try {
      const l = LANG(), g = G();
      if (!isCJ(l) || !g || !g.state || !LINES.length) return out;
      for (const line of LINES) {
        if (line.lang !== l || !Array.isArray(line.chapters) || !line.chapters.length) continue;
        const L = peekS(line), cur = L && L.cur, es = errandStep(line, cur);
        if (es && es.go === hostId && line.host !== hostId) out.push(mk(line, 'resume', `${es.label || 'An errand'} (${T(line)})`, es.why));
        if (line.host !== hostId) continue;
        ensure(l);
        if (es) {
          // (the row says what the errand is: its own label, and its why under it)
          const eLab = str(es.label || (es.go && typeof es.go === 'object' && es.go.label) || '');
          if (es.go === hostId) out.push(mk(line, 'resume', `${T(line)}: chapter ${cur.n}, ${eLab || 'it goes on'}`, es.why));
          else out.push(mk(line, 'errand', `${T(line)}: chapter ${cur.n}, ${eLab || 'the errand'}`, es.why));
        } else {
          const n = nextN(line), st = n ? status(line, n) : null, ch = n ? chapterOf(line, n) : null;
          if (st && st.k === 'open') out.push(mk(line, 'play', `${T(line)}: chapter ${n}`, `${plain(ch.title, l, { cap: false })} · ${str(ch.en)}`, n));
          else if (st && st.k === 'locked') out.push(mk(line, 'locked', `${T(line)}: chapter ${n}`, `later: ${st.why}`, n));
        }
        if (line.chapters.some(c => c && isDone(line, c.n))) out.push(mk(line, 'replay', `${T(line)}: a chapter again`, 'practice; your best letter is kept'));
      }
    } catch (e) { console.error('[qline] rows', e); }
    return out;
  }

  // ------------------------------------------------------------ the school's list (Teacher Lin, Mori-sensei): one row for their lines;
  // run(kit) plays inside the school's panel, so every wait goes through its kit. 'menu' comes back to the list, 'leave' (an errand) leaves.
  async function schoolRun(kit, hostId) {
    const list = rows(hostId); if (!list.length) return 'menu';
    const line0 = BY.get(list[0].value.ql.line), R = host(kit, false, line0);
    try {
      R.seal();
      let pick = list[0];
      if (list.length > 1) {
        R.head(`${hostName(hostId, line0.lang)}’s stories`, '');
        const items = list.map(r => r.label);
        const r = await choose(R, items, -1, { top: '<div class="sc-q">Which one?</div>', pickAny: true });
        if (!r || r.quit) return 'menu';
        pick = list[r.k];
      }
      const a = pick.value.ql, line = BY.get(a.line), L = peekS(line);
      R.line = line; R.l = line.lang; R.seal();
      if (a.kind === 'locked') { toast(`${pick.label}: ${pick.sub}`); return 'menu'; }
      if (a.kind === 'errand') { const es = errandStep(line, L && L.cur); toast(`◆ ${ENs(es ? es.why : '')}`); return 'menu'; }
      let n = a.n; const o = {};
      if (a.kind === 'resume') { o.resume = true; n = L.cur.n; }
      if (a.kind === 'replay') {
        const done = line.chapters.filter(c => c && isDone(line, c.n));
        n = done[0].n; o.practice = true;
        if (done.length > 1) { const r = await choose(R, done.map(c => `Chapter ${c.n}: ${str(c.en)}`), -1, { top: '<div class="sc-q">Which chapter?</div>', pickAny: true }); if (!r || r.quit) return 'menu'; n = done[r.k].n; }
      }
      const ch = chapterOf(line, n); if (!ch) return 'menu';
      ensure(line.lang);
      const r = await runChapter(R, ch, o);
      return r && r.errand ? 'leave' : 'menu';
    } catch (e) { console.error('[qline] school', e); return 'menu'; } finally { R.done(); }
  }

  // ------------------------------------------------------------ the quest log: one side quest per line (its chapters are its steps),
  // started once you've begun it; until then the listener (listener.js) can mention it as a rumor.
  let INIT = false;
  function qText(line, ch) {
    const L = peekS(line), cur = L && L.cur, es = errandStep(line, cur), H = HOSTS[line.host], title = `«${plain(ch.title, line.lang, { cap: false })}»`;
    if (isDone(line, ch.n)) return `Chapter ${ch.n} ${title}: ${ENs(ch.en)}`;
    if (es && cur.n === ch.n) return `Chapter ${ch.n}: ${ENs(es.why)}`;
    const st = status(line, ch.n);
    if (st.k === 'open') return `Chapter ${ch.n} ${title}: talk to ${H ? hostLabel(line.host, line.lang) : 'them'}`;
    return `Chapter ${ch.n} ${title}: later, ${st.why || 'after the chapter before it'}`;
  }
  function qTarget(line, ch) {
    const L = peekS(line), cur = L && L.cur, es = errandStep(line, cur);
    if (es && cur.n === ch.n) return goPos(line, es.go);
    if (status(line, ch.n).k !== 'open') { const w = waitAt(line, ch); return w ? w.at : null; }
    try { return HOSTS[line.host].at(); } catch (e) { return null; }
  }
  // A chapter waiting for its gate: where that happens, when there's a clear place (its compass pin; the text says what it waits for).
  // Vespera's gates (ves_hosts.js) wait for chapters of the town's lines: the first of the lines a gate names that has a chapter to play
  // now (or an errand out), else the nearest line of that part's six with one. Alba's (Rosa, the hill, the bells) wait for the story:
  // the main quest's next step. A first chapter waits for its host (meet them); v.arrive for the ticket office (the host's place from Alba).
  const VP1 = ['vinn', 'vcook', 'vhead', 'vferry', 'vkid', 'vstream'], VP2 = ['vlantern', 'vboat', 'vstage', 'vmusic', 'vtea', 'vherb'];
  const VP3 = ['vkeeper', 'veng', 'vmayor', 'vreporter', 'vfisher', 'vdragon'];
  const WAIT = {          // gate → [the lines it names, in order; the part's lines it counts]
    'v.app': [['vtown1']], 'v.p2': [['vtown1']], 'v.craft': [['vtown2']], 'v.p3': [['vtown2']], 'v.hill': [['vtown3']], 'v.river': [['vtown3']],
    'v.festday': [['vtown3']], 'v.s4': [[], VP1], 'v.s10': [[], VP1], 'v.s18': [[], VP1], 'v.meet': [['vhead'], VP1],
    'v.t4': [[], VP2], 'v.sprain': [['vboat']], 'v.cast': [['vstage']], 'v.dress': [['vstage', 'vboat', 'vmusic'], VP2], 'v.t18': [['vlantern'], VP2],
    'v.r4': [[], VP3], 'v.deep': [['vkeeper', 'veng', 'vmayor'], VP3], 'v.fest': [['vdragon', 'vmayor'], VP3],
  };
  const STORY_GATES = ['rosa', 'boss', 'bell1', 'bell2', 'bell3'];
  // where a line's next chapter can be played now: its errand's target, or its host while the chapter's open (else null)
  function playAt(line) {
    const L = peekS(line), cur = L && L.cur, es = errandStep(line, cur);
    if (es) return goPos(line, es.go);
    const n = nextN(line); if (!n || status(line, n).k !== 'open') return null;
    try { return HOSTS[line.host].at(); } catch (e) { return null; }
  }
  // → { at: { x, z }, who (for the hint) } or null (no clear place)
  function waitAt(line, ch) {
    const g = G(), s = g && g.state, H = HOSTS[line.host], gt = gateOf(ch), ok = p => p && isFinite(p.x) && isFinite(p.z);
    if (!s || status(line, ch.n).k !== 'locked') return null;
    const hostAt = h => { try { const p = h.at(); return ok(p) ? { at: p, who: hostLabel(line.host, line.lang) } : null; } catch (e) { return null; } };
    if (H && ch.n === 1 && !H.met(s)) return hostAt(H);
    if (gt === 'v.arrive') return H ? hostAt(H) : null;
    if (STORY_GATES.includes(gt)) {
      try { const m = QUESTS._.mainQ(), st = m && QUESTS.current(m), p = st && st.target ? st.target() : null; return ok(p) ? { at: p, who: 'the story' } : null; } catch (e) { return null; }
    }
    const W = WAIT[gt]; if (!W) return null;
    const of = nm => { const ln = BY.get(`${line.lang}.${nm}`); return ln && ln !== line ? ln : null; };
    const who = ln => (HOSTS[ln.host] ? hostLabel(ln.host, ln.lang) : str(ln.host));
    for (const nm of W[0] || []) { const ln = of(nm), p = ln ? playAt(ln) : null; if (ok(p)) return { at: p, who: who(ln) }; }
    const Y = g.sim && g.sim.you; let best = null, bd = Infinity;
    for (const nm of W[1] || []) {
      const ln = of(nm), p = ln ? playAt(ln) : null; if (!ok(p)) continue;
      const d = Y ? Math.hypot(p.x - Y.x, p.z - Y.z) : 0; if (d < bd) { bd = d; best = { at: p, who: who(ln) }; }
    }
    return best;
  }
  function questOf(line) {
    const H = HOSTS[line.host] || { en: str(line.host), where: 'in Alba' };
    const q = {
      id: 'ql.' + line.id, kind: 'side', ql: line.id,
      get title() { return ENs(line.en) || T(line); },
      get giver() { return `${HOSTS[line.host] ? hostLabel(line.host, line.lang) : H.en}, ${H.where}`; },
      started: s => !!(s && s.lang === line.lang && s.ql && s.ql[line.lang] && s.ql[line.lang][line.id]),
      steps: (line.chapters || []).filter(Boolean).map(ch => ({
        get text() { return qText(line, ch); },
        get why() { return `${ENs(line.en)}, chapter ${ch.n}: ${ENs(ch.en)}.`; },
        done: s => !!(s && s.ql && s.ql[line.lang] && s.ql[line.lang][line.id] && s.ql[line.lang][line.id].ch && s.ql[line.lang][line.id].ch[ch.n]),
        target: () => qTarget(line, ch),
        get hint() {
          const L = peekS(line), es = errandStep(line, L && L.cur);
          if (es) return `{mimo} points the way to ${goName(line, es.go)}.`;
          const st = status(line, ch.n); if (st.k === 'open') return `{mimo} points the way to ${HOSTS[line.host] ? hostLabel(line.host, line.lang) : H.en}.`;
          // (waiting: what for, and where that happens when there's a clear place)
          const w = waitAt(line, ch), why = str(st.why || 'after the chapter before it');
          return w ? (w.who === 'the story' ? `{mimo} points the way the story goes: this chapter comes ${why}.` : `{mimo} points the way to ${w.who}: this chapter comes ${why}.`) : `{mimo} waits with you: this chapter comes ${why}.`;
        },
        get word() { const w = (ch.words || []).find(Array.isArray); return w ? wid(line, w[0]) : null; },
      })),
    };
    q._lis = { id: q.id, place: 'alba', era: null, langs: [line.lang], auto: false };     // (listener.js: where it is, which game)
    return q;
  }
  function pushQuest(line) {
    if (typeof QUESTS === 'undefined' || !QUESTS.LIST) return;
    const id = 'ql.' + line.id;
    if (!QUESTS.LIST.some(q => q.id === id)) QUESTS.LIST.push(questOf(line));
    // (the listener's rumors name the giver: zh / ja names by quest id; the other language's slot is never shown)
    try { if (typeof LISTXT !== 'undefined' && LISTXT.CJ_NAMES && !LISTXT.CJ_NAMES[id]) { const N = (HOSTS[line.host] || {}).name || {}; LISTXT.CJ_NAMES[id] = { zh: N.zh || LISTXT.SOMEONE.zh, ja: N.ja || LISTXT.SOMEONE.ja }; } } catch (e) { /* */ }
  }

  // ------------------------------------------------------------ errands' targets: a story / town NPC's Talk (STORY.talkHooks), a
  // spot outdoors (STORY.extra); a host's is a row in its menu (rows above)
  function talkHook(it) {
    if (!it || !it.who || !LINES.length) return null;
    const l = LANG(); if (!isCJ(l)) return null;
    const out = [];
    for (const line of LINES) {
      if (line.lang !== l) continue;
      const L = peekS(line), es = errandStep(line, L && L.cur);
      if (es && typeof es.go === 'string' && !HOSTS[es.go] && es.go === it.who) out.push({ label: ENs(es.label || `${line.en}: the errand`), sub: ENs(es.why), run: () => resume(line.id) });
    }
    return out.length ? out : null;
  }
  const PROVIDER = {
    interactables() {
      if (!LINES.length) return [];
      const l = LANG(); if (!isCJ(l)) return [];
      const out = [];
      let own = null;
      for (const line of LINES) {
        if (line.lang !== l) continue;
        const L = peekS(line), es = errandStep(line, L && L.cur), go = es && es.go;
        if (go && typeof go === 'object' && isFinite(go.x) && isFinite(go.z)) out.push({ x: go.x, z: go.z, r: go.r || 2.2, label: str(go.label || 'Look'), run: () => resume(line.id) });
        // (an errand to a story / town NPC: while their Talk is in reach, the errand's prompt is right where you stand, so nothing
        // nearer takes the E: Radio Alba's Listen by the south end of Hugo's sweep, the bakery's Talk and door on Teo's walk. The
        // person the errand sends you to wins while it's open; their Talk menu still has it too, through talkHook)
        else if (typeof go === 'string' && go && !HOSTS[go]) {
          const g = G(), Y = g && g.sim && g.sim.you; if (!Y) continue;
          if (own === null) { try { own = (typeof STORY !== 'undefined' && STORY._test && STORY._test.interactables && STORY._test.interactables()) || []; } catch (e) { own = []; } }
          const t = own.find(it => it && it.who === go && it.label === 'Talk' && Math.hypot(it.x - Y.x, it.z - Y.z) < it.r);
          if (t) out.push({ x: Y.x, z: Y.z, r: 1, label: ENs(es.label || 'Talk'), run: () => resume(line.id) });
        }
      }
      return out;
    },
  };
  // every open errand in the save's language: [{ line, go, label, why, run }] (a module with its own world, like Vespera's, shows the E
  // prompts at its named spots from this; the outdoor PROVIDER above only does { x, z } spots)
  function errands() {
    const out = [], l = LANG(); if (!isCJ(l)) return out;
    for (const line of LINES) {
      if (line.lang !== l) continue;
      const L = peekS(line), es = errandStep(line, L && L.cur); if (!es) continue;
      out.push({ line: line.id, go: es.go, label: ENs(es.label || ''), why: ENs(es.why), run: () => resume(line.id) });
    }
    return out;
  }
  // the librarian's menu (read/library.js: person.options), and the school's list (SCHOOL.extras): for the lines they host, and the
  // errands other lines send to them (a host with neither gets nothing)
  const wanted = hid => LINES.some(x => x.host === hid || (x.chapters || []).some(c => c && (c.steps || []).some(st => st && st.go === hid)));
  function libraryHook() {
    const P = typeof LIBRARY !== 'undefined' && LIBRARY.person;
    if (!P || !Array.isArray(P.options) || P.options.some(o => o && o._ql) || !wanted('librarian')) return;
    for (let k = 0; k < 3; k++) {
      P.options.push({ _ql: true, get label() { const r = rows('librarian')[k]; return r ? r.label : ''; }, get sub() { const r = rows('librarian')[k]; return r ? r.sub : ''; },
        when: () => !!rows('librarian')[k], run: () => { const r = rows('librarian')[k]; return r ? r.value.run() : false; } });
    }
  }
  function schoolHook() {
    if (typeof SCHOOL === 'undefined' || !Array.isArray(SCHOOL.extras)) return;
    for (const hid of ['lin', 'mori']) {
      const id = 'ql.' + hid;
      if (!wanted(hid) || SCHOOL.extras.some(x => x && x.id === id)) continue;
      const one = () => rows(hid);
      SCHOOL.extras.push({ id, key: 'S', lang: HOSTS[hid].langs[0],          // (S: stories. The list has B C H K Q, G grammar, T tones)
        label: () => { const r = one(); return r.length === 1 ? r[0].label : `${hostName(hid, LANG())}’s stories`; },
        sub: () => { const r = one(); return !r.length ? 'Nothing waiting right now' : r.length === 1 ? r[0].sub : r.map(x => x.label).join(' · '); },
        ok: () => one().length > 0, run: kit => schoolRun(kit, hid) });
    }
  }

  // ------------------------------------------------------------ the check: QLINE._.check(lang) → [] when right (errors); .warnings on it
  const NO_ALC = { zh: /酒|干杯|喝醉|醉了/, ja: /ビール|酒|乾杯|酔/, en: /\b(alcohol|beer|wine|sake|drunk|booze|cocktails?|whisk(e)?y|vodka|liquor)\b/i };
  // a sentence as a player types it: its characters (no spaces: the IME's output) and its roman spelling (pinyin / rōmaji)
  const typedForms = (src, l) => { const out = []; try { const c = CJK.chars(src, { lang: l }).replace(/\s+/g, ''); if (c) out.push(['characters', c]); const r = CJK.roman(src, { lang: l }); if (r) out.push([l === 'zh' ? 'pinyin' : 'rōmaji', r]); } catch (e) { /* */ } return out; };
  const hira = s => { try { return CJK.toHira ? CJK.toHira(str(s)) : str(s); } catch (e) { return str(s); } };
  const pyNorm = s => str(s).toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
  const toneless = s => pyNorm(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  function readingOf(src, l) {
    try { const T = CJK.parse(str(src), l).filter(x => x.kind !== 'punct'); return l === 'zh' ? pyNorm(T.map(x => str(x.r)).join(' ')) : hira(T.map(x => str(x.r || x.s)).join('')); } catch (e) { return ''; }
  }
  function check(l) {
    const out = [], warn = [], add = m => { if (!out.includes(m)) out.push(m); }, wa = m => { if (!warn.includes(m)) warn.push(m); };
    const fin = () => { out.warnings = warn; return out; };
    if (!isCJ(l)) { add(`quest lines are zh / ja only (not ${l})`); return fin(); }
    if (typeof CJK === 'undefined') { add('no CJK (lang/cjk.js)'); return fin(); }
    const lines = LINES.filter(x => x && x.lang === l), p = typeof DICT !== 'undefined' ? DICT.pack(l) : null;
    if (!p || !p.find) add(`no DICT pack for ${l}`);
    const val = (src, at) => {
      if (typeof src !== 'string' || !src.trim()) { add(`${at}: empty`); return false; }
      let pr = []; try { pr = CJK.validate(src, l); } catch (e) { pr = [String((e && e.message) || e)]; }
      if (pr.length) add(`${at} «${src}»: ${pr.join('; ')}`);
      if (NO_ALC[l].test(src.replace(/\|[^\]]*\]/g, ']'))) add(`${at} «${src}»: no alcohol words (PG)`);
      return !pr.length;
    };
    const txt = (s, at) => { if (typeof s !== 'string' || !s.trim()) { add(`${at}: needs English`); return; } if (NO_ALC.en.test(s) || NO_ALC[l].test(s)) add(`${at}: no alcohol words (PG)`); };
    const optText = (s, at) => { if (isNote(s)) val(s, at); else txt(s, at); };
    const hasF = (text, frags) => { try { return GRAM._.has(text, frags, l); } catch (e) { return false; } };
    const readOK = (w, at) => {
      if (!p || !p.find) return;
      let f = []; try { f = p.find(w) || []; } catch (e) { f = []; }
      const s = keyOf(w, l), hit = f.filter(e => (l === 'zh' ? e.ch === s : e.s === s) || (e.lemma && keyOf(e.lemma, l) === s));
      if (!hit.length) { add(`${at}: not in DICT.pack('${l}') as a word`); return; }
      const mine = readingOf(w, l), theirs = [...new Set(hit.map(e => (l === 'zh' ? pyNorm(e.py) : hira(e.r))))];
      if (theirs.includes(mine)) return;
      if (l === 'zh' && theirs.some(t => toneless(t) === toneless(mine))) wa(`${at}: the dictionary reads it «${theirs.join(' / ')}» (here «${mine}»)`);
      else add(`${at}: its reading «${mine}» isn’t the dictionary’s («${theirs.join(' / ')}»)`);
    };
    const sayItem = (x, w) => {
      if (!x || typeof x !== 'object') { add(`${w}: empty`); return; }
      if (x.frame != null) val(x.frame, `${w}.frame`);
      val(x.model, `${w}.model`);
      const want = Array.isArray(x.want) ? x.want : [];
      if (!want.length) add(`${w}: no want`);
      want.forEach((f, j) => [].concat(f).forEach((s, m) => val(s, `${w}.want[${j}]${Array.isArray(f) ? `[${m}]` : ''}`)));
      if (typeof x.model === 'string' && want.length) {
        if (!gradeSay(x, x.model, l).ok) add(`${w}: the model fails its own want`);
        else typedForms(x.model, l).forEach(([k, v]) => { const g = gradeSay(x, v, l); if (!g.ok || g.letter !== 'S') add(`${w}: the model typed in ${k} grades ${g.letter} («${v}»)`); });
      }
      if (x.no != null && !Array.isArray(x.no)) add(`${w}.no should be a list`);
      (Array.isArray(x.no) ? x.no : []).forEach((n, j) => {
        if (!n || !Array.isArray(n.has) || !n.has.length) { add(`${w}.no[${j}]: has should be a list of fragments`); return; }
        n.has.forEach((s, m) => [].concat(s).forEach(z => val(z, `${w}.no[${j}].has[${m}]`)));
        txt(n.tip, `${w}.no[${j}].tip`);
        if (typeof x.model === 'string' && hasF(x.model, n.has)) add(`${w}: the model matches no[${j}]`);
      });
    };
    const opts = (it, w) => {
      const o = Array.isArray(it.opts) ? it.opts : [];
      if (o.length < 2 || o.length > 4) add(`${w}: ${o.length} options (2–4)`);
      o.forEach((s, j) => optText(s, `${w}.opts[${j}]`));
      if (!Number.isInteger(it.a) || it.a < 0 || it.a >= o.length) add(`${w}: a = ${it.a} isn’t one of the options`);
      else o.forEach((s, j) => { if (j !== it.a && typeof s === 'string' && typeof o[it.a] === 'string' && (s === o[it.a] || (isNote(s) && sameS(s, o[it.a], l)))) add(`${w}: opts[${j}] is the same as the right one`); });
    };
    // what's taught already: LEX items (not the lines' own, not keepsakes; the script school's words come from its course data)
    const lexHave = new Map(), course = new Map();
    if (lexOK()) for (const id of LEX.ids()) {
      if (/^(ql|ph\.ql|k\.ql|sc)\./.test(id)) continue;
      const it = LEX.item(id); if (it && it.kind !== 'key' && typeof it[l] === 'string' && it[l]) { const k = keyOf(it[l], l); if (k && !lexHave.has(k)) lexHave.set(k, id); }
    }
    try { const d = SCHOOL._.courseData(l); for (const e of (d && d.chars) || []) for (const x of e.learn || []) if (x && x.w) course.set(keyOf(x.w, l), e.c); } catch (e) { wa('the script school’s course isn’t loaded: the words weren’t checked against it'); }
    if (!course.size) wa('the script school’s course has no words to check against');
    // a phrase is taught in one place: not by two lines, and not if the Phrasebook has it already (another module's LEX phrase, or one
    // of its alternatives). Compared as plain text without punctuation or spaces, so different tokens still match, and in ja by its kana
    // reading too (塵 / ちり, 物 / もの, お座り / おすわり)
    const PH_P = /[\s。！？、，…!?,.「」『』“”"]/g;
    const phKeys = src => { const k = [keyOf(src, l).replace(PH_P, '')]; if (l === 'ja') k.push(readingOf(src, l).replace(PH_P, '')); return [...new Set(k.filter(Boolean))]; };
    const phHave = new Map(), seenPh = new Map();
    if (lexOK()) for (const id of LEX.ids()) {
      if (!/^ph\./.test(id) || /^ph\.ql\./.test(id)) continue;
      const it = LEX.item(id); if (!it || typeof it[l] !== 'string' || !it[l]) continue;
      const alt = it.alt ? (Array.isArray(it.alt) ? it.alt : it.alt[l]) : null;
      for (const a of [it[l]].concat(Array.isArray(alt) ? alt : [])) for (const k of phKeys(a)) if (!phHave.has(k)) phHave.set(k, id);
    }
    const seenW = new Map(), lineIds = new Set();
    for (const line of lines) {
      const at = line.id;
      if (typeof line.id !== 'string' || !new RegExp(`^${l}\\.[a-z0-9_]+$`).test(line.id)) add(`${at}: the id should be '${l}.<name>' (a–z, 0–9, _)`);
      if (lineIds.has(line.id)) add(`${at}: the id is used twice`);
      lineIds.add(line.id);
      const H = HOSTS[line.host];
      if (!H) add(`${at}: host «${line.host}» isn’t one of ${Object.keys(HOSTS).join(', ')}`); else if (!H.langs.includes(l)) add(`${at}: ${H.en} isn’t in ${l} games`);
      val(line.title, `${at}: title`); txt(line.en, `${at}: en`);
      if (line.seal != null && (typeof line.seal !== 'string' || [...line.seal].length !== 1)) add(`${at}: seal should be one character`);
      const cast = line.cast && typeof line.cast === 'object' ? line.cast : {};
      for (const [k, c] of Object.entries(cast)) {
        if (!c || typeof c !== 'object') { add(`${at}: cast.${k} should be { ${l}: name, en }`); continue; }
        if (c[l] != null) val(c[l], `${at}: cast.${k}.${l}`); else wa(`${at}: cast.${k} has no ${l} name (its English shows)`);
        txt(c.en, `${at}: cast.${k}.en`);
        if (HOSTS[k]) add(`${at}: cast.${k} is a host (a host's lines name it already)`);
      }
      const chs = Array.isArray(line.chapters) ? line.chapters : [];
      if (!chs.length) add(`${at}: no chapters`);
      if (chs.length > 5) add(`${at}: ${chs.length} chapters (1–5)`);
      const nSeen = new Set(), phK = new Set(), GK = Object.keys(GATES);
      chs.forEach((ch, i) => {
        if (!ch || typeof ch !== 'object') { add(`${at}: chapter #${i + 1} is empty`); return; }
        const cat = `${at} ch${ch.n}`;
        if (ch.n !== i + 1) add(`${cat}: chapters go 1, 2, 3… in order (this is #${i + 1})`);
        if (ch.gate != null && !GATES[ch.gate]) add(`${cat}: gate «${ch.gate}» should be one of ${GK.join(', ')}`);
        if (i > 0 && chs[i - 1] && GK.indexOf(gateOf(ch)) < GK.indexOf(gateOf(chs[i - 1]))) wa(`${cat}: its gate (${gateOf(ch)}) comes before the last chapter’s`);
        val(ch.title, `${cat}: title`); txt(ch.en, `${cat}: en`);
        if (ch.coins != null && !(Number.isFinite(ch.coins) && ch.coins >= 0)) add(`${cat}: coins should be a number`);
        const ws = Array.isArray(ch.words) ? ch.words : [];
        if (ws.length < 8 || ws.length > 20) add(`${cat}: ${ws.length} words (8–20)`);
        ws.forEach((w, j) => {
          if (!Array.isArray(w) || !Number.isInteger(w[0]) || w[0] < 1) { add(`${cat} word #${j + 1}: should be [n, notation, English, band?], n a whole number from 1`); return; }
          const wn = `${cat} word ${w[0]} ${w[1]}`;
          if (val(w[1], wn)) readOK(w[1], wn);
          txt(w[2], `${wn}: English`);
          if (w[3] != null && !(Number.isInteger(w[3]) && w[3] >= 1 && w[3] <= 4)) add(`${wn}: band should be 1–4`);
          if (nSeen.has(w[0])) add(`${wn}: the number ${w[0]} is used twice in the line`);
          nSeen.add(w[0]);
          const k = keyOf(w[1], l);
          if (seenW.has(k)) add(`${wn}: also taught by ${seenW.get(k)}`); else seenW.set(k, `${line.id} ch${ch.n} word ${w[0]}`);
          if (lexHave.has(k)) add(`${wn}: it’s a LEX item already (${lexHave.get(k)})`);
          if (course.has(k)) add(`${wn}: the script school teaches it (with ${course.get(k)})`);
        });
        const steps = Array.isArray(ch.steps) ? ch.steps : [];
        const ph = Array.isArray(ch.phrases) ? ch.phrases : [];
        if (ph.length < 1 || ph.length > 2) add(`${cat}: ${ph.length} phrases (1–2)`);
        ph.forEach((x, j) => {
          const pat = `${cat} phrase #${j + 1}`;
          if (!x) { add(`${pat}: empty`); return; }
          if (!Number.isInteger(x.k) || x.k < 1) add(`${pat}: k should be a whole number from 1`); else { if (phK.has(x.k)) add(`${pat}: k ${x.k} is used twice in the line`); phK.add(x.k); }
          val(x.t, pat); txt(x.en, `${pat}: en`);
          const pk = keyOf(x.t, l).replace(/[。！？、，…]/g, '');
          if (pk && !steps.some(s => stepTexts(s, l).some(t => keyOf(t, l).replace(/[。！？、，…]/g, '').includes(pk)))) wa(`${pat}: it isn’t said in the chapter`);
          if (typeof x.t === 'string' && x.t.trim()) {
            const ks = phKeys(x.t), twice = ks.map(k => seenPh.get(k)).find(Boolean), pb = ks.map(k => phHave.get(k)).find(Boolean);
            if (twice) add(`${pat} «${x.t}»: another line teaches it too (${twice})`); else ks.forEach(k => seenPh.set(k, `${line.id} ch${ch.n} phrase k${x.k}`));
            if (pb) add(`${pat} «${x.t}»: the Phrasebook has it already (${pb})`);
          }
        });
        if (ch.keep != null) {
          if (ch.n !== 5) wa(`${cat}: a keepsake (keep) is chapter 5’s`);
          val(ch.keep[l], `${cat}: keep.${l}`); txt(ch.keep.en, `${cat}: keep.en`);
          if (ch.keep.icon && typeof ICONS !== 'undefined' && ICONS.keys && !ICONS.keys.includes(ch.keep.icon)) wa(`${cat}: keep.icon «${ch.keep.icon}» isn’t an ICONS key`);
        }
        if (!steps.length) add(`${cat}: no steps`);
        let tasks = 0;
        const metAt = new Map();
        steps.forEach((s, j) => {
          const sat = `${cat} step ${j + 1}`, k = kindOf(s);
          if (k === '?') { add(`${sat}: what is it? (a line { who, t, en }, say, word, pick, listen, gram, or an errand { go, why })`); return; }
          if (k !== 'line' && k !== 'errand') tasks++;
          if (k === 'line') {
            const ok = s.who === 'mimo' || s.who === 'you' || (HOSTS[s.who] && HOSTS[s.who].langs.includes(l)) || cast[s.who];
            if (typeof s.who !== 'string' || !s.who) add(`${sat}: who`); else if (!ok) add(`${sat}: who «${s.who}» isn’t a host, mimo, you or a cast id`);
            val(s.t, sat); txt(s.en, `${sat}: en`);
          } else if (k === 'say') { txt(s.say.en, `${sat}: say.en`); sayItem(s.say, `${sat}: say`); }
          else if (k === 'word') {
            const w = Number.isInteger(s.word) ? wordOf(line, s.word) : null;
            if (!w) add(`${sat}: word ${s.word} isn’t one of the line’s words`); else if (!ws.includes(w)) wa(`${sat}: word ${s.word} is another chapter’s`);
            if (s.en != null) txt(s.en, `${sat}: en`);
          } else if (k === 'pick') { if (typeof s.pick.q !== 'string' || !s.pick.q.trim()) add(`${sat}: pick.q`); else if (NO_ALC.en.test(s.pick.q)) add(`${sat}: no alcohol words (PG)`); opts(s.pick, `${sat}: pick`); if (s.pick.why != null) txt(s.pick.why, `${sat}: pick.why`); }
          else if (k === 'listen') {
            const it = s.listen; val(it.t, `${sat}: listen.t`); if (it.en != null) txt(it.en, `${sat}: listen.en`);
            if (it.opts != null) opts(it, `${sat}: listen`); else sayItem({ model: it.t, want: Array.isArray(it.want) && it.want.length ? it.want : [it.t] }, `${sat}: listen (typed)`);
          } else if (k === 'gram') {
            if (!gramPoint(s.gram, l)) add(`${sat}: gram «${s.gram}» isn’t a ${l} grammar point (gram_${l}.js)`);
            const it = gramSay(s, l);
            if (!it) add(`${sat}: gram «${s.gram}» has no say item (give it one: say)`);
            else if (s.say) { txt(s.say.en, `${sat}: say.en`); sayItem(s.say, `${sat}: say`); }
          } else if (k === 'errand') {
            txt(s.why, `${sat}: why`);
            if (s.label != null) txt(s.label, `${sat}: label`);
            if (j === steps.length - 1) add(`${sat}: an errand can’t be the last step (the steps after it run when you get there)`);
            const go = s.go;
            if (go && typeof go === 'object' && go.spot != null) {
              if (typeof go.spot !== 'string' || !SPOTS.known) add(`${sat}: spot «${go.spot}»: no module knows named spots`);
              else if (!SPOTS.known(go.spot)) add(`${sat}: spot «${go.spot}» isn’t a named spot`);
              if (typeof go.label !== 'string' || !go.label) wa(`${sat}: a spot’s label is its E prompt («Look» without one)`);
            } else if (go && typeof go === 'object') { if (!isFinite(go.x) || !isFinite(go.z)) add(`${sat}: a spot needs x and z`); if (typeof go.label !== 'string' || !go.label) wa(`${sat}: a spot’s label is its E prompt («Look» without one)`); }
            else if (typeof go !== 'string' || !go) add(`${sat}: go should be a host id, a story / town NPC id, or { x, z, label }`);
            else if (HOSTS[go]) { if (!HOSTS[go].langs.includes(l)) add(`${sat}: ${HOSTS[go].en} isn’t in ${l} games`); }
            else {
              if (!cast[go]) wa(`${sat}: «${go}» isn’t in the cast (no name for its lines)`);
              if (!G()) wa(`${sat}: «${go}» not looked for (no game running)`); else if (!npcAt(go)) add(`${sat}: no story or town NPC «${go}» in the world`);
            }
          }
          for (const src of stepTexts(s, l)) for (const w of wordsIn(line, ch, src)) if (!metAt.has(w[0])) metAt.set(w[0], k === 'line' ? 'line' : `a ${k} task (step ${j + 1})`);
        });
        if (!tasks) add(`${cat}: no tasks (say, word, pick, listen, gram)`);
        ws.forEach(w => {
          if (!Array.isArray(w)) return;
          const m = metAt.get(w[0]);
          if (!m) add(`${cat} word ${w[0]} ${w[1]}: not in the chapter’s lines or tasks`);
          else if (m !== 'line') wa(`${cat} word ${w[0]} ${w[1]}: first comes up in ${m}, not a line (its card shows with the answer)`);
        });
      });
    }
    Object.entries(CHEER[l] || {}).forEach(([k, a]) => a.forEach((x, i) => val(x[0], `qline.js cheer ${k}[${i}]`)));
    Object.values(HOSTS).forEach(H => { if (H.langs.includes(l) && H.name[l]) val(H.name[l], `qline.js host ${H.en}`); });
    return fin();
  }
  // every word (token) the lines use, as characters; the words they teach
  function used(l) {
    const set = new Set();
    for (const line of LINES) { if (line.lang !== l) continue; for (const src of textsOf(line)) for (const x of tokens(src, l)) if (x && x.s && /[぀-ヿ㐀-鿿]/.test(x.s)) set.add(x.s); }
    return [...set].sort();
  }
  const taught = l => LINES.filter(x => x.lang === l).flatMap(line => (line.chapters || []).flatMap(ch => (ch.words || []).filter(Array.isArray).map(w => keyOf(w[1], l))));

  // ------------------------------------------------------------ test drivers (QLINE._.t, for the console and test pages)
  const TT = {
    get cur() { return CUR; }, get session() { return SESSION; },
    // the chapter open: Rosa's welcome (the boss, the bells as it needs), the host met, the chapters before it done (a B)
    setup(lineId, n = 1) {
      const line = BY.get(lineId), g = G(); if (!line || !g) return 'no line or no game';
      const s = g.state; s.flags = s.flags || {};
      s.flags.rosa = true; if (n >= 2) s.flags.boss = true; if (n >= 3) s.flags.bells = Math.max(bells(s), n - 2);
      const H = HOSTS[line.host]; if (H && H.meet) H.meet(s);
      const L = S(line); for (const c of line.chapters) if (c && c.n < n && !L.ch[c.n]) L.ch[c.n] = { best: 'B', plays: 1, t: Date.now() };
      delete L.ch[n]; L.cur = null;
      ensure(line.lang);
      return status(line, n).k;
    },
    state(lineId) { const line = BY.get(lineId); return line ? JSON.parse(JSON.stringify(peekS(line))) : null; },
    reset(lineId) { const line = BY.get(lineId), g = G(); if (line && g && g.state.ql && g.state.ql[line.lang]) delete g.state.ql[line.lang][lineId]; },
    // one answer: o.answer 'chars' (default: the right one in characters), 'roman' (pinyin / rōmaji) or 'wrong'
    async step(o = {}) {
      const c = CUR; if (!c) return 'none';
      const k = c.kind, a = o.answer || 'chars';
      if (k === 'next') c.next();
      else if (k === 'choice') { if (a === 'wrong') { const w = c.wrongK ? c.wrongK() : (c.right + 1) % (c.n || 3); c.pick(w >= 0 ? w : c.right); } else c.pick(c.right); }
      else if (k === 'type') await c.type(a === 'wrong' ? 'mmm' : a === 'roman' ? (c.roman || c.want) : c.want);
      for (let i = 0; i < 90; i++) { await wait(40); if (CUR !== c) break; }
      return k + ' → ' + (CUR ? CUR.kind : 'done');
    },
    async drive(o = {}) { const log = []; for (let i = 0; i < (o.max || 300); i++) { if (!CUR) break; log.push(await TT.step(o)); } return log; },
    // a whole chapter, errands included (each errand's target reached at once): { letter, best, log, tasks }
    async play(lineId, n = 1, o = {}) {
      const line = BY.get(lineId); if (!line) return { error: 'no line' };
      const log = []; let p = open(lineId, n, o.practice ? { practice: true } : {}), r = null, tasks = [];
      for (let guard = 0; guard < 12; guard++) {
        await wait(80);
        log.push(...await TT.drive({ answer: o.answer }));
        r = await p;
        if (r && r.log) tasks = tasks.concat(r.log);
        if (r === false) { log.push('could not open'); break; }
        if (r && r.errand && !r.quit) { log.push(`errand → ${typeof r.errand.go === 'string' ? r.errand.go : r.errand.go.label}`); p = resume(lineId); continue; }
        break;
      }
      const L = peekS(line);
      return { letter: r && r.letter, best: L && L.ch[n] && L.ch[n].best, first: r && r.first, cur: L && L.cur, tasks, log };
    },
  };

  // ------------------------------------------------------------ the game side (main.js has no QLINE.init: it starts with STORY's, like gram.js)
  function init(game) {
    GG = game || GG; css();
    if (typeof STORY !== 'undefined') {
      if (Array.isArray(STORY.talkHooks) && !STORY.talkHooks.includes(talkHook)) STORY.talkHooks.push(talkHook);
      STORY.extra = STORY.extra || []; if (!STORY.extra.includes(PROVIDER)) STORY.extra.push(PROVIDER);
    }
    INIT = true;
    for (const line of LINES) { try { pushQuest(line); } catch (e) { console.error('[qline] quest', e); } }
    try { libraryHook(); } catch (e) { console.error('[qline] library', e); }
    try { schoolHook(); } catch (e) { console.error('[qline] school', e); }
    try { ensure(LANG()); } catch (e) { console.error('[qline] words', e); }
    // the save's language can come after init (a slot loaded from the title, a ?lang= page, another save): look again every
    // second, so the lines' words and phrases are LEX items before the review deck, the level page or the Phrasebook asks
    // (ensure returns at once when nothing changed, like the school's ensureCourse)
    if (!TICK && typeof setInterval === 'function') TICK = setInterval(() => { try { ensure(); } catch (e) { /* (ensure logs its own) */ } }, 1000);
  }
  if (typeof STORY !== 'undefined' && STORY.init && !STORY.init._qline) {
    const i0 = STORY.init;
    STORY.init = function (game) { const v = i0.apply(this, arguments); try { init(game); } catch (e) { console.error('[qline] init', e); } return v; };
    STORY.init._qline = true;
  }

  return {
    init, add, rows, open, resume, HOSTS, GATES, spots: SPOTS, errands,
    lines: l => LINES.filter(x => !l || x.lang === l), line: id => BY.get(id) || null, status: (id, n) => (BY.get(id) ? status(BY.get(id), n) : { k: 'none' }),
    get busy() { return !!SESSION; },
    _: { check, used, taught, t: TT, ensure, wid, inText, wordsIn, tokens, textsOf, questOf, talkHook, PROVIDER, schoolRun, readingOf, LINES, get CUR() { return CUR; } },
  };
})();
