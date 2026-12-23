'use strict';
// The full map: N (Settings: "Open the map"), or a click on the corner map. The user asked: "make a way to open the minimap
// and look around, lock areas we havent explored so no spoilers yk". So: the whole land on one big sheet, north up, that you
// drag (or W A S D / the arrows) to look around and zoom with the wheel (or + / −), with a button that finds you again.
// Only what you've explored is drawn: the rest is blank paper, with no names, marks or shapes under it. As you walk, the paper
// clears around you (a grid of 4-unit cells: everything within 34 units of where you've been, about what the corner map shows).
// A place's name shows once you've stood in it: in zh / ja its own name (CJK.md's Names tables, in the script mode) with its
// English meaning and name under it, «磨坊镇 · “Mill Town” · Molinar»; in es / pt / de the English name. On it: you, Mimo, the
// quest pins (QUESTS.marks: the tracked goal, the listener's rumor pin, the compass's target) and, where you've been, the
// places the corner map marks (doors, shops, the modules' places, the time cracks). While it's open the world waits (main.js
// frame stops there: nothing moves, no story input). Like the corner map, it's a guide, not a teleporter.
//
//   WORLDMAP.frame(dt, game)   main.js, every explore frame: true while the map is open (the frame stops there); otherwise it
//                              clears the paper around you, four times a second (nothing else while it's shut)
//   WORLDMAP.open() · close() · isOpen · explored(x, z) · stats()   (and _view(x, z, zoom), _reset() for tests)
// Indoors it shows the outside around the door you came in by; in a room with a map of its own (Meridiana, Vespera:
// room.ownMap()) that map, whole. In another world (time.js) the same sheet: those worlds are the same land, so one grid.
// Save: state.wmap { v, c, x0, z0, w, h, r, a } (the grid as runs of shut and explored cells, base 36; a: the areas you've stood
// in, whose names show). A save from before the map starts with what its flags say it's been through: the areas it reached (all
// of each you can walk), and the roads between.

const WORLDMAP = (() => {
  const CELL = 4;                         // the explored grid: 4 × 4 units a cell
  const REVEAL = 34;                      // the paper clears this far around you
  const FK = 1.5;                         // the fog's picture: px per unit (drawn soft, so it needn't be sharp)
  const FPAD = 8;                         // paper cells past the grid's edge
  const ZMAX = 7, ZDEF = 2.6, ZSTEP = 1.3;     // zoom (CSS px per unit): the most, where it first opens, a + / − step
  const TIER2 = 2.1;                      // the roads' and corners' names show from this zoom in
  const DOORS = 3.2;                      // the doors from this zoom in
  const SHEET = [236, 225, 199], EDGE = [168, 126, 84], SHEET_CSS = 'rgb(236,225,199)';
  const INK = '#2b2235', TAU = Math.PI * 2;

  // ---------------------------------------------------------------- the places' names
  // t: 0 towns (placed first), 1 regions, 2 roads and corners (shown closer in). zh / ja: CJK.md's Names tables where they have the place,
  // the rest made from words the game already uses; gz / gj: the English meaning, where it isn't just the English name.
  // The English name is the area's own (minimap.js AREAS, the region modules' areaAt).
  const NAMES = {
    station: { t: 2, zh: '[终点站|zhōng diǎn zhàn]', ja: '[終点|しゅうてん]' },
    forest: { t: 1, zh: '[安静|ān jìng] [的|de] [森林|sēn lín]', ja: '[静|しず]か な [森|もり]' },
    road: { t: 2, zh: '[老路|lǎo lù]', ja: '[古|ふる]い [道|みち]' },
    alba: { t: 0, zh: '[阿尔巴|Ā ěr bā]', ja: 'アルバ' },
    maze: { t: 2, zh: '[玉米|yù mǐ] [迷宫|mí gōng]', ja: 'トウモロコシ [迷路|めいろ]' },
    field: { t: 1, zh: '[东边|dōng biān] [的|de] [田野|tián yě]', ja: '[東|ひがし] の [野原|のはら]' },
    hills: { t: 1, zh: '[风车|fēng chē] [山坡|shān pō]', ja: '[風車|ふうしゃ] の [丘|おか]' },
    molinar: { t: 0, zh: '[磨坊镇|Mò fáng zhèn]', gz: 'Mill Town', ja: 'モリナール' },
    reeds: { t: 1, zh: '[芦苇|lú wěi] [草地|cǎo dì]', ja: '[葦原|あしはら]' },
    remanso: { t: 0, zh: '[静水村|Jìng shuǐ cūn]', gz: 'Still Water Village', ja: 'レマンソ' },
    lake: { t: 1, zh: '[镜湖|Jìng hú]', ja: '[鏡湖|かがみこ]' },
    isle: { t: 2, zh: '[灯塔岛|Dēng tǎ dǎo]', ja: '[灯台島|とうだいじま]' },
    oldquarter: { t: 1, zh: '[老城区|lǎo chéng qū]', ja: '[旧市街|きゅうしがい]' },
    brickroad: { t: 2, zh: '[砖|zhuān] [路|lù]', ja: 'レンガ [道|みち]' },
    cemetery: { t: 1, zh: '[墓地|mù dì]', ja: '[墓地|ぼち]' },
    quarryroad: { t: 2, zh: '[采石场|cǎi shí chǎng] [路|lù]', ja: '[採石場|さいせきじょう] への [道|みち]' },
    minecamp: { t: 1, zh: '[矿工|kuàng gōng] [营地|yíng dì]', ja: '[鉱夫|こうふ] の キャンプ' },
    frostpass: { t: 2, zh: '[霜峰|Shuāng fēng] [山口|shān kǒu]', ja: '[霜|しも] の [峠|とうげ]' },
    escarcha: { t: 0, zh: '[霜村|Shuāng cūn]', gz: 'Frost Village', ja: 'エスカルチャ' },
    icetower: { t: 2, zh: '[冰钟楼|Bīng zhōng lóu]', ja: '[氷|こおり] の [時計塔|とけいとう]' },
    gardenroad: { t: 2, zh: '[花园|huā yuán] [路|lù]', ja: '[花園|はなぞの] への [道|みち]' },
    gardens: { t: 1, zh: '[花园谷|Huā yuán gǔ]', gz: 'Garden Valley', ja: '[花園|はなぞの]', gj: 'Flower Garden' },
    brisaroad: { t: 2, zh: '[微风|wēi fēng] [路|lù]', gz: 'Breeze Road', ja: 'ブリサ [港|こう] への [道|みち]' },
    portbrisa: { t: 0, zh: '[微风港|Wēi fēng gǎng]', gz: 'Breeze Harbor', ja: 'ブリサ [港|こう]' },
    seafort: { t: 2, zh: '[海上|hǎi shàng] [城堡|chéng bǎo]', ja: '[海|うみ] の [砦|とりで]' },
    marshroad: { t: 2, zh: '[北路|běi lù]', ja: '[北|きた] の [道|みち]' },
    graymarsh: { t: 1, zh: '[灰色|huī sè] [沼泽|zhǎo zé]', ja: '[灰色|はいいろ] の [沼|ぬま]' },
    candil: { t: 0, zh: '[灯村|Dēng cūn]', gz: 'Lamp Village', ja: 'カンディル' },
    chapel: { t: 2, zh: '[沉没|chén mò] [的|de] [教堂|jiào táng]', ja: '[沈|しず]んだ [礼拝堂|れいはいどう]' },
    oldtower: { t: 1, zh: '[古塔|gǔ tǎ]', ja: '[古|ふる]い [塔|とう]' },
    ruins: { t: 1, zh: '[沉没|chén mò] [的|de] [遗迹|yí jì]', ja: '[沈|しず]んだ [遺跡|いせき]' },
    ruinscove: { t: 2, zh: '[沉没|chén mò] [的|de] [海湾|hǎi wān]', ja: '[沈|しず]んだ [入江|いりえ]' },
    ruinscamp: { t: 2, zh: '[挖掘|wā jué] [营地|yíng dì]', ja: '[発掘|はっくつ] キャンプ' },
    ruinsold: { t: 2, zh: '[老城|lǎo chéng]', ja: '[古|ふる]い [町|まち]' },
    ruinscourt: { t: 2, zh: '[沉没|chén mò] [的|de] [神庙|shén miào]', ja: '[沈|しず]んだ [神殿|しんでん]' },
  };

  // ---------------------------------------------------------------- small helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const snd = k => { try { Sound.play(k); } catch (e) { /* (no audio yet) */ } };
  const lang = () => (G && G.state && G.state.lang) || 'es';
  const isC = () => lang() === 'zh' || lang() === 'ja';
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = true; console.warn('[worldmap] ' + k, e); };
  const bodyHas = c => document.body.classList.contains(c);
  const art = () => (typeof MINIMAP !== 'undefined' && MINIMAP.art) || null;

  // ---------------------------------------------------------------- the explored grid
  let G = null, grid = null, gridState = null, ver = 0, dirty = false, savedAt = 0, lastCell = -1, tickT = 0, lastOut = null;
  let visited = new Set();       // the areas you've stood in (their names show; the corner map's tab named them then)
  let GX0 = 0, GZ0 = 0, GW = 0, GH = 0, LB = null;
  function geom() {
    const L = WORLD.L;
    GX0 = Math.floor(L.minX / CELL) * CELL; GZ0 = Math.floor(L.minZ / CELL) * CELL;
    GW = Math.ceil((L.maxX - GX0) / CELL) + 1; GH = Math.ceil((L.maxZ - GZ0) / CELL) + 1;
    const h = CELL / 2;      // (only cells wholly on the land clear: past its edge there's nothing to see)
    LB = { x0: L.minX + h, x1: L.maxX - h, z0: L.minZ + h, z1: L.maxZ - h };
  }
  const cellOf = (x, z) => { const i = Math.floor((x - GX0) / CELL), j = Math.floor((z - GZ0) / CELL); return i >= 0 && j >= 0 && i < GW && j < GH ? j * GW + i : -1; };
  const explored = (x, z) => { if (!grid) return false; const k = cellOf(x, z); return k >= 0 && !!grid[k]; };
  // clear the paper within r of a spot
  function reveal(x, z, r = REVEAL) {
    if (!grid) return 0;
    const i0 = Math.max(0, Math.floor((x - r - GX0) / CELL)), i1 = Math.min(GW - 1, Math.floor((x + r - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((z - r - GZ0) / CELL)), j1 = Math.min(GH - 1, Math.floor((z + r - GZ0) / CELL));
    let n = 0;
    const r2 = r * r;
    for (let j = j0; j <= j1; j++) {
      const cz = GZ0 + (j + 0.5) * CELL, dz = cz - z;
      if (cz < LB.z0 || cz > LB.z1) continue;
      for (let i = i0; i <= i1; i++) {
        const cx = GX0 + (i + 0.5) * CELL, dx = cx - x, k = j * GW + i;
        if (!grid[k] && cx >= LB.x0 && cx <= LB.x1 && dx * dx + dz * dz <= r2) { grid[k] = 1; n++; }
      }
    }
    if (n) { ver++; dirty = true; }
    return n;
  }
  // the save's part: runs of shut and explored cells, shut first, in base 36
  function encode() {
    const out = [];
    let cur = 0, n = 0;
    for (let k = 0; k < grid.length; k++) { const v = grid[k] ? 1 : 0; if (v === cur) n++; else { out.push(n.toString(36)); cur = v; n = 1; } }
    out.push(n.toString(36));
    return { v: 1, c: CELL, x0: GX0, z0: GZ0, w: GW, h: GH, r: out.join('.'), a: [...visited] };
  }
  function decode(o) {
    if (!o || typeof o.r !== 'string' || !(o.w > 0) || !(o.h > 0)) return null;
    const tot = o.w * o.h, src = new Uint8Array(tot);
    let k = 0, v = 0;
    for (const s of o.r.split('.')) { const n = parseInt(s, 36) || 0; if (v) src.fill(1, k, Math.min(tot, k + n)); k += n; v ^= 1; if (k >= tot) break; }
    const c0 = o.c || CELL;
    if (o.w === GW && o.h === GH && o.x0 === GX0 && o.z0 === GZ0 && c0 === CELL) return src;
    // (saved with other bounds or cells, once the land grows: each cell takes what was under its middle)
    const g = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const oi = Math.floor((GX0 + (i + 0.5) * CELL - o.x0) / c0), oj = Math.floor((GZ0 + (j + 0.5) * CELL - o.z0) / c0);
      if (oi >= 0 && oj >= 0 && oi < o.w && oj < o.h && src[oj * o.w + oi]) g[j * GW + i] = 1;
    }
    return g;
  }
  function flush() { if (grid && gridState && dirty) { gridState.wmap = encode(); dirty = false; savedAt = performance.now(); } }
  // the grid of the save that's playing (a load swaps the state object: then its own grid, or one made for it)
  const PROGRESS = ['guide', 'escorted', 'rosa', 'boss', 'ch1', 'molinar', 'remanso', 'marina', 'quarry', 'gardens', 'peaks', 'port', 'marsh', 'ruins'];
  function sync() {
    const st = G && G.state;
    if (!st || typeof WORLD === 'undefined' || !WORLD.L) return false;
    if (st === gridState && grid) return true;
    gridState = st; geom(); ver++; lastCell = -1; lastOut = null; fogVer = -1;
    try { grid = decode(st.wmap); } catch (e) { warnOnce('decode', e); grid = null; }
    visited = new Set(grid && Array.isArray(st.wmap.a) ? st.wmap.a.filter(a => typeof a === 'string') : []);
    if (!grid) {
      grid = new Uint8Array(GW * GH);
      const old = (st.time || 0) > 300 || (st.cleared || []).length > 0 || PROGRESS.some(k => st.flags && st.flags[k]);
      if (old) { try { seedOld(st); } catch (e) { warnOnce('seed', e); } }
      dirty = true; flush();
    }
    return true;
  }

  // ---------------------------------------------------------------- an old save: what its flags say it's been through
  function seedOld(st) {
    const f = st.flags || {}, L = WORLD.L, any = (...k) => k.some(x => !!f[x]);
    const areas = new Set(), lines = [], spots = [], boxes = [], been = (...a) => a.forEach(x => visited.add(x));
    const path = L.path || [], east = L.eastRoad || [];
    if (f.hatched) {           // the forest: its path, the trails and clearings, the station
      lines.push(path.filter(p => p[1] > -40));
      for (const t of (L.trails || []).concat(L.links || [])) lines.push(t);
      for (const c of L.clearings || []) spots.push([c.x, c.z]);
      if (L.station) spots.push([(L.station.x0 + L.station.x1) / 2, L.station.z0]);
      been('station', 'forest');
    }
    if (any('guide', 'escorted', 'rosa')) { lines.push(path); areas.add('alba'); been('road'); }
    if ((st.cleared || []).length || any('rep_field', 'boss', 'ch1') || (f.lessons || 0) >= 2) { if (L.field) boxes.push(L.field); lines.push(east.filter(p => p[0] <= 92)); been('field'); }
    if (any('farmerSeen', 'boulder', 'molinar', 'ciro')) { if (L.hills) boxes.push(L.hills); lines.push(east.filter(p => p[0] >= 80)); been('hills'); }
    if (any('molinar', 'ciro', 'millFree')) areas.add('molinar');
    if (any('remanso', 'marina', 'askedMarina')) { areas.add('remanso'); lines.push(L.westRoad || []); if (L.crossing) spots.push([L.crossing.x, L.crossing.z]); been('reeds', 'lake'); }
    if (any('isleLanded', 'lakeFree') && L.island && L.remanso) { areas.add('isle'); lines.push([[(L.remanso.x0 + L.remanso.x1) / 2, (L.remanso.z0 + L.remanso.z1) / 2], [L.island.x, L.island.z]]); }
    if (any('quarry')) { areas.add('quarryroad'); areas.add('minecamp'); lines.push(L.quarryRoad || []); }
    const cem = (st.cemetery && st.cemetery.seen) || {};          // (cemetery.js: what you've walked into up there)
    if (any('quarry', 'marsh', 'pocketWatch') || cem.quarter) { areas.add('oldquarter'); areas.add('brickroad'); }
    if (any('pocketWatch') || cem.cemetery) areas.add('cemetery');
    if (any('gardens', 'gardenGate', 'gardensFree')) { areas.add('gardenroad'); areas.add('gardens'); }
    if (any('peaks', 'peaksFree')) { areas.add('frostpass'); areas.add('escarcha'); }
    if (any('peaksFree')) areas.add('icetower');
    if (any('port', 'portGate', 'portRoad', 'portFree')) { areas.add('brisaroad'); areas.add('portbrisa'); }
    if (any('fortLanded', 'portFree')) areas.add('seafort');
    if (any('marsh', 'candil', 'marshFree')) { areas.add('marshroad'); areas.add('graymarsh'); areas.add('candil'); }
    if (any('marshFree')) areas.add('chapel');
    if (any('towerLost', 'towerHealed', 'marshFree')) areas.add('oldtower');
    if (any('ruins', 'ruinsFree')) ['ruins', 'ruinscamp', 'ruinscove', 'ruinsold'].forEach(a => areas.add(a));
    if (any('ruinsDoor', 'ruinsFree')) areas.add('ruinscourt');
    if (any('goldenKernel', 'hat')) areas.add('maze');
    for (const ln of lines) {
      for (let i = 0; i < ln.length; i++) {
        const a = ln[i], b = ln[i + 1] || a, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
        for (let s = 0; s < n; s++) reveal(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n);
      }
    }
    for (const [x, z] of spots) reveal(x, z);
    for (const B of boxes) for (let z = B.z1; z <= B.z0; z += 8) for (let x = B.x0; x <= B.x1; x += 8) reveal(x, z, 14);
    areas.forEach(a => visited.add(a));
    if (areas.size) {
      const A = areaGrid();
      for (let q = 0; q < A.ids.length; q++) if (areas.has(A.ids[q])) for (const k of A.cells[q]) reveal(GX0 + (k % GW + 0.5) * CELL, GZ0 + ((k / GW | 0) + 0.5) * CELL, 10);
    }
  }

  // ---------------------------------------------------------------- the areas (today's), where their names go
  // Every cell you can walk, by area (MINIMAP.areaAt, today's whatever world you're in); each area's name goes on the cell
  // farthest inside it (a distance to the nearest other area, two passes), or on a town's middle. Worked out on the first
  // open (a tenth of a second), again after ten minutes (a region that opens can add areas).
  let AG = null;
  function areaGrid() {
    if (AG && AG.w === GW && AG.h === GH && performance.now() - AG.t < 600000) return AG;
    const t0 = performance.now(), n = GW * GH, lab = new Int16Array(n).fill(-1), ids = [], names = [], idx = {}, L = WORLD.L, isle = L.island;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = GX0 + (i + 0.5) * CELL, z = GZ0 + (j + 0.5) * CELL;
      const nearIsle = isle && Math.hypot(x - isle.x, z - isle.z) < (isle.r || 9) + 6;
      if (!nearIsle && WORLD.playDist(x, z) > 1.5) continue;
      let a = null;
      try { a = MINIMAP.areaAt(x, z, true); } catch (e) { warnOnce('areaAt', e); }
      if (!a || !a.id) continue;
      let q = idx[a.id];
      if (q === undefined) { q = idx[a.id] = ids.length; ids.push(a.id); names.push(a.name || a.id); }
      lab[j * GW + i] = q;
    }
    const D = new Float32Array(n);
    for (let k = 0; k < n; k++) D[k] = lab[k] < 0 ? 0 : 1e6;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, l = lab[k];
      if (l >= 0 && (i === 0 || j === 0 || i === GW - 1 || j === GH - 1 || lab[k - 1] !== l || lab[k + 1] !== l || lab[k - GW] !== l || lab[k + GW] !== l)) D[k] = 1;
    }
    const R2 = Math.SQRT2;
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { const k = j * GW + i; if (D[k] > 1) D[k] = Math.min(D[k], D[k - 1] + 1, D[k - GW] + 1, D[k - GW - 1] + R2, D[k - GW + 1] + R2); }
    for (let j = GH - 2; j > 0; j--) for (let i = GW - 2; i > 0; i--) { const k = j * GW + i; if (D[k] > 1) D[k] = Math.min(D[k], D[k + 1] + 1, D[k + GW] + 1, D[k + GW + 1] + R2, D[k + GW - 1] + R2); }
    const cells = ids.map(() => []), sx = ids.map(() => 0), sz = ids.map(() => 0);
    for (let k = 0; k < n; k++) { const q = lab[k]; if (q >= 0) { cells[q].push(k); sx[q] += k % GW; sz[q] += k / GW | 0; } }
    const anchor = ids.map((id, q) => {
      const cs = cells[q], ci = sx[q] / cs.length, cj = sz[q] / cs.length;
      let best = cs[0], bv = -Infinity;
      for (const k of cs) { const v = D[k] - 0.03 * Math.hypot(k % GW - ci, (k / GW | 0) - cj); if (v > bv) { bv = v; best = k; } }
      return best;
    });
    // (a town's or a lake's name on its middle)
    const fix = { alba: L.town, molinar: L.molinar, lake: L.lake, isle, remanso: L.remanso && { x: (L.remanso.x0 + L.remanso.x1) / 2, z: (L.remanso.z0 + L.remanso.z1) / 2 },
      station: L.station && { x: (L.station.x0 + L.station.x1) / 2, z: (L.station.z0 + L.station.z1) / 2 + 4 } };
    for (const id in fix) { const q = idx[id], p = fix[id]; if (q !== undefined && p) { const k = cellOf(p.x, p.z); if (k >= 0) anchor[q] = k; } }
    const total = cells.reduce((s, c) => s + c.length, 0);
    stat.area = +(performance.now() - t0).toFixed(1);
    return (AG = { w: GW, h: GH, t: performance.now(), lab, ids, names, cells, anchor, total });
  }
  // where each found place's name goes now (a place you've stood in): on its spot if that's been explored, else in the middle
  // of the part you've seen
  let spots = null, spotsVer = -1;
  function nameSpots() {
    if (spots && spotsVer === ver) return spots;
    const A = areaGrid(), out = [];
    for (let q = 0; q < A.ids.length; q++) {
      if (!visited.has(A.ids[q])) continue;
      const cs = A.cells[q];
      let k = A.anchor[q];
      if (!grid[k]) {
        let n = 0, si = 0, sj = 0;
        for (const c of cs) if (grid[c]) { n++; si += c % GW; sj += c / GW | 0; }
        if (!n) continue;
        si /= n; sj /= n;
        let bd = Infinity;
        for (const c of cs) if (grid[c]) { const d = (c % GW - si) ** 2 + ((c / GW | 0) - sj) ** 2; if (d < bd) { bd = d; k = c; } }
      }
      const N = NAMES[A.ids[q]];
      out.push({ id: A.ids[q], en: A.names[q], t: N ? N.t : 2, x: GX0 + (k % GW + 0.5) * CELL, z: GZ0 + ((k / GW | 0) + 0.5) * CELL });
    }
    out.sort((a, b) => a.t - b.t);
    spotsVer = ver;
    return (spots = out);
  }
  function exploredPct() {
    const A = areaGrid();
    let n = 0;
    for (const cs of A.cells) for (const k of cs) if (grid[k]) n++;
    return A.total ? Math.round(n / A.total * 100) : 0;
  }

  // ---------------------------------------------------------------- names, as the language shows them
  const bare = s => String(s || '').replace(/^the\s+/i, '');
  // → { big, small } HTML: the name in the language (zh / ja, in the script mode), and its English meaning and name
  function nameHTML(id, en) {
    const N = NAMES[id], l = lang();
    if (!N || !isC() || typeof CJK === 'undefined' || !N[l]) return { big: esc(bare(en)), small: '' };
    let big = '';
    try { big = CJK.html(N[l], { lang: l }); } catch (e) { warnOnce('name', e); big = esc(bare(en)); }
    const mean = l === 'zh' ? N.gz : N.gj;
    return { big, small: (mean ? `“${esc(mean)}” · ` : '') + esc(bare(en)) };
  }

  // a district of Meridiana or Vespera ('mer-centro', 'ves-old'): its stop and the city, in the language and the mode (zh / ja;
  // their rooms' own names are plain text), with the English under them
  function cityName(id) {
    const m = /^(mer|ves)-(.+)$/.exec(id || ''), l = lang();
    if (!m || !isC() || typeof CJK === 'undefined') return null;
    const X = m[1] === 'mer' ? (typeof MERTXT !== 'undefined' ? MERTXT : null) : (typeof VESTXT !== 'undefined' ? VESTXT : null);
    const S = X && X.STOPS && X.STOPS[m[2]], C = X && X.NAMES && X.NAMES[m[1] === 'mer' ? 'city' : 'town'];
    if (!S || !S[l] || !C || !C[l]) return null;
    return { big: CJK.html(S[l], { lang: l }) + ' · ' + CJK.html(C[l], { lang: l }), small: esc(`${S.en || ''} · ${C.en || ''}`) };
  }

  // ---------------------------------------------------------------- where you are
  // → 'out' (outdoors: today, or another world), 'own' (a room with a map of its own), 'inside' (any other room)
  function where() {
    const rm = typeof G.indoorMod === 'function' ? G.indoorMod() : null;
    if (rm && typeof rm.ownMap === 'function' && rm.ownMap()) return { k: 'own', rm };
    const world = !rm || (typeof PAST !== 'undefined' && rm === PAST) || (typeof FUTURE !== 'undefined' && rm === FUTURE) || (typeof TIME !== 'undefined' && rm === TIME);
    const inside = !world || (typeof MILL !== 'undefined' && !!(MILL && MILL.inside)) || (typeof INTERIORS !== 'undefined' && !!(INTERIORS && INTERIORS.inside))
      || (typeof CORN !== 'undefined' && !!(CORN && CORN.inside));
    return inside ? { k: 'inside', rm } : { k: 'out' };
  }

  // ---------------------------------------------------------------- every frame (main.js), while it's shut: the paper clears
  function frame(dt, game) {
    if (!G && game) init(game);
    if (open) return true;
    if (!G || (tickT -= dt) > 0) return false;
    tickT = 0.25;
    try { tick(); } catch (e) { warnOnce('tick', e); }
    return false;
  }
  function tick() {
    if (bodyHas('on-title') || !sync()) return;
    const Y = G.sim && G.sim.you;
    if (!Y) return;
    if (where().k === 'out') {
      lastOut = { x: Y.x, z: Y.z, yaw: Y.yaw };
      const k = cellOf(Y.x, Y.z);
      if (k !== lastCell) {
        lastCell = k; reveal(Y.x, Y.z);
        let a = null; try { a = MINIMAP.areaAt(Y.x, Y.z, true); } catch (e) { warnOnce('areaAt', e); }
        if (a && a.id && !visited.has(a.id)) { visited.add(a.id); ver++; dirty = true; }
      }
    }
    if (dirty && performance.now() - savedAt > 1000) flush();
  }

  // ---------------------------------------------------------------- the sheet (built on the first open)
  let root = null, card = null, viewEl = null, cv = null, ctx = null, layer = null, lctx = null, labsEl = null, youEl = null, noteEl = null;
  let hereEl = null, pctEl = null, keysEl = null, closeKbd = null, mimoEl = null;
  let open = false, kind = 'out', room = null, need = false, raf = 0, drag = null, vw = 0, vh = 0, dpr = 1, places = null;
  const view = { x: 0, z: 0, s: ZDEF };
  const held = new Set();
  let fogCv = null, fogVer = -1, grainPat = null, labKey = '';
  const labs = {};
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 'wmap';
    root.innerHTML = '<div class="wm-card"><div class="wm-head"><div class="wm-title"><b>Map</b><span class="wm-here"></span></div><div class="wm-btns">'
      + '<button type="button" class="wm-me" title="Find yourself on the map (C)">◎ Me</button>'
      + '<button type="button" class="wm-in" title="Zoom in (+ or the wheel)">+</button>'
      + '<button type="button" class="wm-out" title="Zoom out (− or the wheel)">−</button>'
      + '<button type="button" class="wm-x" title="Close the map">✕ <kbd></kbd></button></div></div>'
      + '<div class="wm-view"><canvas></canvas><div class="wm-labs"></div><div class="wm-you"><i></i></div><div class="wm-north">N</div><div class="wm-note"></div></div>'
      + '<div class="wm-foot"><span class="wm-keys"></span><span class="wm-legend"><i class="lg-you">●</i>you <i class="lg-mimo">●</i><span class="wm-mimo">Mimo</span> '
      + '<i class="lg-main">★</i>quest <i class="lg-side">◆</i>side quest</span><span class="wm-pct"></span></div></div>';
    document.body.appendChild(root);
    card = root.firstChild;
    const q = c => root.getElementsByClassName(c)[0];
    viewEl = q('wm-view'); cv = viewEl.getElementsByTagName('canvas')[0]; ctx = cv.getContext('2d');
    labsEl = q('wm-labs'); youEl = q('wm-you'); noteEl = q('wm-note'); hereEl = q('wm-here'); pctEl = q('wm-pct'); keysEl = q('wm-keys'); mimoEl = q('wm-mimo');
    closeKbd = q('wm-x').getElementsByTagName('kbd')[0];
    layer = document.createElement('canvas'); lctx = layer.getContext('2d');
    const btn = (c, fn) => q(c).addEventListener('click', e => { e.currentTarget.blur(); snd('click'); fn(); });
    btn('wm-me', center); btn('wm-in', () => zoomAt(ZSTEP, vw / 2, vh / 2)); btn('wm-out', () => zoomAt(1 / ZSTEP, vw / 2, vh / 2)); btn('wm-x', closeMap);
    // (a click on the dimmed scene around the sheet closes it too)
    root.addEventListener('pointerdown', e => { if (e.target === root) { snd('click'); closeMap(); } });
    // drag to look around, the wheel zooms (round the pointer), a double click zooms in there
    viewEl.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      try { viewEl.setPointerCapture(e.pointerId); } catch (er) { /* */ }
      viewEl.classList.add('grab');
    });
    viewEl.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      view.x -= (e.clientX - drag.x) / view.s; view.z -= (e.clientY - drag.y) / view.s;
      drag.x = e.clientX; drag.y = e.clientY;
      clampView(); need = true;
    });
    const up = e => { if (drag && e.pointerId === drag.id) { drag = null; viewEl.classList.remove('grab'); } };
    viewEl.addEventListener('pointerup', up); viewEl.addEventListener('pointercancel', up);
    viewEl.addEventListener('wheel', e => { e.preventDefault(); const r = viewEl.getBoundingClientRect(); zoomAt(Math.pow(1.0016, -e.deltaY), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    viewEl.addEventListener('dblclick', e => { const r = viewEl.getBoundingClientRect(); zoomAt(1.6, e.clientX - r.left, e.clientY - r.top); });
    addEventListener('resize', () => { if (open) need = true; });
  }
  // the paper's grain (a tile, faint fibers and specks, and a surveyor's grid line), moved with the map
  function grain() {
    if (grainPat) return grainPat;
    const T = 128, t = document.createElement('canvas'); t.width = t.height = T;
    const c = t.getContext('2d'), img = c.createImageData(T, T), d = img.data;
    let seed = 20261223;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let o = 0; o < d.length; o += 4) { const n = rnd(), dark = n < 0.5; d[o] = d[o + 1] = d[o + 2] = dark ? 96 : 255; d[o + 3] = Math.round(Math.abs(n - 0.5) * 2 * 26); }
    c.putImageData(img, 0, 0);
    c.strokeStyle = 'rgba(120,92,60,0.06)'; c.lineWidth = 1;
    for (let i = 0; i < 18; i++) { const x = rnd() * T, y = rnd() * T, a = rnd() * TAU, l = 6 + rnd() * 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    c.strokeStyle = 'rgba(110,84,56,0.10)'; c.beginPath(); c.moveTo(0.5, 0); c.lineTo(0.5, T); c.moveTo(0, 0.5); c.lineTo(T, 0.5); c.stroke();
    grainPat = ctx.createPattern(t, 'repeat');
    return grainPat;
  }
  // The fog's picture (when the grid changed since the last one): the explored cells, blurred (a small gaussian on the grid
  // itself, quick), then each px of the picture reads that smoothly: paper where it's unexplored, clear where you've been, and
  // a burnt-brown edge between, like the edge of a map still being drawn. (No canvas filter and no reading pixels back: both
  // are slow, and slower still on a graphics card.)
  const BLUR = [0.06, 0.24, 0.4, 0.24, 0.06];
  function buildFog() {
    if (fogCv && fogVer === ver) return;
    const t0 = performance.now(), P = FPAD, mw = GW + 2 * P, mh = GH + 2 * P;
    let F = new Float32Array(mw * mh), T = new Float32Array(mw * mh);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (grid[j * GW + i]) F[(j + P) * mw + i + P] = 1;
    for (let pass = 0; pass < 2; pass++) {            // (twice over: about a cell and a half of soft edge)
      for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { let v = 0; for (let t = -2; t <= 2; t++) { const x = i + t; if (x >= 0 && x < mw) v += F[j * mw + x] * BLUR[t + 2]; } T[j * mw + i] = v; }
      for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { let v = 0; for (let t = -2; t <= 2; t++) { const y = j + t; if (y >= 0 && y < mh) v += T[y * mw + i] * BLUR[t + 2]; } F[j * mw + i] = v; }
    }
    const sc = CELL * FK, fw = Math.round(mw * sc), fh = Math.round(mh * sc);
    if (!fogCv) fogCv = document.createElement('canvas');
    if (fogCv.width !== fw || fogCv.height !== fh) { fogCv.width = fw; fogCv.height = fh; }
    const f = fogCv.getContext('2d'), id = f.createImageData(fw, fh), D = id.data;
    const S0 = SHEET[0], S1 = SHEET[1], S2 = SHEET[2], E0 = EDGE[0] - S0, E1 = EDGE[1] - S1, E2 = EDGE[2] - S2;
    for (let y = 0; y < fh; y++) {
      const gy = clamp((y + 0.5) / sc - 0.5, 0, mh - 1.001), j = gy | 0, v0 = gy - j, r0 = j * mw, r1 = r0 + mw;
      for (let x = 0, o = y * fw * 4; x < fw; x++, o += 4) {
        const gx = clamp((x + 0.5) / sc - 0.5, 0, mw - 1.001), i = gx | 0, u = gx - i;
        const v = (F[r0 + i] * (1 - u) + F[r0 + i + 1] * u) * (1 - v0) + (F[r1 + i] * (1 - u) + F[r1 + i + 1] * u) * v0;
        if (v >= 0.66) continue;                        // (clear: the picture starts out clear)
        const a = v <= 0.3 ? 1 : 1 - smooth(0.3, 0.66, v), b = (v - 0.4) / 0.2, e = b > -1 && b < 1 ? (1 - b * b) * (1 - b * b) * 0.62 : 0;
        D[o] = S0 + E0 * e; D[o + 1] = S1 + E1 * e; D[o + 2] = S2 + E2 * e; D[o + 3] = a * 255;
      }
    }
    f.putImageData(id, 0, 0);
    fogVer = ver;
    stat.fog = +(performance.now() - t0).toFixed(1);
  }

  // ---------------------------------------------------------------- opening and closing
  function canOpen() {
    if (!G || !G.state || !G.sim || typeof WORLD === 'undefined') return false;
    const st = G.state;
    if (bodyHas('on-title') || bodyHas('in-battle')) return false;
    if (!st.flags || !st.flags.hatched || st.teaching || G.journalOpen) return false;
    if (typeof STORY !== 'undefined' && STORY.line) return false;
    if ((G.cam && G.cam.override) || G.sim.lock > 0) return false;
    if ((typeof KEYS !== 'undefined' && KEYS.capturing) || Input.typing) return false;
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable)) return false;
    if (typeof UI !== 'undefined' && UI.cardUp && UI.cardUp()) return false;
    if (/(^|\s)[\w-]+-open(\s|$)/.test(document.body.className)) return false;     // (any module's panel or game)
    return true;
  }
  function openMap() {
    if (open || !canOpen() || !sync()) return false;
    const t0 = performance.now();
    try { build(); } catch (e) { warnOnce('build', e); return false; }
    const w = where(), Y = G.sim.you;
    kind = w.k; room = w.rm || null;
    if (kind === 'out') { lastOut = { x: Y.x, z: Y.z, yaw: Y.yaw }; reveal(Y.x, Y.z); }
    flush();
    open = true;
    Input.typing = true;               // (held keys let go; only the map reads the keyboard now)
    held.clear(); drag = null;
    document.body.classList.add('wmap-open');
    root.classList.add('on');
    places = null; labKey = '';         // (the names drawn again: a character you've learned since loses its reading)
    measure();
    let fresh = 'land';                // (a city's own map starts whole and close, each district's; back on the land, the usual zoom)
    if (kind === 'own') { try { fresh = (room.ownMap() || {}).cv || room; } catch (e) { fresh = room; } }
    if (fresh !== lastSheet) { lastSheet = fresh; view.s = kind === 'own' ? ownFit() : ZDEF; }
    center(true);
    texts();
    snd('page');
    need = true; loop();
    stat.open = +(performance.now() - t0).toFixed(1);
    return true;
  }
  function closeMap() {
    if (!open) return;
    open = false; drag = null; held.clear();
    root.classList.remove('on'); viewEl.classList.remove('grab');
    document.body.classList.remove('wmap-open');
    Input.typing = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    snd('page');
  }
  // the header (where you are), the keys, the legend's Mimo, how much you've explored
  function texts() {
    const mk = (typeof KEYS !== 'undefined' && KEYS.map.map && KEYS.map.map[0]) ? KEYS.name(KEYS.map.map[0]) : 'Esc';
    closeKbd.textContent = mk;
    root.getElementsByClassName('wm-x')[0].title = `Close the map (${mk} or Esc)`;
    const mv = ['up', 'left', 'down', 'right'].map(a => { try { return KEYS.name(KEYS.map[a][0]); } catch (e) { return ''; } }).join(' ');
    keysEl.textContent = kind === 'own' ? `Drag or ${mv} to look around · wheel or + − to zoom · C finds you`
      : `Drag or ${mv} to look around · wheel or + − to zoom · C finds you · the paper clears where you go`;
    mimoEl.textContent = (typeof UI !== 'undefined' && UI.mimoName) || 'Mimo';
    let here = '', note = '';
    if (kind === 'own') {
      let a = null; try { a = room.areaAt ? room.areaAt(G.sim.you.x, G.sim.you.z) : null; } catch (e) { warnOnce('own areaAt', e); }
      let n = null; try { n = a && cityName(a.id); } catch (e) { warnOnce('city name', e); }
      here = n ? n.big + `<small>${n.small}</small>` : a ? esc(a.name) : '';
      pctEl.textContent = '';
    } else {
      const p = kind === 'out' ? G.sim.you : lastOut || (room && room.OUTSIDE);
      let a = null;
      if (p) { try { a = MINIMAP.areaAt(p.x, p.z); } catch (e) { warnOnce('areaAt', e); } }
      if (a) { const n = nameHTML(a.id, a.name); here = n.big + (n.small ? `<small>${n.small}</small>` : ''); }
      if (kind === 'inside') note = p ? 'You’re indoors: this is the way you came in' : 'No map in here';
      try { pctEl.textContent = `${exploredPct()}% explored`; } catch (e) { warnOnce('pct', e); pctEl.textContent = ''; }
    }
    hereEl.innerHTML = here;
    noteEl.textContent = note;
  }

  // ---------------------------------------------------------------- the view: where it looks, how close
  function measure() {
    const r = viewEl.getBoundingClientRect();
    vw = Math.max(1, Math.round(r.width)); vh = Math.max(1, Math.round(r.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const bw = Math.round(vw * dpr), bh = Math.round(vh * dpr);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; layer.width = bw; layer.height = bh; }
  }
  // what the view can show: the land (or a room's own picture)
  function bounds() {
    if (kind === 'own' && room) {
      const O = room.ownMap(), K0 = (O && O.K) || 3;
      if (O && O.cv) return { x0: O.X0, z0: O.Z0, x1: O.X0 + O.cv.width / K0, z1: O.Z0 + O.cv.height / K0 };
    }
    return { x0: GX0, z0: GZ0, x1: GX0 + GW * CELL, z1: GZ0 + GH * CELL };
  }
  const zmin = () => { const b = bounds(); return Math.min(ZDEF, Math.min(vw / (b.x1 - b.x0), vh / (b.z1 - b.z0)) * 0.96); };
  const ownFit = () => { const b = bounds(); return clamp(Math.min(vw / (b.x1 - b.x0), vh / (b.z1 - b.z0)) * 0.9, ZDEF, ZMAX); };
  let lastSheet = null;
  function clampView() {
    const b = bounds();
    view.s = clamp(view.s, zmin(), ZMAX);
    view.x = clamp(view.x, b.x0, b.x1); view.z = clamp(view.z, b.z0, b.z1);
  }
  function zoomAt(f, sx, sy) {
    const s0 = view.s, s1 = clamp(s0 * f, zmin(), ZMAX);
    if (Math.abs(s1 - s0) < 1e-6) return;
    const wx = view.x + (sx - vw / 2) / s0, wz = view.z + (sy - vh / 2) / s0;
    view.s = s1; view.x = wx - (sx - vw / 2) / s1; view.z = wz - (sy - vh / 2) / s1;
    clampView(); need = true;
  }
  function center(first) {
    const p = first && kind === 'own' ? null : youAt();     // (a city's map opens on its middle: all of it in view)
    if (p) { view.x = p.x; view.z = p.z; }
    else { const b = bounds(); view.x = (b.x0 + b.x1) / 2; view.z = (b.z0 + b.z1) / 2; }
    if (first && !(view.s > 0)) view.s = ZDEF;
    clampView(); need = true;
  }
  // where your badge goes: you, or (indoors) where you went in
  function youAt() {
    if (kind === 'inside') { const o = lastOut || (room && room.OUTSIDE); return o && isFinite(o.x) && isFinite(o.z) ? o : null; }
    return G.sim.you;
  }

  // ---------------------------------------------------------------- the keys while it's open (nothing else gets them)
  addEventListener('keydown', e => {
    if (open) {
      if (typeof KEYS !== 'undefined' && KEYS.capturing) return;
      e.stopImmediatePropagation();
      if (/^F\d+$/.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;     // (the browser's own: reload, full screen…)
      e.preventDefault();
      key(e.code, e.repeat);
      return;
    }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typeof KEYS === 'undefined' || !KEYS.map.map || !KEYS.map.map.includes(e.code)) return;
    if (openMap()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('keyup', e => { held.delete(e.code); }, true);
  addEventListener('blur', () => held.clear());
  function key(code, rep) {
    const M = KEYS.map, is = a => (M[a] || []).includes(code);
    if (code === 'Escape' || is('map')) { if (!rep) closeMap(); return; }
    if (is('zoomIn') || code === 'Equal' || code === 'NumpadAdd' || code === 'PageUp') { zoomAt(ZSTEP, vw / 2, vh / 2); return; }
    if (is('zoomOut') || code === 'Minus' || code === 'NumpadSubtract' || code === 'PageDown') { zoomAt(1 / ZSTEP, vw / 2, vh / 2); return; }
    if (code === 'KeyC' || code === 'Space' || code === 'Home') { if (!rep) center(); return; }
    held.add(code);
  }
  // panning with the keys (the move keys, and the arrows whatever they're bound to); Shift goes faster
  function panKeys(dt) {
    if (!held.size) return;
    const M = KEYS.map, on = (a, k) => held.has(k) || (M[a] || []).some(c => held.has(c));
    const x = (on('right', 'ArrowRight') ? 1 : 0) - (on('left', 'ArrowLeft') ? 1 : 0), y = (on('down', 'ArrowDown') ? 1 : 0) - (on('up', 'ArrowUp') ? 1 : 0);
    if (!x && !y) return;
    const sp = (held.has('ShiftLeft') || held.has('ShiftRight') ? 1150 : 560) * dt / view.s;
    view.x += x * sp; view.z += y * sp;
    clampView(); need = true;
  }
  // while it's open: its own little loop (the game's frame stops at main.js's hook), drawing only when something changed
  function loop() {
    if (raf) return;
    let last = performance.now();
    const step = now => {
      raf = 0;
      if (!open) return;
      if (bodyHas('in-battle') || bodyHas('on-title')) { closeMap(); return; }     // (never over a fight or the title)
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      panKeys(dt);
      const r = viewEl.getBoundingClientRect();
      if (Math.round(r.width) !== vw || Math.round(r.height) !== vh || Math.min(2, window.devicePixelRatio || 1) !== dpr) { measure(); clampView(); need = true; }
      if (need) { need = false; const t0 = performance.now(); try { draw(); } catch (e) { warnOnce('draw', e); } stat.draw = +(performance.now() - t0).toFixed(2); stat.draws++; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- drawing (only when it moved or zoomed)
  function draw() {
    const c = ctx, s = view.s, ox = vw / 2 - view.x * s, oy = vh / 2 - view.z * s;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = s < 3 ? 'high' : 'low';
    const pat = grain();
    try { pat.setTransform(new DOMMatrix([1, 0, 0, 1, ((ox % 128) + 128) % 128, ((oy % 128) + 128) % 128])); } catch (e) { /* (an old browser: the grain stays put) */ }
    const P = (x, z) => [x * s + ox, z * s + oy];
    const onView = (x, y, m = 20) => x > -m && x < vw + m && y > -m && y < vh + m;
    const A = art();
    const put = (img, x, y) => { const w = img.width / dpr, h = img.height / dpr; c.drawImage(img, x - w / 2, y - h / 2, w, h); };
    if (kind === 'own') { drawOwn(c, s, ox, oy, P, onView, put, A); return; }
    // the sheet, then the land (only the part in view), another world's own land over it, then the fog
    c.fillStyle = SHEET_CSS; c.fillRect(0, 0, vw, vh);
    c.fillStyle = pat; c.fillRect(0, 0, vw, vh);
    const Lg = typeof MINIMAP !== 'undefined' ? MINIMAP.land : null;
    if (Lg && Lg.cv) {
      const K = Lg.K, x0 = clamp((-ox / s - Lg.X0) * K, 0, Lg.W), x1 = clamp(((vw - ox) / s - Lg.X0) * K, 0, Lg.W);
      const y0 = clamp((-oy / s - Lg.Z0) * K, 0, Lg.H), y1 = clamp(((vh - oy) / s - Lg.Z0) * K, 0, Lg.H);
      if (x1 - x0 > 0.5 && y1 - y0 > 0.5) c.drawImage(Lg.cv, x0, y0, x1 - x0, y1 - y0, (Lg.X0 + x0 / K) * s + ox, (Lg.Z0 + y0 / K) * s + oy, (x1 - x0) / K * s, (y1 - y0) / K * s);
      if (typeof TIME !== 'undefined' && TIME.mapLand) {
        try { const LO = TIME.mapLand(); if (LO && LO.cv) c.drawImage(LO.cv, (Lg.X0 + LO.px / K) * s + ox, (Lg.Z0 + LO.py / K) * s + oy, LO.w / K * s, LO.h / K * s); } catch (e) { warnOnce('TIME.mapLand', e); }
      }
    }
    buildFog();
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.imageSmoothingEnabled = true; lctx.imageSmoothingQuality = 'high';
    const fs = s / FK, fx0 = GX0 - FPAD * CELL, fz0 = GZ0 - FPAD * CELL;
    lctx.drawImage(fogCv, fx0 * s + ox, fz0 * s + oy, fogCv.width * fs, fogCv.height * fs);
    lctx.globalCompositeOperation = 'source-atop'; lctx.fillStyle = pat; lctx.fillRect(0, 0, vw, vh); lctx.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the places (only where you've been): the modules' marks, the doors close in
    if (!places) { try { places = typeof MINIMAP !== 'undefined' && MINIMAP.placeMarks ? MINIMAP.placeMarks(dpr) : []; } catch (e) { warnOnce('placeMarks', e); places = []; } }
    for (const m of places) {
      if ((m.door && s < DOORS) || !explored(m.x, m.z)) continue;
      const [x, y] = P(m.x, m.z); if (onView(x, y)) put(m.img, x, y);
    }
    // the names (never over you or the tracked pin: they're on top of the sheet)
    const outside = kind === 'out', Y = G.sim.you, M = G.sim.mimo, yp = youAt(), marks = outside ? questMarks() : [], keep = [];
    if (yp) { const [x, y] = P(yp.x, yp.z); keep.push([x - 17, y - 17, x + 17, y + 17]); }
    if (marks[0]) { const [x, y] = P(marks[0].x, marks[0].z); keep.push([x - 13, y - 30, x + 13, y + 4]); }
    drawNames(P, onView, s, keep);
    // the quest pins (outdoors; over the paper too: the compass points there anyway), Mimo, you
    if (outside && A) drawPins(c, P, onView, A, marks);
    if (outside && A && M && !M.hidden && isFinite(M.x)) { const [x, y] = P(M.x, M.z), [yx, yy] = P(Y.x, Y.z), dx = x - yx, dy = y - yy, d = Math.hypot(dx, dy); put(A.dotOf(dpr, 'mimo'), d < 12 && d > 0.3 ? yx + dx / d * 12 : x, d < 12 && d > 0.3 ? yy + dy / d * 12 : y); }
    if (yp && A) {
      const [x, y] = P(yp.x, yp.z);
      A.youBadge(c, x, y, Math.PI / 2 - (yp.yaw || 0), 0, dpr);
      youEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; youEl.style.display = onView(x, y) ? '' : 'none';
    } else youEl.style.display = 'none';
  }
  function questMarks() {
    let marks = [];
    try { if (typeof QUESTS !== 'undefined' && QUESTS.marks) marks = QUESTS.marks() || []; } catch (e) { warnOnce('QUESTS.marks', e); }
    return marks.filter(m => m && isFinite(m.x) && isFinite(m.z));
  }
  function drawPins(c, P, onView, A, marks) {
    const b = bounds();
    for (let i = marks.length - 1; i >= 0; i--) {          // (the tracked one first in the list: drawn last, on top)
      const m = marks[i];
      if (kind !== 'own' && (m.x < b.x0 || m.x > b.x1 || m.z < b.z0 || m.z > b.z1)) continue;
      const [x, y] = P(m.x, m.z), big = i === 0 || !!m.tracked, side = m.kind === 'side';
      if (onView(x, y, 4)) A.pin(c, x, y, 0, side, big, false, dpr);
      else if (big) edgeArrow(c, x, y, side);
    }
  }
  // the tracked goal off the view: an arrow at the edge, pointing at it
  function edgeArrow(c, tx, ty, side) {
    const cx = vw / 2, cy = vh / 2, dx = tx - cx, dy = ty - cy, m = 22;
    const t = Math.min(Math.abs((vw / 2 - m) / (dx || 1e-6)), Math.abs((vh / 2 - m) / (dy || 1e-6)));
    const x = cx + dx * t, y = cy + dy * t, a = Math.atan2(dy, dx);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = side ? '#3fd0bd' : '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(13, 0); c.lineTo(-6, -10); c.lineTo(-2, 0); c.lineTo(-6, 10); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  // the found places' names (HTML over the sheet: ruby in character mode), the biggest first, none on top of another
  function drawNames(P, onView, s, keep) {
    const key = lang() + (typeof CJK !== 'undefined' ? CJK.mode(lang()) : '');
    if (key !== labKey) { for (const id in labs) { labs[id].el.remove(); delete labs[id]; } labKey = key; }
    const want = TIME_NOW() ? nameSpots() : [], seen = new Set(), taken = (keep || []).slice();
    for (const p of want) {
      if (p.t === 2 && s < TIER2) continue;
      const [x, y] = P(p.x, p.z); if (!onView(x, y, 60)) continue;
      let L = labs[p.id];
      if (!L) {
        const n = nameHTML(p.id, p.en), el = document.createElement('div');
        el.className = 'wm-lab' + (p.t === 2 ? ' t2' : '');
        el.innerHTML = `<b>${n.big}</b>` + (n.small ? `<small>${n.small}</small>` : '');
        labsEl.appendChild(el);
        L = labs[p.id] = { el, w: el.offsetWidth, h: el.offsetHeight };
      }
      // (on its spot, or just beside it when something's there: you, say, standing in the square)
      const oy = L.h / 2 + 18, ox = L.w / 2 + 18;
      let r = null, tx = x, ty = y;
      for (const [dx, dy] of [[0, 0], [0, -oy], [0, oy], [ox, 0], [-ox, 0]]) {
        const q0 = [x + dx - L.w / 2 - 3, y + dy - L.h / 2 - 2, x + dx + L.w / 2 + 3, y + dy + L.h / 2 + 2];
        if (!taken.some(q => q0[0] < q[2] && q0[2] > q[0] && q0[1] < q[3] && q0[3] > q[1])) { r = q0; tx = x + dx; ty = y + dy; break; }
      }
      if (!r) continue;
      taken.push(r); seen.add(p.id);
      L.el.style.transform = `translate(${(tx - L.w / 2).toFixed(1)}px, ${(ty - L.h / 2).toFixed(1)}px)`;
      if (L.el.style.display) L.el.style.display = '';
    }
    for (const id in labs) if (!seen.has(id) && labs[id].el.style.display !== 'none') labs[id].el.style.display = 'none';
  }
  // (today's names only today: the Past's and the Future's places aren't always the same)
  const TIME_NOW = () => typeof TIME === 'undefined' || !TIME.world || TIME.world() === 'now';
  // a room with a map of its own (Meridiana, Vespera): its picture, whole, its marks, the pins, Mimo and you
  function drawOwn(c, s, ox, oy, P, onView, put, A) {
    const O = room && room.ownMap();
    for (const id in labs) labs[id].el.style.display = 'none';
    if (!O || !O.cv) { c.fillStyle = SHEET_CSS; c.fillRect(0, 0, vw, vh); youEl.style.display = 'none'; return; }
    const K0 = O.K || 3;
    c.fillStyle = O.bg || '#e9dcc4'; c.fillRect(0, 0, vw, vh);
    c.drawImage(O.cv, O.X0 * s + ox, O.Z0 * s + oy, O.cv.width / K0 * s, O.cv.height / K0 * s);
    try { for (const m of room.mapMarks ? room.mapMarks(dpr) || [] : []) { const [x, y] = P(m.x, m.z); if (m.img && onView(x, y)) put(m.img, x, y); } } catch (e) { warnOnce('own marks', e); }
    if (!A) return;
    drawPins(c, P, onView, A, questMarks());
    const Y = G.sim.you, M = G.sim.mimo;
    if (M && !M.hidden && isFinite(M.x)) { const [x, y] = P(M.x, M.z); put(A.dotOf(dpr, 'mimo'), x, y); }
    const [x, y] = P(Y.x, Y.z);
    A.youBadge(c, x, y, Math.PI / 2 - (Y.yaw || 0), 0, dpr);
    youEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; youEl.style.display = onView(x, y) ? '' : 'none';
  }

  // ---------------------------------------------------------------- setting up
  function init(game) {
    if (G) return;
    G = game;
    // (a click on the corner map opens this; its card takes clicks once it shows, index.html's CSS)
    const mm = document.getElementById('minimap');
    if (mm) {
      mm.addEventListener('click', () => { if (openMap()) snd('click'); });
      mm.title = 'Open the map';
    }
  }
  const stat = { fog: 0, draw: 0, draws: 0, area: 0, open: 0 };
  function stats() {
    let n = 0; if (grid) for (let k = 0; k < grid.length; k++) n += grid[k];
    return { open, kind, cells: n, of: grid ? grid.length : 0, grid: [GW, GH], ver, pct: grid && AG ? exploredPct() : null, zoom: +view.s.toFixed(2),
      at: [+view.x.toFixed(1), +view.z.toFixed(1)], names: Object.keys(labs).filter(id => labs[id].el.style.display !== 'none'), fogMs: stat.fog, drawMs: stat.draw, draws: stat.draws, areaMs: stat.area, openMs: stat.open,
      saved: !!(G && G.state && G.state.wmap), savedLen: G && G.state && G.state.wmap ? G.state.wmap.r.length : 0 };
  }
  return {
    frame, open: openMap, close: closeMap, explored, stats, NAMES,
    get isOpen() { return open; },
    // tests: look at a spot (zoom: CSS px per unit), or read the save's grid again (a save without one is seeded)
    _view(x, z, zoom) { if (!open) return false; if (zoom) view.s = zoom; view.x = x; view.z = z; clampView(); need = true; return true; },
    _reset() { gridState = null; grid = null; AG = null; spots = null; return sync(); },
  };
})();
