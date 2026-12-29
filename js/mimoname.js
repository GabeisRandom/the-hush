'use strict';
// Mimo's name in the language (DESIGN.md 21.43). The playtest in Chinese, 2026-12-23: «Bruno's name shows in Chinese but he calls
// himself Bruno, maybe make him give both names and say what his Chinese name means? Something similar should probably occur to
// us later where we learn enough Chinese to get Mimo a Chinese name too.»
// In zh / ja Mimo's name is the sound-name 米莫 / ミモ (or, if you called it something else at the hatching, that name in letters).
// Once you've rung the first bell (you can read a few characters by then), the next quiet moment outdoors Mimo stops at a sign
// again, and it occurs to you that 米莫 is only a sound: 米 "rice" + 莫 "don't". So you give it a real name:
//   zh: pick a character (the ones you know come first: 光 light, 星 star, 乐 joy…), then how to make it a name: 小 + it, how you
//       call someone small and dear (小光 "Little Light"), or it said twice, a pet name (乐乐). Or keep 米莫.
//   ja: pick a name by what it means (光 ひかり "light", 空 そら "sky"…), then how to write it: kanji (its meaning shows),
//       hiragana (soft and simple) or katakana (how pets' names are often written). Or keep ミモ.
// Then you call Mimo by it: you type it (the IME: its reading, then the characters), and Mimo hops. From then on every line in the
// language writes its name that way (CJK.mimoSrc), its nameplate says 小光 Mimo and the name card how it's built
// (NAMEBOOK.setMimo), and it answers to it in a fight (CJK.mimoCanon). "Not now" asks again after the next bell; Settings →
// Writing → Mimo's name opens it any time. es / pt / de: nothing (Mimo's name is written the same there).
// The names are picked so none is anyone else's in the game (names.js: 小雪 is Yuki, 豆豆 Doudou, 果果 a pen pal), none is a word
// you'd say in a fight to mean something else, and none is a brand (小米) or a word (小心 "careful").
// State: G.state.mimoCJ { zh: { src, m, p, forms } | { keep: 1 } } (UI.mimoCJ mirrors it); G.state.flags.mimoNameAsk: the bells
// rung when the moment last came.
//   MIMONAME.init(game) · .apply() (main.js, a game loading: the mirror, the IME's words, the name system) · .open() (Settings)
//   · ._ (tests: scene(), panel(o), pool(l), commit(l, pick), check(l) → [] when clean)

const MIMONAME = (() => {
  let G = null;
  const lang = () => (G && G.state && G.state.lang) || (typeof UI !== 'undefined' && UI.lang) || 'es';
  const isCJ = l => l === 'zh' || l === 'ja';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mname = () => (G && G.state && G.state.mimoName) || 'Mimo';
  const ownOf = l => { const x = G && G.state && G.state.mimoCJ; return (x && x[l]) || null; };
  const TAG = l => (l === 'zh' ? 'zh-Hans' : 'ja');
  const snd = k => { try { if (typeof Sound !== 'undefined' && Sound.play) Sound.play(k); } catch (e) { /* (no sound) */ } };
  const plainOf = (src, l) => { try { return CJK.plain(src, { lang: l }); } catch (e) { return String(src); } };

  // ------------------------------------------------------------ the names to pick from
  // zh: c, its pinyin r, what it means en; s: the name 小 + c means this (none: 小 + c isn't a name); d: c said twice means this
  const ZH = [
    { c: '光', r: 'guāng', en: 'light', s: 'Little Light' },
    { c: '星', r: 'xīng', en: 'star', s: 'Little Star', d: 'Starry' },
    { c: '乐', r: 'lè', en: 'joy', s: 'Little Joy', d: 'Joy-Joy' },
    { c: '月', r: 'yuè', en: 'moon', s: 'Little Moon', d: 'Moony' },
    { c: '宝', r: 'bǎo', en: 'treasure', s: 'Little Treasure', d: 'Baby' },
    { c: '铃', r: 'líng', en: 'little bell', s: 'Little Bell', d: 'Ding-Ding' },
    { c: '云', r: 'yún', en: 'cloud', s: 'Little Cloud' },
    { c: '天', r: 'tiān', en: 'sky', s: 'Little Sky' },
    { c: '安', r: 'ān', en: 'peace', s: 'Little Peace', d: 'Peaceful' },
    { c: '春', r: 'chūn', en: 'spring', s: 'Little Spring' },
    { c: '风', r: 'fēng', en: 'wind', s: 'Little Wind' },
    { c: '米', r: 'mǐ', en: 'rice', d: 'Rice-Rice' },        // (米米 still sounds like “Mimo”; 小米 is a brand)
    { c: '糖', r: 'táng', en: 'sugar', d: 'Candy' },
  ];
  // ja: the name in kanji k, its reading r (hiragana), in rōmaji ro, what it means en
  const JA = [
    { k: '光', r: 'ひかり', ro: 'hikari', en: 'light' },
    { k: '空', r: 'そら', ro: 'sora', en: 'sky' },
    { k: '星', r: 'ほし', ro: 'hoshi', en: 'star' },
    { k: '鈴', r: 'すず', ro: 'suzu', en: 'little bell' },
    { k: '月', r: 'つき', ro: 'tsuki', en: 'moon' },
    { k: '桃', r: 'もも', ro: 'momo', en: 'peach' },
    { k: '豆', r: 'まめ', ro: 'mame', en: 'bean' },
    { k: '福', r: 'ふく', ro: 'fuku', en: 'good luck' },
    { k: '海', r: 'うみ', ro: 'umi', en: 'sea' },
    { k: '雲', r: 'くも', ro: 'kumo', en: 'cloud' },
    { k: '小春', r: 'こはる', ro: 'koharu', en: 'little spring: the warm days of late autumn' },
  ];
  const SMALL = '[小|xiǎo]', SMALL_EN = 'little: how you call someone small and dear';
  const neutral = r => r.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');      // (the second of two: said lightly)
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

  // the names in l to offer, as picks: zh { c, r, en, forms: [{ f: 's' | 'd', src, m, p, forms }] }, ja { k, r, ro, en, forms: [...] }
  // (the characters you know first, then the ones you've read, then the rest; at most 10, two rows; none that's someone else's name)
  function pool(l) {
    const known = c => { try { return CJK.known(c, l); } catch (e) { return false; } };
    const read = c => { try { const m = CJK.mastery(c, l); return m.read > 0 || m.used > 0; } catch (e) { return false; } };
    const taken = srcs => typeof NAMEBOOK !== 'undefined' && srcs.some(s => { const e = NAMEBOOK.find(s, l); return e && !(e.o && e.o.mimo); });
    const list = [];
    if (l === 'zh') {
      for (const x of ZH) {
        const forms = [];
        if (x.s) forms.push(zhForm('s', x));
        if (x.d) forms.push(zhForm('d', x));
        const ok = forms.filter(f => !taken([f.src]));
        if (ok.length) list.push(Object.assign({ key: x.c, chars: x.c, forms: ok, rank: known(x.c) ? 2 : read(x.c) ? 1 : 0 }, x));
      }
    } else if (l === 'ja') {
      for (const x of JA) {
        const forms = ['k', 'h', 't'].map(w => jaForm(w, x)).filter(f => !taken([f.src]));
        const cs = [...x.k];
        if (forms.length === 3) list.push(Object.assign({ key: x.k, chars: x.k, forms, rank: cs.every(known) ? 2 : cs.some(read) ? 1 : 0 }, x));
      }
    }
    return list.map((x, i) => Object.assign(x, { i })).sort((a, b) => b.rank - a.rank || a.i - b.i).slice(0, 10);
  }
  function zhForm(f, x) {
    if (f === 's') {
      const py = `Xiǎo ${x.r}`;
      return { f, src: `[小${x.c}|${py}]`, m: x.s, p: [[SMALL, SMALL_EN], [`[${x.c}|${x.r}]`, x.en]], forms: [`小${x.c}`, neutral(py).toLowerCase()],
        how: `小 xiǎo + ${x.c}: how you call someone small and dear` };
    }
    const py = `${cap1(x.r)} ${neutral(x.r)}`;
    return { f, src: `[${x.c}${x.c}|${py}]`, m: x.d, p: [[`[${x.c}${x.c}|${x.r} ${neutral(x.r)}]`, `${x.en}, said twice: a pet name`]], forms: [x.c + x.c, neutral(py).toLowerCase()],
      how: `${x.c} said twice: a pet name` };
  }
  function jaForm(w, x) {
    const kata = (() => { try { return CJK.toKata(x.r); } catch (e) { return x.r; } })();
    const forms = [x.k, x.r, kata, x.ro];
    if (w === 'k') return { f: 'k', src: `[${x.k}|${x.r}]`, m: x.en, p: [[`[${x.k}|${x.r}]`, x.en]], forms, how: 'in kanji: its meaning shows' };
    if (w === 'h') return { f: 'h', src: x.r, m: x.en, p: [[x.r, `${x.en} (${x.k}), written in hiragana`]], forms, how: 'in hiragana: soft and simple' };
    return { f: 't', src: kata, m: x.en, p: [[kata, `${x.en} (${x.k}), written in katakana`]], forms, how: 'in katakana: how pets’ names are often written' };
  }

  // ------------------------------------------------------------ the name, everywhere (CJK.mimoSrc, NAMEBOOK, the IME)
  function apply() {
    if (typeof UI === 'undefined') return;
    const st = G && G.state;
    UI.mimoCJ = (st && st.mimoCJ) || null;
    const l = st && st.lang;
    const own = isCJ(l) ? ownOf(l) : null;
    if (own && own.src && typeof CJK !== 'undefined') {
      try { if (CJK.addNamed) CJK.addNamed(own.src, l, own.m); else CJK.addSource(own.src, l); } catch (e) { /* (the IME just won't know it as one word) */ }
      try { if (l === 'ja' && CJK.addNames) CJK.addNames((own.forms || []).filter(f => /^[\u30a0-\u30ff]+$/.test(f))); } catch (e) { /* (fine) */ }
    }
    if (typeof NAMEBOOK !== 'undefined' && NAMEBOOK.setMimo) { try { NAMEBOOK.setMimo(); } catch (e) { console.error('[mimoname]', e); } }
    UI._lineKey = '';
  }
  function commit(l, pick) {
    const st = G.state;
    st.mimoCJ = Object.assign({}, st.mimoCJ || {});
    st.mimoCJ[l] = pick === 'keep' ? { keep: 1 } : { src: pick.src, m: pick.m, p: pick.p, forms: pick.forms };
    apply();
    try { if (G.save) G.save(); } catch (e) { /* (saved with the next save) */ }
  }

  // ------------------------------------------------------------ the panel
  let el = null, done = null, keyFn = null;
  function holder() {
    if (el || typeof document === 'undefined') return el;
    el = document.createElement('div'); el.id = 'mname'; el.setAttribute('role', 'dialog');
    document.body.appendChild(el);
    return el;
  }
  // → { pick } | { keep } | { later } | { cancel }. o.from: 'moment' (a «Not now» button) or 'settings' (a «Cancel» button)
  function panel(o = {}) {
    const l = lang(), h = holder();
    if (!h || !isCJ(l)) return Promise.resolve({ cancel: true });
    const zh = l === 'zh', P = pool(l), nm = mname(), own = ownOf(l);
    const cur = (CJK.mimoSrc && CJK.mimoSrc(l)) || (zh ? '[米莫|Mǐ mò]' : 'ミモ');
    const soundSrc = zh ? '[米莫|Mǐ mò]' : 'ミモ';
    // (what «Keep» keeps: the sound-name, or the name you gave it at the hatching, in letters: it never had a sound-name)
    const keepLabel = nm === 'Mimo' ? `<span lang="${TAG(l)}">${esc(plainOf(soundSrc, l))}</span>` : esc(nm);
    let tile = -1, form = -1;
    const html = src => { try { return CJK.html(src, { lang: l, register: false }); } catch (e) { return esc(src); } };
    const fnt = `font-family:${esc(CJK.font ? CJK.font(l) : '')}`;
    // what it's called now, and why a new name
    const intro = own && own.src
      ? `In ${zh ? 'Chinese' : 'Japanese'} ${esc(nm)} is <b>${html(own.src)}</b> now: “${esc(own.m)}”. Pick another, or keep it.`
      : nm !== 'Mimo'
        ? `${esc(nm)}’s name isn’t written in ${zh ? 'Chinese' : 'Japanese'} yet. ${zh ? 'Chinese names mean something: pick a character you know.' : 'Japanese names are often written in kanji, picked for what they mean: pick one.'}`
        : zh ? `Right now ${esc(nm)} is <b>${html(soundSrc)}</b>: only the sound of “Mimo”. <span lang="zh-Hans">米</span> means rice and <span lang="zh-Hans">莫</span> means don’t. A real name means something: pick a character you know.`
          : `Right now ${esc(nm)} is <b>${html(soundSrc)}</b>: katakana, only the sound of “Mimo”. Japanese names are often written in kanji, picked for what they mean: pick one.`;
    const mark = x => (x.rank === 2 ? '✓' : x.rank === 1 ? 'seen' : 'new');
    const markT = x => (x.rank === 2 ? 'You know this one' : x.rank === 1 ? 'You’ve read this one' : 'New to you');
    const tiles = P.map((x, i) => `<button type="button" class="mn-t" data-t="${i}" title="${esc(markT(x))}"><span class="mn-c" lang="${TAG(l)}" style="${fnt}">${esc(x.chars)}</span>`
      + `<span class="mn-r">${esc(zh ? x.r : `${x.r} · ${x.ro}`)}</span><span class="mn-e">${esc(x.en)}</span><i class="mn-k">${mark(x)}</i></button>`).join('');
    const formsHTML = () => {
      if (tile < 0) return `<p class="mn-wait">${zh ? 'Pick a character first.' : 'Pick a name first.'}</p>`;
      return P[tile].forms.map((f, j) => `<button type="button" class="mn-f${j === form ? ' on' : ''}" data-f="${j}"><b lang="${TAG(l)}" style="${fnt}">${esc(plainChars(f.src, l))}</b>`
        + `<span>${esc(romanOf(f.src, l))}</span><u>“${esc(f.m)}”</u><small>${esc(f.how)}</small></button>`).join('');
    };
    const pick = () => (tile >= 0 && form >= 0 ? P[tile].forms[form] : null);
    const prevHTML = () => {
      const f = pick();
      if (!f) return `<span class="mn-dim">${esc(nm)}’s new name shows here</span>`;
      return `<span class="mn-name" lang="${TAG(l)}" style="${fnt}">${esc(plainChars(f.src, l))}</span><span class="mn-py">${esc(romanOf(f.src, l))}</span>`
        + `<span class="mn-m">“${esc(f.m)}”</span><button type="button" class="mn-say" title="Hear it" data-quiet="1">🔊</button>`;
    };
    const draw = () => {
      const f = pick();
      h.innerHTML = `<div class="mn-head"><canvas width="128" height="128" class="mn-pic"></canvas><div><div class="mn-tag">A name in ${zh ? 'Chinese' : 'Japanese'}</div>`
        + `<div class="mn-title">A ${zh ? 'Chinese' : 'Japanese'} name for ${esc(nm)}</div></div></div>`
        + `<div class="mn-intro">${intro}</div>`
        + `<div class="mn-step"><b>1</b>${zh ? 'Pick a character' : 'Pick a name'}</div><div class="mn-tiles">${tiles}</div>`
        + `<div class="mn-step"><b>2</b>${zh ? 'Make it a name' : 'Write it'}</div><div class="mn-forms">${formsHTML()}</div>`
        + `<div class="mn-prev">${prevHTML()}</div>`
        + `<div class="mn-row"><button type="button" class="mn-go"${f ? '' : ' disabled'}>${f ? `Call ${esc(nm)} <span lang="${TAG(l)}" style="${fnt}">${esc(plainChars(f.src, l))}</span>` : `Call ${esc(nm)}…`}</button>`
        + (own && own.src ? `<button type="button" class="mn-keep" data-keep="own">Keep <span lang="${TAG(l)}">${esc(plainOf(own.src, l))}</span></button>` : '')
        + `<button type="button" class="mn-keep" data-keep="sound">${own && own.src ? 'Back to' : 'Keep'} ${keepLabel}</button>`
        + `<button type="button" class="mn-later">${o.from === 'settings' ? 'Cancel' : 'Not now'}</button></div>`;
      h.querySelectorAll('.mn-t').forEach(b => { if (+b.dataset.t === tile) b.classList.add('on'); });
      const cv = h.querySelector('.mn-pic');
      try { if (cv && typeof ICONS !== 'undefined' && ICONS.draw) ICONS.draw(cv, 'sc_mimo'); } catch (e) { /* (no picture) */ }
    };
    const hop = () => { const cv = h.querySelector('.mn-pic'); if (cv) { cv.classList.remove('hop'); void cv.offsetWidth; cv.classList.add('hop'); } };
    const M = () => (G && G.sim && G.sim.mimo) || null;
    return new Promise(resolve => {
      done = r => { close(); resolve(r); };
      const onClick = ev => {
        const t = ev.target.closest && ev.target.closest('button'); if (!t) return;
        if (t.classList.contains('mn-t')) {
          // (its first way is ready: zh 小 + it, ja in kanji, the kanji you picked it for; step 2 changes it)
          tile = +t.dataset.t; form = 0;
          draw(); hop(); snd('chirp'); const m = M(); if (m) m.tiltT = 1.1;
          return;
        }
        if (t.classList.contains('mn-f')) { form = +t.dataset.f; draw(); hop(); snd('chirp'); const m = M(); if (m) m.hop = { t: 0 }; sayName(pick().src, l); return; }
        if (t.classList.contains('mn-say')) { const f = pick(); if (f) sayName(f.src, l); return; }
        // (typing it takes the panel over; «← Pick another» gives it back as it was)
        if (t.classList.contains('mn-go')) { const f = pick(); if (f) typeStep(f, l, o).then(r => { if (r) done({ pick: f }); else { h.onclick = onClick; draw(); } }); return; }
        if (t.classList.contains('mn-keep')) { done(t.dataset.keep === 'own' ? { cancel: true, kept: true } : { keep: true }); return; }
        if (t.classList.contains('mn-later')) { done(o.from === 'settings' ? { cancel: true } : { later: true }); return; }
      };
      h.onclick = onClick;
      keyFn = ev => {
        if (!el || !el.classList.contains('on') || ev.target && ev.target.tagName === 'INPUT') return;
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); done(o.from === 'settings' ? { cancel: true } : { later: true }); }
        else if (ev.key === 'Enter' && pick()) { ev.preventDefault(); ev.stopPropagation(); const b = h.querySelector('.mn-go'); if (b) b.click(); }
      };
      addEventListener('keydown', keyFn, true);
      draw();
      h.classList.add('on');
      snd('page');
      if (cur && o.from !== 'settings') sayName(cur, l);
    });
  }
  function close() {
    if (keyFn) { removeEventListener('keydown', keyFn, true); keyFn = null; }
    // (the panel only fades out, so its name box kept the keyboard: the next E went into it and opened the IME's list on «e».
    // The user, 2026-12-29: «when im naming mimo there's a glitch where it thinks im typing still after naming them»)
    const a = typeof document !== 'undefined' ? document.activeElement : null;
    if (el && a && a !== document.body && el.contains(a)) { try { a.blur(); } catch (e) { /* (fine) */ } }
    if (el) { el.classList.remove('on', 'shake'); el.onclick = null; }
    if (typeof Input !== 'undefined') Input.typing = false;
  }
  // (the name as written in characters, and its reading, whatever the mode: the panel shows both)
  const plainChars = (src, l) => { try { return CJK.chars(src, { lang: l, register: false, cap: false }); } catch (e) { return String(src); } };
  const romanOf = (src, l) => { try { return CJK.roman(src, { lang: l, register: false }); } catch (e) { return ''; } };
  function sayName(src, l) { try { if (typeof CJK !== 'undefined' && CJK.say) CJK.say(src, l); } catch (e) { /* (no voice) */ } }

  // You call Mimo by its new name: type it (zh: pinyin, then the characters; ja: rōmaji, then the kanji or kana). → true when
  // it's said, false to go back and pick another. It never shuts you out: after two misses it shows the keys, and «Just call
  // it that» goes on.
  function typeStep(f, l, o) {
    const h = holder(), zh = l === 'zh', nm = mname(), chars = CJK.mode(l) === 'chars';
    const fnt = `font-family:${esc(CJK.font ? CJK.font(l) : '')}`;
    const shown = plainChars(f.src, l), ro = romanOf(f.src, l);
    const how = chars
      ? zh ? `Type its pinyin, <b>${esc(neutral(ro).toLowerCase())}</b>, then pick the characters (1–9 or a click).`
        : f.f === 'k' ? `Type <b>${esc(f.forms[3])}</b>, then Space for the kanji and pick it.` : f.f === 't' ? `Type <b>${esc(f.forms[3])}</b>, then Space for the katakana and pick it.` : `Type <b>${esc(f.forms[3])}</b>: it turns into kana.`
      : zh ? 'Type it in pinyin (the tone marks can stay out).' : 'Type it in rōmaji.';
    let miss = 0;
    return new Promise(resolve => {
      h.innerHTML = `<div class="mn-head"><canvas width="128" height="128" class="mn-pic"></canvas><div><div class="mn-tag">A name in ${zh ? 'Chinese' : 'Japanese'}</div>`
        + `<div class="mn-title">Now call ${esc(nm)} by it</div></div></div>`
        + `<div class="mn-intro">${how}</div>`
        // (the name under the box: the IME's list opens above it, and you pick the characters looking at it)
        + `<form class="mn-type" autocomplete="off"><input type="text" spellcheck="false" lang="${TAG(l)}" data-nospeak placeholder="${esc(nm)}’s new name…"><button type="submit">Say it</button></form>`
        + `<div class="mn-prev"><span class="mn-name" lang="${TAG(l)}" style="${fnt}">${esc(shown)}</span><span class="mn-py">${esc(ro)}</span><span class="mn-m">“${esc(f.m)}”</span>`
        + '<button type="button" class="mn-say" title="Hear it" data-quiet="1">🔊</button></div>'
        + '<div class="mn-hint"></div><div class="mn-row"><button type="button" class="mn-back">← Pick another</button></div>';
      const cv = h.querySelector('.mn-pic');
      try { if (cv && typeof ICONS !== 'undefined' && ICONS.draw) ICONS.draw(cv, 'sc_mimo'); } catch (e) { /* (no picture) */ }
      const inp = h.querySelector('input'), hint = h.querySelector('.mn-hint'), row = h.querySelector('.mn-row');
      // (the IME offers the name first for its reading: «xiaoxing» is 小星 here, not 小行)
      try { if (CJK.addNamed) CJK.addNamed(f.src, l, f.m); } catch (e) { /* (it's in the list further down) */ }
      if (chars && CJK.attachIME) CJK.attachIME(inp);
      if (typeof Input !== 'undefined') Input.typing = true;
      setTimeout(() => { try { inp.focus(); } catch (e) { /* (fine) */ } }, 60);
      const finish = ok => { try { inp.blur(); } catch (e) { /* (fine) */ } if (typeof Input !== 'undefined') Input.typing = false; h.onclick = null; resolve(ok); };
      h.querySelector('form').onsubmit = ev => {
        ev.preventDefault();
        const t = inp.value;
        if (said(t, f, l)) {
          snd('correct');
          try { if (CJK.used) CJK.used(t, f.src, { lang: l }); } catch (e) { /* (fine) */ }
          finish(true);
          return;
        }
        miss++;
        snd('wrong');
        h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake');
        hint.classList.add('bad');
        hint.innerHTML = miss < 2 ? `Not quite: it’s <b lang="${TAG(l)}" style="${fnt}">${esc(shown)}</b> (${esc(ro)}). Try again!`
          : chars ? (zh ? `Type <b>${esc(neutral(ro).toLowerCase().replace(/\s+/g, ''))}</b> and pick <b lang="zh-Hans" style="${fnt}">${esc([...shown].join(' then '))}</b>.` : `Type <b>${esc(f.forms[3])}</b> and pick <b lang="ja" style="${fnt}">${esc(shown)}</b>.`)
            : `Type <b>${esc(zh ? neutral(ro).toLowerCase() : f.forms[3])}</b>.`;
        if (miss >= 2 && !row.querySelector('.mn-skip')) row.insertAdjacentHTML('beforeend', `<button type="button" class="mn-skip">Just call ${esc(nm)} that</button>`);
        inp.select();
      };
      h.onclick = ev => {
        const t = ev.target.closest && ev.target.closest('button'); if (!t) return;
        if (t.classList.contains('mn-say')) sayName(f.src, l);
        else if (t.classList.contains('mn-back')) finish(false);
        else if (t.classList.contains('mn-skip')) finish(true);
      };
    });
  }
  // the name, said: in characters, kana, or its reading in letters (with or without the tone marks), spaces and punctuation aside
  function said(t, f, l) {
    const s = String(t || '').normalize('NFC').replace(/[\s。．.！!？?、，,「」“”"'’~〜]+/g, '');
    if (!s) return false;
    const tl = x => { try { return CJK.toneless(x); } catch (e) { return String(x).toLowerCase(); } };
    for (const x of f.forms || []) {
      if (!x) continue;
      if (/^[\p{Script=Latin}\s-]+$/u.test(x)) { if (tl(s) && tl(s) === tl(x)) return true; }
      else if (s === x.replace(/\s+/g, '')) return true;
    }
    if (l === 'ja') { try { const hs = CJK.toHira(s); if ((f.forms || []).some(x => x && CJK.toHira(x) === hs)) return true; } catch (e) { /* (fine) */ } }
    return false;
  }

  // ------------------------------------------------------------ the moment (after the first bell) and its end
  const youSay = t => (typeof STORY !== 'undefined' && STORY.you ? STORY.you(t) : Promise.resolve());
  async function scene() {
    const l = lang(), S = G.state, zh = l === 'zh', nm = mname(), M = G.sim && G.sim.mimo;
    S.flags = S.flags || {};
    S.flags.mimoNameAsk = Math.max(1, S.flags.bells || 0);
    const Y = G.sim.you;
    // Mimo stops in front of you and looks up
    try { G.sim.mimoGo({ x: Y.x + Math.sin(Y.yaw) * 1.6, z: Y.z + Math.cos(Y.yaw) * 1.6 }, { x: Y.x, z: Y.z }); } catch (e) { /* (it follows as it does) */ }
    if (M) M.tiltT = 1.4;
    try { G.sim.mimoSay('…?', 1.6); } catch (e) { /* (fine) */ }
    snd('chirp');
    const sound = plainOf(zh ? '[米莫|Mǐ mò]' : 'ミモ', l);
    await youSay('{mimo}, you’ve stopped at every sign since the mill. You’re trying to read them… like me.');
    if (nm === 'Mimo') {
      await youSay(zh ? `Bruno’s name here is only its sound. So is yours: «${sound}» is “rice” and “don’t”. Rice-don’t!`
        : `Bruno’s name here is only its sound, in katakana. So is yours: «${sound}». But a Japanese name can be written in kanji, for what it means.`);
    } else await youSay(`Everyone here has a name in ${zh ? 'Chinese' : 'Japanese'}. Yours, {mimo}, is still in letters.`);
    if (M) M.tiltT = 1.4;
    await youSay(zh ? 'I know enough characters now. Let’s give you a real Chinese name, one that means something!' : 'I know some kanji now. Let’s give you a real Japanese name!');
    await name({ from: 'moment' });
    try { G.sim.mimoGo(null, null); } catch (e) { /* (fine) */ }
  }
  // the panel, then what you picked happens (the moment and Settings both)
  async function name(o) {
    const l = lang(), S = G.state, nm = mname(), M = G.sim && G.sim.mimo, zh = l === 'zh';
    const lockWas = G.sim ? G.sim.lock || 0 : 0, teachWas = !!S.teaching;
    S.teaching = true; if (G.sim) G.sim.lock = Math.max(1, lockWas);
    let r;
    try { r = await panel(o); } finally { S.teaching = teachWas; if (G.sim) G.sim.lock = lockWas; }
    if (r.pick) {
      commit(l, r.pick);
      const shown = plainOf(r.pick.src, l);
      if (M) { M.hop = { t: 0 }; M.happy = 1.6; }
      try { G.sim.mimoSay(shown + (zh ? '！' : '！'), 2.6); } catch (e) { /* (fine) */ }
      sayName(r.pick.src, l);
      snd('chirp');
      if (typeof NAMEBOOK !== 'undefined' && NAMEBOOK.mimoCard) NAMEBOOK.mimoCard(l);
      await youSay(`«${shown}»… “${r.pick.m}”. It suits you, {mimo}.`);
      if (M) { M.hop = { t: 0 }; M.happy = 1.2; }
      if (typeof UI !== 'undefined' && UI.toast) UI.toast(`${nm}’s name in ${zh ? 'Chinese' : 'Japanese'}: ${shown} · Settings → Writing changes it`);
    } else if (r.keep) {
      commit(l, 'keep');
      const sound = plainOf(zh ? '[米莫|Mǐ mò]' : 'ミモ', l);
      if (M) M.happy = 1.2;
      await youSay(nm === 'Mimo' ? `«${sound}» it is, then. It sounds just like you, {mimo}.` : '{mimo} it is, then, in every language.');
    } else if (r.later) {
      S.flags.mimoNameLater = 1;
      await youSay(zh ? 'Let me learn a few more characters first. Later, {mimo}!' : 'Let me learn a few more kanji first. Later, {mimo}!');
      if (typeof UI !== 'undefined' && UI.toast) UI.toast(`${nm}’s name: Settings → Writing, whenever you’re ready`);
    }
    return r;
  }
  // Settings → Writing → «Give it a name» / «Change it»
  function open() {
    if (!G || !isCJ(lang()) || !G.state.flags || !G.state.flags.hatched) return false;
    if (G.journalOpen && typeof UI !== 'undefined' && UI.onJournalClose) UI.onJournalClose();
    if (typeof STORY !== 'undefined' && STORY.run && !STORY.busy) STORY.run(() => name({ from: 'settings' }));
    else name({ from: 'settings' });
    return true;
  }

  // ------------------------------------------------------------ when the moment comes (STORY.extra: outdoors, nothing else on)
  let calm = 0, lastT = 0;
  const due = S => {
    const l = S.lang;
    if (!isCJ(l) || !S.flags || !S.flags.hatched || ownOf(l)) return false;
    const bells = S.flags.bells || 0;
    return bells >= 1 && (S.flags.mimoNameAsk || 0) < bells;
  };
  const PROVIDER = {
    tick(dt) {
      if (!G || !G.state || typeof STORY === 'undefined') return;
      const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      if (now - lastT > 500) calm = 0;         // (the ticks stop while anything else is on: start counting again)
      lastT = now;
      if (!due(G.state) || STORY.busy || STORY.line || (G.sim && G.sim.lock > 0)) { calm = 0; return; }
      calm += dt;
      if (calm < 6) return;
      calm = 0;
      STORY.run(scene);
    },
  };
  function init(game) {
    G = game;
    if (typeof STORY !== 'undefined') { STORY.extra = STORY.extra || []; if (!STORY.extra.includes(PROVIDER)) STORY.extra.push(PROVIDER); }
  }

  // ------------------------------------------------------------ tests
  // every name's notation is clean, its forms are typed back right, and none is anyone else's (→ [] when clean)
  function check(l) {
    const out = [];
    for (const x of l === 'zh' ? ZH : l === 'ja' ? JA : []) {
      const forms = l === 'zh' ? [x.s && zhForm('s', x), x.d && zhForm('d', x)].filter(Boolean) : ['k', 'h', 't'].map(w => jaForm(w, x));
      for (const f of forms) {
        const p = CJK.validate ? CJK.validate(f.src, l) : [];
        if (p.length) out.push(`${f.src}: ${p.join('; ')}`);
        for (const t of f.forms) if (!said(t, f, l)) out.push(`${f.src}: «${t}» isn’t taken as the name`);
        if (!said(plainChars(f.src, l), f, l)) out.push(`${f.src}: its characters aren’t taken as the name`);
      }
    }
    return out;
  }
  return { init, apply, open, PROVIDER, _: { scene, name, panel, pool, commit, check, said, ZH, JA, get due() { return G && G.state ? due(G.state) : false; } } };
})();
