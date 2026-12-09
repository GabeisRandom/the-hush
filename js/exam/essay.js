'use strict';
// The essay item (wave X, DESIGN.md 21.35): a short text written inside a part made of items, as in HSK 5's 书写 (99: about 80
// characters with five given words; 100: about 80 characters about a picture). EXAM.type registers how it's resolved and graded;
// EXAMUI.TYPES how it's drawn, filled in, answered by the tests and shown in the review.
//   { type: 'essay', ask: [t, en], words5: ['[词|cí]', …] (shown as cards), pic: 'library' (one of EXAMUI.PICS, with words in the
//     content's pics), points: [{ t: [t, en], want }] (what the text must do: use each word, say what the picture shows…),
//     model: '…' (a model answer, in the notation), min / max (the grader's length, in the dictionary's words), chars (the length
//     the instructions ask for, shown with a live count), w (its weight in the part), words: [key words] }
// It's graded by EXAM.grade.write: the points (6), accuracy (4), variety (1.5) and length (1) of 12.5, as 0..1 of the item; its w
// weighs it in the part's score (exam.js sectionScore).
(() => {
  if (typeof EXAM === 'undefined') return;
  const L = () => (typeof LEX !== 'undefined' ? LEX.lang : 'es');
  const isC = () => L() === 'zh' || L() === 'ja';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = s => (isC() && typeof CJK !== 'undefined' ? CJK.html(String(s == null ? '' : s), { lang: L() }) : E(s));
  const arr = x => (x == null ? [] : Array.isArray(x) ? x : [x]);
  const fmt = v => String(Math.round((+v || 0) * 100) / 100);
  // the task the writing grader reads: the item's points, its length and its picture (for a '@pic' want)
  const asTask = it => ({ points: (it.points || []).map(p => ({ t: p.t, want: p.want })), min: it.min || 30, max: it.max || 60, pic: it.pic || null, mock: true });
  function grade(it, text, l = L()) {
    try { return EXAM.grade.write(String(text == null ? '' : text), asTask(it), it.band || 4, l); } catch (e) { console.error('[essay]', e); return null; }
  }
  // what's been written so far: characters (zh / ja in characters) or the dictionary's words
  const chars = s => (String(s || '').match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu) || []).length;
  const inChars = () => isC() && typeof CJK !== 'undefined' && CJK.mode && CJK.mode(L()) === 'chars';

  EXAM.type('essay', {
    resolve: (it, V, R, t) => {
      const model = it.model ? String(Array.isArray(it.model) ? it.model[0] : it.model) : '';
      return {
        model, key: model, min: it.min || 30, max: it.max || 60, chars: it.chars || 80, pic: it.pic || null, band: (t && t.band) || 4,
        words5: arr(it.words5).slice(), points: (it.points || []).map(p => ({ t: EXAM._.lineOf(p.t), want: p.want })),
      };
    },
    score: (it, a, l) => { const r = grade(it, a, l); return r ? (r.score || 0) / (r.max || 12.5) : 0; },
  });
  EXAM.grade.essay = grade;

  if (typeof EXAMUI === 'undefined') return;
  const ZERO = { empty: 'nothing written', idk: '“I don’t know” isn’t an answer', short: 'too short to mark', notlang: 'not enough of it is in the language' };
  const countText = (s, it) => {
    if (inChars()) { const n = chars(s); return { text: `${n} 字 · about ${it.chars}`, ok: n >= it.chars * 0.75 && n <= it.chars * 1.6 }; }
    const n = EXAMUI._.countWords(s); return { text: `${n} word${n === 1 ? '' : 's'} · about ${it.min}–${it.max}`, ok: n >= it.min && n <= it.max * 1.5 };
  };
  EXAMUI.TYPES.essay = {
    html: it => {
      const cards = it.words5.length ? `<div class="chips" style="margin:6px 0">${it.words5.map(w => `<span class="chip" style="cursor:default">${T(w)}</span>`).join('')}</div>` : '';
      const pic = it.pic ? `<canvas class="pic" width="480" height="300" data-pic="${E(it.pic)}" style="display:block;max-width:100%;margin:6px 0"></canvas>` : '';
      return `${EXAMUI._.lineHTML(it.ask)}${cards}${pic}<textarea spellcheck="false" style="min-height:150px;margin-top:6px" placeholder="Write in ${E((EXAM.LANGNAME || {})[L()] || 'the language')}…"></textarea>`
        + `<div style="margin-top:4px"><span class="count"></span></div>`;
    },
    wire: (q, it, set) => {
      q.querySelectorAll('canvas[data-pic]').forEach(cv => { try { EXAMUI.drawPic(cv.dataset.pic, cv); } catch (e) { /* */ } });
      q.querySelectorAll('[data-en]').forEach(b => { if (b.onclick) return; b.onclick = () => { const x = q.querySelector('#' + b.dataset.en); if (x) x.classList.toggle('hide'); b.classList.toggle('on'); }; });
      const ta = q.querySelector('textarea'), cnt = q.querySelector('.count'); if (!ta) return;
      if (inChars() && CJK.attachIME) try { CJK.attachIME(ta); } catch (e) { /* */ }
      const upd = () => { const c = countText(ta.value, it); cnt.textContent = c.text; cnt.classList.toggle('ok', c.ok); set(ta.value); };
      ta.oninput = upd; upd();
    },
    // the tests: the model, or «I don't know»
    auto: (it, how, idk) => (how === 'model' ? it.model : idk),
    // the review: the model on its own (the "right:" answer), or your text with its marks and what to fix
    answer: (it, a) => {
      const s = String(a == null ? '' : a).trim();
      if (s && s === String(it.model || '').trim()) return T(it.model);
      const r = grade(it, s) || {};
      const pts = (it.points || []).map((p, k) => `${(r.points || [])[k] ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'} ${T((p.t || {}).t || '')}`).join(' · ');
      let fix = '';
      if (r.fixed && r.fixed !== s) { try { fix = `<br><b>Said right:</b> ${TALK.diffHTML(s, r.fixed).html}`; } catch (e) { fix = `<br><b>Said right:</b> ${T(r.fixed)}`; } }
      const marks = `points ${fmt(6 * (r.points || []).filter(Boolean).length / Math.max(1, (it.points || []).length))}/6 · accuracy ${fmt(r.acc)}/4 · variety ${fmt(r.range)}/1.5 · length ${fmt(r.len)}/1 (${r.words || 0} words)`;
      return `${T(s)}<br><span class="note">${pts}<br>${marks}${r.zero ? ` · <span class="warn">${E(ZERO[r.zero] || '')}</span>` : ''}</span>${fix}`
        + (r.tips || []).slice(0, 3).map(x => `<br><span class="note">• ${E(x)}</span>`).join('');
    },
  };
})();
