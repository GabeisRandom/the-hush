'use strict';
// MIX: every line in free talk, reading and the phone, mixed by the weave (DESIGN.md 16; the weave is 12.4 and 14.8).
// The user: "Everything should be a mix until it all eventually becomes your target language." So a person's line, a
// question, a prompt or one of Mimo's lines is the English line with the words you know shown in the language (glossed
// small the first few times, like the story's weave), and whole sentences in the language only come as the weave rises
// (UI.fullLine: a growing share from 0.48, all of them from 0.70). EN stays a help button.
//
// How a line is mixed: the line in the language is analyzed (DICT; zh / ja one notation chunk at a time), and each word you
// know is matched to the English translation through its gloss (a word's `en`, its plural, a verb's forms: eat, eats, ate,
// eaten, eating), checked against the form it has in the language (comí ↔ ate, not "did … eat"). A match that isn't sure
// (two candidates, a count that doesn't line up, a helper verb in the way) leaves the English.
//   MIX.line(t, en, o) → { full, html, en, under, parts }   o: { key, force (ids taught just now), count (note the woven
//        words: once per line said), noFull, whole (always whole in the language, whatever the weave: a scene that is, as the
//        ticket clerk's in zh / ja), pos (the parts of speech that may swap) }
//   MIX.html(t, en, o) · MIX.parts(t, en, o) · MIX.tlHTML(t, mark) · MIX.note(parts)
//   MIX.newWords(t, o) → the words of a line you haven't met yet (DICT.level < 2, not taught): what to pre-teach
//   MIX.known(id) · MIX.mode(entry) · MIX.taught(id) (you used a pre-taught word right) · MIX.isTaught(id) · MIX.words(t)
// State: G.state.talk.mix { wv: { lang: { id: n } }, taught: { lang: { id: { n, at } } } } (talk.js keeps it in the save).
// Needs lexicon.js (LEX), dict.js (DICT), ui.js (UI.fullLine, UI.partsHTML), cjk.js for zh / ja. Without UI (the test pages)
// it falls back to the line in the language. `under` is always false now (DESIGN.md 17.3: the English only on request, EN).
// The polish pass (2026-11-29): fixed expressions are woven whole or not at all («Buenos días», never «Buenos morning»; zh / ja
// expressions and a verb with its helper written over two or three chunks are one word), an infinitive never takes an English
// -ing («stopped [venir]»), a ja て-form only stands for a command it really is («[聞|き]いて ください» "Listen!", never "Let's
// [聞いて]"), and a few senses a word only has in other sentences are left out (zh 还 is never "even"). MIX._.ON switches each one
// off for the measurements (mix-test.js compare()).
// Polish round 2 (2026-11-29): the modal "have to" never takes the verb "have" («tengo» que, ある); a phrasal verb ("come back",
// "give up", "Come in!") is woven whole or not at all; an adjective and its noun show in the line's order ("the [cuarto] [nuevo]");
// "a" / "an" fits the woven word's sound in every reading mode ("an [ichi]"); in zh / ja characters, two woven words that are next to
// each other in the line are written together («很好», not «很 好»).
// Polish round 3 (2026-11-30): a verb whose own meaning holds a direction (subir, salir, 回来, 戻る…) is one word for the English's
// plain verb of moving with that direction ("She [sube] to the [templo]" for "climbs up"); a run of modifiers before an English noun
// isn't put in the line's order ("old [plata] ingots", never "[plata] [antiguo] ingots").
// Polish round 4 (2026-11-30): a capitalized multi-word English name ("the Great Mill", "Port Brisa") is woven whole, as one part the
// way the line writes it ("the [Gran Molino]", "[Puerto Brisa]"), or not at all, never "the Great [molino]"; es / pt commands to
// «ustedes» / «usted» (vocês / você) weave, though their form is the subjunctive's («¡Bajen!», «Voltem»); a de «Sie» command keeps
// its «Sie» ("[Gehen Sie] home!").

const MIX = (() => {
  const L = () => (typeof LEX !== 'undefined' ? LEX.lang : 'es');
  const isC = () => typeof CJK !== 'undefined' && CJK.isCJK(L());
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const W = () => { try { return LEX.weave(); } catch (e) { return 0; } };
  // the polish pass's rules (all on; the tests switch one off to count what it changes): phrase (a fixed expression in the line, whole
  // or not at all), enSet (a greeting or set phrase in the English, the same), ingInf (no infinitive for an English -ing), jaTe (a て-form
  // only for a command), cjMerge (zh / ja expressions and helpers over several chunks), drop (senses a word never has here: zh 还 "even")
  // Polish round 2: haveTo (the modal "have to" is never the verb "have"), phrasal (a phrasal verb whole or not at all), order (an
  // adjective and its noun in the line's order), article (a / an by the woven word's sound, zh / ja too), cjJoin (zh / ja in
  // characters: two woven words that are next to each other in the line are written together, 很好)
  // Polish round 3: dir (a direction verb takes the English's plain verb of moving with its particle, "climbs up" «sube»), mods (a run
  // of modifiers before an English noun stays in the English order, only its last word woven)
  // Polish round 4: names (a capitalized multi-word English name, whole or not at all), formal (es / pt commands in the subjunctive's
  // form, «¡Bajen!», «Voltem», and de «Gehen Sie» with its «Sie»), notDo (a verb whose English starts with "not" takes the "do" before
  // it: "They [合不来]")
  // The last leftovers: sepUnit (de: a verb with its particle right after it is one word, «Kommt zurück!», «Komm rein!»)
  const ON = { phrase: true, enSet: true, ingInf: true, jaTe: true, cjMerge: true, drop: true, haveTo: true, phrasal: true, order: true, article: true, cjJoin: true, dir: true, mods: true, names: true, formal: true, notDo: true, sepUnit: true };
  function ok() {
    try { return typeof UI !== 'undefined' && typeof UI.partsHTML === 'function' && typeof UI.fullLine === 'function' && typeof LEX !== 'undefined' && typeof LEX.weave === 'function' && typeof DICT !== 'undefined' && DICT.ready(); } catch (e) { return false; }
  }

  // ============================================================ state (in the save, through TALK.state; a memory copy without it)
  const mem = { wv: {}, taught: {} };
  function st() {
    let t = null; try { t = typeof TALK !== 'undefined' ? TALK.state : null; } catch (e) { t = null; }
    if (!t) return mem;
    if (!t.mix || typeof t.mix !== 'object') t.mix = { wv: {}, taught: {} };
    if (!t.mix.wv) t.mix.wv = {}; if (!t.mix.taught) t.mix.taught = {};
    return t.mix;
  }
  const per = k => { const s = st()[k], l = L(); return s[l] || (s[l] = {}); };
  const isTaught = id => !!per('taught')[id];
  function taught(id) { if (!id) return; const t = per('taught'), r = t[id] || (t[id] = { n: 0, at: 0 }); r.n++; r.at = Math.round(Date.now() / 1000); }
  // the learner's record of a headword, read without creating one (DICT.st would)
  const rec = id => { try { const m = DICT.toJSON().M; return (m && m[L()] && m[L()][id]) || null; } catch (e) { return null; } };
  const level = id => { try { return DICT.level(id); } catch (e) { return 0; } };
  // A headword's LEX item (Mimo's word, or an everyday chunk): its own link (entry.lex), else an everyday chunk with the same
  // spelling («sí» is c.yes), or a world word that's the same noun. (Never a battle verb: LEX keeps those as commands, «nada»
  // swim! is not «nada» nothing.)
  let rev = null, revKey = '', revAt = 0;
  const keyOf = s => (isC() ? CJK.chars(String(s), { lang: L() }).replace(/\s+/g, '') : String(s).toLowerCase().trim());
  function revLex() {
    const t = Date.now();
    if (rev && revKey.startsWith(L() + ':') && t - revAt < 3000) return rev;        // (looked at again every few seconds: modules add words)
    const ids = LEX.ids(), k = L() + ':' + ids.length; revAt = t;
    if (rev && revKey === k) return rev;
    rev = new Map(); revKey = k;
    for (const id of ids) { const it = LEX.item(id); if (it && (it.kind === 'chunk' || it.kind === 'word') && it[L()]) { const f = keyOf(it[L()]); if (f && !rev.has(f)) rev.set(f, id); } }
    return rev;
  }
  function lexOf(e) {
    if (!e || typeof LEX === 'undefined') return null;
    let id = e.lex && LEX.item(e.lex) ? e.lex : null;
    if (!id && e.lemma) { const c = revLex().get(keyOf(e.lemma)), it = c && LEX.item(c); if (it && (it.kind === 'chunk' || e.pos === 'n')) id = c; }
    return id && (!isC() || LEX.has(id)) ? id : null;
  }
  // a stable share in 0..1 per word (which of your familiar words come in first: always the same ones)
  const share = id => { let h = 2166136261; const k = String(id); for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

  // ============================================================ is a word in the language for you? 'tl' (no gloss) · 'new' (glossed at first) · 'en'
  // The story's rules (ui.js slotMode) for Mimo's words, then the dictionary's: known (level 3+) always; a word you've used
  // right, or one taught in a talk, glossed at first; a familiar one (level 2: met in context 5+ times) a growing share of
  // them as the weave rises (none below 0.1, all by 0.6).
  function mode(e, w = W()) {
    if (!e || !e.id) return 'en';
    const lx = lexOf(e);
    if (lx) {
      if (LEX.taught(lx)) return 'tl';
      const it = LEX.item(lx);
      if (it.kind === 'chunk' && it.rank < Math.floor(w * 18)) return 'new';
      if (LEX.admitted(lx)) return 'new';
    }
    const lv = level(e.id);
    if (lv >= 3) return 'tl';
    const r = rec(e.id);
    if (isTaught(e.id) || (r && r.u >= 1)) return 'new';
    if (lv === 2 && share(e.id) < (w - 0.1) / 0.5) return 'new';
    return 'en';
  }
  // known enough not to need teaching (FLUENT: DICT.level < 2 and not taught in LEX is "not met")
  function known(id) {
    const e = entry(id); if (!e) return true;
    const lx = lexOf(e);
    if (lx && LEX.taught(lx)) return true;
    if (isTaught(id) || level(id) >= 2) return true;
    return mode(e) !== 'en';
  }
  const entry = id => { try { return DICT.entry(id); } catch (e) { return null; } };

  // ============================================================ the line in the language, word by word
  // es / pt / de: DICT.analyze's words; zh / ja: the notation's chunks (one word each, with its particles), each analyzed.
  // → [{ t (as written: the surface, or the chunk's plain text), src (zh / ja: the chunk, for ruby), id, pos, f, e, k (order) }]
  const CJ_CHUNK = /(?:[^\s[\]]*\[[^\]]*\])+[^\s[\]]*|\S+/g;
  const CP = ['n', 'v', 'adj', 'adv', 'int', 'num', 'phrase'];
  const cache = new Map();
  function words(t) {
    const l = L(), key = l + '|' + (isC() ? CJK.mode(l) : '') + '|' + t;
    if (cache.has(key)) return cache.get(key);
    const out = [];
    try {
      if (isC()) {
        let k = 0;
        for (const ch of String(t).match(CJ_CHUNK) || []) {
          const chars = CJK.chars(ch, { lang: l }).replace(/\s+/g, '');
          if (!chars || /^[\p{P}\p{S}\d]+$/u.test(chars)) continue;
          const ws = (DICT.analyze(chars).words || []).filter(w => !w.punct && w.id && !w.unknown);
          const main = ws.filter(w => CP.includes(w.pos));
          const w = main.length === 1 ? main[0] : (ws.length === 1 ? ws[0] : null);
          if (!w) { k++; continue; }
          out.push({ t: CJK.plain(ch, { lang: l, cap: false }), src: ch, id: w.id, pos: w.pos, f: w.f || {}, e: entry(w.id), k: k++ });
        }
      } else {
        // (via: 'clitic' when the pack read the word with a pronoun on its end, «Llámelo», «chame-o»; sep: a de particle on its own)
        // (prev: the word before it, for "to" + an infinitive; ph: the fixed expression it's part of)
        let prev = '';
        const a = DICT.analyze(t), W0 = a.words || [];
        W0.forEach((w, k) => {
          if (w.punct) { prev = ''; return; }
          if (w.id && !w.unknown) out.push({ t: w.t, id: w.id, pos: w.pos, f: w.f || {}, e: entry(w.id), name: !!w.name, k, s: w.s, end: w.e, via: w.via || '', sep: !!(w.f && w.f.sep), prev, ph: w.phrase || '' });
          prev = String(w.t || '').toLowerCase();
        });
        // the fixed expressions in it («buenos días», «por favor», «hasta luego», «medio ambiente»): { id, e, i, j (its first and last
        // word, as k), s, end, t (as written) }. parts() weaves each one whole or not at all.
        out.ph = (a.phrases || []).map(p => {
          const e = entry(p.id), i = p.at[0], j = p.at[1];
          return e && W0[i] && W0[j] ? { id: p.id, e, i, j, s: W0[i].s, end: W0[j].e, t: String(t).slice(W0[i].s, W0[j].e) } : null;
        }).filter(Boolean);
      }
    } catch (er) { /* (never throws: a line with no words just stays as it is) */ }
    if (cache.size > 600) cache.clear();
    cache.set(key, out);
    return out;
  }
  // zh / ja, for weaving: words(t), except that a fixed expression or a verb with its helper written over two or three chunks is
  // one word («[早上|zǎo shang] [好|hǎo]» good morning, «おはよう ございます», «[知|し]って います» knows / is knowing), woven whole
  // or not at all, never «[Hǎo] [zǎoshang]». Each keeps the chunk after it (nx: is a て-form a request, «[聞|き]いて ください», or
  // a link, «[聞|き]いて 、…»). (Only parts() reads these: the pre-teaching and the audits keep one word a chunk, words() above.)
  const ucache = new Map();
  function units(t) {
    const l = L(), key = l + '|' + CJK.mode(l) + '|' + (ON.cjMerge ? 1 : 0) + '|' + t;
    if (ucache.has(key)) return ucache.get(key);
    const out = [];
    try {
      const ch = (String(t).match(CJ_CHUNK) || []).map(c => ({ src: c, chars: CJK.chars(c, { lang: l }).replace(/\s+/g, '') }));
      const punct = c => !c.chars || /^[\p{P}\p{S}\d]+$/u.test(c.chars);
      const read = s => (DICT.analyze(s).words || []).filter(w => !w.punct && w.id && !w.unknown);
      let k = 0;
      for (let i = 0; i < ch.length; i++) {
        if (punct(ch[i])) continue;
        let w = null, n = 1;
        if (ON.cjMerge) {
          for (let m = Math.min(3, ch.length - i); m >= 2 && !w; m--) {
            const run = ch.slice(i, i + m); if (run.some(punct)) continue;
            const ws = read(run.map(c => c.chars).join('')), x = ws.length === 1 ? ws[0] : null;
            if (x && (x.pos === 'int' || x.pos === 'phrase' || (l === 'ja' && x.pos === 'v' && x.f && x.f.asp))) { w = x; n = m; }
          }
        }
        if (!w) { const ws = read(ch[i].chars), main = ws.filter(x => CP.includes(x.pos)); w = main.length === 1 ? main[0] : (ws.length === 1 ? ws[0] : null); }
        if (w) {
          const src = ch.slice(i, i + n).map(c => c.src).join(' '), nx = ch[i + n];
          out.push({ t: CJK.plain(src, { lang: l, cap: false }), src, id: w.id, pos: w.pos, f: w.f || {}, e: entry(w.id), k, nx: nx ? nx.chars || nx.src : '', n });
        }
        k += n; i += n - 1;
      }
    } catch (er) { /* (never throws) */ }
    if (ucache.size > 600) ucache.clear();
    ucache.set(key, out);
    return out;
  }

  // ============================================================ English: the forms a gloss can take
  const IRR = {};
  ('arise arose arisen|awake awoke awoken|bear bore born|beat beat beaten|become became become|begin began begun|bend bent bent|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|bring brought brought|build built built|burn burnt burnt|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|dig dug dug|do did done|draw drew drawn|dream dreamt dreamt|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got gotten|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|know knew known|lay laid laid|lead led led|learn learnt learnt|leave left left|lend lent lent|let let let|lie lay lain|light lit lit|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|smell smelt smelt|speak spoke spoken|spend spent spent|spin spun spun|stand stood stood|steal stole stolen|stick stuck stuck|strike struck struck|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|weep wept wept|win won won|write wrote written|fit fit fit|forbid forbade forbidden|bet bet bet|cast cast cast|spread spread spread|mistake mistook mistaken|overcome overcame overcome|dive dove dived')
    .split('|').forEach(s => { const [b, p, pp] = s.split(' '); IRR[b] = { p, pp }; });
  const BOTH = new Set(['learn', 'burn', 'dream', 'smell', 'light', 'hang', 'dive', 'show']);     // (irregular, and regular too)
  const PP_IRR = new Set(Object.values(IRR).map(x => x.pp));                                     // (gone, done, seen, been…)
  const cvc = w => /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w);
  function vForms(b) {
    const o = { base: [b], s: [], past: [], pp: [], ing: [] }, irr = IRR[b];
    o.s.push(b === 'have' ? 'has' : /(s|x|z|ch|sh|o)$/.test(b) ? b + 'es' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ies' : b + 's');
    const reg = /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed';
    if (irr) { o.past.push(irr.p); o.pp.push(irr.pp); }
    if (!irr || BOTH.has(b)) { o.past.push(reg); o.pp.push(reg); if (cvc(b)) { o.past.push(b + b.slice(-1) + 'ed'); o.pp.push(b + b.slice(-1) + 'ed'); } }
    o.ing.push(/ie$/.test(b) ? b.slice(0, -2) + 'ying' : /[^aeiouy]e$/.test(b) ? b.slice(0, -1) + 'ing' : b + 'ing');
    if (cvc(b)) o.ing.push(b + b.slice(-1) + 'ing');
    return o;
  }
  const NIRR = { man: 'men', woman: 'women', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', goose: 'geese', fish: 'fish', sheep: 'sheep', deer: 'deer', leaf: 'leaves', knife: 'knives', wife: 'wives', life: 'lives', wolf: 'wolves', half: 'halves', shelf: 'shelves', loaf: 'loaves', thief: 'thieves', potato: 'potatoes', tomato: 'tomatoes', hero: 'heroes', echo: 'echoes', grandchild: 'grandchildren' };
  const plural = w => (NIRR[w] ? [NIRR[w]] : /(s|x|z|ch|sh)$/.test(w) ? [w + 'es'] : /[^aeiou]y$/.test(w) ? [w.slice(0, -1) + 'ies'] : /fe?$/.test(w) ? [w + 's', w.replace(/fe?$/, 'ves')] : [w + 's']);
  // English words a gloss never stands for (helpers, articles, pronouns…): never swapped, in a gloss or in the line
  const STOP = new Set(('a an the to of in on at for with by from up down out off over into onto about as and or but if so than then that this these those it its '
    + 'i me my mine you your yours he him his she her hers we us our ours they them their theirs one ones be am is are was were been being do does did done doing '
    + 'will would shall should can could may might must not let get got there oneself myself yourself itself someone something somebody sb sth').split(' '));
  // glosses that read better as another English word in a line (gustar's gloss is "please (me gusta: I like it)")
  const OVR = { 'es:gustar': ['like'], 'es:encantar': ['love'], 'pt:gostar': ['like'], 'pt:adorar': ['love'], 'de:mögen': ['like'], 'de:gefallen': ['like'], 'de:gern': [], 'es:haber': [], 'pt:haver': [], 'de:werden': [] };
  // Verbs whose subject is the thing liked («me gusta» = it pleases me) never swap: "I [gusta] it", "do you [gusta]?" say it twice.
  // (Their gloss stays "like" / "love" for the new-word cards.) pt «gostar» and de «mögen» work like English, so they swap.
  const NOSWAP = new Set(['es:gustar', 'es:encantar', 'de:gefallen']);
  // a noun's number: «días» isn't "day" ("every [días]"), «día» isn't "days" (a word whose English already ends in -s takes either)
  const numberOK = (F, c) => { const nb = c.f && c.f.number; if (!nb) return true; return nb === 'p' ? F.k === 'npl' || /s$/.test(F.ws[F.ws.length - 1]) : F.k === 'n'; };
  // the little words a line puts before an infinitive itself (so "to" stays English): «a comer», «que comer», «para comer», «zu essen»
  const TO_TL = /^(a|al|de|del|para|por|sin|que|en|con|hasta|ao|à|pra|pro|sem|em|com|até|zu|um|ohne|statt)$/;
  // the language's own "be" (ser / estar / sein / です…): grammar, shown by the frames, never swapped or pre-taught as a word
  const isBe = e => !!e && (/^be\b/.test(String(e.en || '').toLowerCase()) || /^(es:(ser|estar|haber)|pt:(ser|estar|haver)|de:(sein|haben|werden)|ja:(です|だ|ます)|zh:(是|在))$/.test(e.id));
  // senses a word has, but never in a line here: zh 还 is "still", "also" (and "even" only in «比…还»: "even better"), and the English
  // "even" is a slot for 甚至 / 连…也, so 还 never takes it («还 if you are partly right»)
  const DROP = { 'zh:还': ['even'] };
  // Direction verbs (polish round 3, 2026-11-30). A verb whose own meaning holds a direction (es subir / bajar / entrar / salir /
  // volver, pt subir / descer / entrar / sair / voltar, de hinaufsteigen / zurückkommen…, zh 上 / 下 / 进 / 出 / 回 (+来 / 去), ja 上る
  // / 下りる / 入る / 出る / 戻る) is one word for the English's plain verb of moving with that direction: "climbs up" «sube», "came
  // down" «bajó», "head back" «vuelve», "get out" «sal». So "She [sube] to the [templo]", where the phrasal rule kept "She climbs up to
  // the [templo]" all English. Only the verbs that add nothing but the moving: come, go, get, head, climb (up / down), step (in / out);
  // "runs back", "swims out" keep their manner and stay English, and "get up" is standing up. zh X来 / X去 and de her- / hin- (or
  // -kommen / -gehen) say which way, toward you or away, like "come" and "go": 回来 is "come back" or "get back", never "go back".
  // In / out also take "inside" / "outside" ("Come inside!" «¡Entra!»).
  const DIR_V = {
    es: { subir: 'up', bajar: 'down', entrar: 'in', salir: 'out', volver: 'back', regresar: 'back' },
    pt: { subir: 'up', descer: 'down', entrar: 'in', sair: 'out', voltar: 'back', regressar: 'back' },
    zh: { 上: 'up', 下: 'down', 进: 'in', 出: 'out', 回: 'back', 上来: 'up<', 上去: 'up>', 下来: 'down<', 下去: 'down>', 进来: 'in<', 进去: 'in>', 出来: 'out<', 出去: 'out>', 回来: 'back<', 回去: 'back>' },
    ja: { 上る: 'up', 登る: 'up', 上がる: 'up', 下りる: 'down', 入る: 'in', 出る: 'out', 戻る: 'back', 帰る: 'back' },
  };
  const DIR_BY = { up: ['come', 'go', 'climb', 'head'], down: ['come', 'go', 'climb', 'get', 'head'], in: ['come', 'go', 'get', 'step', 'head'], out: ['come', 'go', 'get', 'step', 'head'], back: ['come', 'go', 'get', 'head'] };
  const DIR_ALSO = { in: ['inside'], out: ['outside'] }, TOWARD = new Set(['come', 'get']);
  const DE_DIR = /^(hinauf|herauf|rauf|hoch|hinunter|herunter|runter|hinab|herab|hinein|herein|rein|hinaus|heraus|raus|zurück|wieder)(gehen|kommen|steigen|klettern|kehren|fahren)$/;
  // → { d: 'up' | 'down' | 'in' | 'out' | 'back', way: '<' (toward: come, get) | '>' (away: go, head, climb, step) | '' (either) } or null
  function dirOf(e) {
    if (!e || e.pos !== 'v') return null;
    const l = L(), w = String(e.id).replace(/^[a-z]+:/, '').replace(/#.*$/, '');
    if (l === 'de') {
      const m = DE_DIR.exec(w); if (!m || (m[1] === 'wieder' && m[2] !== 'kommen')) return null;
      const d = /^(hinauf|herauf|rauf|hoch)$/.test(m[1]) ? 'up' : /^(hinunter|herunter|runter|hinab|herab)$/.test(m[1]) ? 'down' : /ein$/.test(m[1]) ? 'in' : /aus$/.test(m[1]) ? 'out' : 'back';
      return { d, way: /^her/.test(m[1]) || m[2] === 'kommen' ? '<' : /^hin/.test(m[1]) || m[2] !== 'kehren' ? '>' : '' };
    }
    const v = (DIR_V[l] || {})[w]; if (!v) return null;
    return { d: v.replace(/[<>]$/, ''), way: /[<>]$/.test(v) ? v.slice(-1) : '' };
  }
  const vcache = new Map();
  function variants(e) {
    if (!e) return [];
    if (OVR[e.id]) return OVR[e.id];
    const ck = e.id + (ON.drop ? '' : '|all') + (ON.dir ? '' : '|nodir');
    if (vcache.has(ck)) return vcache.get(ck);
    const out = [], ph = e.pos === 'phrase', drop = (ON.drop && DROP[e.id]) || [];
    // (’ as ': the English line's tokens read "I’m" as "i'm", so "I’m sorry" matches «lo siento»)
    const s = String(e.en || '').toLowerCase().replace(/’/g, "'").replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[«»"“”!?¡¿…]/g, ' ');
    // (a fixed expression's gloss is one meaning: "more or less" isn't "more" or "less"; up to five words, "nice to meet you"; its
    // "a" and "the" stay too, the longer match wins: «un poco» is "a little", «cien años» "a hundred years", «el agua» "the water",
    // «todo el lago» "the whole lake", never "a [un poco]" or "the [todo el lago]")
    for (let v of s.split(ph ? /[;,/]/ : /[;,/]|\bor\b/)) {
      v = v.replace(/\b(sb|sth|someone|something|somebody|oneself|one's|etc)\b\.?/g, ' ').replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ').trim();
      const whole = v; v = v.replace(/^(to|a|an|the) /, '');
      if (!v || v.split(' ').length > (ph ? 5 : 3) || STOP.has(v) || drop.includes(v)) continue;
      out.push(v);
      if (ph && /^(a|an|the) /.test(whole)) out.push(whole);
    }
    const r = isBe(e) ? [] : [...new Set(out)];
    // (a direction verb: the plain verbs of moving with its direction too, "climb up", "get back"; DIR_V above. nOwn: how many of
    // them are its own gloss's, the rest yield to another word's own in parts())
    r.nOwn = r.length;
    const dv = ON.dir && r.length ? dirOf(e) : null;
    if (dv) for (const m of DIR_BY[dv.d]) if (!dv.way || (dv.way === '<') === TOWARD.has(m)) for (const p of [dv.d].concat(DIR_ALSO[dv.d] || [])) if (!r.includes(m + ' ' + p)) r.push(m + ' ' + p);
    vcache.set(ck, r);
    return r;
  }
  // every English word sequence the word could be: [{ ws: ['ate'], k: 'past' }]
  // (dir: a direction verb's added form, "climb up" for «subir», not its own gloss's)
  function formsOf(e) {
    const out = [], vs = variants(e), nOwn = vs.nOwn != null ? vs.nOwn : vs.length;
    for (let vi = 0; vi < vs.length; vi++) {
      const v = vs[vi], ws = v.split(' ');
      // (a verb whose English starts with "not", zh 合不来 "not get along", 来不及: English says it with "do", "They don't get along",
      // "They do not get along", so its forms take the "do" along, "They [合不来]", never "They do [合不来]"; polish round 4)
      if (e.pos === 'v' && ON.notDo && ws[0] === 'not' && ws.length > 1) {
        const F = vForms(ws[1]), rest = ws.slice(2), add = (w0, k) => out.push({ ws: w0.concat(rest), k });
        for (const f of F.base) { add(['not', f], 'base'); add(["don't", f], 'base'); add(['do', 'not', f], 'base'); add(["doesn't", f], 's'); add(['does', 'not', f], 's'); add(["didn't", f], 'past'); add(['did', 'not', f], 'past'); }
        for (const f of F.ing) add(['not', f], 'ing');
        continue;
      }
      if (e.pos === 'v') { const F = vForms(ws[0]), dir = vi >= nOwn; for (const k of ['base', 's', 'past', 'pp', 'ing']) for (const f of F[k]) out.push(dir ? { ws: [f].concat(ws.slice(1)), k, dir } : { ws: [f].concat(ws.slice(1)), k }); }
      else if (e.pos === 'n') { out.push({ ws, k: 'n' }); for (const p of plural(ws[ws.length - 1])) if (p !== ws[ws.length - 1]) out.push({ ws: ws.slice(0, -1).concat(p), k: 'npl' }); }
      else out.push({ ws, k: 'x' });
    }
    return out;
  }

  // ============================================================ the English line, word by word
  // «…» stays as it is (the player's own words said back, a fact in the language): nothing in it is ever swapped
  // A boss's name or title stays whole: «the Gray Miller», «Grandma Echo», «the Frog King» are never woven word by word («the
  // Gray [molinero]», «the [rana] [rey]»). The titles are the battle's kind names that have a capital («Colonel Cob») plus the
  // few that don't, read from BATTLE._.RW.KIND_EN (each boss module adds its own there), so a new boss needs nothing here.
  const BOSS_EXTRA = ['the first armadillo', 'the Great Armadillo', 'Great Armadillo'];
  let nameRe = null, nameKey = '';
  function bossNames() {
    let K = null; try { K = BATTLE._.RW.KIND_EN; } catch (e) { K = null; }
    const list = BOSS_EXTRA.concat(Object.values(K || {}).map(String).filter(v => /\p{Lu}/u.test(v.replace(/^the\s+/i, ''))));
    const key = list.join('|');
    if (key !== nameKey) {
      nameKey = key;
      const fr = [...new Set(list)].sort((a, b) => b.length - a.length).map(v => v.replace(/^the\s+/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'));
      nameRe = fr.length ? fr.join('|') : null;
    }
    return nameRe;
  }
  // (a «…» fact's English right after it, «tá ligado?» (you know?), is its gloss: never woven either, or it says it twice)
  // (polish round 4: a sign's "·" or "•" between its items breaks like a comma: "Community garden · Way up")
  function enTokens(s) {
    const out = [], nm = bossNames(), re = new RegExp('«[^»]*»(?:\\s*\\([^()]*\\))?|' + (nm ? `((?<![\\p{L}'’])(?:the\\s+)?(?:${nm})(?![\\p{L}]))|` : '') + "\\p{L}+(?:['’]\\p{L}+)*", 'giu'); let m, last = 0;
    while ((m = re.exec(s))) {
      const gap = s.slice(last, m.index); last = m.index + m[0].length;
      if (m[0][0] === '«' || m[1]) { out.push({ guard: true, s: m.index, e: last, brk: true }); continue; }
      out.push({ t: m[0], low: m[0].toLowerCase().replace(/’/g, "'"), s: m.index, e: last, brk: /[,.;:!?…—–()"“”·•]/.test(gap), start: !out.length ? !/\S/.test(s.slice(0, m.index).replace(/[¿¡"“'(«\s]/g, '')) : /[.!?:]["”']?\s*$/.test(gap.replace(/[¿¡"“'(«\s]+$/, '')) || (/…["”']?\s*$/.test(gap.replace(/[¿¡"“'(«\s]+$/, '')) && /^\p{Lu}/u.test(m[0])) });     // (after «…» a lowercase word goes on with the sentence: "had… sung")
    }
    return out;
  }
  const DO = new Set(['do', 'does', 'did', "don't", "doesn't", "didn't"]);
  const MODAL = new Set(['to', 'can', 'could', 'will', 'would', 'should', 'must', 'might', 'may', "let's", 'let', "i'll", "you'll", "we'll", "they'll", "he'll", "she'll", "it'll", "i'd", "you'd", "we'd", "they'd", 'gonna', 'wanna', 'shall', "can't", "won't", "couldn't", "wouldn't", "shouldn't", 'cannot']);
  const BE = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', "i'm", "you're", "we're", "they're", "he's", "she's", "it's", "that's", "there's", "isn't", "aren't", "wasn't", "weren't"]);
  const HAVE = new Set(['have', 'has', 'had', "i've", "you've", "we've", "they've", "haven't", "hasn't", "hadn't", "i'd", "you'd", "we'd"]);
  const ADV = new Set(['not', 'never', 'always', 'just', 'also', 'really', 'still', 'already', 'often', 'even', 'only', 'usually', 'sometimes', 'ever', 'all', 'both']);
  const CONJ = new Set(['and', 'but', 'because', 'when', 'that', 'if', 'so', 'while', 'or', 'who', 'which', 'where', 'what', 'how', 'why']);
  // the helper right before a verb (skipping a "not" / "never"…), and do-support anywhere earlier in its clause
  function helperBefore(T, i) { let j = i - 1; while (j >= 0 && !T[j].guard && ADV.has(T[j].low) && !T[j + 1].brk) j--; return j >= 0 && !T[j].guard && !T[j + 1].brk ? T[j].low : ''; }
  // (do-support, or a helper fronted in a question: "Will you bring me…?" is «¿Me traes…?», so «traes» can't take "bring")
  const MODQ = new Set(['will', 'would', 'can', 'could', 'should', 'shall', 'may', 'might', 'must', "won't", "can't", "couldn't", "wouldn't", "shouldn't"]);
  function doSupport(T, i) { for (let j = i - 1; j >= 0; j--) { if (T[j].guard || T[j + 1].brk) return false; if (DO.has(T[j].low) || MODQ.has(T[j].low)) return true; if (CONJ.has(T[j].low)) return false; } return false; }
  // ------------------------------------------------------------ the English slot (the cleanup pass, 2026-11-20)
  // A woven verb has to fit the English slot it takes: finite or not, its tense, and who's doing it. «canta» is "sings" (he /
  // she / it), never "I [canta]" or "they [canta]"; «cantó» is "sang", never "Have you [cantó]"; «cantar» is "(to) sing" or
  // "singing", never "is [cantar]". Where the English can't say for sure, the English stays.
  const SUBJ = { i: [1, 's'], you: [2, '*'], he: [3, 's'], she: [3, 's'], it: [3, 's'], we: [1, 'p'], they: [3, 'p'], this: [3, 's'], that: [3, 's'],
    everyone: [3, 's'], everybody: [3, 's'], everything: [3, 's'], nobody: [3, 's'], someone: [3, 's'], somebody: [3, 's'], something: [3, 's'],
    nothing: [3, 's'], anyone: [3, 's'], anybody: [3, 's'], none: [3, 's'] };
  const CSUBJ = { "i'm": [1, 's'], "you're": [2, '*'], "we're": [1, 'p'], "they're": [3, 'p'], "he's": [3, 's'], "she's": [3, 's'], "it's": [3, 's'], "that's": [3, 's'],
    "i've": [1, 's'], "you've": [2, '*'], "we've": [1, 'p'], "they've": [3, 'p'], "i'll": [1, 's'], "you'll": [2, '*'], "we'll": [1, 'p'], "they'll": [3, 'p'],
    "he'll": [3, 's'], "she'll": [3, 's'], "it'll": [3, 's'], "i'd": [1, 's'], "you'd": [2, '*'], "we'd": [1, 'p'], "they'd": [3, 'p'] };
  const BEP = { am: [1, 's', 'pres'], is: [3, 's', 'pres'], are: [0, 'p', 'pres'], was: [0, 's', 'past'], were: [0, 'p', 'past'] };     // (a plain "is", whose verb can take it along)
  const OBJ = new Set(['me', 'him', 'us', 'them']);                  // ("let me go", "made him cry": a bare infinitive after them)
  const DETS = new Set('the a an my your his our their its these those every each some many few no any another'.split(' '));
  const PREPS = new Set('of in on at from with for near under by inside behind'.split(' '));
  const COORD = new Set(['and', 'or', 'but', 'then']);
  const NOTN = new Set([...STOP, ...CONJ, ...ADV, 'there', 'here', 'very', 'like', 'whoever', 'whatever', 'please', 'yes', 'no', 'oh', 'hey']);
  const LEADW = /^(hey|oh|ok|okay|please|now|so|well|look|listen|come|on|then|and|but|ah|ay|psst|yes|no|here|just|first|quick|quickly|together|always|never|again)$/;
  // (round 4: and the -ly adjectives, "monthly pass", "a friendly face": never an adverb that leaves a command's place, «passe»)
  const LYN = new Set(('family fly jelly belly rally ally bully lily july italy reply supply holy ugly silly lonely lovely early only '
    + 'monthly weekly yearly hourly nightly friendly lively elderly costly likely unlikely curly chilly woolly deadly jolly oily smelly hilly orderly timely').split(' '));
  const isAdv = w => ADV.has(w) || /^(hardly|barely|nearly|simply|actually|finally|suddenly|quietly|slowly|quickly|almost|probably|maybe|perhaps|soon|too|once|together|alone|gently|softly|loudly|rarely|seldom|truly|surely|certainly|again|now|then|first|well)$/.test(w) || (/ly$/.test(w) && w.length > 4 && !LYN.has(w));
  // a noun's number from its English: a name is one; men, children, people… are many; fish, sheep, deer either ('*')
  const nounNum = tok => (/^\p{Lu}/u.test(tok.t) && !tok.start ? 's' : /^(fish|sheep|deer)$/.test(tok.low) ? '*' : /(men|children|people|feet|teeth|mice|geese|police)$/.test(tok.low) ? 'p'
    : /[^s]s$/.test(tok.low) && !/(us|is|ss|ous)$/.test(tok.low) ? 'p' : 's');
  const cut = (T, j) => j < 0 || T[j].guard || T[j + 1].brk;        // (token j is in another clause, or a «…» fact)
  // the noun a phrase hangs on: "the Wall of Days", "every clock in Escarcha", "the ducks from the pond"
  function headOf(T, j) {
    for (let n = 0; n < 4; n++) {
      let k = j - 1; while (!cut(T, k) && DETS.has(T[k].low)) k--;
      if (k >= 1 && !cut(T, k) && PREPS.has(T[k].low) && !cut(T, k - 1) && !NOTN.has(T[k - 1].low) && !DETS.has(T[k - 1].low) && !SUBJ[T[k - 1].low]) { j = k - 1; continue; }
      break;
    }
    return j;
  }
  // who does the verb at token i: [person, number] (number '*': either; person 0: any), or 'coord' (after "and", "but": the
  // subject is further back), 'noun' (after "the", "my": a noun's place), 'bare' (after "me", "them": "let me go"), or null
  function subjectOf(T, i) {
    let j = i - 1;
    while (!cut(T, j) && (isAdv(T[j].low) || MODAL.has(T[j].low) || DO.has(T[j].low) || HAVE.has(T[j].low) || BEP[T[j].low] || /^(be|been|being)$/.test(T[j].low)) && !CSUBJ[T[j].low]) j--;
    if (cut(T, j)) return null;
    const w = T[j].low;
    if (CSUBJ[w]) return CSUBJ[w];
    if (SUBJ[w] && w !== 'that') return SUBJ[w];
    if (OBJ.has(w)) return 'bare';
    if (w === 'who' || w === 'that' || w === 'which') {             // a relative: the noun before it
      if (cut(T, j - 1)) return w === 'that' ? SUBJ.that : null;
      const k = headOf(T, j - 1), x = T[k];
      return SUBJ[x.low] || CSUBJ[x.low] || (NOTN.has(x.low) ? null : [3, nounNum(x)]);
    }
    if (COORD.has(w)) return 'coord';
    if (DETS.has(w) || w === 'her') return 'noun';
    if (NOTN.has(w) || BE.has(w)) return null;
    const k = headOf(T, j), x = T[k];
    if (SUBJ[x.low]) return SUBJ[x.low];
    if (NOTN.has(x.low)) return null;
    const and = k >= 2 && T[k - 1].low === 'and' && !cut(T, k - 1) && !cut(T, k - 2);
    return [3, and ? 'p' : nounNum(x)];
  }
  // nothing but adverbs and interjections before it in its sentence (or after "Mimo," / "Hey,"): a command's place
  function leadOf(T, i) {
    let j = i - 1;
    while (j >= 0 && !T[j].guard && (isAdv(T[j].low) || LEADW.test(T[j].low)) && !T[j + 1].brk && !T[j].start) j--;
    if (j < 0 || T[j + 1].start || T[j + 1].brk) return true;
    if (j >= 0 && T[j].start && (isAdv(T[j].low) || LEADW.test(T[j].low))) return true;
    return false;
  }
  // nothing but adverbs and interjections between it and its sentence's start (no comma: "Well played!", "Lost…")
  function startOf(T, i) {
    let j = i - 1;
    while (j >= 0 && !T[j].guard && !T[j + 1].brk && !T[j + 1].start && (isAdv(T[j].low) || LEADW.test(T[j].low))) j--;
    return j < 0 || T[j + 1].start;
  }
  // a question ("…?" before the sentence ends), and one that starts with "Have you…" (a perfect: «encontraste» isn't "found" there)
  const questionAt = (T, i, s) => /^[^.!…]*\?/.test(s.slice(T[i].s));
  function haveQ(T, i, s) {
    if (!questionAt(T, i, s)) return false;
    for (let q = i - 1; q >= 0; q--) { if (T[q].guard) return false; if (HAVE.has(T[q].low)) return q === 0 || T[q].start || T[q].brk; if (T[q + 1].brk || T[q].start) return false; }
    return false;
  }
  // could this form be that person? Its own reading, or the same spelling in that person («quería» is I and he; «canta» is he and
  // the command)
  const icache = new Map();
  function canBe(w, P, N, extra) {
    const f = w.f || {};
    if (!extra && f.person === P && (!f.number || f.number === N)) return true;
    const F = Object.assign({ tense: f.tense, mood: f.mood || 'ind', person: P, number: N }, extra || {}), key = L() + '|' + w.id + '|' + w.t + '|' + JSON.stringify(F);
    if (icache.has(key)) return icache.get(key);
    let ok = false; try { const s = DICT.inflect(w.id, F); ok = !!s && String(s).toLowerCase() === String(w.t).toLowerCase(); } catch (e) { ok = false; }
    if (icache.size > 5000) icache.clear();
    icache.set(key, ok); return ok;
  }
  const canAny = (w, list) => list.some(([P, N, x]) => canBe(w, P, N, x));
  const commandOK = w => canAny(w, [[2, 's', { mood: 'imp', tense: undefined }], [2, 'p', { mood: 'imp', tense: undefined }], [3, 's', { mood: 'imp', tense: undefined, formal: true }]]);
  // the verb's person against the English subject's (you: tú or usted, você, du or Sie; pt "we" can be «a gente»)
  function personOK(subj, w, tl) {
    const [P, N] = subj, l = L();
    if (P === 2 && N === '*') return canAny(w, [[2, 's'], [2, 'p']]) || ((l === 'es' || l === 'pt') && canAny(w, [[3, 's'], [3, 'p']])) || (l === 'de' && /\sSie\b/.test(' ' + tl) && canBe(w, 3, 'p'));
    if (P === 1 && N === 'p' && l === 'pt' && /\ba gente\b/i.test(tl) && canBe(w, 3, 's')) return true;
    if (P === 0) return canAny(w, [[1, N], [2, N], [3, N]]);
    if (N === '*') return canAny(w, [[P, 's'], [P, 'p']]);
    return canBe(w, P, N);
  }
  // ja: a form fits one English word only when it carries no more than it: no "want to" (歌いたい), "can" (歌える), "if" (歌ったら),
  // "let's" (歌いましょう), "not" (歌わない), passive or causative; a past (歌った) for a past, a non-past for a present (or "will"),
  // a ている for "is …ing" (also written over two chunks, «[歌|うた]って いる»: units())
  // A bare て-form isn't a finished verb: it links to what follows («[知|し]って います» knows, «[呼|よ]んで いる» is calling,
  // «[行|い]って 、[見|み]て» go and see). It stands for an English verb only as the command it is: a request, «[聞|き]いて ください»
  // or «[見|み]て ！», for "Listen!", "Look!" (no subject, at the sentence's start, not a question), never "Let's [聞いて]".
  const TE_ASK = /^(ください|下さい|くれ|ちょうだい|よ|ね|[。！？!?…」』）)]|$)/;
  function jaOK(k, w, T, i, s) {
    const f = w.f || {}, h = helperBefore(T, i);
    if (f.want || f.pot || f.pass || f.caus || f.cond || f.neg || f.mood === 'vol' || f.q) return false;
    if (f.form && !/^(te|dict)$/.test(f.form)) return false;
    if (f.mood === 'imp') return k === 'base' && !subjectOf(T, i) && leadOf(T, i);
    if (f.form === 'te') return !ON.jaTe ? k !== 'pp' : k === 'base' && TE_ASK.test(w.nx || '') && !subjectOf(T, i) && leadOf(T, i) && !(s && questionAt(T, i, s));
    // (after "to", "can", "will", "do": a non-past; after "did": a past)
    if (/^(did|didn't)$/.test(h)) return k === 'base' && f.tense === 'past' && !f.asp;
    if (h === 'to' || MODAL.has(h) || DO.has(h)) return k === 'base' && f.tense !== 'past' && !f.asp;
    if (f.asp === 'prog') return k === 'ing' && !!BEP[h] && (f.tense === 'past') === (BEP[h][2] === 'past');
    if (f.tense === 'past') return k === 'past' || (k === 'pp' && HAVE.has(h)) || /^(did|didn't)$/.test(h);
    return k === 'base' || k === 's';
  }
  // may this verb form in the language stand for that English form there? (comí ↔ "ate", not "did … eat"; comer ↔ "to eat";
  // canta ↔ "sings" or "is singing" (the "is" goes with it), never "I [canta]")
  // the other readings of a form, where the pack picked one: German «danke» is "I thank" and "thanks!"; «sehen» is the infinitive
  // as well as "we / they see" and the formal "see!"
  const hcache = new Map();
  function homographs(w) {
    const key = L() + '|' + w.t; if (hcache.has(key)) return hcache.get(key);
    const r = { int: false, inf: false };
    try { const es = DICT.find(w.t) || [], low = String(w.t).toLowerCase(); r.int = es.some(e => e.pos === 'int'); r.inf = es.some(e => e.pos === 'v' && String(e.lemma || '').toLowerCase() === low); } catch (e) { /* */ }
    if (hcache.size > 3000) hcache.clear();
    hcache.set(key, r); return r;
  }
  function verbOK(k, w, T, i, tl, s) {
    if (isC()) return L() !== 'ja' || jaOK(k, w, T, i, s);           // (zh doesn't inflect)
    const f = w.f || {}, h = helperBefore(T, i), ds = doSupport(T, i);
    const subj = subjectOf(T, i), hg = homographs(w);
    // (an infinitive is "to sing" or "sing" after can, do, let me: never "singing". "They stopped coming" is «dejaron de venir», but
    // "They stopped [venir]", "before [comer]" read as the wrong form: the English keeps its -ing. A gerund, «cantando», still takes it.
    // The one -ing an infinitive is: a sentence's subject, "Cooking is like learning…", «Cocinar es como aprender…»)
    const ing0 = k === 'ing' && !BE.has(h) && !/^(be|been|being)$/.test(h);
    const ingSubj = k === 'ing' && startOf(T, i) && !!T[i + 1] && !T[i + 1].brk && !!BEP[T[i + 1].low];
    const infSlot = (k === 'base' && (MODAL.has(h) || ds || subj === 'bare')) || (ON.ingInf ? ingSubj : ing0);
    if (f.form === 'inf') return infSlot;
    if (hg.inf && !f.form && infSlot) return true;                    // («Lass mich sehen»: "Let me [sehen]")
    // ("But [danke].": an interjection spelled like the verb, with nothing around it that makes it a verb)
    // (never "[Danke] you": the interjection is the whole "thank you", so that one stays English)
    if (hg.int && T[i + 1] && T[i + 1].low === 'you' && !T[i + 1].brk) return false;
    if (hg.int && (k === 's' || k === 'base') && !MODAL.has(h) && !DO.has(h) && !ds && (subj === null || subj === 'coord') && leadOf(T, i)) return true;
    if (f.form === 'ger') return k === 'ing';
    // a participle: after have / be, after "the" / "a" ("a fried fish"), or on its own at a sentence's start ("Well played!"); never
    // for a simple past whose subject is somewhere before it ("…and [geblieben]", "he [gesagt]": German needs its «hat» / «ist»)
    if (f.form === 'part') return k === 'pp' && (HAVE.has(h) || BE.has(h) || /^(be|been|being|get|got)$/.test(h) || haveQ(T, i, s) || subj === 'noun' || (subj === null && startOf(T, i)));
    // (es / pt: a command to «ustedes» / «usted» (vocês / você) has the present subjunctive's form, «¡Bajen!», «Vuelvan», «Desçam»,
    // «Volte»: in a command's place in the English, and not after «que», «ojalá», «cuando»… in the line, it's that command; polish round 4)
    if (ON.formal && f.mood === 'subj' && f.tense === 'pres' && formalCommand(k, w, T, i, s, subj, h, ds)) return true;
    if (f.mood === 'subj' || f.tense === 'fut' || f.tense === 'cond') return false;
    if (f.tense === 'perf') return k === 'pp';
    // a finite verb: a finite slot, the same time, the same person
    // (after a helper: "can [canta]", "did [cantó]", "has [cantó]", "he's [cansou]" (he is tired / that has happened): the English
    // there is a bare verb or a participle, not this form; only "is" + -ing is taken along whole, below)
    if (ds || MODAL.has(h) || DO.has(h) || HAVE.has(h) || /^(be|been|being)$/.test(h) || (k !== 'ing' && BE.has(h)) || haveQ(T, i, s) || subj === 'bare') return false;
    // (after "the": a noun's place. Only a noun spelled the same, in the English noun's number: «el paso», «una pelea», never
    // «pruebas» for "a taste")
    if (subj === 'noun') {
      const plEn = /[^s]s$/.test(T[i].low) && !/(us|is|ss)$/.test(T[i].low);
      try { return (DICT.find(w.t) || []).some(e => e.pos === 'n' && (String(e.lemma || '').toLowerCase() === String(w.t).toLowerCase()) === !plEn); } catch (e) { return false; }
    }
    const past = f.tense === 'past' || f.tense === 'impf';
    let who = Array.isArray(subj) ? subj : null;
    if (k === 'ing') {
      // "is singing" whole: a plain am / is / are / was / were right before it (no "isn't": its "not" would go), in the same time;
      // es / pt drop a subject that's in the verb, so "I'm going" can be «voy» too (de keeps its «ich»)
      if (T[i].low === 'going' && T[i + 1] && T[i + 1].low === 'to') return false;          // ("going to": the future, not «voy»)
      const b = T[i - 1]; if (!b || T[i].brk || b.guard) return false;
      const be = BEP[b.low] || ((L() === 'es' || L() === 'pt') && CSUBJ[b.low] && /'(m|re|s)$/.test(b.low) ? [CSUBJ[b.low][0], CSUBJ[b.low][1], 'pres'] : null);
      if (!be || (be[2] === 'past') !== past) return false;
      if (!who || be[0] !== 0) who = be[0] ? [be[0], be[1]] : (who || [0, be[1]]);
    } else if (k === 'past') { if (!past) return false; }
    else if (k === 's' || k === 'base') { if (past) return false; }
    else return false;
    if (f.mood === 'imp') return k === 'base' && ((!who && leadOf(T, i) && !questionAt(T, i, s)) || (who && who[0] === 2 && /!/.test(s.slice(T[i].s, T[i].s + 80))));
    if (!who) {
      if (k === 'base' && subj !== 'coord' && leadOf(T, i)) {
        // no subject at the start: a question with "you" left out ("See?", "Want some bread?"), or a command
        return questionAt(T, i, s) ? personOK([2, '*'], w, tl) : commandOK(w);
      }
      // after "and" or a comma (its subject further back): what the English form says ("sings" is he / she / it), and after "and"
      // in a sentence that starts with a command ("Go and train"), a command
      if (k === 's') return canBe(w, 3, 's');
      if (k === 'base') return canAny(w, [[1, 's'], [2, 's'], [1, 'p'], [2, 'p'], [3, 'p']]) || (subj === 'coord' && commandOK(w) && !/^\s*(i|you|he|she|it|we|they|the|a|an|my|your|his|her|our|their)\b/i.test(sentenceOf(T, i, s)));
      return true;                                                    // (a past says no person: anyone's)
    }
    if (k === 's' && !(who[0] === 3 && who[1] !== 'p') && who[0] !== 0) return false;     // ("sings" is he / she / it)
    if (k === 'base' && who[0] === 3 && who[1] === 's') return false;
    return personOK(who, w, tl);
  }
  // the sentence the verb at token i is in, up to it (for "Go and train": does it start with a subject?)
  function sentenceOf(T, i, s) { let j = i; while (j > 0 && !T[j].start) j--; return s.slice(T[j].s, T[i].s); }
  // (polish round 4) es / pt: a present subjunctive that is a command to «ustedes» / «usted» (vocês / você): «¡Bajen!», «Vuelvan
  // pronto», «Desçam», «Volte logo». The English slot is a command's (a bare verb with no subject, at its sentence's start or after
  // "Please", "Come on,", or after "and" in a sentence that started with a command: "Come down and help!"), never a question or after a
  // helper ("Don't…": the negative stays English, as a «tú» one does); and in the line it isn't the subjunctive of a clause: not after
  // «que», «ojalá», «cuando», «tal vez», «no»…
  const SUBORD = /^(que|ojala|oxala|cuando|quando|quizas|quiza|vez|talvez|aunque|embora|caso|si|se|como|donde|onde|mientras|enquanto|hasta|ate|antes|para|pra|no|nao|ni|nem)$/;
  function formalCommand(k, w, T, i, s, subj, h, ds) {
    const l = L();
    if ((l !== 'es' && l !== 'pt') || k !== 'base' || ds || h === 'to' || MODAL.has(h) || DO.has(h) || HAVE.has(h) || BE.has(h) || questionAt(T, i, s)) return false;
    const fold = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (SUBORD.test(fold(w.prev))) return false;
    // (a form that is a noun too, pt «passe» (a pass), es «pase», is never taken for a command: "monthly pass" isn't "[passe]!")
    try { if ((DICT.find(w.t) || []).some(e => e.pos === 'n')) return false; } catch (e) { /* */ }
    const lead = subj === null && leadOf(T, i);
    const andCmd = subj === 'coord' && !/^\s*(i|you|he|she|it|we|they|the|a|an|my|your|his|her|our|their)\b/i.test(sentenceOf(T, i, s));
    return (lead || andCmd) && canAny(w, [[2, 'p', { mood: 'imp', tense: undefined }], [3, 's', { mood: 'imp', tense: undefined, formal: true }], [3, 'p', { mood: 'imp', tense: undefined, formal: true }]]);
  }
  // de: a «Sie» command, «Gehen Sie nach Hause!»: the verb shows with its «Sie» ("[Gehen Sie] home!"), never bare, which reads as an
  // infinitive. → the «Sie» right after the verb at line word c (a command's place in the English, token i), or null
  function sieOf(c, T, i, s, TL) {
    if (!ON.formal || L() !== 'de' || !c || c.pos !== 'v' || !TL) return null;
    const nx = TL.find(x => x.k === c.k + 1);
    if (!nx || nx.t !== 'Sie' || nx.pos !== 'pron') return null;
    return subjectOf(T, i) === null && leadOf(T, i) && !questionAt(T, i, s) ? nx : null;
  }
  // (the last leftovers, 2026-11-30) de: a verb with its particle right after it, or after a command's «Sie», is one word for the
  // English's phrasal verb: «Kommt zurück!» "[Kommt zurück]!", «Komm rein!» "[Komm rein], dear", «Kommen Sie herein!», «Hör zu.»
  // "[Hör zu]." Its particle is the pack's own (a separable verb: zurückkommen "come back", zuhören "listen"), or a direction adverb
  // after a plain verb of moving (rein, herein, raus, hinauf…, after kommen, gehen, steigen…): the direction verb they make, read as
  // round 3's are (dirOf: «reinkommen» is "come in", "get in", "come inside"). A particle further on («Er kommt morgen zurück»,
  // «Mach die Tür auf») leaves the verb English, as before.
  const DE_PRT = new Set(['herein', 'rein', 'hinein', 'heraus', 'raus', 'hinaus', 'herauf', 'rauf', 'hinauf', 'herunter', 'runter', 'hinunter', 'zurück']);
  const MODES = ['en', 'new', 'tl'], lower2 = (a, b) => MODES[Math.min(MODES.indexOf(a), MODES.indexOf(b))];
  // → the unit's candidate (x with its particle: t as the line writes it, e its meaning, unitSep { fin, prt, sie, adv }), or null
  function sepUnitOf(x, TL, t) {
    let j = x.k + 1, nx = TL.find(y => y.k === j), sie = false;
    if (nx && nx.t === 'Sie' && nx.pos === 'pron') { sie = true; j++; nx = TL.find(y => y.k === j); }
    if (!nx || nx.s == null || x.s == null) return null;
    let e = null, adv = false;
    if (nx.sep && nx.id === x.id) e = x.e;
    else if (!nx.sep && nx.pos === 'adv' && DE_PRT.has(String(nx.t).toLowerCase()) && x.e && x.e.lemma) {
      const lemma = String(nx.t).toLowerCase() + x.e.lemma, dv = dirOf({ id: 'de:' + lemma, pos: 'v' });
      if (!dv) return null;
      const verbs = DIR_BY[dv.d].filter(m => !dv.way || (dv.way === '<') === TOWARD.has(m));
      if (!verbs.length) return null;
      e = { id: 'de:' + lemma, lemma, pos: 'v', en: verbs[0] + ' ' + dv.d }; adv = true;
    }
    if (!e) return null;
    return Object.assign({}, x, { t: t.slice(x.s, nx.end), e, kn: nx.k - x.k + 1, end: nx.end, unitSep: { fin: x, prt: nx, sie, adv } });
  }
  // may the unit stand for that English form there? A command («Komm zurück!» the pack reads as one; «Kommt zurück!» is the joined
  // verb's present, zurückkommt, as DICT.inflect gives it; «Kommen Sie zurück!» its infinitive's; «Komm rein!» the plain verb's own
  // command), or a statement with nothing between the verb and its particle ("He comes back", «Er kommt zurück»: the joined form
  // through verbOK). Never after a helper ("Don't come back" stays English), nor a «Sie» outside a command.
  function sepOK(k, w, T, i, tl, s) {
    const U = w.unitSep, f = U.fin.f || {}, h = helperBefore(T, i);
    if (doSupport(T, i) || MODAL.has(h) || DO.has(h) || HAVE.has(h) || BE.has(h)) return false;
    const low = x => String(x == null ? '' : x).toLowerCase(), fin = low(U.fin.t), prt = low(U.prt.t);
    const inf = F => { try { return low(DICT.inflect(U.fin.id, F)); } catch (e) { return ''; } };
    if (k === 'base' && subjectOf(T, i) === null && leadOf(T, i) && !questionAt(T, i, s)) {
      const form = U.adv ? fin : prt + fin;
      if (U.sie) return form === inf({ tense: 'pres', mood: 'ind', person: 3, number: 'p' });
      if (f.mood === 'imp' && f.person === 2) return true;
      return U.adv ? commandOK(U.fin) : form === inf({ tense: 'pres', mood: 'ind', person: 2, number: 'p' });
    }
    if (U.sie) return false;
    return verbOK(k, Object.assign({}, U.fin, { t: U.adv ? U.fin.t : prt + fin }), T, i, tl, s);
  }

  // ------------------------------------------------------------ "have to" and phrasal verbs (polish round 2, 2026-11-29)
  // "have to / has to / had to" is a modal (must): its "have" is never a verb of having or being there. «tengo» (que), «tenho»
  // (que), «haben», ある, 有 never take it ("And you [ある] to tell me", "I [tengo] to go"); a word whose own English is the whole
  // modal takes both words ("you [müsst] tell me").
  const haveTo = (T, i) => /^(have|has|had|having)$/.test(T[i].low) && !!T[i + 1] && T[i + 1].low === 'to' && !T[i + 1].brk && !T[i + 1].guard;
  // A phrasal verb ("come back", "give up", "find out", "sit down", "Come in!") is one verb: woven whole, by one word whose own
  // English is all of it (volver "come back", 戻る "come back"), or by its verb and its particle's own words in the line's order
  // («mira atrás», "[mira] [atrás]"), or not at all; never its verb alone ("we need the birds to [くる] back", "[Irasshai] in,
  // dear") nor its particle alone ("Nobody looks [atrás]"). parts() sees to it once the words have their places, like the set
  // phrases. back / away / out / apart / aside / ahead / forward are always a particle after a verb ("say it out loud" isn't);
  // up / down / off / on / in / over / around / along are when nothing comes after them ("Come in!", "Sit down."), or a word that
  // can't start what they'd be a preposition of: another particle or a preposition ("Come on in", "sing along with you", "light up
  // by themselves"), "and", an adverb ("go on again"). Before a noun, its article, a pronoun, a number or a place word they're
  // prepositions ("climb up the vine", "buried in snow", "came on foot", "down below": the verb is woven), but in a phrasal verb
  // that takes an object ("pick up the key", "write down what she knew"). An object pronoun may come between: "give it back".
  const PRT1 = new Set(['back', 'away', 'out', 'apart', 'aside', 'ahead', 'forward', 'forwards']);
  const PRT2 = new Set(['up', 'down', 'off', 'on', 'in', 'over', 'around', 'round', 'along']);
  const PRT_NEXT = new Set(['to', 'with', 'from', 'at', 'into', 'onto', 'for', 'of', 'by', 'through', 'toward', 'towards', 'about', 'against', 'without',
    'and', 'or', 'but', 'so', 'then', 'because', 'when', 'if', 'while', 'until', 'till', 'again', 'now', 'too', 'already', 'quickly', 'slowly', 'soon',
    'anymore', 'yet', 'please', ...PRT1, ...PRT2]);
  const PHRASAL = ('give up|pick up|look up|set up|make up|fill up|clean up|use up|cheer up|tidy up|wake up|turn up|hang up|warm up|turn off|take off|'
    + 'put off|switch off|cut off|call off|shake off|turn on|put on|switch on|try on|take on|write down|put down|turn down|cut down|let down|'
    + 'calm down|knock down|hand in|fill in|turn in|turn over|hand over|knock over|take over|look over|show around|turn around').split('|');
  let prBase = null;
  function phrasalBase(w) {         // (an English verb form → its base, for the phrasal verbs above: "picked" → "pick")
    if (!prBase) { prBase = new Map(); for (const ph of PHRASAL) { const b = ph.split(' ')[0], F = vForms(b); for (const k of ['base', 's', 'past', 'pp', 'ing']) for (const f of F[k]) prBase.set(f, b); } }
    return prBase.get(w) || w;
  }
  const PHR = new Set(PHRASAL);
  // the particle that makes the verb at token i phrasal, as a token index ("come back", "give it back"), or -1
  // (s: the English, when there is one: a blank after it, "live in ___", is what it's a preposition of; so is a name or a «…» fact)
  function particleOf(T, i, s) {
    let j = i + 1;
    if (T[j] && !T[j].brk && !T[j].guard && /^(it|them|him|her|me|us)$/.test(T[j].low) && T[j + 1] && !T[j + 1].brk && (PRT1.has(T[j + 1].low) || PRT2.has(T[j + 1].low))) j++;
    const p = T[j]; if (!p || p.guard || p.brk) return -1;
    const nx = T[j + 1], blank = s != null && /_/.test(String(s).slice(p.e, nx ? nx.s : undefined));
    const open = !blank && (!nx || (nx.brk && !nx.guard));
    if (p.low === 'out' && nx && !open && nx.low === 'loud') return -1;        // ("say it out loud": an adverb)
    if (PRT1.has(p.low)) return j;
    if (!PRT2.has(p.low)) return -1;
    if (open || (!blank && !nx.guard && PRT_NEXT.has(nx.low))) return j;
    if (!blank && !nx.guard && /^(here|there|home|below|above)$/.test(nx.low)) return -1;          // ("look up there": where, not "look up")
    return j === i + 1 && PHR.has(phrasalBase(T[i].low) + ' ' + p.low) ? j : -1;
  }

  // ------------------------------------------------------------ names (polish round 4, 2026-11-30)
  // A capitalized multi-word English name, a place or a title ("the Great Mill", "the Sunken Ruins", "the Bloom Gardens", "Port Brisa",
  // "the Wall of Days", "Chinese New Year"), is woven whole or not at all: never "the Great [molino]", "the [gran] Mill", "the Sunken
  // [ruinas]". It's whole when the line holds it as one unit: each of its capitalized words is a woven word, or the same word in the
  // line ("Brisa" in «Puerto Brisa»), and those words sit together in the line with nothing but its little words between them («Torre
  // del Reloj de Hielo», «Jardines en Flor», «大 の 風車»). Then it's one part, written the way the line writes it: "the [Gran Molino]",
  // "the [Cuevas de la Cantera]". Otherwise all of it stays English. A boss's name never gets here (bossNames guards it whole).
  // A name is two or more capitalized words in a row, or joined by "of" / "of the"; never "I", a word in capitals (a shout, "GO AWAY")
  // or a heading's little word ("The", "Of"). A sentence's first word (or the first after a colon: "There’s a big port: Port Brisa")
  // only when it's no word a sentence starts with: not a verb ("Bring Noa"), a pronoun, a little word, an adverb ("When I", "Since
  // March", "Tomorrow I’ll", "It’s Noa"). Possessives stay English: "the Great Mill’s bell" (a possessive is never woven).
  const SENT0 = new Set('since after before during until till from without about once though although unless whether every each some any many few both either neither tomorrow today yesterday tonight maybe perhaps'.split(' '));
  function capName(x) {
    if (!x || x.guard || !/^\p{Lu}/u.test(x.t) || /^i(?:'|$)/.test(x.low) || STOP.has(x.low)) return false;
    const lt = x.t.replace(/[^\p{L}]/gu, '');
    if (lt.length > 1 && lt === lt.toUpperCase()) return false;
    if (!x.start) return true;
    const w = x.low;
    if (NOTN.has(w) || SENT0.has(w) || BE.has(w) || HAVE.has(w) || MODAL.has(w) || DO.has(w) || SUBJ[w] || CSUBJ[w] || LEADW.test(w) || isAdv(w) || /'/.test(w)) return false;
    let V = null; try { V = enPOS().V; } catch (e) { V = null; }
    return !(V && V.has(w));
  }
  // → [[first token, last token]] of each name in tokens first..last
  function nameRuns(T, first, last) {
    const out = [], link = j => j <= last && T[j] && !T[j].brk && !T[j].guard;
    for (let a = first; a <= last; a++) {
      if (!capName(T[a])) continue;
      let b = a, n = 1;
      for (;;) {
        let j = b + 1;
        if (link(j) && T[j].low === 'of') { j++; if (link(j) && T[j].low === 'the') j++; }
        if (link(j) && capName(T[j])) { b = j; n++; } else break;
      }
      if (n >= 2) out.push([a, b]);
      a = b;
    }
    return out;
  }
  // the places of an English word, as written, in the line: [{ s, end }] (es / pt / de: a name the line keeps, «Puerto Brisa»)
  function sameIn(t, word) {
    const out = [], w = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp(`(?<![\\p{L}\\p{N}])${w}(?![\\p{L}\\p{N}])`, 'gu');
    let m; while ((m = re.exec(t))) out.push({ s: m.index, end: m.index + m[0].length, same: true });
    return out;
  }
  // the little words a name may have between its words in the line: «del», «de la», «en», «que se»; の, 的
  const NAME_GLUE = new Set(['det', 'prep', 'conj', 'pron', 'part', 'prt', 'particle']);
  // zh / ja: the line's chunks, counted the way units() counts them (punctuation not at all): [{ k, src, rd (its reading, folded) }]
  const foldRd = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  function chunksOf(t) {
    const out = []; let k = 0;
    for (const c of String(t).match(CJ_CHUNK) || []) {
      const chars = CJK.chars(c, { lang: L() }).replace(/\s+/g, '');
      if (!chars || /^[\p{P}\p{S}\d]+$/u.test(chars)) continue;
      let rd = ''; try { rd = foldRd(CJK.roman(c, { lang: L() })); } catch (e) { rd = ''; }
      out.push({ k: k++, src: c, rd });
    }
    return out;
  }
  // the name at tokens a..b: one claim for all of it (whole), or every claim in it undone (English). (TL: the line's words; t: the
  // line; first..last: this stretch, which a name mustn't run past: the English around a stretch is a slot, which may be part of it)
  function nameUnit(T, a, b, claim, TL, t, first, last) {
    const cj = isC(), mem = [], same = [], CH = cj ? chunksOf(t) : null;
    const undo = () => { for (let q = a; q <= b; q++) { const v = claim.get(q); if (v && v !== 'x') claim.set(q, 'x'); } };
    let whole = !(a === first && a > 0 && T[a - 1] && !T[a].brk && !T[a - 1].guard) && !(b === last && T[b + 1] && !T[b + 1].brk && !T[b + 1].guard);
    // (a claim that runs past the name's ends: not the name's own)
    const ca = claim.get(a), cb = claim.get(b), cn = claim.get(b + 1);
    if ((ca && ca !== 'x' && !ca.first) || (cb && cb !== 'x' && cn && cn !== 'x' && !cn.first && cn.c === cb.c)) whole = false;
    for (let q = a; q <= b && whole; q++) {
      if (!capName(T[q])) continue;                                    // ("of", "the" between its words)
      const v = claim.get(q);
      if (v && v !== 'x') { if (!mem.includes(v.c)) mem.push(v.c); continue; }
      // (the same name in the line: as written, «Puerto Brisa»; zh / ja by its reading, "Grandpa Chen" «[陈|Chén] [爷爷|yé ye]»)
      const at = cj ? CH.filter(c => c.rd && c.rd === foldRd(T[q].t)) : sameIn(t, T[q].t);
      if (at.length) same.push(at); else whole = false;
    }
    if (!whole) { undo(); return; }
    if (!mem.length || (mem.length === 1 && !same.length)) return;    // (nothing woven, or one word for all of it: 回来, «grano de oro»)
    let unit = null;
    if (cj) {
      // zh / ja: its chunks one after the other (a name the line has by its reading too: the one next to the rest), with only の / 的
      // between them
      const spans = mem.map(c => ({ k: c.k, n: c.n || 1 }));
      for (const at of same) { const mid = (Math.min(...spans.map(x => x.k)) + Math.max(...spans.map(x => x.k + x.n))) / 2; const c = at.slice().sort((x, y) => Math.abs(x.k - mid) - Math.abs(y.k - mid))[0]; spans.push({ k: c.k, n: 1 }); }
      spans.sort((x, y) => x.k - y.k);
      for (let j = 1; j < spans.length; j++) {
        const g0 = spans[j - 1].k + spans[j - 1].n, g1 = spans[j].k; if (g1 < g0) { undo(); return; }
        for (let k = g0; k < g1; k++) { const g = TL.find(x => x.k === k); if (!g || !NAME_GLUE.has(g.pos)) { undo(); return; } }
      }
      const k0 = spans[0].k, k1 = Math.max(...spans.map(x => x.k + x.n)), src = CH.filter(c => c.k >= k0 && c.k < k1).map(c => c.src).join(' ');
      unit = { src, t: CJK.plain(src, { lang: L(), cap: false }), k: k0, kn: k1 - k0, key: CJK.chars(src, { lang: L() }).replace(/\s+/g, '') };
    } else {
      // es / pt / de: its words and the same words, in the line's order, with nothing but little words between them
      const spans = mem.map(c => ({ s: c.s, end: c.end, c }));
      for (const at of same) {                                         // (a word the line has twice: the place next to the rest)
        const mid = (Math.min(...spans.map(x => x.s)) + Math.max(...spans.map(x => x.end))) / 2;
        spans.push(at.slice().sort((x, y) => Math.abs(x.s - mid) - Math.abs(y.s - mid))[0]);
      }
      spans.sort((x, y) => x.s - y.s);
      for (let j = 1; j < spans.length; j++) {
        const g0 = spans[j - 1].end, g1 = spans[j].s; if (g1 < g0) { undo(); return; }
        let gap = t.slice(g0, g1);
        for (const x of TL) if (x.s >= g0 && x.end <= g1) { if (!NAME_GLUE.has(x.pos)) { undo(); return; } gap = gap.slice(0, x.s - g0) + ' '.repeat(x.end - x.s) + gap.slice(x.end - g0); }
        if (/\S/.test(gap)) { undo(); return; }
      }
      const s0 = spans[0].s, e0 = spans[spans.length - 1].end, ks = mem.map(c => c.k);
      unit = { t: t.slice(s0, e0), s: s0, end: e0, k: Math.min(...ks), kn: Math.max(...mem.map(c => c.k + (c.kn || 1))) - Math.min(...ks), key: t.slice(s0, e0).toLowerCase() };
    }
    const md = mem.some(c => c.md === 'new') ? 'new' : 'tl';
    const nc = Object.assign({ unit: true, md, id: 'name:' + unit.key, pos: 'name', f: {}, e: null, name: false, via: '', sep: false, prev: '' }, unit);
    for (let q = a; q <= b; q++) claim.set(q, { c: nc, n: b - a + 1, first: q === a, k: 'name' });
  }

  // ------------------------------------------------------------ fixed expressions (the polish pass, 2026-11-29)
  // A fixed expression in the line (es / pt / de: DICT's phrases, «buenos días», «por favor», «hasta luego», «un poco», «sin
  // embargo», «medio ambiente») whose meaning the English has ("good morning") is one word for the weave: whole, or not at all. Its
  // own words never come in alone («Buenos» isn't "Good" in «Buenos días»: "[Buenos] morning"). It comes in when you know it (its
  // own word: a phrase Mimo or the phrasebook taught you) or every word in it (bueno and día: «Buenos días» reads), like any word.
  // A name never does («Estados Unidos» keeps its words out too), nor a verb phrase in its dictionary form («tener que», «jogar
  // fora», «volver a»): its English is a paraphrase ("have to", "throw away", "(do) again"), so it's never woven, and neither are its
  // words ("too [boa] to [jogar] away"). Where the English doesn't have its meaning, a phrase is only words: «hay luna llena» is "the
  // moon is full", «ir a la plaza» isn't "be going to", «¿Cómo vamos a las ruinas?» isn't the phrasebook's "What's the score?".
  // → { out: [candidates], skip: Set(the k of every word in one) }
  function phraseCands(TL, force, w, T) {
    const out = [], skip = new Set();
    // (its meaning anywhere in the English, not only this stretch: story.js mixes a line in pieces between its {w.*} slots, and
    // "A little game for five {w.coin:pl}?" is «Una partidita por cinco monedas» across one)
    const inEn = e => formsOf(e).some(F => { for (let i = 0; i + F.ws.length - 1 < T.length; i++) if (!T.slice(i, i + F.ws.length).some((x, j) => x.guard || x.low !== F.ws[j] || (j > 0 && x.brk))) return true; return false; });
    for (const P of TL.ph || []) {
      const mem = TL.filter(x => x.k >= P.i && x.k <= P.j);
      // (up to four words: a longer one is a phrasebook sentence, «¿Te puedo tomar la mano?», and whole sentences come only as the
      // weave rises (UI.fullLine), so its words weave as words)
      if (P.j - P.i >= 4 || !inEn(P.e)) continue;
      mem.forEach(x => skip.add(x.k));
      // (a verb phrase in its dictionary form starts with its infinitive, de ends with it: «tener que», «Bescheid sagen». A participle
      // inside is an adjective: «la semana pasada», «bufanda tejida» are fixed expressions)
      const v0 = L() === 'de' ? mem[mem.length - 1] : mem[0];
      if (!mem.length || (v0 && v0.pos === 'v' && v0.f && v0.f.form === 'inf') || mem.some(x => x.name || x.pos === 'name') || (P.e.tags || []).includes('country')) continue;
      let md = force.has(P.id) ? 'new' : mode(P.e, w);
      if (md === 'en') {
        // (every word in it that carries meaning, «buenos» and «días»; «hasta» and «de» are the glue. One just taught counts as new)
        const content = mem.filter(x => x.e && CP.includes(x.pos) && x.pos !== 'phrase' && !isBe(x.e)), ms = content.map(x => (force.has(x.id) ? 'new' : mode(x.e, w)));
        if (content.length && !ms.includes('en')) md = ms.includes('new') ? 'new' : 'tl';
      }
      if (md !== 'en') out.push({ md, t: P.t, id: P.id, pos: 'phrase', f: {}, e: P.e, name: false, k: P.i, kn: P.j - P.i + 1, s: P.s, end: P.end, via: '', sep: false, prev: '' });
    }
    return { out, skip };
  }
  // The English side: greetings and set phrases ("See you" only as a goodbye, at a sentence's start: "I see you" is two words).
  // → [[first token, last token]] in this stretch
  const EN_SET = ['good morning', 'good afternoon', 'good evening', 'good night', 'good day', 'good luck', 'good job', 'good work', 'well done',
    'see you later', 'see you tomorrow', 'see you soon', 'see you then', 'see you around', 'see you', 'thank you', 'thanks a lot', "you're welcome",
    'excuse me', "i'm sorry", 'nice to meet you', 'pleased to meet you', 'how are you', "how's it going", 'happy birthday', 'happy new year',
    'merry christmas', 'take care', 'enjoy your meal', 'get well soon', 'never mind', 'no problem', 'of course', 'all day long', 'all night long',
    'a lot', 'out loud'].map(s => s.split(' '));
  function enSets(T, first, last) {
    const out = [];
    for (let i = first; i <= last; i++) {
      for (const ws of EN_SET) {
        const j = i + ws.length - 1; if (j > last) continue;
        if (ws.some((x, d) => T[i + d].guard || T[i + d].low !== x || (d > 0 && T[i + d].brk))) continue;
        if (ws.length === 2 && ws[0] === 'see' && !(i === 0 || T[i].start || T[i].brk)) continue;
        out.push([i, j]);
      }
    }
    return out;
  }

  // ============================================================ mixing: the English line with your words in the language
  // o: { force (ids pre-taught just now: in the language, glossed), pos (allowed parts of speech), w (the weave), pre / post (the
  //      English before and after this stretch, when story.js mixes a line in pieces between its {w.*} slots: who the subject is,
  //      where sentences start, whether it's a question) }
  // → parts in ui.js's weave format: { s } plain, or { s, id, tl: true, en, gl, src, cap, len } (+ lex, did: what to count)
  function parts(t, en, o = {}) {
    const w = o.w != null ? o.w : W(), force = o.force instanceof Set ? o.force : new Set(o.force || []);
    const pre = String(o.pre || ''), full = pre + en + String(o.post || ''), off = pre.length, end0 = off + en.length;
    const T = enTokens(full), TL = isC() ? units(t) : words(t), cands = [];
    const first = T.findIndex(x => x.s >= off && x.s < end0);         // (this stretch's words, first to last; the others are context)
    let last = -1; for (let k = T.length - 1; k >= 0; k--) if (T[k].s >= off && T[k].s < end0) { last = k; break; }
    const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    // (a de verb whose particle stands on its own, «Ruf … an»: the verb alone would drop its particle, so it stays English)
    const sepIds = new Set(TL.filter(x => x.sep).map(x => x.id));
    // (a fixed expression's words never come in on their own: the expression comes in whole, below, or not at all)
    const PC = isC() || !ON.phrase || first < 0 ? null : phraseCands(TL, force, w, T);
    const unitPrt = new Set();                                          // (de: the particles a verb's unit took, sepUnitOf)
    for (const x of TL) {
      if (PC && PC.skip.has(x.k)) continue;
      if (!x.e || x.name || x.pos === 'name' || !CP.includes(x.pos) || (o.pos && !o.pos.includes(x.pos))) continue;
      // A word with a pronoun on its end stays English, in every person and form: «Llámelo» swapped for "Call" in "Call it
      // from…" would say "it" twice («Llámelo it»). The pack marks them (via 'clitic': «dámelo», «mírala», «tráemelo», «verte»,
      // «comiéndolo», «dime», pt «chame-o», «chamá-la»); a pt hyphen, or an es infinitive / gerund longer than itself, too.
      const clitic = !isC() && (x.via === 'clitic' || (x.pos === 'v' && /-/.test(x.t)) || (x.f && ((x.f.form === 'inf' && fold(x.t) !== fold(x.e.lemma)) || (x.f.form === 'ger' && /(me|te|se|lo|la|le|nos|los|las|les)$/.test(fold(x.t))))));
      // (de: a verb with its particle right after it, «Kommt zurück!», «Komm rein!», «Hör zu.», one unit for the English's phrasal verb;
      // a particle further on, «Er kommt morgen zurück», still leaves the verb English. The last leftovers, 2026-11-30)
      if (unitPrt.has(x.k)) continue;                                   // (a unit's direction adverb: the unit has it, «Komm zurück»)
      if (!clitic && !x.sep && !NOSWAP.has(x.id) && ON.sepUnit && L() === 'de' && x.pos === 'v') {
        const U = sepUnitOf(x, TL, t);
        if (U) {
          unitPrt.add(U.unitSep.prt.k);
          const md = force.has(x.id) ? 'new' : U.unitSep.adv ? lower2(mode(x.e, w), force.has(U.unitSep.prt.id) ? 'new' : mode(U.unitSep.prt.e, w)) : mode(x.e, w);
          if (md !== 'en') cands.push(Object.assign({ md }, U));
          continue;
        }
      }
      if (clitic || x.sep || sepIds.has(x.id) || NOSWAP.has(x.id)) continue;
      const md = force.has(x.id) ? 'new' : mode(x.e, w);
      if (md === 'en') continue;
      cands.push(Object.assign({ md }, x));
    }
    if (PC && (!o.pos || o.pos.includes('phrase'))) cands.push(...PC.out);
    if (!cands.length || first < 0) return [{ s: en }];
    // where each candidate's word could be in the English: every place that fits that form itself (two forms of one verb in a
    // line, «Digo … diría», each need a place that fits them: the 1st person present isn't "says", the conditional is nobody's)
    const hits = new Map();            // id → { tl: [cands], at: [{ i, n, ok: Map(cand index → k) }] }
    // (the English tokens that are a form of one of the line's verbs, woven or not: "looks" in "Nobody looks back", for its particle)
    const vTok = new Set();
    if (ON.phrasal) for (const x of TL) if (x.pos === 'v' && x.e) for (const F of formsOf(x.e)) for (let i = first; i <= last; i++) if (T[i].low === F.ws[0] && !T[i].guard && !STOP.has(T[i].low)) vTok.add(i);
    for (const c of cands) {
      let g = hits.get(c.id);
      if (!g) { g = { tl: [], at: [] }; hits.set(c.id, g); }
      const ci = g.tl.length; g.tl.push(c);
      for (const F of formsOf(c.e)) {
        for (let i = first; i + F.ws.length - 1 <= last; i++) {
          if (T.slice(i, i + F.ws.length).some((x, j) => x.guard || x.low !== F.ws[j] || (j > 0 && x.brk))) continue;
          if (F.ws.length === 1 && STOP.has(T[i].low)) continue;
          // (have + a participle: a helper; "has stopped", "had gone" too, not only "have …": never "time [ある] stopped", polish round 4)
          if (HAVE.has(T[i].low) && /^(have|has|had|having)$/.test(F.ws[0]) && T[i + 1] && !T[i + 1].brk && (/(ed|en)$/.test(T[i + 1].low) || PP_IRR.has(T[i + 1].low))) continue;
          if (ON.haveTo && F.ws.length === 1 && haveTo(T, i)) continue;                 // (the modal "have to": never «tengo», ある)
          // ("comes out of the cave": "[sale] of the cave" doesn't read, so a verb that is "… out" leaves an "out of" English; round 3)
          if (ON.dir && c.pos === 'v' && F.ws.length > 1 && F.ws[F.ws.length - 1] === 'out' && T[i + F.ws.length] && T[i + F.ws.length].low === 'of' && !T[i + F.ws.length].brk) continue;
          // (an added "came up with" / "come down with" is the idiom, an idea or a cold, never «subir», 上: it stays English)
          if (F.dir && /^(up|down)$/.test(F.ws[F.ws.length - 1]) && T[i + F.ws.length] && T[i + F.ws.length].low === 'with' && !T[i + F.ws.length].brk) continue;
          if (c.pos === 'v' && !(c.unitSep ? sepOK(F.k, c, T, i, t, full) : verbOK(F.k, c, T, i, t, full))) continue;
          if (c.pos === 'n' && !numberOK(F, c)) continue;
          const n = F.ws.length;
          let a0 = g.at.find(a => a.i === i && a.n === n);
          if (!a0) g.at.push(a0 = { i, n, ok: new Map(), own: false });
          if (!a0.ok.has(ci)) a0.ok.set(ci, F.k);
          if (!F.dir) a0.own = true;
        }
      }
    }
    // (one place per stretch of English, the longest: «sabes» is "know how to" in "know how to count", «demasiado» "too much")
    for (const [, g] of hits) {
      g.at = g.at.filter(a => !g.at.some(b => b !== a && b.n > a.n && b.i <= a.i && a.i + a.n <= b.i + b.n) && !g.at.some(b => b !== a && b.n === a.n && b.i < a.i && a.i < b.i + b.n));
      g.at.sort((a, b) => a.i - b.i);
    }
    // (a direction verb's added form yields to another word's own gloss there: in «regresaba al río … volvía a empezar», "went back"
    // is «regresaba», by its own "go back"; «volvía» has it only by its direction. Polish round 3)
    if (ON.dir) {
      const own = []; for (const [id, g] of hits) for (const a of g.at) if (a.own) own.push({ id, a });
      for (const [id, g] of hits) g.at = g.at.filter(a => a.own || !own.some(o => o.id !== id && o.a.i < a.i + a.n && a.i < o.a.i + o.a.n));
    }
    // sure matches only: as many places in the English as times in the line, each form in the place that fits it (in order), each
    // English word claimed once (an English word two different words wanted is 'x', and takes both of their spans down with it)
    const claim = new Map();           // token index → { c, n, first, k } | 'x'
    for (const [, g] of hits) {
      if (!g.at.length || g.at.length !== g.tl.length || g.at.some((a, j) => !a.ok.has(j))) continue;
      g.at.forEach((a, j) => { for (let q = a.i; q < a.i + a.n; q++) claim.set(q, claim.has(q) ? 'x' : { c: g.tl[j], n: a.n, first: q === a.i, k: a.ok.get(j) }); });
    }
    // An infinitive takes the "to" in front along when the verb before it is in the language too: «quiere abrir» is "she [quiere]
    // [abrir]", never "[quiere] to [abrir]". When that verb stays English, so does its "to": "He wanted to [singen] too", never
    // "He wanted [singen] too". Not when the line has its own little word there («voy a comer», «tengo que comer», «zu essen»),
    // or when the "to" is already part of another word ("know how to"). (A "to" that starts its clause goes too: "To [cantar]…")
    // (woven: the token's claim is whole, none of its tokens lost to another word: in «… heraus! … «Sobald sie rauskommt…»» "comes
    // out" was wanted by «kommt» and «rauskommt», so neither has it, and "out" isn't woven; polish round 4)
    const woven = q => {
      const v = claim.get(q); if (!v || v === 'x') return false;
      let f = q; while (f > first && !claim.get(f).first) { f--; const z = claim.get(f); if (!z || z === 'x' || z.c !== v.c) return false; }
      const h = claim.get(f); if (!h || h === 'x' || !h.first || h.c !== v.c) return false;
      for (let d = 0; d < h.n; d++) { const z = claim.get(f + d); if (!z || z === 'x' || z.c !== v.c) return false; }
      return true;
    };
    for (const [q, v] of [...claim]) {
      if (v === 'x' || !v.first || v.k !== 'base' || !(v.c.f && v.c.f.form === 'inf') || q - 1 < first || claim.has(q - 1) || T[q - 1].low !== 'to' || T[q].brk || T[q - 1].guard) continue;
      if (TO_TL.test(fold(v.c.prev)) || /^(going|have|has|had|ought|used|able)$/.test((T[q - 2] || {}).low || '')) continue;
      const own = T[q - 1].start || T[q - 1].brk || q - 1 === 0;
      if (!(woven(q - 2) && !T[q - 1].brk) && !own) continue;
      // (toBy: the woven verb it took its "to" for, checked again once the rules below have had their say)
      const n = v.n + 1; claim.set(q - 1, { c: v.c, n, first: true, k: v.k, toBy: own ? -1 : q - 2 });
      for (let d = 0; d < v.n; d++) claim.set(q + d, { c: v.c, n, first: false, k: v.k });
    }
    // The same for "is" + -ing when the line has a plain present: «Inés me enseña» is "Inés [enseña] me", not "Inés is [enseña] me";
    // the camp «canta» is "the camp [canta] again" ("is singing": he / she / it, now). Only a plain am / is / are / was / were (or,
    // es / pt, "I'm", "they're": the verb says who), never "isn't" (its "not" would go) or "be" after a helper ("I'll [espero]").
    // A finite verb in an -ing place that can't take its "is" along stays English. (A gerund keeps it: «estoy comiendo» is "I'm
    // [comiendo]", its «estoy» is the "am".) ja: 歌っている takes a plain "is" along; zh: a plain am / is / are, never "they're"
    // (a zh verb doesn't say who) or "was" (nor when); otherwise zh keeps the English "is" and nothing is lost.
    for (const [q, v] of [...claim]) {
      if (v === 'x' || !v.first || v.k !== 'ing' || !v.c.f || v.c.f.form) continue;
      const b = T[q - 1], bl = b ? b.low : '';
      if (L() === 'zh' && !/^(am|is|are)$/.test(bl)) continue;
      if (L() === 'ja' && v.c.f.asp !== 'prog') continue;
      const takes = isC() || L() === 'de' ? !!BEP[bl] : !!(BEP[bl] || CSUBJ[bl]);
      if (q >= 1 && !claim.has(q - 1) && b && !T[q].brk && !b.guard && takes && q - 1 >= first) {
        const n = v.n + 1; claim.set(q - 1, { c: v.c, n, first: true, k: v.k });
        for (let d = 0; d < v.n; d++) claim.set(q + d, { c: v.c, n, first: false, k: v.k });
      } else if (L() !== 'zh') for (let d = 0; d < v.n; d++) claim.set(q + d, 'x');
    }
    // A greeting or a set phrase in the English ("Good morning", "See you later", "Thank you") is woven all of it, by words in the
    // line's own order, or not at all: "[Buenas] [noches]" or «Gute Nacht» whole, never "[Buenos] morning", "See you [luego]" or
    // "[Kuàilè] [shēngrì]" (the line says «生日快乐»)
    if (ON.enSet) for (const [a, b] of enSets(T, first, last)) {
      const cs = []; let all = true;
      for (let q = a; q <= b; q++) { const v = claim.get(q); if (v && v !== 'x') { if (cs[cs.length - 1] !== v.c) cs.push(v.c); } else all = false; }
      if (!cs.length) continue;
      const at0 = c => (c.src ? c.k : c.s);
      if (all && cs.every((c, j) => !j || at0(cs[j - 1]) < at0(c))) continue;
      for (let q = a; q <= b; q++) { const v = claim.get(q); if (v && v !== 'x') claim.set(q, 'x'); }
    }
    // A phrasal verb ("come back", "Come in!", "sing along"): whole, by one word whose English is all of it («vuelve», "come back"),
    // or by its verb and its particle's own words in the line's order ("Nobody [mira] [atrás]"), or not at all: a verb woven without
    // its particle, or a particle woven without its verb, goes back to English (above particleOf; polish round 2)
    if (ON.phrasal) {
      const wv = q => { const v = claim.get(q); return v && v !== 'x' ? v : null; }, at0 = c => (c.src ? c.k : c.s);
      for (let q = first; q <= last; q++) {
        const v = wv(q);
        if ((!vTok.has(q) && !(v && v.c.pos === 'v')) || PRT1.has(T[q].low) || PRT2.has(T[q].low)) continue;     // ("go back down": "back" isn't a verb)
        const pj = particleOf(T, q, full); if (pj < 0) continue;
        const pv = wv(pj);
        if (v && pv && pv.c === v.c) continue;                                          // (one word for all of it)
        if (v && pv && v.c.pos === 'v' && pv.c.pos !== 'v' && at0(pv.c) > at0(v.c)) continue;     // (its verb and its particle, each woven)
        if (v && v.c.pos === 'v') claim.set(q, 'x');
        if (pv) claim.set(pj, 'x');
      }
    }
    // A capitalized multi-word English name ("the Great Mill", "Port Brisa"): whole, as one part the way the line writes it ("the [Gran
    // Molino]"), or not at all, never "the Great [molino]" (above nameUnit; polish round 4)
    if (ON.names) for (const [a, b] of nameRuns(T, first, last)) nameUnit(T, a, b, claim, TL, t, first, last);
    // An infinitive that took its "to" for the woven verb before it gives the "to" back when a rule above sent that verb back to English:
    // "comes out to [beißen]", never "comes out [beißen]" (polish round 4)
    for (const [q, v] of [...claim]) {
      if (v === 'x' || !v.first || v.toBy == null || v.toBy < 0 || woven(v.toBy) || !woven(q)) continue;
      claim.delete(q);
      for (let d = 1; d < v.n; d++) claim.set(q + d, { c: v.c, n: v.n - 1, first: d === 1, k: v.k });
    }
    // (meta: each woven part's place in the line, k and kn words or chunks from there, its part of speech and its English tokens,
    // for putting an adjective and its noun in the line's order, and for writing zh / ja words together)
    let out = []; const tokPart = new Map(), glossed = new Set(), meta = new Map(); let at = off;
    for (let i = first; i <= last; i++) {
      const v = claim.get(i);
      if (!v || v === 'x' || !v.first) continue;
      if (Array.from({ length: v.n }, (_, d) => claim.get(i + d)).some(x => !x || x === 'x')) continue;
      const tok = T[i], end = T[i + v.n - 1].e;
      const p = partOf(v.c, full.slice(tok.s, end), tok.start);
      const sie = v.c.pos === 'v' && !v.c.unitSep ? sieOf(v.c, T, i, full, TL) : null;     // (de: "[Gehen Sie] home!", polish round 4)
      if (sie) p.s += ' ' + sie.t;
      let gap = tok.s > at ? full.slice(at, tok.s) : '';
      // (English "a" / "an" goes with the word that follows now: "an [viejos]" → "a [viejos]", "a [ojo]" → "an [ojo]". With ON.article
      // articles() does it below, for every woven word, once each is in its place)
      if (!ON.article && !p.src) gap = gap.replace(/\b(a|an|A|An)(\s+)$/, (m, a, sp) => ((/^[aeiouáéíóúàâêôãõäöü]/i.test(p.s.replace(/^[¿¡]/, '')) ? 'an' : 'a').replace(/^a/, a[0]) + sp));
      if (gap) out.push({ s: gap });
      if (p.gl) { if (glossed.has(p.id)) delete p.gl; else glossed.add(p.id); }      // (glossed once a line)
      out.push(p); for (let d = 0; d < v.n; d++) tokPart.set(i + d, p);
      meta.set(p, { c: v.c, k: v.c.k, kn: v.c.kn || v.c.n || 1, pos: v.c.pos, t0: i, tn: v.n, start: !!tok.start, en: full.slice(tok.s, end) });
      at = end; i += v.n - 1;
    }
    if (at < end0) out.push({ s: full.slice(at, end0) });
    if (ON.order && (L() === 'es' || L() === 'pt')) out = lineOrder(out, meta, tokPart, T, TL);    // (de, zh, ja: adjective first, like English)
    if (ON.cjJoin) out = cjJoin(out, meta);
    if (ON.article) articles(out);
    if (L() === 'es' && tokPart.size) openers(T, tokPart, full);
    if (tokPart.size) cjStops(T, tokPart, out);
    // (plain stretches next to each other, after a word went back to English, as one)
    out = out.reduce((a, p) => { const b = a[a.length - 1]; if (b && !b.tl && !p.tl && Object.keys(b).length === 1 && Object.keys(p).length === 1) b.s += p.s; else a.push(p); return a; }, []);
    return out.length ? out : [{ s: en }];
  }
  // a word as it shows in a line: as written in the line (a German noun or a name keeps its capital; a shout, «HOLA», stays as it is),
  // with a capital at a sentence's start
  function shown(c, start) {
    let s = c.t;
    const keepCap = c.pos === 'name' || (L() === 'de' && c.pos === 'n') || /^\p{Lu}{2,}$/u.test(s.replace(/[^\p{L}]/gu, ''));
    if (!keepCap) s = s.charAt(0).toLowerCase() + s.slice(1);
    if (start) s = s.charAt(0).toUpperCase() + s.slice(1);
    return s;
  }
  function partOf(c, enText, start) {
    if (c.unit) {         // (a name, whole: the line's own words, as written; counted and glossed as one, polish round 4)
      const p = { id: c.id, did: c.id, tl: true, en: enText.replace(/\s+/g, ' ') };
      if (c.src) { p.src = c.src; p.cap = !!start; p.s = CJK.plain(c.src, { lang: L(), cap: p.cap }); p.len = CJK.len(c.src, { lang: L(), cap: p.cap }); }
      else p.s = start ? c.t.charAt(0).toUpperCase() + c.t.slice(1) : c.t;
      if (c.md === 'new' && wvOf(p) < 3) p.gl = p.en;
      return p;
    }
    const lx = lexOf(c.e), p = { id: lx || c.id, tl: true, en: enText.replace(/\s+/g, ' ') };
    if (lx) p.lex = lx; else p.did = c.id;
    if (c.src) {
      p.src = c.src; p.cap = !!start;
      p.s = CJK.plain(c.src, { lang: L(), cap: p.cap }); p.len = CJK.len(c.src, { lang: L(), cap: p.cap });
    } else p.s = shown(c, start);
    if (c.md === 'new' && wvOf(p) < 3) p.gl = p.en;
    return p;
  }
  // (a part moved to or from a sentence's start: its capital again)
  function recap(p, start, m) {
    if (p.src) { p.cap = !!start; p.s = CJK.plain(p.src, { lang: L(), cap: p.cap }); p.len = CJK.len(p.src, { lang: L(), cap: p.cap }); }
    else p.s = shown(m.c, start);
  }
  // An adjective and its noun, both woven, show in the line's order: "the new room" is «el cuarto nuevo», so "the [cuarto] [nuevo]",
  // never "the [nuevo] [cuarto]" (likewise «el rey rana», "the [rey] [rana]"). That's a run of woven nouns and adjectives with only
  // spaces between them in the English, in another order in the line. When the line has them side by side they swap; when it has
  // other words between them («el tambo de lluvia» for "the rain barrel"), only the last one (the English head) stays woven: "the
  // rain [tambo]". Only es / pt: de, zh and ja put the adjective first, like English, and their compounds are head-last too; two
  // words side by side the other way round there are something else (zh time words are nouns: "the room today", «今天…房间»).
  // (A run is what English puts before its noun: adjectives and nouns, ending in a noun, "the [nuevo] [cuarto]", "the [lluvia]
  // [tambo]", "[chino] [nuevo] [año]" (Chinese New Year, «Año Nuevo chino»). One that ends in an adjective isn't: "the colonel
  // first" is a noun and an adverb. When the whole run isn't side by side in the line, a noun before an adjective may be where two
  // of them meet ("Ask the [marineros] [buenas] [preguntas]"): each half is looked at on its own)
  // (Polish round 3, 2026-11-30.) A run of modifiers before an English noun isn't the noun phrase itself: "old silver ingots" is
  // «lingote de plata antiguo», and «antiguo» goes with «lingote», not «plata»; "an old apricot tree" is «un chabacano viejo». Put
  // in the line's order it reads as a pair it isn't, or around a noun that comes after it ("[plata] [antiguo] ingots", "a [chabacano]
  // [viejo] tree"), so only its last word stays woven, the one next to the English noun: "old [plata] ingots", "an old [chabacano]
  // tree". It's a run of modifiers when an adjective in it agrees with none of its nouns (gender and number), or when the English word
  // right after it is a noun that ends the noun phrase (the pack's English: a noun's gloss and never a verb's, then a stop, a verb or
  // a little word).
  // (a noun's gender as the line shows it: its determiner's, «uma cara» f, where the pack may read the word as another headword's,
  // «rosto» m; else its own)
  const gOf = x => (x === 'm' || x === 'f' ? x : '');
  function genderIn(n, TL) {
    const k = n.c.k;
    if (TL && k != null) for (let d = 1; d <= 2; d++) { const w = TL.find(x => x.k === k - d); if (!w) break; if (w.pos === 'det' && w.f && gOf(w.f.gender)) return w.f.gender; if (w.pos !== 'adj') break; }
    return gOf((n.c.f || {}).gender);
  }
  const agrees = (a, n, TL) => { const fa = a.c.f || {}, fn = n.c.f || {}, gn = genderIn(n, TL); return (!gOf(fa.gender) || !gn || fa.gender === gn) && (!fa.number || !fn.number || fa.number === fn.number); };
  let enPos = null, enPosKey = '';
  function enPOS() {         // the English nouns and verbs of the pack's glosses (single words): { N, V }
    let pk = null; try { pk = DICT.pack(); } catch (e) { pk = null; }
    const key = L() + ':' + (pk && pk.entries ? pk.entries.size : 0);
    if (enPos && enPosKey === key) return enPos;
    const N = new Set(), V = new Set();
    if (pk && pk.entries) for (const e of pk.entries.values()) {
      if (e.pos !== 'n' && e.pos !== 'v') continue;
      for (const v of variants(e)) {
        if (/\s/.test(v)) continue;
        if (e.pos === 'n') { N.add(v); for (const p of plural(v)) N.add(p); } else { const F = vForms(v); for (const k in F) for (const f of F[k]) V.add(f); }
      }
    }
    enPos = { N, V }; enPosKey = key; return enPos;
  }
  // (polish round 4) does a «…» bit of an English line read as English: a little word or a word of the pack's English glosses ("Mimo
  // jumped…", "Could you…, please?")? Or is it the language's own, a tip's «-ría», «si», «wenn», which a line in another language
  // may put in another order? (battle/flow.js stationBubble pairs examples one for one only when they're English or the same)
  function englishy(s) { let P = null; try { P = enPOS(); } catch (e) { P = null; } return (String(s || '').toLowerCase().replace(/’/g, "'").match(/[a-z']+/g) || []).some(w => STOP.has(w) || NOTN.has(w) || (P && (P.N.has(w) || P.V.has(w)))); }
  // is English token h a noun that ends its noun phrase (nx: the token after it)? Not before a determiner or an object pronoun: a
  // word the pack only has as a noun is a verb there, with its object ("gray stone seals the way in")
  function enNoun(h, nx, woven) {
    if (!h || h.guard || NOTN.has(h.low) || isAdv(h.low) || BE.has(h.low) || HAVE.has(h.low) || MODAL.has(h.low) || /^\p{Lu}/u.test(h.t)) return false;
    const P = enPOS(); if (!P.N.has(h.low) || P.V.has(h.low)) return false;
    if (!nx || nx.brk || nx.guard) return true;
    if (woven || DETS.has(nx.low) || /^(it|them|him|her|me|us|you|this|that|these|those)$/.test(nx.low)) return false;
    return BE.has(nx.low) || HAVE.has(nx.low) || DO.has(nx.low) || MODAL.has(nx.low) || PREPS.has(nx.low) || CONJ.has(nx.low) || (P.V.has(nx.low) && !P.N.has(nx.low));
  }
  const NPOS = new Set(['n', 'adj']);
  function lineOrder(out, meta, tokPart, T, TL) {
    const look = run => {
      run = run.slice(); while (run.length && meta.get(out[run[run.length - 1]]).pos !== 'n') run.pop();     // (adjectives after the noun: not its own)
      if (run.length < 2) return;
      const ps = run.map(q => out[q]), ms = ps.map(p => meta.get(p));
      if (ms.every((m, j) => !j || ms[j - 1].k < m.k)) return;
      // (a run of modifiers before an English noun: only its last word, in the English order; above enNoun)
      if (ON.mods && T) {
        const z = ms[ms.length - 1], h = T[z.t0 + z.tn], nx = h && T[z.t0 + z.tn + 1];
        const lone = ms.some(m => m.pos === 'adj' && !ms.some(n => n.pos === 'n' && agrees(m, n, TL)));
        if (lone || (h && !h.brk && !tokPart.has(z.t0 + z.tn) && enNoun(h, nx, nx && tokPart.has(z.t0 + z.tn + 1)))) {
          run.slice(0, -1).forEach(q => { const m = meta.get(out[q]); out[q] = { s: m.en }; for (let d = 0; d < m.tn; d++) tokPart.delete(m.t0 + d); });
          return;
        }
      }
      const sorted = ps.slice().sort((x, y) => meta.get(x).k - meta.get(y).k);
      if (sorted.every((p, j) => !j || meta.get(p).k === meta.get(sorted[j - 1]).k + meta.get(sorted[j - 1]).kn)) {
        run.forEach((q, j) => { out[q] = sorted[j]; recap(sorted[j], j === 0 && ms[0].start, meta.get(sorted[j])); });
        tokPart.set(ms[0].t0, sorted[0]);               // (es: a sentence all woven gets its ¿ / ¡ on the one that's first now)
        return;
      }
      const cut = run.findIndex((q, j) => j > 0 && ms[j - 1].pos === 'n' && ms[j].pos === 'adj');
      if (cut > 0) {
        look(run.slice(0, cut)); look(run.slice(cut));
        // (where the halves meet, a noun that still comes after the other half's noun in the line was an adjective there: «um suco
        // verde e doce», "a sweet green juice", «doce» read as the noun «doce» (candy); it goes back to English: "a sweet [suco] [verde]")
        const lm = meta.get(out[run[cut - 1]]), rm = meta.get(out[run[cut]]), right = run.slice(cut).map(q => meta.get(out[q])).filter(Boolean);
        if (lm && rm && lm.pos === 'n' && rm.pos === 'n' && right.length && lm.k > Math.min(...right.map(m => m.k))) {
          run.slice(0, cut).forEach(q => { const m = meta.get(out[q]); if (!m) return; out[q] = { s: m.en }; for (let d = 0; d < m.tn; d++) tokPart.delete(m.t0 + d); });
        }
        return;
      }
      run.slice(0, -1).forEach(q => { const m = meta.get(out[q]); out[q] = { s: m.en }; for (let d = 0; d < m.tn; d++) tokPart.delete(m.t0 + d); });
    };
    for (let a = 0; a < out.length; a++) {
      const m0 = meta.get(out[a]); if (!m0 || !NPOS.has(m0.pos)) continue;
      const run = [a];
      for (let b = a; b + 2 < out.length; b += 2) { const g = out[b + 1], m = meta.get(out[b + 2]); if (g.tl || /\S/.test(g.s) || !m || !NPOS.has(m.pos)) break; run.push(b + 2); }
      a = run[run.length - 1];
      look(run);
    }
    return out.filter(p => p.tl || p.s);
  }
  // zh / ja in characters: two woven words that are next to each other in the line too are written together, the way the line
  // writes them («很好», never «很 好»). Pinyin and rōmaji keep their spaces (that's how the notation reads there), and so does a
  // word with its gloss after it: «很 (very) 好».
  // (and, in character mode, a woven word right next to more of the language in the English, «our lavender {w.honey}», «the roof
  // key», «your friend Noa», takes no space either: «薰衣草蜂蜜», «屋顶钥匙», «朋友诺娅», as characters are written. A word with
  // its gloss after it keeps the space. Final polish, DESIGN 21.39)
  const CJ_CH = /[\u3005\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/;
  function cjJoin(out, meta) {
    if (!isC() || CJK.mode(L()) !== 'chars') return out;
    for (let q = 2; q < out.length; q++) {
      const a = out[q - 2], g = out[q - 1], b = out[q];
      if (!a.src || !b.src || g.tl || /\S/.test(g.s) || a.gl) continue;
      const ma = meta.get(a), mb = meta.get(b);
      if (ma && mb && mb.k === ma.k + ma.kn) g.s = '';
    }
    const endsCJ = p => !!p && !p.gl && CJ_CH.test(String(p.s || '').slice(-1)), startsCJ = p => !!p && CJ_CH.test(String(p.s || '').charAt(0));
    for (let q = 0; q < out.length; q++) {
      const g = out[q], a = out[q - 1], b = out[q + 1];
      if (g.tl || !g.s || Object.keys(g).length !== 1) continue;
      if (!/\S/.test(g.s)) { if (a && b && (a.tl || b.tl) && endsCJ(a) && startsCJ(b)) g.s = ''; continue; }
      if (a && a.tl && endsCJ(a) && /^\s+/.test(g.s) && CJ_CH.test(g.s.trimStart().charAt(0))) g.s = g.s.trimStart();
      if (b && b.tl && startsCJ(b) && /\s+$/.test(g.s) && CJ_CH.test(g.s.trimEnd().slice(-1))) g.s = g.s.trimEnd();
    }
    return out.filter(p => p.tl || p.s);
  }
  // English "a" / "an" goes with the woven word after it, by how that word sounds: "an [ojo]", "a [viejos]", "an [ichi]", "a [yī]".
  // zh / ja go by their reading in every mode, so characters take their pinyin's or rōmaji's article: "an 一" (ichi), "a 鸭子" (yāzi).
  const VOWEL = /^[aeiouáéíóúàèìòùâêîôûãõäëïöüāēīōūǎěǐǒǔ]/i;
  function articles(out) {
    for (let q = 1; q < out.length; q++) {
      const p = out[q], g = out[q - 1];
      if (!p.tl || g.tl || !g.s || !/\b(a|an|A|An)\s+$/.test(g.s)) continue;
      let read = p.s; if (p.src) { try { read = CJK.roman(p.src, { lang: L() }); } catch (e) { read = p.s; } }
      const an = VOWEL.test(String(read).replace(/^[\s¿¡«“"'(]+/, ''));
      g.s = g.s.replace(/\b(a|an|A|An)(\s+)$/, (m, a, sp) => (an ? 'an' : 'a').replace(/^a/, a[0]) + sp);
    }
  }
  // zh / ja in characters: a sentence that came out all in the language is punctuated the language's way, «挖，挖，挖！», «票！»,
  // never «挖, 挖, 挖!» (final polish, DESIGN 21.39: the English marks between and after its words become full-width ones)
  const CJ_FW = { zh: { '!': '！', '?': '？', '.': '。', ',': '，', ';': '；', ':': '：' }, ja: { '!': '！', '?': '？', '.': '。', ',': '、', ';': '、', ':': '：' } };
  function cjStops(T, tokPart, out) {
    if (!isC() || CJK.mode(L()) !== 'chars') return;
    const FW = CJ_FW[L()]; if (!FW) return;
    const fw = m => [...m].map(c => FW[c] || c).join('');
    let s0 = 0;
    for (let i = 1; i <= T.length; i++) {
      if (i < T.length && !T[i].start) continue;
      const range = T.slice(s0, i);
      if (range.length && range.every((x, j) => !x.guard && tokPart.has(s0 + j))) {
        const q0 = out.indexOf(tokPart.get(s0)), q1 = out.indexOf(tokPart.get(i - 1));
        if (q0 >= 0 && q1 >= q0) {
          for (let q = q0 + 1; q < q1; q++) { const g = out[q]; if (g && !g.tl && Object.keys(g).length === 1 && /^\s*[!?.,;:]+\s*$/.test(g.s)) g.s = fw(g.s.trim()); }
          const g = out[q1 + 1];
          if (g && !g.tl && Object.keys(g).length === 1) g.s = g.s.replace(/^[!?.,;:]+(?=\s|$|[»”"')\]])/, fw);
        }
      }
      s0 = i;
    }
  }
  // es: a question or exclamation that came out all in Spanish gets its ¿ / ¡ («¡Hola, hola!», «¿Pan?»)
  function openers(T, tokPart, en) {
    let s0 = 0;
    for (let i = 1; i <= T.length; i++) {
      if (i < T.length && !T[i].start) continue;
      const range = T.slice(s0, i);
      if (range.length && range.every((x, j) => !x.guard && tokPart.has(s0 + j))) {
        const tail = en.slice(T[i - 1].e).match(/^[^\p{L}«]*?([.!?…])/u), mk = tail && tail[1], first = tokPart.get(s0);
        if ((mk === '?' || mk === '!') && first && !/^[¿¡]/.test(first.s)) first.s = (mk === '?' ? '¿' : '¡') + first.s;
      }
      s0 = i;
    }
  }
  // how often a woven word has been said (its gloss shows the first three times)
  const wvOf = p => (p.lex ? (LEX.wv ? LEX.wv(p.lex) : 0) : (per('wv')[p.did] || 0));
  // count a line's woven words once, when it's said
  function note(ps) {
    for (const p of ps || []) {
      if (!p || !p.tl) continue;
      try { if (p.lex) LEX.woven(p.lex); else if (p.did) { const v = per('wv'); v[p.did] = (v[p.did] || 0) + 1; } } catch (e) { /* */ }
    }
  }

  // ============================================================ a line: mixed, or (as the weave rises) whole in the language
  // The line in the language as HTML, with some words marked (taught just now: highlighted, with their English)
  function tlHTML(t, mark) {
    const l = L();
    if (!mark || !mark.size) return isC() ? CJK.html(t, { lang: l }) : E(t);
    const ws = words(t);
    if (isC()) {          // (chunk by chunk, so a marked word can be wrapped; spaces between words in pinyin / rōmaji)
      let out = '', cap = true;
      const roman = CJK.mode(l) !== 'chars';
      for (const ch of String(t).match(CJ_CHUNK) || []) {
        const pun = /^[\p{P}\p{S}]+$/u.test(ch), w = !pun && ws.find(x => x.src === ch && mark.has(x.id)), h = CJK.html(ch, { lang: l, cap });
        out += (out && roman && !pun ? ' ' : '') + (w ? `<span class="w mx-new" data-en="${E(mark.get(w.id) || '')}">${h}</span>` : h);
        cap = pun ? /[。！？.!?「『“]/.test(ch) || cap : false;
      }
      return out;
    }
    let out = '', at = 0;
    for (const w of ws) {
      if (!mark.has(w.id) || w.s == null || w.s < at) continue;
      out += E(t.slice(at, w.s)) + `<span class="w mx-new" data-en="${E(mark.get(w.id) || '')}">${E(t.slice(w.s, w.end))}</span>`;
      at = w.end;
    }
    return out + E(t.slice(at));
  }
  function line(t, en, o = {}) {
    t = String(t == null ? '' : t); en = String(en == null ? '' : en);
    // (zh / ja: a name filled into the English as bare tokens, "Tell イバン くん…", shows joined, as ui.js's UI.enCJ does for the story)
    try { if (isC() && typeof UI !== 'undefined' && UI.enCJ) en = UI.enCJ(en); } catch (e) { /* */ }
    const fallback = { full: true, html: tlHTML(t), en, under: false, parts: null, say: t };     // (under: never by default, DESIGN.md 17.3)
    if (!t) return { full: false, html: E(en), en, under: false, parts: [{ s: en }], say: '' };
    if (!en || !ok()) return fallback;
    try {
      // (o.whole: whole by design, once whole lines have begun; before that it mixes like the rest, UI.wholeStarted)
      const w = W(), full = (!!o.whole && (!UI.wholeStarted || UI.wholeStarted(w))) || (!o.noFull && UI.fullLine(o.key || t, w));
      if (full) {
        const force = o.force instanceof Set ? o.force : new Set(o.force || []), mark = new Map();
        if (force.size) for (const x of words(t)) if (force.has(x.id)) mark.set(x.id, glossIn(x, t, en));
        return { full: true, html: tlHTML(t, mark), en, under: false, parts: null, say: t };          // (its English: EN, on request)
      }
      const ps = parts(t, en, Object.assign({ w }, o));
      if (o.count) note(ps);
      return { full: false, html: UI.partsHTML(ps), en, under: false, parts: ps, say: t };
    } catch (e) { console.error('[mix]', e); return fallback; }
  }
  const html = (t, en, o) => line(t, en, o).html;

  // ============================================================ words to teach before a question (DESIGN.md 16; 7.9: hear it, try it, use it)
  // The content words of a line in the language you haven't met yet: not known (DICT.level < 2), not taught to Mimo, not
  // taught in a talk, not already coming in through the weave. o.skip: ids taught just now. o.inText: a set of ids the
  // piece itself used (reading: those count as met). o.en: the line's English (for each word's English in context).
  // → [{ id, t, src, lemma, en (its English here), icon, pos, lex }]
  const TEACH_POS = ['n', 'v', 'adj', 'adv', 'int'];
  function newWords(t, o = {}) {
    if (typeof DICT === 'undefined' || !t) return [];
    const out = [], seen = new Set();
    for (const x of words(t)) {
      if (!x.e || seen.has(x.id) || x.name || !TEACH_POS.includes(x.pos) || isBe(x.e)) continue;
      seen.add(x.id);
      if ((o.skip && o.skip.has && o.skip.has(x.id)) || (o.inText && o.inText.has(x.id)) || known(x.id)) continue;
      const shown = x.src || (L() === 'de' && x.pos === 'n') ? x.t : x.t.charAt(0).toLowerCase() + x.t.slice(1);      // («Voy» → «voy»: a word, not a sentence)
      out.push({ id: x.id, t: shown, src: x.src || null, lemma: x.e.lemma || x.t, en: glossIn(x, t, o.en), icon: iconOf(x.e), pos: x.pos, lex: lexOf(x.e) });
    }
    return out;
  }
  // a word's English in its line: the word it is in the line's translation, when that's sure ("Estoy bien." / "I'm fine." →
  // "fine"), else the pack's reading of the form («comiste: you ate (comer…)» → "you ate"), else its gloss
  function enMatch(x, en) {
    const T = enTokens(en), found = new Set();
    if (!T.length || !x.e) return '';
    for (const F of formsOf(x.e)) for (let i = 0; i + F.ws.length <= T.length; i++) {
      if (T.slice(i, i + F.ws.length).some((y, j) => y.guard || y.low !== F.ws[j] || (j > 0 && y.brk))) continue;
      if (F.ws.length === 1 && STOP.has(T[i].low)) continue;
      if (ON.haveTo && F.ws.length === 1 && haveTo(T, i)) continue;          // (ある is never the "have" of "have to")
      found.add(en.slice(T[i].s, T[i + F.ws.length - 1].e).toLowerCase());
    }
    return found.size === 1 ? [...found][0] : '';
  }
  function glossIn(x, t, en) {
    const hit = en ? enMatch(x, en) : '';
    if (hit) return hit;
    let g = null;
    try { g = DICT.gloss(isC() ? CJK.chars(x.src || x.t, { lang: L() }) : x.t, { text: isC() ? CJK.chars(t, { lang: L() }) : t }); } catch (e) { g = null; }
    const form = g && g.form ? String(g.form) : '';
    // (the pack's reading of the form, «comiste: you ate (comer…)» → "you ate"; one that starts with a bracket, «comiste: (you) ate
    // (comer…)», skips it → "ate"; one that's only a bracket, «comiste: (you)», falls back to the gloss, never a blank; polish round 2)
    const m = form.match(/^[^:]+:\s*(?:\([^)]*\)\s*)?([^(\s][^(]*?)\s*(\(|$)/);
    const s = (m && m[1]) || (g && g.en) || (x.e && x.e.en) || '';
    return String(s).replace(/\([^)]*\)/g, '').split(/[;,]/)[0].trim();
  }
  // a picture for a word, where one exists: its LEX item's icon (icons.js), as an image
  const pics = {};
  function iconOf(e) {
    const lx = lexOf(e), key = lx && LEX.item(lx).icon;
    if (!key || typeof ICONS === 'undefined' || !ICONS.keys.includes(key)) return '';
    if (pics[key] === undefined) { try { pics[key] = ICONS.canvas(key, 72).toDataURL(); } catch (er) { pics[key] = ''; } }
    return pics[key];
  }
  // the ids of a line's content words (the audits and the talk's "only known or just-taught" check use it)
  const ids = (t, pos = TEACH_POS) => words(t).filter(x => x.e && !x.name && pos.includes(x.pos) && !isBe(x.e)).map(x => x.id);
  // A new player's words at a point in the story, for the audits (TALK._.audit, READ._.audit), as the current language's DICT
  // ids: 0 meeting the town (the prologue's words, lang/words.js), 1 after the big one on the hill (+ the first fights' verbs
  // and colors, the hushling, yes and thanks), 2 from the first bell on (all of Mimo's words). An estimate, and it says so.
  function baseline(p) {
    const lex = new Set();
    try { if (typeof WORDS !== 'undefined') WORDS.forEach(w => lex.add(w.id)); } catch (e) { /* */ }
    if (p >= 1) {
      try { (BATTLE._.ITEMS || []).forEach(it => { if (/^(v|a)\./.test(it.id) || it.id === 'n.hushling') lex.add(it.id); }); } catch (e) { /* */ }
      lex.add('c.yes'); lex.add('c.thanks');
    }
    if (p >= 2) for (const id of LEX.ids()) { const it = LEX.item(id); if (it && !['phrase', 'number', 'key'].includes(it.kind)) lex.add(id); }
    const out = new Set(), pk = DICT.pack();
    if (pk && pk.entries) for (const e of pk.entries.values()) { const lx = lexOf(e); if (lx && lex.has(lx)) out.add(e.id); }
    return out;
  }

  return {
    ok, line, html, parts, tlHTML, note, words, ids, newWords, known, mode, taught, isTaught, iconOf, glossIn, isBe, baseline,
    _: { variants, formsOf, vForms, plural, enTokens, verbOK, subjectOf, leadOf, canBe, jaOK, share, st, per, cache, TEACH_POS,
      units, phraseCands, enSets, EN_SET, DROP, ON, haveTo, particleOf, PHRASAL, PRT1, PRT2, VOWEL, dirOf, DIR_V, enNoun, enPOS,
      nameRuns, capName, sameIn, formalCommand, englishy, sepUnitOf, sepOK,
      clear() { cache.clear(); ucache.clear(); vcache.clear(); icache.clear(); hcache.clear(); enPos = null; } },
  };
})();
