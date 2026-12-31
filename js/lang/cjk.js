'use strict';
// Chinese and Japanese (DESIGN.md 13.5, game/CJK.md): the text engine behind zh and ja. One global, CJK, loaded right
// after lexicon.js. It follows the save's language (LEX.lang) and mode (G.state.script, once main.js calls CJK.bind(game)).
//   The notation:  zh  [你好|nǐ hǎo] ， [我|wǒ] [是|shì] [罗莎|Luó shā] 。      ja  [猫|ねこ] が [好|す]き です 。
//   isCJK(l) · lang() · mode() 'roman' | 'chars' · setMode(m) · bind(game) · onChange(fn)
//   parse(src) → tokens { s, r, kind: 'han' | 'kana' | 'punct' | 'latin' | 'slot' } · split(src) → raw token strings
//   html(src, o) <ruby> HTML for the mode. o: { lang, mode, n (typewriter budget), ruby: true | 'always' | false, cap, expose }
//   plain(src) the mode's plain text · roman(src) pinyin / rōmaji · chars(src) characters (speech) · len(src) for html's n
//   canon(text, l) the key typed answers are compared by (ja: the particle は «wa», a は in a word «ha») · canonLoose(text, l)
//   (every は «wa», for comparing) · same(a, b) · similar(a, b) 0..1 · contains(text, src) (these three compare loosely)
//   typed(text) → units · wordOf(src) · matchAt(word, units, i): character- and tone-aware matching (shop.js, LEX.heard)
//   addSource(x) feeds the dictionary (strings, arrays, objects with zh / ja fields) · candidates(raw) (the IME's list)
//   seen(src) · used(typed, expected) · known(ch) · learn(chars) (the script school) · mastery(ch) · stats() · THRESH
//   validate(src) → [problems] · validateAll() · attachIME(input) · font(l) · say(src) · pick(T, l, fb) · text(T, l, fb)
// The character gimmick (chars mode): a character's reading shows as ruby over it until you pass a reading check on it (the
// reading help 'fade', the default; DESIGN.md 21.57, js/readcheck.js asks; before 2026-12-31 it went after SHOW lines), or until
// it's known ('known'), or never ('hover'); a peek brings it back. Known = read in THRESH lines and typed or picked right THRESH
// times (Han: 6 lines and 3 times; kana: 4 and 2), or learned at the script school. help() · setHelp(h) · bare(ch) · peek(chars)
// · peekAt(src, o, at) (HEAR's hover) · lookAt(src, o, at) (HEAR's click: any word, its reading and meaning) · the checks:
// quizPick(srcs, o) · quizSet(q) · quizAnswer(q, typed) · quizDone(q, ok) · quizOn() · mark() · recent(since) · addMeaning(src, en, l).

const CJK = (() => {
  const isCJK = l => l === 'zh' || l === 'ja';
  let G = null, testMode = null;
  const listeners = [];
  const lang = () => (typeof LEX !== 'undefined' && LEX.lang) || (typeof UI !== 'undefined' && UI.lang) || 'es';
  function mode(l) {
    if (!isCJK(l || lang())) return 'roman';
    const m = testMode || (G && G.state && G.state.script);
    return m === 'chars' ? 'chars' : 'roman';
  }
  function setMode(m) {
    m = m === 'chars' ? 'chars' : 'roman';
    if (G && G.state) { G.state.script = m; testMode = null; } else testMode = m;
    for (const f of listeners) { try { f(m); } catch (e) { console.error('[cjk]', e); } }
  }
  const bind = game => { G = game; };
  const onChange = fn => { listeners.push(fn); };
  // The reading help (character mode; Settings · Writing; saved as state.readHelp). The playtest, 2026-12-23: «i feel like
  // im learning the pronunciation and just typing it rather than learning the characters and reading them».
  //   'fade' (the default): a character's reading shows over it until you've shown you can read it: now and then a reading check
  //     asks for one character of a line, bare (js/readcheck.js; the rules: quizPick below). Right once, it's bare; right again a
  //     few hours later, for good; wrong, its reading is back. (Until 2026-12-31 it went bare after SHOW lines, read or not. The
  //     user: «While the pinyin is showing, I read that and ignore the Chinese character»: DESIGN.md 21.57.) Rest the pointer on
  //     a bare word to peek (js/hear.js): its readings come back over it for the next PEEK_LINES lines it's in.
  //   'known': the first way. Readings until a character is known.
  //   (In every mode the IME's list shows each choice's reading and meaning, practice() below: the user, 2026-12-28.)
  //   'hover': no readings over characters at all; rest the pointer on a word to peek.
  const HELPS = ['fade', 'known', 'hover'];
  let testHelp = null;
  function help() { const h = (G && G.state && G.state.readHelp) || testHelp; return HELPS.includes(h) ? h : 'fade'; }
  function setHelp(h) {
    if (!HELPS.includes(h)) return;
    if (G && G.state) { G.state.readHelp = h; testHelp = null; } else testHelp = h;
    for (const f of listeners) { try { f(mode()); } catch (e) { console.error('[cjk]', e); } }
  }

  // ---------------------------------------------------------------- characters
  const isHan = c => /[㐀-䶿一-鿿豈-﫿々-〇]/.test(c);
  const isKana = c => (c >= 'ぁ' && c <= 'ゟ') || (c >= 'ァ' && c <= 'ヿ' && c !== '・') || (c >= 'ㇰ' && c <= 'ㇿ');
  const isPunct = c => !isHan(c) && ((c >= '　' && c <= '〿') || (c >= '！' && c <= '／') || (c >= '：' && c <= '＠')
    || (c >= '［' && c <= '｀') || (c >= '｛' && c <= '･') || '“”‘’…—–·・▬'.includes(c));
  const hasCJK = s => /[　-ヿ㐀-䶿一-鿿＀-￯]|\[[^\]|]*\|/.test(String(s == null ? '' : s));
  const toHira = s => String(s).replace(/[ァ-ヶヽヾ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const toKata = s => String(s).replace(/[ぁ-ゖゝゞ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- kana ↔ rōmaji (Hepburn out; Hepburn and wāpuro in)
  // MORA: a mora (1–2 hiragana) → Hepburn, built from the gojūon rows, then the exceptions, the yōon and the extended kana.
  const MORA = new Map(), V5 = 'aiueo';
  [['', 'あいうえお'], ['k', 'かきくけこ'], ['g', 'がぎぐげご'], ['s', 'さしすせそ'], ['z', 'ざじずぜぞ'], ['t', 'たちつてと'], ['d', 'だぢづでど'],
    ['n', 'なにぬねの'], ['h', 'はひふへほ'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ'], ['m', 'まみむめも'], ['r', 'らりるれろ'], ['', 'ぁぃぅぇぉ']]
    .forEach(([c, ks]) => [...ks].forEach((k, i) => MORA.set(k, c + V5[i])));
  'しshi ちchi つtsu ふfu じji ぢji づzu やya ゆyu よyo ゃya ゅyu ょyo わwa ゎwa ゐi ゑe をo んn ゔvu ゕka ゖke'.split(' ').forEach(p => MORA.set(p[0], p.slice(1)));
  [...'きぎしじちぢにひびぴみり'].forEach(k => {          // きゃ kya, しゃ sha, ちゃ cha, じゃ ja …
    const st = MORA.get(k).slice(0, -1), y = /^(sh|ch|j)$/.test(st) ? '' : 'y';
    [...'ゃゅょ'].forEach((s, i) => MORA.set(k + s, st + y + 'auo'[i]));
  });
  ('しぇshe じぇje ちぇche てぃti でぃdi てゅtyu でゅdyu とぅtu どぅdu ふぁfa ふぃfi ふぇfe ふぉfo ふゅfyu うぃwi うぇwe うぉwo ゔぁva ゔぃvi ゔぇve '
    + 'ゔぉvo つぁtsa つぃtsi つぇtse つぉtso いぇye くぁkwa ぐぁgwa').split(' ').forEach(p => MORA.set(p.slice(0, 2), p.slice(2)));
  // ROMA: what you type → kana. Wāpuro and learner spellings first (ti = ち, la = ら), then everything MORA knows.
  const ROMA = new Map(), addR = (r, k) => { if (!ROMA.has(r)) ROMA.set(r, k); };
  ('si=し ti=ち tu=つ hu=ふ zi=じ di=ぢ du=づ wo=を sya=しゃ syu=しゅ syo=しょ tya=ちゃ tyu=ちゅ tyo=ちょ cya=ちゃ cyu=ちゅ cyo=ちょ zya=じゃ zyu=じゅ '
    + 'zyo=じょ jya=じゃ jyu=じゅ jyo=じょ dya=ぢゃ dyu=ぢゅ dyo=ぢょ thi=てぃ dhi=でぃ thu=てゅ dhu=でゅ twu=とぅ dwu=どぅ la=ら li=り lu=る le=れ lo=ろ '
    + 'lya=りゃ lyu=りゅ lyo=りょ xa=ぁ xi=ぃ xu=ぅ xe=ぇ xo=ぉ xya=ゃ xyu=ゅ xyo=ょ xtu=っ xtsu=っ ltu=っ ltsu=っ xwa=ゎ xn=ん ca=か cu=く co=こ ci=し '
    + 'ce=せ qa=くぁ qi=くぃ qe=くぇ qo=くぉ').split(' ').forEach(p => { const [r, k] = p.split('='); addR(r, k); });
  for (const [k, r] of MORA) if (!/^[ぁぃぅぇぉゃゅょゎゐゑをぢづゕゖん]/.test(k)) addR(r, k);

  // Latin → hiragana. o.final: a last lone n is ん (while typing it might still become な). Long vowels may come as
  // macrons (ō) or oh; nn and n' are ん, a doubled consonant is っ, m before b / p / m is ん.
  function toKana(s, o = {}) {
    s = String(s).toLowerCase().normalize('NFC').replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu').replace(/[ēê]/g, 'ee')
      .replace(/[ōô]/g, 'ou').replace(/oh(?=[^aiueoy]|$)/g, 'ou');
    let out = '';
    for (let i = 0; i < s.length;) {
      const c = s[i], c1 = s[i + 1] || '', c2 = s[i + 2] || '';
      if (c === "'") { i++; continue; }
      if (c === '-') { out += 'ー'; i++; continue; }
      if (c === 'n' && !/[aiueoy]/.test(c1)) {
        if (c1 === "'") { out += 'ん'; i += 2; continue; }
        if (c1 === 'n') { out += 'ん'; i += /[aiueoy]/.test(c2) ? 1 : 2; continue; }     // (Hepburn's "konnichiwa": the 2nd n starts に)
        if (!c1 && !o.final) { out += 'n'; i++; continue; }
        out += 'ん'; i++; continue;
      }
      if (c === 'm' && /[bpm]/.test(c1)) { out += 'ん'; i++; continue; }
      if ((c === c1 && /[bcdfghjkpqrstvwxyz]/.test(c)) || (c === 't' && c1 === 'c' && c2 === 'h')) { out += 'っ'; i++; continue; }
      let k = 4;
      while (k > 0 && !ROMA.has(s.substr(i, k))) k--;
      if (k) { out += ROMA.get(s.substr(i, k)); i += k; } else { out += c; i++; }
    }
    return out;
  }
  // kana → Hepburn: macrons for long vowels (not across o.bounds, where a word's parts meet: 思う omou), っ doubles the next
  // consonant, ん before a vowel or y is n'. o.flat (for canon): no macrons, ー dropped, no apostrophes.
  const MAC = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
  const longer = s => (MAC[s.slice(-1)] ? s.slice(0, -1) + MAC[s.slice(-1)] : s);
  function romaji(kana, o = {}) {
    const s = toHira(kana), B = o.bounds;
    let out = '', dbl = false;
    for (let i = 0; i < s.length;) {
      const ch = s[i];
      if (ch === 'っ') { dbl = true; i++; continue; }
      if (ch === 'ー') { if (!o.flat) out = longer(out); i++; continue; }
      const two = s.substr(i, 2);
      let len = 2, r = two.length === 2 ? MORA.get(two) : null;
      if (!r) { len = 1; r = MORA.get(ch); }
      if (!r) { out += ch; dbl = false; i++; continue; }
      const last = out.slice(-1);
      // (おう after a ょ-syllable is its own long ō: 女王 じょおう is «joō», 女王蜂 «joōbachi», not «jōu»)
      const yoO = ch === 'お' && s[i - 1] === 'ょ' && s[i + 1] === 'う';
      if (!o.flat && len === 1 && !yoO && !(B && B.has(i)) && ((ch === 'う' && (last === 'o' || last === 'u')) || (ch === 'お' && last === 'o')
        || (ch === 'あ' && last === 'a') || (ch === 'え' && last === 'e'))) { out = longer(out); i++; continue; }
      if (ch === 'ん' && !o.flat) { const nx = MORA.get(s.substr(i + 1, 2)) || MORA.get(s[i + 1] || ''); if (nx && /^[aiueoy]/.test(nx)) r = "n'"; }
      if (dbl) { r = (r.startsWith('ch') ? 't' : r[0]) + r; dbl = false; }
      out += r; i += len;
    }
    return out;
  }

  // ---------------------------------------------------------------- pinyin
  // every toneless syllable (ü is written u here: lü = lu, nüe = nue), as the finals each initial takes
  const SYL = new Set();
  ('|a ai an ang ao e ei en eng er o ou;b|a ai an ang ao ei en eng i ian iao ie in ing o u;p|a ai an ang ao ei en eng i ian iao ie in ing o ou u;'
    + 'm|a ai an ang ao e ei en eng i ian iao ie in ing iu o ou u;f|a an ang ei en eng o ou u;d|a ai an ang ao e ei en eng i ia ian iao ie ing iu ong ou u uan ui un uo;'
    + 't|a ai an ang ao e ei eng i ian iao ie ing ong ou u uan ui un uo;n|a ai an ang ao e ei en eng i ian iang iao ie in ing iu ong ou u uan ue uo;'
    + 'l|a ai an ang ao e ei eng i ia ian iang iao ie in ing iu o ong ou u uan ue un uo;g|a ai an ang ao e ei en eng ong ou u ua uai uan uang ui un uo;'
    + 'k|a ai an ang ao e ei en eng ong ou u ua uai uan uang ui un uo;h|a ai an ang ao e ei en eng ong ou u ua uai uan uang ui un uo;'
    + 'j|i ia ian iang iao ie in ing iong iu u uan ue un;q|i ia ian iang iao ie in ing iong iu u uan ue un;x|i ia ian iang iao ie in ing iong iu u uan ue un;'
    + 'zh|a ai an ang ao e ei en eng i ong ou u ua uai uan uang ui un uo;ch|a ai an ang ao e en eng i ong ou u ua uai uan uang ui un uo;'
    + 'sh|a ai an ang ao e ei en eng i ou u ua uai uan uang ui un uo;r|an ang ao e en eng i ong ou u ua uan ui un uo;'
    + 'z|a ai an ang ao e ei en eng i ong ou u uan ui un uo;c|a ai an ang ao e en eng i ong ou u uan ui un uo;s|a ai an ang ao e en eng i ong ou u uan ui un uo;'
    + 'y|a an ang ao e i in ing o ong ou u uan ue un;w|a ai an ang ei en eng o u')
    .split(';').forEach(g => { const [ini, fin] = g.split('|'); fin.split(' ').forEach(f => SYL.add(ini + f)); });
  const SYL_X = new Set(['m', 'n', 'ng', 'hm', 'hng', 'r', 'e']);     // (interjections and erhua's r: fine in the notation, never guessed)
  const toneless = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/v/g, 'u').replace(/[^a-z]/g, '');
  const TONES = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  // nǐ from ni + 3: the mark goes on a or e, on the o of ou, else on the last vowel (v and u: are ü)
  function markTone(syl, t) {
    const s = String(syl).replace(/v|u:/g, 'ü').replace(/V|U:/g, 'Ü');
    if (!(t >= 1 && t <= 4)) return s;
    const low = s.toLowerCase();
    let k = low.search(/[ae]/);
    if (k < 0) k = low.indexOf('ou');
    if (k < 0) for (let j = low.length - 1; j >= 0; j--) if ('iouü'.includes(low[j])) { k = j; break; }
    if (k < 0) return s;
    const m = TONES[low[k]][t - 1];
    return s.slice(0, k) + (s[k] === low[k] ? m : m.toUpperCase()) + s.slice(k + 1);
  }
  const toneOf = syl => { const d = String(syl).normalize('NFD'); return /\u0304/.test(d) ? 1 : /\u0301/.test(d) ? 2 : /\u030c/.test(d) ? 3 : /\u0300/.test(d) ? 4 : 0; };
  // a word's syllables joined, with an apostrophe before a, o or e inside it: Xī'ān, Mǎ'ěrtǎ. A capital after a small letter starts
  // a new word: a name in one bracket, [屈原|Qū Yuán], is «Qū Yuán», not «QūYuán» (a sign's CAPITALS stay joined)
  const pyJoin = syls => syls.map((s, k) => (k && /^\p{Lu}/u.test(s) && /\p{Ll}$/u.test(syls[k - 1]) ? ' ' + s
    : k && /^[aoeāáǎàōóǒòēéěè]/i.test(s) ? "'" + s : s)).join('');
  // toneless letters → syllables (the fewest pieces; an apostrophe forces a break; a stray letter stays on its own)
  function segment(s) {
    const out = [];
    for (const p of String(s).toLowerCase().split("'")) {
      const n = p.length, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1);
      best[0] = 0;
      for (let i = 0; i < n; i++) {
        if (best[i] === Infinity) continue;
        for (let k = 1; k <= 6 && i + k <= n; k++) {
          const c = best[i] + (SYL.has(p.slice(i, i + k)) ? 1 : k === 1 ? 10 : Infinity);
          if (c <= best[i + k]) { best[i + k] = c; prev[i + k] = i; }        // (a tie goes to the longer first syllable: ping an)
        }
      }
      const seq = [];
      for (let j = n; j > 0; j = prev[j]) seq.unshift(p.slice(prev[j], j));
      out.push(...seq);
    }
    return out;
  }

  // ---------------------------------------------------------------- the notation
  const PUNCT_ASCII = { '，': ',', '、': ',', '。': '.', '．': '.', '！': '!', '？': '?', '：': ':', '；': ';', '（': '(', '）': ')', '「': '"', '」': '"',
    '『': '"', '』': '"', '“': '"', '”': '"', '‘': "'", '’': "'", '《': '"', '》': '"', '〈': '"', '〉': '"', '【': '[', '】': ']', '〔': '(', '〕': ')',
    '～': '~', '〜': '~', '・': ' ', '\u3000': ' ' };
  const OPENERS = '（「『“‘《〈【〔';
  const asciiPunct = s => [...s].map(c => (PUNCT_ASCII[c] !== undefined ? PUNCT_ASCII[c] : c)).join('').replace(/…+/g, '…').replace(/—+/g, '—');
  const guess = s => (/[\u3040-\u30ff]/.test(s) ? 'ja' : /\[[^\]|]+\|[^\]]*[a-zA-Zü]/.test(s) ? 'zh' : null);
  const P_CACHE = new Map();
  // Tokens: { kind, s (surface), sp (a space before it), segs: [{ s, r, han }] (words), r (the reading: zh syllables with
  // spaces, ja hiragana), part ('wa' | 'e' | 'o' for the particles は へ を), slot + v ({w.key:pl}) }. A word is a bracket
  // group glued to its kana: [好|す]き, お[茶|ちゃ], [日本|にほん][語|ご]. Cached: don't change what it returns.
  function parse(src, l) {
    src = String(src == null ? '' : src);
    const key = (l || '') + '\u0001' + src, hit = P_CACHE.get(key);
    if (hit) return hit;
    const raw = [];
    let i = 0, sp = true;
    const push = t => { t.sp = sp; sp = false; raw.push(t); };
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { sp = true; i++; continue; }
      if (c === '[') {
        const j = src.indexOf(']', i + 1), bar = src.indexOf('|', i + 1);
        if (j > 0 && bar > i && bar < j) {
          const s = src.slice(i + 1, bar).trim(), r = src.slice(bar + 1, j).trim().replace(/\s+/g, ' ');
          push({ kind: 'han', s, segs: [{ s, r, han: true }] }); i = j + 1; continue;
        }
      }
      if (c === '{') {
        const j = src.indexOf('}', i + 1), m = j > i ? src.slice(i + 1, j).match(/^([a-z]+(?:\.[a-z0-9_]+)?)(?::(pl|f))?$/i) : null;
        if (m) { push({ kind: 'slot', s: src.slice(i, j + 1), slot: m[1], v: m[2] || '' }); i = j + 1; continue; }
      }
      let j = i + 1;
      if (isKana(c)) { while (j < src.length && isKana(src[j])) j++; push({ kind: 'kana', s: src.slice(i, j), segs: [{ s: src.slice(i, j), r: null, han: false }] }); }
      else if (isHan(c)) { while (j < src.length && isHan(src[j])) j++; push({ kind: 'han', s: src.slice(i, j), segs: [{ s: src.slice(i, j), r: null, han: true }] }); }
      else if (isPunct(c)) { while ((c === '…' || c === '—') && src[j] === c) j++; push({ kind: 'punct', s: src.slice(i, j) }); }
      else {
        while (j < src.length && !/\s/.test(src[j]) && src[j] !== '[' && src[j] !== '{' && !isKana(src[j]) && !isHan(src[j]) && !isPunct(src[j])) j++;
        push({ kind: 'latin', s: src.slice(i, j) });
      }
      i = j;
    }
    const out = [], ja = (l || guess(src)) === 'ja';
    for (const t of raw) {                    // glue a word's pieces (no space between them) into one token
      const p = out[out.length - 1];
      if (p && !t.sp && t.segs && p.segs) { p.segs = p.segs.concat(t.segs); p.s += t.s; if (t.kind === 'han') p.kind = 'han'; continue; }
      out.push(Object.assign({}, t, t.segs ? { segs: t.segs.slice() } : {}));
    }
    for (const t of out) {
      if (!t.segs) continue;
      if (t.segs.every(g => g.r || !g.han)) t.r = ja ? t.segs.map(g => toHira(g.han ? g.r : g.s)).join('') : t.segs.filter(g => g.han).map(g => g.r).join(' ');
      if (t.kind === 'kana') t.part = { 'は': 'wa', 'へ': 'e', 'を': 'o' }[t.s] || '';
    }
    if (P_CACHE.size > 800) P_CACHE.clear();
    P_CACHE.set(key, out);
    return out;
  }
  // the raw tokens of a line (brackets kept whole), for code that works word by word (the hushed's blanked-out words)
  function split(src) {
    const out = [];
    let cur = '', depth = 0;
    for (const c of String(src == null ? '' : src)) {
      if (c === '[') depth++; else if (c === ']') depth = Math.max(0, depth - 1);
      if (/\s/.test(c) && !depth) { if (cur) out.push(cur); cur = ''; } else cur += c;
    }
    if (cur) out.push(cur);
    return out;
  }

  // ---------------------------------------------------------------- the dictionary
  // Built from every notation string the game registers: LEX's items (zh / ja, alt, pl, f), lines.js (LINES, SIGN), the
  // names in CJK.md, anything given to addSource, and every string html / plain render. It powers the IME's candidates,
  // characters typed in answers (canon) and readings for Han written without brackets.
  const D = { zh: { words: new Map(), keys: new Map(), chars: new Map(), en: new Map() }, ja: { words: new Map(), keys: new Map(), kana: new Map(), en: new Map() } };
  const added = new Set();
  const keyOf = (l, r) => (l === 'zh' ? toneless(r) : canonKana(toHira(r)));
  const indexAdd = (M, k, v) => { if (!k) return; let s = M.get(k); if (!s) M.set(k, s = new Set()); s.add(v); };
  function addWord(l, s, r) {
    if (!s || !r) return;
    if (r === r.toUpperCase() && r !== r.toLowerCase()) r = r.toLowerCase();       // (a sign's CAPITALS are just how it's painted)
    const W = D[l].words;
    let e = W.get(s);
    if (!e) W.set(s, e = { s, r, n: 0, rs: {} });
    e.n++; e.rs[r] = (e.rs[r] || 0) + 1;
    if (e.rs[r] > (e.rs[e.r] || 0)) e.r = r;
    indexAdd(D[l].keys, keyOf(l, r), s);
    if (l === 'ja') indexAdd(D.ja.kana, toHira(r), s);
    if (l === 'ja' && EXT_RE.test(r)) indexAdd(D.ja.keys, '\u0001' + canonKana(toHira(r), { ext: true }), s);      // (ミルクティー for «mirukutii»: candidates)
  }
  function addChar(ch, syl) { const C = D.zh.chars; let e = C.get(ch); if (!e) C.set(ch, e = {}); e[syl] = (e[syl] || 0) + 1; }
  const topReading = ch => { const e = D.zh.chars.get(ch); let b = '', n = 0; if (e) for (const k in e) if (e[k] > n) { n = e[k]; b = k; } return b; };
  function addStr(src, l) {
    src = String(src);
    if (!hasCJK(src) || added.has(l + src)) return;
    added.add(l + src);
    const toks = parse(src, l);
    if (l === 'ja' && src.includes('は')) haSee(src, toks);
    for (const t of toks) {
      if (!t.segs) continue;
      if (l === 'zh') {
        for (const g of t.segs) {
          if (!g.han || !g.r) continue;
          const ch = [...g.s], sy = g.r.split(' ');
          addWord('zh', g.s, g.r);
          if (ch.length === sy.length) ch.forEach((c, k) => { addChar(c, sy[k]); if (ch.length > 1) addWord('zh', c, sy[k]); });
        }
        if (t.segs.length > 1 && t.r) addWord('zh', t.s, t.r);
      } else {
        for (const g of t.segs) if (g.han && g.r) addWord('ja', g.s, toHira(g.r));
        if (t.r && t.kind === 'han' && t.segs.length > 1) addWord('ja', t.s, t.r);                // with its okurigana: 好き
        if (t.kind === 'kana' && /[ァ-ヺ]/.test(t.s)) addWord('ja', t.s, toHira(t.s));     // katakana words: ロサ
      }
    }
  }
  // strings, arrays, and objects (their zh / ja fields, any depth): CJK.addSource(LINES), CJK.addSource(MY_TABLE)
  function addSource(x, l, d = 0) {
    if (x == null || d > 6) return;
    if (typeof x === 'string') { const L = l || guess(x) || (isCJK(lang()) ? lang() : null); if (isCJK(L)) addStr(x, L); return; }
    if (Array.isArray(x)) { x.forEach(v => addSource(v, l, d + 1)); return; }
    if (typeof x === 'object') for (const k of Object.keys(x)) {
      if (k === 'zh' || k === 'ja') addSource(x[k], k, d + 1);
      else if (!/^(es|pt|de|en)$/.test(k) && x[k] && typeof x[k] === 'object') addSource(x[k], l, d + 1);
    }
  }
  const surface = (src, l) => parse(src, l).map(t => (t.kind === 'slot' ? '' : t.s)).join('');
  // a word and its English from a table outside the language engine (battle/lang.js's places to hit, «[脸|liǎn]» "face"): the
  // hover, the IME's list and the reading checks say what it means. A word the game's own words mean already keeps theirs.
  function addMeaning(src, en, l) {
    if (!isCJK(l) || !src || !en) return;
    addStr(String(src), l);
    const s = surface(String(src), l);
    if (s && !D[l].en.has(s)) D[l].en.set(s, String(en));
  }
  const NAMES = { zh: '[米莫|Mǐ mò] [罗莎|Luó shā] [布鲁诺|Bù lǔ nuò] [诺娅|Nuò yà] [玛尔塔|Mǎ ěr tǎ] [雨果|Yǔ guǒ] [西罗|Xī luó] [玛尔加|Mǎ ěr jiā] '
    + '[玛丽娜|Mǎ lì nà] [巴托洛|Bā tuō luò] [拉洛|Lā luò] [莫甘娜|Mò gān nà] [但丁|Dàn dīng] [坡坡|Pō po] [奥罗拉|Ào luó lā] [阿尔巴|Ā ěr bā] '
    + '[磨坊镇|Mò fáng zhèn] [静水村|Jìng shuǐ cūn] [镜湖|Jìng hú] [寂静|Jì jìng] [古塔|gǔ tǎ]',
    ja: 'ミモ ロサ ブルーノ ノア マルタ ウーゴ シロ マルガ マリーナ バルトロ ラロ モルガナ ダンテ ポー オーロラ アルバ モリナール レマンソ '
    + '[鏡湖|かがみこ] [静寂|せいじゃく] [古|ふる]い [塔|とう] '
    + '[拝見|はいけん] [甲斐|かい] [姪|めい] [藍|あい] [鵜|う] '
    + 'ほな まいど なんしよーと' };          // (town life's dialect words, quoted bare in its English notes: «hona», not «ho na»; final polish)          // (拝見 is no name: a word read without brackets before any line registers it; Chapter 5 registers its lines only as they're shown. 甲斐 … 鵜: kanji a gloss shows in English, «niece (姪)», that no line writes alone: CJK.enText)
  let scanned = false, lexN = -1;
  function ensure() {
    if (!scanned) {
      scanned = true;
      addStr(NAMES.zh, 'zh'); addStr(NAMES.ja, 'ja');
      if (typeof LINES !== 'undefined') addSource(LINES);
      if (typeof SIGN !== 'undefined') addSource(SIGN);
    }
    if (typeof LEX === 'undefined' || !LEX.ids) return;
    const ids = LEX.ids();
    if (ids.length === lexN) return;
    lexN = ids.length;
    for (const id of ids) {
      const it = LEX.item(id);
      if (!it) continue;
      for (const l of ['zh', 'ja']) {
        if (!it[l]) continue;
        addSource([it[l], it.alt && it.alt[l], it.pl && it.pl[l], it.f && it.f[l]], l);
        if (it.en && typeof it[l] === 'string') D[l].en.set(surface(it[l], l), it.en);     // (the IME shows what a word means)
      }
    }
  }
  // ja numerals in kanji: a number followed by a counter or 番 is read the Sino-Japanese way (さん, ろく), with the sound
  // changes of the counter (六本 ろっぽん, 三本 さんぼん, 三階 さんがい, 四時 よじ), not by the native reading of the kanji
  // (三 み, 六 む) that the dictionary learned from 三つ / 六つ. A counter is [reading, kind, the readings it gives 4 / 7 / 9,
  // the reading after a 3 if different]; kind: 'p' h→p / b (本 杯 匹 分), 'k' っ before the k / s sound (回 個 冊 階), '' none.
  const JA_DIGIT = { 0: 'れい', 1: 'いち', 2: 'に', 3: 'さん', 4: 'よん', 5: 'ご', 6: 'ろく', 7: 'なな', 8: 'はち', 9: 'きゅう' };
  const JA_NUMC = { '〇': 0, '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '百': 100, '千': 1000, '万': 10000 };
  const JA_NATIVE = { 1: 'ひとつ', 2: 'ふたつ', 3: 'みっつ', 4: 'よっつ', 5: 'いつつ', 6: 'むっつ', 7: 'ななつ', 8: 'やっつ', 9: 'ここのつ' };
  const JA_DAYS = { 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
  const JA_TIME4 ={ 4: 'よ', 7: 'しち', 9: 'く' };
  const JA_CTR = {
    '本': ['ほん', 'p'], '杯': ['はい', 'p'], '匹': ['ひき', 'p'], '分': ['ふん', 'p'], '回': ['かい', 'k'], '個': ['こ', 'k'], '冊': ['さつ', 'k'],
    '課': ['か', 'k'], '歳': ['さい', 'k'], '頭': ['とう', 'k'], '週間': ['しゅうかん', 'k'], '階': ['かい', 'k', null, 'がい'], '軒': ['けん', 'k', null, 'げん'],
    '番線': ['ばんせん', ''], '番目': ['ばんめ', ''], '番': ['ばん', ''], '枚': ['まい', ''], '人': ['にん', '', { 4: 'よ' }], '台': ['だい', ''],
    '年': ['ねん', '', JA_TIME4], '時': ['じ', '', JA_TIME4], '月': ['がつ', '', { 4: 'し', 7: 'しち', 9: 'く' }], '円': ['えん', '', { 4: 'よ' }],
    '号': ['ごう', ''], '線': ['せん', ''], '度': ['ど', ''], '点': ['てん', ''], '倍': ['ばい', ''], '秒': ['びょう', ''], '目': ['め', ''],
  };
  const JA_P = { 'ほ': ['ぽ', 'ぼ'], 'は': ['ぱ', 'ば'], 'ひ': ['ぴ', 'び'], 'ふ': ['ぷ', 'ぶ'] };
  function jaNumVal(chs) {
    let total = 0, sec = 0, cur = 0;
    const pos = chs.length > 1 && chs.every(c => JA_NUMC[c] < 10);       // (二〇二四: place by place)
    for (const c of chs) {
      const d = JA_NUMC[c];
      if (pos) cur = cur * 10 + d;
      else if (d < 10) cur = cur * 10 + d;
      else if (d < 10000) { sec += (cur || 1) * d; cur = 0; }
      else { total += ((sec + cur) || 1) * d; sec = 0; cur = 0; }
    }
    return total + sec + cur;
  }
  // a number's kana; ctr = the counter after it ([reading, kind, …]) or null
  function jaNumKana(n, ctr) {
    if (n === 0) return JA_DIGIT[0];
    const o = n % 10, t = Math.floor(n / 10) % 10, h = Math.floor(n / 100) % 10, th = Math.floor(n / 1000) % 10, man = Math.floor(n / 10000);
    const kind = ctr ? ctr[1] : '', fun = !!ctr && ctr[0] === 'ふん';
    // does the last sound of the number take a っ before this counter? (1 6 8 10: いっぽん ろっぽん はっぽん じゅっぽん)
    const sok = !!ctr && !!kind && (o ? [1, 6, 8].includes(o) : t > 0);
    let s = '';
    if (man) s += (man === 1 ? 'いち' : jaNumKana(man, null)) + 'まん';
    if (th) s += th === 1 ? 'せん' : th === 3 ? 'さんぜん' : th === 8 ? 'はっせん' : JA_DIGIT[th] + 'せん';
    if (h) s += h === 1 ? 'ひゃく' : h === 3 ? 'さんびゃく' : h === 6 ? 'ろっぴゃく' : h === 8 ? 'はっぴゃく' : JA_DIGIT[h] + 'ひゃく';
    if (t) s += (t === 1 ? '' : JA_DIGIT[t]) + (!o && sok ? 'じゅっ' : 'じゅう');
    if (o) {
      const d = (ctr && ctr[2] && ctr[2][o]) || JA_DIGIT[o];
      s += sok && (o === 1 || o === 6 || o === 8) ? { 1: 'いっ', 6: 'ろっ', 8: 'はっ' }[o] : d;
    }
    if (!ctr) return s;
    let c = ctr[0];
    const voiced3 = o === 3 && !!kind;
    if (kind === 'p') {
      const f = c[0], row = JA_P[f];
      if (row && (sok || (fun && (o === 3 || o === 4)))) c = row[0] + c.slice(1);
      else if (row && o === 3 && !fun) c = row[1] + c.slice(1);
    } else if (voiced3 && ctr[3]) c = ctr[3];
    return s + c;
  }
  // at text[i] (ja): the reading of the numeral run that starts here, with a counter after it when there is one, or null
  // → { s, r, n }
  function jaNumberAt(ch, i) {
    let j = i;
    while (j < ch.length && JA_NUMC[ch[j]] !== undefined) j++;
    if (j === i) return null;
    const run = ch.slice(i, j), val = jaNumVal(run);
    if (run.length === 1 && val < 10 && ch[j] === 'つ' && JA_NATIVE[val]) return { s: run[0] + 'つ', r: JA_NATIVE[val], n: 2, ctr: true };
    if (ch[j] === '日' && val >= 2 && val <= 31) return { s: run.join('') + '日', r: JA_DAYS[val] || jaNumKana(val, null) + 'にち', n: run.length + 1, ctr: true };
    for (const len of [2, 1]) {
      const c = ch.slice(j, j + len).join(''), ctr = JA_CTR[c];
      if (!ctr || c.length !== len) continue;
      if (c === '人' && val > 0 && val <= 2) return null;                  // (ひとり, ふたり)
      return { s: run.join('') + c, r: jaNumKana(val, ctr), n: run.length + len, ctr: true };
    }
    return { s: run.join(''), r: jaNumKana(val, null), n: run.length };
  }
  // Han written without brackets (typed answers, a slip in the data): the longest dictionary words, else each character's
  // most common reading. ja keeps its kana as they are. → [{ s, r }] (r '' when nothing is known)
  // o.dict (ja): a number + counter that is also a word with another reading takes that reading (十分: じゅうぶん "enough", not
  // じゅっぷん "ten minutes"); same() tries it when the counter's reading doesn't match
  function lookup(text, l, o) {
    ensure();
    const W = D[l].words, ch = [...text], out = [];
    for (let i = 0; i < ch.length;) {
      let hit = null;
      if (l === 'ja') {
        const nb = jaNumberAt(ch, i);
        if (nb && nb.ctr && o && o.dict) {
          const e = W.get(nb.s), alt = e && Object.keys(e.rs).map(toHira).find(r => r !== nb.r);
          if (alt) { out.push({ s: nb.s, r: alt, n: nb.n }); i += nb.n; continue; }
        }
        if (nb) {
          // (a longer dictionary word that starts with the number still wins when no counter follows: 一緒, 三日月)
          let dict = null;
          if (!nb.ctr) for (let k = Math.min(10, ch.length - i); k > nb.n && !dict; k--) { const piece = ch.slice(i, i + k).join(''), e = W.get(piece); if (e) dict = true; }
          if (!dict) { out.push({ s: nb.s, r: nb.r, n: nb.n }); i += nb.n; continue; }
        }
      }
      for (let k = Math.min(10, ch.length - i); k >= 1 && !hit; k--) {
        const piece = ch.slice(i, i + k).join(''), e = W.get(piece);
        if (e && (k > 1 || isHan(piece) || l === 'zh')) hit = { s: piece, r: e.r, n: k };
      }
      if (!hit) hit = { s: ch[i], r: l === 'zh' ? topReading(ch[i]) : isKana(ch[i]) ? toHira(ch[i]) : '', n: 1 };
      out.push(hit); i += hit.n;
    }
    return out;
  }

  // ---------------------------------------------------------------- rendering: units → html, plain, len
  // A unit is what the typewriter shows at once and what a ruby sits on: { t, rt (the reading, or ''), fade, ch (the
  // characters it shows, for mastery), w (the woven word it belongs to), cjk, sp (a space before it), cost }.
  const LANGTAG = { zh: { chars: 'zh-Hans', roman: 'zh-Latn' }, ja: { chars: 'ja', roman: 'ja-Latn' } };
  const WA_WORDS = { 'こんにちは': 'konnichiwa', 'こんばんは': 'konbanwa', 'では': 'dewa', 'には': 'niwa', 'とは': 'towa', 'からは': 'karawa', 'までは': 'madewa' };
  // ja rōmaji, names: capitalized (the katakana names of CJK.md's table, and any word with an honorific after it), the
  // honorific joined with a hyphen (Rosa-san, Giru-san, Mori-sensei). Loanwords (フェリー, パン) stay lowercase. addNames()
  // takes more katakana names.
  const JA_NAMES = new Set(NAMES.ja.split(' ').filter(s => /^[ァ-ヿ]+$/.test(s))
    .concat('ニコ ビセンテ エレナ ギル カンデ ピオ パコ ロシオ ルチョ マイテ エフライン ルペ チェペ ルス リタ ルペ'.split(' ')));
  const HONORIFIC = new Set(['さん', 'くん', 'ちゃん', 'さま', '様', '先生', 'せんせい']);
  const addNames = list => { (Array.isArray(list) ? list : String(list || '').split(/\s+/)).forEach(s => { if (s) JA_NAMES.add(s); }); };
  // ja rōmaji, long vowels: うう / おう that cross where two words meet inside one reading stay two letters (湖 mizuumi, not
  // mizūmi). A short list: the reading → where it splits.
  const JA_SPLIT = { 'みずうみ': [2], 'あおうみ': [2], 'こうま': [1] };
  const splitAt = k => new Set(JA_SPLIT[k] || []);
  const SMALL = new Set([...'ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ']);
  const LETTER = /[a-zà-ÿāáǎēéěīíǐōóǒūúǔǖǘǚǜ]/i;
  function morae(s) {                      // kana → morae: きょ, って, ルー stay together
    const c = [...s], out = [];
    for (let i = 0; i < c.length; i++) {
      let m = c[i];
      if ((m === 'っ' || m === 'ッ') && i + 1 < c.length && !SMALL.has(c[i + 1]) && c[i + 1] !== 'ー') m += c[++i];
      while (i + 1 < c.length && (SMALL.has(c[i + 1]) || c[i + 1] === 'ー')) m += c[++i];
      out.push(m);
    }
    return out;
  }
  // Mimo's name in zh / ja (DESIGN.md 21.43, js/mimoname.js). Once you know enough of the language you give Mimo a name in it;
  // until then it's the sound-name 米莫 / ミモ for the default name, or the name typed at the hatching. UI.mimoCJ mirrors
  // G.state.mimoCJ: { zh: { src: '[小光|Xiǎo guāng]', m: 'Little Light', p: [[notation, gloss]], forms: ['小光', 'xiao guang'] },
  // ja: … } ({ keep: 1 }: you kept the sound-name). Every file that writes Mimo's name in a line of the language asks here.
  const MIMO_SOUND = { zh: '[米莫|Mǐ mò]', ja: 'ミモ' };
  const mimoOwn = l => { const x = typeof UI !== 'undefined' && UI.mimoCJ && UI.mimoCJ[l]; return x && x.src ? x : null; };
  // the name to write in a line of l, in the notation
  const mimoSrc = l => { const c = mimoOwn(l); if (c) return c.src; const n = (typeof UI !== 'undefined' && UI.mimoName) || 'Mimo'; return n === 'Mimo' && MIMO_SOUND[l] ? MIMO_SOUND[l] : n; };
  // every name Mimo answers to in l, in the notation: its own first (if you gave it one), then the sound-name (an old habit)
  const mimoNames = l => { const c = mimoOwn(l), a = c ? [c.src] : []; if (MIMO_SOUND[l] && !a.includes(MIMO_SOUND[l])) a.push(MIMO_SOUND[l]); return a; };
  // a line or a tip written with the sound-name, with Mimo's own name in its place (an example, «米莫打了红色的» → «小光打了红色的»,
  // a frame); o.plain: s is plain text (an English tip's «…»), so the name goes in as characters. No name of its own: s as it is.
  function mimoFix(s, l, o) {
    const c = mimoOwn(l); if (!c || typeof s !== 'string' || !MIMO_SOUND[l]) return s;
    const ch = surface(c.src, l);
    if (l === 'zh') return s.split(MIMO_SOUND.zh).join(c.src).split('米莫').join(ch);
    return s.split('ミモ').join(o && o.plain ? ch : c.src);
  }
  // a name the IME offers first for its reading, with what it means if no line has said (Mimo's: «xiaoguang» → 小光 “Little Light”)
  function addNamed(src, l, en) {
    if (!isCJK(l) || !src) return;
    addStr(src, l);
    const s = surface(src, l), e = D[l].words.get(s);
    if (e) e.n += 100;
    if (en && s && !D[l].en.has(s)) D[l].en.set(s, en);
  }
  // What you typed, with Mimo's own name in it turned into the sound-name the game's readers look for (米莫 / ミモ, or «mimo»
  // when it was typed in letters): battle orders, a name at the start of a request… A form in letters matches with or without
  // its tone marks and the spaces between its syllables (xiao guang: xiǎoguāng, Xiao Guang).
  const MIMO_V = { a: 'aāáǎà', e: 'eēéěè', i: 'iīíǐì', o: 'oōóǒò', u: 'uūúǔùüǖǘǚǜv' };
  const mimoRe = f => {
    const syl = String(f).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[\s\-]+/).filter(Boolean);
    const body = syl.map(x => [...x].map(ch => (MIMO_V[ch] ? `[${MIMO_V[ch]}]` : ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('')).join('[\\s\\-]*');
    return body ? new RegExp(`(?<![\\p{L}])${body}(?![\\p{L}])`, 'giu') : null;
  };
  function mimoCanon(text, l) {
    let t = String(text == null ? '' : text);
    const c = mimoOwn(l); if (!c || !MIMO_SOUND[l]) return t;
    const sound = l === 'zh' ? '米莫' : 'ミモ';
    for (const f of (c.forms || []).slice().sort((a, b) => b.length - a.length)) {
      if (!f) continue;
      if (/^[\p{Script=Latin}\s\-]+$/u.test(f)) { const re = mimoRe(f); if (re) t = t.replace(re, 'mimo'); }
      // (ja: a name in kanji only where it's a word of its own, not inside 三月 or 月曜日)
      else if (l === 'ja' && /^[\p{Script=Han}々]+$/u.test(f)) t = t.replace(new RegExp(`(?<![\\p{Script=Han}々])${f}(?![\\p{Script=Han}々])`, 'gu'), sound);
      else t = t.split(f).join(sound);
    }
    return t;
  }
  // a line's tokens with its slots ({w.key}, {w.key:pl}, {mimo}) filled in; a word slot's tokens carry w: { id, en }
  function expand(src, l, o) {
    const out = [];
    for (const t of parse(src, l)) {
      if (t.kind !== 'slot') { out.push(t); continue; }
      let s2 = null, w = null;
      if (t.slot === 'mimo') s2 = mimoSrc(l);
      else if (typeof LEX !== 'undefined' && LEX.item(t.slot)) {
        const it = LEX.item(t.slot);
        if (o.expose) LEX.expose(t.slot);
        s2 = (t.v === 'pl' && it.pl && it.pl[l]) || (t.v === 'f' && it.f && it.f[l]) || it[l] || it.en || t.slot;
        w = { id: t.slot, en: t.v === 'pl' ? (it.enPl || (it.en || '') + 's') : (it.en || '') };
      }
      if (s2 === null) { out.push({ kind: 'latin', s: t.s, sp: t.sp }); continue; }
      parse(s2, l).forEach((x, k) => out.push(Object.assign({}, x, { w, sp: k ? x.sp : t.sp })));
    }
    return out;
  }
  // ja: a word's segments with their hiragana [{ s, k, han }] (Han without a reading comes from the dictionary; o: lookup's)
  function jaSegs(t, o) {
    if (t.segs.every(g => g.r || !g.han)) return t.segs.map(g => ({ s: g.s, k: toHira(g.han ? g.r : g.s), han: g.han }));
    return lookup(t.s, 'ja', o).map(p => ({ s: p.s, k: p.r || '', han: [...p.s].some(isHan) }));
  }
  // zh: a word's characters with their syllables [{ s, r }] (a bracket whose count is off keeps its reading whole)
  function zhChars(t) {
    const out = [], each = (s, r) => { const c = [...s], sy = String(r || '').split(' '); if (sy.length === c.length) c.forEach((x, k) => out.push({ s: x, r: sy[k] })); else out.push({ s, r }); };
    for (const g of t.segs) {
      if (!g.han) out.push({ s: g.s, r: '' });
      else if (g.r) each(g.s, g.r);
      else lookup(g.s, 'zh').forEach(p => each(p.s, p.r));
    }
    return out;
  }
  function romanWord(t, l) {
    if (l === 'zh') { const syl = []; zhChars(t).forEach(c => syl.push(...(c.r ? c.r.split(' ') : [c.s]))); return pyJoin(syl); }
    if (t.part) return t.part;
    const segs = jaSegs(t), kana = segs.map(g => g.k || g.s).join(''), bounds = new Set();
    if (WA_WORDS[kana]) return WA_WORDS[kana];
    let n = 0; segs.forEach(g => { const k = g.k || g.s; if (n) bounds.add(n); for (const b of splitAt(k)) bounds.add(n + b); n += k.length; });
    return romaji(kana, { bounds });
  }
  // HEAR (js/hear.js: click a word, hear it): what a voice says for one word on its own. zh: its characters; ja: its kana
  // where it has kanji with a reading (a kanji read out of context can come out wrong: 今日 きょう, never こんにち), katakana as it
  // is, and a particle as it's said (は → わ). Every unit of a word shares one { say } (ws), so a click finds the whole word.
  const PART_SAY = { wa: 'わ', e: 'え', o: 'を' };
  function sayOf(t, l) {
    if (!t || !t.segs) return '';
    if (l !== 'ja') return t.s;
    if (t.part) return PART_SAY[t.part] || t.s;
    try { return jaSegs(t).map(g => (g.han ? g.k || g.s : g.s)).join('') || t.s; } catch (e) { return t.s; }
  }
  const Q_OPEN = /^[“「『«]$/, Q_CLOSE = /^[”」』»]$/;
  const NOCAP_JA = new Set(['って', 'と', 'に', 'が', 'を', 'の', 'も', 'は', 'へ', 'から', 'まで', 'より', 'ので', 'のに', 'とか']);
  function romanUnits(toks, l, o) {
    const U = [], sentences = o.cap !== false;          // (sentences start with a capital, in pinyin and rōmaji alike)
    let capNext = o.cap !== false, prevOpen = false;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      let text, closeP = false, openP = false, name = false;
      if (t.kind === 'punct') {
        text = asciiPunct(t.s); openP = OPENERS.includes(t.s[0]); closeP = !openP;
        // (～ in rōmaji: a range between two words or numbers keeps a space on each side, 月曜日 ～ 土曜日 «getsuyōbi ~ doyōbi»;
        // anywhere else it stands for a missing word, as in a pattern, and goes on the word after it: ～ から ～ まで «~kara ~made»;
        // at the end of a line it stays on the word before it)
        if (t.s === '～' || t.s === '〜') {
          const pv = toks[i - 1], nx = toks[i + 1], word = x => !!x && (x.kind === 'han' || x.kind === 'latin');
          // (after a ・ the ～ takes the space itself: a mark that reads as a space prints none of its own, see below; it had none at all,
          // «~mae ni~ato de»; 2026-12-23)
          if (word(pv) && word(nx)) { openP = false; closeP = false; } else if (nx && nx.kind !== 'punct') { openP = true; closeP = false; }
        }
        // (a · between items with a space on each side in the line keeps them, «[扫一扫|sǎo yi sǎo] · [对准|duì zhǔn]…» → «sǎoyisǎo ·
        // duìzhǔn», not «sǎoyisǎo· duìzhǔn»; final polish, 2026-12-11)
        if (t.s === '·' && t.sp) { openP = false; closeP = false; }
      }
      // (« » in a line of the language are its quotes too, as “ ” are: «de: «Jīntiān…!»», not «de: « jīntiān… ! »»; batch 5)
      else if (t.kind === 'latin') { text = t.s; closeP = /^[,.!?;:)\]…»]+$/.test(t.s); openP = /^[(\["“«¿¡]+$/.test(t.s); }
      else text = t.segs ? romanWord(t, l) : t.s;
      if (!text) continue;
      // (a quoted sentence starts with a capital, as a sentence does: «Shì wǒ qǐng tā de: "Jīntiān wǎnshang, nǐ yě shuō ba!"»; a word
      // or a phrase quoted stays small, «tā xiǎng shuō "dàjiā hǎo"», «"arigatō" to itta»; batch 5)
      if (sentences && openP && Q_OPEN.test(t.s)) {
        let k = i + 1, depth = 0;
        for (; k < toks.length; k++) { const x = toks[k]; if (x.kind !== 'punct' && x.kind !== 'latin') continue; if (Q_OPEN.test(x.s)) depth++; else if (Q_CLOSE.test(x.s) && depth-- === 0) break; }
        const pv = toks[k - 1];
        if (k < toks.length && k > i + 1 && pv && (pv.kind === 'punct' || pv.kind === 'latin') && /[。！？!?.]$/.test(pv.s)) capNext = true;
      }
      // (a mark that reads as a space, ・ between two names or words, «ねこまち・カフェ»: the word after it takes its one space, not two)
      if (t.kind === 'punct' && !text.trim()) { prevOpen = false; continue; }
      if (l === 'ja' && t.segs) {        // (names: Rosa-san, Mori-sensei)
        const last = U[U.length - 1], nx = toks[i + 1];
        if (HONORIFIC.has(t.s) && t.sp && last && last.name) { last.t += '-' + text; last.cost = last.t.length; if (last.ws) last.ws.say += sayOf(t, l); continue; }
        // (a particle is never a name: «ゼミ の 先生» is «zemi no sensei», not «Zemi No-sensei»)
        name = JA_NAMES.has(t.s) || (!HONORIFIC.has(t.s) && !NOCAP_JA.has(t.s) && !!nx && !!nx.segs && nx.sp && HONORIFIC.has(nx.s));
        if (name) text = text.replace(LETTER, c => c.toUpperCase());
      }
      // (zh: the plural 们 goes on its word, as pinyin writes it, where a line spaces it off: [孩子|hái zi] [们|men] «háizimen», like
      // [孩子们|hái zi men], not «háizi men»; batch 4)
      if (l === 'zh' && t.s === '们' && t.segs && U.length && toks[i - 1] && toks[i - 1].segs) { const last = U[U.length - 1]; last.t += text; last.cost = last.t.length; if (last.ws) last.ws.say += t.s; prevOpen = false; continue; }
      // (R3) a line that starts with a particle («って言った», «と言って») carries on from before: no capital (not «Tte itta»)
      if (capNext && l === 'ja' && t.segs && NOCAP_JA.has(t.s)) { capNext = false; }
      else if (capNext && !closeP && !openP && LETTER.test(text)) { text = text.replace(LETTER, c => c.toUpperCase()); capNext = false; }
      U.push({ t: text, rt: '', ch: [], w: t.w || null, cjk: false, sp: U.length > 0 && !closeP && !prevOpen, cost: text.length, name, ws: t.segs ? { say: sayOf(t, l), s: t.s } : null });
      prevOpen = openP;
      if (sentences && /[.!?]["”]?$/.test(text)) capNext = true;
    }
    return U;
  }
  function charUnits(toks, l, o) {
    const U = [], ruby = o.ruby === undefined ? true : o.ruby;
    const furi = k => ([...k].every(c => c === 'ー' || bare(c, l)) ? k : romaji(k, { bounds: splitAt(k) }));      // (furigana in kana once you read those kana bare)
    let ws = null;
    // (k: the reading as it is, for the reading checks: zh its syllable, ja a kanji's kana or the mora itself. q: the character a
    // check is asking for (quizSet): bare whatever the help says, and lit, wherever it's drawn while the check is open)
    const push = (t, reading, ch, w, k) => {
      const q = !!QZ && QZ.l === l && ch.some(c => QZ.set.has(c));
      const need = !q && (ruby === 'always' || (ruby && !ch.every(c => bare(c, l)))), fade = !!ruby && !need && !q && ch.some(c => fading(c, l));
      U.push({ t, rt: reading && (need || fade) ? reading : '', fade, ch, w: w || null, cjk: true, sp: false, cost: 2 * [...t].length, ws, k: k || '', q });
    };
    let prevLatin = false, prevTok = null;
    for (const t of toks) {
      const w = t.w || null;
      if (t.kind === 'latin') { U.push({ t: t.s, rt: '', ch: [], w, cjk: false, sp: prevLatin && !!t.sp, cost: t.s.length }); prevLatin = true; prevTok = t; continue; }
      prevLatin = false;
      if (t.kind === 'punct') { U.push({ t: t.s, rt: '', ch: [], w, cjk: true, sp: false, cost: 1 }); prevTok = t; continue; }
      if (!t.segs) continue;
      // (a spaced-off 们 is said with its word, as pinyin mode writes it: 孩子们, not 们 on its own)
      if (l === 'zh' && t.s === '们' && ws && prevTok && prevTok.segs) ws.say += t.s; else ws = { say: sayOf(t, l), s: t.s };
      prevTok = t;
      if (l === 'zh') { for (const c of zhChars(t)) push(c.s, c.r ? pyJoin(c.r.split(' ')) : '', [...c.s].filter(isHan), w, c.r || ''); continue; }
      const segs = jaSegs(t), wa = !!WA_WORDS[segs.map(g => g.k || g.s).join('')];      // (こんにちは: its は reads wa)
      segs.forEach((g, gi) => {
        if (g.han) { push(g.s, g.k ? furi(g.k) : '', [...g.s].filter(isHan), w, g.k || ''); return; }
        const ms = morae(g.s);
        ms.forEach((m, mi) => push(m, t.part || (wa && gi === segs.length - 1 && mi === ms.length - 1 && m === 'は' ? 'wa' : romaji(m)), [...m].filter(c => c !== 'ー'), w, m));
      });
    }
    return U;
  }
  const plainish = src => !hasCJK(src) && !/\{(mimo|[a-z]+\.[a-z0-9_]+)/i.test(String(src == null ? '' : src));
  function units(src, o = {}) {
    const l = o.lang || (isCJK(lang()) ? lang() : guess(String(src)) || 'zh'), m = o.mode || mode(l);
    if (o.register !== false) addSource(String(src), l);
    const toks = expand(src, l, o);
    return { l, m, U: m === 'chars' ? charUnits(toks, l, o) : romanUnits(toks, l, o) };
  }
  // HTML for the mode: <ruby> over characters you don't know yet (o.ruby 'always': over all of them, false: none), the
  // woven words of slots in <span class="w">, the whole in <span class="cjk …" lang="zh-Hans" …>. o.n reveals that much.
  // (a person's or a place's name in it, 布鲁诺, 磨坊镇: <span class="nm"> with how the name is built as its hover, js/names.js;
  // o.names: false for none. The playtest, 2026-12-23: «Bruno's name shows in Chinese but he calls himself Bruno»)
  // (WJ, after a ruby that ends a word, a name or the whole: a word joiner, drawn by index.html's «cjk-wj::after». Chrome lets a
  // reading wider than its character («zhōng» over 钟) hang over the text after it, but not over the tag a hover adds there
  // (.w:hover::after), so the word grew 5 px under the pointer, the line wrapped and jumped, and the tag came and went, nonstop.
  // With the joiner the reading never hangs over at a word's end, hovered or not. The user, 2026-12-29: «the same text line issue
  // still happens»)
  const WJ = '<cjk-wj></cjk-wj>';
  function html(src, o = {}) {
    if (plainish(src)) return escH(String(src == null ? '' : src).slice(0, o.n === undefined ? undefined : Math.max(0, o.n)));
    const { l, m, U } = units(src, o);
    let out = '', left = o.n === undefined ? Infinity : o.n, wOpen = null, nOpen = null, rubies = 0, lastR = false;
    const nmOn = o.names !== false && typeof NAMEBOOK !== 'undefined' && !!NAMEBOOK.tipOf;
    const shut = () => { out += (lastR ? WJ : '') + '</span>'; lastR = false; };
    for (const u of U) {
      if (left <= 0) break;
      if (u.w !== wOpen && wOpen) { shut(); wOpen = null; }
      let nw = null;
      if (nmOn && !u.w && u.ws) { if (u.ws.nm === undefined) u.ws.nm = NAMEBOOK.tipOf(u.ws.s, l) || ''; if (u.ws.nm) nw = u.ws; }
      if (nOpen && nw !== nOpen) { shut(); nOpen = null; }
      if (u.sp) { out += ' '; lastR = false; if (--left <= 0) break; }
      if (u.w && u.w !== wOpen) { out += `<span class="w" data-en="${escH(u.w.en)}">`; wOpen = u.w; }
      if (nw && nw !== nOpen) { out += `<span class="nm" data-en="${escH(nw.nm)}">`; nOpen = nw; }
      const vis = u.cjk ? u.t : u.t.slice(0, Math.max(0, left));
      left -= u.cost;
      let body = escH(vis);
      lastR = !!(u.rt && vis === u.t);
      if (lastR) { body = `<ruby>${body}<rt${u.fade ? ' class="cjk-fade"' : ''}>${escH(u.rt)}</rt></ruby>`; rubies++; }
      if (u.q) body = `<span class="cjk-q">${body}</span>`;          // (the character a reading check asks for: lit)
      out += body;
    }
    if (wOpen) shut();
    if (nOpen) shut();
    return `<span class="cjk cjk-${l} cjk-${m}${rubies ? ' cjk-ruby' : ''}${o.cls ? ' ' + o.cls : ''}" lang="${LANGTAG[l][m]}" data-k="${keep(src)}">${out}${lastR ? WJ : ''}</span>`;
  }
  // (HEAR: the last 800 lines html() drew, by number; the same line keeps its number)
  const KEPT = new Map(), KEPT_K = new Map();
  let keptN = 0;
  function keep(src) {
    src = String(src == null ? '' : src);
    let k = KEPT_K.get(src);
    if (k !== undefined) { KEPT.delete(k); KEPT.set(k, src); return k; }
    k = ++keptN; KEPT.set(k, src); KEPT_K.set(src, k);
    if (KEPT.size > 800) { const [k0, s0] = KEPT.entries().next().value; KEPT.delete(k0); KEPT_K.delete(s0); }
    return k;
  }
  const kept = k => KEPT.get(+k);
  // The word at a visible offset of a line as html() drew it (o: { lang, mode }; ruby text doesn't count, the spaces between
  // words do). → { say, from, to, id } or null: say what a voice reads (sayOf; a woven word, a slot's, whole), from / to the
  // visible offsets it covers, id the woven word's LEX id.
  function wordAt(src, o, at) {
    const { l, U } = units(src, Object.assign({}, o, { register: false, expose: false }));
    const start = [];
    let pos = 0, hit = -1;
    for (let i = 0; i < U.length; i++) {
      if (U[i].sp) pos++;
      start[i] = pos;
      if (hit < 0 && at >= pos && at < pos + U[i].t.length) hit = i;
      pos += U[i].t.length;
    }
    if (hit < 0) return null;
    const u = U[hit], same = u.w ? (x => x.w === u.w) : u.ws ? (x => x.ws === u.ws) : null;
    if (!same) return null;
    let a = hit, b = hit;
    while (a > 0 && same(U[a - 1])) a--;
    while (b < U.length - 1 && same(U[b + 1])) b++;
    const said = [];
    for (let i = a; i <= b; i++) if (U[i].ws && said[said.length - 1] !== U[i].ws) said.push(U[i].ws);
    const say = said.map(x => x.say).join('');
    if (!say) return null;
    const nth = nthOf(U);
    return { say, from: start[a], to: start[b] + U[b].t.length, l, id: u.w ? u.w.id : null, segs: said.map(x => ({ s: x.s, n: nth.get(x) })) };
  }
  // (each word of a line, ws, by how many words with the same characters came before it: the same word in either mode)
  function nthOf(U) {
    const seen = new Map(), nth = new Map();
    for (const u of U) if (u.ws && !nth.has(u.ws)) { const k = seen.get(u.ws.s) || 0; nth.set(u.ws, k); seen.set(u.ws.s, k + 1); }
    return nth;
  }
  // HEAR's peek: the word at a visible offset of a line in character mode, when some of its characters show bare (the
  // reading help). → { s (its characters), r (how it reads: pinyin; kana and rōmaji), en (what it means, when the game
  // knows), ch (its characters, for peek()), from, to, l } or null
  function peekAt(src, o, at) {
    const w = wordAt(src, o, at);
    if (!w || (o.mode || mode(w.l)) !== 'chars') return null;
    const { l, U } = units(src, Object.assign({}, o, { mode: 'chars', ruby: 'always', register: false, expose: false }));
    let pos = 0, s = '', en = '';
    const ch = [], rts = [];
    for (const u of U) {
      if (u.sp) pos++;
      const a = pos;
      pos += u.t.length;
      if (pos <= w.from || a >= w.to || !u.cjk) continue;
      s += u.t; ch.push(...u.ch);
      if (u.rt) rts.push(u.rt);
      if (!en && u.w && u.w.en) en = u.w.en;
    }
    if (!ch.length || !ch.some(c => bare(c, l))) return null;
    ensure();
    const r = l === 'zh' ? pyJoin(rts.join(' ').split(/\s+/).filter(Boolean))
      : ([...s].some(isHan) ? toHira(w.say) + ' · ' : '') + romaji(toHira(w.say));
    return { s, r, en: en || D[l].en.get(s) || '', ch, from: w.from, to: w.to, l };
  }
  // HEAR's click (the user, 2026-12-28: «ALWAYS allow me to click on character to hear pronunciation and see english
  // translation»): the word at a visible offset of a line in either mode, its characters bare or not, or (o.whole) every word
  // of the line. → { s (its characters), r (how it reads), en (what it means: the woven word's English, the game's own, else
  // the dictionary pack's), ch, from, to, l } or null. In pinyin / rōmaji mode the same word is found among the characters by
  // its characters and how many came before it (nthOf).
  function lookAt(src, o, at) {
    const w = o.whole ? null : wordAt(src, o, at);
    if (!o.whole && !w) return null;
    const m = o.mode || mode((w && w.l) || o.lang || lang());
    const { l, U } = units(src, Object.assign({}, o, { mode: 'chars', ruby: 'always', register: false, expose: false }));
    const want = w && m !== 'chars' ? new Set(w.segs.map(x => x.s + '\u0001' + x.n)) : null, nth = want ? nthOf(U) : null;
    let pos = 0, s = '', en = '';
    const ch = [], rts = [];
    for (const u of U) {
      if (u.sp) pos++;
      const a = pos;
      pos += u.t.length;
      if (!u.cjk || !u.ws) continue;
      if (want ? !want.has(u.ws.s + '\u0001' + nth.get(u.ws)) : w && (pos <= w.from || a >= w.to)) continue;
      s += u.t; ch.push(...u.ch);
      if (u.rt) rts.push(u.rt);
      if (!en && u.w && u.w.en) en = u.w.en;
    }
    if (!s) return null;
    ensure();
    const say = w ? w.say : U.filter((u, i) => u.ws && (i === 0 || U[i - 1].ws !== u.ws)).map(u => u.ws.say).join('');
    const r = l === 'zh' ? pyJoin(rts.join(' ').split(/\s+/).filter(Boolean))
      : ([...s].some(isHan) ? toHira(say) + ' · ' : '') + romaji(toHira(say));
    if (!en) en = D[l].en.get(s) || '';
    if (!en && typeof DICT !== 'undefined' && DICT.lang === l && DICT.gloss) { try { const g = DICT.gloss(s); if (g && g.en) en = g.en; } catch (e) { /* (no pack) */ } }
    return { s, r, en, ch, from: w ? w.from : 0, to: w ? w.to : pos, l, say };
  }
  function plain(src, o = {}) {
    if (plainish(src)) return String(src == null ? '' : src);
    return units(src, Object.assign({ ruby: false }, o)).U.map(u => (u.sp ? ' ' : '') + u.t).join('');
  }
  const len = (src, o = {}) => (plainish(src) ? String(src == null ? '' : src).length : units(src, Object.assign({ ruby: false }, o)).U.reduce((a, u) => a + u.cost + (u.sp ? 1 : 0), 0));
  const roman = (src, o = {}) => plain(src, Object.assign({}, o, { mode: 'roman' }));
  const chars = (src, o = {}) => plain(src, Object.assign({}, o, { mode: 'chars' }));

  // English with words in it written plainly, without brackets (a gloss «kind, sort (三样: three kinds)», a note «服 is “to
  // give in to”»), as the mode shows it: in pinyin / rōmaji mode each run of characters, kana and their punctuation reads word
  // by word («sān yàng», «ni kurabete»), in character mode the text stays as it is. The words and their readings in context are
  // the dictionary pack's (DICT: 葡萄 pú tao, 来ない こない, 与えないで あたえないで), else this module's. A character nothing can
  // read stays as it is. 2026-12-09 (the leftovers of 21.36)
  const EN_SPACED = /([\u3005-\u3007\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]) +(?=[\u3001\u3002\u300d\u300f\uff01\uff09\uff0c\uff1a\uff1b\uff1f])/g;
  const EN_RUN = /[\u3001-\u3003\u3005-\u3007\u3008-\u3011\u301c\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff01\uff08\uff09\uff0c\uff1a\uff1b\uff1f\uff5e]+/g;
  const EN_WORDY = /[\u3005-\u3007\u3040-\u30fa\u30fc-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
  const enMemo = new Map();
  // (a run with its ellipses, «要是…，就会…», «…的时候», for a reading given beside it: said once too; batch 4)
  const EN_RUN_X = EN_RUN.source.replace('[', '[\\u2026');
  const EN_RUN_PAREN = new RegExp(`(${EN_RUN_X})(\\s*\\(([^()]+)\\))`, 'g');
  // (a word and its reading side by side in the English, «打架, dǎjià: to fight», «he meant 大家 dàjiā», «親切 しんせつ»: in pinyin /
  // rōmaji mode the reading is said once, «dǎjià: to fight»; final polish, 2026-12-11)
  const EN_RUN_SAID = new RegExp(`(${EN_RUN_X})(,?[ \\u00a0]+)(${EN_RUN_X}|[A-Za-z\\u00c0-\\u024f\\u1e00-\\u1eff\\u0300-\\u036f'’]+)`, 'g');
  // (a wave dash or an ellipsis on one side only is the same word, «〜つもり (tsumori)» → «~tsumori», «〜ました, mashita» → «~mashita»; batch 4)
  const enSame = (a, b) => { const n = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s'’~〜～…,，、.。-]/g, ''); return !!n(a) && n(a) === n(b); };
  const notaOf = (s, r) => (r && r !== s && [...s].some(isHan) ? `[${s}|${r}]` : s);
  const ZH_LIGHT = new Set([...'的了吗呢吧啊么着过们得地子']), TONED = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
  // (zh: a character standing alone that the pack only knows from a word with a light tone, 服 from 衣服 «fu»: its toned reading)
  const toned = c => { const e = D.zh.chars.get(c); let b = '', n = 0; if (e) for (const k in e) if (TONED.test(k) && e[k] > n) { n = e[k]; b = k; } return b; };
  // readRun(run, l): characters written plainly → the notation, word by word ('に比べて' → 'に [比|くら]べて', '三样' → '[三|sān] [样|yàng]').
  // Where the game's own text has a longer word than the pack's, the game's wins: its names and its readings ([晚霞镇|Wǎn xiá zhèn],
  // [夜市|よいち], not 夜 + 市 よる いち)
  const JA_TEIRU = /([てで])(い(?:ます|ません|ました|ませんでした|る|ない|なかった|た|て))$/, JA_DESU = /^(.+?)(です|でした|でしょう)$/;
  function readRun(run, l) {
    const segN = g => {
      const c = [...g.s];
      if (l !== 'zh' || !g.r || g.r.split(' ').length === c.length) return notaOf(g.s, g.r);
      return c.map(x => notaOf(x, topReading(x))).join(' ');      // (a reading that doesn't fit the word: each character's own)
    };
    const own = t => lookup(t, l).map(segN).join(l === 'zh' ? ' ' : '');
    // (zh: a character outside any word the pack knows takes its toned reading, where the pack or the game's own count would give
    // the light one a word gave it: 服 «fú», not «fu»; 明友 (a misspelling of 朋友) «míng yǒu», not «míng you». The light particles
    // keep theirs. 2026-12-09)
    const retone = s => (l === 'zh' ? s.replace(/\[([^\]|])\|([a-zü]+)\]/g, (m0, c) => { const t = !ZH_LIGHT.has(c) && toned(c); return t ? `[${c}|${t}]` : m0; }) : s);
    let P = null, W = null;
    if (typeof DICT !== 'undefined' && DICT.pack) { try { P = DICT.pack(l); if (P && P.analyze) W = P.analyze(run).words; } catch (e) { W = null; } }
    if (!W) return retone(own(run));
    const fromW = w => {
      if (!w.src || !/\[/.test(w.src)) return own(w.t);
      if (l === 'zh' && !w.id) return retone(w.src);
      // (ja: an adverb's に and a な-adjective's な stand apart, as the lines write them: 最後 に, 妙 な; 大きな stays one word)
      if (l === 'ja' && /[にな]$/.test(w.t) && w.t.length > 1 && P.entries && P.entries.has('ja:' + w.t.slice(0, -1))) return w.src.replace(/([にな])$/, ' $1');
      return w.src;
    };
    const ch = [...run], WD = D[l].words;
    let out = [];
    if (ch.length !== run.length) out = W.map(fromW);      // (a character outside the BMP: the pack's offsets are its own)
    else {
      const at = new Map(W.map(w => [w.s, w]));
      for (let i = 0; i < ch.length;) {
        const w = at.get(i), wl = w ? w.e - w.s : 0;
        let g = null;
        for (let k = Math.min(10, ch.length - i); k > Math.max(1, wl) && !g; k--) { const piece = ch.slice(i, i + k).join(''), e = WD.get(piece); if (e) g = { s: piece, r: e.r, n: k }; }
        if (g) { out.push(segN(g)); i += g.n; continue; }
        if (w && wl > 0) { out.push(fromW(w)); i = w.e; continue; }
        out.push(retone(own(ch[i]))); i++;
      }
    }
    if (l === 'ja') {
      // (a grammar fragment after 〜 is where the pack guesses worst: «〜ませんか» ま + せん, «〜たことが» たこ + と; a て-form + いる
      // is one word to the pack but two in the lines, 洗って います; です stands apart, いい です; ありました + ら is one word)
      out = out.flatMap(t => { const x = t.replace(JA_TEIRU, '$1 $2'), d = JA_DESU.exec(x); return (d && !/\|[^\]]*$/.test(d[1]) ? `${d[1]} ${d[2]}` : x).split(' '); });
      for (let i = 0; i < out.length; i++) {
        const a = out[i], b = out[i + 1], c = out[i + 2];
        if (a === 'ま' && b === 'せん') out.splice(i, 2, 'ません');
        else if (a === 'ばい' && b === 'い') out.splice(i, 2, 'ば', 'いい');
        else if (a === 'たこ' && b === 'と') out.splice(i, 2, 'た', 'こと');
        else if (a === 'なん' && b === 'て') out.splice(i, 2, 'なんて');
        else if (a === 'わた' && b === 'くし') out.splice(i, 2, 'わたくし');
        else if (a === 'いた' && /^し(ます|ました|ません)$/.test(b)) out.splice(i, 2, a + b);
        else if (a === 'く' && b === 'て' && c === 'も') out.splice(i, 3, 'くても');
        else if ((b === 'ら' || b === 'り') && /[ただ]$/.test(a)) out.splice(i, 2, a + b);
        else if (/^[〜～]$/.test(a) && b === '[方|ほう]') out[i + 1] = '[方|かた]';
      }
    }
    return out.join(' ');
  }
  const enRun = (run, l) => (EN_WORDY.test(run) ? plain(readRun(run, l), { lang: l, mode: 'roman', cap: false, register: false }) : asciiPunct(run));
  // a reading given in the English («[盾|たて]», «[噛まれました|かまれました]», «[趋向补语|qū xiàng bǔ yǔ]»): character mode shows the
  // characters; in pinyin / rōmaji mode the reader learns the word and reads it where it stands, with the rest of its run. A word of
  // the other language (a note with both, zh «[我|wǒ] [叫|jiào]» in a Japanese game) is read in its own.
  const EN_NOTE = /\[([^\]|]+)\|([^\]]+)\]/g;
  function enNote(m, b, r, l) {
    if (mode(l) === 'chars') return b;
    const tl = /[\u3040-\u30ff]/.test(r) ? 'ja' : 'zh';
    if (tl === l) { addWord(l, b, l === 'ja' ? r.replace(/\s+/g, '') : r.trim()); return b; }
    try { return plain(m, { lang: tl, mode: 'roman', cap: false, register: false }); } catch (e) { return r; }
  }
  // a quoted phrase with readings, «[我|wǒ] [叫|jiào]…», «お[大事|だいじ] に なさって ください»: read whole in its own language (plain:
  // no spaces between characters, words apart in pinyin / rōmaji, a capital to start), the language its readings' (kana: ja). The
  // game's own language in the game's mode; the other one in pinyin / rōmaji in the romanized mode (in characters in the character
  // mode); both in pinyin / rōmaji in an es / pt / de game (the house quests' notes give every language's way: «zh «我叫…», ja «…です»»
  // read «我sake…» in a Japanese game; final polish, 2026-12-11)
  const EN_QNOTE = /«([^«»]*\[[^\]|]+\|[^\]]+\][^«»]*)»/g;
  // (the same in 「…」, 『…』 or “…”, a sign or a note quoted in the English, «says 「[禁止|jìn zhǐ] [游泳|yóu yǒng]」»: one quoted sentence,
  // «says “Jìnzhǐ yóuyǒng”», its spaces inside dropped; the corner brackets kept in character mode. Final polish, 2026-12-11)
  // (character mode: a run of the notation in the English, «[每|měi] [年|nián] [七月|qī yuè] ， [水|shuǐ] …: every July…», is written the
  // way characters are, no spaces between its words: «每年七月，水…»; before, each word's characters came out with the notation's
  // spaces between them. Final polish, 2026-12-11)
  const EN_TOK = '\\[[^\\]|]+\\|[^\\]]+\\]|[\\u3001-\\u3003\\u3005-\\u3007\\u3008-\\u3011\\u301c\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\uff01\\uff08\\uff09\\uff0c\\uff1a\\uff1b\\uff1f\\uff5e…]+';
  const EN_NRUN = new RegExp(`(?:${EN_TOK})(?: +(?:${EN_TOK}))*`, 'g');
  // (and a run written plainly with its words spaced, «Ask nicely: «帰って ください»», the same: «帰ってください», as the line itself
  // shows it; a list in the English keeps its marks, «ひとつ、ふたつ», «玉, 金». Final polish, 2026-12-11)
  const EN_CJ_SP = /[\u3005-\u3007\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\]] +[\[\u3001-\u3003\u3005-\u3007\u3008-\u3011\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff01\uff1f…]/;
  const enCharsRun = (run, l) => {
    const noted = /\[[^\]|]+\|/.test(run);
    if (!noted && !/ /.test(run)) return run;
    const tl = noted ? (/\|[^\]]*[\u3040-\u30ff]/.test(run) ? 'ja' : /\|[^\]]*[A-Za-z\u00c0-\u024f]/.test(run) ? 'zh' : l) : (/[\u3040-\u30ff]/.test(run) ? 'ja' : l);
    try { return plain(run, { lang: tl, mode: 'chars', cap: false, register: false }); } catch (e) { return run; }
  };
  const EN_QNOTE2 = /([「『“])([^「」『』“”«»]*\[[^\]|]+\|[^\]]+\][^「」『』“”«»]*)([」』”])/g;
  const enQuote2 = (m, o, inner, c, l, start) => { const md = isCJK(l) && mode(l) === 'chars' ? 'chars' : 'roman', q = enQuote(m, inner.trim(), l, start); return q === m ? m : (md === 'chars' ? o : '“') + q.slice(1, -1) + (md === 'chars' ? c : '”'); };
  // (a quote that's one word named in the English, «[帰|かえ]れ», «[谢谢|xiè xie]», stays in small letters, «kaere», «xièxie»; one with
  // more words or its own marks, «[不|bù] ，», «[我|wǒ] [叫|jiào] …», is said, so it starts with a capital. Final polish, 2026-12-11)
  const qCap = inner => !/^\s*(…|\.\.\.|〜|～)/.test(inner) && (/\s/.test(inner.replace(/\[[^\]]*\]/g, 'X').trim()) || /[。！？，、!?,]/.test(inner));
  // (a quote that starts a sentence of the English takes a capital too, «[谢谢|xiè xie]» means thanks → «Xièxie» means…)
  const sentStart = (all, at) => { const b = String(all).slice(0, at); return /(^|[.!?]\s+)$/.test(b) && !/\b(e\.g|i\.e|etc|vs|cf|Mr|Mrs|Ms|Dr|St)\.\s+$/i.test(b); };
  function enQuote(m, inner, l, start) {
    const rs = [...inner.matchAll(EN_NOTE)];
    const tl = rs.some(t => /[\u3040-\u30ff]/.test(t[2])) || /[\u3040-\u30ff]/.test(inner.replace(EN_NOTE, '')) ? 'ja' : 'zh';
    const md = isCJK(l) && mode(l) === 'chars' ? 'chars' : 'roman';
    try {
      if (tl === l && md === 'roman') for (const t of rs) addWord(l, t[1], l === 'ja' ? t[2].replace(/\s+/g, '') : t[2].trim());
      return '«' + plain(inner, { lang: tl, mode: md, register: false, cap: qCap(inner) || (!!start && !/^\s*(…|\.\.\.|〜|～)/.test(inner)) }) + '»';
    } catch (e) { return m; }
  }
  // (a quote of kana alone, «…です», «おめでとう ！»: Japanese wherever it stands, so rōmaji in a Chinese game's pinyin mode and in an
  // es / pt / de game; a Japanese game's own reader reads it in its run, words apart)
  const EN_QKANA = /«([^«»\u3400-\u4dbf\u4e00-\u9fff\[]*[\u3040-\u30ff][^«»\u3400-\u4dbf\u4e00-\u9fff\[]*)»/g;
  const kanaQuote = (m, inner, at, all) => { try { return '«' + plain(inner, { lang: 'ja', mode: 'roman', register: false, cap: qCap(inner) || (typeof at === 'number' && sentStart(all, at) && !/^\s*(…|\.\.\.|〜|～)/.test(inner)) }) + '»'; } catch (e) { return m; } };
  const KANA = /[\u3040-\u30ff]/;
  function enText(s, l) {
    let src = String(s == null ? '' : s);
    l = l || lang();
    const noted = src.indexOf('|') >= 0 && /\[[^\]|]+\|[^\]]+\]/.test(src);
    if (!isCJK(l)) {
      if (noted) src = src.replace(EN_QNOTE, (m, inner, at, all) => enQuote(m, inner, l, sentStart(all, at))).replace(EN_QNOTE2, (m, o, inner, c, at, all) => enQuote2(m, o, inner, c, l, sentStart(all, at))).replace(EN_NOTE, (m, b, r) => { try { return plain(m, { lang: KANA.test(r) ? 'ja' : 'zh', mode: 'roman', cap: false, register: false }); } catch (e) { return r; } });
      return KANA.test(src) ? src.replace(EN_QKANA, kanaQuote) : src;
    }
    if (noted) {
      if (mode(l) !== 'chars') ensure();
      src = src.replace(EN_QNOTE, (m, inner, at, all) => enQuote(m, inner, l, sentStart(all, at))).replace(EN_QNOTE2, (m, o, inner, c, at, all) => enQuote2(m, o, inner, c, l, sentStart(all, at)));
      if (mode(l) === 'chars') src = src.replace(EN_NRUN, run => enCharsRun(run, l));
      src = src.replace(EN_NOTE, (m, b, r) => enNote(m, b, r, l));
    } else if (mode(l) === 'chars' && EN_CJ_SP.test(src)) src = src.replace(EN_NRUN, run => enCharsRun(run, l));
    if (l === 'zh' && mode(l) !== 'chars' && KANA.test(src)) src = src.replace(EN_QKANA, kanaQuote);
    if (mode(l) === 'chars' || !EN_WORDY.test(src)) return src;
    ensure();
    const k = `${l}${D[l].words.size}\u0001${src}`;
    if (enMemo.has(k)) return enMemo.get(k);
    let out = src;
    // (no spaces around a run in the English, as characters are written: «自从(他)来到…» → «zìcóng (tā) láidào…»; a quoted sentence
    // starts with a capital: «我们轮流选。» → «Wǒmen lúnliú xuǎn.», and so does a run that starts a sentence of the English: «I never
    // corrected it. 明友 is lovely too» → «… Míng yǒu is lovely too», and a whole quote, «Say «不，» and…» → «Say «Bù,» and…» (not after «e.g.» and the like; the English's own first word,
    // a gloss's head, stays as written: «mántou: plain steamed buns»))
    try {
      // (a reading the English already gives right after the word, «同人誌 (dōjinshi)», or in kana, «一等 (いっとう)»: said once, «dōjinshi»)
      // (a mark the line spaces off, «りんご は いくら です か ？», «ほな 、 また な», goes on the word before it, as the lines in the
      // notation read: «ringo wa ikura desu ka?», not «ka ?»; final polish, 2026-12-11)
      // (and a word in kanji with its reading in kana after it, «等 (とう)»: the reading given is the one said, «tō»; a word written with
      // a wave dash, «〜 て も いい», takes it without a space, «~te mo ii». Final polish, 2026-12-11)
      const s1 = src.replace(EN_SPACED, '$1').replace(/([〜～]) +(?=[\u3005-\u3007\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff])/g, '$1')
        .replace(EN_RUN_PAREN, (m0, run, paren, inner) => {
          if (!EN_WORDY.test(run)) return m0;
          if (l === 'ja' && /[\u3400-\u4dbf\u4e00-\u9fff]/.test(run) && /^[\u3040-\u30ff]+$/.test(inner.trim())) return inner.trim();
          const lat = /[A-Za-z]/.test(inner);
          if (!enSame(enRun(run, l), EN_WORDY.test(inner) && !lat ? enRun(inner, l) : inner)) return m0;
          // (ja: the reading the English gives is the one said, its words as it divides them, «〜てくれませんか (te kuremasen ka)» →
          // «~te kuremasen ka»: the reader's own guess divides a grammar piece worse, «kuremasenka», «ta i»; batch 4)
          return l === 'ja' && lat ? (/^[〜～]/.test(run) && !/^[~〜～-]/.test(inner.trim()) ? '~' : '') + inner.trim() : run;
        })
        .replace(EN_RUN_SAID, (m0, run, sep, said) => {
          if (!(EN_WORDY.test(run) && enSame(enRun(run, l), EN_WORDY.test(said) ? enRun(said, l) : said))) return m0;
          return l === 'ja' && !EN_WORDY.test(said) && /[A-Za-z]/.test(said) ? (/^[〜～]/.test(run) && !/^[~〜～-]/.test(said) ? '~' : '') + said : run;
        });
      out = s1.replace(EN_RUN, (run, at) => {
        let r = enRun(run, l);
        // (a comma before an ellipsis keeps its space, «もし…たら、…でしょう» → «moshi…tara, …deshō», not «tara,…deshō»; batch 4)
        const gap = /[,;:]$/.test(r) && s1[at + run.length] === '…' ? ' ' : '';
        if (!EN_WORDY.test(run)) return r + gap;
        const before = s1.slice(0, at);
        // (a quote all in the language that's said, a phrase or a sentence, starts with a capital, «帰って ください» → «Kaette kudasai»,
        // as a quote in the notation does; one word named in the English, «を», «帰れ», stays small, «o», «kaere», and so does a list,
        // «これ / それ», or a quote that starts with «〜» or «…». Final polish, 2026-12-11)
        const after = s1.slice(at + run.length), qEnd = after.search(/[»”"’]/);
        const rest = qEnd >= 0 ? after.slice(0, qEnd) : null;
        const wholeQ = /[«“"‘]\s*$/.test(before) && !/^[…〜～]/.test(run) && (/[。！？，、]/.test(run) || (rest !== null && !/[A-Za-z\/]/.test(rest) && EN_WORDY.test(rest)));
        // (and a quoted word that starts a sentence of the English, «帰れ» is a rude order → «Kaere» is…)
        const startQ = /(^|[.!?]\s+)[«“"‘]\s*$/.test(before) && !/\b(e\.g|i\.e|etc|vs|cf|Mr|Mrs|Ms|Dr|St)\.\s+[«“"‘]\s*$/i.test(before);
        if (wholeQ || startQ || (/[.!?]\s+$/.test(before) && !/\b(e\.g|i\.e|etc|vs|cf|Mr|Mrs|Ms|Dr|St)\.\s+$/i.test(before))) r = r.replace(/\p{L}/u, c => c.toUpperCase());
        // (a run that starts with its punctuation, «不是 A，而是 B», takes no space before it: «bùshì A, érshì B»; final polish)
        return (/[)\]\w]/.test(s1[at - 1] || ' ') && !/^[,.!?;:…)]/.test(r) ? ' ' : '') + r + (/[(\[\w]/.test(s1[at + run.length] || ' ') ? ' ' : gap);
      });
    } catch (e) { out = src; }
    if (enMemo.size > 3000) enMemo.clear();
    enMemo.set(k, out);
    return out;
  }

  // ---------------------------------------------------------------- typed answers
  // canon(text, l): the key answers are compared by (a key, not for showing). zh: toneless pinyin (ü = v = u), no spaces or
  // punctuation, tone digits dropped, characters through the dictionary. ja: rōmaji the same way: kana and katakana alike,
  // kanji through the dictionary, Hepburn = wāpuro (shi/si, tsu/tu, chi/ti, fu/hu, ji/zi, o/wo), long vowels collapsed
  // (ō = ou = oo = oh = o), へ / を = e / o wherever they are, and は = «wa» as the particle but «ha» inside a word (2026-12-02:
  // 晴れた is «hareta», はず «hazu», 今日は «kyowa»; the particle typed «ha» (wāpuro) is still «wa»: see haRun).
  //   o.loose: the old key, every は «wa» (what same / similar / contains compare: a は read either way still matches)
  //   o.dict: a number + counter that's also a word reads as the word (十分 じゅうぶん; lookup)
  // canonLoose(text, l) = canon(text, l, { loose: true }).
  const defLang = text => (isCJK(lang()) ? lang() : guess(String(text == null ? '' : text)) || 'zh');
  // (o.ext: ティ / ディ / トゥ / ドゥ as ち / ぢ / つ / づ, the kana wāpuro «ti», «di», «tu», «du» type: «mirukutii» is ミルクティー)
  // Only when the expected word has one and the typed text is rōmaji with a «ti» / «di» / «tu» / «du» in it (extTyped): «chi»,
  // «tsu» or kana typed ち are still not ティ / トゥ, and ちいさい «tiisai» is still ち.
  const extK = k => String(k).replace(/てぃ/g, 'ち').replace(/でぃ/g, 'ぢ').replace(/とぅ/g, 'つ').replace(/どぅ/g, 'づ');
  const EXT_RE = /[てで]ぃ|[とど]ぅ|[テデ]ィ|[トド]ゥ/;
  const extTyped = (typed, exp) => EXT_RE.test(String(exp == null ? '' : exp)) && /[td][iu]/i.test(String(typed == null ? '' : typed));
  function canonKana(h, o) {
    let loose = toHira(h);
    if (o && o.ext) loose = extK(loose);
    if (!(o && o.ha)) loose = loose.replace(/は/g, 'わ');          // (o.ha: the caller already turned each particle は into わ)
    loose = loose.replace(/へ/g, 'え').replace(/を/g, 'お').replace(/ぢ/g, 'じ').replace(/づ/g, 'ず');
    const r = romaji(loose, { flat: true }).toLowerCase();
    // (o.long: long vowels kept, written double, ou = oo: いい «ii», そう «soo»; for a short fragment, where folding would leave «i»)
    if (o && o.long) return r.replace(/ou/g, 'oo').replace(/[^a-z]/g, '');
    return r.replace(/ou/g, 'o').replace(/([aiueo])\1+/g, '$1').replace(/[^a-z]/g, '');
  }
  function canon(text, l, o) {
    l = l || defLang(text);
    const toks = expand(String(text == null ? '' : text), l, {});
    if (l === 'zh') {
      let out = '';
      for (const t of toks) {
        if (t.segs) zhChars(t).forEach(c => { out += toneless(c.r || ''); });
        else if (t.kind === 'latin') out += toneless(t.s);
      }
      return out;
    }
    const loose = !!(o && o.loose);
    return canonKana(kanaOf(toks, { ha: !loose, dict: !!(o && o.dict) }), { ha: !loose, ext: !!(o && o.ext), long: !!(o && o.long) });
  }
  const canonLoose = (text, l) => canon(text, l, { loose: true });
  // ja, the particle は or a は inside a word, in a run of kana (hiragana) with no kanji in it. before: something comes
  // before the run in its word (a kanji's reading: 今日は, 来るはず), or a closing quote just before it (「感染」はなし). latin:
  // the run was typed in rōmaji. → the run with each particle は as わ.
  // Only what's sure is «ha»: a は that starts a word (a token of the notation, or a word typed alone: はず, はい, «hareta»),
  // one after a lone お / ご (おはなし, ごはん), one before っ / ん / ー / a small kana (はっきり, ハート), and a few kana words:
  // はず (はずだ, はずがない…), おはよう, はじめ / はじまる, 晴れ, はいはい. Anywhere else in the middle of a run of kana it's
  // the particle, as it always was (わたしは, ではない, こんにちは, これはいい: a guess there would misread «これはやすい» as はやす).
  // Typed in rōmaji, a word is what's between spaces, the way the game writes it («ohana», «oiharatta», «Haha ga»): «ha» inside
  // one is in the word, and only a last «ha» is the particle («kyou ha», «kyouha», «deha arimasen»).
  const HA_IN = [/^はず(?=[がだでのなじもは]|$)/, /^はじめ/, /^はじま[るっりられ]/, /^はれ(?=[たてるまなのでだ]|$)/];
  function haRun(run, before, latin) {
    if (run.indexOf('は') < 0) return run;
    let out = '';
    for (let j = 0; j < run.length; j++) {
      const c = run[j];
      if (c !== 'は') { out += c; continue; }
      const rest = run.slice(j), nx = run[j + 1] || '';
      let inWord;
      if (run.length === 1) inWord = false;
      else if (/^は+$/.test(run)) inWord = true;                     // (はは, «haha»: 母)
      else if (latin) inWord = j < run.length - 1;
      else inWord = /[っんーゃゅょぁぃぅぇぉゎ]/.test(nx) || HA_IN.some(re => re.test(rest)) || (j === 0 && !before)
        || (j === 1 && !before && /[おご]/.test(run[0])) || (rest.startsWith('はよう') && run[j - 1] === 'お') || (rest.startsWith('はい') && run.slice(j - 2, j) === 'はい');
      out += inWord ? 'は' : 'わ';
    }
    return out;
  }
  // (polish round 5) A は inside a kana word isn't the particle, though the rules above would say so: つるはし, みはらし, やはり,
  // [絵|え]はがき. It's the word's when the token is a word of the notation (nota: the text has [kanji|reading] brackets, so its
  // tokens are words), or the whole token is a word the game knows (見晴らし read みはらし, 絵はがき, a kana word of its text), or
  // it sits inside a kana word seen in the game's text (HA_SEEN: «つるはしをつかう» typed). Only a は inside the token (never its
  // first kana: 「猫」はなし), never its last unless after は / っ (あはは, はっはっは), and never で / に / と / て / く + は + な /
  // あ / い, the particle glued in ではない, てはいけない, ことはない, にはいかない, とはいえ.
  const HA_SEEN = new Set();
  const haInner = (k, p) => p > 0 && (p < k.length - 1 ? !(/[でにとてく]/.test(k[p - 1]) && /[なあい]/.test(k[p + 1])) : /[はっ]/.test(k[p - 1]));
  const haSeenAt = (k, p) => { for (const w of HA_SEEN) for (let s = k.indexOf(w); s >= 0 && s < p; s = k.indexOf(w, s + 1)) if (p < s + w.length) return true; return false; };
  // (addStr: a word with a は inside it, from a line of the game in the notation, with brackets: never what a player typed)
  function haSee(src, toks) {
    const bare = src.replace(/\{[^}]*\}/g, '');
    if (!/\[[^\]|]+\|/.test(bare) || /[A-Za-z]/.test(bare.replace(/\[[^\]]*\]/g, ''))) return;
    for (const t of toks) {
      if (!t.segs || t.part) continue;
      let full = '', kanaAt = [];
      for (const g of t.segs) { if (g.han && !g.r) { full = ''; break; } const k = toHira(g.han ? g.r : g.s); if (!g.han) for (let q = 0; q < k.length; q++) kanaAt.push(full.length + q); full += k; }
      if (full && kanaAt.some(p => full[p] === 'は' && haInner(full, p))) HA_SEEN.add(full);
    }
  }
  // a token's hiragana with each は decided: the particle → わ, in a word → は (a kanji's reading is all word: 晴れ; but kana a
  // dictionary word carries after its kanji are read like any run: a «今日は» learned glued keeps its particle). after: the
  // token comes right after a closing quote or bracket. nota: the text is the notation (see HA_SEEN).
  function haToken(t, segs, after, nota) {
    if (t.part === 'wa') return 'わ';
    let out = '', run = '', before = !!after;
    const flush = () => { if (run) out += haRun(run, before); run = ''; };
    for (const g of segs) {
      const k = toHira(g.k || g.s);
      if (!g.han) { run += k; continue; }
      flush();
      const tail = (String(g.s).match(/[ぁ-ゖァ-ヺー]+$/) || [''])[0], tk = toHira(tail);
      if (tk && tk.includes('は') && k.endsWith(tk) && k.length > tk.length) { out += k.slice(0, -tk.length); before = true; run = tk; continue; }
      out += k; before = true;
    }
    flush();
    if (out.indexOf('わ') < 0) return out;
    const full = segs.map(g => toHira(g.k || g.s)).join('');
    if (full.length !== out.length) return out;
    const word = !!nota || HA_SEEN.has(full) || D.ja.words.has(t.s) || D.ja.kana.has(full);
    let fixed = '', hit = false;
    for (let p = 0; p < out.length; p++) {
      const w = full[p] === 'は' && out[p] === 'わ' && haInner(full, p) && (word || haSeenAt(full, p));
      fixed += w ? 'は' : out[p]; hit = hit || w;
    }
    if (hit && nota) HA_SEEN.add(full);
    return fixed;
  }
  // ja: a text as hiragana (kanji through the dictionary, rōmaji converted, へ / を as え / お; は as わ everywhere, or with o.ha
  // only where it's the particle: haToken). o.dict: lookup's.
  function kanaOf(toks, o) {
    if (!Array.isArray(toks)) toks = expand(String(toks == null ? '' : toks), 'ja', {});
    const ha = !!(o && o.ha), lo = o && o.dict ? { dict: true } : undefined;
    const nota = ha && toks.some(t => t.segs && t.segs.some(g => g.han && g.r));      // (the notation: its tokens are words)
    let kana = '', close = false;
    for (const t of toks) {
      if (t.segs) { const segs = jaSegs(t, lo); kana += ha ? haToken(t, segs, close, nota) : segs.map(g => g.k || g.s).join(''); }
      else if (t.kind === 'latin') { const k = toHira(toKana(t.s.replace(/[^a-zA-Z'\-āīūēōâîûêôĀĪŪĒŌÂÎÛÊÔ]/g, ''), { final: true })); kana += ha ? haRun(k, false, true) : k; }
      close = t.kind === 'punct' && /[」』）)】〉》”’"]$/.test(t.s);
    }
    kana = toHira(kana);
    if (!ha) kana = kana.replace(/は/g, 'わ');
    return kana.replace(/へ/g, 'え').replace(/を/g, 'お').replace(/ぢ/g, 'じ').replace(/づ/g, 'ず');
  }
  // (compared loosely, the way it always was: a は read as «wa» or «ha» either way still matches, so «hareta», «wareta», «kyou ha»
  // and «kyou wa» all count; and a number + counter typed in kanji may be the word it also spells: 十分 for [十分|じゅうぶん])
  const numCtr = s => /[〇零一二三四五六七八九十百千万]/.test(String(s == null ? '' : s));
  // (the same characters are the same sentence, whatever the dictionary reads a polyphone as on its own: 地 de / dì, 何 なん / なに.
  // 2026-12-02, DESIGN.md §21.35 wave 2: a fix typed «他慢慢地说» missed [地|de])
  const bareCh = s => String(s == null ? '' : s).replace(/[\s　、。，．,.!?！？「」『』（）()…~～・:：;；"'“”‘’]/g, '');
  function same(a, b, l) {
    l = l || defLang(b);
    // (a is what was typed: never registered, so a typo doesn't become the IME's first candidate)
    if (/[぀-ヿ㐀-鿿]/.test(String(a == null ? '' : a))) { const ca = bareCh(chars(a, { lang: l, register: false })); if (ca && ca === bareCh(chars(b, { lang: l }))) return true; }
    const x = canonLoose(a, l);
    if (!x) return false;
    const y = canonLoose(b, l);
    if (x === y) return true;
    if (l === 'ja' && (extTyped(a, b) || extTyped(b, a)) && canon(a, l, { loose: true, ext: true }) === canon(b, l, { loose: true, ext: true })) return true;
    if (l !== 'ja' || !(numCtr(a) || numCtr(b))) return false;
    for (const s of [a, b]) if (/\[[^\]|]+\|/.test(String(s))) addSource(String(s), l);          // (the expected word's own reading: [十分|じゅうぶん]; never what was typed)
    const x2 = canon(a, l, { loose: true, dict: true }), y2 = canon(b, l, { loose: true, dict: true });
    return x2 === y || x === y2 || x2 === y2;
  }
  function lev(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function similar(a, b, l) {
    l = l || defLang(b);
    const x = canonLoose(a, l), y = canonLoose(b, l);
    return x && y ? 1 - lev(x, y) / Math.max(x.length, y.length) : 0;
  }
  // zh: a text's toneless syllables (characters through the dictionary, letters segmented)
  function sylList(text) {
    const out = [];
    for (const t of expand(String(text == null ? '' : text), 'zh', {})) {
      if (t.segs) zhChars(t).forEach(c => String(c.r || '').split(' ').forEach(s => { const x = toneless(s); if (x) out.push(x); }));
      else if (t.kind === 'latin') segment(t.s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/v/g, 'u').replace(/[^a-z']/g, '')).forEach(s => out.push(s));
    }
    return out;
  }
  // Does the typed text say this word somewhere? (Tell Mimo: «跳！», «tiào ba», «とんで！»). zh goes syllable by syllable,
  // so «da» doesn't match inside «dan»; ja looks for the word's rōmaji in the whole.
  function contains(text, src, l) {
    l = l || defLang(src);
    if (l === 'ja') {          // (kana first: collapsing long vowels can run words together, を + うって → "otte"; loose: a は either way)
      const k = kanaOf(src);
      let w = canonLoose(src, l), long = false;
      if (!!k && kanaOf(text).includes(k)) return true;
      // (a short fragment whose long vowel folds away, いい «ii» → «i», そう → «so», would match inside almost any word: it's
      // compared with its long vowels kept. 2026-12-09)
      if (w && w.length <= 2) { const u = canon(src, l, { loose: true, long: true }); if (u.length > w.length) { w = u; long = true; } }
      if (!!w && canon(text, l, { loose: true, long }).includes(w)) return true;
      // (a word with ティ / ディ / トゥ / ドゥ typed the wāpuro way, «ti» ち: «mirukutii» says ミルクティー)
      if (!extTyped(text, src)) return false;
      const we = canon(src, l, { loose: true, ext: true, long });
      return !!we && canon(text, l, { loose: true, ext: true, long }).includes(we);
    }
    const S = sylList(text), W = sylList(src);
    if (!W.length) return false;
    for (let i = 0; i + W.length <= S.length; i++) if (W.every((s, k) => S[i + k] === s)) return true;
    return fitsRuns(sylChunks(text), W);
  }
  // (segment() takes the longer first syllable, «chuange» chuang + e, «dangao» dang + ao; when that misses, another split of a typed
  // run into as few syllables may fit the word: «chuange» 船歌 chuán gē, «dangao» 蛋糕. Never one with more: «xian» stays one
  // syllable, not 西安, which is «xi'an».) sylChunks: the text as a character's syllable { s } or a typed run of letters { run }
  // (an apostrophe ends one); segCosts(p)[i]: what the first i letters cost as syllables, segment()'s way (1 each, a stray letter 10)
  function sylChunks(text) {
    const out = [];
    for (const t of expand(String(text == null ? '' : text), 'zh', {})) {
      if (t.segs) zhChars(t).forEach(c => String(c.r || '').split(' ').forEach(s => { const x = toneless(s); if (x) out.push({ s: x }); }));
      else if (t.kind === 'latin') t.s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/v/g, 'u').replace(/[^a-z']/g, '').split("'").forEach(p => { if (p) out.push({ run: p }); });
    }
    return out;
  }
  function segCosts(p) {
    const n = p.length, best = new Array(n + 1).fill(Infinity);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (best[i] === Infinity) continue;
      for (let k = 1; k <= 6 && i + k <= n; k++) { const c = best[i] + (SYL.has(p.slice(i, i + k)) ? 1 : k === 1 ? 10 : Infinity); if (c < best[i + k]) best[i + k] = c; }
    }
    return best;
  }
  function fitsRuns(C, W) {
    const pre = C.map(x => (x.run ? segCosts(x.run) : null));
    const rest = (c, o) => { const r = C[c].run.slice(o); return segCosts(r)[r.length]; };
    // W[k…] from chunk c, letter o of a run; used: what this run has cost so far (the letters before W, then a syllable each)
    const go = (c, o, k, used) => {
      if (c >= C.length) return k === W.length;
      const x = C[c];
      if (!x.run) return k === W.length || (W[k] === x.s && go(c + 1, 0, k + 1, 0));
      const all = pre[c][x.run.length];
      if (k === W.length) return used + rest(c, o) <= all;
      if (o === x.run.length) return used <= all && go(c + 1, 0, k, 0);
      return x.run.startsWith(W[k], o) && go(c, o + W[k].length, k + 1, used + 1);
    };
    for (let c = 0; c < C.length; c++) {
      if (!C[c].run) { if (go(c, 0, 0, 0)) return true; continue; }
      for (let o = 0; o < C[c].run.length; o++) if (pre[c][o] < Infinity && go(c, o, 0, pre[c][o])) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- typed text, unit by unit (the shop's orders, LEX.heard)
  // typed(text, l) → { U, marks }: zh: a character { han, ch, syl (toneless, from the dictionary), grp (inside a longer word
  // the dictionary knows) } or a pinyin syllable { syl, tone, toneTyped } (a mark or a digit gives the tone); ja: a kanji
  // { han, ch }, a kana { k (hiragana) } (rōmaji turns into kana) or a stray letter { bad }; both: digits { digit, n }.
  // marks[i]: ',' or '.' before unit i. wordOf(src, l): a word in the notation, ready to match (zh: ch / syl / tone per
  // character; ja: segs [{ han, s, k }]). matchAt(w, U, i, l, o) → { j, homo, toneBad, kana, short } or null: does the word start
  // at unit i? Characters typed must be the word's own (大 is not 打, though both are «da»; o.homo: a zh character that only
  // sounds the same counts, flagged homo); pinyin matches by syllable, and a tone typed that isn't the word's is toneBad
  // (never on 一 / 不, which change tone); ja kana or rōmaji may spell a kanji word (kana: true), and long vowels may be left
  // out (short: true; «to» can be とお) or spelled another way (ō = ou = oo = o).
  // segment(), but the way pinyin is written: inside a word a syllable starting with a / o / e gets an apostrophe (Xī'ān,
  // as pyJoin writes it), so without one «dangao» is dàn gāo (蛋糕), not dàng āo
  function segOrtho(s) {
    const n = s.length, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (best[i] === Infinity) continue;
      for (let k = 1; k <= 6 && i + k <= n; k++) {
        const piece = s.slice(i, i + k), c = best[i] + (SYL.has(piece) ? (i > 0 && /^[aoe]/.test(piece) ? 1.01 : 1) : k === 1 ? 10 : Infinity);
        if (c <= best[i + k]) { best[i + k] = c; prev[i + k] = i; }
      }
    }
    const seq = [];
    for (let j = n; j > 0; j = prev[j]) seq.unshift(s.slice(prev[j], j));
    return seq;
  }
  let PC_N = 0;
  function pinyinUnits(run, U) {
    for (const m of run.matchAll(/([^1-5']+)([1-5]?)|'/g)) {
      if (!m[1]) continue;
      const letters = [];
      for (const c of m[1].normalize('NFD')) {
        if (/[̀-ͯ]/.test(c)) { const t = { '̄': 1, '́': 2, '̌': 3, '̀': 4 }[c] || 0; if (t && letters.length) letters[letters.length - 1].t = t; continue; }
        if (/[a-z]/i.test(c)) letters.push({ c: c.toLowerCase() === 'v' ? 'u' : c.toLowerCase(), t: 0 });
      }
      if (!letters.length) continue;
      const syls = segOrtho(letters.map(x => x.c).join('')), pc = ++PC_N;      // (pc: the letters typed together, for resplit())
      let k = 0;
      syls.forEach((sy, n) => {
        const span = letters.slice(k, k + sy.length); k += sy.length;
        let tone = Math.max(0, ...span.map(x => x.t)), byHand = tone > 0;
        if (n === syls.length - 1 && m[2]) { tone = +m[2] === 5 ? 0 : +m[2]; byHand = true; }
        U.push({ syl: sy, tone, toneTyped: byHand, raw: tone ? markTone(sy, tone) : sy, pc });
      });
    }
  }
  // (spoken: the text came from speech (SPEAK, js/speak.js), not the keyboard. zh: each character also keeps its tone (tn) and every
  // reading the dictionary has for it (al: 地 is dì and de), and matchAt lets one with the word's syllable and tone stand for it
  // (他 / 她, 地 / 的); ja: kanji come as their reading (私 = わたし))
  const spokenText = s => { try { return typeof SPEAK !== 'undefined' && !!SPEAK.spoken && !!SPEAK.spoken(s); } catch (e) { return false; } };
  const readingsOf = ch => Object.keys(D.zh.chars.get(ch) || {});
  function typed(text, l) {
    l = l || lang();
    const U = [], marks = [], s = String(text == null ? '' : text).normalize('NFKC'), sp = spokenText(s);
    const mark = m => { if (!marks[U.length] || m === '.') marks[U.length] = m; };
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; U.push({ digit: true, n: parseInt(s.slice(i, j), 10), raw: s.slice(i, j) }); i = j; continue; }
      if (isHan(c)) {
        let j = i; while (j < s.length && isHan(s[j])) j++;
        if (l === 'zh') for (const p of lookup(s.slice(i, j), 'zh')) {
          const cs = [...p.s], sy = String(p.r || '').split(' ').filter(Boolean);
          cs.forEach((ch, k) => { const r = sy.length === cs.length ? sy[k] : topReading(ch); U.push(sp ? { han: true, ch, syl: toneless(r), raw: ch, grp: cs.length > 1, sp: true, tn: toneOf(r), al: readingsOf(ch) } : { han: true, ch, syl: toneless(r), raw: ch, grp: cs.length > 1 }); });
        } else if (sp) for (const p of lookup(s.slice(i, j), 'ja')) {
          const k = p.r ? toHira(p.r) : '';
          if (k && /^[ぁ-ゖー]+$/.test(k)) [...k].forEach((x, n) => U.push({ k: x, raw: n ? '' : p.s, sp: true }));
          else for (const ch of p.s) U.push({ han: true, ch, raw: ch, sp: true });
        } else for (const ch of s.slice(i, j)) U.push({ han: true, ch, raw: ch });
        i = j; continue;
      }
      if (l === 'ja' && isKana(c) && c !== '・') { U.push(sp ? { k: toHira(c), raw: c, sp: true } : { k: toHira(c), raw: c }); i++; continue; }
      if (l === 'zh' && /[A-Za-zÀ-ɏ̀-ͯ:]/.test(c)) { let j = i; while (j < s.length && /[A-Za-zÀ-ɏ̀-ͯ:'1-5]/.test(s[j])) j++; pinyinUnits(s.slice(i, j), U); i = j; continue; }
      if (l === 'ja' && /[A-Za-zāīūēōâîûêôĀĪŪĒŌÂÎÛÊÔ'-]/.test(c)) {
        let j = i; while (j < s.length && /[A-Za-zāīūēōâîûêôĀĪŪĒŌÂÎÛÊÔ'-]/.test(s[j])) j++;
        const xt = /[td][iu]/i.test(s.slice(i, j));      // (xt: its ち / ぢ / つ / づ may be a «ti» / «di» / «tu» / «du» for ティ / ディ / トゥ / ドゥ: kanaAt)
        for (const ch of toKana(s.slice(i, j), { final: true })) U.push(/[a-z']/i.test(ch) ? { bad: true, raw: ch } : xt && /[ちぢつづっチヂツヅッ]/.test(ch) ? { k: toHira(ch), raw: ch, xt: true } : { k: toHira(ch), raw: ch });
        i = j; continue;
      }
      if (/[、，,;；]/.test(c)) mark(',');
      else if (/[。.！!？?]/.test(c)) mark('.');
      i++;
    }
    return { U, marks };
  }
  const W_CACHE = new Map();
  function wordOf(src, l) {
    src = String(src == null ? '' : src); l = l || defLang(src);
    const key = l + '\u0001' + src, hit = W_CACHE.get(key);
    if (hit) return hit;
    const w = { src, l }, toks = expand(src, l, {}).filter(t => t.segs);
    if (l === 'zh') {
      w.ch = []; w.syl = []; w.tone = [];
      for (const t of toks) for (const c of zhChars(t)) {
        if (![...c.s].every(isHan)) continue;
        const sy = String(c.r || '').split(' ');
        [...c.s].forEach((ch, k) => { w.ch.push(ch); w.syl.push(toneless(sy[k] || '')); w.tone.push(toneOf(sy[k] || '')); });
      }
    } else {
      w.segs = [];
      for (const t of toks) for (const g of jaSegs(t)) w.segs.push({ han: g.han, s: g.s, k: toHira(g.k || g.s) });
      w.kana = w.segs.map(g => g.k).join('');
    }
    if (W_CACHE.size > 3000) W_CACHE.clear();
    W_CACHE.set(key, w);
    return w;
  }
  const looseK = k => String(k).replace(/は/g, 'わ').replace(/へ/g, 'え').replace(/を/g, 'お').replace(/ぢ/g, 'じ').replace(/づ/g, 'ず');
  const SMALL_K = 'ぁぃぅぇぉゃゅょゎ';
  // kana → morae for matching: っ joins what follows, small kana what comes before; ー stays on its own (a long mark)
  function moraList(k) {
    const c = [...k], out = [];
    for (let i = 0; i < c.length; i++) {
      let m = c[i];
      if (m === 'っ' && i + 1 < c.length && c[i + 1] !== 'ー') m += c[++i];
      while (i + 1 < c.length && SMALL_K.includes(c[i + 1])) m += c[++i];
      out.push(m);
    }
    return out;
  }
  const vowelOfM = m => { const r = m ? romaji(m) : ''; return /[aiueo]$/.test(r) ? r.slice(-1) : ''; };
  // a long mark: ー, or a vowel that only stretches the one before it (おう, おお, うう, ああ, いい, えい, ええ)
  function isLongM(m, prev) {
    if (m === 'ー') return true;
    const v = vowelOfM(prev);
    return (m === 'う' && (v === 'o' || v === 'u')) || (m === 'お' && v === 'o') || (m === 'あ' && v === 'a') || (m === 'い' && (v === 'i' || v === 'e')) || (m === 'え' && v === 'e');
  }
  function moraAt(U, q) {
    const u = U[q];
    if (!u || u.han || u.bad || u.digit || !u.k) return null;
    let m = u.k, len = 1;
    if (m === 'っ' && U[q + 1] && U[q + 1].k && !U[q + 1].han && U[q + 1].k !== 'ー') { m += U[q + 1].k; len = 2; }
    while (U[q + len] && U[q + len].k && !U[q + len].han && SMALL_K.includes(U[q + len].k)) { m += U[q + len].k; len++; }
    return { m, len };
  }
  // a reading (hiragana) against the units from p → the unit after it, or -1. last: it ends the word, so its last mora may
  // only be dropped if it's ー, or う / お after an o or a u (st.short records a dropped one). を typed is only を (rōmaji
  // «o» may be either, but を typed as a kana is the particle, not the お of おいくら)
  const EXTM = { てぃ: 'ち', でぃ: 'ぢ', とぅ: 'つ', どぅ: 'づ', ってぃ: 'っち', っでぃ: 'っぢ', っとぅ: 'っつ', っどぅ: 'っづ' };      // (ティ typed «ti», スパゲッティ «supagetti»: see extK)
  function kanaAt(k, U, p, last, st) {
    const em = moraList(k);
    let q = p, prev = '';
    for (let a = 0; a < em.length; a++) {
      const m = em[a], longE = a > 0 && isLongM(m, prev), im = moraAt(U, q);
      if (im && looseK(im.m) === looseK(m) && !(im.m.includes('を') && !m.includes('を'))) { q += im.len; prev = m; continue; }
      if (im && EXTM[m] && im.m === EXTM[m] && U[q].xt) { q += im.len; prev = m; continue; }
      if (im && longE && isLongM(im.m, prev)) { q += im.len; prev = m; continue; }
      if (longE && (a < em.length - 1 || !last || /^[うおー]$/.test(m))) { prev = m; if (st) st.short = true; continue; }
      if (im && a > 0 && isLongM(im.m, prev)) { q += im.len; a--; continue; }      // an extra long mark typed (oh, ou)
      return -1;
    }
    return q;
  }
  const nameW = w => (w._nm !== undefined ? w._nm : (w._nm = /\|[^\]]*\p{Lu}/u.test(String(w.src || ''))));      // (a reading with a capital: a name)
  // a spoken character u sounds like the word's k-th: one of its readings has that syllable, and that tone (a neutral or unknown
  // tone, or a name, any)
  const sameSound = (u, w, k) => [[u.syl, u.tn]].concat((u.al || []).map(r => [toneless(r), toneOf(r)]))
    .some(([sy, tn]) => !!sy && sy === w.syl[k] && (!tn || !w.tone[k] || tn === w.tone[k] || nameW(w)));
  // zh: the same letters split another way (segOrtho reads «fangan» as fan + gan and «wanan» as wa + nan): where the word's own
  // syllables take exactly the letters typed together (pc), as many pieces, it's the word: fāng àn 方案, wǎn ān 晚安. Never more
  // pieces, so «xian» stays one syllable and isn't 西安 («xi'an» is)
  function resplit(w, U, i) {
    const n = w.syl.length;
    for (let k = 0; k < n; k++) { const u = U[i + k]; if (!u || u.han || u.digit || u.bad || !u.syl) return null; }
    for (let a = 0; a < n;) {
      let b = a + 1, x = '', y = '';
      while (b < n && U[i + b].pc === U[i + a].pc) b++;
      for (let k = a; k < b; k++) { x += U[i + k].syl; y += w.syl[k]; }
      if (x !== y) return null;
      a = b;
    }
    let toneBad = false;
    for (let k = 0; k < n; k++) { const u = U[i + k]; if (u.toneTyped && u.tone && w.tone[k] && u.tone !== w.tone[k] && !/^[一不]$/.test(w.ch[k])) toneBad = true; }
    return { j: i + n, homo: false, toneBad, kana: false };
  }
  function matchAt(w, U, i, l, o = {}) {
    l = l || w.l;
    if (l === 'zh') {
      const n = w.syl.length;
      if (!n || i + n > U.length) return null;
      let homo = false, toneBad = false;
      for (let k = 0; k < n; k++) {
        const u = U[i + k];
        if (!u || u.digit || u.bad) return null;
        if (u.han) {
          if (u.ch === w.ch[k]) continue;
          // (spoken: the same syllable and tone is the same word to the ear, 他 for 她, 地 for 的; a name's characters, any tone)
          if (u.sp && sameSound(u, w, k)) continue;
          if (o.homo && u.syl && u.syl === w.syl[k] && !u.grp) { homo = true; continue; }
          return null;
        }
        if (u.syl !== w.syl[k]) return resplit(w, U, i);
        if (u.toneTyped && u.tone && w.tone[k] && u.tone !== w.tone[k] && !/^[一不]$/.test(w.ch[k])) toneBad = true;
      }
      return { j: i + n, homo, toneBad, kana: false };
    }
    // all in kana (or rōmaji) first, the reading as one (みっつ: a っ where a kanji's reading ends), then kanji and kana mixed
    // (spoken: kana for a kanji word is just how speech came out, never a kana spelling)
    const st = {}, hanW = w.segs.some(g => g.han);
    if (U[i] && !U[i].han) { const q = kanaAt(w.kana, U, i, true, st); if (q > i) return { j: q, homo: false, toneBad: false, kana: hanW && !U[i].sp, short: !!st.short }; }
    let p = i, kana = false;
    st.short = false;
    for (let s = 0; s < w.segs.length; s++) {
      const g = w.segs[s];
      if (g.han && U[p] && U[p].han) {
        const cs = [...g.s];
        for (let k = 0; k < cs.length; k++) if (!U[p + k] || !U[p + k].han || U[p + k].ch !== cs[k]) return null;
        p += cs.length; continue;
      }
      if (g.han && !(U[p] && U[p].sp)) kana = true;
      const q = kanaAt(g.k, U, p, s === w.segs.length - 1, st);
      if (q < 0) return null;
      p = q;
    }
    return p > i ? { j: p, homo: false, toneBad: false, kana, short: !!st.short } : null;
  }

  // ---------------------------------------------------------------- the character gimmick: mastery per character
  // Per language, per character: { r: lines it was read in, u: times typed or picked right, k: known, l: learned at the
  // script school, sh / pk: a peek's lines left / peeks so far; the reading checks (DESIGN.md 21.57): ok: checks passed, qd: when
  // the next may come (ms), qr: r when it was last missed, qm: misses, old: bare under the first rule (SHOW lines) when the checks
  // came in, pq: peeked at since it went bare }. Saved with LEX (toJSON / fromJSON; MS.q.v: the save has had the checks' update).
  const THRESH = { han: { read: 6, used: 3 }, kana: { read: 4, used: 2 } };
  const SHOW = { han: 3, kana: 3 }, PEEK_LINES = 2;          // (lines a character is read in, its reading over it, before a check may ask for it; lines a peek brings it back for)
  let MS = { zh: {}, ja: {}, q: { v: 1 } };
  const fadeAt = new Map();
  const tracked = (c, l) => (l === 'zh' ? isHan(c) : isHan(c) || (isKana(c) && c !== 'ー'));
  const rec = (l, c) => { const T = MS[l] || (MS[l] = {}); return T[c] || (T[c] = { r: 0, u: 0 }); };
  function known(c, l) { const s = (MS[l || lang()] || {})[c]; return !!(s && (s.k || s.l)); }
  function fading(c, l) { const t = fadeAt.get(l + c); return !!t && Date.now() - t < 6000; }
  // its reading doesn't show over it any more (character mode, the reading help): learned at the school; 'fade': a check passed
  // (or bare under the first rule, until a check says otherwise); 'known': known; 'hover': always. A peek brings it back for a
  // few lines.
  function bare(c, l) {
    l = l || lang();
    const s = (MS[l] || {})[c], h = help();
    if (s && s.sh > 0) return false;
    if (s && s.l) return true;
    if (h === 'hover') return true;
    if (h === 'known') return !!(s && s.k);
    return !!s && (s.ok > 0 || !!s.old);
  }
  // you rested the pointer on bare characters to see how they read (HEAR): their readings come back for the next lines (and in
  // 'fade' one you'd passed is asked again soon: you needed to look)
  function peek(list, l) {
    l = l || lang();
    const out = [];
    for (const c of listOf(list)) if (tracked(c, l) && bare(c, l)) {
      const s = rec(l, c); s.sh = PEEK_LINES; s.pk = (s.pk || 0) + 1; out.push(c);
      if (help() === 'fade' && !s.l && (s.ok > 0 || s.old)) { s.pq = 1; s.qd = Math.min(s.qd || Infinity, Date.now() + CHECK.peek); }
    }
    return out;
  }
  function promote(l, c, s) {
    const T = isHan(c) ? THRESH.han : THRESH.kana;
    if (s.k || s.r < T.read || s.u < T.used) return false;
    s.k = 1;
    return true;
  }
  // (a reading that was showing and isn't any more fades out over a few seconds instead of vanishing)
  const faded = (l, c, was) => { if (!was && bare(c, l)) fadeAt.set(l + c, Date.now()); };
  const listOf = x => [...String(Array.isArray(x) ? x.join('') : x == null ? '' : x)];
  // A line was read (character mode only): each character shown in it counts once. Returns those that just became known.
  // (The last lines read are kept, numbered, for a check after a fight: mark() · recent(since))
  const JOURNAL = [];
  let journalN = 0;
  function seen(src, o = {}) {
    const l = o.lang || lang();
    if (!isCJK(l) || src == null || (mode(l) !== 'chars' && !o.force)) return [];
    const set = new Set(), now = [];
    for (const u of units(src, { lang: l, mode: 'chars', ruby: false }).U) u.ch.forEach(c => { if (tracked(c, l)) set.add(c); });
    for (const c of set) { const s = rec(l, c), was = bare(c, l); s.r++; if (s.sh > 0) s.sh--; if (promote(l, c, s)) now.push(c); faded(l, c, was); }
    if (set.size) { JOURNAL.push({ n: ++journalN, src: String(src), l }); if (JOURNAL.length > 80) JOURNAL.shift(); }
    return now;
  }
  const mark = () => journalN;
  const recent = (since = 0) => JOURNAL.filter(x => x.n > since);
  // An answer was right: credit the characters typed or picked (only those in the expected word or its reading, when
  // it's given). Returns those that just became known.
  function used(typed, expected, o = {}) {
    const l = o.lang || lang();
    if (!isCJK(l) || typed == null) return [];
    let set = new Set(listOf(typed).filter(c => tracked(c, l)));
    if (expected != null) {
      const ok = new Set();
      for (const t of expand(String(expected), l, {})) {
        if (!t.segs) continue;
        [...t.s].forEach(c => ok.add(c));
        if (l === 'ja') jaSegs(t).forEach(g => [...(g.k || '')].forEach(c => { ok.add(c); ok.add(toKata(c)); }));
      }
      set = new Set([...set].filter(c => ok.has(c)));
    }
    const now = [];
    for (const c of set) { const s = rec(l, c), was = bare(c, l); s.u++; if (promote(l, c, s)) now.push(c); faded(l, c, was); }
    return now;
  }
  // the script school: learn characters on purpose (known from then on), or take them back
  function learn(list, l) {
    l = l || lang();
    const out = [];
    for (const c of listOf(list)) if (tracked(c, l)) { const s = rec(l, c); if (!s.l) { const was = bare(c, l); s.l = 1; out.push(c); faded(l, c, was); } }
    return out;
  }
  function forget(list, l) { l = l || lang(); for (const c of listOf(list)) { const s = (MS[l] || {})[c]; if (s) { s.k = 0; s.l = 0; } } }
  const mastery = (c, l) => { const s = (MS[l || lang()] || {})[c] || { r: 0, u: 0 }; return { read: s.r, used: s.u, known: !!(s.k || s.l), learned: !!s.l, checks: s.ok || 0, missed: s.qm || 0, old: !!s.old }; };
  function stats(l) {
    l = l || lang();
    const T = MS[l] || {}, all = Object.keys(T);
    return { tracked: all.length, known: all.filter(c => T[c].k || T[c].l), learned: all.filter(c => T[c].l), checked: all.filter(c => T[c].ok > 0), list: all };
  }
  const toJSON = () => MS;
  // (a save from before the checks, 2026-12-31: what its first rule had made bare stays bare, and a check asks for it soon)
  function fromJSON(o) {
    MS = { zh: Object.assign({}, o && o.zh), ja: Object.assign({}, o && o.ja), q: Object.assign({}, o && o.q) };
    if (!MS.q.v) {
      for (const l of ['zh', 'ja']) for (const c of Object.keys(MS[l])) { const s = MS[l][c]; if (s && !s.l && (s.k || s.r >= (isHan(c) ? SHOW.han : SHOW.kana))) s.old = 1; }
      MS.q.v = 1;
    }
    fadeAt.clear();
  }
  function reset() { MS = { zh: {}, ja: {}, q: { v: 1 } }; fadeAt.clear(); }

  // ---------------------------------------------------------------- reading checks (the reading help 'fade'; DESIGN.md 21.57)
  // The user, 2026-12-31: «The pinyin lets me skip the characters. While the pinyin is showing, I read that and ignore the
  // Chinese character. When the game starts taking the pinyin away, I struggle, because I never learned the character» · «Goal:
  // A player can recognize each character with no pinyin, both in fights and in places they haven't seen it before».
  // A character's reading stays over it until a check shows you can read it. Once it's been read with its reading in SHOW lines,
  // a check may ask for it: one line's character, bare and lit (quizSet), «头 = ?», answered with its reading (pinyin / rōmaji:
  // tones and long vowels never count; this word's reading, the whole word's, or another the character has) or what it means
  // (quizAnswer). Right once: bare; right again at least CHECK.gap later: bare for good. Wrong: its reading is back, and it's
  // asked again once it's been read in CHECK.after more lines and CHECK.again has gone by. A peek at one you'd passed asks again
  // soon. The asking, the box and where it may happen: js/readcheck.js. At most one check every CHECK.lines lines and CHECK.secs.
  const CHECK = { gap: 3 * 3600e3, again: 90e3, after: 2, peek: 60e3, lines: 4, secs: 30 };
  const PACE = { at: 0, lines: 99 };
  let QZ = null;          // the check that's open: { l, set (its characters) }
  function dueC(c, l, now) {
    const s = (MS[l] || {})[c];
    if (!s || s.l || !tracked(c, l) || s.r < (isHan(c) ? SHOW.han : SHOW.kana)) return false;
    if (s.ok >= 2 && !s.pq) return false;
    if (s.qd && now < s.qd) return false;
    return !(s.qr != null && s.r < s.qr + CHECK.after);
  }
  const glossOf = (s, l) => { try { if (typeof DICT !== 'undefined' && DICT.lang === l && DICT.gloss) { const g = DICT.gloss(s); return (g && g.en) || ''; } } catch (e) { /* (no pack) */ } return ''; };
  // A check for one of these lines (they were just read), or null: the unit (zh a character; ja a kanji word or a mora) whose
  // characters are due, the one read the most (one missed before first, then one bare without a check; o.prefer: a Set of
  // characters to ask first, a fight's places to hit). o: { lang, count (a line went by: pacing), force (no pacing), gap (ms: not
  // within that long of the last check, even forced) }
  // → { l, src, t, ch, k (its reading as it is), rd (as shown: pinyin, rōmaji), wr (the whole word's reading), word, say, en, ens }
  function quizPick(srcs, o = {}) {
    const l = o.lang || lang();
    if (!isCJK(l) || mode(l) !== 'chars' || help() !== 'fade') return null;
    const now = Date.now();
    if (o.count) PACE.lines++;
    if (!o.force && (PACE.lines < CHECK.lines || now - PACE.at < CHECK.secs * 1000)) return null;
    if (o.gap && now - PACE.at < o.gap) return null;
    let best = null, bs = -1;
    for (const src of [].concat(srcs || [])) {
      if (src == null || !hasCJK(src)) continue;
      let U;
      try { U = units(String(src), { lang: l, mode: 'chars', ruby: 'always', register: false, expose: false }).U; } catch (e) { continue; }
      U.forEach((u, i) => {
        if (!u.cjk || !u.ch || !u.ch.length || !u.rt || !u.k) return;
        const due = u.ch.filter(c => dueC(c, l, now));
        if (!due.length) return;
        let sc = 0;
        for (const c of due) { const s = MS[l][c]; sc = Math.max(sc, (s.r || 0) + (s.qr != null ? 500 : 0) + (s.old || s.ok ? 50 : 0)); }
        if (o.prefer && u.ch.some(c => o.prefer.has(c))) sc += 5000;
        if (sc > bs) { bs = sc; best = { src: String(src), U, i }; }
      });
    }
    if (!best) return null;
    const u = best.U[best.i], ws = u.ws, mates = ws ? best.U.filter(x => x.ws === ws) : [u];
    ensure();
    const word = ws ? ws.s : u.t;
    const wr = l === 'zh' ? mates.map(x => x.k).join(' ') : (ws && ws.say) || u.k;
    const en = (u.w && u.w.en) || D[l].en.get(word) || glossOf(word, l) || '';
    const ens = [en, mates.length > 1 || [...word].length > 1 ? glossOf(u.t, l) : ''].filter(Boolean);
    const kana = l === 'ja' && u.ch.every(isKana), hk = toHira(u.k);
    // (how it reads, as the answer shows it: zh pinyin; a kanji its kana and rōmaji; a kana its sound, a particle as it's said)
    const rd = l === 'zh' ? pyJoin(String(u.k).split(' ')) : kana ? (/[a-z]/i.test(u.rt) ? u.rt : romaji(hk)) : `${hk} · ${romaji(hk, { bounds: splitAt(hk) })}`;
    return { l, src: best.src, t: u.t, ch: u.ch.slice(), k: u.k, rd, wr, word, say: (ws && ws.say) || u.t, en: kana ? '' : en, ens: kana ? [] : ens, kana };
  }
  // the check that's open (its characters bare and lit wherever they're drawn), or none; opening one counts for the pacing
  function quizSet(q) {
    QZ = q ? { l: q.l, set: new Set(q.ch) } : null;
    if (q) { PACE.at = Date.now(); PACE.lines = 0; }
  }
  const quizOn = () => !!QZ;
  // English answers: «head», «the head», «heads», «to hit», a content word of a longer gloss («road» for "street, road")
  const EN_LEAD = /^(?:to|a|an|the|my|your|his|her|its|some|be)\s+/;
  const enNorm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(EN_LEAD, '').replace(EN_LEAD, '');
  const enForms = x => [x, x.replace(/(?:es|s)$/, ''), x + 's', x + 'es'];
  function enMatch(raw, glosses) {
    const t = enNorm(raw);
    if (!t || t.length < 2) return false;
    for (const g of glosses) for (const part of String(g).split(/[;,/]|\bor\b/)) {
      for (const p of [part.replace(/\([^)]*\)/g, ' '), part.replace(/[()]/g, '')]) {
        const n = enNorm(p);
        if (!n) continue;
        if (enForms(n).includes(t) || enForms(t).includes(n)) return true;
        if (t.length >= 4 && n.split(' ').some(w => w.length >= 4 && enForms(w).includes(t))) return true;
      }
    }
    return false;
  }
  // Is it right? → { ok, by: 'reading' | 'meaning' } or { ok: false, idk } (nothing typed, or «?»)
  function quizAnswer(q, typed) {
    const raw = String(typed == null ? '' : typed).trim();
    if (!raw || /^[?？]+$/.test(raw)) return { ok: false, idk: true };
    if (q.l === 'zh') {
      const t = toneless(raw), opts = new Set([toneless(q.k), toneless(q.wr)]);
      if (q.ch.length === 1) for (const r of Object.keys(D.zh.chars.get(q.ch[0]) || {})) opts.add(toneless(r));
      opts.delete('');
      if (t && opts.has(t)) return { ok: true, by: 'reading' };
    } else {
      const t = canon(raw, 'ja'), opts = new Set([canonKana(toHira(q.k)), canonKana(toHira(q.wr))]), e = !q.kana && D.ja.words.get(q.t);
      if (e) Object.keys(e.rs).forEach(r => opts.add(canonKana(toHira(r))));          // (a kanji's other readings the game has shown)
      opts.delete('');
      if (t && opts.has(t)) return { ok: true, by: 'reading' };
    }
    if (!q.kana && q.ens.length && enMatch(raw, q.ens)) return { ok: true, by: 'meaning' };
    return { ok: false };
  }
  // The answer counts: → { ok, forGood (the second pass), back (its reading is back) }
  function quizDone(q, ok) {
    const l = q.l, now = Date.now();
    let forGood = false;
    for (const c of q.ch) {
      if (!tracked(c, l)) continue;
      const s = rec(l, c);
      if (ok) {
        if (s.pq) { s.pq = 0; s.ok = Math.max(1, s.ok || 0); } else s.ok = (s.ok || 0) + 1;
        s.old = 0; s.sh = 0; delete s.qr;
        s.qd = s.ok >= 2 ? 0 : now + CHECK.gap;
        if (s.ok >= 2) forGood = true;
      } else {
        s.ok = 0; s.old = 0; s.pq = 0; s.qm = (s.qm || 0) + 1; s.qr = s.r; s.qd = now + CHECK.again;
      }
    }
    return { ok: !!ok, forGood: !!ok && forGood, back: !ok };
  }

  // ---------------------------------------------------------------- checking the notation (CJK.md)
  // The problems in one string, as short sentences ([] when it's fine).
  // (numbers in a line: a number slot that's filled in at run time ({n}, {num}, {count}, {price}, {hour}…, the quiz's and the
  // exams' templates) is a number token, and so is a number with its own separators inside (10:30, １０：３０, 3–5, 1,000))
  const NUM_SLOT = /\{(?:n|num|number|count|total|sum|price|cost|coins|amount|qty|hour|hours|min|mins|minutes|sec|secs|seconds|day|days|date|week|weeks|month|months|year|years|age|score|points|pts|max|level|rank|nth)\d*\}|\{\d+\}/gi;
  const NUM_RUN = /[0-9０-９]+(?:[:：.．,，\-–—~～〜/／][0-9０-９]+)+/g;
  function validate(src, l) {
    src = String(src == null ? '' : src).replace(/(^| )\*(?=\S)/g, '$1').replace(/(\S)\*(?= |$)/g, '$1');      // (*starred* words, the ones a hushed line keeps: the stars aren't tokens)
    src = src.replace(NUM_SLOT, '0').replace(NUM_RUN, '0');
    l = l || guess(src) || defLang(src);
    const P = [], add = m => { if (!P.includes(m)) P.push(m); };
    if (/[[\]{}]/.test(src.replace(/\[[^[\]]*\]/g, '').replace(/\{[^{}]*\}/g, ''))) add('a [ ] or { } without its partner, or a bracket inside a bracket');
    if (/ {2,}/.test(src)) add('two spaces in a row: tokens are separated by single spaces');
    if (/^\s|\s$/.test(src)) add('a space at the start or the end');
    for (const m of src.matchAll(/\[([^[\]|]*)\]/g)) add(`[${m[1]}] has no |reading`);
    for (const m of src.matchAll(/\[([^[\]|]*)\|([^[\]]*)\]/g)) {
      const s = m[1].trim(), r = m[2].trim(), ch = [...s], tag = `[${s}|${r}]`;
      if (!s || !r) { add(`${tag}: an empty side`); continue; }
      if (!ch.every(isHan)) add(`${tag}: only Han characters go in the brackets (kana and okurigana stay outside)`);
      if (l !== 'zh') { if (!/^[ぁ-ゖー]+$/.test(r)) add(`${tag}: the reading should be hiragana`); continue; }
      const sy = r.split(/\s+/);
      if (sy.length !== ch.length) add(`${tag}: ${ch.length} character${ch.length > 1 ? 's' : ''} but ${sy.length} syllable${sy.length > 1 ? 's' : ''}`);
      for (const y of sy) {
        const nfc = y.normalize('NFC'), bare = nfc.normalize('NFD').replace(/[̀́̄̌]/g, '').normalize('NFC');
        const marks = (nfc.normalize('NFD').match(/[̀́̄̌]/g) || []).length;
        if (!/^[a-zA-ZüÜ]+$/.test(bare)) { add(`${tag}: «${y}» has something other than letters and tone marks`); continue; }
        if (!SYL.has(toneless(bare)) && !SYL_X.has(toneless(bare))) add(`${tag}: «${y}» isn't a pinyin syllable`);
        if (marks > 1) add(`${tag}: «${y}» has two tone marks`);
        else if (marks === 1 && markTone(bare, toneOf(nfc)) !== nfc) add(`${tag}: the tone mark of «${y}» goes on another vowel: «${markTone(bare, toneOf(nfc))}»`);
      }
    }
    const toks = parse(src, l);
    toks.forEach((t, i) => {
      if (t.segs && t.segs.some(g => g.han && !g.r)) add(`«${t.segs.filter(g => g.han && !g.r).map(g => g.s).join('')}»: Han outside brackets (give it its reading)`);
      if (l === 'zh' && t.segs && t.segs.some(g => !g.han)) add(`«${t.s}»: kana in Chinese text`);
      if (t.kind === 'latin' && /^[,.!?;:]+$/.test(t.s)) add(`«${t.s}»: use full-width punctuation (${l === 'zh' ? '，。！？：；' : '、。！？'})`);
      if (i > 0 && !t.sp) add(`«${t.s}» is stuck to the token before it: every token (punctuation too) gets a space before it`);
      if (t.kind === 'slot' && t.slot !== 'mimo' && typeof LEX !== 'undefined' && LEX.ids().length && !LEX.item(t.slot)) add(`{${t.slot}}: no such word`);
      if (l === 'ja' && t.segs && t.segs.length > 1) {
        const last = t.segs[t.segs.length - 1];
        if (!last.han && /^[はをへ]$/.test(last.s) && t.segs[t.segs.length - 2].han) add(`«${t.s}»: the particle ${last.s} is glued to its word (make it its own token)`);
      }
      if (l === 'ja' && t.kind === 'kana' && t.s.length > 1 && /を$/.test(t.s)) add(`«${t.s}»: を is a particle (its own token)`);
    });
    return P;
  }
  // Every zh / ja string the game has (LEX items, LINES, SIGN) → [{ where, src, problems }]
  function validateAll() {
    const out = [];
    const walk = (where, x, l) => {
      if (typeof x === 'string' && x) { const p = validate(x, l); if (p.length) out.push({ where, src: x, problems: p }); }
      else if (Array.isArray(x)) x.forEach((v, i) => walk(`${where}[${i}]`, v, l));
    };
    if (typeof LEX !== 'undefined') for (const id of LEX.ids()) {
      const it = LEX.item(id);
      for (const l of ['zh', 'ja']) if (it && it[l]) { walk(`${id}.${l}`, it[l], l); if (it.alt) walk(`${id}.alt.${l}`, it.alt[l], l); if (it.pl) walk(`${id}.pl.${l}`, it.pl[l], l); }
    }
    if (typeof LINES !== 'undefined') for (const k of Object.keys(LINES)) for (const l of ['zh', 'ja']) if (LINES[k][l]) walk(`${k}.${l}`, LINES[k][l], l);
    if (typeof SIGN !== 'undefined') for (const l of ['zh', 'ja']) if (SIGN[l]) walk(`SIGN.${l}`, SIGN[l], l);
    return out;
  }

  // ---------------------------------------------------------------- the in-game IME: candidates
  // candidates(raw, l) → [{ s (what goes in), r (its reading), en (meaning, for LEX words), rest (letters left composing) }].
  // zh: words and characters whose toneless pinyin is the letters (or the whole run converted word by word), then words
  // starting with them, then words covering their start. ja: words read that way (kanji, katakana), the run converted word
  // by word, the hiragana, the katakana, then words covering its start.
  const score = (s, l) => { const e = D[l].words.get(s); return (D[l].en.has(s) ? 1000 : 0) + (e ? e.n : 0); };
  const byFreq = (set, l) => [...(set || [])].sort((a, b) => score(b, l) - score(a, l));
  function readingOf(s, l) {
    const e = D[l].words.get(s);
    if (l === 'zh') return pyJoin((e ? e.r : lookup(s, 'zh').map(p => p.r).join(' ')).split(' ').filter(Boolean));
    return romaji(e ? e.r : lookup(s, 'ja').map(p => p.r || p.s).join(''));
  }
  function convert(key, l) {                // the cheapest cover of a run by dictionary words (zh: letters; ja: kana, which may pass)
    const n = key.length, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(null), M = l === 'zh' ? D.zh.keys : D.ja.kana;
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      if (best[i] === Infinity) continue;
      if (l === 'ja' && best[i] + 1 < best[i + 1]) { best[i + 1] = best[i] + 1; prev[i + 1] = { i, s: key[i], kana: true }; }
      for (let k = 1; k <= Math.min(24, n - i); k++) {
        const set = M.get(key.slice(i, i + k)), c = best[i] + (l === 'ja' && k === 1 ? 1.5 : 1);
        if (set && c < best[i + k]) { best[i + k] = c; prev[i + k] = { i, s: byFreq(set, l)[0] }; }
      }
    }
    if (best[n] === Infinity) return '';
    let s = '', j = n, words = 0;
    while (j > 0) { const p = prev[j]; s = p.s + s; if (!p.kana) words++; j = p.i; }
    return l === 'zh' && words < 2 ? '' : s;
  }
  const restAfter = (raw, k) => { let n = 0, i = 0; for (; i < raw.length && n < k; i++) if (/[a-z]/i.test(raw[i])) n++; return raw.slice(i).replace(/^'+/, ''); };
  function rawRest(raw, pre) { for (let j = 1; j <= raw.length; j++) if (toKana(raw.slice(0, j), { final: true }) === pre) return raw.slice(j); return null; }
  function candidates(raw, l) {
    l = l || lang(); ensure();
    const out = [], have = new Set();
    const add = (s, rest = '', ex = false) => { const k = s + '|' + rest; if (!s || have.has(k)) return; have.add(k); out.push({ s, r: readingOf(s, l), en: D[l].en.get(s) || '', rest, ex }); };
    if (l === 'zh') {
      const key = toneless(raw);
      if (!key) return out;
      const exact = byFreq(D.zh.keys.get(key), 'zh');
      if (!exact.length) add(convert(key, 'zh'), '', true);
      exact.forEach(s => add(s, '', true));
      if (key.length >= 2) { const more = []; for (const [k, set] of D.zh.keys) if (k.length > key.length && k.startsWith(key)) more.push(...set); byFreq(more, 'zh').slice(0, 6).forEach(s => add(s)); }
      for (let k = key.length - 1; k >= 1 && out.length < 27; k--) byFreq(D.zh.keys.get(key.slice(0, k)), 'zh').slice(0, 4).forEach(s => add(s, restAfter(raw, k)));
      return out.slice(0, 27);
    }
    const kana = toKana(raw, { final: true });
    if (!kana) return out;
    byFreq(D.ja.keys.get(canonKana(kana)), 'ja').forEach(s => add(s, '', true));
    if (/[td][iu]/i.test(raw)) byFreq(D.ja.keys.get('\u0001' + canonKana(kana)), 'ja').forEach(s => add(s, '', true));      // (a ティ word typed «ti»: extK)
    const sent = convert(kana, 'ja');
    if (sent && sent !== kana) add(sent, '', true);
    add(kana); add(toKata(kana));
    for (let k = kana.length - 1; k >= 1 && out.length < 27; k--) {
      const rest = rawRest(raw, kana.slice(0, k));
      if (rest !== null) byFreq(D.ja.kana.get(kana.slice(0, k)), 'ja').forEach(s => add(s, rest));
    }
    return out.slice(0, 27);
  }

  // ---------------------------------------------------------------- the in-game IME: keys
  // In character mode, typing letters into an attached box composes: zh shows the letters and lists candidates as you type
  // (Space or Enter takes the highlighted one, 1–9 picks, Tab / arrows move); ja turns rōmaji into kana as you type, Space or
  // Tab lists the candidates, 1–9 or a click picks, Enter commits. Shift+letter types a Latin capital; punctuation turns
  // full-width; Esc undoes. A real OS IME still works: while it composes, these keys are left alone. In pinyin mode,
  // a tone digit after a syllable puts the mark on it (ni3 → nǐ). One capture listener on window, so a box's own Enter / Tab /
  // Esc handlers only see the keys the IME doesn't use; every change fires an 'input' event.
  const IME = { inputs: new WeakSet(), c: null, box: null, self: false, os: false, installed: false };
  const FW = { zh: { ',': '，', '.': '。', '?': '？', '!': '！', ':': '：', ';': '；', '(': '（', ')': '）' },
    ja: { ',': '、', '.': '。', '?': '？', '!': '！', ':': '：', ';': '；', '(': '（', ')': '）', '[': '「', ']': '」' } };
  function attachIME(el) {
    if (!el || IME.inputs.has(el)) return el;
    IME.inputs.add(el);
    if (!IME.installed) { IME.installed = true; addEventListener('keydown', onKey, true); }
    el.addEventListener('blur', () => { if (IME.c && IME.c.el === el) finish(); });
    el.addEventListener('pointerdown', () => { if (IME.c && IME.c.el === el) finish(); });
    el.addEventListener('input', () => { if (!IME.self && IME.c && IME.c.el === el) end(); });
    el.addEventListener('compositionstart', () => { IME.os = true; if (IME.c && IME.c.el === el) finish(); });
    el.addEventListener('compositionend', () => { IME.os = false; });
    return el;
  }
  function onKey(e) {
    const el = e.target;
    if (!el || !IME.inputs.has(el) || e.isComposing || e.keyCode === 229 || IME.os) return;
    // (a box left focused in a panel that's gone (core.js Input.boxGone) composes nothing: the key is the game's, the box lets go.
    // Mimo's name box kept the keyboard after naming, and the next E opened the list on «e». The user, 2026-12-29)
    if (typeof Input !== 'undefined' && Input.boxGone && Input.boxGone(el)) { if (IME.c && IME.c.el === el) cancel(); try { el.blur(); } catch (er) { /* */ } return; }
    const l = lang();
    if (!isCJK(l)) return;
    if (mode(l) !== 'chars') { if (l === 'zh') toneKey(e, el); return; }
    const c = IME.c && IME.c.el === el ? IME.c : null, k = e.key;
    const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.ctrlKey || e.metaKey || e.altKey) { if (c) finish(); return; }
    if (/^[a-z]$/i.test(k) && (c || !e.shiftKey)) { eat(); if (!c) begin(el); Object.assign(IME.c, { raw: IME.c.raw + k.toLowerCase(), open: false, sel: 0 }); update(); return; }
    if (c) {
      const list = c.list || [];
      switch (k) {
        case "'": eat(); c.raw += "'"; update(); return;
        case '-': if (l === 'ja') { eat(); c.raw += '-'; c.open = false; update(); return; } break;
        case 'Backspace': eat(); c.raw = c.raw.slice(0, -1); c.open = false; c.sel = 0; if (c.raw) update(); else cancel(); return;
        case 'Escape': eat(); if (c.open) { c.open = false; update(true); } else cancel(); return;
        case 'Enter': eat(); if (l === 'zh' ? list.length : c.open) { if (c.sel < 0) nudge(); else pick(c.sel); } else finish(); return;
        case ' ': eat(); if (l === 'zh') { if (!list.length) finish(); else if (c.sel < 0) nudge(); else pick(c.sel); } else move(c.open ? 1 : 0); return;
        case 'Tab': eat(); move(e.shiftKey ? -1 : 1); return;
        case 'ArrowDown': case 'ArrowRight': eat(); move(1); return;
        case 'ArrowUp': case 'ArrowLeft': eat(); move(-1); return;
        case 'PageDown': eat(); move(9); return;
        case 'PageUp': eat(); move(-9); return;
      }
      if (/^[1-9]$/.test(k) && (l === 'zh' || c.open) && list.length) { eat(); pick(Math.max(0, Math.floor(c.sel / 9) * 9) + (+k) - 1); return; }
      if (!FW[l][k] && !/^[0-9]$/.test(k)) { eat(); return; }          // (other keys do nothing while composing)
      if (l === 'zh' && list.length && c.sel < 0) { eat(); nudge(); return; }      // (a practice list: pick first)
      if (l === 'zh' && list.length) pick(c.sel); else finish();       // (punctuation and digits: commit first, then type them)
    }
    if (FW[l][k]) { eat(); insert(el, FW[l][k]); }
  }
  function begin(el) {
    const a = el.selectionStart == null ? el.value.length : el.selectionStart, b = el.selectionEnd == null ? a : el.selectionEnd;
    if (b > a) el.value = el.value.slice(0, a) + el.value.slice(b);
    IME.c = { el, start: a, len: 0, raw: '', list: [], sel: 0, open: false, pq: 0, miss: null, salt: Math.random().toString(36).slice(2, 8) };
  }
  const fire = el => { IME.self = true; try { el.dispatchEvent(new Event('input', { bubbles: true })); } finally { IME.self = false; } };
  function put(c, text) {
    const el = c.el, v = el.value, p = c.start + text.length;
    el.value = v.slice(0, c.start) + text + v.slice(c.start + c.len);
    c.len = text.length;
    try { el.setSelectionRange(p, p); } catch (e) { /* (not a text box) */ }
    fire(el);
  }
  function insert(el, text) {
    const a = el.selectionStart == null ? el.value.length : el.selectionStart, b = el.selectionEnd == null ? a : el.selectionEnd;
    el.value = el.value.slice(0, a) + text + el.value.slice(b);
    try { el.setSelectionRange(a + text.length, a + text.length); } catch (e) { /* (not a text box) */ }
    fire(el);
  }
  function update(keep) {
    const c = IME.c, l = lang();
    if (!c) return;
    if (!keep) { c.list = candidates(c.raw, l); c.miss = null; c.nudged = false; practice(c, l); }
    const sel = c.list[c.sel];
    put(c, l === 'zh' ? c.raw : c.open && sel ? sel.s + toKana(sel.rest || '') : toKana(c.raw));
    drawBox();
  }
  function move(d) {
    const c = IME.c, n = c ? (c.list || []).length : 0;
    if (!n) return;
    if (lang() === 'ja' && !c.open) { c.open = true; c.sel = c.pq ? -1 : 0; }
    else c.sel = c.sel < 0 ? (d > 0 ? 0 : n - 1) : ((c.sel + d) % n + n) % n;
    update(true);
  }
  function pick(i) {
    const c = IME.c, x = c && (c.list || [])[i];
    if (!x) return;
    if (x.dis) {            // (a look-alike: it says what it is instead of going in)
      x.no = true; c.miss = x; c.sel = -1;
      try { if (typeof Sound !== 'undefined' && Sound.play) Sound.play('wrong'); } catch (e) { /* (no sound) */ }
      update(true); return;
    }
    put(c, x.s);
    if (x.rest) { Object.assign(c, { start: c.start + x.s.length, len: 0, raw: x.rest, open: false, sel: 0 }); update(); } else end();
  }
  function finish() { const c = IME.c; if (!c) return; if (lang() === 'ja' && !c.open) put(c, toKana(c.raw, { final: true })); end(); }
  function cancel() { const c = IME.c; if (c) put(c, ''); end(); }
  function end() { IME.c = null; if (IME.box) IME.box.style.display = 'none'; }
  // Space / Enter with nothing picked yet (a practice list): the box shakes and says so
  function nudge() {
    const c = IME.c;
    if (!c) return;
    c.nudged = true; drawBox();
    const b = IME.box;
    if (b) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
  }
  // The IME's list is a help, never a quiz. The user, 2026-12-28: «always show the english translation + pinyin for the character
  // versions of a language when typing for an attack or when mimo asks you because that means you are typing the word correctly,
  // you just aren't sure which character the word is … the skill of recognizing which characters are which will come later».
  // (It was a quiz in the reading help's 'fade' and 'hover' modes, 2026-12-23: the words read that way, bare and shuffled, nothing
  // highlighted.) Now every choice shows its reading and English (drawBox), and a word you know, else one you've met, comes first,
  // so Space takes it. Telling characters apart has drills of its own (the script school).
  const metC = (ch, l) => { const m = (MS[l] || {})[ch]; return !!m && (m.r > 0 || m.u > 0 || !!m.k || !!m.l); };
  const hanOf = (s, l) => [...s].filter(ch => tracked(ch, l) && isHan(ch));
  const metW = (s, l) => { const cs = hanOf(s, l); return cs.length > 0 && cs.every(ch => metC(ch, l)); };
  const knownW = (s, l) => { const cs = hanOf(s, l); return cs.length > 0 && cs.every(ch => known(ch, l)); };
  function practice(c, l) {
    c.pq = 0;
    const list = c.list || [];
    if (!list.length) return;
    const ex = list.filter(x => x.ex && !x.rest && hanOf(x.s, l).length);
    const target = ex.find(x => knownW(x.s, l)) || ex.find(x => metW(x.s, l));
    if (target && target !== list[0]) c.list = [target].concat(list.filter(x => x !== target));
  }
  // the candidate box, just above the text box (below it when there's no room)
  function drawBox() {
    const c = IME.c, l = lang();
    if (!c) { end(); return; }
    let b = IME.box;
    if (!b) {
      b = IME.box = document.createElement('div'); b.id = 'cjk-ime';
      b.addEventListener('pointerdown', e => { e.preventDefault(); const it = e.target.closest('[data-i]'); if (it) pick(+it.dataset.i); });
      b.addEventListener('mousedown', e => e.preventDefault());
      document.body.appendChild(b);
    }
    const list = c.list || [], showList = l === 'zh' || c.open, page = Math.max(0, Math.floor(c.sel / 9) * 9), tag = LANGTAG[l].chars;
    const quiz = showList && c.pq > 0 && c.sel < 0, helpOn = help() !== 'known';
    const tip = c.miss ? `✗ ${c.miss.s} is ${c.miss.r}${c.miss.en ? ' (' + c.miss.en + ')' : ''}. Pick again`
      : quiz ? 'Which one is it? Read them: 1–9 or a click picks · Tab: next · Esc: undo'
      : l === 'zh' ? (list.length ? 'Space / Enter: the highlighted one · 1–9: pick · Tab: next · Esc: undo' : 'No characters for that yet · Enter keeps the letters')
      : showList ? '1–9 or click: pick · Space / Tab: next · Enter: use it · Esc: back to kana' : 'Space: kanji & katakana · Enter: keep the kana';
    // (every choice with its reading and English: you know the word, the list tells you which characters it is)
    const gloss = x => (x.r || x.en ? `<small>${escH(x.r || '')}${x.en ? (x.r ? ' · ' : '') + escH(x.en) : ''}</small>` : '');
    b.innerHTML = `<div class="ime-head"><b lang="${tag}">${escH(l === 'zh' ? c.raw : toKana(c.raw))}</b><small${c.miss || (quiz && c.nudged) ? ' class="hint"' : ''}>${escH(tip)}</small></div>`
      + (showList && list.length ? '<div class="ime-list">' + list.slice(page, page + 9).map((x, k) => `<span class="ime-c${page + k === c.sel ? ' on' : ''}${page + k < c.pq ? ' q' : ''}${x.no ? ' no' : ''}" data-i="${page + k}"`
        + `${helpOn && !x.no ? ` title="${escH(x.r + (x.en ? ' · ' + x.en : ''))}"` : ''}>`
        + `<kbd>${k + 1}</kbd><b lang="${tag}">${escH(x.s)}${x.rest ? '<i>…</i>' : ''}</b>${gloss(x, page + k)}</span>`).join('')
        + (list.length > 9 ? `<span class="ime-more">${page / 9 + 1}/${Math.ceil(list.length / 9)}</span>` : '') + '</div>' : '');
    b.style.display = 'block';
    const r = c.el.getBoundingClientRect(), h = b.offsetHeight, w = b.offsetWidth;
    b.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left)) + 'px';
    b.style.top = (r.top - h - 8 >= 4 ? r.top - h - 8 : r.bottom + 8) + 'px';
  }
  // pinyin mode: a tone digit right after a syllable puts its mark on it (ni3 → nǐ, lv4 → lǜ; 5 = neutral, no mark)
  function toneKey(e, el) {
    if (!/^[1-5]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    const pos = el.selectionStart;
    if (pos == null || pos !== el.selectionEnd) return;
    const run = (el.value.slice(0, pos).match(/[a-zA-ZüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]+$/) || [''])[0];
    const flat = run.normalize('NFD').replace(/[̀́̄̌]/g, '').normalize('NFC');
    if (!run || flat.length !== run.length) return;
    const segs = segment(toneless(flat)), last = segs[segs.length - 1] || '';
    if (!SYL.has(last) && !SYL_X.has(last)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const syl = flat.slice(flat.length - last.length), marked = markTone(syl, +e.key), at = pos - syl.length;
    el.value = el.value.slice(0, at) + marked + el.value.slice(pos);
    try { el.setSelectionRange(at + marked.length, at + marked.length); } catch (err) { /* (not a text box) */ }
    fire(el);
  }

  // ---------------------------------------------------------------- fonts, speech, picking a language's text
  // System fonts only. HTML: anything with lang="zh-Hans" / lang="ja" gets its stack (html() sets it). Canvas: while the
  // game is in zh or ja, every ctx.font gets the stack added before its generic family, so signs, boards and the mini-map
  // draw the right glyphs (Japanese kanji shapes, not Chinese ones) without each file knowing.
  const FONTS = { zh: '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Noto Sans SC"',
    ja: '"Yu Gothic UI", "Yu Gothic", "Meiryo", "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP"' };
  const font = l => FONTS[l || lang()] || '';
  (function canvasFonts() {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, 'font');
    if (!d || !d.set || !d.get) return;
    const GEN = /,?\s*(sans-serif|serif|monospace|cursive|fantasy|system-ui)\s*$/i;
    Object.defineProperty(P, 'font', { configurable: true, enumerable: d.enumerable, get() { return d.get.call(this); },
      set(v) {
        const l = lang();
        // (zh: Georgia has no ǎ ǐ ǒ ǔ ǚ, so pinyin on a gravestone or a sign would get a loose caron; Cambria has them and looks
        // the closest. See the HTML rule in css() below)
        if (l === 'zh' && typeof v === 'string') v = v.replace(/\bGeorgia\b/g, 'Cambria');
        if (isCJK(l) && typeof v === 'string' && !v.includes(l === 'zh' ? 'YaHei' : 'Yu Gothic')) {
          const m = v.match(GEN);
          v = m ? v.slice(0, m.index) + ', ' + FONTS[l] + ', ' + m[1] : v + ', ' + FONTS[l] + ', sans-serif';
        }
        d.set.call(this, v);
      } });
  })();
  (function css() {
    if (typeof document === 'undefined' || document.getElementById('cjk-css')) return;
    const s = document.createElement('style'); s.id = 'cjk-css';
    s.textContent = `
      [lang="zh-Hans"] { font-family: ${FONTS.zh}, sans-serif; }
      [lang="ja"] { font-family: ${FONTS.ja}, sans-serif; }
      /* (pinyin in Georgia text: Georgia has no ǎ ǐ ǒ ǔ ǚ, so Chrome builds them from a letter and a loose caron, «Wo ̌»; Cambria has
         them and looks the closest. The places that set game text in Georgia: books, the cover, Rosa's letter and other inline
         Georgia, the finale's titles and credits, the final battle's hour card. exam_ui.js and life_ui.js have their own rule) */
      #rd .rd-body [lang="zh-Latn"], #rd .rd-cover h2 [lang="zh-Latn"], [style*="Georgia"] [lang="zh-Latn"], .card.fin-card .big [lang="zh-Latn"],
      #fin-cred .fin .big [lang="zh-Latn"], #fin-cred .roll h2 [lang="zh-Latn"], #fin-cred .roll .last [lang="zh-Latn"], #fins-act .t [lang="zh-Latn"],
      #fb-hour [lang="zh-Latn"] { font-family: Cambria, "Times New Roman", serif; }
      .cjk ruby { ruby-position: over; ruby-align: center; }
      .cjk rt { font: 600 .58em/1.1 "Segoe UI", system-ui, sans-serif; letter-spacing: 0; opacity: .82; text-transform: none; }
      .cjk-ja rt { font-family: "Segoe UI", ${FONTS.ja}, sans-serif; }
      .cjk.cjk-ruby { line-height: 2.05; }
      .cjk rt.cjk-fade { animation: cjkfade 2.4s ease-in .8s forwards; }
      @keyframes cjkfade { to { opacity: 0; } }
      /* (the character a reading check asks for, js/readcheck.js) */
      .cjk .cjk-q { background: #ffe066; color: #2b2235; border-radius: 5px; box-shadow: 0 0 0 3px #ffe066, 0 0 0 5px #2b2235; animation: cjkq 1.1s ease-in-out infinite alternate; }
      @keyframes cjkq { to { box-shadow: 0 0 0 3px #ffe066, 0 0 0 5px #d6453a; } }
      #cjk-ime { position: fixed; z-index: 40; display: none; max-width: min(560px, calc(100vw - 12px)); background: #fffaf0; color: #2b2235; border: 2.5px solid #2b2235;
        border-radius: 12px; padding: 6px 9px 7px; box-shadow: 0 5px 0 rgba(43,34,53,.2); font: 600 14px "Segoe UI", system-ui, sans-serif; pointer-events: auto; }
      #cjk-ime .ime-head { display: flex; align-items: baseline; gap: 10px; }
      #cjk-ime .ime-head b { font-size: 18px; border-bottom: 2px dotted #d6453a; }
      #cjk-ime .ime-head small { font-size: 11px; opacity: .6; }
      #cjk-ime .ime-list { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
      #cjk-ime .ime-c { display: inline-flex; align-items: baseline; gap: 4px; padding: 2px 7px; border-radius: 8px; border: 2px solid rgba(43,34,53,.15); background: #fff; cursor: pointer; }
      #cjk-ime .ime-c.on, #cjk-ime .ime-c:hover { border-color: #2b2235; background: #fff3c4; }
      #cjk-ime .ime-c kbd { font: 800 10px "Segoe UI", sans-serif; opacity: .6; }
      #cjk-ime .ime-c b { font-size: 20px; color: #d6453a; } #cjk-ime .ime-c b i { font-size: 12px; opacity: .6; }
      #cjk-ime .ime-c small { font-size: 11px; opacity: .7; }
      #cjk-ime .ime-more { align-self: center; font-size: 11px; opacity: .55; }`;
    document.head.appendChild(s);
  })();
  // Say a zh / ja text (notation) with a zh-CN / ja-JP voice, in characters (a voice can't read pinyin). false: no voice.
  function say(src, l) {
    l = l || lang();
    if (typeof Sound === 'undefined' || !Sound.say || src == null) return false;
    if (!isCJK(l)) return Sound.say(String(src), l);
    const text = chars(src, { lang: l }).replace(/[{}]/g, '');
    return Sound.say(text, l === 'zh' ? 'zh-CN' : 'ja-JP') || Sound.say(text, l);
  }
  // pickLang (core.js): a table's text for a language, English (never Spanish) when zh / ja is missing. text(): the same,
  // as plain text in the mode (for a canvas).
  const pickT = (T, l, fb) => (typeof pickLang === 'function' ? pickLang(T, l, fb) : T && (T[l || lang()] || T.es));
  const text = (T, l, fb) => { l = l || lang(); const v = pickT(T, l, fb); return isCJK(l) && typeof v === 'string' ? plain(v, { lang: l }) : v; };
  const tag = (l, m) => (isCJK(l || lang()) ? LANGTAG[l || lang()][m || mode(l)] : (l || lang()));

  // A word called out, the way each language writes it: «¡Salta!», «Pula!», «Spring!»; in characters «跳！», «押して！» (a
  // full-width ！, no capital); in pinyin / rōmaji «Tiào!», «Oshite!» (a capital, as a sentence). For every language: it's
  // here because every module loads after this one. 2026-12-10 (the final polish pass: 18 modules had a copy of their own,
  // most with an ASCII «!» after characters)
  function exclaim(w, l) {
    const s = String(w == null ? '' : w).trim(), L = l || lang();
    if (!s) return s;
    if (/[\u3005\u3007\u3041-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]$/.test(s)) return s + '！';
    return (L === 'es' && s[0] !== '¡' ? '¡' : '') + s.replace(/^(¡?)(\p{Ll})/u, (m, o, c) => o + c.toUpperCase()) + '!';
  }
  // a word asked back, the same way: «鐘？», «¿Campana?», «Kane?» (final polish, 2026-12-11: Mimo's «heard it again» check said «鐘?»)
  function asked(w, l) {
    const s = String(w == null ? '' : w).trim(), L = l || lang();
    if (!s) return s;
    if (/[\u3005\u3007\u3041-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]$/.test(s)) return s + '？';
    return (L === 'es' && s[0] !== '¿' ? '¿' : '') + s.replace(/^(¿?)(\p{Ll})/u, (m, o, c) => o + c.toUpperCase()) + '?';
  }
  // «who: what», the way the language writes it: after a name in characters a full-width «：» and no space («陈爷爷：大家好！»,
  // «ローザ：…»), else «: » («Abuela: …», «Chén yéye: …»). 2026-12-10 (the final polish pass: a phone banner, a result line)
  function said(who, what = '') {
    const a = String(who == null ? '' : who);
    return a + (/[\u3005\u3007\u3041-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]$/.test(a) ? '：' : ': ') + String(what == null ? '' : what);
  }
  return { exclaim, asked, said, isCJK, lang, mode, setMode, bind, onChange, isHan, isKana, isPunct, hasCJK, toHira, toKata, toKana, romaji,
    toneless, markTone, toneOf, pyJoin, segment, parse, split, addSource, addNames, lookup, dict: D, ensure, morae, units, html, plain, len, roman, chars, enText, readRun, asciiPunct,
    canon, canonLoose, same, similar, contains, typed, wordOf, matchAt, looseK, THRESH, seen, used, known, learn, forget, mastery, stats, toJSON, fromJSON, reset, validate, validateAll,
    candidates, attachIME, ime: IME, font, FONTS, say, pick: pickT, text, tag, kept, wordAt, sayOf, WJ,
    help, setHelp, HELPS, SHOW, bare, peek, peekAt, lookAt,
    quizPick, quizSet, quizOn, quizAnswer, quizDone, mark, recent, CHECK, addMeaning,          // (the reading checks: js/readcheck.js)
    mimoSrc, mimoNames, mimoCanon, mimoFix, addNamed, MIMO_SOUND,          // (Mimo's name in the language: js/mimoname.js)
    // tests: type into an attached box as if from the keyboard ('nihao ', with {Enter} {Tab} {Esc} {Backspace} {Shift} keys)
    _type(el, keys) {
      const K = { Enter: 'Enter', Tab: 'Tab', Esc: 'Escape', Backspace: 'Backspace', Down: 'ArrowDown', Up: 'ArrowUp' };
      for (const m of String(keys).matchAll(/\{(\w+)\}|./gu)) {
        const key = m[1] ? K[m[1]] || m[1] : m[0], ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        if (el.dispatchEvent(ev) && key.length === 1) { const a = el.selectionStart, b = el.selectionEnd; el.value = el.value.slice(0, a) + key + el.value.slice(b); el.setSelectionRange(a + 1, a + 1); fire(el); }
      }
      return el.value;
    } };
})();
