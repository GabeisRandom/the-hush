'use strict';
// FEEL (playtest 2026-12-23: «im noticing you just forgot to give a lot of feedback / output for the input im providing, like a
// button making a clicking sound when you press it»): every button you press clicks. One listener on the whole page, in the
// capture phase so a handler that stops the click doesn't silence it; a handler that plays its own click right after plays
// once (Sound.play skips a click within 70 ms of another, audio.js). Not for a disabled button, nor inside [data-quiet].
// A right answer rings everywhere through Sound 'review' / 'correct' (audio.js); this is only the press itself.
//   FEEL.on (false: no clicks; tests)
const FEEL = (() => {
  const SEL = 'button, [role="button"], summary, .sc-opt, .sc-tile';
  let on = true;
  document.addEventListener('click', e => {
    if (!on || e.button !== 0) return;
    const b = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || b.closest('[data-quiet]')) return;
    try { if (typeof Sound !== 'undefined' && Sound.play) Sound.play('click'); } catch (er) { /* (no sound yet) */ }
  }, true);
  return { get on() { return on; }, set on(v) { on = !!v; } };
})();
