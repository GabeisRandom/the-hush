'use strict';
// Vespera's people (wave 4, W-B1; catchup/vespera_bible.md §3): the seven hosts of its quest lines (js/ves/ves_hosts.js, VESQ) standing at
// their HOME spots as FIN.person rigs (VES.person), with the bible's looks, their names in the save's language (QLINE.HOSTS[id].name).
// The old guide meets your first evening train on the station's platform, then stands at his pier once he's rowed you in.
// Their Talk («Talk»): the first time, a one-line hello (VESTXT.HELLO) and they count as met (QLINE.HOSTS[id].meet); then a menu of their
// quest rows (QLINE.rows: chapters, errands, replays; the guide's has zh.vtown1 / ja.vtown1), the errands to the spot they stand on, and
// «Chat» (an idle line: whole in the language, EN on request, 🔊). With nothing to offer, the idle line straight away.
//   VESP.LOOK[id] · VESP.rig(id, pad) · VESP.talk(id, rig) · VESP.nameOf(id)
const VESP = (() => {
  if (typeof VES === 'undefined' || !VES || typeof VESQ === 'undefined' || !VESQ || typeof QLINE === 'undefined') return null;
  // ------------------------------------------------------------ the looks (FIN.person's options; the bible's people)
  const LOOK = {
    // 78, the old guide, an ex-boatman: white hair and beard, a straw hat with an indigo band, his indigo jacket, a cane for the back
    'v.guide': { skin: '#e6c2a0', hair: '#ece8e0', hairdo: 'bald', stache: true, beard: true, hair2: '#f1eee8', hat: 'straw', hatColor: '#34477e', dress: '#45558a', sleeve: '#45558a', prop: 'cane', h: 0.94 },
    // 10, his granddaughter: pigtails with orange ribbons, her notebook
    'v.kid': { kid: true, skin: '#f0cfae', hair: '#2b2235', hairdo: 'tails', ribbon: '#ff8a3c', dress: '#e2683f', vest: '#f6e7c8', prop: 'book', h: 0.8 },
    // about 50, the innkeeper: a bun, a plum dress, an apron (always folding something)
    'v.inn': { skin: '#efc8a4', hair: '#3a2a2a', hairdo: 'bun', dress: '#7a3c5c', apron: '#f2e6d0', h: 0.98 },
    // about 30, the cook: a white headband, his stall's apron, broad
    'v.cook': { skin: '#e0b089', hair: '#2a2222', hat: 'band', hatColor: '#f4f1ea', dress: '#c8553d', apron: '#f4efe6', wide: 1.1, h: 1.04 },
    // about 45, the market's head: glasses, a navy suit, her clipboard
    'v.head': { skin: '#edc6a0', hair: '#2f2630', hairdo: 'bun', glasses: true, dress: '#2f3f66', vest: '#5a6f9a', prop: 'book', h: 1.0 },
    // about 60, the ferryman: weathered, a gray moustache, a straw hat with a green band
    'v.ferry': { skin: '#c99a70', hair: '#8a8580', stache: true, hair2: '#9a948c', hat: 'straw', hatColor: '#2f6a4a', dress: '#2f5a5a', sleeve: '#2f5a5a', h: 1.02 },
    // about 24, the streamer: a purple cap, a pink jacket, her phone
    'v.stream': { skin: '#f2d2b4', hair: '#5a3a6a', hat: 'cap', hatColor: '#7a4fc0', dress: '#e86aa0', vest: '#2fb8a8', prop: 'phone', h: 0.96 },
  };
  Object.assign(VES.LOOKS, LOOK);
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const nameOf = id => VES.hostName(id);
  const X = () => VESTXT;
  // where a host stands on a pad: at its spot (a pier's host a step to the side of it, out of the ferry's way), facing as the spot does
  function standAt(b, key) {
    const s = b.spots[key]; if (!s) return null;
    const yaw = s.yaw !== undefined ? s.yaw : 0; let x = s.x, z = s.z;
    if (key === 'pier') { x += Math.cos(yaw) * 1.6; z -= Math.sin(yaw) * 1.6; }
    return { x, z, yaw };
  }
  const RIGS = {};
  const rig = (id, pad) => RIGS[id + '@' + pad] || null;
  function make(id, padId, at, o = {}) {
    const P = VES.person(id, padId, at, Object.assign({ key: o.key || id, host: id, look: LOOK[id], name: () => nameOf(id) }, o));
    if (P) RIGS[id + '@' + padId] = P;
    return P;
  }
  // a pad's first build: its hosts (and the guide's second place, the station's platform, for your first evening)
  VES.onBuild((padId, b) => {
    for (const [id, home] of Object.entries(VESQ.HOME)) {
      const [pd, key] = home.split('.'); if (pd !== padId || rig(id, padId)) continue;
      const at = standAt(b, key); if (at) make(id, padId, at);
    }
    // (on the platform, a few steps toward the gate: he hurries over when your first train's in, ves_train.js)
    if (padId === 'station' && !rig('v.guide', 'station')) {
      const a = standAt(b, 'platform'), g0 = b.spots.gate; let at = a;
      if (a && g0) { const d = Math.hypot(g0.x - a.x, g0.z - a.z) || 1, k = Math.min(1, 7 / d); at = { x: a.x + (g0.x - a.x) * k, z: a.z + (g0.z - a.z) * k, yaw: Math.atan2(a.x - g0.x, a.z - g0.z) }; }
      if (at) make('v.guide', 'station', at, { key: 'v.guide@station', hidden: true });
    }
  });
  // who's out: the guide on the platform until he's rowed you in, at his pier after (never while a scene or a ride holds the stage)
  VES.tick(() => {
    if (VES.busy) return;
    const st = VES.S(), a = rig('v.guide', 'station'), b = rig('v.guide', 'old');
    if (a && a.g.visible !== !st.rowed) VES.show(a, !st.rowed);
    if (b && b.g.visible !== !!st.rowed) VES.show(b, !!st.rowed);
  });
  // ------------------------------------------------------------ the Talk
  const lock = on => VES.lock(on);
  async function idle(id, P) {
    const st = VES.S(), said = st.said || (st.said = {}), keys = X().IDLE[id] || [];
    if (!keys.length) return;
    const n = said[id] || 0; said[id] = n + 1;
    await VES.say(P, keys[n % keys.length]);
  }
  // a two-shot from your side (future_scenes.js's way: between you and them, up and off to one side), on the side nearer the pad's
  // middle, so it stays inside a room (and the host isn't hidden behind you, e.g. Auntie Jian behind her counter)
  function frame2(P) {
    const g = G(), Y = g.sim.you, a = P.api, p = VES.PADS[P.pad] || a;
    const dx = a.x - Y.x, dz = a.z - Y.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, mx = (a.x + Y.x) / 2, mz = (a.z + Y.z) / 2;
    const c = k => ({ x: mx - ux * 3.0 + uz * k * 2.2, z: mz - uz * 3.0 - ux * k * 2.2 });
    const A = c(1), B = c(-1), cp = Math.hypot(A.x - p.x, A.z - p.z) <= Math.hypot(B.x - p.x, B.z - p.z) ? A : B, y = a.y || 0;
    g.cam.override = { pos: new THREE.Vector3(cp.x, y + 2.6, cp.z), look: new THREE.Vector3(mx, y + 1.2, mz), dur: 0.7 };
  }
  async function talk(id, P) {
    if (VES.busy) return; VES.busy = true;
    const g = G(), s = g && g.state, H = QLINE.HOSTS[id];
    try {
      if (!s || !H) return;
      lock(true);
      const Y = g.sim.you; VES.faceTo(P, Y.x, Y.z); frame2(P);
      let hello = false;
      if (!H.met(s)) { hello = true; await VES.say(P, X().HELLO[id]); H.meet(s); VES.save(); try { QUESTS.tick(); } catch (e) { /* */ } }
      // their rows: the errands to where they stand, then their lines' chapters, errands and replays
      const errs = VES.errandsAt(P.pad, P).map(e => ({ label: e.label, sub: e.why, value: { run: e.run } }));
      let rows = []; try { rows = QLINE.rows(id) || []; } catch (e) { rows = []; }
      const opts = errs.concat(rows);
      if (!opts.length) { if (!hello) await idle(id, P); return; }
      const pick = await UI.choose(nameOf(id), opts.concat([{ label: 'Chat', sub: 'a word or two', value: 'chat' }]));
      lock(false);
      if (pick === 'chat') { lock(true); frame2(P); await idle(id, P); }
      else if (pick && typeof pick.run === 'function') { P.api.talking = false; await pick.run(); try { QUESTS.tick(); } catch (e) { /* */ } }
    } catch (e) { console.error('[ves] talk', e); } finally { lock(false); VES.busy = false; P.api.talking = false; }
  }
  // the «Talk» prompts: every host standing on the pad you're on (who: 'ves:…', so no other module's talk hook takes it; a reach of 2.6 m:
  // some stand behind a counter or a stall)
  for (const pad of Object.keys(VES.PADS)) VES.items(pad, () => {
    const out = [];
    for (const [k, P] of Object.entries(RIGS)) {
      if (P.pad !== pad || P.g.visible === false) continue;
      const id = k.split('@')[0];
      out.push({ x: P.g.position.x, z: P.g.position.z, r: 2.6, label: 'Talk', who: 'ves:' + id, p: P.api, run: () => talk(id, P) });
    }
    return out;
  });
  return { LOOK, RIGS, rig, talk, idle, nameOf, standAt };
})();
