'use strict';
// HEAR: click a word, hear it (the user, 2026-12-23: «can you make it so you can click on a word and hear the pronunciation?»).
//   • zh / ja: any word of a line CJK.html drew (its box carries data-k, the line's number in CJK.kept): the word under the
//     pointer, a woven word whole, said by the language's voice (CJK.wordAt: characters for zh, kana for ja). Characters shown
//     on their own (the script school, the flashcards: lang="zh-Hans" / "ja", no data-k) are said whole when they're short.
//   • es / pt / de: a highlighted word (.w, a command box's chip .vchip), or any word of a line in the language (an element with
//     lang="es" / "pt" / "de": the speech bubble and the side characters' panels mark a line said whole in the language).
//   • The word lights up for a moment (the CSS Custom Highlight API, styled in index.html: nothing in the page changes). No voice:
//     a toast, now and then.
//   • Not on buttons, links, text boxes, the IME's list or anything with a click of its own (an onclick), and not while you drag
//     to select. A card or a letter that closes on a
//     click stays open when the click was on a word (ui.js waitKey asks HEAR.wordy).
//   • Peek (zh / ja, character mode): rest the pointer on a word whose characters show bare (CJK's reading help: you've
//     read them a few times) and a small tag shows how it reads and what it means; its readings come back over it for the
//     next lines it's in (CJK.peek). The playtest, 2026-12-23: «i feel like im learning the pronunciation and just typing it
//     rather than learning the characters and reading them».
//   • A click shows what the word means too (the user, 2026-12-28: «ALWAYS allow me to click on character to hear pronunciation
//     and see english translation»): the peek's tag over it, for any word, bare or not, in any mode (zh / ja: its characters, how
//     it reads and what it means, CJK.lookAt; es / pt / de: what it means, a woven word's English or the dictionary pack's, with
//     the word it comes from: DICT.gloss). The words over foes in a fight, their tags and bubbles take clicks too (battle/ui.js),
//     and a box that goes on with a click of its own (the coach, a fight's result) marks itself data-hear="ok" and lets a click
//     on a word through (HEAR.wordy).
//   HEAR.at(x, y, target) → { say, lang, range, … } or null · HEAR.say(hit) → bool · HEAR.wordy(el) → bool · HEAR.on (false: off)
//   HEAR.peekAt(x, y, target) → { s, r, en, ch, range, … } or null · HEAR.card(hit) → the tag's { s, r, en, … } or null
const HEAR = (() => {
  const SKIP = 'button, a, input, textarea, select, label, summary, [contenteditable], [data-nohear], #cjk-ime';
  const LATIN = /^(es|pt|de)(-|$)/i, CJ = /^(zh|ja)(-|$)/i;
  const IN_WORD = /[\p{L}\p{M}\p{N}'’-]/u;          // (a word goes on through «d’água», «guarda-chuva», «Straßen»)
  const EDGE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;   // («¡Hola!» → «Hola», «manzana» from «‹manzana›»)
  const WORD_EL = '.w, .vchip';
  let on = true;

  // ------------------------------------------------------------ where the pointer is, in the text
  function caretAt(x, y) {
    try {
      if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p && p.offsetNode) return { node: p.offsetNode, off: p.offset }; }
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) return { node: r.startContainer, off: r.startOffset }; }
    } catch (e) { /* (no caret here) */ }
    return null;
  }
  // the character under the point (not just the nearest gap between two): { node, i } in a text node
  function charUnder(x, y) {
    const c = caretAt(x, y);
    if (!c || !c.node || c.node.nodeType !== 3) return null;
    const n = c.node, len = n.data.length, r = document.createRange();
    for (const i of [c.off, c.off - 1]) {
      if (i < 0 || i >= len) continue;
      r.setStart(n, i); r.setEnd(n, i + 1);
      for (const b of r.getClientRects()) if (x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 2 && y <= b.bottom + 2) return { node: n, i };
    }
    return null;
  }
  const inRuby = (t, box) => { for (let e = t.parentNode; e && e !== box; e = e.parentNode) if (e.tagName === 'RT' || e.tagName === 'RP') return e; return null; };
  const texts = box => { const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), out = []; for (let t = w.nextNode(); t; t = w.nextNode()) out.push(t); return out; };
  // a point in a box's text as an offset in what it shows (the readings over characters don't count); on a reading, its character
  function offsetIn(box, node, i) {
    const rt = inRuby(node, box);
    if (rt) {
      const ruby = rt.closest('ruby'), base = ruby && texts(ruby).find(t => !inRuby(t, box));
      if (!base) return -1;
      node = base; i = 0;
    }
    let pos = 0;
    for (const t of texts(box)) {
      if (inRuby(t, box)) continue;
      if (t === node) return pos + i;
      pos += t.data.length;
    }
    return -1;
  }
  // the range of a box's text from one shown offset to another (for the light; a character at either end takes its reading too)
  function rangeIn(box, from, to) {
    const r = document.createRange(), rubyOf = t => { const e = t.parentNode && t.parentNode.closest ? t.parentNode.closest('ruby') : null; return e && box.contains(e) ? e : null; };
    let pos = 0, started = false;
    for (const t of texts(box)) {
      if (inRuby(t, box)) continue;
      const L = t.data.length;
      if (!started && from < pos + L) { const rb = rubyOf(t); if (rb && from <= pos) r.setStartBefore(rb); else r.setStart(t, Math.max(0, from - pos)); started = true; }
      if (started && to <= pos + L) { const rb = rubyOf(t); if (rb && to >= pos + L) r.setEndAfter(rb); else r.setEnd(t, Math.max(0, to - pos)); return r; }
      pos += L;
    }
    if (!started) return null;
    r.setEndAfter(box.lastChild || box);
    return r;
  }
  const langOf = tag => String(tag || '').slice(0, 2).toLowerCase();
  // (text inside something with a click of its own, a chat in the phone's list, a row that opens a page: that click, not a word)
  // (a box whose own click goes on, the coach in a fight, asks HEAR.wordy first and says so: data-hear="ok")
  const owned = el => { for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (typeof e.onclick === 'function') return !(e.dataset && e.dataset.hear === 'ok'); return false; };

  // ------------------------------------------------------------ the word at a point
  function at(x, y, target) {
    if (!on || !target || !target.closest || target.closest(SKIP) || owned(target)) return null;
    if (typeof CJK !== 'undefined' && CJK.quizOn && CJK.quizOn()) return null;          // (a reading check is asking: js/readcheck.js)
    // zh / ja: a line CJK drew (or a woven word's box, when the click is on the word's « » or its edge)
    let box = target.closest('.cjk[data-k]');
    if (!box) { const wEl0 = target.closest(WORD_EL), inner = wEl0 ? wEl0.querySelectorAll('.cjk[data-k]') : []; if (inner.length === 1) box = inner[0]; }
    if (box && typeof CJK !== 'undefined' && CJK.kept) {
      const l = box.classList.contains('cjk-ja') ? 'ja' : 'zh', m = box.classList.contains('cjk-chars') ? 'chars' : 'roman';
      const src = CJK.kept(box.dataset.k);
      // a woven word shown in a box of its own (an English line with a word of the language in it): the whole word
      const wEl = target.closest(WORD_EL);
      if (src != null && wEl && wEl.contains(box) && wEl.querySelectorAll('.cjk').length === 1) {
        const say = wholeSay(src, l);
        if (say) { const r = document.createRange(); r.selectNodeContents(box); return { say, lang: l, range: r, box, src, mode: m, whole: true, en: wEl.dataset.en || '' }; }
      }
      const c = charUnder(x, y);
      if (src != null && c && box.contains(c.node)) {
        const off = offsetIn(box, c.node, c.i), w = off >= 0 ? CJK.wordAt(src, { lang: l, mode: m }, off) : null;
        if (w) return { say: w.say, lang: l, range: rangeIn(box, w.from, w.to), box, src, mode: m, off };
      }
      return null;
    }
    // es / pt / de: a highlighted word
    const wEl = target.closest(WORD_EL);
    if (wEl && !wEl.querySelector('.cjk')) {
      const l = langOf((wEl.closest('[lang]') || {}).lang);
      const lang = LATIN.test(l) ? l : (typeof UI !== 'undefined' ? UI.lang : '');
      if (!LATIN.test(lang || '')) return null;
      const say = wEl.textContent.replace(EDGE, '').trim();
      if (!say) return null;
      const r = document.createRange(); r.selectNodeContents(wEl);
      return { say, lang: langOf(lang), range: r, box: wEl, en: wEl.dataset.en || '' };
    }
    // a line in the language, or characters on their own
    const tagged = target.closest('[lang]');
    if (!tagged || tagged === document.documentElement || tagged === document.body) return null;
    const tag = tagged.getAttribute('lang') || '';
    if (LATIN.test(tag)) {
      const c = charUnder(x, y);
      if (!c || !tagged.contains(c.node) || !IN_WORD.test(c.node.data[c.i])) return null;
      const d = c.node.data;
      let a = c.i, b = c.i + 1;
      while (a > 0 && IN_WORD.test(d[a - 1])) a--;
      while (b < d.length && IN_WORD.test(d[b])) b++;
      const word = d.slice(a, b).replace(EDGE, '');
      if (!word || !/\p{L}/u.test(word)) return null;
      const lead = d.slice(a, b).search(/[\p{L}\p{N}]/u), r = document.createRange();
      r.setStart(c.node, a + Math.max(0, lead)); r.setEnd(c.node, a + Math.max(0, lead) + word.length);
      return { say: word, lang: langOf(tag), range: r, box: tagged };
    }
    if (CJ.test(tag)) {
      let s = '';
      for (const t of texts(tagged)) if (!inRuby(t, tagged)) s += t.data;
      s = s.replace(/\s+/g, '').replace(EDGE, '');
      if (!s || [...s].length > 8 || !/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]/u.test(s)) return null;
      const r = document.createRange(); r.selectNodeContents(tagged);
      return { say: s, lang: langOf(tag), range: r, box: tagged, chars: s };
    }
    return null;
  }
  // a whole line in the notation, as a voice says it (the words' says, joined)
  function wholeSay(src, l) {
    try {
      const { U } = CJK.units(src, { lang: l, register: false, expose: false });
      const said = [];
      for (const u of U) if (u.ws && said[said.length - 1] !== u.ws) said.push(u.ws);
      return said.map(x => x.say).join('');
    } catch (e) { return ''; }
  }

  // ------------------------------------------------------------ say it, and light it up
  let noVoiceAt = -1e9, lightT = 0;
  function say(hit) {
    if (!hit || !hit.say || typeof Sound === 'undefined' || !Sound.say) return false;
    let ok = false;
    try {
      if (hit.lang === 'zh' || hit.lang === 'ja') ok = Sound.say(hit.say, hit.lang === 'zh' ? 'zh-CN' : 'ja-JP') || Sound.say(hit.say, hit.lang);
      else ok = Sound.say(hit.say, hit.lang);
    } catch (e) { ok = false; }
    if (ok) light(hit.range);
    else if (performance.now() - noVoiceAt > 8000 && typeof UI !== 'undefined' && UI.toast) { noVoiceAt = performance.now(); UI.toast('No voice for this language is installed on this PC'); }
    return ok;
  }
  function light(range) {
    try {
      if (!range || typeof Highlight === 'undefined' || !CSS.highlights) return;
      CSS.highlights.set('hear', new Highlight(range));
      clearTimeout(lightT); lightT = setTimeout(() => CSS.highlights.delete('hear'), 900);
    } catch (e) { /* (an older browser: no light) */ }
  }
  // ------------------------------------------------------------ the click's tag: what the word means
  // (es / pt / de: the dictionary's form, «comí: I ate (comer, preterite, I)», says what this form means and the word it comes
  // from, how: { mean: 'I ate', note: 'comer, preterite, I' }; its last brackets may hold brackets of their own)
  function formParts(form) {
    const f = String(form || ''), c = f.indexOf(': ');
    if (c < 0) return { mean: '', note: '' };
    let mean = f.slice(c + 2).trim(), note = '';
    if (mean.endsWith(')')) for (let i = mean.length - 1, d = 0; i >= 0; i--) { if (mean[i] === ')') d++; else if (mean[i] === '(' && --d === 0) { note = mean.slice(i + 1, -1).trim(); mean = mean.slice(0, i).trim(); break; } }
    return { mean, note };
  }
  function card(hit) {
    if (!hit || !hit.say) return null;
    if (hit.lang === 'zh' || hit.lang === 'ja') {
      if (typeof CJK === 'undefined' || !CJK.lookAt) return null;
      let p = null;
      try {
        if (hit.src != null) p = CJK.lookAt(hit.src, { lang: hit.lang, mode: hit.mode, whole: !!hit.whole }, hit.off || 0);
        else if (hit.chars) p = CJK.lookAt(hit.chars, { lang: hit.lang, mode: 'chars', whole: true }, 0);
      } catch (e) { p = null; }
      if (!p) return null;
      if (hit.en) p.en = hit.en;              // (a woven word: its English, as the line means it)
      return p;
    }
    // (a marked or woven word says what it means here, data-en; else the dictionary's form, out of context)
    let en = hit.en || '', note = '';
    if (!en && typeof DICT !== 'undefined' && DICT.gloss && DICT.lang === hit.lang) {
      try { const g = DICT.gloss(hit.say); if (g) { const f = formParts(g.form); en = f.mean || g.en || ''; note = f.note; } } catch (e) { /* (no pack) */ }
    }
    return en ? { s: hit.say, r: note, en, ch: [], l: hit.lang } : null;
  }
  function showCard(hit) {
    const p = card(hit);
    if (!p || !hit.range) return false;
    const box = hit.box || hit.range.startContainer.parentElement;
    peekShow(Object.assign(p, { box, range: hit.range, key: (box && box.dataset && box.dataset.k ? box.dataset.k : 'w') + ':' + (p.from || 0) + ':' + p.s }));
    light(hit.range);
    return true;
  }
  // is this element (a click's target) on a word you can hear? (a card that closes on a click leaves it open)
  function wordy(el) {
    if (!on || !el || !el.closest || el.closest(SKIP) || owned(el)) return false;
    if (el.closest('.cjk[data-k]') || el.closest(WORD_EL)) return true;
    const tagged = el.closest('[lang]');
    return !!tagged && tagged !== document.documentElement && tagged !== document.body && (LATIN.test(tagged.getAttribute('lang') || '') || CJ.test(tagged.getAttribute('lang') || ''));
  }

  // ------------------------------------------------------------ peek: how bare characters read
  let peekEl = null, peekShown = null, peekT = 0, lastXY = null;
  const peeked = new Set();
  function peekAt(x, y, target) {
    if (!on || typeof CJK === 'undefined' || !CJK.peekAt || !target || !target.closest || target.closest(SKIP) || owned(target)) return null;
    if (CJK.quizOn && CJK.quizOn()) return null;          // (a reading check is asking: no peeking at the answer, js/readcheck.js)
    const box = target.closest('.cjk-chars[data-k]');
    if (!box) return null;
    const l = box.classList.contains('cjk-ja') ? 'ja' : 'zh', src = CJK.kept(box.dataset.k), c = charUnder(x, y);
    if (src == null || !c || !box.contains(c.node) || inRuby(c.node, box)) return null;
    const off = offsetIn(box, c.node, c.i), p = off >= 0 ? CJK.peekAt(src, { lang: l, mode: 'chars' }, off) : null;
    if (!p) return null;
    return Object.assign(p, { box, key: box.dataset.k + ':' + p.from, range: rangeIn(box, p.from, p.to) });
  }
  const escP = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function peekHide() { if (peekEl) peekEl.style.display = 'none'; peekShown = null; }
  function peekShow(p) {
    if (!peekEl) { peekEl = document.createElement('div'); peekEl.id = 'cjk-peek'; document.body.appendChild(peekEl); }
    peekEl.innerHTML = `<b lang="${p.l === 'zh' ? 'zh-Hans' : p.l === 'ja' ? 'ja' : escP(p.l || '')}">${escP(p.s)}</b>${p.r ? `<span>${escP(p.r)}</span>` : ''}${p.en ? `<i>${escP(p.en)}</i>` : ''}`;
    peekEl.style.display = 'block';
    const r = (p.range || p.box).getBoundingClientRect(), w = peekEl.offsetWidth, h = peekEl.offsetHeight;
    peekEl.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
    peekEl.style.top = (r.top - h - 6 >= 4 ? r.top - h - 6 : r.bottom + 6) + 'px';
    peekShown = { key: p.key, rect: r, box: p.box };
    if (!peeked.has(p.key)) {          // (each word of a line counts once)
      peeked.add(p.key); if (peeked.size > 400) peeked.delete(peeked.values().next().value);
      try { if (p.ch && p.ch.length && typeof CJK !== 'undefined') CJK.peek(p.ch, p.l); } catch (e) { /* (fine) */ }
    }
  }
  // (still on the word shown? a few pixels of slack)
  const onShown = (x, y) => { const r = peekShown && peekShown.rect; return !!r && x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 3 && y <= r.bottom + 3 && document.contains(peekShown.box); };

  if (typeof document !== 'undefined') {
    // peek: the pointer rests (250 ms) on a word; it goes when the pointer leaves it, a key is pressed or a click lands
    document.addEventListener('mousemove', e => {
      lastXY = e;
      if (peekShown && !onShown(e.clientX, e.clientY)) peekHide();
      clearTimeout(peekT);
      peekT = setTimeout(() => {
        const ev = lastXY;
        if (!ev || (peekShown && onShown(ev.clientX, ev.clientY))) return;
        try { const p = peekAt(ev.clientX, ev.clientY, document.elementFromPoint(ev.clientX, ev.clientY) || ev.target); if (p) peekShow(p); } catch (err) { peekHide(); }
      }, 250);
    }, { passive: true });
    addEventListener('keydown', () => { clearTimeout(peekT); peekHide(); }, true);
    document.addEventListener('mousedown', () => { clearTimeout(peekT); peekHide(); }, true);
    // (the light's colour and the pointer cursors are in index.html's style: ::highlight(hear))
    document.addEventListener('click', e => {
      if (e.button !== 0 || !on) return;
      try {
        const sel = window.getSelection && window.getSelection();
        if (sel && !sel.isCollapsed && String(sel).trim()) return;          // (dragging to select some text)
        const hit = at(e.clientX, e.clientY, e.target);
        if (hit) { say(hit); showCard(hit); }
      } catch (err) { console.warn('[hear]', err); }
    });
  }

  return { at, say, wordy, light, peekAt, card, get on() { return on; }, set on(v) { on = !!v; }, _: { charUnder, offsetIn, rangeIn, wholeSay, peekShow, peekHide, showCard } };
})();
