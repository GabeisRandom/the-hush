'use strict';
// Vespera's people as quest-line hosts (DESIGN.md §21.35 wave 4, W-B; the story bible is catchup/vespera_bible.md). Their lines are
// ordinary QLINE data (js/ql/<lang>_v*.js); this file only tells QLINE who they are, where they stand and when their chapters open.
// zh / ja games only, like every line: es / pt / de never meet anyone here.
//   QLINE.HOSTS['v.…']   one host per person, in both languages, each with its own names (the town is the same, the cast is localized)
//   QLINE.GATES['v.…']   v.arrive (you're in Vespera) · v.app (the main act's chapter 2: you're the guide's apprentice) · v.s4 / v.s10 /
//                        v.s18 (that many chapters done in part 1's six lines) — the main act's chapters 3 and 5 wait on them ·
//                        v.meet (10, and the market head's chapter 5: her notice calls the town meeting, the main act's chapter 4)
//                        part 2 (W-B2, «Workshops and the water stage»; the bible's §10): v.p2 (main act 1's chapter 5: part 1's story is
//                        over) · v.craft (main act 2's chapter 2: part 2's six lines open) · v.t4 / v.t18 (that many chapters done
//                        in part 2's six lines) · v.dress (10, and the stage master's chapter 5: the cast is complete, main act 2's chapter 4)
//                        part 3 (W-B3, «The Dragon Gate»; the bible's §11): v.p3 (main act 2's chapter 5: part 2's story is over) · v.hill
//                        (main act 3's chapter 2, the keeper's keys: part 3's six lines open) · v.r4 (4 chapters done in part 3's six lines) ·
//                        v.deep (10, with the keeper's and the engineer's chapter 3 and the mayor's chapter 2: the great carp, main act 3's
//                        chapter 4) · v.river (main act 3's chapter 4: the river is up) · v.fest (18, with the captain's chapter 4 and the
//                        mayor's chapter 5: the festival, main act 3's chapter 5) · v.festday (main act 3's chapter 5: the festival's second day)
//   VESQ.count(s)        part 1's line chapters done · VESQ.P1 the six lines' names · VESQ.count2(s) / P2 and count3(s) / P3 the same for
//                        parts 2 and 3
//   VESQ.testOpen(s)     every gate open (test drivers)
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
  // ------------------------------------------------------------ part 2, «Workshops and the water stage» (W-B2): the craft street, the water stage
  // and the teahouse (the guide's second act is zh.vtown2 / ja.vtown2, his own host)
  host('v.lantern', { names: { zh: 'Master Bian', ja: 'Sōsuke-san' }, name: { zh: '[卞|Biàn] [师傅|shī fu]', ja: '[宗助|そうすけ] さん' }, seal: { zh: '灯', ja: '灯' }, where: 'at the lantern workshop on Vespera’s craft street' });
  host('v.boat', { names: { zh: 'Sister Cen', ja: 'Nagisa-san' }, name: { zh: '[岑|Cén] [姐|jiě]', ja: '[渚|なぎさ] さん' }, seal: { zh: '木', ja: '木' }, where: 'at the boatyard at the end of Vespera’s craft street' });
  host('v.stage', { names: { zh: 'Teacher Xian', ja: 'Tsuruta-san' }, name: { zh: '[冼|Xiǎn] [老师|lǎo shī]', ja: '[鶴田|つるた] さん' }, seal: { zh: '戏', ja: '舞' }, where: 'on the water stage in Vespera’s old town' });
  host('v.music', { names: { zh: 'A-Qin', ja: 'Hibiki' }, name: { zh: '[阿琴|Ā qín]', ja: '[響|ひびき]' }, seal: { zh: '琴', ja: '楽' }, where: 'in the music room on Vespera’s craft street' });
  host('v.tea', { names: { zh: 'Granny Qi', ja: 'Yae-san' }, name: { zh: '[戚|Qī] [阿婆|ā pó]', ja: '[八重|やえ] さん' }, seal: { zh: '茶', ja: '茶' }, where: 'in the teahouse in Vespera’s old town' });
  host('v.herb', { names: { zh: 'Doctor Wen', ja: 'Dr. Hamano' }, name: { zh: '[闻|Wén] [大夫|dài fu]', ja: '[浜野|はまの] [先生|せんせい]' }, seal: { zh: '药', ja: '薬' }, where: 'at the herb shop on Vespera’s craft street' });
  // ------------------------------------------------------------ part 3, «The Dragon Gate» (W-B3): the hill, the tunnel and the festival (the guide's
  // third act is zh.vtown3 / ja.vtown3, his own host; the mayor is the teahouse line's, now a host of his own)
  host('v.keeper', { names: { zh: 'Old Zhuang', ja: 'Ishimaru-san' }, name: { zh: '[老|Lǎo] [庄|Zhuāng]', ja: '[石丸|いしまる] さん' }, seal: { zh: '门', ja: '門' }, where: 'at the keeper’s hut by the tunnel’s mouth, up the river path from Vespera’s old town' });
  host('v.eng', { names: { zh: 'Engineer Ji', ja: 'Nishina-san' }, name: { zh: '[季|Jì] [工|gōng]', ja: '[仁科|にしな] さん' }, seal: { zh: '测', ja: '測' }, where: 'at the tunnel’s mouth, up the river path from Vespera’s old town' });
  host('v.mayor', { names: { zh: 'Mayor Yan', ja: 'Mayor Ōkawa' }, name: { zh: '[晏|Yàn] [镇长|zhèn zhǎng]', ja: '[大川|おおかわ] [町長|ちょうちょう]' }, seal: { zh: '镇', ja: '町' }, where: 'at the town hall in Vespera’s old town' });
  host('v.reporter', { names: { zh: 'Reporter Bai', ja: 'Kanzaki-san' }, name: { zh: '[柏|Bǎi] [记者|jì zhě]', ja: '[神崎|かんざき] さん' }, seal: { zh: '报', ja: '記' }, where: 'on the old stone bridge in Vespera’s old town' });
  host('v.fisher', { names: { zh: 'Big Sister Ling', ja: 'Isobe-san' }, name: { zh: '[凌|Líng] [大姐|dà jiě]', ja: '[磯部|いそべ] さん' }, seal: { zh: '渔', ja: '網' }, where: 'on the fishers’ bank below the hill, up the river path from Vespera’s old town' });
  host('v.dragon', { names: { zh: 'A-Wu', ja: 'Kaito' }, name: { zh: '[阿武|Ā wǔ]', ja: '[海斗|かいと]' }, seal: { zh: '桨', ja: '櫂' }, where: 'at the dragon boat shed below the hill, up the river path from Vespera’s old town' });

  // ------------------------------------------------------------ the town's named spots (errands: go: { spot: 'market.stall', label }).
  // VES (ves_city.js) puts each one somewhere on its pad and answers QLINE.spots.at(name) with world coordinates; this list is what the
  // lines may use (QLINE._.check), and HOME is where each host stands.
  const SPOTS = [
    'station.platform', 'station.gate', 'station.map',
    'old.pier', 'old.bridge', 'old.stage', 'old.willow', 'old.well', 'old.innDoor', 'old.shrine', 'old.teahouse',
    'market.gate', 'market.stall', 'market.board', 'market.table', 'market.pier', 'market.lamp', 'market.bench',
    'inn.desk', 'inn.room', 'inn.kitchen', 'inn.yard',
    // part 2: the craft street (outdoors, on foot from the old town or by ferry) and the teahouse (indoors, through old.teahouse)
    'craft.gate', 'craft.lantern', 'craft.music', 'craft.herb', 'craft.boatyard', 'craft.slip', 'craft.bench', 'craft.rack', 'craft.pier',
    'tea.door', 'tea.counter', 'tea.table', 'tea.stage', 'tea.window', 'tea.garden',
    // part 3: the hill (outdoors, on foot from the old town; a ferry stop once the river is up), the tunnel (the dungeon, behind the iron
    // door at hill.mouth; lines may send you to tunnel.door and tunnel.sluice only), and the old town's town hall and festival lantern gate
    'hill.foot', 'hill.shed', 'hill.bank', 'hill.hut', 'hill.mouth', 'hill.lookout',
    'tunnel.door', 'tunnel.sluice', 'tunnel.gallery', 'tunnel.silt', 'tunnel.gate', 'tunnel.wheel',
    'old.hall', 'old.lanterngate',
  ];
  const HOME = {
    'v.guide': 'old.pier', 'v.kid': 'old.willow', 'v.inn': 'inn.desk', 'v.cook': 'market.stall', 'v.head': 'market.board', 'v.ferry': 'market.pier', 'v.stream': 'market.bench',
    'v.lantern': 'craft.lantern', 'v.boat': 'craft.boatyard', 'v.stage': 'old.stage', 'v.music': 'craft.music', 'v.tea': 'tea.counter', 'v.herb': 'craft.herb',
    'v.keeper': 'hill.hut', 'v.eng': 'hill.mouth', 'v.mayor': 'old.hall', 'v.reporter': 'old.bridge', 'v.fisher': 'hill.bank', 'v.dragon': 'hill.shed',
  };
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

  // ------------------------------------------------------------ part 2's gates (W-B2; the bible's §10.2), in the order main act 2 uses them
  const P2 = ['vlantern', 'vboat', 'vstage', 'vmusic', 'vtea', 'vherb'];
  // chapters done in part 2's six lines (the main act, vtown2, doesn't count)
  function count2(s) {
    const q = qlOf(s), l = (s && s.lang) || LANG(); let n = 0;
    for (const k of P2) { const L = q[`${l}.${k}`]; if (L && L.ch) n += Object.keys(L.ch).length; }
    return n;
  }
  const lineDone = (s, name, n) => { const l = (s && s.lang) || LANG(), L = qlOf(s)[`${l}.${name}`]; return !!(L && L.ch && L.ch[n]); };
  QLINE.GATES['v.p2'] = { ok: s => testing(s) || lineDone(s, 'vtown1', 5), en: 'the market’s big night (the old guide’s chapter 5 of «Vespera’s new guide»)' };
  QLINE.GATES['v.craft'] = { ok: s => testing(s) || lineDone(s, 'vtown2', 2), en: 'the old script (the old guide’s chapter 2 of «Workshops and the water stage»)' };
  const tk = k => ({ ok: s => testing(s) || count2(s) >= k, en: `${k} chapters of the craft street’s stories` });
  QLINE.GATES['v.t4'] = tk(4);
  // (the six lines run side by side, so a chapter that leans on another line's event waits for it; each gate's text names it)
  const who = (zh, ja) => (LANG() === 'ja' ? ja : zh);
  // the boatwright slips on the wet slipway in her chapter 2; the doctor's chapter 2 is the visit the evening after
  QLINE.GATES['v.sprain'] = { ok: s => testing(s) || lineDone(s, 'vboat', 2), get en() { return `${who('Sister Cen', 'Nagisa-san')}’s fall on the slipway (her chapter 2)`; } };
  // the stage master's read-through (his chapter 5) completes the cast: the band's first rehearsal with the whole cast (the
  // musician's chapter 5) comes after it
  QLINE.GATES['v.cast'] = { ok: s => testing(s) || lineDone(s, 'vstage', 5), get en() { return `${who('Teacher Xian', 'Tsuruta-san')}’s read-through (his chapter 5)`; } };
  // main act 2's chapter 4 is the dress rehearsal: the cast complete (the stage master's chapter 5), the carp float launched (the
  // boatwright's chapter 5) and the band's first rehearsal behind them (the musician's chapter 5)
  QLINE.GATES['v.dress'] = {
    ok: s => testing(s) || (count2(s) >= 10 && lineDone(s, 'vstage', 5) && lineDone(s, 'vboat', 5) && lineDone(s, 'vmusic', 5)),
    get en() { return `${who('Teacher Xian', 'Tsuruta-san')}’s read-through, ${who('Sister Cen', 'Nagisa-san')}’s launch and ${who('A-Qin', 'Hibiki')}’s first rehearsal (each one’s chapter 5)`; },
  };
  // main act 2's chapter 5 is the hundred carp lanterns: the lantern maker's carp lantern (his chapter 5) is their model
  QLINE.GATES['v.t18'] = {
    ok: s => testing(s) || (count2(s) >= 18 && lineDone(s, 'vlantern', 5)),
    get en() { return `18 chapters of the craft street’s stories, ${who('Master Bian', 'Sōsuke-san')}’s carp lantern among them (his chapter 5)`; },
  };

  // ------------------------------------------------------------ part 3's gates (W-B3; the bible's §11.2), in the order main act 3 and the lines use them
  const P3 = ['vkeeper', 'veng', 'vmayor', 'vreporter', 'vfisher', 'vdragon'];
  // chapters done in part 3's six lines (the main act, vtown3, doesn't count)
  function count3(s) {
    const q = qlOf(s), l = (s && s.lang) || LANG(); let n = 0;
    for (const k of P3) { const L = q[`${l}.${k}`]; if (L && L.ch) n += Object.keys(L.ch).length; }
    return n;
  }
  QLINE.GATES['v.p3'] = { ok: s => testing(s) || lineDone(s, 'vtown2', 5), en: 'the hundred carp lanterns (the old guide’s chapter 5 of «Workshops and the water stage»)' };
  QLINE.GATES['v.hill'] = { ok: s => testing(s) || lineDone(s, 'vtown3', 2), en: 'the keeper’s keys (the old guide’s chapter 2 of «The Dragon Gate»)' };
  QLINE.GATES['v.r4'] = { ok: s => testing(s) || count3(s) >= 4, en: '4 chapters of the Dragon Gate’s stories' };
  // main act 3's chapter 4 is the great carp: the keeper's storm night (his chapter 3; the murk's echoes are his words), the engineer's plan
  // (her chapter 3) and the mayor's safety rules (his chapter 2) come first
  QLINE.GATES['v.deep'] = {
    ok: s => testing(s) || (count3(s) >= 10 && lineDone(s, 'vkeeper', 3) && lineDone(s, 'veng', 3) && lineDone(s, 'vmayor', 2)),
    get en() { return `10 chapters of the Dragon Gate’s stories, with ${who('Old Zhuang', 'Ishimaru-san')}’s storm night and ${who('Engineer Ji', 'Nishina-san')}’s plan (each one’s chapter 3) and ${who('Mayor Yan', 'Mayor Ōkawa')}’s safety rules (his chapter 2)`; },
  };
  // the river is up (main act 3's chapter 4): the keeper's lantern, the engineer's report, the fisher's first catch and the team's first
  // training on the water wait for it
  QLINE.GATES['v.river'] = { ok: s => testing(s) || lineDone(s, 'vtown3', 4), en: 'the great carp set free and the river up (the old guide’s chapter 4 of «The Dragon Gate»)' };
  // main act 3's chapter 5 is the festival: the team has trained on the full river (the captain's chapter 4) and the mayor's speech is ready
  // (his chapter 5)
  QLINE.GATES['v.fest'] = {
    ok: s => testing(s) || (count3(s) >= 18 && lineDone(s, 'vdragon', 4) && lineDone(s, 'vmayor', 5)),
    get en() { return `18 chapters of the Dragon Gate’s stories, with ${who('A-Wu', 'Kaito')}’s first training on the river (his chapter 4) and ${who('Mayor Yan', 'Mayor Ōkawa')}’s speech (his chapter 5)`; },
  };
  // the festival's second day (after main act 3's chapter 5): the dragon boat race and the front page
  QLINE.GATES['v.festday'] = { ok: s => testing(s) || lineDone(s, 'vtown3', 5), en: 'the Dragon Gate Festival’s first night (the old guide’s chapter 5 of «The Dragon Gate»)' };

  // ------------------------------------------------------------ the test drivers: QLINE._.t.setup(line, n) opens the town's gates too
  // (arrived and rowed in together, as after a real first evening: arrived alone is a first evening cut short, which the guide takes up
  // again, ves_train.js; final polish, 2026-12-11)
  function testOpen(s) { s.ves = s.ves || {}; s.ves.arrived = true; s.ves.rowed = true; s.ves.testGates = true; }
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

  return { P1, P2, P3, SPOTS, HOME, count, count2, count3, testOpen, OFFICE };
})();
