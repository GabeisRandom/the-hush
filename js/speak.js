'use strict';
// SPEAK: answer out loud (2026-12-01). The user is about to play the whole game in Chinese characters and asked for this: the game
// never had them speak, and they want to practice tones and answering in real time.
//
// The setting: Settings → "Speak your answers" (KEYS.opts.speak), OFF by default. It needs the internet: the browser sends your voice
// to its own speech service (Google's in Chrome, Microsoft's in Edge) to turn it into text, and the game keeps only the text. A
// browser without SpeechRecognition (Firefox) says so and stays off. Nothing here asks for an on-device language pack.
//
// The controls, while it's on: a 🎤 sits inside the right end of the box you're answering in (a textarea: its top right corner), so
// it never covers the accent bar under the box (accents.js) or the IME's candidate list above it (cjk.js). Click it, or press the
// key KEYS.map.speak (F4 by default: it can't type into a box; F1 and F2 are taken by cards.js and phonk.js), to start or stop
// listening. Leaving the box, closing its panel, typing, or Esc stops it (Esc also puts back what the box had). Like accents.js,
// it attaches itself to whichever box gets the focus, so no module has to know about it: data-nospeak on a box (or a container)
// opts out (English, names, numbers), data-speak-noauto keeps a box from sending by itself (phonk's beat: your Enter is the timing),
// data-speak-as="reading" gets pinyin / rōmaji in any mode (the script school, where a reading typed as letters is the answer).
//
// Recognition: the recognizer's lang follows LEX.lang (es-MX, pt-BR, de-DE, zh-CN, ja-JP). Interim results show live in the box,
// dashed red and italic ("listening"); the final text replaces what the box had (a textarea: it goes in at the caret). Enter while
// listening waits for the final text, then sends it; so does a click on the box's send button. "Send as soon as I stop talking"
// (KEYS.opts.speakAuto, off by default) sends by itself. The note (listening, what was heard, what went wrong) is a line in the box's
// own panel, under its row like the accent bar, so it never covers the question or a hint. What was heard: in Chinese with its
// pinyin and tones (a wrong tone comes back as another character: that's the feedback), in Japanese with its reading.
//
// Shaping what was heard (shape): digits become the language's number words (es / pt / de words with their gender; zh 三, 十五, 两
// before a measure word, 二〇二四年; ja kanji numerals, or rōmaji in rōmaji mode), times (3:30) and percents too; a sentence-final
// period goes; zh / ja in pinyin / rōmaji mode come back as pinyin with tone marks / rōmaji, through the game's dictionary.
//
// Spoken answers grade like typed ones. Punctuation and capitals never counted (every grader normalizes). What speech can't show:
//   • zh: 他 / 她 / 它, 的 / 地 / 得, 在 / 再 sound the same. A spoken character that has the expected one's syllable and tone counts
//     as that one (CJK.canon already compares by sound: LEX.check, CJK.same). CJK.typed marks units from spoken text (spoken(text))
//     and CJK.matchAt / the battle parser (battle/parser.js) read the mark. Free talk (TALK.judge, the exams' speaking) gets a
//     re-reading with the want's own characters where they sound the same. Typed answers stay exactly as strict as before.
//   • ja: kanji and kana for each other (私 / わたし, 食べる / たべる): CJK.typed reads spoken kanji by their reading.
// Tone notes (zh, 2026-12-02, DESIGN.md §21.35 T): a spoken answer whose syllables are the answer's but with a tone off may still
// count (CJK.canon compares toneless pinyin), so the "Heard:" line adds one: «Tone: you said mǎi, the answer has mài (4th tone:
// falling)». Only in a box that knows its answer (wantOf: data-speak-want on the box or around it, the script school's typing
// round, the teach box, the tell-Mimo box's verb, the flashcards, a battle's copy and teach steps), and never for 一 / 不, the
// 3 + 3 change (nǐ hǎo said ní hǎo), a light tone, the same character, a character one of whose readings has the right tone,
// or a name. SPEAK.toneDiff(text, want) is the comparison (the tone trainer's «Say it» uses it too: js/tones.js).
// Timed boxes: SPEAK.listening; freeze(tok, dt, budget) (the battle dodge's clock stops while listening, 3 s a window);
// setTimeout / clearTimeout (a timer that doesn't run while listening: kungfu's sparring, the final boss's gag); the exam's
// speaking clock (exam_ui.js) and phonk's last beat wait for it too.
//   SPEAK.on · supported() · listening · start(el) · stop() · toggle(el) · spoken(text) · shape(raw, l, mode) · numbers(text, l, mode)
//   SPEAK.toneDiff(text, want, o) · toneNote(diff) (zh: the tones of what was heard against an answer, and the note's HTML)
//   SPEAK.settingsHTML() (ui.js) · note(el) (the exams' speaking screens) · submitBox(el) · freeze · setTimeout / clearTimeout
//   Tests (js/speak_test.js, loaded on demand, never by index.html): SPEAK.check() (static: every box in the templates is a language box
//   or data-nospeak) · SPEAK._.tests(lang) (real panels, both modes for zh / ja) · SPEAK._.fake(spec) (a fake recognizer, same code
//   path) · SPEAKTEST.suites() (the game's other suites in this page's language) · SPEAKTEST.shot(name, sels)

const SPEAK = (() => {
  const W = typeof window !== 'undefined' ? window : {};
  const NATIVE = W.SpeechRecognition || W.webkitSpeechRecognition || null;
  const LOCALE = { es: 'es-MX', pt: 'pt-BR', de: 'de-DE', zh: 'zh-CN', ja: 'ja-JP' };
  const LANGNAME = { es: 'Spanish', pt: 'Portuguese', de: 'German', zh: 'Chinese', ja: 'Japanese' };
  const lang = () => (typeof LEX !== 'undefined' && LEX.lang) || 'es';
  const isC = l => l === 'zh' || l === 'ja';
  const modeOf = l => (isC(l) && typeof CJK !== 'undefined' && CJK.mode ? CJK.mode(l) : 'roman');
  const opts = () => (typeof KEYS !== 'undefined' && KEYS.opts) || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const keyName = () => { try { return KEYS.keys('speak'); } catch (e) { return 'F4'; } };
  const T = { fast: false, noSR: false, log: [] };             // tests: fast (no pauses), noSR (act like Firefox)
  const FQ = [];                                               // fake recognizers waiting for the next start (_.fake)
  const SR = () => (FQ.length ? FakeRec : T.noSR ? null : NATIVE);
  const supported = () => !!(SR());
  const on = () => supported() && !!opts().speak && !!LOCALE[lang()];
  const later = (fn, ms) => (T.fast ? Promise.resolve().then(fn) : setTimeout(fn, ms));
  const now = () => Date.now();

  // ============================================================ the boxes
  // a text box you answer in: an <input> that takes text, or a <textarea>; not read-only, not data-nospeak
  function isBox(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.tagName === 'INPUT') { if (!/^(text|search)$/i.test(el.type || 'text')) return false; }
    else if (el.tagName !== 'TEXTAREA') return false;
    if (el.readOnly || el.disabled) return false;
    return !(el.closest && el.closest('[data-nospeak]'));
  }
  const alive = el => !!el && el.isConnected && !el.disabled && el.getClientRects().length > 0;
  // the box is what you'd click there (a card or a modal over it hides the 🎤)
  function onTop(el, r) {
    try {
      const x = r.left + Math.min(14, r.width / 4), y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
      const p = document.elementFromPoint(x, y);
      return !!p && (p === el || el.contains(p));
    } catch (e) { return true; }
  }

  // ============================================================ the 🎤 and the note
  const CSS = `#spk-mic { position: fixed; z-index: 70; display: flex; align-items: center; justify-content: center; margin: 0; padding: 0; border: 2px solid #2b2235;
  border-radius: 50%; background: #fffaf0; color: #2b2235; cursor: pointer; box-shadow: 0 2px 0 rgba(43,34,53,.22); }
#spk-mic[hidden], .spk-line[hidden] { display: none !important; }
#spk-mic svg { width: 64%; height: 64%; fill: none; stroke: currentColor; stroke-width: 2.3; stroke-linecap: round; stroke-linejoin: round; }
#spk-mic svg .cap { fill: currentColor; stroke: none; }
#spk-mic:hover { background: #fff3c4; }
#spk-mic.on { background: #d6453a; color: #fffaf0; animation: spkPulse 1.1s ease-in-out infinite; }
#spk-mic.wait { background: #ffd166; }
@keyframes spkPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(214,69,58,.55); } 50% { box-shadow: 0 0 0 7px rgba(214,69,58,0); } }
.spk-live { outline: 2.5px dashed #d6453a !important; outline-offset: 2px; }
.spk-live.spk-interim { color: #8a4b52 !important; font-style: italic; }
.spk-line { display: block; flex: 0 0 100%; order: 100; grid-column: 1 / -1; box-sizing: border-box; width: 100%; max-width: 100%; margin: 5px 0 0; padding: 2px 9px 3px;
  border: 2px solid #2b2235; border-radius: 9px; background: #fffaf0; color: #2b2235; font: 700 12.5px/1.4 "Segoe UI", system-ui, sans-serif; text-align: left;
  letter-spacing: 0; text-transform: none; white-space: normal; pointer-events: none; }
.panel > .spk-line { grid-column: 2; }
.spk-line.err { background: #fff0ec; border-color: #b8403a; color: #6e2620; }
.spk-line .hz { font-size: 15px; font-weight: 800; } .spk-line .py { color: #b8403a; font-weight: 800; } .spk-line small { opacity: .7; font-weight: 700; }
.spk-line .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #d6453a; margin-right: 6px; vertical-align: 1px; animation: spkBlink 1s steps(2) infinite; }
@keyframes spkBlink { 50% { opacity: .2; } }
body.spk-listening #gm-panel .gm-timer i { animation-play-state: paused !important; }
.spk-tip { flex: 0 0 100%; width: 100%; margin: 4px 0 0; font: 700 12.5px/1.35 "Segoe UI", system-ui, sans-serif; color: #4a4560; }
.spk-tip kbd { font: 800 11px "Segoe UI", sans-serif; border: 1.5px solid #2b2235; border-radius: 5px; padding: 0 4px; background: #fff; }`;
  const MIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="cap" x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5M8.5 21h7"/></svg>';
  let UIx = null;
  function ui() {
    if (UIx || typeof document === 'undefined' || !document.body) return UIx;
    if (!document.getElementById('spk-css')) { const s = document.createElement('style'); s.id = 'spk-css'; s.textContent = CSS; document.head.appendChild(s); }
    const mic = document.createElement('button'); mic.id = 'spk-mic'; mic.type = 'button'; mic.tabIndex = -1; mic.hidden = true; mic.innerHTML = MIC_SVG;
    mic.setAttribute('aria-label', 'Speak your answer');
    // (the box keeps the focus: the 🎤 acts on pointerdown and never takes it)
    mic.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); micPress(); });
    mic.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); });
    mic.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (e.detail === 0) micPress(); });
    document.body.appendChild(mic);
    return (UIx = { mic, get note() { return noteEl; } });
  }
  function micPress() { const el = focusEl || (S && S.el); if (el) toggle(el); }
  let focusEl = null, noteEl = null, noteFor = null, noteUntil = 0, raf = 0, iv = 0;
  // The note is a line in the box's own panel, under its row (after the accent bar), like accents.js's bar: the layout makes
  // room for it, so it never covers the question you're answering or a hint. html, kind ('' | 'err' | 'live'), seconds (0: while
  // it lasts).
  function lineFor(el) {
    let n = el._spkLine;
    if (n && n.isConnected && n.parentElement === el.parentElement) return n;
    n = el._spkLine = document.createElement('div'); n.className = 'spk-line'; n.hidden = true; n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite');
    const p = el.parentElement; if (!p) return null;
    let row = false; try { const cs = getComputedStyle(p); row = /flex/.test(cs.display) && !/column/.test(cs.flexDirection); } catch (e) { row = false; }
    if (row) { p.style.flexWrap = 'wrap'; p.appendChild(n); n._row = true; }
    else { const bar = el._accBar && el._accBar.isConnected && el._accBar.previousElementSibling === el ? el._accBar : null; (bar || el).insertAdjacentElement('afterend', n); }
    return n;
  }
  function say(el, html, kind = '', secs = 9) {
    if (!el) return;
    ui();
    const n = lineFor(el); if (!n) return;
    if (noteEl && noteEl !== n) noteEl.hidden = true;
    n.innerHTML = html; n.className = 'spk-line' + (kind === 'err' ? ' err' : ''); n.hidden = !html;
    noteEl = n; noteFor = html ? el : null; noteUntil = html ? (secs ? now() + secs * 1000 : Infinity) : 0;
    T.log.push({ t: now(), kind: kind || 'note', text: n.textContent });
    if (T.log.length > 60) T.log.shift();
    draw(); loop();
  }
  const hush = () => { if (noteEl) noteEl.hidden = true; noteFor = null; noteUntil = 0; };
  const noteShown = () => !!(noteEl && !noteEl.hidden);
  function draw() {
    const U = UIx; if (!U) return;
    if (!focusEl && on() && isBox(document.activeElement)) focusEl = document.activeElement;
    const el = focusEl && on() ? focusEl : null;
    let r = null;
    if (el && alive(el)) { r = el.getBoundingClientRect(); if (!r.width || !r.height || !onTop(el, r)) r = null; }
    if (r) {
      const ta = el.tagName === 'TEXTAREA', size = Math.max(18, Math.min(28, Math.round(r.height - 8)));
      const x = Math.round(r.right - size - (ta ? 20 : 5)), y = Math.round(ta ? r.top + 5 : r.top + (r.height - size) / 2);
      Object.assign(U.mic.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px' });
      const live = !!(S && S.el === el);
      U.mic.classList.toggle('on', live && S.state === 'listening');
      U.mic.classList.toggle('wait', live && S.state !== 'listening');
      U.mic.title = live ? `Stop listening (${keyName()}) · Esc: never mind` : `Speak your answer (${keyName()}) · your browser’s speech service turns it into text`;
      U.mic.hidden = false;
    } else U.mic.hidden = true;
    // the note's time is up, or its box is gone
    if (noteShown() && (!noteFor || now() > noteUntil || !noteFor.isConnected)) hush();
  }
  // the 🎤 follows its box every frame while there's one (cosmetic); the checks that matter run on a timer too (a hidden tab
  // has no frames)
  function loop() {
    if (!raf && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(function step() { raf = 0; tick(); if (busy()) raf = requestAnimationFrame(step); });
    if (!iv) iv = setInterval(() => { tick(); if (!busy()) { clearInterval(iv); iv = 0; } }, 250);
  }
  const busy = () => !!(focusEl || S || noteShown());
  function tick() {
    try {
      if (S && !alive(S.el)) cancel(S, { why: 'gone', quiet: true });           // (its panel closed: nothing more goes in)
      if (focusEl && (document.activeElement !== focusEl || !alive(focusEl))) focusEl = null;
      if (!focusEl && on() && isBox(document.activeElement)) focusEl = document.activeElement;     // (focused while the window wasn't: no focusin)
      draw();
    } catch (e) { console.error('[speak]', e); }
  }

  // ============================================================ the recognizer (a real one, or a test's fake through the same path)
  let S = null, seq = 0;
  const START_MS = 5000, CAP_MS = 20000, STOP_MS = 3000, FIN_MS = 2500, AUTO_MS = 380;
  function arm(s, k, ms, fn) { clearTimeout(s.timers[k]); s.timers[k] = setTimeout(() => { try { fn(); } catch (e) { console.error('[speak]', e); } }, ms); }
  function disarm(s, k) { if (k) { clearTimeout(s.timers[k]); delete s.timers[k]; } else { for (const x of Object.keys(s.timers)) clearTimeout(s.timers[x]); s.timers = {}; } }
  function start(el) {
    if (!isBox(el)) return false;
    if (S) { if (S.el === el) { stop(S); return false; } cancel(S, { why: 'switch', quiet: true }); }
    ui();
    if (!on()) { say(el, supported() ? 'Speaking is off: Settings → <b>Speak your answers</b>.' : msg('unsupported'), supported() ? '' : 'err'); return false; }
    const Ctor = SR(), fake = Ctor === FakeRec;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { if (fake) FQ.shift(); say(el, msg('offline'), 'err'); return false; }
    // (data-speak-as="reading": a box that takes a reading as letters, like the script school's, gets pinyin / rōmaji in any mode)
    const l = lang(), asReading = el.closest && el.closest('[data-speak-as="reading"]');
    const s = { id: ++seq, el, l, mode: asReading && isC(l) ? 'roman' : modeOf(l), state: 'starting', before: el.value, ss: el.selectionStart, se: el.selectionEnd, interim: '', final: '',
      put: null, t0: now(), pending: null, closed: false, blurred: false, error: '', timers: {}, fake };
    let rec;
    try { rec = fake ? new FakeRec(FQ.shift()) : new Ctor(); } catch (e) { say(el, msg('nostart'), 'err'); return false; }
    s.rec = rec; S = s;
    if (document.activeElement === el) focusEl = el;
    try { rec.lang = LOCALE[l]; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1; } catch (e) { /* (a browser without one of them) */ }
    const up = () => { if (S !== s || s.state !== 'starting') return; s.state = 'listening'; disarm(s, 'start'); arm(s, 'cap', CAP_MS, () => stop(s)); listeningNote(s); draw(); };
    rec.onstart = up; rec.onaudiostart = up;
    rec.onspeechstart = () => { s.speechAt = now(); };
    rec.onresult = e => result(s, e);
    rec.onnomatch = () => { if (!s.error) s.error = 'nomatch'; };
    rec.onerror = e => { if (!s.ended) s.error = String((e && e.error) || 'unknown'); };
    rec.onend = () => end(s);
    const dog = () => { if (S === s && s.state === 'starting') { s.error = 'nostart'; try { rec.abort(); } catch (e) { /* */ } end(s); } };
    arm(s, 'start', START_MS, dog);
    el.classList.add('spk-live'); document.body.classList.add('spk-listening');
    listeningNote(s);
    try { rec.start(); } catch (e) { s.error = 'nostart'; end(s); return false; }
    // (the first time, the browser asks you about the microphone: its own prompt, left to you; the watchdog waits up to 30 s for it)
    try {
      if (!fake && navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'microphone' }).then(p => {
        if (S !== s || s.state !== 'starting' || !p || p.state !== 'prompt') return;
        arm(s, 'start', 30000, dog);
        say(el, '🎤 Your browser is asking to use the microphone: choose <b>Allow</b> in the box it shows at the top of the window. (Only the text it hears stays in the game.)', 'live', 0);
      }, () => { /* (no Permissions API for the mic: the 5 s watchdog stands) */ });
    } catch (e) { /* */ }
    loop(); draw();
    return true;
  }
  function listeningNote(s) {
    const l = s.l;
    say(s.el, `<span class="dot"></span>${s.state === 'listening' ? 'Listening' : 'Starting the mic'} · ${esc(LANGNAME[l] || l)} (${LOCALE[l]})… <small>${esc(keyName())} or 🎤: done · Esc: never mind</small>`, 'live', 0);
  }
  function result(s, e) {
    if (S !== s || s.closed || s.ended) return;
    let fin = '', inter = '';
    const R = (e && e.results) || [];
    for (let i = 0; i < R.length; i++) { const r = R[i], a = r && r[0], t = a ? String(a.transcript || '') : ''; if (r && r.isFinal) fin += t; else inter += t; }
    if (s.state === 'starting') { s.state = 'listening'; disarm(s, 'start'); }
    if (fin) s.final = fin;
    s.interim = inter;
    const shown = (fin + (inter ? (fin ? ' ' : '') + inter : '')).trim();
    if (shown) put(s, shape(shown, s.l, s.mode), !!inter);
    if (fin && !inter) arm(s, 'fin', FIN_MS, () => end(s));         // (a final result: onend is due any moment; never wait forever)
  }
  // what the box shows: an <input> is replaced; a textarea gets it at the caret
  function put(s, text, interim) {
    const el = s.el;
    if (!alive(el)) { s.closed = true; return false; }
    if (s.put !== null && el.value !== s.put) { s.closed = true; return false; }      // (someone else changed the box: hands off)
    let v, at;
    if (el.tagName === 'TEXTAREA') {
      const b = s.before, i = s.ss == null ? b.length : s.ss, j = s.se == null ? i : s.se, a = b.slice(0, i), pad = a && !/\s$/.test(a) && text && !(isC(s.l) && s.mode === 'chars') ? ' ' : '';
      v = a + pad + text + b.slice(j); at = (a + pad + text).length;
    } else { v = text; at = v.length; }
    el.value = v;
    try { el.setSelectionRange(at, at); } catch (e) { /* (not a text box) */ }
    el.classList.toggle('spk-interim', !!interim);
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* */ }    // (not trusted: never mistaken for typing)
    s.put = el.value;                                                                       // (a box may rewrite it: the gag's «…»)
    return true;
  }
  function stop(s) {
    if (!s || s.ended) return;
    if (s.state !== 'stopping') { s.state = 'stopping'; try { s.rec.stop(); } catch (e) { /* */ } }
    arm(s, 'stop', STOP_MS, () => end(s));
    draw();
  }
  // o: { restore (put back what the box had), quiet (no note), why }
  function cancel(s, o = {}) {
    if (!s || s.ended) return;
    s.cancelled = true; s.restore = !!o.restore; s.closed = true; s.quiet = !!o.quiet; s.why = o.why || '';
    try { s.rec.abort(); } catch (e) { /* */ }
    arm(s, 'stop', T.fast ? 0 : 600, () => end(s));
    if (o.why === 'gone' || o.why === 'switch' || o.why === 'typing' || o.why === 'button') end(s);
  }
  function end(s) {
    if (!s || s.ended) return;
    s.ended = true; disarm(s);
    HELD.done += Math.max(0, now() - s.t0);
    if (S === s) S = null;
    const el = s.el, rec = s.rec;
    try { rec.onstart = rec.onaudiostart = rec.onspeechstart = rec.onresult = rec.onnomatch = rec.onerror = rec.onend = null; } catch (e) { /* */ }
    el.classList.remove('spk-live', 'spk-interim');
    if (!S) document.body.classList.remove('spk-listening');
    T.log.push({ t: now(), kind: 'end', error: s.error, final: s.final, interim: s.interim, why: s.why || '', cancelled: !!s.cancelled });
    if (s.cancelled) {
      if (s.restore && alive(el) && s.put !== null && el.value === s.put) { el.value = s.before; try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* */ } }
      if (s.quiet) { if (noteFor === el) hush(); } else say(el, msg(s.why === 'esc' ? 'esc' : 'aborted'), s.why === 'esc' ? '' : 'err', 5);
      draw(); return;
    }
    const raw = (s.final || s.interim || '').trim();
    if (raw && !s.closed && alive(el)) {
      const text = shape(raw, s.l, s.mode);
      // (a box that rewrites what it gets, the final boss's gag «…», keeps it to itself: no note)
      if (put(s, text, false) && el.value === text) { remember(el.value); heard(s, raw, text); } else if (noteFor === el) hush();
    } else if (!raw) {
      if (alive(el) && s.put !== null && el.value === s.put) { el.value = s.before; try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* */ } }
      say(el, msg(s.error || 'no-speech'), 'err');
    } else if (noteFor === el) hush();
    draw();
    // what comes next: the send you asked for while it listened, or the automatic one
    if (s.pending) { const p = s.pending; s.pending = null; later(() => perform(s, p), 0); }
    else if (raw && !s.closed && auto(s)) later(() => { if (alive(el) && el.value === s.put && document.activeElement === el) submitBox(el); }, AUTO_MS);
  }
  const auto = s => !!opts().speakAuto && s.el.tagName === 'INPUT' && !(s.el.closest && s.el.closest('[data-speak-noauto]')) && !s.blurred;
  function toggle(el) { if (S && S.el === el) { if (S.state === 'starting') cancel(S, { why: 'esc', quiet: true, restore: true }); else stop(S); return false; } return start(el); }
  // you sent it while it listened (Enter, the send button): wait for the final text, then send
  function finishThen(s, p) { if (!s || s.ended) return; s.pending = p; if (s.final && !s.interim) end(s); else stop(s); }
  let bypass = null;
  function perform(s, p) {
    const el = s.el;
    if (!el.isConnected) return;
    if (p.kind === 'enter') submitBox(el);
    else if (p.kind === 'submit' && p.form && p.form.isConnected) { const ev = new Event('submit', { bubbles: true, cancelable: true }); ev._spk = 'send'; p.form.dispatchEvent(ev); }
    else if (p.kind === 'click' && p.btn && p.btn.isConnected && !p.btn.disabled) { bypass = p.btn; try { p.btn.click(); } finally { bypass = null; } }
  }
  // send a box as if Enter were pressed: its keydown handlers first; a form that nobody's Enter took gets its submit (a plain
  // submit event: its handlers run, nothing is ever posted)
  function submitBox(el) {
    if (!el || !el.isConnected || el.disabled || el.tagName === 'TEXTAREA') return false;
    if (noteFor === el && noteEl && !noteEl.classList.contains('err')) hush();          // (sent: the next question starts clean)
    const kd = keyEv('keydown', 'Enter');
    const free = el.dispatchEvent(kd);
    el.dispatchEvent(keyEv('keyup', 'Enter'));
    if (free && el.form && el.isConnected) { const ev = new Event('submit', { bubbles: true, cancelable: true }); ev._spk = 'send'; el.form.dispatchEvent(ev); }
    return true;
  }
  function keyEv(type, key) {
    const ev = new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true });
    try { Object.defineProperty(ev, 'keyCode', { get: () => 13 }); Object.defineProperty(ev, 'which', { get: () => 13 }); } catch (e) { /* */ }
    ev._spk = 'send';
    return ev;
  }

  // ============================================================ what was heard, and what went wrong (one short line by the box)
  function msg(code) {
    const k = esc(keyName()), L = LANGNAME[lang()] || lang();
    switch (code) {
      case 'not-allowed': return `🎤 The microphone is blocked for this page. Allow it in the browser’s site settings (the 🔒 or ⓘ by the address, or ⋮ → Site settings → Microphone → Allow), then press ${k} again.`;
      case 'service-not-allowed': return '🎤 This browser won’t let the page use its speech service here. Type your answer, or try Chrome or Edge.';
      case 'network': case 'offline': return '📶 Speaking needs the internet: the browser couldn’t reach its speech service. Check the connection, or type it.';
      case 'no-speech': case 'nomatch': return `🎤 I didn’t hear anything. Press ${k} and say it a little louder, or closer to the mic.`;
      case 'audio-capture': return `🎤 No microphone found. Plug one in (or pick one in Windows’ sound settings), then press ${k} again.`;
      case 'language-not-supported': case 'language-unavailable': return `🎤 Your browser can’t listen in ${esc(L)} (${LOCALE[lang()] || ''}) here. Type your answer instead.`;
      case 'aborted': return `🎤 Listening stopped before anything was heard. Press ${k} to try again.`;
      case 'esc': return '🎤 Never mind: the box is as it was.';
      case 'nostart': return `🎤 The browser didn’t start listening. Press ${k} to try again, or type it.`;
      case 'unsupported': return '🎤 This browser can’t turn speech into text (Firefox can’t yet). Chrome or Edge can.';
      default: return `🎤 Something went wrong while listening (${esc(code)}). Press ${k} to try again, or type it.`;
    }
  }
  function heard(s, raw, text) {
    const l = s.l, m = s.mode;
    let h = '';
    const hz = raw.replace(/\s+/g, l === 'zh' || l === 'ja' ? '' : ' ');
    if (l === 'zh') h = m === 'chars' ? `Heard: <span class="hz" lang="zh-Hans">${esc(text)}</span> · <span class="py">${esc(pinyinOf(text))}</span>` : `Heard: <span class="hz" lang="zh-Hans">${esc(numbers(hz, 'zh', 'chars').replace(/[。.]$/, ''))}</span> · <span class="py">${esc(text)}</span>`;
    else if (l === 'ja') h = m === 'chars' ? `Heard: <span class="hz" lang="ja">${esc(text)}</span> · <span class="py">${esc(romajiOf(text))}</span>` : `Heard: <span class="hz" lang="ja">${esc(numbers(hz, 'ja', 'chars').replace(/[。.]$/, ''))}</span> · <span class="py">${esc(text)}</span>`;
    else h = text !== raw ? `Heard: «${esc(raw)}» → «${esc(text)}»` : '🎤 Got it.';
    // (zh: the syllables are the answer's but a tone is off: say which, when the box knows its answer)
    let tn = '';
    if (l === 'zh') {
      const chars = m === 'chars' ? text : numbers(hz, 'zh', 'chars').replace(/[。.]$/, '');
      LASTH = { text, raw: chars, at: now() };
      try { const want = wantOf(s.el); if (want) { const d = toneDiff(text, want, { raw: chars }); if (d && d.found && d.diffs.length) tn = toneNote(d); } } catch (e) { console.error('[speak] tone', e); }
    }
    if (tn) h += ` · ${tn}`;
    h += auto(s) && !s.pending ? ' <small>· sending…</small>' : s.pending ? '' : ` <small>· Enter sends it${s.el.tagName === 'TEXTAREA' ? '' : ' (or fix it first)'}</small>`;
    say(s.el, h, '', tn ? 14 : 8);
  }

  // ============================================================ tones (zh): what was heard against the box's answer
  // The answer a box expects, only where the box knows it: a notation string, or a list of them (forms that all count), or null.
  //   • data-speak-want on the box or a container: one notation string, or a JSON list of them (the tone trainer's «Say it»)
  //   • the script school's typing round (school.js typeIt: its RUN.cur.expected)
  //   • the teach box (ui.js UI.teach: the word Mimo asks about) and the tell-Mimo box (UI.command: o.answer, the verb that does the
  //     job), both recorded by wrapUI
  //   • the flashcards, English → the language (FLASH's current card)
  //   • a battle's copy and teach steps (BATTLE._.api.G.pending: echo's answer, teach's forms)
  const WANT = { teach: null, command: null };
  let LASTH = null;
  const lexSrcs = id => { try { if (typeof LEX === 'undefined' || !LEX.item(id)) return null; const a = [LEX.src(id)].concat(LEX.accepted ? LEX.accepted(id) : []).filter(x => typeof x === 'string' && x); return a.length ? [...new Set(a)] : null; } catch (e) { return null; } };
  function wantOf(el) {
    if (!el || el.nodeType !== 1) return null;
    try {
      const host = el.closest && el.closest('[data-speak-want]');
      if (host) {
        const v = String(host.getAttribute('data-speak-want') || '').trim();
        if (/^\["/.test(v)) { const a = JSON.parse(v); return Array.isArray(a) && a.length ? a.map(String) : null; }
        return v ? [v] : null;
      }
      if (el.matches && el.matches('#sc-panel input.sc-in') && typeof SCHOOL !== 'undefined' && SCHOOL._) {
        const c = SCHOOL._.RUN && SCHOOL._.RUN.cur;
        if (c && c.kind === 'type' && typeof c.expected === 'string' && c.expected) return [c.expected];
      }
      if (el.id === 'teach-input' && WANT.teach) return lexSrcs(WANT.teach);
      if (el.id === 'command-input' && WANT.command) { const s = lexSrcs(WANT.command); return s ? s.slice(0, 1) : null; }
      if (typeof FLASH !== 'undefined' && FLASH._ && FLASH._.t && FLASH._.t.state) {
        const F = FLASH._.t.state(), c = F && F.cards && F.cards[F.i];
        if (F && F.inp === el && c && c.dir === 'e2l' && c.id) return lexSrcs(c.id);
      }
      const B = typeof BATTLE !== 'undefined' && BATTLE._;
      if (B && B.api && B.api.G && B.UI && B.UI.U && B.UI.U.e && B.UI.U.e.input === el) {
        const p = B.api.G.pending;
        if (p && p.kind === 'echo' && typeof p.answer === 'string' && p.answer) return [p.answer];
        if (p && p.kind === 'teach') { const f = B.cj && B.cj.forms && B.api.G.L ? B.cj.forms(B.api.G.L, p.id) : []; return f.length ? f : typeof p.expect === 'string' && p.expect ? [p.expect] : null; }
      }
    } catch (e) { /* (no answer known) */ }
    return null;
  }
  // the teach box and the tell-Mimo box keep their answers inside ui.js: note them as they open (UI loads after this file)
  function wrapUI() {
    if (typeof UI === 'undefined' || !UI) return;
    const keep = (k, v, p) => { WANT[k] = v; const clear = () => { if (WANT[k] === v) WANT[k] = null; }; if (p && typeof p.then === 'function') p.then(clear, clear); return p; };
    if (typeof UI.teach === 'function' && !UI.teach._spk) { const t0 = UI.teach; UI.teach = function (id) { return keep('teach', id || null, t0.apply(this, arguments)); }; UI.teach._spk = true; }
    if (typeof UI.command === 'function' && !UI.command._spk) { const c0 = UI.command; UI.command = function (o) { return keep('command', (o && o.answer) || null, c0.apply(this, arguments)); }; UI.command._spk = true; }
  }
  // what was heard, syllable by syllable: [{ ch, syl (toneless), tone (0: light or unknown), typed (letters: a mark or a digit gave
  // the tone), al: [the character's other readings], raw }]. Characters go through the dictionary in context, like pinyinOf.
  const HAN = /[㐀-鿿豈-﫿〇]/;
  function heardSyls(text) {
    const out = [];
    if (typeof CJK === 'undefined') return out;
    const s = String(text == null ? '' : text).normalize('NFC');
    const readings = ch => { try { return Object.keys((CJK.dict && CJK.dict.zh && CJK.dict.zh.chars && CJK.dict.zh.chars.get(ch)) || {}); } catch (e) { return []; } };
    const push = (ch, r) => out.push({ ch, syl: CJK.toneless(r || ''), tone: CJK.toneOf(r || ''), typed: false, al: readings(ch), raw: r || '' });
    for (const run of s.match(/[㐀-鿿豈-﫿〇]+|[^㐀-鿿豈-﫿〇]+/g) || []) {
      if (HAN.test(run)) {
        let ws = null;
        try { if (typeof DICT !== 'undefined' && lang() === 'zh' && DICT.ready('zh')) { const a = DICT.analyze(run); ws = a && a.words; } } catch (e) { ws = null; }
        if (ws && ws.length) {
          for (const w of ws) {
            if (w.punct || !HAN.test(String(w.t))) continue;
            const cs = [...String(w.t)], e = w.id ? DICT.entry(w.id) : null, py = e && e.py ? String(e.py).split(' ').filter(Boolean) : null;
            if (py && py.length === cs.length) cs.forEach((c, k) => push(c, py[k]));
            else for (const p of CJK.lookup(String(w.t), 'zh')) { const pc = [...p.s], sy = String(p.r || '').split(' ').filter(Boolean); pc.forEach((c, k) => { if (HAN.test(c)) push(c, sy.length === pc.length ? sy[k] : ''); }); }
          }
        } else for (const p of CJK.lookup(run, 'zh')) { const pc = [...p.s], sy = String(p.r || '').split(' ').filter(Boolean); pc.forEach((c, k) => { if (HAN.test(c)) push(c, sy.length === pc.length ? sy[k] : ''); }); }
        continue;
      }
      let U = [];
      try { U = CJK.typed(run, 'zh').U || []; } catch (e) { U = []; }
      for (const u of U) if (u.syl && !u.han && !u.digit && !u.bad) out.push({ ch: '', syl: u.syl, tone: u.tone || 0, typed: true, toneTyped: !!u.toneTyped, al: [], raw: u.raw || '' });
    }
    return out;
  }
  // the answer's syllables as written (tones, ü), one per character: from the notation's readings
  function wantSyls(src) {
    const out = [];
    for (const m of String(src).matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)) {
      const cs = [...m[1]].filter(c => HAN.test(c)), sy = m[2].trim().split(/\s+/);
      if (cs.length !== sy.length) return null;
      cs.forEach((c, k) => out.push({ ch: c, r: sy[k] }));
    }
    return out;
  }
  const bareSyl = r => String(r).normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
  // → { found (the answer's syllables are there), diffs: [{ k, said, want, tone, ch, heard }], unknown (syllables whose tone the
  // text can't show: letters typed with no mark), heard (its pinyin), src (the form compared), span: [said, want] } or null
  function toneDiff(text, want, o = {}) {
    if (typeof CJK === 'undefined' || !CJK.wordOf) return null;
    const raw = o.raw || (LASTH && LASTH.text === text && now() - LASTH.at < 600000 ? LASTH.raw : null);
    const H = heardSyls(raw || text);
    const heard = (() => { try { return raw || HAN.test(String(text)) ? pinyinOf(raw || text) : String(text); } catch (e) { return String(text); } })();
    let best = null;
    for (const src of [].concat(want || []).filter(x => typeof x === 'string' && x)) {
      const W = CJK.wordOf(src, 'zh'), Ws = wantSyls(src);
      if (!W || !W.syl || !W.syl.length) continue;
      const n = W.syl.length, name = /\|[^\]]*\p{Lu}/u.test(src);
      for (let a = 0; a + n <= H.length; a++) {
        if (!W.syl.every((sy, k) => H[a + k].syl === sy)) continue;
        const diffs = []; let unknown = 0;
        for (let k = 0; k < n; k++) {
          const h = H[a + k], wt = W.tone[k], ht = h.tone, wc = W.ch[k];
          if (!wt) continue;                                                   // (the answer's light tone: anything goes)
          if (!ht) { if (h.typed) unknown++; continue; }                       // (a light tone heard, or letters with no mark)
          if (ht === wt) continue;
          if (/^[一不]$/.test(wc) || /^[一不]$/.test(h.ch)) continue;           // (一 and 不 change tone in speech)
          if (h.ch && h.ch === wc) continue;                                   // (the same character: the same word)
          if (h.al.some(r => CJK.toneless(r) === W.syl[k] && CJK.toneOf(r) === wt)) continue;     // (one of its readings has that tone)
          if (wt === 3 && ht === 2 && (W.tone[k + 1] === 3 || (H[a + k + 1] && H[a + k + 1].tone === 3))) continue;     // (3 + 3 → 2 + 3)
          if (name) continue;                                                  // (a name's characters: any tone)
          const ws = Ws && Ws[k] ? Ws[k].r : CJK.markTone(W.syl[k], wt);
          diffs.push({ k, said: CJK.markTone(bareSyl(ws).toLowerCase(), ht), want: ws, tone: wt, ch: wc, heard: h.ch });
        }
        const span = n <= 4 ? [H.slice(a, a + n).map((h, k) => (h.tone ? CJK.markTone(bareSyl(Ws && Ws[k] ? Ws[k].r : W.syl[k]).toLowerCase(), h.tone) : bareSyl(Ws && Ws[k] ? Ws[k].r : W.syl[k]).toLowerCase())), (Ws || []).map(x => x.r)] : null;
        const r = { found: true, diffs, unknown, heard, src, at: a, span };
        if (!best || r.diffs.length + r.unknown < best.diffs.length + best.unknown) best = r;
        if (!diffs.length && !unknown) break;
      }
      if (best && !best.diffs.length && !best.unknown) break;
    }
    return best || { found: false, diffs: [], unknown: 0, heard, src: null };
  }
  const TONE_NAME = { 1: 'high and level', 2: 'rising', 3: 'low, dipping', 4: 'falling' };
  const TONE_ORD = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };
  const pyJ = a => (typeof CJK !== 'undefined' && CJK.pyJoin ? CJK.pyJoin(a) : a.join(''));
  // «Tone: you said mǎi, the answer has mài (4th tone: falling)»
  function toneNote(d) {
    if (!d || !d.diffs || !d.diffs.length) return '';
    const D = d.diffs;
    const said = d.span && d.span[1] && d.span[1].length > 1 && d.span[1].length <= 4 ? pyJ(d.span[0]) : D.map(x => x.said).join(' · ');
    const want = d.span && d.span[1] && d.span[1].length > 1 && d.span[1].length <= 4 ? pyJ(d.span[1]) : D.map(x => x.want).join(' · ');
    const why = D.length === 1 ? `${TONE_ORD[D[0].tone]} tone: ${TONE_NAME[D[0].tone]}` : D.map(x => `${x.want}: ${TONE_ORD[x.tone]}, ${TONE_NAME[x.tone]}`).join(' · ');
    return `Tone: you said <span class="py">${esc(said)}</span>, the answer has <span class="py">${esc(want)}</span> <small>(${esc(why)})</small>`;
  }

  // ============================================================ shaping: what the box gets
  const CJ_RE = /[　-〿぀-ヿ㐀-鿿豈-﫿＀-￯]/;
  function shape(raw, l = lang(), mode = modeOf(l)) {
    let s = String(raw == null ? '' : raw).normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (isC(l)) {
      s = s.replace(/([　-鿿＀-￯])\s+(?=[　-鿿＀-￯])/g, '$1');     // (no spaces between characters)
      s = numbers(s, l, 'chars').replace(/\s*[。．.]$/, '');
      if (mode === 'roman') s = l === 'zh' ? pinyinOf(s) : romajiOf(s);
      return s.trim();
    }
    s = numbers(s, l, mode).replace(/([^.])\.$/, '$1').replace(/\s+([,;:!?])/g, '$1');
    return s.trim();
  }
  // zh: plain characters → pinyin with tone marks, word by word (the dictionary's longest words; names keep their capital)
  const PUNCT = { '，': ',', '。': '.', '？': '?', '！': '!', '、': ',', '：': ':', '；': ';', '“': '"', '”': '"', '「': '"', '」': '"', '（': '(', '）': ')' };
  function pinyinOf(text) {
    if (typeof CJK === 'undefined' || !CJK.lookup) return text;
    const out = [];
    // (the zh dictionary reads in context: 三只猫 is sān zhī, 他得走 de, 银行 yín háng; what it doesn't know goes through CJK.lookup)
    let ws = null;
    try { if (typeof DICT !== 'undefined' && lang() === 'zh' && DICT.ready('zh')) { const a = DICT.analyze(String(text)); ws = a && a.words; } } catch (e) { ws = null; }
    if (ws && ws.length) {
      for (const w of ws) {
        if (w.punct) { const t = [...String(w.t)].map(c => PUNCT[c] || c).join(''); out.push({ w: t, p: /^[,.?!:;)"]/.test(t) }); continue; }
        const e = w.id ? DICT.entry(w.id) : null, py = e && e.py ? String(e.py).split(' ').filter(Boolean) : null;
        if (py && py.length === [...String(w.t)].length) out.push({ w: CJK.pyJoin(py) });
        else if (/[㐀-鿿]/.test(w.t)) for (const p of CJK.lookup(String(w.t), 'zh')) { const sy = String(p.r || '').split(' ').filter(Boolean); out.push({ w: sy.length ? CJK.pyJoin(sy) : p.s }); }
        else out.push({ w: String(w.t) });
      }
      return out.reduce((a, x, i) => a + (i && !x.p ? ' ' : '') + x.w, '').replace(/\s+/g, ' ').trim();
    }
    for (const run of String(text).match(/[㐀-鿿豈-﫿〇]+|[^㐀-鿿豈-﫿〇]+/g) || []) {
      if (/[㐀-鿿]/.test(run)) for (const p of CJK.lookup(run, 'zh')) { const sy = String(p.r || '').split(' ').filter(Boolean); out.push({ w: sy.length ? CJK.pyJoin(sy) : p.s }); }
      else { const t = [...run].map(c => PUNCT[c] || c).join('').trim(); if (t) out.push({ w: t, p: /^[,.?!:;)"]/.test(t) }); }
    }
    return out.reduce((a, x, i) => a + (i && !x.p ? ' ' : '') + x.w, '').replace(/\s+/g, ' ').trim();
  }
  // ja: kanji and kana → rōmaji (Hepburn, with macrons), particles は / へ / を as wa / e / o
  function romajiOf(text) {
    if (typeof CJK === 'undefined' || !CJK.lookup) return text;
    const out = [];
    let run = '';                                       // (loose kana the dictionary doesn't know: one word, long vowels and all)
    const flush = () => { if (run) { out.push({ w: CJK.romaji(run) }); run = ''; } };
    for (const p of CJK.lookup(String(text), 'ja')) {
      const s = p.s;
      if (/^[、，。．！？!?,.」「]$/.test(s)) { flush(); out.push({ w: PUNCT[s] || s, p: true }); continue; }
      if (/^\s+$/.test(s)) { flush(); continue; }
      const k = p.r ? CJK.toHira(p.r) : [...s].every(c => CJK.isKana(c)) ? CJK.toHira(s) : '';
      if (!k) { flush(); out.push({ w: s }); continue; }
      const single = [...s].length === 1 && !CJK.isHan(s);
      if (single && /^[はへを]$/.test(k) && (run || (out.length && !out[out.length - 1].p))) { flush(); out.push({ w: { 'は': 'wa', 'へ': 'e', 'を': 'o' }[k] }); continue; }
      if (single) { run += k; continue; }
      flush(); out.push({ w: CJK.romaji(k) });
    }
    flush();
    return out.reduce((a, x, i) => a + (i && !x.p ? ' ' : '') + x.w, '').replace(/\s+/g, ' ').trim();
  }

  // ------------------------------------------------------------ numbers in words
  const ES = { u: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete',
    'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'],
    t: { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' },
    h: { 1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos' } };
  const PT = { u: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'],
    t: { 2: 'vinte', 3: 'trinta', 4: 'quarenta', 5: 'cinquenta', 6: 'sessenta', 7: 'setenta', 8: 'oitenta', 9: 'noventa' },
    h: { 1: 'cento', 2: 'duzentos', 3: 'trezentos', 4: 'quatrocentos', 5: 'quinhentos', 6: 'seiscentos', 7: 'setecentos', 8: 'oitocentos', 9: 'novecentos' } };
  const DE = { u: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'],
    t: { 2: 'zwanzig', 3: 'dreißig', 4: 'vierzig', 5: 'fünfzig', 6: 'sechzig', 7: 'siebzig', 8: 'achtzig', 9: 'neunzig' } };
  // g: the gender of what's counted ('m' | 'f'), or null (the number by itself: «uno», «um»)
  function esNum(n, g) {
    if (n === 0) return 'cero';
    if (n >= 1e6) { const m = Math.floor(n / 1e6), r = n % 1e6; return (m === 1 ? 'un millón' : esNum(m, 'm') + ' millones') + (r ? ' ' + esNum(r, g) : ''); }
    if (n >= 1000) { const k = Math.floor(n / 1000), r = n % 1000; return (k === 1 ? 'mil' : esNum(k, g === 'f' ? 'f' : 'm') + ' mil') + (r ? ' ' + esNum(r, g) : ''); }
    if (n === 100) return 'cien';
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(g === 'f' && h > 1 ? ES.h[h].replace(/os$/, 'as') : ES.h[h]);
    if (r) {
      let w = r < 30 ? ES.u[r] : ES.t[Math.floor(r / 10)] + (r % 10 ? ' y ' + ES.u[r % 10] : '');
      if (r % 10 === 1 && r !== 11) { if (g === 'f') w = w.replace(/uno$/, 'una'); else if (g === 'm') w = w.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un'); }
      out.push(w);
    }
    return out.join(' ');
  }
  function ptNum(n, g) {
    if (n === 0) return 'zero';
    if (n >= 1e6) { const m = Math.floor(n / 1e6), r = n % 1e6; return (m === 1 ? 'um milhão' : ptNum(m, 'm') + ' milhões') + (r ? ' ' + ptNum(r, g) : ''); }
    if (n >= 1000) { const k = Math.floor(n / 1000), r = n % 1000, head = k === 1 ? 'mil' : ptNum(k, g) + ' mil'; return r ? head + (r < 100 || r % 100 === 0 ? ' e ' : ' ') + ptNum(r, g) : head; }
    if (n === 100) return 'cem';
    const h = Math.floor(n / 100), r = n % 100, out = [];
    const unit = u => (g === 'f' && u === 1 ? 'uma' : g === 'f' && u === 2 ? 'duas' : PT.u[u]);
    if (h) out.push(g === 'f' && h > 1 ? PT.h[h].replace(/os$/, 'as') : PT.h[h]);
    if (r) out.push(r < 20 ? unit(r) : PT.t[Math.floor(r / 10)] + (r % 10 ? ' e ' + unit(r % 10) : ''));
    return out.join(' e ');
  }
  // one: the word for a 1 on its own place ('eins' by itself; 'ein' / 'eine' / 'einen' / 'einem' / 'einer' before a noun)
  function deNum(n, one = 'eins') {
    if (n === 0) return 'null';
    if (n >= 1e6) { const m = Math.floor(n / 1e6), r = n % 1e6; return (m === 1 ? 'eine Million' : deNum(m, 'ein') + ' Millionen') + (r ? ' ' + deNum(r, one) : ''); }
    const k = Math.floor(n / 1000), r = n % 1000;
    return (k ? (k === 1 ? 'ein' : de3(k, 'ein')) + 'tausend' : '') + (r ? de3(r, k ? 'eins' : one) : '');
  }
  function de3(n, one) {
    const h = Math.floor(n / 100), r = n % 100;
    let s = h ? (h === 1 ? 'hundert' : DE.u[h] + 'hundert') : '';
    if (r === 1) s += h ? 'eins' : one;
    else if (r) s += r < 20 ? DE.u[r] : (r % 10 ? (r % 10 === 1 ? 'ein' : DE.u[r % 10]) + 'und' : '') + DE.t[Math.floor(r / 10)];
    return s;
  }
  const DE_ORD = { 1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht' };
  const deOrd = n => DE_ORD[n] || (n < 20 ? deNum(n) + 't' : deNum(n) + 'st');
  // zh: liang (two of something: 两 for a 2 that counts, 两百 / 两千 / 两万)
  const ZD = '零一二三四五六七八九';
  function zhNum(n, liang) {
    if (n === 0) return '零';
    if (n >= 1e8) { const y = Math.floor(n / 1e8), r = n % 1e8; return zhNum(y, liang) + '亿' + (r ? (r < 1e7 ? '零' : '') + zhNum(r, false) : ''); }
    const wan = Math.floor(n / 10000), r = n % 10000;
    let s = '';
    if (wan) s += zh4(wan, liang, false) + '万';
    if (r) s += (wan && r < 1000 ? '零' : '') + zh4(r, liang && !wan, !!wan);
    return s;
  }
  function zh4(n, liang, inner) {
    const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
    let s = '', gap = false;
    if (th) s += (th === 2 && liang ? '两' : ZD[th]) + '千';
    if (h) s += (gap ? '零' : '') + (h === 2 && liang && !th ? '两' : ZD[h]) + '百'; else if (th && (t || o)) gap = true;
    if (t) { s += (gap ? '零' : '') + (t === 1 && !th && !h && !inner ? '' : ZD[t]) + '十'; gap = false; } else if ((th || h) && o) gap = true;
    if (o) s += (gap ? '零' : '') + (o === 2 && liang && !th && !h && !t ? '两' : ZD[o]);
    return s;
  }
  const zhDigits = d => [...d].map(c => ZD[+c]).join('');
  // zh measure words (and the like) that take 两: 两个, 两点, 两年 (not 二年级: that's a grade), 两百块
  const ZH_MW = new Set('个只本张件杯瓶块条头匹辆台把支枝份碗盘笼顶罐片颗封首部家间层道句遍次回天年岁周位双对套箱包袋斤公米元毛分点刻秒棵朵粒节座所门顿场趟口名架艘扇盏斤种样些万千百位'.split(''));
  const ZH_MW2 = ['分钟', '小时', '星期', '个月', '公斤', '公里', '礼拜'];
  function zhLiang(after) {
    if (!after) return false;
    if (/^年级/.test(after)) return false;
    if (ZH_MW2.some(w => after.startsWith(w))) return true;
    if (ZH_MW.has(after[0])) return true;
    try { const e = typeof DICT !== 'undefined' && lang() === 'zh' && DICT.ready('zh') ? DICT.find(after[0]) : null; if (e && e.some(x => x.pos === 'cl')) return true; } catch (e) { /* */ }
    return false;
  }
  const JD = '〇一二三四五六七八九';
  function jaNum(n) {
    if (n === 0) return '〇';
    const oku = Math.floor(n / 1e8), man = Math.floor(n / 1e4) % 1e4, r = n % 1e4;
    return (oku ? ja4(oku) + '億' : '') + (man ? ja4(man) + '万' : '') + (r ? ja4(r) : '');
  }
  function ja4(n) {
    const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
    return (th ? (th > 1 ? JD[th] : '') + '千' : '') + (h ? (h > 1 ? JD[h] : '') + '百' : '') + (t ? (t > 1 ? JD[t] : '') + '十' : '') + (o ? JD[o] : '');
  }
  // the gender of the noun after a number (es / pt): the game's own words, then the dictionary, then the ending
  let GN = null, GNlang = '';
  function genderOf(word, l) {
    const w = String(word || '').toLowerCase();
    if (!w) return null;
    if (GNlang !== l || !GN) {
      GN = new Map(); GNlang = l;
      try { for (const id of LEX.ids()) { const it = LEX.item(id); if (!it || !it.g || !it.g[l] || typeof it[l] !== 'string') continue; GN.set(it[l].toLowerCase(), it.g[l]); if (it.pl && typeof it.pl[l] === 'string') GN.set(it.pl[l].toLowerCase(), it.g[l]); } } catch (e) { /* */ }
    }
    if (GN.has(w)) return GN.get(w);
    try {
      if (typeof DICT !== 'undefined' && DICT.ready(l)) for (const e of DICT.find(w) || []) { const g = e && (e.g || e.gender); if (g === 'm' || g === 'f' || g === 'n') return g; }
    } catch (e) { /* */ }
    if (l === 'de') return null;
    if (l === 'es') return /(a|as|ión|iones|dad|dades|tud)$/.test(w) && !/^(día|días|mapa|mapas|problema|problemas|idioma|idiomas|planeta|sofá|papá)$/.test(w) ? 'f' : 'm';
    return /(a|as|ção|ções|dade|dades|gem|gens)$/.test(w) && !/^(dia|dias|mapa|mapas|problema|problemas|idioma|idiomas|planeta|sofá|papai)$/.test(w) ? 'f' : 'm';
  }
  const STOP = { es: 'de del y o en a al para por con sin que más menos veces vez por ciento años es son', pt: 'de do da dos das e ou em no na a ao para por com sem que mais menos vezes vez por cento anos é são',
    de: '' };
  const isStop = (w, l) => !w || (STOP[l] || '').split(' ').includes(String(w).toLowerCase());
  const DE_ACC = /^(habe|hast|hat|haben|habt|hätte|hätten|möchte|möchtest|möchten|will|willst|wollen|brauche|brauchst|braucht|brauchen|nehme|nimm|nimmst|nimmt|nehmen|kaufe|kaufst|kauft|kaufen|sehe|siehst|sieht|sehen|suche|suchst|sucht|suchen|gib|gibst|gibt|geben|bringe|bring|bringst|bringt|bringen|für|durch|ohne|gegen|um)$/i;
  const DE_DAT = /^(mit|von|zu|aus|bei|nach|seit|gegenüber|in|an|auf)$/i;
  const DE_NOM_ART = /^(der|die|das)$/i, DE_DAT_ART = /^(am|vom|zum|zur|im|beim|dem|den|des|seit|ab)$/i;
  // digits in what was heard → number words; times (3:30), percents and years too
  function numbers(text, l = lang(), mode = modeOf(l)) {
    let s = String(text == null ? '' : text);
    if (!/\d/.test(s)) return s;
    s = s.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    // 1,500 / 1.500 (thousands; zh / ja: only with a comma, a dot there is a decimal point) → 1500
    s = s.replace(isC(l) ? /\b\d{1,3}(?:[, ]\d{3})+\b(?![.,]\d)/g : /\b\d{1,3}(?:[., ]\d{3})+\b(?![.,]\d)/g, m => m.replace(/[., ]/g, ''));
    if (l === 'zh') return zhText(s, mode);
    if (l === 'ja') return jaText(s);
    // times (3:30, 15h30)
    s = s.replace(/\b(\d{1,2})[:h](\d{2})\b/g, (m, h, mi) => clock(+h, +mi, l));
    // percents, degrees
    s = s.replace(/(\d+(?:[.,]\d+)?)\s?%/g, (m, n) => decimal(n, l) + (l === 'es' ? ' por ciento' : l === 'pt' ? ' por cento' : ' Prozent'));
    s = s.replace(/(\d+)\s?°\s?C?\b/g, (m, n) => (l === 'es' ? esNum(+n) + (+n === 1 ? ' grado' : ' grados') : l === 'pt' ? ptNum(+n) + (+n === 1 ? ' grau' : ' graus') : deNum(+n) + ' Grad'));
    // money said as a sign
    s = s.replace(/(R\$|\$|€)\s?(\d+)|(\d+)\s?(€)/g, (m, a, n1, n2, b) => { const n = +(n1 || n2), cur = a || b; return l === 'es' ? `${esNum(n, 'm')} ${cur === '$' ? (n === 1 ? 'peso' : 'pesos') : (n === 1 ? 'euro' : 'euros')}` : l === 'pt' ? `${ptNum(n, 'm')} ${cur === 'R$' ? (n === 1 ? 'real' : 'reais') : cur === '$' ? (n === 1 ? 'dólar' : 'dólares') : (n === 1 ? 'euro' : 'euros')}` : `${deNum(n, 'ein')} ${cur === '$' ? 'Dollar' : 'Euro'}`; });
    // decimals (2,5 · 2.5)
    s = s.replace(/\b(\d+)[.,](\d+)\b/g, m => decimal(m, l));
    // de ordinals: «am 1. Mai», «der 3. Stock»
    if (l === 'de') s = s.replace(/(\S+\s+)?\b(\d{1,2})\.\s+(?=\p{Lu})/gu, (m, pre, n) => `${pre || ''}${deOrd(+n)}${pre && DE_NOM_ART.test(pre.trim()) ? 'e' : 'en'} `);
    // es / pt ordinals: 1º, 2ª
    s = s.replace(/\b(\d{1,2})\s?([ºª])/g, (m, n, k) => ordRom(+n, k === 'ª' ? 'f' : 'm', l));
    // the rest: one number at a time, with the word around it
    return s.replace(/\d+/g, (m, at, all) => {
      const n = parseInt(m, 10), before = all.slice(0, at), after = all.slice(at + m.length);
      const prev = (before.match(/(\p{L}+)\s*$/u) || [])[1] || '', next = (after.match(/^\s*(\p{L}+)/u) || [])[1] || '';
      if (m.length >= 9 || (m.length > 1 && m[0] === '0')) return [...m].map(d => one(+d, l)).join(' ');      // (a code or a phone number: digit by digit)
      if (l === 'de') {
        if (m.length === 4 && n >= 1100 && n < 2000 && !/^\p{Lu}/u.test(next)) return deNum(Math.floor(n / 100)) + 'hundert' + (n % 100 ? de3(n % 100, 'eins') : '');     // (a year: neunzehnhundertneunundneunzig)
        if (n === 1 && /^\p{Lu}/u.test(next)) { const g = genderOf(next, 'de'), acc = DE_ACC.test(prev), dat = DE_DAT.test(prev); return g === 'f' ? (dat ? 'einer' : 'eine') : dat ? 'einem' : acc && g !== 'n' ? 'einen' : 'ein'; }
        return deNum(n, 'eins');
      }
      const noun = next && !isStop(next, l) && !/^\d/.test(next);
      let g = noun ? genderOf(next, l) : null;
      if (!noun && /^(la|las|una)$/i.test(prev) && n < 1000) g = 'f';
      return l === 'es' ? esNum(n, g) : ptNum(n, g);
    });
  }
  const one = (d, l) => (l === 'es' ? ES.u[d] : l === 'pt' ? PT.u[d] : DE.u[d]);
  function decimal(m, l) {
    const sep = (String(m).match(/[.,]/) || [''])[0], [a, b] = String(m).split(/[.,]/), N = x => (l === 'es' ? esNum(+x) : l === 'pt' ? ptNum(+x) : deNum(+x));
    if (b === undefined) return N(a);
    const word = l === 'de' ? 'Komma' : l === 'es' ? (sep === '.' ? 'punto' : 'coma') : sep === '.' ? 'ponto' : 'vírgula';
    return `${N(a)} ${word} ${b.length > 2 || b[0] === '0' ? [...b].map(d => one(+d, l)).join(' ') : N(b)}`;
  }
  function ordRom(n, g, l) {
    const ES_O = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'], PT_O = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
    const w = (l === 'es' ? ES_O : PT_O)[n]; if (!w) return l === 'es' ? esNum(n) : ptNum(n);
    return g === 'f' ? w.replace(/o$/, 'a') : w;
  }
  function clock(h, m, l) {
    if (h > 24 || m > 59) return `${h}:${m}`;
    if (l === 'es') { const H = h === 1 || h === 13 ? 'una' : esNum(h); return m === 0 ? H : m === 15 ? `${H} y cuarto` : m === 30 ? `${H} y media` : `${H} y ${esNum(m)}`; }
    if (l === 'pt') { const H = ptNum(h, 'f'); return m === 0 ? H : m === 30 ? `${H} e meia` : `${H} e ${ptNum(m)}`; }
    return `${h === 1 ? 'ein' : deNum(h)} Uhr${m ? ' ' + deNum(m) : ''}`;
  }
  function zhText(s, mode) {
    s = s.replace(/(\d{1,2})[:：](\d{2})/g, (m, h, mi) => `${zhNum(+h, +h === 2)}点${+mi === 0 ? '' : (+mi < 10 ? '零' : '') + zhNum(+mi) + '分'}`);
    s = s.replace(/(\d+(?:\.\d+)?)\s?%/g, (m, n) => '百分之' + zhDec(n));
    s = s.replace(/(\d{4})(?=年)/g, (m, y) => (+y >= 1000 && +y <= 2999 ? zhDigits(y) : m));
    s = s.replace(/(\d+)\.(\d+)/g, (m) => zhDec(m));
    return s.replace(/\d+/g, (m, at, all) => {
      const n = parseInt(m, 10), after = all.slice(at + m.length), before = all.slice(0, at);
      if (m.length >= 9 || (m.length > 1 && m[0] === '0')) return zhDigits(m);
      const liang = /第$/.test(before) ? false : zhLiang(after.trimStart());
      return zhNum(n, liang && (n === 2 || /^2/.test(m) && n >= 200 && m.length >= 3 && /^20*$/.test(m)));
    });
  }
  const zhDec = m => { const [a, b] = String(m).split('.'); return zhNum(+a, false) + (b ? '点' + zhDigits(b) : ''); };
  function jaText(s) {
    s = s.replace(/(\d{1,2})[:：](\d{2})/g, (m, h, mi) => `${jaNum(+h)}時${+mi === 0 ? '' : jaNum(+mi) + '分'}`);
    s = s.replace(/(\d+)\s?%/g, (m, n) => jaNum(+n) + 'パーセント');
    s = s.replace(/(\d{4})(?=年)/g, (m, y) => [...y].map(d => JD[+d]).join(''));
    s = s.replace(/(\d+)\.(\d+)/g, (m, a, b) => jaNum(+a) + '点' + [...b].map(d => JD[+d]).join(''));
    return s.replace(/\d+/g, m => (m.length >= 9 || (m.length > 1 && m[0] === '0') ? [...m].map(d => JD[+d]).join('') : jaNum(parseInt(m, 10))));
  }

  // ============================================================ spoken answers: what speech can't tell apart
  // The last text speech put in a box, until you type in a box again (or ten minutes pass): CJK.typed asks spoken(text).
  let REC = null;
  const keyOf = s => String(s == null ? '' : s).normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
  function remember(text) { const k = keyOf(text); REC = k ? { k, at: now() } : null; }
  function forget() { REC = null; if (noteShown() && !noteEl.classList.contains('err') && !(S && noteFor === S.el)) hush(); }
  function spoken(text) {
    if (!REC || now() - REC.at > 600000) return false;
    const k = keyOf(text);
    return !!k && REC.k.includes(k);
  }
  // free talk (TALK.judge: talks, the phone, the exams' speaking): a spoken zh answer is read again with the want's own characters
  // where they sound the same (他 for the 她 it asked about), and the better reading counts
  const GRADES = ['S', 'A', 'B', 'C', 'D'];
  function respellZh(text, want) {
    if (typeof CJK === 'undefined' || !want) return null;
    const lems = [].concat(want.lemmas || []).filter(x => typeof x === 'string' && /\[[^\]|]+\|/.test(x));
    if (!lems.length) return null;
    const ch = [...String(text)], info = [];
    for (let i = 0; i < ch.length;) {
      if (!CJK.isHan(ch[i])) { i++; continue; }
      let j = i; while (j < ch.length && CJK.isHan(ch[j])) j++;
      let at = i;
      for (const p of CJK.lookup(ch.slice(i, j).join(''), 'zh')) {
        const cs = [...p.s], sy = String(p.r || '').split(' ');
        cs.forEach((c, k) => { const r = sy.length === cs.length ? sy[k] : ''; info.push({ i: at + k, c, syl: CJK.toneless(r), tn: CJK.toneOf(r) }); });
        at += cs.length;
      }
      i = j;
    }
    let changed = false;
    for (const lem of lems) {
      const w = CJK.wordOf(lem, 'zh'); if (!w.ch || !w.ch.length) continue;
      for (let a = 0; a + w.ch.length <= info.length; a++) {
        let ok = true, diff = false;
        for (let k = 0; k < w.ch.length && ok; k++) {
          const u = info[a + k]; if (k && u.i !== info[a + k - 1].i + 1) { ok = false; break; }
          if (u.c === w.ch[k]) continue;
          if (u.syl && u.syl === w.syl[k] && (!u.tn || !w.tone[k] || u.tn === w.tone[k])) diff = true; else ok = false;
        }
        if (ok && diff) { for (let k = 0; k < w.ch.length; k++) ch[info[a + k].i] = w.ch[k]; changed = true; }
      }
    }
    return changed ? ch.join('') : null;
  }
  function wrapTalk() {
    if (typeof TALK === 'undefined' || !TALK.judge || TALK.judge._spk) return;
    const j0 = TALK.judge;
    const j = function (text, want, o) {
      const r0 = j0.apply(this, arguments);
      try {
        const l = (o && o.lang) || lang();
        if (l !== 'zh' || !r0 || (r0.understood && r0.grade === 'S') || !spoken(text)) return r0;
        const alt = respellZh(text, want);
        if (!alt) return r0;
        const r1 = j0.call(this, alt, want, o);
        if (r1 && ((r1.understood && !r0.understood) || (r1.understood === r0.understood && GRADES.indexOf(r1.grade) < GRADES.indexOf(r0.grade)))) { r1.text = r0.text; r1.heardAs = alt; return r1; }
      } catch (e) { console.error('[speak] talk', e); }
      return r0;
    };
    j._spk = true; TALK.judge = j;
  }

  // ============================================================ the timed boxes
  const listening = () => !!(S && !S.ended);
  // the game clock's factor while listening: 0 until this window (tok) has spent budget seconds of it, then 1
  const FZ = new WeakMap();
  function freeze(tok, dt, budget = 3) {
    if (!listening() || !tok || typeof tok !== 'object' && typeof tok !== 'function') return 1;
    const used = FZ.get(tok) || 0;
    if (used >= budget) return 1;
    FZ.set(tok, used + Math.max(0, +dt || 0));
    return 0;
  }
  // a timer that doesn't run while listening: one plain timeout for the whole time; when it's due, the time spent listening
  // meanwhile is added on (and it waits out a listen still going). Nobody speaking: exactly a setTimeout (no chain of short
  // timers, which a hidden tab would throttle to a crawl).
  const HELD = { done: 0 };
  const heldMs = () => HELD.done + (S && !S.ended ? now() - S.t0 : 0);
  const TQ = new Map(); let tqN = 0;
  function sTimeout(fn, ms) {
    const id = ++tqN, t = { h: 0, held: heldMs() };
    const due = () => {
      const h = heldMs(), extra = h - t.held; t.held = h;
      if (listening()) { t.h = setTimeout(due, 250); return; }
      if (extra > 0) { t.h = setTimeout(due, extra); return; }
      TQ.delete(id); try { fn(); } catch (e) { console.error('[speak] timer', e); }
    };
    t.h = setTimeout(due, Math.max(0, +ms || 0)); TQ.set(id, t);
    return id;
  }
  function sClear(id) { const t = TQ.get(id); if (t) { clearTimeout(t.h); TQ.delete(id); } }

  // ============================================================ keys, focus, clicks
  const TYPES = /^(Key[A-Z]|Digit\d|Numpad\d|NumpadDecimal|Space|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|IntlBackslash|IntlRo|IntlYen|Enter|NumpadEnter|Tab|Backspace|Delete|Escape|Arrow\w+|Home|End|PageUp|PageDown)$/;
  const speakKey = e => !e.ctrlKey && !e.metaKey && !e.altKey && typeof KEYS !== 'undefined' && (KEYS.map.speak || []).includes(e.code);
  const editKey = e => !e.ctrlKey && !e.metaKey && ((e.key && e.key.length === 1) || e.key === 'Backspace' || e.key === 'Delete');
  let offHint = false;
  function onKey(e) {
    try {
      if (e._spk === 'send') return;
      // Settings: a key for speaking that types would take that letter out of every box: say so, and keep waiting
      if (typeof KEYS !== 'undefined' && KEYS.capturing === 'speak' && e.code !== 'Escape' && TYPES.test(e.code)) {
        e.preventDefault(); e.stopImmediatePropagation();
        try { UI.toast(`${KEYS.name(e.code)} types into the answer boxes. Pick a key that doesn’t: F4, F8, Insert…`); } catch (er) { /* */ }
        return;
      }
      if (typeof KEYS !== 'undefined' && KEYS.capturing) return;
      const el = e.target, box = isBox(el) ? el : null, trusted = e.isTrusted || e._spk === 'test';
      if (box && box !== focusEl && on() && document.activeElement === box) { focusEl = box; ui(); wrapTalk(); wrapUI(); loop(); }      // (focused while the window wasn't)
      if (box && speakKey(e)) {
        if (!on()) { if (supported() && !offHint) { offHint = true; say(box, 'Speaking is off: Settings → <b>Speak your answers</b>.', '', 5); } return; }
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) toggle(box);
        return;
      }
      if (S && box === S.el && trusted) {
        if ((e.key === 'Enter' || e.code === 'NumpadEnter') && !e.isComposing && !e.shiftKey && box.tagName === 'INPUT') { e.preventDefault(); e.stopImmediatePropagation(); finishThen(S, { kind: 'enter' }); return; }
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cancel(S, { why: 'esc', restore: true }); return; }
        if (editKey(e) || (e.ctrlKey && /^[vx]$/i.test(e.key || ''))) cancel(S, { why: 'typing', quiet: true });
      }
      if (box && trusted && (editKey(e) || (e.ctrlKey && /^[vx]$/i.test(e.key || '')))) forget();
      if (box && !S && e.key === 'Enter' && noteFor === box && noteEl && !noteEl.classList.contains('err')) hush();      // (sent: the next question starts clean)
    } catch (er) { console.error('[speak]', er); }
  }
  function onFocusIn(e) {
    const el = e.target;
    if (isBox(el) && on()) { focusEl = el; ui(); wrapTalk(); wrapUI(); loop(); draw(); }
    else if (focusEl && el !== focusEl) focusEl = null;
  }
  let btnDown = null;
  function onFocusOut(e) {
    const el = e.target;
    if (S && S.el === el) {
      const to = e.relatedTarget;
      if (to && btnDown && (to === btnDown || btnDown.contains(to))) { /* (a button by the box: its click decides) */ }
      else if (!(UIx && to === UIx.mic)) { S.blurred = true; stop(S); }
    }
    if (el === focusEl) { focusEl = null; draw(); }
  }
  const near = (b, el) => { let p = el; for (let k = 0; k < 6 && p; k++, p = p.parentElement) if (p.contains(b)) return true; return false; };
  const SEND = /(^|\s)(go|send|bt-send|rx-go|pk-go|main)(\s|$)/;
  function sendLike(b, el) {
    if (b.type === 'submit' && b.form && b.form.contains(el)) return true;
    if (SEND.test(b.className || '')) return true;
    if (b.dataset && /^(say|go|ok)$/.test(b.dataset.a || '')) return true;
    return /^\s*(say it|say|send|answer|check|call it|enter|ok|teach|➤)\b/i.test(b.textContent || '');
  }
  function onPointerDown(e) {
    btnDown = null;
    if (!S) return;
    const b = e.target && e.target.closest ? e.target.closest('button, input[type=submit], [role=button]') : null;
    if (b && !(UIx && b === UIx.mic) && near(b, S.el)) btnDown = b;
  }
  function onClick(e) {
    if (!S || e._spk) return;
    const b = e.target && e.target.closest ? e.target.closest('button, input[type=submit], [role=button]') : null;
    if (!b || b === bypass || (UIx && b === UIx.mic) || !near(b, S.el)) return;
    if (sendLike(b, S.el)) { e.preventDefault(); e.stopImmediatePropagation(); finishThen(S, { kind: 'click', btn: b }); return; }
    cancel(S, { why: 'button', quiet: true });          // (a hint, EN…: it stops listening; what's in the box stays)
  }
  function onSubmit(e) {
    if (e._spk || !S) return;
    const f = e.target;
    if (f && f.contains && f.contains(S.el)) { e.preventDefault(); e.stopImmediatePropagation(); finishThen(S, { kind: 'submit', form: f }); }
  }
  function onInput(e) { if (!e.isTrusted || !isBox(e.target)) return; if (S && S.el === e.target) cancel(S, { why: 'typing', quiet: true }); forget(); }
  if (typeof W.addEventListener === 'function') {
    W.addEventListener('keydown', onKey, true);          // (window, capture: before the IME's and every box's own keys)
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('compositionstart', e => { if (isBox(e.target)) { if (S && S.el === e.target) cancel(S, { why: 'typing', quiet: true }); forget(); } }, true);
    W.addEventListener('load', () => { try { wrapTalk(); wrapUI(); } catch (e) { /* */ } });
  }

  // ============================================================ Settings (ui.js), and the exams' speaking screens
  function settingsHTML() {
    const ok = supported(), o = opts(), k = esc(keyName()), cap = typeof KEYS !== 'undefined' && KEYS.capturing === 'speak';
    let s = '<h4>Speaking</h4>';
    if (!ok) return s + '<label class="krow"><span>Speak your answers</span><input type="checkbox" disabled></label>'
      + '<p class="note">This browser can’t turn speech into text (Firefox can’t yet), so speaking stays off. Chrome and Edge can.</p>';
    s += `<label class="krow"><span>Speak your answers</span><input type="checkbox" data-opt="speak" ${o.speak ? 'checked' : ''}></label>`
      + `<div class="krow"><span>Start / stop listening, in an answer box</span><button data-bind="speak" class="${cap ? 'cap' : ''}">${cap ? 'Press a key…' : k}</button></div>`
      + `<label class="krow"><span>Send as soon as I stop talking</span><input type="checkbox" data-opt="speakAuto" ${o.speakAuto ? 'checked' : ''}></label>`
      + '<p class="note">Off by default. It needs the internet: your browser sends your voice to its own speech service (Google’s in Chrome, Microsoft’s in Edge) to turn it into text, and the game keeps only the text. '
      + `When it’s on, a 🎤 sits in the box you’re answering in: click it or press ${k}, say your answer, and check what was heard before you press Enter. In Chinese, the note over the box shows the pinyin it heard, tones and all.</p>`;
    return s;
  }
  // a small note on a screen where you speak (the exams' Speaking): only while speaking is on
  function note(host, kind) {
    if (!host || !on() || host.querySelector('.spk-tip')) return null;
    ui();
    const d = document.createElement('div'); d.className = 'spk-tip';
    d.innerHTML = `🎤 Speaking is on: click the 🎤 in the box or press <kbd>${esc(keyName())}</kbd>, answer out loud, then check what was heard.${kind === 'exam' ? ' In a timed paper the clock stops while it listens.' : ''}`;
    try { const cs = getComputedStyle(host); if (/flex/.test(cs.display) && !/column/.test(cs.flexDirection)) host.style.flexWrap = 'wrap'; } catch (e) { /* */ }
    host.appendChild(d);
    return d;
  }

  // ============================================================ tests: a fake recognizer that goes through the same code
  // spec: { interim: ['我', '我想'], final: '我想吃饭', error: 'no-speech' | 'not-allowed' | …, hang: 'start' | 'end', wait (still talking
  // after the interims: the final comes when it's stopped), delay (ms between events; 0: as soon as possible) }
  function FakeRec(spec) {
    this.spec = Object.assign({ interim: [], final: '', error: null, hang: null, delay: 0 }, spec || {});
    this.lang = ''; this.interimResults = false; this.continuous = false; this.maxAlternatives = 1; this._st = 'idle'; this._i = 0;
  }
  FakeRec.prototype.start = function () {
    if (this._st !== 'idle') throw new Error('InvalidStateError');
    this._st = 'run'; T.lastLang = this.lang;
    const sp = this.spec, q = [];
    if (sp.hang !== 'start') q.push(() => this.onstart && this.onstart({}), () => this.onaudiostart && this.onaudiostart({}));
    if (sp.hang !== 'start') {
      if (sp.error === 'not-allowed' || sp.error === 'service-not-allowed' || sp.error === 'audio-capture' || sp.error === 'language-not-supported') q.push(() => this._err(sp.error));
      else {
        q.push(() => this.onspeechstart && this.onspeechstart({}));
        for (const t of sp.interim || []) q.push(() => this._res(t, false));
        if (sp.error) q.push(() => this._err(sp.error));
        else if (sp.wait) { /* (still talking: the rest comes when it's stopped) */ }
        else {
          q.push(() => this.onspeechend && this.onspeechend({}));
          if (sp.final) q.push(() => this._res(sp.final, true));
          if (sp.hang !== 'end') q.push(() => this._end());
        }
      }
    }
    this._q = q; this._next();
  };
  FakeRec.prototype._next = function () {
    if (this._st !== 'run' || !this._q.length) return;
    const f = this._q.shift(), go = () => { if (this._st !== 'run') return; try { f(); } finally { this._next(); } };
    if (this.spec.delay) setTimeout(go, this.spec.delay); else Promise.resolve().then(go);
  };
  FakeRec.prototype._res = function (t, fin) { this._last = t; const r = [{ transcript: t, confidence: 0.9 }]; r.isFinal = fin; if (this.onresult) this.onresult({ resultIndex: 0, results: [r] }); };
  FakeRec.prototype._err = function (code) { if (this.onerror) this.onerror({ error: code }); this._end(); };
  FakeRec.prototype._end = function () { if (this._st === 'done') return; this._st = 'done'; this._q = []; if (this.onend) this.onend({}); };
  // stop(): what it has becomes final (as Chrome does), then the end; abort(): «aborted», no more results
  FakeRec.prototype.stop = function () {
    if (this._st !== 'run') return;
    const t = this.spec.final || this._last, hang = this.spec.hang === 'end' || this.spec.hang === 'stop';
    this._q = []; Promise.resolve().then(() => { if (this._st !== 'run') return; if (t) this._res(t, true); if (!hang) this._end(); });
  };
  FakeRec.prototype.abort = function () { if (this._st !== 'run') return; this._q = []; Promise.resolve().then(() => { if (this._st !== 'run') return; this._err('aborted'); }); };
  function fake(spec) { FQ.push(spec || {}); return FQ.length; }
  // the tests and the static check live in js/speak_test.js, loaded only when they're asked for
  const SELF = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  function loadTests() {
    if (typeof SPEAKTEST !== 'undefined') return Promise.resolve(true);
    return new Promise(res => {
      const s = document.createElement('script');
      s.src = (SELF || 'js/speak.js').replace(/speak\.js(\?.*)?$/, 'speak_test.js') + '?v=' + Date.now();
      s.onload = () => res(typeof SPEAKTEST !== 'undefined'); s.onerror = () => res(false);
      document.head.appendChild(s);
    });
  }

  const api = {
    get on() { return on(); }, supported, get listening() { return listening(); }, get state() { return S ? S.state : 'idle'; },
    start, toggle, stop: () => { if (S) stop(S); }, cancel: () => { if (S) cancel(S, { why: 'esc', restore: true, quiet: true }); },
    spoken, remember, forget, shape, numbers, pinyinOf, romajiOf, isBox, freeze, setTimeout: sTimeout, clearTimeout: sClear, toneDiff, toneNote,
    settingsHTML, note, msg, submitBox, LOCALE,
    check: () => loadTests().then(ok => (ok ? SPEAKTEST.check() : ['js/speak_test.js could not be loaded'])),
    _: { T, FQ, fake, FakeRec, respellZh, wrapTalk, wrapUI, wantOf, heardSyls, wantSyls, WANT, get lastHeard() { return LASTH; }, genderOf, esNum, ptNum, deNum, zhNum, jaNum, clock, loadTests, tick, draw, get S() { return S; }, get REC() { return REC; }, get ui() { return UIx; },
      get focus() { return focusEl; }, tests: l => loadTests().then(ok => (ok ? SPEAKTEST.tests(l) : { ok: false, why: 'js/speak_test.js could not be loaded' })) },
  };
  return api;
})();
