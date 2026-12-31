'use strict';
// Reading checks (DESIGN.md 21.57). The user, 2026-12-31: «The pinyin lets me skip the characters. While the pinyin is showing, I
// read that and ignore the Chinese character» · «Goal: A player can recognize each character with no pinyin, both in fights and in
// places they haven't seen it before». zh / ja in character mode, the reading help 'fade' (Settings · Writing): a character's
// reading stays over it until you show you can read it. Now and then, once a line of the talk is out (ui.js drawLine) or after a
// fight (battle/flow.js), one character of it shows bare and lit and a small box asks for it: «头 = ?». Type its pinyin / rōmaji
// (tones never count) or what it means; Enter with nothing (or «?») is «I don't know». Right once: its reading is gone; right
// again a few hours later: gone for good. Wrong: here's the answer, out loud, its reading is back, and it's asked again soon.
// The rules (which character, when, what counts) are CJK's: quizPick / quizAnswer / quizDone. Never while you type or in a
// fight's timed moments: the talk waits for E anyway, and a fight's check comes after its results card. While a box is open it
// has the keyboard and the pointer (nothing under it moves on, and a click or a peek can't read the word for you).
//   READCHECK.line(srcs, o) (a line is out: o { lang, anchor, still }) · READCHECK.after(o) → Promise (o { since, prefer }) ·
//   READCHECK.open · READCHECK.off (tests: no checks) · READCHECK._ (tests)
const READCHECK = (() => {
  let Q = null, box = null, raf = 0, timer = 0, typingWas = false, done = null, pending = 0;
  // (?nocheck=1: none, for the test pages and bots that read lines by themselves)
  const S = { off: typeof location !== 'undefined' && /[?&]nocheck=1\b/.test(location.search) };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const can = () => typeof CJK !== 'undefined' && !!CJK.quizPick;
  const tagOf = l => (l === 'zh' ? 'zh-Hans' : 'ja');
  const redraw = () => { try { if (typeof UI !== 'undefined') UI._lineKey = ''; } catch (e) { /* (fine) */ } };
  const play = n => { try { if (typeof Sound !== 'undefined' && Sound.play) Sound.play(n); } catch (e) { /* (no sound) */ } };
  // (the word said out loud: a voice reads characters, CJK.say; the word, not the lone character, so it comes out the way it's read here)
  const sayIt = q => { try { CJK.say(q.say || q.t, q.l); } catch (e) { /* (no voice on this PC) */ } };
  // (a gloss can be long, «to hit, to strike; to play»: its first two senses)
  const shortEn = en => String(en || '').split(/;\s*/)[0].split(/,\s*/).slice(0, 2).join(', ');

  function make() {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'rdq';
    box.innerHTML = '<div class="rdq-t"></div><div class="rdq-line"></div>'
      + '<form class="rdq-row" autocomplete="off"><b class="rdq-ch"></b><span class="rdq-eq">=</span><input class="rdq-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" data-speak-as="reading"><button type="submit" class="rdq-go">OK</button></form>'
      + '<div class="rdq-hint"></div><div class="rdq-res"></div>';
    box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); submit(); });
    box.querySelector('.rdq-res').addEventListener('click', () => { if (Q && Q.answered) close(); });
    document.body.appendChild(box);
    return box;
  }
  // over the talk bubble (under it when there's no room), or in the middle with its line (after a fight); kept there while it's open
  function place() {
    if (!Q || !box) return;
    const a = Q.anchor, w = box.offsetWidth, h = box.offsetHeight;
    let x = innerWidth / 2, y = innerHeight * 0.42 - h / 2;
    if (a && a.isConnected) {
      const r = a.getBoundingClientRect();
      if (r.width) { x = r.left + r.width / 2; y = r.top - h - 14 >= 6 ? r.top - h - 14 : Math.min(innerHeight - h - 6, r.bottom + 14); }
    }
    box.style.left = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)) + 'px';
    box.style.top = Math.max(6, y) + 'px';
    raf = requestAnimationFrame(place);
  }
  function focusIn() { const i = box && box.querySelector('.rdq-in'); if (i && !Q.answered) try { i.focus({ preventScroll: true }); } catch (e) { i.focus(); } }

  function open(q, o = {}) {
    make();
    Q = Object.assign({}, q, { anchor: o.anchor || null, answered: false, t0: performance.now() });
    CJK.quizSet(q);
    redraw();
    typingWas = typeof Input !== 'undefined' ? !!Input.typing : false;
    if (typeof Input !== 'undefined') Input.typing = true;
    const zh = q.l === 'zh', rd = zh ? 'pinyin' : q.kana ? 'rōmaji' : 'reading (rōmaji)';
    box.querySelector('.rdq-t').textContent = 'Can you read it?';
    const lineEl = box.querySelector('.rdq-line');
    lineEl.innerHTML = o.showLine ? CJK.html(q.src, { lang: q.l, register: false, expose: false, names: false }) : '';
    lineEl.hidden = !o.showLine;
    const ch = box.querySelector('.rdq-ch');
    ch.textContent = q.t; ch.setAttribute('lang', tagOf(q.l));
    const inp = box.querySelector('.rdq-in');
    inp.value = ''; inp.disabled = false;
    inp.placeholder = q.kana ? 'its sound' : `${zh ? 'pinyin' : 'reading'} or meaning`;
    box.querySelector('.rdq-hint').innerHTML = `Type its ${rd}${q.kana ? '' : ' or what it means'} · <kbd>Enter</kbd> with nothing: I don’t know`;
    const res = box.querySelector('.rdq-res'); res.innerHTML = ''; res.className = 'rdq-res';
    box.className = 'on' + (o.showLine ? ' wide' : '');
    box.querySelector('.rdq-row').hidden = false; box.querySelector('.rdq-hint').hidden = false;
    cancelAnimationFrame(raf); place();
    play('pip');
    setTimeout(focusIn, 30);
    return new Promise(r => { done = r; });
  }
  function submit(text) {
    if (!Q || Q.answered) return;
    const inp = box.querySelector('.rdq-in'), typed = text != null ? text : inp.value;
    const wasBare = Q.ch.some(c => { try { return CJK.bare(c, Q.l); } catch (e) { return false; } });          // (passed before: its reading comes back)
    const a = CJK.quizAnswer(Q, typed), r = CJK.quizDone(Q, a.ok);
    Q.answered = true; Q.ok = a.ok;
    inp.disabled = true; inp.blur();
    const zh = Q.l === 'zh', rdName = zh ? 'pinyin' : 'reading', en = Q.en ? shortEn(Q.en) : '', tag = tagOf(Q.l);
    // (a character of a longer word: what the character means, then the word, «你 nǐ · you (in 你好 nǐ hǎo: hello)»)
    const longer = [...Q.word].length > [...Q.t].length, own = longer && Q.ens && Q.ens[1] ? shortEn(Q.ens[1]) : '';
    const word = longer ? ` <small>(in <span lang="${tag}">${esc(Q.word)}</span>${Q.wr && Q.wr !== Q.k ? ' ' + esc(Q.wr) : ''}${en ? ': ' + esc(en) : ''})</small>` : '';
    const mean = longer ? own : en;
    const ans = `<b lang="${tag}">${esc(Q.t)}</b> <span class="rd">${esc(Q.rd)}</span>${mean ? ` · <i>${esc(mean)}</i>` : ''}${word}`;
    const res = box.querySelector('.rdq-res');
    box.querySelector('.rdq-row').hidden = true; box.querySelector('.rdq-hint').hidden = true;
    if (a.ok) {
      res.className = 'rdq-res ok';
      res.innerHTML = `<div class="rdq-a">✓ ${ans}</div><div class="rdq-s">${r.forGood ? `You know it for good. No more ${rdName} over it.` : `Right! Its ${rdName} is gone now.`}</div>`;
      play(r.forGood ? 'learned' : 'review');
      timer = setTimeout(close, 1600);
    } else {
      res.className = 'rdq-res miss';
      res.innerHTML = `<div class="rdq-a">${ans}</div><div class="rdq-s">${a.idk ? 'Here it is.' : 'Not quite.'} Its ${rdName} ${wasBare ? 'is back' : 'stays'} for now; you’ll see it again soon.</div><div class="rdq-next">Enter ▸</div>`;
      play(a.idk ? 'page' : 'wrong');
    }
    redraw();
    setTimeout(() => sayIt(Q), 220);
    // (tests and the story bot: what happened)
    S.last = { t: Q.t, ok: a.ok, idk: !!a.idk, by: a.by || null, typed: String(typed || ''), forGood: r.forGood };
  }
  function close() {
    if (!Q) return;
    clearTimeout(timer); cancelAnimationFrame(raf);
    const r = done; done = null;
    const res = { t: Q.t, ok: !!Q.ok, answered: Q.answered };
    Q = null;
    CJK.quizSet(null);
    if (box) box.className = '';
    if (typeof Input !== 'undefined') Input.typing = typingWas;
    redraw();
    if (r) r(res);
  }

  // ------------------------------------------------------------ while a box is open, it has the keyboard and the pointer
  if (typeof addEventListener !== 'undefined') {
    addEventListener('keydown', e => {
      if (!Q) return;
      const inp = box && box.querySelector('.rdq-in');
      if (Q.answered) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat && ['Enter', 'KeyE', 'Space', 'Escape', 'NumpadEnter'].includes(e.code)) close();
        return;
      }
      if (e.target === inp) {
        if (e.isComposing || e.keyCode === 229) { e.stopImmediatePropagation(); return; }     // (a system IME composing: its keys)
        if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) submit(); return; }
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); submit(''); return; }     // (Esc: I don't know)
        if (e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); return; }
        e.stopImmediatePropagation();          // (a letter goes into the box; nothing else hears it)
        return;
      }
      e.preventDefault(); e.stopImmediatePropagation();
      focusIn();
    }, true);
    const guard = e => {
      if (!Q || (box && box.contains(e.target)) || (e.target && e.target.closest && e.target.closest('#spk-mic'))) return;     // (the 🎤 of «Speak your answers», js/speak.js)
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.type === 'pointerdown') setTimeout(focusIn, 0);
    };
    for (const t of ['pointerdown', 'mousedown', 'click', 'dblclick', 'contextmenu']) addEventListener(t, guard, true);
  }

  // ------------------------------------------------------------ when
  const blocked = () => S.off || !can() || !!Q || (typeof document !== 'undefined' && document.hidden) || (typeof Input !== 'undefined' && Input.typing);
  // A line of the talk is out (ui.js drawLine, once per line). srcs: the line's text in the notation (a woven line: its parts in
  // the language). o: { lang, anchor (the bubble), still () → is that line still the one showing }. A check opens a moment later
  // (the line has to be there to read first), if one is due and the line is still up. → true if it will ask.
  function line(srcs, o = {}) {
    if (blocked() || pending) return false;
    const q = CJK.quizPick(srcs, { lang: o.lang, count: true });
    if (!q) return false;
    pending = setTimeout(() => {
      pending = 0;
      if (blocked() || (o.still && !o.still())) return;
      open(q, { anchor: o.anchor });
    }, 350);
    return true;
  }
  // After a fight (battle/flow.js, its results card closed): one character from the lines of the fight (o.since: CJK.mark() when
  // it began), its places to hit first (o.prefer: their characters), shown in its line. → Promise, once it's answered and closed
  // (at once when there's none). Not within 20 s of the last check.
  function after(o = {}) {
    if (blocked() || pending) return Promise.resolve(null);
    const lines = CJK.recent(o.since || 0).map(x => x.src).reverse();          // (the last lines first: a tie goes to the freshest)
    if (!lines.length) return Promise.resolve(null);
    const q = CJK.quizPick(lines, { lang: o.lang, force: true, prefer: o.prefer && o.prefer.length ? new Set(o.prefer) : null, gap: 20e3 });
    if (!q) return Promise.resolve(null);
    // (its line over it, unless the line was just that word: a beginner's woven fight line keeps only its key words)
    let plain = q.src;
    try { plain = CJK.plain ? CJK.plain(q.src, { lang: q.l }) : q.src; } catch (e) { /* (the notation, then) */ }
    return open(q, { showLine: [...String(plain).replace(/[\s\p{P}\p{S}]/gu, '')].length > [...q.word].length });
  }
  return { line, after, get open() { return !!Q; }, get off() { return S.off; }, set off(v) { S.off = !!v; },
    _: { S, submit, close, get q() { return Q; }, box: () => box } };
})();

// the box's look (the game's paper and ink, like the IME's list)
(function rdqCSS() {
  if (typeof document === 'undefined' || document.getElementById('rdq-css')) return;
  const s = document.createElement('style'); s.id = 'rdq-css';
  s.textContent = `
    #rdq { position: fixed; z-index: 70; display: none; min-width: 250px; max-width: min(460px, calc(100vw - 12px)); background: #fffaf0; color: #2b2235;
      border: 3px solid #2b2235; border-radius: 14px; padding: 8px 12px 9px; box-shadow: 0 6px 0 rgba(43,34,53,.22); font: 600 14px "Segoe UI", system-ui, sans-serif;
      pointer-events: auto; animation: rdqin .18s ease-out; }
    #rdq.on { display: block; }
    #rdq [hidden] { display: none !important; }
    #rdq.wide { max-width: min(560px, calc(100vw - 12px)); }
    @keyframes rdqin { from { transform: translateY(6px) scale(.97); opacity: 0; } }
    #rdq .rdq-t { font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #8a4f80; margin-bottom: 3px; }
    #rdq .rdq-line { font-size: 22px; margin: 2px 0 6px; line-height: 1.6; }
    #rdq .rdq-row { display: flex; align-items: center; gap: 8px; }
    #rdq .rdq-ch { font-size: 34px; line-height: 1.1; color: #2b2235; background: #ffe066; border-radius: 8px; padding: 1px 8px; box-shadow: 0 0 0 2px #2b2235; }
    #rdq .rdq-eq { font-size: 22px; font-weight: 800; opacity: .6; }
    #rdq .rdq-in { flex: 1; min-width: 120px; font: 700 18px "Segoe UI", system-ui, sans-serif; color: #2b2235; background: #fff; border: 2.5px solid #2b2235; border-radius: 10px; padding: 4px 9px; outline: none; }
    #rdq .rdq-in:focus { box-shadow: 0 0 0 3px #ffe066; }
    #rdq .rdq-go { font: 800 14px "Segoe UI", system-ui, sans-serif; color: #2b2235; background: #fffaf0; border: 2.5px solid #2b2235; border-radius: 10px; padding: 4px 10px; cursor: pointer; }
    #rdq .rdq-hint { font-size: 11.5px; opacity: .62; margin-top: 5px; }
    #rdq .rdq-hint kbd { font: 800 10px "Segoe UI", sans-serif; border: 1.5px solid #2b2235; border-radius: 4px; padding: 0 3px; background: #fff; }
    #rdq .rdq-res:empty { display: none; }
    #rdq .rdq-res { margin-top: 2px; cursor: pointer; }
    #rdq .rdq-a { font-size: 19px; } #rdq .rdq-a b { font-size: 30px; margin-right: 4px; } #rdq .rdq-a .rd { font-weight: 800; color: #13786b; } #rdq .rdq-a small { font-size: 13px; opacity: .7; }
    #rdq .rdq-res.ok .rdq-a { color: #1d7a3a; } #rdq .rdq-res.miss .rdq-a .rd { color: #d6453a; }
    #rdq .rdq-s { font-size: 12.5px; opacity: .75; margin-top: 2px; }
    #rdq .rdq-next { text-align: right; font-size: 12px; font-weight: 800; opacity: .55; animation: bob .8s ease-in-out infinite; }`;
  document.head.appendChild(s);
})();
