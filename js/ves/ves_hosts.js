'use strict';
// Vespera's people as quest-line hosts (DESIGN.md §21.35 wave 4, W-B; the story bible is catchup/vespera_bible.md). Their lines are
// ordinary QLINE data (js/ql/<lang>_v*.js); this file only tells QLINE who they are, where they stand and when their chapters open.
// zh / ja games only, like every line: es / pt / de never meet anyone here.
//   QLINE.HOSTS['v.…']   one host per person, in both languages, each with its own names (the town is the same, the cast is localized)
//   QLINE.GATES['v.…']   v.arrive (you're in Vespera) · v.app (the main act's chapter 2: you're the guide's apprentice) · v.s4 / v.s10 /
//                        v.s18 (that many chapters done in part 1's six lines) — the main act's chapters 3 and 5 wait on them ·
//                        v.meet (10, and the market head's chapter 5: her notice calls the town meeting, the main act's chapter 4)
//   VESQ.count(s)        part 1's line chapters done · VESQ.P1 the six lines' names · VESQ.testOpen(s) every gate open (test drivers)
//   VESQ.SPOTS / HOME    the town's named spots (errands' { spot }), and the spot each host stands at
// Where a host stands is the town's business: VES.hostAt(id) → { x, z } in world coordinates while you're in Vespera. Anywhere
// else a host's quest points at Alba's ticket office, the way there.
const VESQ = (() => {
  if (typeof QLINE === 'undefined' || !QLINE || !QLINE.HOSTS || !QLINE.GATES) return null;
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const LANG = () => { const g = G(); return (g && g.state && g.state.lang) || (typeof LEX !== 'undefined' && LEX.lang) || 'zh'; };
  const VS = s => (s && s.ves) || null;
  // Alba's ticket office (mer_train.js's window): where a Vespera quest points from anywhere but Vespera
  const OFFICE = () => { try { const h = WORLD.L.stationHouse; return { x: h.x + 0.4, z: h.z + h.d / 2 + 0.9 }; } catch (e) { return null; } };
  const at = id => () => {
    try { if (typeof VES !== 'undefined' && VES && VES.inside && VES.hostAt) { const p = VES.hostAt(id); if (p && isFinite(p.x)) return { x: p.x, z: p.z }; } } catch (e) { /* */ }
    return OFFICE();
  };
  const met = id => s => !!(VS(s) && VS(s).met && VS(s).met[id]);
  const meet = id => s => { s.ves = s.ves || {}; (s.ves.met = s.ves.met || {})[id] = true; };
  // one host: names = the English name in each language's game (QLINE shows H.en in English text: «talk to Grandpa Yu»)
  function host(id, o) {
    const H = Object.assign({ langs: ['zh', 'ja'], met: met(id), meet: meet(id), at: at(id), vespera: true }, o);
    const names = o.names || {}; delete H.names;
    Object.defineProperty(H, 'en', { get: () => names[LANG()] || names.zh || id, enumerable: true, configurable: true });
    QLINE.HOSTS[id] = H;
    return H;
  }
  // ------------------------------------------------------------ part 1, «Dusk» (W-B1): the guide, his granddaughter, five townsfolk
  host('v.guide', { names: { zh: 'Grandpa Yu', ja: 'Mr. Kamei' }, name: { zh: '[俞|Yú] [爷爷|yé ye]', ja: '[亀井|かめい] さん' }, seal: { zh: '俞', ja: '亀' }, where: 'at the old pier in Vespera' });
  host('v.kid', { names: { zh: 'Xiaoyu', ja: 'Chise' }, name: { zh: '[小鱼|Xiǎo yú]', ja: 'チセ' }, seal: { zh: '鱼', ja: '魚' }, where: 'by the old willow in Vespera' });
  host('v.inn', { names: { zh: 'Auntie Jian', ja: 'Fujino-san' }, name: { zh: '[简|Jiǎn] [阿姨|ā yí]', ja: '[藤乃|ふじの] さん' }, seal: { zh: '客', ja: '宿' }, where: 'at the inn in Vespera' });
  host('v.cook', { names: { zh: 'A-Fu', ja: 'Kōta-san' }, name: { zh: '[阿福|Ā fú]', ja: '[幸太|こうた] さん' }, seal: { zh: '福', ja: '焼' }, where: 'at his stall in Vespera’s night market' });
  host('v.head', { names: { zh: 'Director Luo', ja: 'Miura-san' }, name: { zh: '[骆|Luò] [主任|zhǔ rèn]', ja: '[三浦|みうら] さん' }, seal: { zh: '市', ja: '市' }, where: 'by the notice board in Vespera’s night market' });
  host('v.ferry', { names: { zh: 'Uncle Hong', ja: 'Tatsu-san' }, name: { zh: '[洪|Hóng] [叔|shū]', ja: '[辰|たつ] さん' }, seal: { zh: '船', ja: '舟' }, where: 'at the market pier in Vespera' });
  host('v.stream', { names: { zh: 'Xingxing', ja: 'Mayu' }, name: { zh: '[星星|Xīng xing]', ja: 'マユ' }, seal: { zh: '星', ja: '映' }, where: 'on the bench by the night market’s big lantern in Vespera' });

  // ------------------------------------------------------------ the town's named spots (errands: go: { spot: 'market.stall', label }).
  // VES (ves_city.js) puts each one somewhere on its pad and answers QLINE.spots.at(name) with world coordinates; this list is what the
  // lines may use (QLINE._.check), and HOME is where each host stands.
  const SPOTS = [
    'station.platform', 'station.gate', 'station.map',
    'old.pier', 'old.bridge', 'old.stage', 'old.willow', 'old.well', 'old.innDoor', 'old.shrine', 'old.teahouse',
    'market.gate', 'market.stall', 'market.board', 'market.table', 'market.pier', 'market.lamp', 'market.bench',
    'inn.desk', 'inn.room', 'inn.kitchen', 'inn.yard',
  ];
  const HOME = { 'v.guide': 'old.pier', 'v.kid': 'old.willow', 'v.inn': 'inn.desk', 'v.cook': 'market.stall', 'v.head': 'market.board', 'v.ferry': 'market.pier', 'v.stream': 'market.bench' };
  QLINE.spots.known = name => SPOTS.includes(name);
  // (until the town answers, or while you're anywhere else: Alba's ticket office, the way there)
  if (!QLINE.spots.at) QLINE.spots.at = name => { try { if (typeof VES !== 'undefined' && VES && VES.inside && VES.spotAt) { const p = VES.spotAt(name); if (p) return p; } } catch (e) { /* */ } return OFFICE(); };

  // ------------------------------------------------------------ the gates (after the old ones in QLINE.GATES, so the order check holds)
  const P1 = ['vinn', 'vcook', 'vhead', 'vferry', 'vkid', 'vstream'];
  const qlOf = s => { const l = (s && s.lang) || LANG(); return (s && s.ql && s.ql[l]) || {}; };
  // chapters done in part 1's six lines (the main act, vtown1, doesn't count)
  function count(s) {
    const q = qlOf(s), l = (s && s.lang) || LANG(); let n = 0;
    for (const k of P1) { const L = q[`${l}.${k}`]; if (L && L.ch) n += Object.keys(L.ch).length; }
    return n;
  }
  const testing = s => !!(VS(s) && VS(s).testGates);
  const mainDone = (s, n) => { const l = (s && s.lang) || LANG(), L = qlOf(s)[`${l}.vtown1`]; return !!(L && L.ch && L.ch[n]); };
  QLINE.GATES['v.arrive'] = { ok: s => testing(s) || !!(VS(s) && VS(s).arrived), en: 'you reach Vespera (a ticket at Alba’s station, after the ending)' };
  QLINE.GATES['v.app'] = { ok: s => testing(s) || mainDone(s, 2), en: 'the old guide’s offer (his chapter 2)' };
  const sk = k => ({ ok: s => testing(s) || count(s) >= k, en: `${k} chapters of Vespera’s other stories` });
  QLINE.GATES['v.s4'] = sk(4); QLINE.GATES['v.s10'] = sk(10);
  // the main act's chapter 4 is the town meeting the market's head calls: her notice (her line's chapter 5) comes first
  const headDone = s => { const l = (s && s.lang) || LANG(), L = qlOf(s)[`${l}.vhead`]; return !!(L && L.ch && L.ch[5]); };
  QLINE.GATES['v.meet'] = {
    ok: s => testing(s) || (count(s) >= 10 && headDone(s)),
    get en() { return `${LANG() === 'ja' ? 'Miura-san' : 'Director Luo'}’s meeting notice (her chapter 5), and 10 chapters of Vespera’s other stories`; },
  };
  QLINE.GATES['v.s18'] = sk(18);

  // ------------------------------------------------------------ the test drivers: QLINE._.t.setup(line, n) opens the town's gates too
  function testOpen(s) { s.ves = s.ves || {}; s.ves.arrived = true; s.ves.testGates = true; }
  try {
    const T = QLINE._ && QLINE._.t, s0 = T && T.setup;
    if (s0 && !s0._ves) {
      T.setup = function (lineId, n) {
        const line = QLINE.line(lineId), g = G();
        if (line && QLINE.HOSTS[line.host] && QLINE.HOSTS[line.host].vespera && g && g.state) testOpen(g.state);
        const r = s0.apply(this, arguments);
        return line && QLINE.HOSTS[line.host] && QLINE.HOSTS[line.host].vespera ? QLINE.status(lineId, n).k : r;
      };
      T.setup._ves = true;
    }
  } catch (e) { console.error('[vesq] test hook', e); }

  // ------------------------------------------------------------ the guide's flag (the main act's keepsake): a faded red pennant with a carp,
  // on a bamboo pole
  if (typeof ICONS !== 'undefined' && ICONS.add && !ICONS.keys.includes('guideflag')) ICONS.add('guideflag', (c, p, h) => {
    h.shape(c, p, h.rr(-27, -38, 6, 76, 3), '#c9a25a');
    h.shape(c, p, h.poly([[-21, -36], [32, -28], [22, -14], [32, 0], [-21, 6]]), '#c9574a');
    if (p) {
      h.shape(c, 1, h.ell(1, -15, 11, 6), '#f2c14e', 1.5);
      h.shape(c, 1, h.poly([[11, -15], [19, -21], [19, -9]]), '#f2c14e', 1.5);
      h.dot(c, -5, -16, 1.8, h.INK);
    }
  });
  // the cook's keepsakes (vcook chapter 5): zh his father's jianbing spatula, worn thin; ja his father's takoyaki pick, a ball on its tip
  if (typeof ICONS !== 'undefined' && ICONS.add && !ICONS.keys.includes('spatula')) ICONS.add('spatula', (c, p, h) => {
    c.save(); c.rotate(-0.55);
    h.shape(c, p, h.rr(-5, 4, 10, 34, 4), '#b07a48');
    h.shape(c, p, h.rr(-2.5, -8, 5, 14, 1.5), '#8f96a3');
    h.shape(c, p, h.poly([[-22, -38], [22, -38], [17, -7], [-17, -7]]), '#c9ced8');
    if (p) { c.beginPath(); c.moveTo(-14, -31); c.lineTo(12, -31); c.lineWidth = 1.6; c.strokeStyle = 'rgba(43,34,53,0.35)'; c.stroke(); h.dot(c, 0, 26, 2.4, h.INK); }
    c.restore();
  });
  if (typeof ICONS !== 'undefined' && ICONS.add && !ICONS.keys.includes('takopick')) ICONS.add('takopick', (c, p, h) => {
    c.save(); c.rotate(0.5);
    h.shape(c, p, h.rr(-5, 6, 10, 30, 4), '#b07a48');
    h.shape(c, p, h.poly([[-1.8, 7], [1.8, 7], [0.6, -24], [-0.6, -24]]), '#9aa0ad', 1.6);
    h.shape(c, p, h.ell(0, -26, 14, 13), '#c98a4a');
    if (p) {
      h.shape(c, 1, h.poly([[-11, -31], [-4, -36], [3, -31], [10, -35], [12, -29], [4, -26], [-3, -29], [-10, -25]]), '#5b3a22', 1.2);
      for (const [x, y] of [[-6, -20], [3, -18], [8, -23], [-2, -24]]) h.dot(c, x, y, 1.6, '#4c9a40');
    }
    c.restore();
  });

  return { P1, SPOTS, HOME, count, testOpen, OFFICE };
})();
