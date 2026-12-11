'use strict';
// Vespera (DESIGN.md §21.35 wave 4, W-B1; catchup/vespera_bible.md): the town's 3D, a twin of Meridiana's builds (mer_build.js) in the game's
// drawing rule (TK's cel ramp, #2b2235 ink). Each pad sits at y 900 (ves_city.js): merged, vertex-colored pieces (one solid mesh, one glow mesh
// for the lanterns and lit windows, one ink hull, plus its signs), the canals' low water, the lanterns' halos and their shimmer on the water, and
// a skyline in the dusk haze (hills, the hill with the Dragon Gate's barred tunnel, a far tower, the rest of the town's roofs). Walls between the
// camera and you dissolve (the dither, VESB.U). Always dusk: the lanterns and lit windows are unlit colors (they shine whatever the light).
//   VESB.build(id, P, T) → { root, solids, ground(lx, lz), map(ctx, K), spots, anim(dt, t), signs, walk, indoor? }   (lx, lz: the pad's own coords)
//       spots: { x, z, yaw } in pad coordinates: every VESQ.SPOTS name after its dot, plus entry (on foot), pier (off the ferry), the walking links
//       (station toOld · old toStation, toMarket, innDoor · market toOld · inn door), and for the engine: boatAt { x, z, ry, y } (the ferry at a
//       pier: its middle, its heading (bow toward local +x), the water's height) and trainAt { x, z, ry } (the station's track)
//   VESB.boat(o)     the ferry: ≈5 m, bow toward +x, origin on the waterline; userData { deck, stand, seats, lantern, oar }
//   VESB.train(dest) the evening railcar: ≈14 m along x, origin on the rails' top; userData.board (its destination board)
//   VESB.U           the dither's uniforms: the engine sets uFocus to you every frame (like MERB.U)
//   VESB.WATER       the canals' water height (pad coords) · VESB.SIGNS the sign keys each pad reads with T.sign(key)
// Part 2 (W-B2): two more pads, `craft` (the craft street: a roofed street gate with its 手艺街 / 職人通り board, the lantern maker's,
// the music room, the herbalist / the clinic (the language when it's built), the boatyard and its slip, a bench, a rack, the pier) and
// `tea` (the teahouse, indoors: the counter and the stove, eight low tables, the storytelling platform (zh a folding fan and a 醒木; ja a
// kamishibai), the alcove, the storeroom, the garden, a window over the canal). Builds read T.flag(name) (ves_city.js makes a pad again
// when a flag it read changes): p2 (craft: the shops open, the strings of paper, the hosts' spots at their counters; old: the teahouse's
// noren and the lane's gate, before it the lane's closed notice), stageLit (old: the water stage's lanterns, its paper footlamps, painted
// wave flats, the rehearsal poster), carpLanterns (old, market, craft: carp lanterns on the canals' strings; tea: the window's painting).
// The workshops' fronts and roofs go in K.nc, a batch that casts no shadow (the sun reaches a host at the counter), and craft's
// overhangs too (K.overShadow = false). Part 2's keepsake icons are drawn at the end of this file.
const VESB = (() => {
  if (typeof THREE === 'undefined' || typeof TK === 'undefined') return null;
  const INK = '#2b2235', G = TK.G, M4 = TK.M4, TAU2 = Math.PI * 2, PI = Math.PI;
  const WATER = -2.3;                       // the canals' water: low, a meter under the old marks on the walls
  // (part 3: the river up again, riverUp, on every outdoor pad: over the mud and the silt, just under the old mark; WL is the water of the
  // build being made, set by build(): the water, the lanterns' shimmer, the piers' boats, the old boats floating, no mud flats)
  const WATER_UP = -1.15;
  let WL = WATER, WCLEAR = null, WTINT = null;
  const risen = () => WL > WATER + 0.5;
  const U = { uFocus: { value: new THREE.Vector3(0, -1e4, 0) }, uFade: { value: 1 } };
  // ------------------------------------------------------------ materials: the toon look and the dither; the glow (unlit vertex colors)
  function patch(fade, over) {
    return sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`);
      let fs = 'uniform vec3 uFocus;\nuniform float uFade;\nvarying vec3 vWP;\n' + sh.fragmentShader;
      if (fade) fs = fs.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { vec3 camW = -vec3(dot(viewMatrix[0].xyz, viewMatrix[3].xyz), dot(viewMatrix[1].xyz, viewMatrix[3].xyz), dot(viewMatrix[2].xyz, viewMatrix[3].xyz));
          vec3 seg = uFocus - camW; float segL = max(length(seg), 0.001); vec3 dir = seg / segL;
          vec3 rel = vWP - camW; float along = dot(rel, dir); float axis = length(rel - dir * along);
          float occl = step(0.0, along) * step(along, segL - 0.9) * (1.0 - smoothstep(1.3, 2.7, axis)) * smoothstep(0.4, 1.2, vWP.y - uFocus.y + 1.5);
          float nearCam = 1.0 - smoothstep(1.5, 3.4, length(rel));
          if (uFade > 0.5 && nearCam > 0.8) discard;
          float fadeAmt = uFade * max(occl * 0.9, nearCam);
          ${over ? 'fadeAmt = max(fadeAmt, uFade * 0.92 * step(uFocus.y + 1.9, vWP.y) * (1.0 - smoothstep(5.0, 8.5, length(vWP.xz - uFocus.xz))));' : ''}
          if (fadeAmt > 0.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) < fadeAmt) discard; }`);
      sh.fragmentShader = fs;
    };
  }
  const MATS = {};
  function vcMat(fade = true, o = {}) {
    const k = 'vc' + fade + JSON.stringify(o); if (MATS[k]) return MATS[k];
    const m = new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: TK.grad, emissive: new THREE.Color(o.emissive || '#000000'), side: o.side || THREE.FrontSide, transparent: !!o.opacity, opacity: o.opacity || 1 });
    m.onBeforeCompile = patch(fade, !!o.over); m.customProgramCacheKey = () => 'ves' + k;
    return (MATS[k] = m);
  }
  function inkMat(fade = true, over = false) {
    const k = 'ink' + fade + over; if (MATS[k]) return MATS[k];
    const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    m.onBeforeCompile = patch(fade, over); m.customProgramCacheKey = () => 'ves' + k;
    return (MATS[k] = m);
  }
  // (the lanterns' paper, lit windows, the stage's dead lamp left out: an unlit color, so they glow in the dusk)
  function glowMat(fade = true, over = false) {
    const k = 'glow' + fade + over; if (MATS[k]) return MATS[k];
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true });
    m.onBeforeCompile = patch(fade, over); m.customProgramCacheKey = () => 'ves' + k;
    return (MATS[k] = m);
  }
  const CYL = new THREE.CylinderGeometry(1, 1, 1, 12), CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6), CONE = new THREE.ConeGeometry(1, 1, 8);
  const BALL = new THREE.SphereGeometry(1, 10, 7), LBALL = new THREE.SphereGeometry(1, 8, 6);
  const PRISM = (() => { let g = new THREE.CylinderGeometry(1, 1, 1, 3); g.rotateZ(-Math.PI / 2); g.rotateX(-Math.PI / 2); g.scale(1, 1 / 1.5, 1 / Math.sqrt(3)); g = g.toNonIndexed(); g.computeVertexNormals(); return g; })();
  // a square pyramid, its base 1×1 on the axes (hipped roofs: pavilions, the tower's tiers, stone lanterns' caps)
  const PYR = (() => { let g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); g = g.toNonIndexed(); g.computeVertexNormals(); return g; })();
  // ------------------------------------------------------------ a batch: pieces merged into one solid mesh, one glow mesh and one ink hull.
  // Bt.at(x, y, z, ry, fn) builds fn's pieces in a frame of their own (a boat, a stall, a gate written once in local coordinates); Bt.tp(x, y, z)
  // is a point of the current frame in the batch's coordinates (halos, solids)
  function Batch() {
    const solid = [], glow = [], hull = [], stack = [];
    let F = null;
    const T = m => (F ? new THREE.Matrix4().multiplyMatrices(F, m) : m);
    const add = (geo, m, c, hm, gl) => { (gl ? glow : solid).push({ geo, m: T(m), color: c }); if (hm) hull.push({ geo, m: T(hm), color: INK }); };
    const R = o => [o.ry || 0, o.rx || 0, o.rz || 0];
    const api = {
      box(x, y, z, w, h, d, c, o = {}) { const k = o.ink === undefined ? 0.04 : o.ink, r = R(o); add(G.box, M4(x, y, z, w, h, d, ...r), c, k ? M4(x, y, z, w + 2 * k, h + 2 * k, d + 2 * k, ...r) : null, o.glow); return api; },
      cyl(x, y, z, r, h, c, o = {}) { const k = o.ink === undefined ? 0.03 : o.ink, g = o.six ? CYL6 : CYL, rr = R(o), rd = o.d || r; add(g, M4(x, y, z, r, h, rd, ...rr), c, k ? M4(x, y, z, r + k, h + 2 * k, rd + k, ...rr) : null, o.glow); return api; },
      cone(x, y, z, r, h, c, o = {}) { const k = o.ink === undefined ? 0.03 : o.ink, rr = R(o); add(CONE, M4(x, y, z, r, h, o.d || r, ...rr), c, k ? M4(x, y, z, r + k, h + 2 * k, (o.d || r) + k, ...rr) : null, o.glow); return api; },
      ball(x, y, z, sx, sy, sz, c, o = {}) { const k = o.ink === undefined ? 0.03 : o.ink, g = o.lo ? LBALL : BALL, rr = R(o); add(g, M4(x, y, z, sx, sy, sz, ...rr), c, k ? M4(x, y, z, sx + k, sy + k, sz + k, ...rr) : null, o.glow); return api; },
      // a gable roof: its eaves at y, the ridge (h above them) along x (ry turns it)
      roof(x, y, z, w, h, d, c, o = {}) { const k = o.ink === undefined ? 0.05 : o.ink; add(PRISM, M4(x, y + h / 3, z, w, h, d, o.ry || 0), c, k ? M4(x, y + h / 3, z, w + 2 * k, h + 2 * k, d + 2 * k, o.ry || 0) : null, o.glow); return api; },
      // a hipped (pyramid) roof: its eaves at y
      pyr(x, y, z, w, h, d, c, o = {}) { const k = o.ink === undefined ? 0.04 : o.ink; add(PYR, M4(x, y + h / 2, z, w, h, d, o.ry || 0), c, k ? M4(x, y + h / 2, z, w + 2 * k, h + 2 * k, d + 2 * k, o.ry || 0) : null, o.glow); return api; },
      // a bar from a to b: t thick (up), t2 deep (strings, rails, poles, a rope)
      bar(ax, ay, az, bx, by, bz, t, c, o = {}) {
        const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-4) return api;
        const hz = Math.hypot(dx, dz);
        return api.box((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, L, t, o.t2 || t, c, Object.assign({}, o, { ry: hz > 1e-5 ? Math.atan2(-dz, dx) : 0, rz: Math.atan2(dy, hz), rx: 0 }));
      },
      at(x, y, z, ry, fn) { stack.push(F); const m = M4(x, y, z, 1, 1, 1, ry || 0); F = F ? new THREE.Matrix4().multiplyMatrices(F, m) : m; try { fn(); } finally { F = stack.pop(); } return api; },
      atM(m, fn) { stack.push(F); F = F ? new THREE.Matrix4().multiplyMatrices(F, m) : m.clone(); try { fn(); } finally { F = stack.pop(); } return api; },
      tp(x, y, z) { if (!F) return [x, y, z]; const v = new THREE.Vector3(x, y, z).applyMatrix4(F); return [v.x, v.y, v.z]; },
      get n() { return solid.length + glow.length; },
      // (part 3: o.glowMat / o.inkMat, a creature's own materials; geos(), the merged geometries for an InstancedMesh)
      build(parent, o = {}) {
        const out = [];
        const ov = !!o.over;
        if (solid.length) { const m = new THREE.Mesh(TK.merge(solid), o.mat || vcMat(o.fade !== false, ov ? { over: true } : {})); m.castShadow = o.shadow !== false; m.receiveShadow = true; parent.add(m); out.push(m); }
        if (glow.length) { const m = new THREE.Mesh(TK.merge(glow), o.glowMat || glowMat(o.fade !== false, ov)); m.castShadow = false; parent.add(m); out.push(m); }
        if (hull.length && o.hull !== false) { const h = new THREE.Mesh(TK.merge(hull), o.inkMat || inkMat(o.fade !== false, ov)); h.castShadow = false; parent.add(h); out.push(h); }
        return out;
      },
      geos() { return { solid: solid.length ? TK.merge(solid) : null, glow: glow.length ? TK.merge(glow) : null, hull: hull.length ? TK.merge(hull) : null }; },
    };
    return api;
  }
  // ------------------------------------------------------------ signs: a board with text on it (the language's; canvas). o.vert: one character
  // under the other (a shop's or a gate's name board), o.draw(c, w, h): a picture under the text (the town map, the stage's faded carp)
  const SIGNTEX = {};
  function signTex(text, o = {}) {
    const k = text + '|' + JSON.stringify(o) + (o.draw ? o.drawKey || 'pic' : ''); if (SIGNTEX[k]) return SIGNTEX[k];
    const W = o.px || 512, H = Math.round(W * (o.h || 0.5) / (o.w || 2));
    const tex = TK.canvasTex(W, H, (c, w, h) => {
      c.fillStyle = o.bg || '#f6efe0'; c.fillRect(0, 0, w, h);
      if (o.draw) o.draw(c, w, h);
      c.strokeStyle = o.edge || INK; c.lineWidth = Math.max(4, Math.min(w, h) * 0.05); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth);
      c.fillStyle = o.fg || INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      // (o.art: a calligraphy, the teahouse's 茶 scroll, drawn as written in every mode, c.__art; the boards' own words read in the mode)
      if (o.art) c.__art = 1;
      const font = s => `${o.weight || 800} ${s}px ${o.font || '"Microsoft YaHei", "Yu Gothic UI", "Segoe UI", sans-serif'}`;
      if (o.vert) {
        const ch = Array.from(String(text)).filter(x => x.trim()), n = Math.max(1, ch.length);
        let fs = Math.min(w * 0.72, (h * 0.86) / n); c.font = font(fs);
        ch.forEach((x, i) => c.fillText(x, w / 2, h * 0.07 + (i + 0.5) * (h * 0.86 / n)));
      } else if (text) {
        const lines = String(text).split('\n'), ty = o.textY !== undefined ? o.textY : 0.5; let fs = Math.round(h * (o.fs || (lines.length > 1 ? 0.3 : 0.5)));
        c.font = font(fs); while (fs > 10 && Math.max(...lines.map(l => c.measureText(l).width)) > w * 0.9) { fs -= 2; c.font = font(fs); }
        lines.forEach((l, i) => c.fillText(l, w / 2, h * ty + (i - (lines.length - 1) / 2) * fs * 1.15));
      }
      c.__art = 0;
    });
    tex.anisotropy = 4;
    return (SIGNTEX[k] = tex);
  }
  function sign(text, w, h, o = {}) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex(text, Object.assign({ w, h }, o)), side: o.double ? THREE.DoubleSide : THREE.FrontSide, fog: true }));
  }
  // the sign keys each pad asks T.sign for (ves_text.js); until it has one, a stand-in in the language
  // (part 2, W-B2: craft · the craft street's gate board (its name), the four workshops' boards, the ferry's; tea · the teahouse's own board
  // over its counter, the tea menu; old · the lane's notice (closed, until part 2) and the carp play's poster (once the stage is lit))
  const SIGNS = { station: ['station', 'timetable', 'map', 'gate', 'ferry'], old: ['bridge', 'stage', 'teahouse', 'shrine', 'well', 'inn', 'ferry', 'closed', 'poster'], market: ['market', 'notice', 'stall', 'lamp', 'ferry'], inn: ['desk', 'rules', 'kitchen'],
    craft: ['craft', 'lantern', 'music', 'herb', 'boatyard', 'ferry'], tea: ['tea', 'menu'],
    // (part 3, W-B3: hill · the path's board, the keeper's hut, the water gauge, the iron door's «keep out» notice (until tunnelOpen), the
    // dragon boat team's board, the lookout's, the ferry's; tunnel · each room's board by its lantern; old · the town hall's board, the gate
    // of lanterns' banner (festival))
    hill: ['hill', 'hut', 'gauge', 'irondoor', 'team', 'lookout', 'ferry'], tunnel: ['tdoor', 'tsluice', 'tgallery', 'tsilt', 'tgate'] };
  // (old, part 3: the town hall's name board and its notice board (p3), the path upriver's gate board (p3), the gate of lanterns', the
  // festival's banners and programme (festival); the market and the craft street show the festival's banners too)
  SIGNS.old.push('hall', 'hallboard', 'hill', 'lanterngate', 'banner', 'programme'); SIGNS.market.push('banner'); SIGNS.craft.push('banner');
  const FALL = {
    zh: { station: '晚霞镇站', timetable: '开往阿尔巴', map: '导游图', gate: '晚霞镇', ferry: '渡船', bridge: '古石桥', stage: '水上戏台', teahouse: '茶馆', shrine: '河神小庙', well: '古井', inn: '晚霞客栈', market: '夜市', notice: '通知', stall: '阿福煎饼', lamp: '大灯笼', desk: '前台', rules: '住店须知', kitchen: '厨房',
      craft: '手艺街', lantern: '卞记灯笼', music: '琴行', herb: '闻氏药铺', boatyard: '岑家船厂', tea: '茶馆', menu: '茶单', closed: '今晚不营业', poster: '《龙门的鲤鱼》',
      hill: '老水道', hut: '闸管所', gauge: '水位', irondoor: '禁止入内', team: '龙舟队', lookout: '观景台', tdoor: '入口', tsluice: '闸室', tgallery: '回音廊', tsilt: '泥室', tgate: '龙门',
      hall: '镇政府', hallboard: '镇政府通知', lanterngate: '灯门', banner: '龙门节', programme: '节目单' },
    ja: { station: 'ベスペラ駅', timetable: 'アルバ行き', map: '案内図', gate: 'ようこそ ベスペラ へ', ferry: '渡し舟', bridge: '石橋', stage: '水上舞台', teahouse: '茶屋', shrine: '水神さま', well: '古井戸', inn: '旅館 ゆうばえ', market: '夜市', notice: 'お知らせ', stall: 'たこ焼き', lamp: '大提灯', desk: 'フロント', rules: 'お客さまへ', kitchen: '厨房',
      craft: '職人通り', lantern: '提灯 宗助', music: '楽器店', herb: '浜野診療所', boatyard: '渚造船', tea: '茶屋', menu: 'お品書き', closed: '今晩はお休み', poster: '『竜門の鯉』',
      hill: '古い水路', hut: '番小屋', gauge: '水位', irondoor: '立入禁止', team: 'ドラゴンボート', lookout: '展望台', tdoor: '入り口', tsluice: '水門の間', tgallery: 'こだまの回廊', tsilt: '泥の間', tgate: '竜門',
      hall: '町役場', hallboard: '町役場より', lanterngate: '提灯の門', banner: '竜門まつり', programme: 'プログラム' },
  };
  const langNow = () => { try { const g = typeof window !== 'undefined' && window.__g && window.__g.state; return (g && g.lang) || (typeof LEX !== 'undefined' && LEX.lang) || 'zh'; } catch (e) { return 'zh'; } };
  const sgn = (T, k) => { let s = ''; try { s = T && T.sign ? T.sign(k) : ''; } catch (e) { /* */ } return s || (FALL[langNow()] || FALL.zh)[k] || ''; };
  // the town's states, read at build time (VES's T.flag: p2 · part 2 is open, stageLit · the water stage is in use, carpLanterns · the
  // hundred carp lanterns are up); a sign you can read only once the town's text has a card for it (the new keys)
  const flagOf = (T, k) => { try { return !!(T && T.flag && T.flag(k)); } catch (e) { return false; } };
  const hasCard = k => { try { return !!(typeof VESTXT !== 'undefined' && VESTXT && VESTXT.SIGNS && VESTXT.SIGNS[k]); } catch (e) { return false; } };
  // ------------------------------------------------------------ a little map painter (the minimap's picture): rects, circles and lines in pad coords
  function painter(w, d) {
    const ops = [];
    return {
      rect(x0, x1, z0, z1, c, ink) { ops.push(['r', x0, x1, z0, z1, c, ink]); return this; },
      circ(x, z, r, c, ink) { ops.push(['c', x, z, r, c, ink]); return this; },
      line(pts, c, wd) { ops.push(['l', pts, c, wd]); return this; },
      draw(ctx, K) {
        const X = x => (x + w / 2) * K, Z = z => (z + d / 2) * K;
        for (const o of ops) {
          ctx.lineWidth = Math.max(1, K * 0.35); ctx.strokeStyle = 'rgba(43,34,53,0.75)';
          if (o[0] === 'r') { ctx.fillStyle = o[5]; ctx.fillRect(X(o[1]), Z(o[3]), (o[2] - o[1]) * K, (o[4] - o[3]) * K); if (o[6]) ctx.strokeRect(X(o[1]), Z(o[3]), (o[2] - o[1]) * K, (o[4] - o[3]) * K); }
          else if (o[0] === 'c') { ctx.fillStyle = o[4]; ctx.beginPath(); ctx.arc(X(o[1]), Z(o[2]), o[3] * K, 0, TAU2); ctx.fill(); if (o[5]) ctx.stroke(); }
          else { ctx.strokeStyle = o[2]; ctx.lineWidth = o[3] * K; ctx.lineCap = 'round'; ctx.beginPath(); o[1].forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Z(z)) : ctx.moveTo(X(x), Z(z)))); ctx.stroke(); }
        }
      },
    };
  }
  // ------------------------------------------------------------ the pad's ground: big flat paving boxes (no dither: the ground never hides you)
  function paving(root, rects) {
    const Bt = Batch();
    for (const r of rects) Bt.box((r[0] + r[1]) / 2, (r[4] || 0) - 0.06, (r[2] + r[3]) / 2, r[1] - r[0], 0.12 + (r[5] || 0), r[3] - r[2], r[6] || '#8d877c', { ink: 0 });
    const m = Bt.build(root, { fade: false, shadow: false, hull: false })[0]; if (m) m.receiveShadow = true; return m;
  }
  // flagstones: the paving's joints, a thin grid of darker lines in a rect
  function flags(Bt, x0, x1, z0, z1, step, c, y = 0.005) {
    for (let x = x0 + step; x < x1 - 0.2; x += step) Bt.box(x, y, (z0 + z1) / 2, 0.05, 0.01, z1 - z0, c, { ink: 0 });
    for (let z = z0 + step * 0.75; z < z1 - 0.2; z += step * 0.75) Bt.box((x0 + x1) / 2, y, z, x1 - x0, 0.01, 0.05, c, { ink: 0 });
  }
  // ------------------------------------------------------------ dusk light: the lanterns' halos (a Points cloud a pad, additive; big ones apart)
  function halos(root, list) {
    const out = [];
    for (const [big, size] of [[false, 3.2], [true, 7.5]]) {
      const L = list.filter(h => !!h[5] === big); if (!L.length) continue;
      const pos = new Float32Array(L.length * 3), col = new Float32Array(L.length * 3), c = new THREE.Color();
      L.forEach((h, i) => { pos[i * 3] = h[0]; pos[i * 3 + 1] = h[1]; pos[i * 3 + 2] = h[2]; c.set(h[3]).multiplyScalar(h[4] === undefined ? 0.5 : h[4]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: TK.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      p.frustumCulled = false; p.renderOrder = 3; root.add(p); out.push(p);
    }
    return out;
  }
  // ------------------------------------------------------------ the water: a pad's canal rects in one mesh at WATER, dark green-blue, ripples drifting
  const rippleTex = (bg, hi, lo) => {
    const t = TK.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      const R = rng(17); c.lineCap = 'round';
      for (let i = 0; i < 38; i++) {
        const x = R() * w, y = R() * h, L = 16 + R() * 46, bend = 3 + R() * 4, lw = 2 + R() * 2.5;
        c.strokeStyle = i % 6 === 0 ? hi : lo; c.lineWidth = lw;
        for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.quadraticCurveTo(x + dx + L / 2, y + dy - bend, x + dx + L, y + dy); c.stroke(); }
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const RIPPLE = rippleTex('#26454a', 'rgba(122,168,160,0.5)', 'rgba(64,104,104,0.85)');
  // (part 3: the river up and clear again: bluer, lighter, livelier)
  const RIPPLE_UP = rippleTex('#2a5868', 'rgba(170,214,224,0.6)', 'rgba(74,128,140,0.85)');
  function water(root, rects) {
    const pos = [], uv = [];
    for (const [x0, x1, z0, z1] of rects) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { pos.push(x, 0, z); uv.push(x / 7, z / 7); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: (WCLEAR !== null ? WCLEAR : risen()) ? RIPPLE_UP : RIPPLE, color: WTINT || '#ffffff' }));
    m.position.y = WL; m.receiveShadow = false; root.add(m);
    return m;
  }
  // the lanterns' light on the water: broken streaks from under each lantern toward the water's middle (one additive mesh; they waver)
  // list: [x, z, color, dx, dz, len]
  function shimmer(root, list) {
    if (!list.length) return null;
    // (each streak: thin dashes, wide across and soft at both ends (black adds nothing), fainter and narrower going out)
    const pos = [], col = [], c = new THREE.Color(), R = rng(7);
    for (const [x, z, k, dx, dz, len] of list) {
      c.set(LC[k] || k); const px = -dz, pz = dx, N = Math.max(5, Math.round(len * 1.7));
      for (let i = 0; i < N; i++) {
        const u = i / N, a = 0.25 + u * len + (R() - 0.5) * 0.12, t = 0.09 + 0.06 * R(), w = (0.62 - 0.32 * u) * (0.75 + 0.5 * R()), q0 = (R() - 0.5) * 0.22;
        const f = 0.62 * (1 - 0.75 * u), P = (s, q) => [x + dx * s + px * (q + q0), 0, z + dz * s + pz * (q + q0)];
        const V = [[P(a, -w), 0], [P(a + t, -w), 0], [P(a + t, 0), f], [P(a, -w), 0], [P(a + t, 0), f], [P(a, 0), f],
          [P(a, 0), f], [P(a + t, 0), f], [P(a + t, w), 0], [P(a, 0), f], [P(a + t, w), 0], [P(a, w), 0]];
        for (const [p, ff] of V) { pos.push(...p); col.push(c.r * ff, c.g * ff, c.b * ff); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const uT = { value: 0 }, m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.x += sin(uT * 2.1 + position.z * 2.3 + position.x * 0.7) * 0.1; transformed.z += cos(uT * 1.6 + position.x * 2.1 + position.z * 0.5) * 0.07;'); };
    m.customProgramCacheKey = () => 'vesshim';
    const mesh = new THREE.Mesh(g, m); mesh.position.y = WL + 0.03; mesh.renderOrder = 2; mesh.frustumCulled = false; root.add(mesh);
    mesh.userData.uT = uT;
    return mesh;
  }
  // ------------------------------------------------------------ willows: a leaning trunk, a low crown, long strands trailing (to the water on
  // the tree's +x side: turn each tree so +x faces the canal); instanced, swaying a little
  const WILLOW = (() => {
    const P = [], R = rng(5), BARK = '#5b4c3e';
    P.push({ geo: CYL, m: M4(0.15, 1.3, 0, 0.27, 2.7, 0.27, 0, 0, -0.12), color: BARK });
    P.push({ geo: CYL, m: M4(0.62, 2.85, 0.1, 0.15, 1.5, 0.15, 0, 0, -0.55), color: BARK });
    P.push({ geo: CYL, m: M4(-0.25, 2.9, -0.15, 0.13, 1.2, 0.13, 0, 0, 0.45), color: BARK });
    P.push({ geo: G.ico1, m: M4(0.4, 3.55, 0, 1.95, 0.72, 1.8), color: '#5a7c40' });
    P.push({ geo: G.ico1, m: M4(1.0, 3.95, 0.35, 1.15, 0.55, 1.1), color: '#68904a' });
    P.push({ geo: G.ico1, m: M4(-0.4, 3.85, -0.4, 1.0, 0.5, 1.0), color: '#557a3d' });
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * TAU2 + R() * 0.15, r = 1.25 + R() * 0.7, cx = 0.4 + Math.cos(a) * r, cz = Math.sin(a) * r;
      const out = Math.cos(a) > 0.72, L = out ? 4.4 + R() * 1.3 : 1.9 + R() * 1.2, y0 = 3.45 - R() * 0.25;
      P.push({ geo: G.box, m: M4(cx, y0 - L / 2, cz, 0.15, L, 0.05, PI / 2 - a), color: ['#6f9450', '#5d8343', '#7ea25a', '#86ab60'][i % 4] });
    }
    return TK.merge(P);
  })();
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
  function willows(root, list) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(WILLOW, vcMat(true), list.length), col = new THREE.Color();
    const put = (i, t) => { const w = list[i], s = w.s || 1; _e.set(Math.sin(t * 0.7 + i * 1.3) * 0.015, w.ry || 0, Math.cos(t * 0.9 + i) * 0.02); _q.setFromEuler(_e); _m.compose(_v.set(w.x, 0, w.z), _q, _s.set(s, s, s)); im.setMatrixAt(i, _m); };
    list.forEach((w, i) => { put(i, 0); im.setColorAt(i, col.setRGB(w.k || 1, w.k || 1, w.k || 1)); });
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; root.add(im);
    im.userData.sway = t => { for (let i = 0; i < list.length; i++) put(i, t); im.instanceMatrix.needsUpdate = true; };
    return im;
  }
  // ------------------------------------------------------------ lanterns: paper, ribbed, dark caps, a red tassel; their halos go in HL
  const LC = { cream: '#ffe7b3', orange: '#ffad55', red: '#ff6b4d', gold: '#ffd166', pale: '#fff2d6' };
  function lan(Bt, HL, x, y, z, k = 'orange', s = 1, o = {}) {
    const c = LC[k] || k, rx = 0.3 * s, ry = 0.36 * s;
    Bt.ball(x, y, z, rx, ry, rx, c, { glow: true, lo: true, ink: 0.025 * s });
    for (const h of [-0.2, 0, 0.2]) Bt.cyl(x, y + h * s, z, rx * Math.sqrt(1 - Math.pow(h / 0.36, 2)) + 0.006 * s, 0.018 * s, '#b8642e', { ink: 0 });
    Bt.cyl(x, y + ry, z, 0.15 * s, 0.08 * s, '#2f2622', { ink: 0 }).cyl(x, y - ry, z, 0.15 * s, 0.08 * s, '#2f2622', { ink: 0 });
    if (o.tassel !== false) Bt.box(x, y - ry - 0.13 * s, z, 0.05 * s, 0.2 * s, 0.05 * s, '#c9443a', { ink: 0 });
    const p = Bt.tp(x, y, z); HL.push([p[0], p[1], p[2], c, o.k === undefined ? 0.5 : o.k, s > 1.6]);
    return p;
  }
  // a lantern on a cord from (x, top, z)
  function hang(Bt, HL, x, top, z, len, k, s = 1, o) { Bt.box(x, top - len / 2, z, 0.025, len, 0.025, INK, { ink: 0 }); return lan(Bt, HL, x, top - len - 0.36 * s, z, k, s, o); }
  // a string of lanterns from a to b ([x, y, z]), sagging; n lanterns, colors in turn
  function lanString(Bt, HL, a, b, n, sag = 0.5, kinds = ['orange', 'cream', 'red', 'cream'], s = 0.62) {
    const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i < 10; i++) { const p = P(i / 10), q = P((i + 1) / 10); Bt.bar(p[0], p[1], p[2], q[0], q[1], q[2], 0.03, INK, { ink: 0 }); }
    const out = [];
    for (let i = 0; i < n; i++) { const p = P((i + 0.5) / n); out.push(hang(Bt, HL, p[0], p[1], p[2], 0.14, kinds[i % kinds.length], s)); }
    return out;
  }
  // a stone lantern (the bridges' ends, the inn's pond): a base, a post, the light box (it glows), a little hipped cap
  const STONE = '#8b877e', STONE_L = '#a8a397', MOSS = '#45533d', SILT = '#9a907c', MUD = '#453a2b';
  function stoneLantern(Bt, HL, x, z, s = 1, y0 = 0) {
    Bt.box(x, y0 + 0.2 * s, z, 0.6 * s, 0.4 * s, 0.6 * s, STONE, { ink: 0.02 }).cyl(x, y0 + 0.75 * s, z, 0.13 * s, 0.7 * s, STONE_L, { six: true, ink: 0.02 }).box(x, y0 + 1.12 * s, z, 0.52 * s, 0.08 * s, 0.52 * s, STONE, { ink: 0.02 });
    Bt.box(x, y0 + 1.38 * s, z, 0.34 * s, 0.42 * s, 0.34 * s, LC.gold, { glow: true, ink: 0 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(x + a * 0.19 * s, y0 + 1.38 * s, z + b * 0.19 * s, 0.08 * s, 0.44 * s, 0.08 * s, STONE_L, { ink: 0.01 });
    Bt.pyr(x, y0 + 1.6 * s, z, 0.8 * s, 0.36 * s, 0.8 * s, STONE, { ink: 0.02 }).ball(x, y0 + 2.02 * s, z, 0.09 * s, 0.11 * s, 0.09 * s, STONE_L, { ink: 0.01 });
    const p = Bt.tp(x, y0 + 1.38 * s, z); HL.push([p[0], p[1], p[2], LC.gold, 0.4]);
  }
  // ------------------------------------------------------------ houses: white walls on a dark stone plinth, a dark tiled gable roof (its ridge's
  // ends and the eaves' corners turned up), a pent roof over the ground floor's face, a wooden door, lattice windows (lit ones glow).
  // h: { x, z, w, d, fl (1–3), face ('n' 's' 'e' 'w': the street), door (its offset along the face; null: none), lit (0..1), shut (a shop's
  //   boards), open (a lit shopfront), pent, backs (false: no windows round the back), lant (lanterns by the door), wall, roof, seed }
  const WALL = '#ebe4d4', PLINTH = '#5d5a57', ROOF = '#464b54', RIDGE = '#30343b', WOOD = '#6b4a32', WOODD = '#4a3424', LIT = '#ffd593', DARKP = '#3a3c48';
  function win(Bt, x, y, z, sx, sz, lit, s = 1) {
    const w = 1.05 * s, hh = 1.1 * s, X = (a, b) => (sx ? a : b);
    Bt.box(x + sx * 0.04, y, z + sz * 0.04, X(0.1, w + 0.2), hh + 0.2, X(w + 0.2, 0.1), WOODD, { ink: 0.02 });
    Bt.box(x + sx * 0.08, y, z + sz * 0.08, X(0.04, w), hh, X(w, 0.04), lit ? LIT : DARKP, { ink: 0, glow: lit });
    Bt.box(x + sx * 0.11, y, z + sz * 0.11, X(0.03, 0.06), hh, X(0.06, 0.03), WOODD, { ink: 0 });
    for (const f of [-0.25, 0, 0.25]) Bt.box(x + sx * 0.11, y + hh * f, z + sz * 0.11, X(0.03, w), f ? 0.04 : 0.06, X(w, 0.03), WOODD, { ink: 0 });
  }
  function door(Bt, x, z, sx, sz, w = 1.4, hgt = 2.2, c = WOOD) {
    const X = (a, b) => (sx ? a : b), y = 0.15 + hgt / 2;
    Bt.box(x + sx * 0.3, 0.07, z + sz * 0.3, X(0.6, w + 0.5), 0.14, X(w + 0.5, 0.6), STONE_L, { ink: 0.02 });
    Bt.box(x + sx * 0.05, y, z + sz * 0.05, X(0.12, w + 0.24), hgt + 0.16, X(w + 0.24, 0.12), WOODD, { ink: 0.02 });
    Bt.box(x + sx * 0.1, y, z + sz * 0.1, X(0.05, w), hgt, X(w, 0.05), c, { ink: 0 });
    Bt.box(x + sx * 0.13, y, z + sz * 0.13, X(0.03, 0.05), hgt, X(0.05, 0.03), WOODD, { ink: 0 });
    for (const t of [-0.2, 0.2]) Bt.box(x + sx * 0.14 + (sx ? 0 : t * w), y, z + sz * 0.14 + (sz ? 0 : t * w), X(0.04, 0.09), 0.09, X(0.09, 0.04), '#c9a24a', { ink: 0 });
  }
  function boards(Bt, x, z, sx, sz, w, hgt = 2.3) {
    const X = (a, b) => (sx ? a : b);
    Bt.box(x + sx * 0.07, 0.3 + hgt / 2, z + sz * 0.07, X(0.1, w), hgt, X(w, 0.1), '#76573c', { ink: 0.02 });
    for (let o = -w / 2 + 0.45; o < w / 2 - 0.1; o += 0.45) Bt.box(x + sx * 0.125 + (sx ? 0 : o), 0.3 + hgt / 2, z + sz * 0.125 + (sz ? 0 : o), X(0.02, 0.04), hgt, X(0.04, 0.02), '#4e3626', { ink: 0 });
  }
  // an open, lit shopfront: the warm room behind, a counter, a short curtain over the opening
  function openFront(Bt, x, z, sx, sz, w, cur = '#3f5f8a') {
    const X = (a, b) => (sx ? a : b);
    Bt.box(x + sx * 0.02, 1.35, z + sz * 0.02, X(0.04, w), 2.1, X(w, 0.04), '#e9b46c', { ink: 0, glow: true });
    Bt.box(x + sx * 0.06, 1.35, z + sz * 0.06, X(0.1, w + 0.25), 2.3, X(w + 0.25, 0.1), WOODD, { ink: 0.02 });
    Bt.box(x + sx * 0.5, 0.45, z + sz * 0.5, X(0.7, w - 0.3), 0.9, X(w - 0.3, 0.7), WOOD, { ink: 0.03 });
    for (let o = -w / 2 + 0.3; o < w / 2; o += 0.62) Bt.box(x + sx * 0.14 + (sx ? 0 : o), 2.15, z + sz * 0.14 + (sz ? 0 : o), X(0.03, 0.56), 0.6, X(0.56, 0.03), cur, { ink: 0.01 });
  }
  function house(Bt, HL, h) {
    const fl = h.fl || 1, FH = 2.9, top = fl * FH + 0.25, R = rng(h.seed || (Math.abs(Math.round(h.x * 73 + h.z * 131)) + 7)), lit = h.lit === undefined ? 0.6 : h.lit;
    const ax = h.face === 'n' || h.face === 's', nx = h.face === 'e' ? 1 : h.face === 'w' ? -1 : 0, nz = h.face === 's' ? 1 : h.face === 'n' ? -1 : 0;
    Bt.box(h.x, 0.3, h.z, h.w + 0.12, 0.6, h.d + 0.12, PLINTH, { ink: 0.03 });
    Bt.box(h.x, (0.6 + top) / 2, h.z, h.w, top - 0.6, h.d, h.wall || WALL, { ink: 0.05 });
    // the roof (its ridge along the street), the ridge's ends and the eaves' corners turned up
    const L = ax ? h.w : h.d, D = ax ? h.d : h.w, rw = L + 1.0, rd = D + 1.2, rh = clamp(rd * 0.34, 1.3, 2.6), RC = h.roof || ROOF;
    Bt.roof(h.x, top, h.z, rw, rh, rd, RC, { ry: ax ? 0 : PI / 2 });
    const ux = ax ? 1 : 0, uz = ax ? 0 : 1;
    Bt.box(h.x, top + rh + 0.06, h.z, ax ? rw - 0.3 : 0.32, 0.28, ax ? 0.32 : rw - 0.3, RIDGE, { ink: 0.03 });
    for (const s of [-1, 1]) Bt.bar(h.x + ux * s * (rw / 2 - 0.55), top + rh + 0.06, h.z + uz * s * (rw / 2 - 0.55), h.x + ux * s * (rw / 2 + 0.08), top + rh + 0.46, h.z + uz * s * (rw / 2 + 0.08), 0.24, RIDGE, { t2: 0.3, ink: 0.03 });
    const W2 = (ax ? rw : rd) / 2, D2 = (ax ? rd : rw) / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.bar(h.x + sx * (W2 - 0.55), top + 0.04, h.z + sz * (D2 - 0.55), h.x + sx * (W2 + 0.12), top + 0.42, h.z + sz * (D2 + 0.12), 0.12, RC, { t2: 0.22, ink: 0.03 });
    // the pent roof over the street's ground floor, and its beam
    if (fl >= 2 || h.pent) {
      const py = FH + 0.2, len = L + 0.5;
      Bt.box(h.x + nx * (h.w / 2 + 0.45), py, h.z + nz * (h.d / 2 + 0.45), ax ? len : 1.0, 0.1, ax ? 1.0 : len, RC, { ink: 0.03, rx: nz * 0.38, rz: -nx * 0.38 });
      Bt.box(h.x + nx * (h.w / 2 + 0.06), py - 0.2, h.z + nz * (h.d / 2 + 0.06), ax ? len - 0.4 : 0.12, 0.16, ax ? 0.12 : len - 0.4, WOODD, { ink: 0 });
    }
    // windows on every face (more on the street's), the ground floor of the street's face: a door, a boarded shop or a lit one
    for (const [f, sx, sz] of [['e', 1, 0], ['w', -1, 0], ['s', 0, 1], ['n', 0, -1]]) {
      const front = f === h.face; if (!front && h.backs === false) continue;
      const along = sx ? h.d : h.w, n = front ? Math.max(1, Math.floor((along - 0.6) / 2.5)) : Math.max(1, Math.floor((along - 1) / 4.6));
      const fx = h.x + sx * (h.w / 2), fz = h.z + sz * (h.d / 2);
      for (let k = 0; k < fl; k++) {
        if (front && k === 0 && (h.shut || h.open || (h.door !== undefined && h.door !== null))) continue;
        for (let i = 0; i < n; i++) { const off = ((i + 0.5) / n - 0.5) * along; win(Bt, fx + (sx ? 0 : off), k * FH + (k ? 1.6 : 1.5), fz + (sz ? 0 : off), sx, sz, R() < (front ? lit : lit * 0.45), front ? 1 : 0.8); }
      }
      if (!front) continue;
      const span = along - 0.8;
      if (h.shut) boards(Bt, fx, fz, sx, sz, span);
      else if (h.open) openFront(Bt, fx, fz, sx, sz, span, h.open === true ? undefined : h.open);
      else if (h.door !== undefined && h.door !== null) {
        const d0 = h.door;
        door(Bt, fx + (sx ? 0 : d0), fz + (sz ? 0 : d0), sx, sz);
        for (const side of [-1, 1]) { const o = d0 + side * (along / 4 + 0.4); if (Math.abs(o) < along / 2 - 0.8 && Math.abs(o - d0) > 1.4) win(Bt, fx + (sx ? 0 : o), 1.5, fz + (sz ? 0 : o), sx, sz, R() < lit, 0.95); }
        if (h.lant) for (const side of [-1, 1]) { const o = d0 + side * 1.0; hang(Bt, HL, fx + sx * 0.55 + (sx ? 0 : o), fl >= 2 || h.pent ? FH - 0.05 : 2.75, fz + sz * 0.55 + (sz ? 0 : o), 0.2, h.lant, 0.75); }
      }
    }
    return { hw: h.w / 2 + 0.14, hd: h.d / 2 + 0.14, top, rh };
  }
  // ------------------------------------------------------------ canals: stone walls (the street's coping on top; below, the old water mark a
  // meter over the low water, the dried silt, the mud line at the water), mud flats with reeds, and the water's solids
  // a wall along `axis` ('x' or 'z') from a to b, its face at c (the other coordinate), facing dir (+1 / −1: toward the water)
  function wallRun(Bt, axis, a, b, c, dir) {
    const L = b - a, m = (a + b) / 2; if (L < 0.05) return;
    const P = (al, ac, y, l, h, t, col, o) => (axis === 'x' ? Bt.box(m + al, y, c + ac, l, h, t, col, o) : Bt.box(c + ac, y, m + al, t, h, l, col, o));
    P(0, -dir * 0.3, -1.45, L, 2.9, 0.6, STONE, { ink: 0.03 });
    P(0, -dir * 0.29, 0.06, L, 0.14, 0.75, STONE_L, { ink: 0.02 });
    P(0, dir * 0.015, -1.32, L, 0.26, 0.04, MOSS, { ink: 0 });
    P(0, dir * 0.012, -1.84, L, 0.78, 0.03, SILT, { ink: 0 });
    P(0, dir * 0.02, -2.3, L, 0.3, 0.05, MUD, { ink: 0 });
    for (let s = a + 1.7; s < b - 0.4; s += 1.7) P(s - m, dir * 0.02, -0.55, 0.04, 1.1, 0.03, '#6f6b63', { ink: 0 });
  }
  function mudflat(Bt, x, z, w, d, ry = 0, reeds = 5, seed = 3) {
    if (risen()) return;
    const R = rng(seed), c = Math.cos(ry), s = Math.sin(ry);
    const P = (u, v) => [x + u * c + v * s, z - u * s + v * c];
    for (let i = 0; i < 4; i++) { const u = (i / 3 - 0.5) * w * 0.7 + (R() - 0.5) * 0.6, v = (R() - 0.5) * d * 0.3, [px, pz] = P(u, v), sw = w * (0.3 + R() * 0.12), sd = d * (0.45 + R() * 0.15); Bt.ball(px, WATER - 0.02, pz, sw, 0.16 + R() * 0.06, sd, i % 2 ? MUD : '#4f4232', { ry, ink: 0, lo: true }); }
    for (let i = 0; i < 6; i++) { const [px, pz] = P((R() - 0.5) * w * 0.8, (R() - 0.5) * d * 0.5); Bt.ball(px, WATER + 0.1, pz, 0.1 + R() * 0.12, 0.05, 0.08 + R() * 0.1, '#6b6250', { ink: 0, lo: true }); }
    for (let i = 0; i < reeds; i++) { const [px, pz] = P((R() - 0.5) * w * 0.75, (R() - 0.5) * d * 0.5), hh = 0.7 + R() * 0.6; Bt.box(px, WATER + 0.1 + hh / 2, pz, 0.04, hh, 0.04, i % 2 ? '#7d7a45' : '#8c8550', { ink: 0, rz: (R() - 0.5) * 0.3, rx: (R() - 0.5) * 0.3 }); }
  }
  // solids for an area (pad coords; ≤12 m pieces: WORLD.pushOut skips a solid whose middle is more than 16 m away)
  function area(S, x0, x1, z0, z1) {
    const nx = Math.max(1, Math.ceil((x1 - x0) / 12)), nz = Math.max(1, Math.ceil((z1 - z0) / 12)), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S(x0 + (i + 0.5) * dx, z0 + (j + 0.5) * dz, dx / 2, dz / 2);
  }
  // a canal's water as solids, minus holes (the bridges' decks, the piers): rects [x0, x1, z0, z1]
  function waterSolids(S, x0, x1, z0, z1, holes = []) {
    const xs = [x0, x1];
    for (const h of holes) if (h[1] > x0 && h[0] < x1) xs.push(clamp(h[0], x0, x1), clamp(h[1], x0, x1));
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < 0.05) continue;
      const mid = (a + b) / 2; let segs = [[z0, z1]];
      for (const h of holes) if (h[0] <= mid && h[1] >= mid) segs = segs.flatMap(([s, e]) => (h[3] <= s || h[2] >= e ? [[s, e]] : [[s, h[2]], [h[3], e]].filter(([u, v]) => v - u > 0.05)));
      for (const [s, e] of segs) area(S, a, b, s, e);
    }
  }
  // ------------------------------------------------------------ bridges. A stone bridge over a canal: o { cx, cz (its middle), along ('z': it
  // crosses a canal running along x; 'x': one running along z), hw (half the water's width), Ls (half its length, ramps and all), Ht (the
  // deck's height at the top), w (the deck's width), R (the arch's radius), flat (a beam bridge on two piers), lamps, carp (on the keystone) }
  // → { ground(lx, lz) (its deck's height, null off it), hole (the gap in the water's solids), top: { x, z } }
  // You walk up it from its ends only: parapet solids over the banks; over the water, the water's solids are its walls.
  function bridge(Bt, HL, S, o) {
    const { cx, cz, along, hw, Ls, Ht, w } = o, R = o.R || hw * 0.92, yc = WATER - 0.3, flat = !!o.flat, Z = along === 'z';
    const prof = s => (Math.abs(s) >= Ls ? 0 : Ht * Math.pow(Math.cos(PI * s / (2 * Ls)), 2));
    const XZ = (s, a) => (Z ? [cx + a, cz + s] : [cx + s, cz + a]);
    const B = (s, a, y, l, h, t, c, op = {}) => { const [x, z] = XZ(s, a); return Z ? Bt.box(x, y, z, t, h, l, c, op) : Bt.box(x, y, z, l, h, t, c, op); };
    const arch = s => (Math.abs(s) < R ? yc + Math.sqrt(R * R - s * s) : -99);
    const st = 0.5;
    for (let s = -Ls + st / 2; s < Ls; s += st) {
      const top = prof(s), bank = Math.abs(s) > hw, k = Math.round(s / st) & 1;
      const bot = bank ? -0.4 : flat ? top - 0.75 : Math.max(arch(s), WATER - 0.7);
      if (top - 0.28 > bot) B(s, 0, (bot + top - 0.28) / 2, st + 0.02, top - 0.28 - bot, w - 0.3, k ? STONE : '#837e74', { ink: 0 });
      B(s, 0, top - 0.14, st + 0.02, 0.28, w, k ? '#a7a194' : '#9b958a', { ink: 0 });
    }
    if (flat) {
      for (const s0 of [-hw * 0.42, hw * 0.42]) { const t = prof(s0) - 0.75; B(s0, 0, (WATER - 0.7 + t) / 2, 0.8, t - WATER + 0.7, w - 0.5, STONE, { ink: 0.03 }); B(s0, 0, -1.32, 0.84, 0.26, w - 0.46, MOSS, { ink: 0 }); B(s0, 0, -2.25, 0.86, 0.3, w - 0.44, MUD, { ink: 0 }); }
      for (const sd of [-1, 1]) for (let s = -hw; s < hw; s += 1.0) { const [x0, z0] = XZ(s, sd * (w / 2 - 0.02)), [x1, z1] = XZ(s + 1.0, sd * (w / 2 - 0.02)); Bt.bar(x0, prof(s) - 0.4, z0, x1, prof(s + 1.0) - 0.4, z1, 0.56, '#7d786e', { t2: 0.06, ink: 0.01 }); }
    } else {
      // the arch's ring of stones, on both faces; a little carved carp on the keystone
      const N = 15;
      for (let i = 0; i <= N; i++) {
        const a = PI * i / N, rr = R + 0.2, s = Math.cos(a) * rr, y = yc + Math.sin(a) * rr; if (y < WATER - 0.3) continue;
        for (const sd of [-1, 1]) { const [x, z] = XZ(s, sd * (w / 2 - 0.12)), c = i % 2 ? '#a39d90' : '#938d81'; if (Z) Bt.box(x, y, z, 0.3, 0.4, 0.62, c, { ink: 0.02, rx: -(a + PI / 2) }); else Bt.box(x, y, z, 0.62, 0.4, 0.3, c, { ink: 0.02, rz: a + PI / 2 }); }
      }
      if (o.carp !== false) for (const sd of [-1, 1]) {
        const yk = yc + R + 0.22, [x, z] = XZ(-0.05, sd * (w / 2 + 0.06)), [tx, tz] = XZ(0.42, sd * (w / 2 + 0.06)), [fx, fz] = XZ(-0.34, sd * (w / 2 + 0.08));
        Bt.ball(x, yk, z, Z ? 0.06 : 0.36, 0.17, Z ? 0.36 : 0.06, '#d27a3c', { ink: 0.015 });
        Bt.box(tx, yk + 0.06, tz, Z ? 0.05 : 0.22, 0.26, Z ? 0.22 : 0.05, '#c0602e', { ink: 0.015, rx: Z ? 0.55 : 0, rz: Z ? 0 : -0.55 });
        Bt.ball(fx, yk + 0.05, fz, 0.035, 0.035, 0.035, INK, { ink: 0 });
      }
    }
    // the parapets: posts, a stone panel and a rail, following the deck
    const PN = Math.max(4, Math.round(Ls * 2 / 1.45)), ps = i => -Ls + 0.3 + i * (2 * Ls - 0.6) / PN;
    for (const sd of [-1, 1]) {
      const a = sd * (w / 2 - 0.12);
      for (let i = 0; i <= PN; i++) { const s = ps(i); B(s, a, prof(s) + 0.5, 0.24, 1.0, 0.24, '#b3ad9f', { ink: 0.03 }); B(s, a, prof(s) + 1.04, 0.3, 0.08, 0.3, '#c2bcae', { ink: 0.02 }); }
      for (let i = 0; i < PN; i++) {
        const s0 = ps(i), s1 = ps(i + 1), [x0, z0] = XZ(s0, a), [x1, z1] = XZ(s1, a);
        Bt.bar(x0, prof(s0) + 0.42, z0, x1, prof(s1) + 0.42, z1, 0.56, '#a29c8f', { t2: 0.14, ink: 0.02 });
        Bt.bar(x0, prof(s0) + 0.86, z0, x1, prof(s1) + 0.86, z1, 0.12, '#bdb7a9', { t2: 0.2, ink: 0.02 });
      }
      for (const e of [-1, 1]) { const s0 = e * hw, s1 = e * (Ls - 0.15), [x, z] = XZ((s0 + s1) / 2, a), L2 = Math.abs(s1 - s0) / 2; if (Z) S(x, z, 0.16, L2); else S(x, z, L2, 0.16); }
    }
    // the lamps at its four ends
    if (o.lamps !== false) for (const e of [-1, 1]) for (const sd of [-1, 1]) { const [x, z] = XZ(e * (Ls - 0.1), sd * (w / 2 + 0.55)); stoneLantern(Bt, HL, x, z, 0.85); S(x, z, 0.3, 0.3); }
    const ground = (lx, lz) => { const s = Z ? lz - cz : lx - cx, a = Z ? lx - cx : lz - cz; return Math.abs(a) < w / 2 - 0.1 && Math.abs(s) < Ls ? prof(s) : null; };
    const hole = Z ? [cx - w / 2 + 0.26, cx + w / 2 - 0.26, cz - hw - 0.3, cz + hw + 0.3] : [cx - hw - 0.3, cx + hw + 0.3, cz - w / 2 + 0.26, cz + w / 2 - 0.26];
    return { ground, hole, top: { x: cx, z: cz }, prof };
  }
  // ------------------------------------------------------------ a ferry pier: a wooden deck at the quay's height from the canal's edge (ex, ez)
  // out over the water along (dx, dz) (axis-aligned), len long, w wide; stilts down into the low water (the old mark on them), railings, a
  // ladder down to the boat at its tip (a newer, paler piece added since the river dropped), a mooring post, the ferry's red lantern on a
  // pole, and its little sign. → { rect (its deck), hole, spot (where you step off: facing the boat), boatAt, sign: [x, y, z, ry] }
  function jetty(Bt, HL, SH, o) {
    const { ex, ez, dx, dz, len } = o, w = o.w || 2.4, px = -dz, pz = dx;
    const P = (s, a) => [ex + dx * s + px * a, ez + dz * s + pz * a];
    const B = (s, a, y, l, h, t, c, op = {}) => { const [x, z] = P(s, a); return dx ? Bt.box(x, y, z, l, h, t, c, op) : Bt.box(x, y, z, t, h, l, c, op); };
    B(len / 2 - 0.15, 0, 0.06, len + 0.3, 0.16, w, '#8a6a4a', { ink: 0.03 });
    for (let s = 0.25; s < len; s += 0.5) B(s, 0, 0.145, 0.04, 0.01, w, '#6b4f36', { ink: 0 });
    for (const s of [0.35, len / 2, len - 0.2]) for (const a of [-w / 2 + 0.15, w / 2 - 0.15]) { B(s, a, (WATER - 0.6) / 2, 0.2, 0.6 - WATER, 0.2, '#5e4632', { ink: 0.02 }); B(s, a, -1.32, 0.24, 0.26, 0.24, MOSS, { ink: 0 }); B(s, a, -2.25, 0.26, 0.3, 0.26, MUD, { ink: 0 }); }
    { const [x0, z0] = P(0.35, -w / 2 + 0.15), [x1, z1] = P(len - 0.2, w / 2 - 0.15); Bt.bar(x0, -0.3, z0, x1, -1.6, z1, 0.1, '#5e4632', { ink: 0.01 }); }
    // railings on both sides (not at the tip: the ladder and the boat are there)
    for (const sd of [-1, 1]) { const a = sd * (w / 2 - 0.06); for (let s = 0.2; s <= len - 0.1; s += (len - 0.3) / 3) B(s, a, 0.55, 0.12, 0.85, 0.12, '#6b4f36', { ink: 0.02 }); B(len / 2 - 0.05, a, 0.9, len - 0.2, 0.08, 0.1, '#7d5c40', { ink: 0.02 }); }
    // the ladder down to the boat: the old rungs, and a paler new stretch where the water went down
    for (const a of [-0.35, 0.35]) { const [x0, z0] = P(len + 0.02, a), [x1, z1] = P(len + 0.32, a); Bt.bar(x0, 0.3, z0, x1, WATER + 0.25, z1, 0.08, '#6b4f36', { t2: 0.08, ink: 0.01 }); }
    for (let y = 0; y > WATER + 0.3; y -= 0.32) { const k = y / (WATER + 0.25); B(len + 0.04 + 0.28 * k, 0, y - 0.1, 0.06, 0.06, 0.74, y < -1.3 ? '#b09068' : '#6b4f36', { ink: 0 }); }
    // the mooring post with its rope, the lantern's pole and arm, the red lantern
    { const [x, z] = P(len - 0.15, -w / 2 - 0.12); Bt.cyl(x, 0.35, z, 0.13, 0.8, '#5e4632', { ink: 0.02 }); Bt.cyl(x, 0.55, z, 0.15, 0.1, '#c9b48a', { ink: 0 }); }
    const [lx, lz] = P(len - 0.2, w / 2 + 0.12);
    Bt.cyl(lx, 1.45, lz, 0.07, 2.9, '#4a3424', { ink: 0.02 });
    const [ax2, az2] = P(len + 0.5, w / 2 + 0.12);
    Bt.bar(lx, 2.75, lz, ax2, 2.75, az2, 0.06, '#4a3424', { ink: 0.01 });
    const L = hang(Bt, HL, ax2, 2.72, az2, 0.18, 'red', 0.9, { k: 0.65 });
    SH.push([L[0], L[2], 'red', dx, dz, 4.2]);
    // (its deck's rect; the gap in the water's solids: the deck less its railings and its tip)
    const cs = [P(0, -w / 2), P(0, w / 2), P(len, -w / 2), P(len, w / 2)], xs = cs.map(c => c[0]), zs = cs.map(c => c[1]);
    const rect = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const hole = [rect[0] + (dx ? 0 : 0.16), rect[1] - (dx ? 0 : 0.16), rect[2] + (dz ? 0 : 0.16), rect[3] - (dz ? 0 : 0.16)];
    if (dx > 0) hole[1] -= 0.3; if (dx < 0) hole[0] += 0.3; if (dz > 0) hole[3] -= 0.3; if (dz < 0) hole[2] += 0.3;
    // the ferry's board on a post at the pier's root (facing inland), and where you read it
    const [qx, qz] = P(-0.45, w / 2 + 0.45), ry = Math.atan2(-dx, -dz);
    Bt.cyl(qx, 1.0, qz, 0.06, 2.0, '#4a3424', { ink: 0.02 });
    const [spx, spz] = P(len - 1.0, 0), [bx, bz] = P(len + 1.25, 0), [rx, rz] = P(-1.4, w / 2 + 0.1);
    return { rect, hole, spot: { x: spx, z: spz, yaw: ry }, boatAt: { x: bx, z: bz, ry: Math.atan2(-pz, px), y: WL }, sign: [qx - dx * 0.08, 2.05, qz - dz * 0.08, ry], read: [rx, rz] };
  }
  // ------------------------------------------------------------ a gate arch: two red-brown pillars on stone bases, two beams, the name board
  // between them, a tiled roof with upturned ends, a lantern under each end of the lower beam. You walk through it along its local z.
  // → the name board's middle in the batch's coordinates (the sign goes there)
  function gateArch(Bt, HL, x, z, ry, w = 5, o = {}) {
    const H = o.h || 4.6, COL = o.col || '#7d3a2c';
    let mid = null;
    Bt.at(x, 0, z, ry, () => {
      for (const s of [-1, 1]) { Bt.box(s * w / 2, 0.35, 0, 0.9, 0.7, 0.9, '#8f897d', { ink: 0.03 }).box(s * w / 2, 0.75, 0, 0.66, 0.1, 0.66, '#a59f92', { ink: 0.02 }); Bt.cyl(s * w / 2, H / 2, 0, 0.26, H, COL, { ink: 0.03 }); }
      Bt.box(0, H - 1.55, 0, w + 1.0, 0.3, 0.42, COL, { ink: 0.03 }).box(0, H - 0.2, 0, w + 1.5, 0.36, 0.48, COL, { ink: 0.03 });
      Bt.box(0, H - 0.88, 0, 2.7, 1.0, 0.16, '#3e2a22', { ink: 0.03 });
      for (const s of [-1, 1]) Bt.box(s * 1.75, H - 0.88, 0, 0.12, 1.0, 0.3, COL, { ink: 0.01 });
      Bt.roof(0, H + 0.02, 0, w + 2.4, 0.95, 1.7, ROOF, { ink: 0.05 });
      Bt.box(0, H + 1.0, 0, w + 2.0, 0.24, 0.3, RIDGE, { ink: 0.03 });
      for (const s of [-1, 1]) { Bt.bar(s * (w / 2 + 0.6), H + 1.0, 0, s * (w / 2 + 1.3), H + 1.4, 0, 0.22, RIDGE, { t2: 0.28, ink: 0.03 }); for (const t of [-1, 1]) Bt.bar(s * (w / 2 + 0.75), H + 0.06, t * 0.55, s * (w / 2 + 1.35), H + 0.42, t * 1.0, 0.12, ROOF, { t2: 0.2, ink: 0.03 }); }
      for (const s of [-1, 1]) hang(Bt, HL, s * (w / 2 - 0.55), H - 1.7, 0, 0.25, o.lamp || 'red', 0.85);
      mid = Bt.tp(0, H - 0.88, 0);
    });
    return mid;
  }
  // ------------------------------------------------------------ the ferry: a flat-bottomed wooden boat, tarred black below the waterline, a roof
  // of woven mats on bent frames amidships, a red lantern on a bent pole at the bow, the long sculling oar at the stern, the little brass bell
  // under the roof's front. Bow toward +x, the waterline at y 0. o: { lamp: false (unlit: a boat tied up), oar: false }
  const BOAT = { deck: 0.16, stand: { x: -2.0, z: 0, yaw: PI / 2 }, seats: [{ x: 0.7, z: -0.32, yaw: -PI / 2 }, { x: 0.05, z: 0.32, yaw: PI / 2 }, { x: -0.6, z: -0.32, yaw: -PI / 2 }], lantern: [3.01, 1.36, 0] };
  function boatPieces(Bt, HL, o = {}) {
    const N = 11, Lh = 2.65, sl = 2 * Lh / N;
    const half = k => 0.8 * Math.sqrt(Math.max(0.12, 1 - Math.pow(k, 4))), yb = k => -0.3 + 0.32 * Math.pow(Math.abs(k), 3), yt = k => 0.36 + 0.24 * k * k;
    for (let i = 0; i < N; i++) {
      const x = -Lh + (i + 0.5) * sl, k = x / Lh, hw = half(k), b = yb(k), t = yt(k);
      Bt.box(x, b + 0.06, 0, sl + 0.02, 0.12, 2 * hw, '#2a2525', { ink: 0 });
      for (const s of [-1, 1]) {
        Bt.box(x, (b + 0.05) / 2, s * (hw - 0.04), sl + 0.02, 0.05 - b, 0.1, '#2a2525', { ink: 0.015 });
        Bt.box(x, (0.05 + t) / 2, s * (hw - 0.04), sl + 0.02, t - 0.05, 0.1, i % 2 ? '#7b5434' : '#73502f', { ink: 0.015 });
      }
      Bt.box(x, 0.12, 0, sl + 0.02, 0.06, 2 * hw - 0.16, i % 2 ? '#a07a52' : '#94704a', { ink: 0 });
    }
    for (let i = 0; i < N; i++) { const x0 = -Lh + i * sl, x1 = x0 + sl; for (const s of [-1, 1]) Bt.bar(x0, yt(x0 / Lh) + 0.03, s * (half(x0 / Lh) - 0.04), x1, yt(x1 / Lh) + 0.03, s * (half(x1 / Lh) - 0.04), 0.07, '#5a3b24', { t2: 0.14, ink: 0.02 }); }
    for (const e of [-1, 1]) Bt.box(e * (Lh - 0.05), yt(1) - 0.1, 0, 0.12, 0.4, 2 * half(1) + 0.05, '#5a3b24', { ink: 0.02 });
    // the mat roof: woven slats on a half-round, and its bent frames
    const r0 = 0.74, yc = 0.42, x0 = -0.95, x1 = 0.95;
    if (o.roof !== false) {
    for (let j = 0; j <= 6; j++) { const a = PI * j / 6; Bt.box(0, yc + Math.sin(a) * r0, Math.cos(a) * r0, x1 - x0, 0.06, 0.41, j % 2 ? '#8e7a52' : '#7b6a46', { ink: 0.02, rx: -(a + PI / 2) }); }
    for (const xx of [x0 - 0.02, 0, x1 + 0.02]) for (let j = 0; j < 6; j++) { const a0 = PI * j / 6, a1 = PI * (j + 1) / 6, rr = r0 + 0.035; Bt.bar(xx, yc + Math.sin(a0) * rr, Math.cos(a0) * rr, xx, yc + Math.sin(a1) * rr, Math.cos(a1) * rr, 0.06, '#4a3424', { t2: 0.07, ink: 0.01 }); }
    Bt.box(x1 + 0.05, yc + r0 - 0.06, 0, 0.015, 0.14, 0.015, INK, { ink: 0 }).cone(x1 + 0.05, yc + r0 - 0.2, 0, 0.06, 0.1, '#d9b04a', { ink: 0.01 });     // (the little bell)
    }
    // the bow's lantern on a bent pole, a coil of rope; the sculling oar over the stern
    Bt.bar(Lh - 0.35, 0.5, 0, Lh + 0.05, 1.75, 0, 0.07, '#4a3424', { ink: 0.015 }).bar(Lh + 0.05, 1.75, 0, Lh + 0.4, 1.72, 0, 0.06, '#4a3424', { ink: 0.01 });
    if (o.lamp !== false) hang(Bt, HL, Lh + 0.36, 1.7, 0, 0.12, 'red', 0.62, { k: 0.6 });
    else Bt.box(Lh + 0.36, 1.64, 0, 0.02, 0.12, 0.02, INK, { ink: 0 }).ball(Lh + 0.36, 1.36, 0, 0.19, 0.23, 0.19, '#c9b9a0', { ink: 0.015 });
    Bt.cyl(Lh - 0.85, 0.2, 0, 0.22, 0.1, '#b89a6a', { ink: 0.01 }).cyl(Lh - 0.85, 0.26, 0, 0.12, 0.06, '#94704a', { ink: 0 });
    if (o.oar !== false) {
      Bt.cyl(-Lh + 0.25, 0.62, 0.12, 0.05, 0.22, '#5a3b24', { ink: 0.01 });
      Bt.bar(-Lh + 0.45, 0.9, 0.08, -Lh - 1.3, -0.2, 0.22, 0.08, '#8a6a4a', { t2: 0.08, ink: 0.015 }).bar(-Lh - 1.25, -0.17, 0.22, -Lh - 1.9, -0.58, 0.26, 0.04, '#8a6a4a', { t2: 0.26, ink: 0.015 });
    }
  }
  // ------------------------------------------------------------ the evening train: one railcar (a cab at each end), teal below and cream above
  // (Alba's loco's teal), a red stripe, warm-lit windows, a headlight, red tail lamps; 14 m along x (its front at +x), the rails' top at y 0
  const TRAIN = { L: 14, W: 2.8 };
  function trainPieces(Bt, HL) {
    const L = TRAIN.L, W = TRAIN.W, TEAL = '#2f7f78', CREAM = '#efe4c8', RF = '#525861';
    Bt.box(0, 1.05, 0, L, 1.0, W, TEAL, { ink: 0.05 }).box(0, 2.2, 0, L, 1.3, W, CREAM, { ink: 0.05 }).box(0, 1.58, 0, L + 0.02, 0.08, W + 0.02, '#c9443a', { ink: 0 });
    Bt.cyl(0, 2.85, 0, 0.36, L - 0.15, RF, { rz: PI / 2, d: W / 2 - 0.04, ink: 0.04 });
    for (const x of [-4, 0, 4]) Bt.box(x, 3.18, 0, 1.1, 0.2, 0.9, '#3f444c', { ink: 0.02 });
    // the sides: lit windows, two doors each
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) { const x = -5.2 + i * 1.3; if (Math.abs(Math.abs(x) - 5.4) < 0.7) continue; Bt.box(x, 2.25, s * (W / 2 + 0.01), 1.02, 0.84, 0.05, '#3a3440', { ink: 0 }).box(x, 2.25, s * (W / 2 + 0.03), 0.9, 0.72, 0.03, LIT, { ink: 0, glow: true }); }
      for (const x of [-5.4, 5.4]) { Bt.box(x, 1.62, s * (W / 2 + 0.02), 1.15, 2.1, 0.05, '#2a6e68', { ink: 0.02 }).box(x, 2.25, s * (W / 2 + 0.05), 0.38, 0.6, 0.02, LIT, { ink: 0, glow: true }).box(x, 1.62, s * (W / 2 + 0.05), 0.03, 2.0, 0.02, '#1f4f4a', { ink: 0 }); }
    }
    // the ends: a cab's windows, the destination board's frame, the lamps; buffers
    for (const e of [-1, 1]) {
      const x = e * (L / 2 + 0.02);
      for (const z of [-0.65, 0.65]) Bt.box(x, 2.2, z, 0.04, 0.72, 0.95, '#4c5d6e', { ink: 0 });
      Bt.box(x, 2.68, 0, 0.05, 0.36, 1.9, '#1b1a22', { ink: 0.01 });
      Bt.box(e * (L / 2 + 0.15), 0.7, 0, 0.3, 0.3, 2.2, '#2b2235', { ink: 0.01 });
      for (const z of [-0.95, 0.95]) Bt.cyl(e * (L / 2 + 0.25), 0.8, z, 0.14, 0.3, '#3a3440', { rz: PI / 2, ink: 0.01 });
      if (e > 0) { Bt.cyl(x + 0.03, 1.3, 0, 0.2, 0.06, LC.pale, { rz: PI / 2, glow: true, ink: 0.02 }); const p = Bt.tp(x + 0.2, 1.3, 0); HL.push([p[0], p[1], p[2], LC.pale, 0.7]); }
      for (const z of [-0.95, 0.95]) { const c = e > 0 ? LC.pale : '#ff4a3a'; Bt.cyl(x + e * 0.03, 1.05, z, 0.09, 0.05, c, { rz: PI / 2, glow: true, ink: 0.01 }); const p = Bt.tp(x + e * 0.15, 1.05, z); HL.push([p[0], p[1], p[2], c, 0.45]); }
    }
    // the bogies and their wheels
    for (const bx of [-(L / 2 - 2.6), L / 2 - 2.6]) {
      Bt.box(bx, 0.5, 0, 2.6, 0.42, W - 0.5, '#2f2a30', { ink: 0.02 });
      for (const dx of [-0.8, 0.8]) for (const s of [-1, 1]) Bt.cyl(bx + dx, 0.42, s * (W / 2 - 0.45), 0.42, 0.14, '#3a3440', { rx: PI / 2, ink: 0.01 });
    }
  }
  // ------------------------------------------------------------ the far scenery in the dusk haze (no dither): the land round the pad (less the
  // canals running on out of it), hills, the Dragon Gate's hill (its barred tunnel facing the town, the river coming out of it), the far tower
  // on its hill, the rest of the town's roofs and their lit windows.
  // o: { pad: [w, d], cuts: [[x0, x1, z0, z1]…] (land left out: canals), gate: [angle, r], tower: [angle, r], hills: [[a0, arc, r, n]…],
  //      town: [[a0, arc, r0, r1, n]…], seed }   (angles as cos/sin in x/z: 0 = +x, π/2 = +z)
  const DOME = new THREE.SphereGeometry(1, 16, 8, 0, TAU2, 0, PI / 2);
  function rectMinus(outer, holes) {
    const [x0, x1, z0, z1] = outer, xs = [x0, x1], out = [];
    for (const h of holes) if (h[1] > x0 && h[0] < x1) xs.push(clamp(h[0], x0, x1), clamp(h[1], x0, x1));
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < 0.05) continue;
      const mid = (a + b) / 2; let segs = [[z0, z1]];
      for (const h of holes) if (h[0] <= mid && h[1] >= mid) segs = segs.flatMap(([s, e]) => (h[3] <= s || h[2] >= e ? [[s, e]] : [[s, h[2]], [h[3], e]].filter(([u, v]) => v - u > 0.05)));
      for (const [s, e] of segs) out.push([a, b, s, e]);
    }
    return out;
  }
  function far(root, o) {
    const g = new THREE.Group(); root.add(g);
    const R = rng(o.seed || 7), HL = [], Bf = Batch(), tm = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: TK.grad });
    const [pw, pd] = o.pad, cuts = o.cuts || [];
    // the land
    for (const r of rectMinus([-420, 420, -420, 420], [[-pw / 2, pw / 2, -pd / 2, pd / 2], ...cuts])) Bf.box((r[0] + r[1]) / 2, -0.08, (r[2] + r[3]) / 2, r[1] - r[0], 0.12, r[3] - r[2], '#545a4f', { ink: 0 });
    // the canals' and the river's walls where they run on out of the pad (one long stone face a side, the coping, the mud line)
    for (const c of cuts) {
      const ax = c[1] - c[0] >= c[3] - c[2];
      for (const [e, sd] of ax ? [[c[2], 1], [c[3], -1]] : [[c[0], 1], [c[1], -1]]) {
        const inPad = ax ? Math.abs(e) < pd / 2 - 0.01 : Math.abs(e) < pw / 2 - 0.01;
        const segs = !inPad ? [ax ? [c[0], c[1]] : [c[2], c[3]]] : ax ? [[c[0], -pw / 2], [pw / 2, c[1]]] : [[c[2], -pd / 2], [pd / 2, c[3]]];
        for (const [a, b] of segs) {
          if (b - a < 0.5) continue;
          const m = (a + b) / 2, L = b - a;
          if (ax) Bf.box(m, -1.3, e - sd * 0.3, L, 2.6, 0.6, STONE, { ink: 0 }).box(m, 0.02, e - sd * 0.3, L, 0.12, 0.75, STONE_L, { ink: 0 }).box(m, -1.32, e + sd * 0.012, L, 0.26, 0.03, MOSS, { ink: 0 }).box(m, -2.3, e + sd * 0.02, L, 0.3, 0.05, MUD, { ink: 0 });
          else Bf.box(e - sd * 0.3, -1.3, m, 0.6, 2.6, L, STONE, { ink: 0 }).box(e - sd * 0.3, 0.02, m, 0.75, 0.12, L, STONE_L, { ink: 0 }).box(e + sd * 0.012, -1.32, m, 0.03, 0.26, L, MOSS, { ink: 0 }).box(e + sd * 0.02, -2.3, m, 0.05, 0.3, L, MUD, { ink: 0 });
        }
      }
    }
    const near = o.near === undefined ? 6 : o.near, avoid = o.avoid || [];
    const clear = (x, z, m) => !(Math.abs(x) < pw / 2 + near + m && Math.abs(z) < pd / 2 + near + m) && ![...cuts, ...avoid].some(c => x > c[0] - 5 - m && x < c[1] + 5 + m && z > c[2] - 5 - m && z < c[3] + 5 + m);
    // the hills
    const hl = [];
    for (const [a0, arc, r, n] of o.hills || []) for (let i = 0; i < n; i++) { const a = a0 + R() * arc, rr = r + R() * 80; hl.push({ x: Math.cos(a) * rr, z: Math.sin(a) * rr, s: 45 + R() * 55, h: 20 + R() * 34, ry: R() * PI, c: ['#3f5560', '#4a5f66', '#37505a', '#52676b'][i % 4] }); }
    if (hl.length) { const im = new THREE.InstancedMesh(DOME, tm, hl.length), col = new THREE.Color(); hl.forEach((b, i) => { im.setMatrixAt(i, M4(b.x, -3, b.z, b.s, b.h, b.s * 0.8, b.ry)); im.setColorAt(i, col.set(b.c)); }); im.frustumCulled = false; g.add(im); }
    // the Dragon Gate: a stone face in the hill where the river comes out, the arch (dark), its old bars, the jammed gate's timbers behind, a big
    // faded carp carved over the arch, the old water mark on the stone. o.gate: { x, z, ry } (ry: its face's way; down the river, −x)
    if (o.gate) {
      const cx = o.gate.x, cz = o.gate.z;
      Bf.at(cx, 0, cz, o.gate.ry === undefined ? -PI / 2 : o.gate.ry, () => {
        Bf.ball(0, -4, -52, 62, 56, 50, '#30434c', { ink: 0, lo: true });
        Bf.box(-11.5, 7.7, -2, 11, 20.6, 4, '#6f6a62', { ink: 0.12 }).box(11.5, 7.7, -2, 11, 20.6, 4, '#6f6a62', { ink: 0.12 }).box(0, 14.6, -2, 12, 6.8, 4, '#6f6a62', { ink: 0.12 });
        for (let x = -5.5; x <= 5.5; x += 1) { const top = 4 + Math.sqrt(Math.max(0, 36 - x * x)); if (top < 11.2) Bf.box(x, (top + 11.2) / 2, -2, 1.02, 11.2 - top, 4, '#6f6a62', { ink: 0 }); }
        Bf.box(0, 3.9, -3.6, 12.2, 12.6, 0.3, '#121419', { ink: 0 });
        for (let i = 0; i <= 12; i++) { const t = PI * i / 12; Bf.box(Math.cos(t) * 6.35, 4 + Math.sin(t) * 6.35, 0.2, 1.6, 0.7, 0.8, i % 2 ? '#8a857b' : '#7b766c', { ink: 0.06, rz: t + PI / 2 }); }
        for (const s of [-1, 1]) Bf.box(s * 6.35, 0.8, 0.2, 1.6, 6.4, 0.8, '#837e74', { ink: 0.06 });
        for (let x = -5.25; x <= 5.3; x += 1.05) { const top = 4 + Math.sqrt(Math.max(0, 36 - x * x)) - 0.2; Bf.box(x, (top - 2.4) / 2, -0.6, 0.26, top + 2.4, 0.26, '#3b302a', { ink: 0.03 }); }
        for (const y of [-0.6, 2.6, 6.2]) Bf.box(0, y, -0.6, 11.6, 0.3, 0.3, '#3b302a', { ink: 0.03 });
        if (!risen()) Bf.box(-2.4, 2.2, -2.6, 5.4, 7.6, 0.5, '#4d3a2c', { ink: 0.04, ry: 0.35, rz: 0.06 });
        Bf.ball(0, 12.8, 0.3, 3.0, 1.15, 0.5, '#8a6448', { ink: 0.06 }).box(3.4, 13.3, 0.3, 1.6, 1.8, 0.4, '#7d5a40', { ink: 0.05, rz: -0.6 }).ball(-2.1, 13.1, 0.75, 0.25, 0.25, 0.2, '#2b2235', { ink: 0 });
        Bf.box(0, -1.32, 0.03, 34, 0.26, 0.05, MOSS, { ink: 0 }).box(0, -2.25, 0.04, 34, 0.3, 0.06, MUD, { ink: 0 });
        for (const s of [-1, 1]) Bf.box(s * 9.5, 1.5, 1.2, 2.4, 3.4, 2.4, '#5d6a55', { ink: 0.04 }).ball(s * 9.5, 3.6, 1.2, 1.8, 1.3, 1.6, '#55684a', { ink: 0.04, lo: true });
      });
    }
    // the far tower on its hill: five tiers, a lamp lit in two of them
    if (o.tower) {
      const [a, r] = o.tower, x = Math.cos(a) * r, z = Math.sin(a) * r, y0 = 17;
      Bf.ball(x, -8, z, 42, 26, 36, '#3a5059', { ink: 0, lo: true });
      for (let k = 0; k < 5; k++) {
        const ww = 7.4 - k * 1.15, yb = y0 + k * 4.3;
        Bf.box(x, yb + 1.6, z, ww, 3.2, ww, '#d6cbb6', { ink: 0.1 }).pyr(x, yb + 3.1, z, ww + 3.6, 1.5, ww + 3.6, '#3f444c', { ink: 0.1 });
        if (k === 1 || k === 3) { const d = ww / 2 + 0.05, dx = -Math.cos(a), dz = -Math.sin(a); Bf.box(x + dx * d, yb + 1.6, z + dz * d, Math.abs(dz) * 1.2 + 0.1, 1.2, Math.abs(dx) * 1.2 + 0.1, LIT, { glow: true, ink: 0 }); HL.push([x + dx * (d + 0.5), yb + 1.6, z + dz * (d + 0.5), LIT, 0.35]); }
      }
      Bf.cyl(x, y0 + 21.5 + 2, z, 0.3, 4, '#3f444c', { ink: 0.06 }).ball(x, y0 + 21.5 + 1.2, z, 0.7, 0.7, 0.7, '#3f444c', { ink: 0.05 });
    }
    Bf.build(g, { fade: false, shadow: false });
    // the rest of the town: white walls, dark roofs (instanced), lit windows (points) on the faces toward you
    const W = [], Rf = [], LP = [];
    for (const [a0, arc, r0, r1, n] of o.town || []) for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
      const a = a0 + R() * arc, rr = r0 + R() * (r1 - r0), x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (!clear(x, z, 6)) continue;
      i++;
      const w = 5 + R() * 6, d = 4.5 + R() * 4, h = R() < 0.35 ? 5.8 + R() * 1.6 : 2.9 + R() * 1.2, ry = -a + PI / 2 + (R() - 0.5) * 0.3;
      W.push({ x, z, w, d, h, ry, c: ['#c9c1af', '#bfb6a3', '#d1c9b8', '#b8af9c'][i % 4] }); Rf.push({ x, z, w: w + 0.8, d: d + 1.0, h: 1.6 + d * 0.18, y: h, ry });
      if (R() < 0.75) { const fx = -Math.cos(a), fz = -Math.sin(a); LP.push([x + fx * (d / 2 + 0.3) + (R() - 0.5) * w * 0.6 * fz, 1.2 + R() * (h - 1.6), z + fz * (d / 2 + 0.3) - (R() - 0.5) * w * 0.6 * fx]); }
    }
    if (W.length) {
      const iw = new THREE.InstancedMesh(G.box, tm, W.length), ir = new THREE.InstancedMesh(PRISM, tm, Rf.length), col = new THREE.Color();
      W.forEach((b, i) => { iw.setMatrixAt(i, M4(b.x, b.h / 2, b.z, b.w, b.h, b.d, b.ry)); iw.setColorAt(i, col.set(b.c)); });
      Rf.forEach((b, i) => { ir.setMatrixAt(i, M4(b.x, b.y + b.h / 3, b.z, b.w, b.h, b.d, b.ry)); ir.setColorAt(i, col.set('#41464e')); });
      iw.frustumCulled = ir.frustumCulled = false; g.add(iw, ir);
    }
    const TR = [];
    for (let i = 0, tries = 0; i < (o.trees || 36) && tries < 400; tries++) { const a = R() * TAU2, rr = 30 + R() * 130, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (!clear(x, z, 2) || W.some(b => Math.abs(b.x - x) < b.w / 2 + 2 && Math.abs(b.z - z) < b.d / 2 + 2)) continue; i++; TR.push({ x, z, s: 1.6 + R() * 1.6 }); }
    if (TR.length) { const it = new THREE.InstancedMesh(G.ico1 || BALL, tm, TR.length), col = new THREE.Color(); TR.forEach((t, i) => { it.setMatrixAt(i, M4(t.x, t.s * 1.3, t.z, t.s, t.s * 1.15, t.s)); it.setColorAt(i, col.set(['#4c6b45', '#56744a', '#46603f'][i % 3])); }); it.frustumCulled = false; g.add(it); }
    if (LP.length) {
      const pos = new Float32Array(LP.length * 3); LP.forEach((p, i) => pos.set(p, i * 3));
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 2.4, map: TK.glowTex, color: '#ffbf6a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; g.add(pts);
    }
    halos(g, HL);
    return g;
  }
  // ------------------------------------------------------------ the ferry and the train as objects of their own (the engine moves them)
  // boat(o) → a group: the hull rocks a little on the water (userData.anim(t)); userData { deck, stand, seats, lantern } (BOAT, local coords)
  function boat(o = {}) {
    const g = new THREE.Group(), inner = new THREE.Group(), HL = [], Bt = Batch();
    g.add(inner); boatPieces(Bt, HL, o);
    Bt.build(inner, { fade: o.fade !== false, shadow: true });
    halos(inner, HL);
    const ph = (o.seed || 0) * 1.7;
    g.userData = Object.assign({}, BOAT, { inner, anim(t) { inner.rotation.x = Math.sin(t * 1.1 + ph) * 0.025; inner.rotation.z = Math.sin(t * 0.8 + ph) * 0.012; inner.position.y = Math.sin(t * 1.4 + ph) * 0.025; } });
    return g;
  }
  // train(dest) → the railcar; userData { L, W, floor, doors (x of its doors), boards (its two destination boards), setDest(text) }
  function train(dest = '') {
    const g = new THREE.Group(), HL = [], Bt = Batch();
    trainPieces(Bt, HL);
    Bt.build(g, { fade: true, shadow: true });
    halos(g, HL);
    const opt = { bg: '#1b1a22', fg: '#ffcf6a', edge: '#1b1a22', px: 512 }, boards = [];
    for (const e of [-1, 1]) { const b = sign(dest || ' ', 1.8, 0.34, opt); b.position.set(e * (TRAIN.L / 2 + 0.06), 2.68, 0); b.rotation.y = e * PI / 2; g.add(b); boards.push(b); }
    g.userData = { L: TRAIN.L, W: TRAIN.W, floor: 1.0, doors: [-5.4, 5.4], boards, board: boards[1],
      setDest(s) { for (const b of boards) { b.material.map = signTex(s || ' ', Object.assign({ w: 1.8, h: 0.34 }, opt)); b.material.needsUpdate = true; } } };
    return g;
  }
  // ------------------------------------------------------------ a pad's frame: the root at P, one batch, halos (HL), shimmer (SH), solids
  // (S / C in pad coords, stored in world coords), signs, spots, grounds (the decks' heights), willows, water, the map's painter
  function frame(P, T) {
    const root = new THREE.Group(); root.position.set(P.x, P.y, P.z);
    const K = { P, T, root, Bt: Batch(), HL: [], SH: [], solids: [], signs: [], spots: {}, grounds: [], wil: [], wat: [], pm: painter(P.w, P.d), anims: [] };
    K.S = (x, z, hw, hd, rot = 0) => { K.solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot }); };
    K.C = (x, z, r) => { K.solids.push({ x: P.x + x, z: P.z + z, r }); };
    K.spot = (k, x, z, yaw) => { K.spots[k] = { x, z, yaw }; };
    K.board = (k, x, y, z, ry, w, h, o = {}) => { const s = sign(o.text !== undefined ? o.text : sgn(T, k), w, h, o); s.position.set(x, y, z); s.rotation.y = ry; root.add(s); return s; };
    K.read = (k, x, z) => { K.signs.push({ k, x, z }); };
    K.house = h => { const r = house(K.Bt, K.HL, h); K.S(h.x, h.z, r.hw, r.hd); K.pm.rect(h.x - h.w / 2, h.x + h.w / 2, h.z - h.d / 2, h.z + h.d / 2, '#5a5560', true); return r; };
    K.ground = (lx, lz) => { let y = null; for (const g of K.grounds) { const v = g(lx, lz); if (v !== null && v !== undefined && (y === null || v > y)) y = v; } return y === null ? 0 : y; };
    return K;
  }
  // a lantern post: a dark pole, an arm, a lantern; its light on the water if the water's near (o.sh: [dx, dz] toward the water)
  function lampPost(K, x, z, o = {}) {
    const h = o.h || 3.3, k = o.k || 'orange', Bt = K.Bt;
    Bt.box(x, 0.1, z, 0.42, 0.2, 0.42, STONE, { ink: 0.02 }).cyl(x, h / 2, z, 0.075, h, '#3a3036', { ink: 0.02 });
    const ax = o.arm ? o.arm[0] : 0.55, az = o.arm ? o.arm[1] : 0;
    Bt.bar(x, h - 0.12, z, x + ax, h - 0.12, z + az, 0.06, '#3a3036', { ink: 0.01 });
    const p = hang(Bt, K.HL, x + ax, h - 0.15, z + az, 0.16, k, o.s || 0.85);
    if (o.sh) K.SH.push([p[0], p[2], k, o.sh[0], o.sh[1], o.len || 3.6]);
    K.C(x, z, 0.22);
    return p;
  }
  // a bench (along x, its seat facing +z; ry turns it)
  function bench(Bt, x, z, ry = 0, L = 1.8) {
    Bt.at(x, 0, z, ry, () => {
      Bt.box(0, 0.45, 0, L, 0.08, 0.46, '#8a6a4a', { ink: 0.02 }).box(0, 0.78, -0.24, L, 0.34, 0.06, '#7d5c40', { ink: 0.02, rx: -0.12 });
      for (const s of [-1, 1]) Bt.box(s * (L / 2 - 0.15), 0.22, 0, 0.1, 0.44, 0.42, '#4a3424', { ink: 0.01 }).box(s * (L / 2 - 0.15), 0.6, -0.24, 0.08, 0.36, 0.06, '#4a3424', { ink: 0.01 });
    });
  }
  // a potted plant / a shrub in a tub
  function pot(Bt, x, z, s = 1, c = '#4f7442') {
    Bt.cyl(x, 0.25 * s, z, 0.32 * s, 0.5 * s, '#8a5a3c', { ink: 0.02 }).ball(x, 0.75 * s, z, 0.45 * s, 0.42 * s, 0.45 * s, c, { ink: 0.02, lo: true });
  }
  // a tied-up boat resting on the mud at low water (on its side a little), or floating (o.float); o.roof: false (an open boat)
  function oldBoat(K, x, z, ry, o = {}) {
    const Bt = K.Bt, fl = o.float !== undefined ? o.float : risen(), tilt = fl ? 0 : (o.tilt || 0.12);
    Bt.at(x, o.y !== undefined ? o.y : fl ? WL : WATER + 0.1, z, ry, () => Bt.atM(new THREE.Matrix4().makeRotationX(tilt), () => boatPieces(Bt, K.HL, { lamp: false, oar: false, roof: o.roof })));
  }
  // ------------------------------------------------------------ part 2's lanterns (W-B2). A carp lantern: red-orange paper, a gold belly, two
  // ribs, a forked tail, fins, round eyes and an open mouth, its head toward its own +x (ry turns it), tipped up a little as if it leaps; its
  // glow goes in HL. A plain paper lantern drying (no glow), and a lantern's bare bamboo frame (the lantern maker's half-made ones).
  const CARP = { body: '#ff6a3c', belly: '#ffbe6a', fin: '#ff8c4a', dark: '#c8402a' };
  function carpLan(Bt, HL, x, y, z, ry = 0, s = 1, o = {}) {
    const tip = o.tip === undefined ? 0.28 : o.tip;
    Bt.at(x, y, z, ry, () => Bt.atM(new THREE.Matrix4().makeRotationZ(tip), () => {
      Bt.ball(0, 0, 0, 0.44 * s, 0.22 * s, 0.2 * s, CARP.body, { glow: true, lo: true, ink: 0.022 * s });
      Bt.ball(0.04 * s, -0.08 * s, 0, 0.34 * s, 0.12 * s, 0.16 * s, CARP.belly, { glow: true, lo: true, ink: 0 });
      for (const rx0 of [0.12, -0.14]) { const f = Math.sqrt(1 - Math.pow(rx0 / 0.44, 2)); Bt.cyl(rx0 * s, 0, 0, 0.22 * s * f + 0.006 * s, 0.02 * s, CARP.dark, { rz: PI / 2, d: 0.2 * s * f + 0.006 * s, ink: 0, six: true, glow: true }); }
      for (const sg of [-1, 1]) Bt.box(-0.56 * s, sg * 0.1 * s, 0, 0.3 * s, 0.17 * s, 0.03 * s, CARP.fin, { glow: true, rz: -sg * 0.62, ink: 0.012 * s });
      Bt.box(-0.02 * s, 0.22 * s, 0, 0.26 * s, 0.1 * s, 0.025 * s, CARP.dark, { glow: true, rz: -0.18, ink: 0.01 * s });
      for (const sg of [-1, 1]) Bt.box(0.14 * s, -0.13 * s, sg * 0.17 * s, 0.14 * s, 0.03 * s, 0.08 * s, CARP.fin, { glow: true, ry: sg * 0.5, ink: 0 });
      for (const sg of [-1, 1]) { Bt.cyl(0.3 * s, 0.05 * s, sg * 0.15 * s, 0.05 * s, 0.02 * s, '#fff6e6', { rx: PI / 2, six: true, glow: true, ink: 0 }); Bt.cyl(0.31 * s, 0.05 * s, sg * 0.163 * s, 0.025 * s, 0.01 * s, INK, { rx: PI / 2, six: true, ink: 0 }); }
      Bt.cyl(0.43 * s, -0.01 * s, 0, 0.06 * s, 0.03 * s, '#7a2418', { rz: PI / 2, six: true, ink: 0 });
    }));
    const p = Bt.tp(x, y, z); HL.push([p[0], p[1], p[2], CARP.body, o.k === undefined ? 0.5 : o.k]);
    return p;
  }
  function dryLan(Bt, x, y, z, c = '#efe2c4', s = 1) {
    const rx = 0.3 * s, ry = 0.36 * s;
    Bt.ball(x, y, z, rx, ry, rx, c, { lo: true, ink: 0.022 * s });
    for (const h of [-0.2, 0.2]) Bt.cyl(x, y + h * s, z, rx * Math.sqrt(1 - Math.pow(h / 0.36, 2)) + 0.006 * s, 0.016 * s, '#b8a07a', { ink: 0 });
    Bt.cyl(x, y + ry, z, 0.14 * s, 0.07 * s, '#2f2622', { ink: 0 }).cyl(x, y - ry, z, 0.14 * s, 0.07 * s, '#2f2622', { ink: 0 });
  }
  function frameLan(Bt, x, y, z, s = 1) {
    const rx = 0.3 * s, ry = 0.36 * s, BB = '#c9a25a', N = 8;
    for (const hh of [-0.22, 0, 0.22]) { const r = rx * Math.sqrt(1 - Math.pow(hh / 0.36, 2)); for (let i = 0; i < N; i++) { const a0 = i / N * TAU2, a1 = (i + 1) / N * TAU2; Bt.bar(x + Math.cos(a0) * r, y + hh * s, z + Math.sin(a0) * r, x + Math.cos(a1) * r, y + hh * s, z + Math.sin(a1) * r, 0.016 * s, BB, { ink: 0 }); } }
    const pts = []; for (let k = 0; k <= 5; k++) { const t = -PI / 2 + k / 5 * PI; pts.push([Math.cos(t) * rx, Math.sin(t) * ry]); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI, ca = Math.cos(a), sa = Math.sin(a); for (let k = 0; k < 5; k++) for (const sg of [-1, 1]) Bt.bar(x + sg * pts[k][0] * ca, y + pts[k][1], z + sg * pts[k][0] * sa, x + sg * pts[k + 1][0] * ca, y + pts[k + 1][1], z + sg * pts[k + 1][0] * sa, 0.016 * s, BB, { ink: 0 }); }
    Bt.cyl(x, y + ry, z, 0.14 * s, 0.07 * s, '#2f2622', { ink: 0 }).cyl(x, y - ry, z, 0.14 * s, 0.07 * s, '#2f2622', { ink: 0 });
  }
  // a carp lantern pole: bamboo on a stone foot, a crossbar, two carps hung from its ends leaping away from each other (ry: the crossbar's
  // heading); o.sh: [dx, dz] toward the water (their light on it)
  function carpPole(K, x, z, o = {}) {
    const Bt = K.Bt, h = o.h || 3.7, ry = o.ry || 0, c = Math.cos(ry), sn = Math.sin(ry), arm = 0.62;
    Bt.box(x, 0.12, z, 0.36, 0.24, 0.36, STONE, { ink: 0.02 }).cyl(x, h / 2, z, 0.055, h, '#9a8a52', { ink: 0.02 });
    for (const yy of [0.9, 1.9, 2.9]) Bt.cyl(x, yy, z, 0.068, 0.04, '#7d6e3e', { ink: 0 });
    Bt.bar(x - c * (arm + 0.12), h - 0.1, z + sn * (arm + 0.12), x + c * (arm + 0.12), h - 0.1, z - sn * (arm + 0.12), 0.05, '#7d6e3e', { ink: 0.01 });
    for (const sg of [-1, 1]) {
      const ax = x + sg * c * arm, az = z - sg * sn * arm;
      Bt.box(ax, h - 0.38, az, 0.02, 0.5, 0.02, INK, { ink: 0 });
      const p = carpLan(Bt, K.HL, ax, h - 0.85, az, ry + (sg > 0 ? 0 : PI), o.s || 0.9, { k: 0.55 });
      if (o.sh) K.SH.push([p[0], p[2], CARP.body, o.sh[0], o.sh[1], o.len || 2.4]);
    }
    K.C(x, z, 0.2);
  }
  // (part 2) a street gate: two square wooden posts on stone feet, a tie beam and a head beam that barely pass the posts, braces (a wide
  // gate), a small tiled roof with its ridge, the name board between the beams, a lantern inside each post: a plain town gate, never a
  // shrine's. → the board's middle (batch coordinates)
  function streetGate(Bt, HL, x, z, ry, w = 5, o = {}) {
    const H = o.h || 4.4, bw = Math.min(2.7, w - 0.6);
    let mid = null;
    Bt.at(x, 0, z, ry, () => {
      for (const s of [-1, 1]) {
        Bt.box(s * w / 2, 0.22, 0, 0.62, 0.44, 0.62, STONE, { ink: 0.03 }).box(s * w / 2, (H + 0.44) / 2, 0, 0.36, H - 0.44, 0.36, WOODD, { ink: 0.03 });
        if (w > 4) Bt.bar(s * (w / 2 - 0.18), H - 1.05, 0, s * (w / 2 - 0.75), H - 0.36, 0, 0.14, WOOD, { t2: 0.2, ink: 0.01 });
      }
      Bt.box(0, H - 1.55, 0, w, 0.26, 0.28, WOOD, { ink: 0.02 }).box(0, H - 0.2, 0, w + 0.6, 0.34, 0.4, WOODD, { ink: 0.03 });
      Bt.box(0, H - 0.88, 0, bw, 1.0, 0.16, '#3e2a22', { ink: 0.03 });
      for (const s of [-1, 1]) Bt.box(s * (bw / 2 + 0.05), H - 0.88, 0, 0.1, 1.08, 0.22, WOOD, { ink: 0.01 });
      Bt.box(0, H + 0.02, 0, w + 1.2, 0.08, 1.2, WOOD, { ink: 0.01 });
      Bt.roof(0, H + 0.06, 0, w + 1.6, 0.75, 1.5, ROOF, { ink: 0.04 });
      Bt.box(0, H + 0.82, 0, w + 1.3, 0.2, 0.26, RIDGE, { ink: 0.03 });
      for (const s of [-1, 1]) Bt.box(s * (w / 2 + 0.68), H + 0.9, 0, 0.22, 0.3, 0.3, RIDGE, { ink: 0.02 });
      for (const s of [-1, 1]) hang(Bt, HL, s * (w / 2 - 0.55), H - 1.68, 0, 0.18, o.lamp || 'orange', 0.8);
      mid = Bt.tp(0, H - 0.88, 0);
    });
    return mid;
  }
  // ------------------------------------------------------------ the pads. Their geography (world): the station west, the old town, the night
  // market east, all along the river (each pad's +z side); the Dragon Gate's hill up the river past the market (the river comes out of its
  // tunnel), the far tower on its hill to the north, low sun in the west.
  const GATE_X = -172, TOWER_W = [-417, -437];
  const polar = (P, wx, wz) => [Math.atan2(wz - P.z, wx - P.x), Math.hypot(wx - P.x, wz - P.z)];
  const HILLS = [[-2.95, 1.6, 235, 8], [-1.35, 1.1, 250, 6], [0.55, 1.05, 245, 5], [1.65, 1.05, 235, 5], [2.75, 0.6, 300, 3]];
  // finishing a pad: the batch, halos, shimmer, willows, water → MERB.build's contract
  function finish(K, o = {}) {
    K.Bt.build(K.root, { shadow: true });
    if (K.nc) K.nc.build(K.root, { shadow: false });
    if (K.over) K.over.build(K.root, { shadow: K.overShadow !== false, over: true });
    halos(K.root, K.HL);
    const sh = shimmer(K.root, K.SH), wl = willows(K.root, K.wil);
    if (K.wat.length) water(K.root, K.wat);
    const anims = K.anims;
    return { root: K.root, solids: K.solids, ground: K.ground, map: (ctx, k) => K.pm.draw(ctx, k), spots: K.spots, signs: K.signs, walk: o.walk, indoor: !!o.indoor,
      anim(dt, t) { RIPPLE.offset.set(t * 0.012, t * 0.005); RIPPLE_UP.offset.set(t * 0.016, t * 0.006); if (sh) sh.userData.uT.value = t; if (wl) wl.userData.sway(t); for (const f of anims) f(dt, t); } };
  }
  // the town map's picture (the station's board): hills and the Dragon Gate, the river, the canal, the old town's roofs, the market, the inn,
  // the piers, you-are-here at the station (the board's title is the sign's text, at its top)
  function drawMap(c, w, h) {
    const X = v => w * v, Y = v => h * v;
    c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a9b98f'; c.beginPath(); c.ellipse(X(0.9), Y(0.42), X(0.16), Y(0.22), 0, 0, TAU2); c.fill(); c.beginPath(); c.ellipse(X(0.62), Y(0.27), X(0.2), Y(0.1), 0, 0, TAU2); c.fill();
    c.fillStyle = '#86a7b4'; c.fillRect(0, Y(0.7), X(0.86), Y(0.11)); c.fillRect(X(0.34), Y(0.5), X(0.5), Y(0.045));
    c.fillStyle = '#2b2235'; c.beginPath(); c.arc(X(0.86), Y(0.75), Y(0.07), PI, 0); c.fill();
    c.fillStyle = '#d2c3a5'; for (const [x, y, ww, hh] of [[0.36, 0.36, 0.09, 0.1], [0.47, 0.37, 0.07, 0.09], [0.37, 0.57, 0.08, 0.09], [0.48, 0.57, 0.1, 0.09], [0.66, 0.38, 0.12, 0.1], [0.66, 0.58, 0.13, 0.08]]) c.fillRect(X(x), Y(y), X(ww), Y(hh));
    c.strokeStyle = '#2b2235'; c.lineWidth = Y(0.012); c.beginPath(); c.moveTo(X(0.02), Y(0.36)); c.lineTo(X(0.28), Y(0.36)); c.stroke();
    for (const [x, col] of [[0.16, '#e0894a'], [0.45, '#c4607e'], [0.72, '#e2b23e']]) { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(0.64), Y(0.045), 0, TAU2); c.fill(); }
    c.fillStyle = '#a8643c'; c.fillRect(X(0.12), Y(0.22), X(0.05), Y(0.08));
    for (const x of [0.1, 0.4, 0.75]) { c.fillStyle = '#7a5a3a'; c.fillRect(X(x), Y(0.68), X(0.012), Y(0.05)); }
    c.fillStyle = '#d9453a'; c.beginPath(); c.arc(X(0.16), Y(0.44), Y(0.05), 0, TAU2); c.fill(); c.strokeStyle = '#d9453a'; c.lineWidth = Y(0.012); c.beginPath(); c.arc(X(0.16), Y(0.44), Y(0.085), 0, TAU2); c.stroke();
  }
  const B = {};
  // ------------------------------------------------------------ the station (60 × 40): the end of the line. The raised platform (steps and a
  // ramp up), its canopy and clock, the track in from the west's haze to a buffer stop, the little station house, the forecourt (the town
  // map, benches, lantern posts and their strings), the gate arch east to the old town, the river quay and the ferry's pier along the south.
  B.station = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, RT = 0.3, PY = 0.9, pm = K.pm;
    pm.rect(-30, 30, -20, 20, '#8f897e').rect(-30, 30, -17.4, -13.8, '#55505a').rect(-30, 30, 13, 20, '#3f6a72').rect(-24, 25.5, -13.4, -7.8, '#b5ab9c', true);
    paving(K.root, [[-30, 30, -20, -13.4, 0, 0, '#5d5856'], [-30, 30, -13.4, 13, 0, 0, '#8f897e']]);
    flags(Bt, -26, 22, -5.6, 12.4, 2.2, '#7f796f');
    // the track: ballast, sleepers, the rails from the west's haze to the buffer stop
    Bt.box(-137, 0.06, -15.6, 326, 0.12, 3.6, '#6a625c', { ink: 0 });
    for (let x = -44; x < 24; x += 0.8) Bt.box(x, 0.15, -15.6, 0.26, 0.08, 2.5, '#4e4036', { ink: 0 });
    for (const s of [-0.72, 0.72]) Bt.box(-138, RT - 0.06, -15.6 + s, 324, 0.12, 0.1, '#8d8f98', { ink: 0.015 });
    Bt.at(24.8, 0, -15.6, 0, () => {
      for (const s of [-0.72, 0.72]) Bt.bar(-1.5, RT, s, 0, 1.15, s, 0.14, '#5a4a40', { t2: 0.14, ink: 0.02 });
      Bt.box(0, 0.8, 0, 0.3, 0.9, 2.3, '#6b5a4c', { ink: 0.03 }).box(-0.18, 0.95, 0, 0.06, 0.36, 2.0, '#c9443a', { ink: 0 });
      for (const s of [-0.6, 0, 0.6]) Bt.box(-0.22, 0.95, s, 0.04, 0.36, 0.22, '#efe4c8', { ink: 0 });
      Bt.cyl(-0.2, 1.42, 0, 0.12, 0.08, '#ff4a3a', { rz: PI / 2, glow: true, ink: 0.01 });
    });
    HL.push([24.5, 1.42, -15.6, '#ff4a3a', 0.45]);
    // beyond the track: a fence, shrubs and round trees
    for (let x = -29; x <= 26; x += 2.5) Bt.box(x, 0.55, -18.7, 0.1, 1.1, 0.1, '#4a3a34', { ink: 0.01 });
    for (const y of [0.45, 0.95]) Bt.box(-1.5, y, -18.7, 55.5, 0.06, 0.05, '#4a3a34', { ink: 0 });
    for (const [x, s] of [[-26, 1.2], [-17, 0.9], [-7, 1.1], [6, 1.0], [17, 1.25]]) { Bt.cyl(x, 1.1 * s, -19.4, 0.16 * s, 2.2 * s, '#5b4c3e', { ink: 0.02 }).ball(x, 2.7 * s, -19.4, 1.5 * s, 1.3 * s, 1.5 * s, '#4c6b45', { ink: 0.04, lo: true }); }
    for (let x = -28; x < 26; x += 3.1) Bt.ball(x + 1.2, 0.4, -18.1, 0.75, 0.55, 0.6, x % 2 ? '#56744a' : '#4f6c45', { ink: 0.02, lo: true });
    // the platform: stone, the yellow line, the steps up from the forecourt, the ramp at its east end, a fence at its west end
    Bt.box(-2, PY / 2, -10.6, 44, PY, 5.6, '#8a847a', { ink: 0.03 });
    Bt.box(-2, PY + 0.03, -10.6, 44, 0.06, 5.4, '#a49d90', { ink: 0 }).box(-2, PY + 0.065, -12.75, 44, 0.02, 0.14, '#d9b54a', { ink: 0 });
    flags(Bt, -24, 20, -12.5, -7.9, 2.0, '#8f897e', PY + 0.07);
    for (let i = 0; i < 3; i++) { const hgt = PY * (3 - i) / 4; Bt.box(-1, hgt / 2, -7.5 + i * 0.6, 6, hgt, 0.6, i % 2 ? '#9a9488' : '#a7a195', { ink: 0.02 }); }
    for (let i = 0; i < 11; i++) { const hgt = PY * (1 - (i + 0.5) / 11); Bt.box(20.25 + i * 0.5, hgt / 2, -10.6, 0.52, hgt, 5.6, '#8a847a', { ink: 0 }); }
    Bt.box(22.75, PY / 2 + 0.02, -10.6, Math.hypot(5.5, PY), 0.06, 5.4, '#a49d90', { ink: 0.02, rz: -Math.atan2(PY, 5.5) });
    for (const z of [-13.1, -11.6, -10.1, -8.6]) Bt.box(-24.05, PY + 0.5, z, 0.1, 1.0, 0.1, '#4a3a34', { ink: 0.01 });
    Bt.box(-24.05, PY + 0.92, -10.85, 0.08, 0.07, 4.6, '#4a3a34', { ink: 0 }); K.S(-24.1, -10.6, 0.1, 2.8);
    K.grounds.push((x, z) => {
      if (z < -13.4 || z > -6.0) return null;
      if (z <= -7.8) { if (x >= -24 && x <= 20) return PY; if (x > 20 && x <= 25.5) return PY * (25.5 - x) / 5.5; return null; }
      if (x >= -4 && x <= 2) return PY * (3 - Math.min(2, Math.floor((z + 7.8) / 0.6))) / 4;
      return null;
    });
    // the canopy: posts down the platform's middle, a shallow tiled roof, lanterns under it, the clock; the name board toward the track
    for (const x of [-14, -8, -2, 4, 10]) { Bt.cyl(x, PY + 1.6, -10.6, 0.12, 3.2, '#4a3a34', { ink: 0.02 }); K.C(x, -10.6, 0.2); }
    const Bc = Batch(); K.over = Bc;
    Bc.box(-2, PY + 3.15, -10.6, 26, 0.2, 0.3, '#4a3a34', { ink: 0.02 });
    for (const x of [-14, -8, -2, 4, 10]) Bc.box(x, PY + 3.1, -10.6, 0.2, 0.16, 4.8, '#4a3a34', { ink: 0.01 });
    for (let x = -15; x <= 11; x += 1.3) Bc.box(x, PY + 3.32, -10.6, 0.1, 0.1, 5.3, '#5a4a40', { ink: 0 });
    Bc.roof(-2, PY + 3.25, -10.6, 29, 0.9, 5.6, ROOF, { ink: 0.05 }).box(-2, PY + 4.2, -10.6, 28.4, 0.22, 0.3, RIDGE, { ink: 0.03 });
    for (const x of [-11, 1, 7]) hang(Bt, HL, x, PY + 3.05, -10.6, 0.3, 'cream', 0.8);
    {
      const cx = -5, cy = PY + 2.35, cz = -10.6;
      Bt.box(cx, cy + 0.6, cz, 0.06, 0.5, 0.06, INK, { ink: 0 }).cyl(cx, cy, cz, 0.38, 0.14, '#3a3440', { rx: PI / 2, ink: 0.02 });
      for (const s of [-1, 1]) {
        const z = cz + s * 0.085, hx = s > 0 ? 1 : -1;
        Bt.cyl(cx, cy, cz + s * 0.072, 0.32, 0.01, '#fff6df', { rx: PI / 2, ink: 0 });
        Bt.bar(cx, cy, z, cx + hx * 0.13 * Math.sin(3.84), cy + 0.13 * Math.cos(3.84), z, 0.035, INK, { ink: 0, t2: 0.01 }).bar(cx, cy, z, cx + hx * 0.24 * Math.sin(2.1), cy + 0.24 * Math.cos(2.1), z, 0.022, INK, { ink: 0, t2: 0.01 });
      }
    }
    K.board('station', -2, PY + 2.55, -13.32, PI, 3.4, 0.62, { bg: '#3e2a22', fg: '#ffe6b0', px: 640 });
    for (const x of [-3.4, -0.6]) Bt.box(x, PY + 3.0, -13.28, 0.04, 0.5, 0.04, INK, { ink: 0 });
    // benches on the platform (facing the track), the timetable
    for (const x of [-11, 6]) { Bt.at(0, PY, 0, 0, () => bench(Bt, x, -9.0, PI)); K.S(x, -9.0, 0.95, 0.3); }
    Bt.at(8, PY, -8.25, 0, () => { for (const s of [-1, 1]) Bt.cyl(s * 0.95, 1.0, 0, 0.05, 2.0, '#3a3036', { ink: 0.02 }); Bt.box(0, 1.55, 0, 2.1, 0.72, 0.08, '#3a3036', { ink: 0.02 }); });
    K.board('timetable', 8, PY + 1.55, -8.3, PI, 1.9, 0.56, { bg: '#26303a', fg: '#ffe6b0', px: 512 });
    K.S(8, -8.25, 1.05, 0.12); K.read('timetable', 8, -9.4);
    // the station house: white walls, a lit door, its name board; plants by the door
    K.house({ x: -16, z: -4.9, w: 12, d: 5.8, fl: 1, face: 's', door: 0, lit: 0.85, seed: 11 });
    K.board('station', -16, 2.9, -1.83, 0, 3.6, 0.62, { bg: '#3e2a22', fg: '#ffe6b0', px: 640 }); K.read('station', -16, -0.6);
    for (const x of [-19.2, -12.8]) { pot(Bt, x, -1.4, 1.0); K.C(x, -1.4, 0.38); }
    // the forecourt: the town map, lantern posts, benches by the river, a closed kiosk
    Bt.at(8, 0, 1.0, 0, () => {
      for (const s of [-1, 1]) Bt.cyl(s * 1.4, 1.15, 0, 0.07, 2.3, '#4a3424', { ink: 0.02 });
      Bt.box(0, 1.45, -0.05, 2.85, 1.78, 0.1, '#4a3424', { ink: 0.03 }).roof(0, 2.42, 0, 3.3, 0.45, 0.7, ROOF, { ink: 0.03 });
    });
    K.board('map', 8, 1.45, 1.02, 0, 2.6, 1.56, { px: 640, draw: drawMap, drawKey: 'vesmap', textY: 0.1, fs: 0.13, bg: '#f3ead6' });
    K.S(8, 1.0, 1.5, 0.15); K.read('map', 8, 2.4);
    for (const x of [-21, -4, 12]) lampPost(K, x, 11.9, { arm: [0, 0.55], sh: [0, 1, 0.6] });
    lampPost(K, -9.6, -1.5, { k: 'cream' }); lampPost(K, 20.5, -1.5, {});
    lanString(Bt, HL, [-21, 3.17, 11.9], [-4, 3.17, 11.9], 5, 0.55); lanString(Bt, HL, [-4, 3.17, 11.9], [12, 3.17, 11.9], 5, 0.55);
    lanString(Bt, HL, [-10.2, 3.0, -1.85], [-4, 3.17, 11.9], 5, 0.7, ['cream', 'orange', 'cream', 'red']); lanString(Bt, HL, [-21.8, 3.0, -1.85], [-21, 3.17, 11.9], 5, 0.7, ['orange', 'cream', 'red', 'cream']);
    for (const x of [-12, 4]) { bench(Bt, x, 10.6, 0); K.S(x, 10.6, 0.95, 0.3); }
    K.house({ x: 14.5, z: -4.6, w: 4.4, d: 3.2, fl: 1, face: 's', shut: true, lit: 0, backs: false, seed: 5 });
    pot(Bt, 17.5, -2.6, 0.8, '#5d7a46'); K.C(17.5, -2.6, 0.3);
    K.wil.push({ x: -26.6, z: 11.2, ry: -PI / 2, s: 1.1 }, { x: 18.2, z: 11.3, ry: -PI / 2, s: 0.95 }); K.C(-26.45, 11.2, 0.35); K.C(18.35, 11.3, 0.32);
    // the west's low wall and hedge (the track's haze beyond), the gate arch east and the houses beside it
    Bt.box(-29.4, 0.45, 2.5, 0.6, 0.9, 20, STONE, { ink: 0.03 }).box(-29.4, 0.95, 2.5, 0.72, 0.1, 20.1, STONE_L, { ink: 0.02 });
    for (let z = -6.5; z < 12; z += 2.4) Bt.ball(-29.4, 1.25, z, 0.8, 0.5, 1.1, '#4f6c45', { ink: 0.02, lo: true });
    const gm = gateArch(Bt, HL, 25, 2, PI / 2, 6.2, { h: 4.8 });
    K.board('gate', gm[0] - 0.1, gm[1], gm[2], -PI / 2, 2.5, 0.9, { bg: '#3e2a22', fg: '#ffd88a', px: 512 });
    K.C(25, -1.1, 0.48); K.C(25, 5.1, 0.48); K.read('gate', 22.4, 2);
    K.house({ x: 27.8, z: -5.0, w: 4.6, d: 7, fl: 2, face: 'w', door: 1.2, lit: 0.7, lant: 'orange', seed: 21 });
    K.house({ x: 27.8, z: 9.0, w: 4.6, d: 6, fl: 1, face: 'w', pent: true, lit: 0.5, seed: 22 });
    pot(Bt, 26.2, 12.55, 0.8); K.C(26.2, 12.55, 0.4);
    // the river: the quay's wall, mud at its foot, a boat left on the mud, the ferry's pier
    wallRun(Bt, 'x', -30, 30, 13, 1);
    mudflat(Bt, 2, 13.9, 7, 1.6, 0, 6, 4); mudflat(Bt, 23, 13.8, 5, 1.4, 0, 4, 9);
    oldBoat(K, 9, 14.75, 0.05, { tilt: 0.14 });
    const J = jetty(Bt, HL, K.SH, { ex: -16, ez: 13, dx: 0, dz: 1, len: 4.2, w: 2.6 });
    K.board('ferry', J.sign[0], J.sign[1], J.sign[2], J.sign[3], 1.3, 0.44, { bg: '#7a2f2a', fg: '#fff3d8', px: 384 }); K.C(J.sign[0], J.sign[2] + 0.08, 0.12); K.read('ferry', J.read[0], J.read[1]);
    K.grounds.push((x, z) => (x >= J.rect[0] && x <= J.rect[1] && z >= J.rect[2] && z <= J.rect[3] ? 0.14 : null));
    pm.rect(J.rect[0], J.rect[1], J.rect[2], J.rect[3], '#8a6a4a', true);
    waterSolids(K.S, -30, 30, 13, 20, [J.hole]);
    K.wat.push([-420, GATE_X - P.x, 13, 27]);
    // the spots
    K.spot('platform', -4, -11, PI); K.spot('gate', 22.4, 2, PI / 2); K.spot('map', 8, 2.4, PI); K.spot('entry', -2, 4, PI / 2);
    K.spot('pier', J.spot.x, J.spot.z, J.spot.yaw); K.spot('toOld', 28, 2, -PI / 2);
    K.spots.boatAt = J.boatAt; K.spots.trainAt = { x: -2, z: -15.6, ry: 0, y: RT };
    // the far scenery: the river on east to the Dragon Gate's hill, the track west, the town east and north
    far(K.root, { pad: [60, 40], cuts: [[-420, GATE_X - P.x, 13, 27]], avoid: [[-420, -24, -20, -11]], gate: { x: GATE_X - P.x, z: 20 }, tower: polar(P, TOWER_W[0], TOWER_W[1]),
      hills: HILLS, town: [[-1.3, 2.0, 44, 150, 44], [-2.9, 1.5, 44, 110, 16], [0.8, 1.7, 40, 120, 18]], near: 3, seed: 3 });
    return finish(K, { walk: [-28, 28, -12.7, 18] });
  };
  // ------------------------------------------------------------ the old town's pieces: the water stage, the river god's shrine, the well, a
  // garden wall, the carp pictures (the stage's faded board, a faded banner)
  const stopName = (T, k) => { let s = ''; try { s = T && T.stop ? T.stop(k) : ''; } catch (e) { /* */ } return s || ({ zh: { station: '车站', old: '古镇', market: '夜市', craft: '手艺街', tea: '茶馆' }, ja: { station: '駅', old: '古町', market: '夜市', craft: '職人通り', tea: '茶屋' } }[langNow()] || {})[k] || ''; };
  function drawCarp(c, w, h) {
    c.fillStyle = '#6d4a3a'; c.fillRect(0, 0, w, h);
    const R = rng(23); c.fillStyle = 'rgba(160,140,120,0.25)'; for (let i = 0; i < 40; i++) c.fillRect(R() * w, R() * h, 2 + R() * 18, 1 + R() * 2);
    c.globalAlpha = 0.5;
    c.strokeStyle = '#cdb48c'; c.lineWidth = h * 0.03;
    for (let i = 0; i < 3; i++) { const y = h * (0.74 + i * 0.08); c.beginPath(); c.moveTo(w * 0.06, y); for (let k = 0; k < 6; k++) c.quadraticCurveTo(w * (0.13 + k * 0.15), y - h * 0.06, w * (0.2 + k * 0.15), y); c.stroke(); }
    c.fillStyle = '#d98a4a'; c.beginPath(); c.ellipse(w * 0.45, h * 0.46, w * 0.19, h * 0.22, -0.12, 0, TAU2); c.fill();
    c.beginPath(); c.moveTo(w * 0.61, h * 0.44); c.lineTo(w * 0.79, h * 0.16); c.lineTo(w * 0.74, h * 0.46); c.lineTo(w * 0.8, h * 0.74); c.closePath(); c.fill();
    c.fillStyle = '#e8b070'; c.beginPath(); c.ellipse(w * 0.45, h * 0.25, w * 0.07, h * 0.07, 0.3, 0, TAU2); c.fill();
    c.strokeStyle = '#a9562e'; c.lineWidth = h * 0.02; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * (0.4 + i * 0.05), h * 0.46, h * 0.12, -0.9, 0.9); c.stroke(); }
    c.fillStyle = '#2b2235'; c.beginPath(); c.arc(w * 0.32, h * 0.42, h * 0.035, 0, TAU2); c.fill();
    c.globalAlpha = 1;
  }
  function drawBanner(c, w, h) {
    c.fillStyle = '#b9a888'; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.55; c.fillStyle = '#c9703e';
    c.beginPath(); c.ellipse(w * 0.5, h * 0.42, w * 0.26, h * 0.2, 0, 0, TAU2); c.fill();
    c.beginPath(); c.moveTo(w * 0.5, h * 0.6); c.lineTo(w * 0.22, h * 0.8); c.lineTo(w * 0.5, h * 0.72); c.lineTo(w * 0.78, h * 0.8); c.closePath(); c.fill();
    c.fillStyle = '#2b2235'; c.beginPath(); c.arc(w * 0.42, h * 0.3, w * 0.04, 0, TAU2); c.arc(w * 0.58, h * 0.3, w * 0.04, 0, TAU2); c.fill();
    c.globalAlpha = 0.3; c.fillStyle = '#7d6a58'; c.fillRect(0, h * 0.9, w, h * 0.1); c.globalAlpha = 1;
  }
  // a white garden wall with a dark tiled coping, from (x0, z0) to (x1, z1) (axis-aligned)
  function gwall(K, x0, z0, x1, z1, h = 2.4) {
    const ax = Math.abs(x1 - x0) >= Math.abs(z1 - z0), L = ax ? Math.abs(x1 - x0) : Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    K.Bt.box(mx, 0.25, mz, ax ? L : 0.5, 0.5, ax ? 0.5 : L, PLINTH, { ink: 0.02 }).box(mx, (h + 0.5) / 2, mz, ax ? L : 0.36, h - 0.5, ax ? 0.36 : L, WALL, { ink: 0.04 });
    K.Bt.roof(mx, h, mz, ax ? L + 0.3 : 0.9, 0.45, ax ? 0.9 : L + 0.3, ROOF, { ink: 0.03, ry: ax ? 0 : PI / 2 });
    if (ax) K.S(mx, mz, L / 2, 0.3); else K.S(mx, mz, 0.3, L / 2);
  }
  // (part 2) the carp play's painted backdrop: a night sky and a moon, cloud scrolls, cliffs with pines, the waterfall in their gap, mist and
  // waves at its foot, and the little carp leaping up the falls (the town's own play: never the old cartoon's picture)
  function drawCarpFall(c, w, h) {
    const R = rng(31), L = Math.max(2, h * 0.009), ink = (lw = L) => { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2556'); g.addColorStop(0.55, '#3a3c78'); g.addColorStop(1, '#6a5c8e'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,240,200,0.9)'; for (let i = 0; i < 40; i++) c.fillRect(R() * w, R() * h * 0.45, 2, 2);
    c.fillStyle = 'rgba(255,236,180,0.18)'; c.beginPath(); c.arc(w * 0.82, h * 0.2, h * 0.17, 0, TAU2); c.fill();
    c.fillStyle = '#f6e7b4'; c.beginPath(); c.arc(w * 0.82, h * 0.2, h * 0.11, 0, TAU2); c.fill(); ink();
    // cloud scrolls (a row of round puffs with a curl at each end)
    const cloud = (x, y, s) => {
      c.fillStyle = '#cfc6e6'; c.beginPath(); for (const [dx, dy, r] of [[-1.4, 0.15, 0.45], [-0.7, -0.15, 0.6], [0.1, -0.25, 0.7], [0.9, -0.05, 0.55], [1.5, 0.15, 0.4]]) { c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU2); }
      c.fill(); c.fillRect(x - 1.6 * s, y + 0.1 * s, 3.3 * s, 0.45 * s);
      for (const e of [-1, 1]) { c.beginPath(); for (let t = 0; t < 3 * PI; t += 0.2) { const r = 0.32 * s * (1 - t / (3 * PI)); const px = x + e * 1.7 * s + Math.cos(e * t) * r, py = y + 0.35 * s + Math.sin(e * t) * r; if (t) c.lineTo(px, py); else c.moveTo(px, py); } ink(L * 0.8); }
    };
    cloud(w * 0.14, h * 0.16, h * 0.075); cloud(w * 0.36, h * 0.09, h * 0.06); cloud(w * 0.62, h * 0.14, h * 0.065);
    // the cliffs (dark green-blue, lighter ledges) and the pines on them
    const cliff = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h))); c.closePath(); c.fill(); ink(L * 1.3); };
    cliff([[0, 0.34], [0.12, 0.3], [0.22, 0.36], [0.33, 0.27], [0.41, 0.31], [0.43, 1], [0, 1]], '#2e4a52');
    cliff([[1, 0.38], [0.88, 0.33], [0.78, 0.4], [0.66, 0.29], [0.58, 0.32], [0.56, 1], [1, 1]], '#2e4a52');
    c.strokeStyle = '#4d6c6a'; c.lineWidth = L * 1.2; for (const [x0, y0, x1] of [[0.03, 0.5, 0.3], [0.08, 0.62, 0.38], [0.02, 0.74, 0.25], [0.62, 0.5, 0.95], [0.6, 0.64, 0.86], [0.7, 0.76, 0.98]]) { c.beginPath(); c.moveTo(x0 * w, y0 * h); c.lineTo(x1 * w, (y0 + 0.02) * h); c.stroke(); }
    const pine = (x, y, s) => { c.fillStyle = '#1f3a34'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - s * (1 - k * 0.22), y - k * s * 0.55); c.lineTo(x, y - (k + 1.4) * s * 0.55); c.lineTo(x + s * (1 - k * 0.22), y - k * s * 0.55); c.closePath(); c.fill(); ink(L * 0.8); } };
    for (const [x, y, s] of [[0.06, 0.33, 0.035], [0.17, 0.32, 0.03], [0.3, 0.29, 0.04], [0.7, 0.31, 0.04], [0.84, 0.35, 0.032], [0.94, 0.38, 0.03]]) pine(x * w, y * h, s * w * 0.5);
    // the waterfall: pale streaks falling from the lip, foam and mist at its foot
    c.fillStyle = '#9ccbe0'; c.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.62);
    c.strokeStyle = '#f2fbff'; c.lineWidth = L * 1.5; for (let i = 0; i < 14; i++) { const x = w * (0.425 + i * 0.0115); c.beginPath(); c.moveTo(x, h * (0.3 + R() * 0.05)); c.lineTo(x + (R() - 0.5) * 4, h * (0.86 + R() * 0.05)); c.stroke(); }
    c.beginPath(); c.moveTo(w * 0.42, h * 0.3); c.quadraticCurveTo(w * 0.5, h * 0.27, w * 0.58, h * 0.3); ink(L * 1.4);
    // the waves (rows of scalloped blue with white crests) and the mist over them
    for (let row = 0; row < 3; row++) {
      const y = h * (0.82 + row * 0.07), r = h * 0.06;
      c.fillStyle = ['#3d73a0', '#2f6290', '#26527c'][row];
      c.beginPath(); c.moveTo(0, h); for (let x = -r + (row % 2) * r; x < w + r * 2; x += r * 2) c.arc(x, y + r, r, PI, 0); c.lineTo(w, h); c.closePath(); c.fill();
      c.strokeStyle = '#eef7ff'; c.lineWidth = L * 1.2; for (let x = -r + (row % 2) * r; x < w + r * 2; x += r * 2) { c.beginPath(); c.arc(x, y + r, r * 0.7, PI * 1.1, PI * 1.9); c.stroke(); }
    }
    c.fillStyle = 'rgba(240,246,255,0.75)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * (0.38 + i * 0.03), h * (0.86 + (i % 2) * 0.02), h * (0.04 + R() * 0.03), 0, TAU2); c.fill(); }
    // the little carp, leaping up the falls (head up), drops flying off it
    c.save(); c.translate(w * 0.5, h * 0.55); c.rotate(-1.15);
    const S = h * 0.2;
    c.fillStyle = '#ff7a3c'; c.beginPath(); c.moveTo(-1.0 * S, 0); c.lineTo(-1.45 * S, -0.42 * S); c.quadraticCurveTo(-1.25 * S, 0, -1.45 * S, 0.42 * S); c.closePath(); c.fill(); ink();
    c.beginPath(); c.ellipse(0, 0, S, S * 0.38, 0, 0, TAU2); c.fill(); ink(L * 1.3);
    c.fillStyle = '#ffc070'; c.beginPath(); c.ellipse(0.05 * S, 0.17 * S, S * 0.75, S * 0.14, 0, 0, TAU2); c.fill();
    c.strokeStyle = '#c8452a'; c.lineWidth = L; for (let i = 0; i < 5; i++) for (const yy of [-0.14, 0.06]) { c.beginPath(); c.arc((-0.55 + i * 0.22) * S, yy * S, S * 0.11, -1.2, 1.2); c.stroke(); }
    c.fillStyle = '#ff9a50'; c.beginPath(); c.moveTo(-0.25 * S, -0.36 * S); c.quadraticCurveTo(0.05 * S, -0.62 * S, 0.3 * S, -0.34 * S); c.closePath(); c.fill(); ink();
    c.beginPath(); c.moveTo(0.2 * S, 0.3 * S); c.lineTo(0.05 * S, 0.58 * S); c.lineTo(0.38 * S, 0.33 * S); c.closePath(); c.fill(); ink();
    c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(0.68 * S, -0.1 * S, S * 0.1, 0, TAU2); c.fill(); ink(L * 0.8); c.fillStyle = INK; c.beginPath(); c.arc(0.7 * S, -0.1 * S, S * 0.05, 0, TAU2); c.fill();
    c.beginPath(); c.moveTo(0.98 * S, 0.06 * S); c.quadraticCurveTo(1.25 * S, 0.3 * S, 1.1 * S, 0.5 * S); ink(L * 0.9);
    c.restore();
    c.fillStyle = '#e8f6ff'; for (let i = 0; i < 12; i++) { const a = R() * TAU2, d = h * (0.2 + R() * 0.12); c.beginPath(); c.ellipse(w * 0.5 + Math.cos(a) * d * 1.2, h * 0.6 + Math.sin(a) * d * 0.7, 3 + R() * 4, 5 + R() * 5, a, 0, TAU2); c.fill(); }
    // the painted cloth's grain
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 160; i++) c.fillRect(R() * w, R() * h, 1 + R() * 3, 1);
  }
  // (part 2) the carp play's poster: red paper, the title (the sign's text) over a carp leaping a wave under a big moon
  function drawPoster(c, w, h) {
    c.fillStyle = '#c9443a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ffd88a'; c.lineWidth = w * 0.02; c.strokeRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9);
    c.fillStyle = '#f6e7b4'; c.beginPath(); c.arc(w * 0.5, h * 0.56, w * 0.3, 0, TAU2); c.fill();
    c.fillStyle = '#2f6290'; c.beginPath(); c.moveTo(w * 0.1, h * 0.9); for (let i = 0; i < 4; i++) c.arc(w * (0.2 + i * 0.2), h * 0.8, w * 0.1, PI, 0); c.lineTo(w * 0.9, h * 0.9); c.closePath(); c.fill();
    c.strokeStyle = '#eef7ff'; c.lineWidth = w * 0.015; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * (0.2 + i * 0.2), h * 0.8, w * 0.07, PI * 1.1, PI * 1.9); c.stroke(); }
    c.save(); c.translate(w * 0.5, h * 0.58); c.rotate(-0.9);
    const S = w * 0.22;
    c.fillStyle = '#ff7a3c'; c.beginPath(); c.moveTo(-0.95 * S, 0); c.lineTo(-1.4 * S, -0.4 * S); c.lineTo(-1.25 * S, 0); c.lineTo(-1.4 * S, 0.4 * S); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(0, 0, S, S * 0.4, 0, 0, TAU2); c.fill(); c.strokeStyle = INK; c.lineWidth = w * 0.012; c.stroke();
    c.fillStyle = '#ffc070'; c.beginPath(); c.ellipse(0.05 * S, 0.18 * S, S * 0.72, S * 0.14, 0, 0, TAU2); c.fill();
    c.fillStyle = INK; c.beginPath(); c.arc(0.66 * S, -0.1 * S, S * 0.07, 0, TAU2); c.fill();
    c.restore();
  }
  // the water stage on its stilts in the river (its front toward −z, the bank): dusty, its curtain drawn, its lanterns dead, a faded carp
  // on its board, a carp weathervane on the roof. lit (part 2, stageLit): in use for rehearsals, its lanterns lit (and a string of them under
  // the front beam, footlights), the curtain drawn back to the sides, the painted backdrop hung at the back, two rows of cut-out waves
  // (part 2) the lit stage's cut-out waves: flat boards painted with a row of curling waves, blue, their crests white, outlined in ink (a
  // canvas with no background, alpha-tested); rows [[z, w, h, shift]] in one mesh, facing the audience (−z) and from behind alike
  let WAVE_T = null;
  function waveTex() {
    if (WAVE_T) return WAVE_T;
    WAVE_T = TK.canvasTex(1536, 128, (c, w, h) => {
      const N = 7, u = w / N, Y = f => h * f;
      const outline = () => {
        c.beginPath(); c.moveTo(0, h);
        for (let i = 0; i < N; i++) {
          const a = i * u;
          c.lineTo(a, Y(0.66));
          c.bezierCurveTo(a + u * 0.28, Y(0.64), a + u * 0.34, Y(0.1), a + u * 0.62, Y(0.08));
          c.bezierCurveTo(a + u * 0.86, Y(0.06), a + u * 0.97, Y(0.3), a + u * 0.86, Y(0.44));
          c.bezierCurveTo(a + u * 0.8, Y(0.5), a + u * 0.7, Y(0.42), a + u * 0.74, Y(0.34));
          c.bezierCurveTo(a + u * 0.8, Y(0.5), a + u * 0.9, Y(0.66), a + u, Y(0.66));
        }
        c.lineTo(w, h); c.closePath();
      };
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a9ccc'); g.addColorStop(0.5, '#2f6a9e'); g.addColorStop(1, '#1f4a78');
      outline(); c.fillStyle = g; c.fill();
      c.save(); outline(); c.clip(); c.strokeStyle = 'rgba(160,205,235,0.75)'; c.lineWidth = Y(0.035); c.lineCap = 'round';
      for (let i = 0; i < N; i++) { const a = i * u; for (const k of [0.12, 0.24]) { c.beginPath(); c.moveTo(a + u * (0.05 + k), Y(0.95)); c.bezierCurveTo(a + u * (0.25 + k), Y(0.7), a + u * (0.3 + k * 0.6), Y(0.3 + k), a + u * (0.55 + k * 0.4), Y(0.2 + k)); c.stroke(); } }
      c.restore();
      c.strokeStyle = '#f4fbff'; c.fillStyle = '#f4fbff'; c.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const a = i * u;
        c.lineWidth = Y(0.09); c.beginPath(); c.moveTo(a + u * 0.42, Y(0.24)); c.bezierCurveTo(a + u * 0.52, Y(0.1), a + u * 0.8, Y(0.08), a + u * 0.86, Y(0.3)); c.stroke();
        c.lineWidth = Y(0.05); c.beginPath(); c.arc(a + u * 0.79, Y(0.37), Y(0.07), -0.3, PI * 1.1); c.stroke();
        for (const [dx, dy, r] of [[0.95, 0.2, 0.035], [1.0, 0.1, 0.025], [0.92, 0.05, 0.02]]) { c.beginPath(); c.arc(a + u * dx, Y(dy), Y(r), 0, TAU2); c.fill(); }
      }
      outline(); c.strokeStyle = INK; c.lineWidth = Y(0.045); c.lineJoin = 'round'; c.stroke();
    });
    WAVE_T.wrapS = THREE.RepeatWrapping;
    return WAVE_T;
  }
  function waveRows(rows) {
    const pos = [], uv = [], idx = [];
    rows.forEach(([z, w, h, du], k) => { const b = k * 4; pos.push(-w / 2, 0, z, w / 2, 0, z, w / 2, h, z, -w / 2, h, z); uv.push(du, 0, du + 1, 0, du + 1, 1, du, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: waveTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
    m.renderOrder = 1; return m;
  }
  function waterStage(K, cx, cz, lit = false) {
    const Bt = K.Bt, W = 12, D = 8, FY = 0.8, WD = '#5a4436', RED = '#7e4a40';
    Bt.at(cx, 0, cz, 0, () => {
      for (const x of [-5.4, -1.8, 1.8, 5.4]) for (const z of [-3.4, 0, 3.4]) {
        Bt.box(x, (FY - 0.15 + WATER - 0.5) / 2, z, 0.34, FY - 0.15 - WATER + 0.5, 0.34, WD, { ink: 0.02 });
        Bt.box(x, -1.32, z, 0.38, 0.26, 0.38, MOSS, { ink: 0 }).box(x, -2.25, z, 0.4, 0.3, 0.4, MUD, { ink: 0 });
      }
      for (const z of [-3.4, 3.4]) { Bt.bar(-5.4, -1.7, z, 0, 0.4, z, 0.12, WD, { ink: 0.01 }); Bt.bar(5.4, -1.7, z, 0, 0.4, z, 0.12, WD, { ink: 0.01 }); }
      Bt.box(0, FY, 0, W, 0.3, D, '#6b5444', { ink: 0.04 }).box(0, FY + 0.17, 0, W - 0.2, 0.04, D - 0.2, '#7d6a58', { ink: 0 });
      for (let x = -5.5; x < 5.6; x += 0.9) Bt.box(x, FY + 0.195, 0, 0.03, 0.01, D - 0.3, '#665446', { ink: 0 });
      // the back wall (a painted panel of waves, faded), the side walls, the front pillars and beam
      Bt.box(0, FY + 2.45, 3.8, W - 0.4, 4.5, 0.25, '#5e534d', { ink: 0.04 });
      if (!lit) for (let i = 0; i < 4; i++) Bt.box(0, FY + 0.9 + i * 0.55, 3.66, W - 1.4, 0.08, 0.03, '#7a8a8a', { ink: 0 });
      for (const s of [-1, 1]) Bt.box(s * 5.85, FY + 2.45, 1.0, 0.25, 4.5, 5.4, '#5e534d', { ink: 0.04 });
      for (const s of [-1, 1]) { Bt.cyl(s * 5.6, FY + 2.4, -3.7, 0.2, 4.6, RED, { ink: 0.03 }); Bt.box(s * 5.6, FY + 0.25, -3.7, 0.5, 0.2, 0.5, '#4a3a32', { ink: 0.02 }); }
      Bt.box(0, FY + 4.62, -3.7, W + 0.2, 0.42, 0.36, RED, { ink: 0.03 }).box(0, FY + 5.25, -3.82, 3.45, 1.05, 0.12, '#4a3424', { ink: 0.03 });
      // the curtain, drawn: folds of faded red, a valance (lit: gathered to the sides, a gold cord round each)
      if (!lit) for (let i = 0; i < 16; i++) { const x = -5.1 + i * 0.68; Bt.box(x, FY + 2.25, -3.35 + (i % 2) * 0.08, 0.7, 4.0, 0.08, i % 2 ? '#5e2a30' : '#6b3038', { ink: 0 }); }
      else for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) Bt.box(s * (5.25 - i * 0.24), FY + 2.25, -3.3 + (i % 2) * 0.1, 0.3, 4.0, 0.14, i % 2 ? '#8a2e36' : '#a33a40', { ink: 0.01 });
        Bt.box(s * 4.95, FY + 1.7, -3.28, 0.9, 0.1, 0.32, '#e0b040', { ink: 0 });
      }
      Bt.box(0, FY + 4.15, -3.48, W - 0.8, 0.5, 0.1, '#7a3a3e', { ink: 0.02 });
      for (let i = 0; i < 12; i++) Bt.box(-5.0 + i * 0.91, FY + 3.86, -3.5, 0.5, 0.14, 0.08, '#8a6a3a', { ink: 0 });
      // the roof: hipped, its corners turned up; the carp weathervane
      const ry0 = FY + 4.85;
      Bt.pyr(0, ry0, 0.1, W + 2.6, 2.4, D + 2.4, ROOF, { ink: 0.06 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.bar(sx * (W / 2 + 0.6), ry0 + 0.05, 0.1 + sz * (D / 2 + 0.6), sx * (W / 2 + 1.5), ry0 + 0.55, 0.1 + sz * (D / 2 + 1.5), 0.14, ROOF, { t2: 0.28, ink: 0.03 });
      Bt.cyl(0, ry0 + 2.6, 0.1, 0.04, 1.3, INK, { ink: 0 });
      Bt.ball(0.05, ry0 + 3.1, 0.1, 0.42, 0.17, 0.06, '#b8683a', { ink: 0.015 }).box(0.55, ry0 + 3.14, 0.1, 0.3, 0.3, 0.04, '#a5592e', { ink: 0.015, rz: 0.6 }).ball(-0.2, ry0 + 3.15, 0.15, 0.03, 0.03, 0.03, INK, { ink: 0 });
      // the dead lanterns at the front's corners (grey paper, unlit), one torn (lit: two new red ones, a string of them under the beam,
      // footlights along the front edge, two rows of cut-out waves for the carp play)
      if (!lit) for (const s of [-1, 1]) {
        const x = s * 5.1, y = FY + 3.85, z = -4.3;
        Bt.box(x, y + 0.55, z, 0.02, 0.3, 0.02, INK, { ink: 0 }).ball(x, y, z, 0.3, 0.36, 0.3, s < 0 ? '#a89c8a' : '#988c7a', { ink: 0.02, lo: true });
        Bt.cyl(x, y + 0.36, z, 0.15, 0.08, '#2f2622', { ink: 0 }).cyl(x, y - 0.36, z, 0.15, 0.08, '#2f2622', { ink: 0 });
        if (s > 0) Bt.box(x + 0.18, y - 0.1, z - 0.18, 0.04, 0.3, 0.2, '#3a2c26', { ink: 0, ry: 0.6 });
      }
      else {
        for (const s of [-1, 1]) { const p = hang(Bt, K.HL, s * 5.1, FY + 4.4, -4.3, 0.2, 'red', 1.05, { k: 0.7 }); K.SH.push([p[0], p[2], 'red', 0, -1, 2.2], [p[0], p[2], 'red', s, 0, 3.2]); }
        lanString(Bt, K.HL, [-5.3, FY + 4.38, -3.95], [5.3, FY + 4.38, -3.95], 7, 0.3, ['red', 'gold', 'red', 'cream'], 0.48);
        for (let i = 0; i < 9; i++) {
          const x = -4.8 + i * 1.2;
          Bt.box(x, FY + 0.22, -3.66, 0.3, 0.06, 0.22, '#2f2622', { ink: 0.01 }).box(x, FY + 0.35, -3.66, 0.22, 0.2, 0.16, LC.cream, { glow: true, ink: 0.012 }).box(x, FY + 0.465, -3.66, 0.27, 0.03, 0.2, '#2f2622', { ink: 0 });
          const p = Bt.tp(x, FY + 0.4, -3.6); K.HL.push([p[0], p[1], p[2], LC.gold, 0.3]);
        }
        for (const z of [-2.3, -1.5]) for (let i = 0; i < 5; i++) Bt.box(-4.4 + i * 2.2, FY + 0.32, z + 0.14, 0.05, 0.26, 0.26, WD, { ink: 0 });
        const p = Bt.tp(0, FY + 2.6, -0.5); K.HL.push([p[0], p[1], p[2], LIT, 0.45, true]);
      }
      // a few steps down to the water at its side (the old landing), dry now
      for (let i = 0; i < 4; i++) Bt.box(6.4 + i * 0.01, FY - 0.25 - i * 0.55, -1.8 + i * 0.6, 0.9, 0.18, 0.6, '#6b5444', { ink: 0.02 });
    });
    const cb = sign('', 3.25, 0.88, { draw: drawCarp, drawKey: 'carp', bg: '#6d4a3a' }); cb.position.set(cx, FY + 5.25, cz - 3.9); cb.rotation.y = PI; K.root.add(cb);
    if (lit) {
      const bd = sign('', W - 1.5, 4.05, { draw: drawCarpFall, drawKey: 'carpfall', bg: '#1b2556', px: 1024, edge: '#3e2a22' }); bd.position.set(cx, FY + 2.42, cz + 3.6); bd.rotation.y = PI; K.root.add(bd);
      const wv = waveRows([[-2.3, 10.6, 0.62, 0], [-1.5, 10.6, 0.84, 0.5]]); wv.position.set(cx, FY + 0.19, cz); K.root.add(wv);
      K.anims.push((dt, t) => { wv.material.map.offset.x = Math.sin(t * 0.7) * 0.035; });
    }
    K.pm.rect(cx - W / 2, cx + W / 2, cz - D / 2, cz + D / 2, lit ? '#8a5a40' : '#5a4a40', true);
  }
  // the river god's little shrine (its front toward +z): a stone base, white walls, red pillars, a tiled roof with a carp on its ridge, the
  // carp figure inside, offerings, two candles
  function shrine(K, x, z) {
    const Bt = K.Bt, RED = '#9a3b2e';
    Bt.at(x, 0, z, 0, () => {
      Bt.box(0, 0.2, 0, 2.6, 0.4, 2.0, STONE, { ink: 0.03 }).box(0, 0.45, 0.25, 2.3, 0.1, 1.4, STONE_L, { ink: 0.02 });
      Bt.box(0, 1.35, -0.4, 2.0, 1.8, 1.0, WALL, { ink: 0.04 }).box(0, 1.3, 0.11, 1.3, 1.25, 0.04, '#2a2228', { ink: 0 });
      for (const s of [-1, 1]) Bt.cyl(s * 0.88, 1.4, 0.55, 0.07, 1.9, RED, { ink: 0.02 });
      Bt.box(0, 2.3, 0.55, 2.05, 0.14, 0.14, RED, { ink: 0.02 }).box(0, 2.1, 0.58, 1.6, 0.1, 0.06, '#c9443a', { ink: 0 });
      Bt.roof(0, 2.4, 0.0, 2.9, 0.95, 2.3, ROOF, { ink: 0.05 }).box(0, 3.4, 0.0, 2.6, 0.18, 0.24, RIDGE, { ink: 0.02 });
      for (const s of [-1, 1]) Bt.bar(s * 1.05, 3.4, 0, s * 1.6, 3.7, 0, 0.16, RIDGE, { t2: 0.2, ink: 0.02 });
      Bt.ball(0, 3.66, 0, 0.3, 0.13, 0.06, '#c0703a', { ink: 0.015 }).box(0.36, 3.72, 0, 0.2, 0.22, 0.04, '#b0602e', { ink: 0.015, rz: 0.7 });
      Bt.box(0, 0.98, 0.0, 1.0, 0.1, 0.5, WOODD, { ink: 0.01 });
      Bt.ball(0, 1.2, -0.05, 0.24, 0.12, 0.08, '#d27a3c', { ink: 0.015 }).box(0.27, 1.25, -0.05, 0.14, 0.18, 0.03, '#c0602e', { ink: 0, rz: 0.6 });
      for (const s of [-1, 1]) { Bt.cyl(s * 0.36, 1.1, 0.12, 0.03, 0.14, '#f3ead6', { ink: 0 }).ball(s * 0.36, 1.22, 0.12, 0.025, 0.045, 0.025, LC.gold, { glow: true, ink: 0 }); }
      for (const [ox, c] of [[-0.18, '#e0a040'], [0.18, '#c9443a']]) Bt.ball(ox, 1.08, 0.2, 0.08, 0.08, 0.08, c, { ink: 0 });
      Bt.box(0, 0.75, 0.92, 0.9, 0.5, 0.42, WOOD, { ink: 0.02 }).box(0, 1.01, 0.92, 0.8, 0.03, 0.32, '#3a2a22', { ink: 0 });
      for (const s of [-0.1, 0, 0.1]) Bt.box(s, 1.2, 0.92, 0.012, 0.36, 0.012, '#6b4a32', { ink: 0 });
    });
    const p = K.Bt.tp(x, 1.22, z + 0.12); K.HL.push([p[0], p[1], p[2], LC.gold, 0.3]);
    K.S(x, z, 1.32, 1.18);
  }
  function well(K, x, z) {
    const Bt = K.Bt;
    Bt.box(x, 0.03, z, 3.0, 0.06, 3.0, '#a39d90', { ink: 0 });
    Bt.cyl(x, 0.42, z, 0.8, 0.84, STONE, { ink: 0.03 }).cyl(x, 0.86, z, 0.86, 0.08, STONE_L, { ink: 0.02 }).cyl(x, 0.885, z, 0.58, 0.02, '#1b2226', { ink: 0 });
    for (const s of [-1, 1]) Bt.box(x + s * 0.98, 1.25, z, 0.14, 2.5, 0.14, WOOD, { ink: 0.02 });
    Bt.box(x, 2.25, z, 2.15, 0.12, 0.12, WOODD, { ink: 0.02 }).cyl(x, 2.08, z, 0.15, 0.1, '#5a4a40', { rx: PI / 2, ink: 0.01 });
    Bt.roof(x, 2.45, z, 2.7, 0.6, 1.4, ROOF, { ink: 0.03 });
    Bt.box(x, 1.55, z, 0.02, 1.0, 0.02, '#c9b48a', { ink: 0 }).cyl(x + 0.5, 0.99, z + 0.35, 0.17, 0.26, '#7d5c40', { ink: 0.015 }).cyl(x + 0.5, 1.13, z + 0.35, 0.18, 0.03, '#4a3424', { ink: 0 });
    K.C(x, z, 1.0);
  }
  // ------------------------------------------------------------ (part 3) the town hall on the little square (from p3; its front toward −x):
  // two storeys on a stone plinth, white walls framed in dark wood, a skirt roof between the floors, a hipped roof with its corners turned
  // up; over the porch (two red columns, the double doors, a red lantern each side) a tower with the clock (its face lit: a quarter to
  // seven), its own little hipped roof and a gold finial; the name board (hall) over the porch, the notice board (hallboard) on the front
  // wall. x, z: its middle. → { porch: [x0, x1, z0, z1] (its floor's rect, a step up) }
  function townHall(K, x, z) {
    const Bt = K.Bt, HL = K.HL, W = 9, D = 9, PL = 0.7, F1 = 3.75, TOP = 6.7, RED = '#8a3a2e', TRIM = '#7d3a2c', R = rng(53);
    const TX = -4.6, TW = 2.6, TB = 3.65, TT = 9.9, CY = 8.6;   // the tower: its middle (x), width, bottom, top; the clock's height
    Bt.at(x, 0, z, 0, () => {
      // the plinth (none under the doors), the walls, their corner posts, the cornice under the roof
      Bt.box(0.12, PL / 2, 0, W + 0.06, PL, D + 0.3, PLINTH, { ink: 0.03 });
      for (const s of [-1, 1]) Bt.box(-W / 2 - 0.03, PL / 2, s * 3.1, 0.3, PL, 3.1, PLINTH, { ink: 0.02 });
      Bt.box(0, (PL + TOP) / 2, 0, W, TOP - PL, D, WALL, { ink: 0.05 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.box(sx * (W / 2 - 0.02), (PL + TOP) / 2, sz * (D / 2 - 0.02), 0.26, TOP - PL, 0.26, WOODD, { ink: 0.015 });
      Bt.box(0, TOP - 0.12, 0, W + 0.14, 0.26, D + 0.14, WOODD, { ink: 0.02 });
      // the windows: every face, both floors (the front's around the tower: one each side; the notice board in the ground floor's south one)
      for (const [sx, sz] of [[1, 0], [0, 1], [0, -1]]) for (const k of [0, 1]) for (const o of [-2.8, 0, 2.8])
        win(Bt, sx ? sx * W / 2 : o, k ? F1 + 1.45 : PL + 1.4, sz ? sz * D / 2 : o, sx, sz, R() < 0.7, 0.95);
      for (const o of [-3.0, 3.0]) win(Bt, -W / 2, F1 + 1.45, o, -1, 0, true, 0.95);
      win(Bt, -W / 2, PL + 1.4, -3.0, -1, 0, true, 0.95);
      // the skirt roof between the floors (the front's in two, either side of the tower)
      const sk = (cx, cz, lx, lz, rx, rz) => Bt.box(cx, F1, cz, lx, 0.1, lz, ROOF, { ink: 0.03, rx, rz });
      sk(0, -(D / 2 + 0.45), W + 1.8, 1.0, -0.38, 0); sk(0, D / 2 + 0.45, W + 1.8, 1.0, 0.38, 0); sk(W / 2 + 0.45, 0, 1.0, D + 0.2, 0, -0.38);
      for (const s of [-1, 1]) sk(-(W / 2 + 0.45), s * (TW / 2 + (D / 2 + 0.9 - TW / 2) / 2), 1.0, D / 2 + 0.9 - TW / 2, 0, 0.38);
      // the roof: hipped, its hips ridged, its corners turned up
      Bt.pyr(0, TOP, 0, W + 2.2, 2.8, D + 2.2, ROOF, { ink: 0.06 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        Bt.bar(sx * (W / 2 + 1.05), TOP + 0.05, sz * (D / 2 + 1.05), 0, TOP + 2.78, 0, 0.16, RIDGE, { t2: 0.2, ink: 0.02 });
        Bt.bar(sx * (W / 2 + 0.55), TOP + 0.08, sz * (D / 2 + 0.55), sx * (W / 2 + 1.45), TOP + 0.55, sz * (D / 2 + 1.45), 0.14, ROOF, { t2: 0.28, ink: 0.03 });
      }
      // the porch: its floor a step up, two red columns, the beam, a red lantern each side
      Bt.box(-W / 2 - 0.8, 0.12, 0, 1.7, 0.24, 3.1, STONE_L, { ink: 0.02 }).box(-W / 2 - 1.75, 0.06, 0, 0.3, 0.12, 2.6, STONE, { ink: 0.01 });
      for (const s of [-1, 1]) { Bt.cyl(TX - TW / 2 + 0.17, (0.24 + TB) / 2, s * (TW / 2 - 0.17), 0.17, TB - 0.24, RED, { ink: 0.02 }); Bt.box(TX - TW / 2 + 0.17, 0.32, s * (TW / 2 - 0.17), 0.42, 0.16, 0.42, STONE, { ink: 0.01 }); }
      Bt.box(TX - TW / 2 + 0.14, TB - 0.1, 0, 0.3, 0.3, TW + 0.1, TRIM, { ink: 0.02 });
      for (const s of [-1, 1]) hang(Bt, HL, TX - TW / 2 + 0.14, TB - 0.25, s * 0.95, 0.16, 'red', 0.72);
      // the double doors, their frame, the lit transom over them
      Bt.box(-W / 2 - 0.04, 1.6, 0, 0.12, 2.75, 2.2, WOODD, { ink: 0.02 });
      for (const s of [-1, 1]) {
        Bt.box(-W / 2 - 0.1, 1.48, s * 0.47, 0.06, 2.45, 0.9, '#6b2e26', { ink: 0 });
        for (const yy of [0.9, 1.5, 2.1]) for (const zz of [0.2, 0.47, 0.74]) Bt.box(-W / 2 - 0.135, yy, s * zz, 0.02, 0.06, 0.06, '#c9a24a', { ink: 0 });
        Bt.box(-W / 2 - 0.14, 1.45, s * 0.1, 0.03, 0.2, 0.05, '#c9a24a', { ink: 0 });
      }
      Bt.box(-W / 2 - 0.07, 3.1, 0, 0.05, 0.4, 1.9, LIT, { glow: true, ink: 0 }).box(-W / 2 - 0.1, 3.1, 0, 0.03, 0.4, 0.05, WOODD, { ink: 0 });
      // the tower: white over the porch, red trim at its corners and bands, a window, the clock, its roof and finial
      Bt.box(TX, (TB + TT) / 2, 0, TW, TT - TB, TW, WALL, { ink: 0.04 });
      for (const s of [-1, 1]) Bt.box(TX - TW / 2 + 0.05, (TB + TT) / 2, s * (TW / 2 - 0.05), 0.14, TT - TB, 0.14, TRIM, { ink: 0.01 });
      for (const yy of [7.35, TT - 0.12]) Bt.box(TX, yy, 0, TW + 0.12, 0.2, TW + 0.12, TRIM, { ink: 0.015 });
      win(Bt, TX - TW / 2, 5.55, 0, -1, 0, true, 0.95);
      Bt.box(TX - TW / 2 - 0.03, CY, 0, 0.06, 2.05, 2.05, TRIM, { ink: 0.01 });
      Bt.cyl(TX - TW / 2 - 0.07, CY, 0, 0.9, 0.06, '#3a3036', { rz: PI / 2, ink: 0 }).cyl(TX - TW / 2 - 0.1, CY, 0, 0.8, 0.04, '#f6ecd2', { rz: PI / 2, glow: true, ink: 0 });
      for (let i = 0; i < 12; i++) { const a = i * PI / 6; Bt.box(TX - TW / 2 - 0.125, CY + 0.66 * Math.cos(a), 0.66 * Math.sin(a), 0.02, i % 3 ? 0.1 : 0.2, i % 3 ? 0.04 : 0.07, INK, { rx: a, ink: 0 }); }
      for (const [a, L, t] of [[6.75 * PI / 6, 0.42, 0.075], [1.5 * PI, 0.64, 0.05]]) Bt.box(TX - TW / 2 - 0.14, CY + L / 2 * Math.cos(a), L / 2 * Math.sin(a), 0.025, L, t, INK, { rx: a, ink: 0 });
      Bt.cyl(TX - TW / 2 - 0.16, CY, 0, 0.07, 0.03, '#c9a24a', { rz: PI / 2, ink: 0 });
      Bt.pyr(TX, TT, 0, TW + 0.9, 1.5, TW + 0.9, ROOF, { ink: 0.05 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.bar(TX + sx * (TW / 2 + 0.2), TT + 0.05, sz * (TW / 2 + 0.2), TX + sx * (TW / 2 + 0.75), TT + 0.38, sz * (TW / 2 + 0.75), 0.1, ROOF, { t2: 0.2, ink: 0.02 });
      Bt.cyl(TX, TT + 1.75, 0, 0.05, 0.6, '#c9a24a', { ink: 0.01 }).ball(TX, TT + 2.1, 0, 0.14, 0.14, 0.14, '#e0b040', { ink: 0.01 });
      const p = Bt.tp(TX - TW / 2 - 0.12, CY, 0); HL.push([p[0], p[1], p[2], LC.cream, 0.35]);
    });
    // the name board over the porch, the notice board on the front wall (its read spot in front of it)
    K.board('hall', x + TX - TW / 2 - 0.03, 4.3, z, -PI / 2, 2.1, 0.56, { bg: '#3e2a22', fg: '#ffd88a', px: 512 });
    Bt.box(x - W / 2 - 0.04, 1.85, z + 3.0, 0.08, 1.45, 2.1, '#5a4030', { ink: 0.02 });
    K.board('hallboard', x - W / 2 - 0.09, 1.85, z + 3.0, -PI / 2, 1.95, 1.3, { px: 512, draw: drawNotices, drawKey: 'notices', textY: 0.11, fs: 0.14, bg: '#b89a6a' });
    if (hasCard('hallboard')) K.read('hallboard', x - W / 2 - 1.3, z + 3.0);
    if (hasCard('hall')) K.read('hall', x - W / 2 - 1.5, z - 2.6);
    K.S(x, z, W / 2 + 0.15, D / 2 + 0.15);
    for (const s of [-1, 1]) K.C(x + TX - TW / 2 + 0.17, z + s * (TW / 2 - 0.17), 0.22);
    K.pm.rect(x - W / 2, x + W / 2, z - D / 2, z + D / 2, '#8a4a3e', true).rect(x - W / 2 - 1.65, x - W / 2, z - 1.55, z + 1.55, '#a8a397', true);
    const porch = [x - W / 2 - 1.65, x - W / 2, z - 1.55, z + 1.55];
    K.grounds.push((lx, lz) => (lx >= porch[0] && lx <= porch[1] && lz >= porch[2] && lz <= porch[3] ? 0.24 : null));
    return { porch };
  }
  // (part 3, festival) the gate of lanterns: the hundred carp lanterns on a red-lacquered arch of bamboo over the river (two arcs tied with
  // gold), its feet in stone on the quay's edge and the far bank; three rows of carps leap up it from both banks to meet at the top, where
  // the gate's name board hangs (both faces) under a big gold lantern, the hundredth. x: where it crosses; z0 → z1: bank to bank; H: its
  // height. → the top [x, y, z]
  function lanternGate(K, x, z0, z1, H) {
    const Bt = K.Bt, HL = K.HL, L = z1 - z0, RED = '#b8453a', M = 160;
    const P = u => [z0 + L * u, H * Math.sin(PI * u)];
    const cum = [0]; for (let i = 1; i <= M; i++) { const a = P((i - 1) / M), b = P(i / M); cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const S = cum[M], uOf = s => { let i = 1; while (i < M && cum[i] < s) i++; return (i - 1 + (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)) / M; };
    for (const dx of [-0.42, 0.42]) for (let i = 0; i < 24; i++) { const a = P(i / 24), b = P((i + 1) / 24); Bt.bar(x + dx, a[1], a[0], x + dx, b[1], b[0], 0.11, RED, { t2: 0.11, ink: 0.015 }); }
    for (let i = 1; i < 24; i += 2) { const a = P(i / 24); Bt.box(x, a[1], a[0], 0.98, 0.07, 0.07, '#e0b040', { ink: 0 }); }
    for (const zz of [z0, z1]) Bt.box(x, 0.3, zz, 1.6, 0.6, 1.1, STONE, { ink: 0.03 }).box(x, 0.66, zz, 1.3, 0.12, 0.85, STONE_L, { ink: 0.02 });
    // (each row's carps evenly along the arc, 33 + 34 + 33, the middle row's between the others'; none lower than a meter; heads up toward
    // the top, where the two middle ones meet nose to nose; a halo on every third)
    for (const [dx, N] of [[-0.42, 33], [0, 34], [0.42, 33]]) for (let i = 0; i < N; i++) {
      const s = 1.4 + (S - 2.8) * (i + 0.5) / N, u = uOf(s), [zz, yy] = P(u);
      const dz = L, dy = H * PI * Math.cos(PI * u), up = u < 0.5;
      carpLan(Bt, (i + (dx ? 0 : 1)) % 3 ? [] : HL, x + dx, yy - 0.12, zz, up ? -PI / 2 : PI / 2, 0.6, { tip: Math.atan2(up ? dy : -dy, dz), k: 0.38 });
    }
    const zm = (z0 + z1) / 2;
    lan(Bt, HL, x, H + 0.55, zm, 'gold', 1.7, { k: 0.6 });
    for (const s of [-1, 1]) { const zc = zm + s * 1.2, yc = H * Math.sin(PI * (zc - z0) / L) - 0.26; Bt.box(x, (yc + H - 0.86) / 2, zc, 0.025, yc - H + 0.86, 0.025, INK, { ink: 0 }); }
    for (const s of [-1, 1]) K.board('lanterngate', x + s * 0.06, H - 1.25, zm, s * PI / 2, 2.7, 0.78, { bg: '#7a2f2a', fg: '#ffe6b0', px: 512 });
    Bt.box(x, H - 1.25, zm, 0.08, 0.86, 2.8, '#4a3424', { ink: 0.02 });
    for (const zz of [z0 + 2.6, z0 + 5.2, zm, z1 - 5.2, z1 - 2.6]) K.SH.push([x, zz, CARP.body, 0, -1, 2.4]);
    K.C(x, z0, 0.75);
    K.pm.line([[x, z0], [x, z1]], '#ff8a4a', 0.9);
    return Bt.tp(x, H, zm);
  }
  // (part 3, festival) the carp float: a boat dressed for the festival, a big carp lantern leaping on a frame over its deck, red and white
  // bunting along both sides, a lantern on a pole at bow and stern; moored, its rope to a bollard on the quay. Its bow toward its own +x.
  function carpFloat(K, x, y, z, ry, moor) {
    const Bt = K.Bt, HL = K.HL;
    Bt.at(x, y, z, ry, () => {
      boatPieces(Bt, HL, { lamp: false, oar: false, roof: false });
      for (const sx of [-1, 1]) Bt.bar(sx * 0.95, 0.16, 0, sx * 0.2, 1.62, 0, 0.08, WOODD, { t2: 0.08, ink: 0.01 });
      Bt.box(0, 1.62, 0, 0.5, 0.08, 0.1, WOODD, { ink: 0.01 });
      carpLan(Bt, HL, 0.15, 2.1, 0, 0, 2.5, { tip: 0.32, k: 0.75 });
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) Bt.box(-2.1 + i * 0.6, 0.42, s * 0.83, 0.52, 0.2, 0.02, i % 2 ? '#f3ead6' : '#c9443a', { ink: 0 });
      for (const [bx, k] of [[2.3, 'red'], [-2.3, 'orange']]) { Bt.cyl(bx, 0.85, 0, 0.035, 1.3, WOODD, { ink: 0.01 }); hang(Bt, HL, bx, 1.48, 0, 0.1, k, 0.6); }
    });
    const p = Bt.tp(x, y + 2.1, z); HL.push([p[0], p[1], p[2], CARP.body, 0.45, true]);
    K.SH.push([x, z, CARP.body, 0, -1, 3.2]);
    if (moor) {
      const c = Math.cos(ry), s = Math.sin(ry), bx = x + c * 2.55, bz = z - s * 2.55;
      Bt.cyl(moor[0], 0.22, moor[1], 0.14, 0.44, '#3a3036', { ink: 0.02 }).cyl(moor[0], 0.46, moor[1], 0.18, 0.06, '#3a3036', { ink: 0.01 });
      Bt.bar(moor[0], 0.36, moor[1], bx, y + 0.42, bz, 0.035, '#c9b48a', { ink: 0 });
      K.C(moor[0], moor[1], 0.2);
    }
  }
  // (part 3, festival) bamboo poles along a street with long cloth banners (the festival's name, top to bottom), and a banner across a street
  // on two poles (its name board both ways)
  function nobori(K, T, x, z, ry, c = 0) {
    const Bt = K.Bt, BG = ['#c9443a', '#e0a040', '#3f5f8a'][c % 3];
    Bt.box(x, 0.12, z, 0.34, 0.24, 0.34, STONE, { ink: 0.02 }).cyl(x, 2.3, z, 0.045, 4.6, '#9a8a52', { ink: 0.02 });
    const c0 = Math.cos(ry), s0 = Math.sin(ry), ox = c0 * 0.36, oz = -s0 * 0.36;
    Bt.bar(x, 4.4, z, x + ox * 2.05, 4.4, z + oz * 2.05, 0.035, '#9a8a52', { ink: 0 });
    K.board('banner', x + ox, 2.9, z + oz, ry, 0.62, 2.9, { vert: true, bg: BG, fg: '#fff3d8', px: 160, double: true });
    K.C(x, z, 0.16);
  }
  function streetBanner(K, x, za, zb, y = 3.9) {
    const Bt = K.Bt;
    for (const zz of [za, zb]) { Bt.box(x, 0.12, zz, 0.36, 0.24, 0.36, STONE, { ink: 0.02 }).cyl(x, (y + 0.9) / 2, zz, 0.06, y + 0.9, '#9a8a52', { ink: 0.02 }); K.C(x, zz, 0.18); }
    Bt.bar(x, y + 0.75, za, x, y + 0.75, zb, 0.04, INK, { ink: 0 });
    const zm = (za + zb) / 2, w = Math.abs(zb - za) - 0.6;
    for (const s of [-1, 1]) K.board('banner', x + s * 0.03, y, zm, s * PI / 2, w, 0.9, { bg: '#c9443a', fg: '#fff3d8', px: 512 });
    for (let i = 0; i < 6; i++) Bt.box(x, y - 0.55, za + 0.3 + (i + 0.5) * w / 6, 0.03, 0.22, w / 6 - 0.06, i % 2 ? '#f3ead6' : '#e0a040', { ink: 0 });
  }
  // (part 3, festival) the programme on its stand (its front toward −z): two posts, the board (its title the sign's text; under it the
  // nights' rows, each with its little picture), a little roof
  function programme(K, x, z) {
    const Bt = K.Bt;
    Bt.at(x, 0, z, 0, () => { for (const s of [-1, 1]) Bt.cyl(s * 0.66, 1.1, 0.02, 0.045, 2.2, WOODD, { ink: 0.02 }); Bt.box(0, 1.45, 0.03, 1.3, 1.72, 0.05, '#4a3424', { ink: 0.02 }).box(0, 2.42, 0.02, 1.6, 0.08, 0.32, ROOF, { ink: 0.01 }); });
    K.board('programme', x, 1.45, z - 0.025, PI, 1.18, 1.6, { draw: drawProgramme, drawKey: 'programme', bg: '#f3ead6', fg: '#7a2f2a', px: 384, textY: 0.085, fs: 0.075 });
    K.S(x, z, 0.72, 0.12); if (hasCard('programme')) K.read('programme', x, z - 1.2);
    K.pm.rect(x - 0.7, x + 0.7, z - 0.15, z + 0.15, '#c9443a', true);
  }
  function drawProgramme(c, w, h) {
    c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f0c860'; c.fillRect(0, 0, w, h * 0.17); c.fillStyle = '#c9443a'; c.fillRect(0, h * 0.17, w, h * 0.012);
    const pics = ['#ff6a3c', '#e0b040', '#c9443a', '#3f8a5a', '#2f5a7a', '#7a5a3a'];
    for (let i = 0; i < 6; i++) {
      const y = h * (0.235 + i * 0.112);
      c.fillStyle = pics[i]; c.beginPath(); c.arc(w * 0.14, y + h * 0.03, w * 0.05, 0, TAU2); c.fill();
      c.fillStyle = 'rgba(43,34,53,0.72)'; c.fillRect(w * 0.25, y, w * (0.5 + ((i * 37) % 20) / 100), h * 0.022);
      c.fillStyle = 'rgba(43,34,53,0.4)'; c.fillRect(w * 0.25, y + h * 0.045, w * (0.34 + ((i * 53) % 25) / 100), h * 0.017);
    }
    c.fillStyle = '#ff6a3c'; c.beginPath(); c.ellipse(w * 0.5, h * 0.93, w * 0.11, h * 0.024, -0.3, 0, TAU2); c.fill();
    c.beginPath(); c.moveTo(w * 0.4, h * 0.955); c.lineTo(w * 0.33, h * 0.985); c.lineTo(w * 0.36, h * 0.94); c.closePath(); c.fill();
  }
  // ------------------------------------------------------------ the old town (90 × 80): the canal through its middle (three bridges: the big
  // stone arch, a flat slab bridge, a little arch), the river along the south with the ferry's pier and the dark water stage on its stilts,
  // white houses and dark roofs in rows (the inn's front and door, the closed teahouse), the well's little square, the river god's shrine by
  // the water, willows, lantern strings over the canal, boats left on the mud. Part 2's states (T.flag): p2 · the teahouse open again (its
  // door, lanterns, a short curtain) and the lane to the craft street through a little gate arch at the north street's east end (until then
  // the garden wall there, a paper notice on it: closed this evening); stageLit · the water stage lit for rehearsals, the carp play's poster
  // on the bank; carpLanterns · carp lanterns on poles along the canal and the river
  B.old = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm;
    const p2 = flagOf(T, 'p2'), lit = flagOf(T, 'stageLit'), carps = flagOf(T, 'carpLanterns'), p3 = flagOf(T, 'p3'), fest = flagOf(T, 'festival');
    pm.rect(-45, 45, -40, 40, '#8b8579').rect(-45, 45, -3, 3, '#3f6a72').rect(-45, 45, 27, 40, '#3f6a72');
    pm.rect(2.3, 5.7, -7.2, 7.2, '#a7a194', true).rect(-29.4, -26.6, -4.4, 4.4, '#a7a194', true).rect(29.6, 32.4, -6, 6, '#a7a194', true);
    paving(K.root, [[-45, 45, -40, -3, 0, 0, '#8b8579'], [-45, 45, 3, 27, 0, 0, '#8b8579'], [-10, -1, -22, -10, 0.005, 0, '#9a9488'], [-3, 9, 9.6, 19.4, 0.005, 0, '#958f84']]);
    flags(Bt, -45, 45, -10, -3.7, 2.3, '#7b756b'); flags(Bt, -45, 45, 3.7, 9.6, 2.3, '#7b756b'); flags(Bt, -45, 45, 19.4, 26.3, 2.3, '#7b756b');
    // the canal and the river: their walls, mud flats, boats left on the mud
    wallRun(Bt, 'x', -45, 45, -3, 1); wallRun(Bt, 'x', -45, 45, 3, -1); wallRun(Bt, 'x', -45, 45, 27, 1);
    mudflat(Bt, -20, -2.25, 7, 1.3, 0, 6, 3); mudflat(Bt, 15, 2.25, 6, 1.3, 0, 5, 4); mudflat(Bt, 38, -2.3, 5, 1.2, 0, 4, 5); mudflat(Bt, 0, 27.9, 9, 1.6, 0, 7, 6); mudflat(Bt, 36, 27.8, 6, 1.4, 0, 5, 7);
    oldBoat(K, -12, -1.75, 0.02, { tilt: -0.16, roof: false }); oldBoat(K, 20, 1.75, PI + 0.04, { tilt: 0.15 }); oldBoat(K, 6, 28.85, 0.05, { tilt: 0.12, roof: false });
    Bt.box(140.3, -1.3, 0, 0.6, 2.6, 6.6, STONE, { ink: 0.03 });
    // the bridges
    const B1 = bridge(Bt, HL, K.S, { cx: 4, cz: 0, along: 'z', hw: 3, Ls: 7.2, Ht: 2.3, w: 3.4 });
    const B2 = bridge(Bt, HL, K.S, { cx: -28, cz: 0, along: 'z', hw: 3, Ls: 4.4, Ht: 0.5, w: 2.8, flat: true, lamps: false });
    const B3 = bridge(Bt, HL, K.S, { cx: 31, cz: 0, along: 'z', hw: 3, Ls: 6, Ht: 1.8, w: 2.8, lamps: false });
    K.grounds.push(B1.ground, B2.ground, B3.ground);
    { const s = K.board('bridge', 6.9, 1.35, 8.04, 0, 1.2, 0.46, { bg: '#c9c2b2', fg: '#3a3036', px: 384 }); void s; Bt.box(6.9, 0.65, 7.95, 1.35, 1.3, 0.16, STONE, { ink: 0.03 }).box(6.9, 1.35, 7.95, 1.35, 0.6, 0.14, '#9b958a', { ink: 0.02 }); K.S(6.9, 7.95, 0.72, 0.14); K.read('bridge', 6.9, 9.1); }
    // the north row along the canal: the inn, houses, the well's square, the teahouse (shut), the shrine by the water
    K.house({ x: -42.6, z: -15, w: 4.8, d: 10, fl: 1, face: 's', pent: true, lit: 0.5, seed: 40 });
    K.house({ x: -34, z: -15, w: 12, d: 10, fl: 2, face: 's', door: 0, lit: 0.85, lant: 'orange', seed: 41 });
    K.board('inn', -34, 4.6, -9.84, 0, 0.78, 1.75, { vert: true, bg: '#3e2a22', fg: '#ffe6b0', px: 160 }); Bt.box(-34, 4.6, -9.92, 0.9, 1.88, 0.1, '#4a3424', { ink: 0.02 });
    for (let i = 0; i < 4; i++) Bt.box(-34.75 + i * 0.5, 2.05, -9.78, 0.46, 0.75, 0.03, '#2f4a6e', { ink: 0 });
    for (const x of [-37, -31]) { pot(Bt, x, -9.4, 0.9, '#567a46'); K.C(x, -9.4, 0.35); }
    K.read('inn', -31.4, -8.7);
    K.house({ x: -21, z: -14.5, w: 8, d: 9, fl: 2, face: 's', door: -1.5, lit: 0.6, seed: 42 });
    K.house({ x: -13.5, z: -14.5, w: 7, d: 9, fl: 1, face: 's', pent: true, shut: true, lit: 0.35, seed: 43 });
    K.house({ x: 3, z: -14.5, w: 7, d: 9, fl: 2, face: 's', door: 1.5, lit: 0.65, seed: 44 });
    if (!p2) K.house({ x: 15.5, z: -15, w: 11, d: 10, fl: 2, face: 's', shut: true, lit: 0.25, seed: 45 });
    else {
      K.house({ x: 15.5, z: -15, w: 11, d: 10, fl: 2, face: 's', door: 0, lit: 0.85, lant: 'red', seed: 45 });
      Bt.box(15.5, 2.36, -9.78, 1.7, 0.05, 0.05, WOODD, { ink: 0 });
      for (const o of [-0.5, 0, 0.5]) Bt.box(15.5 + o, 1.98, -9.76, 0.46, 0.72, 0.02, '#4f6a3e', { ink: 0.01 });
      Bt.box(15.5, 2.0, -9.74, 0.3, 0.3, 0.01, '#efe4c8', { ink: 0 });
    }
    Bt.bar(10.4, 3.9, -9.86, 10.4, 3.9, -8.9, 0.07, WOODD, { ink: 0.01 }).box(10.4, 2.95, -8.95, 0.03, 1.9, 0.03, INK, { ink: 0 });
    K.board('teahouse', 10.4, 2.95, -8.92, 0, 0.62, 1.7, { vert: true, bg: '#7d8a66', fg: '#f4ecd8', px: 160 });
    Bt.box(15.5, 2.75, -9.8, 7.5, 0.22, 0.22, '#8a7a5a', { ink: 0.02 });
    K.read('teahouse', 13.4, -8.5);
    K.house({ x: 28, z: -14.5, w: 8, d: 9, fl: 2, face: 's', door: 0, lit: 0.6, lant: 'cream', seed: 46 });
    K.house({ x: 40.5, z: -15, w: 9, d: 10, fl: 1, face: 's', pent: true, door: 2, lit: 0.6, seed: 47 });
    well(K, -5.5, -16);
    Bt.box(-3.6, 0.6, -14.6, 0.08, 1.2, 0.08, WOODD, { ink: 0.01 }); K.board('well', -3.6, 1.25, -14.53, 0, 0.9, 0.36, { bg: '#d9c9a4', fg: '#3a3036', px: 256 }); K.read('well', -3.4, -13.3);
    for (const [x, z] of [[-9.2, -11.0], [-1.8, -11.0], [-9.2, -20.8]]) { pot(Bt, x, z, 0.85, '#6d8a4a'); K.C(x, z, 0.33); }
    bench(Bt, -2.0, -20.6, 0); K.S(-2.0, -20.6, 0.95, 0.3);
    shrine(K, 38.5, -7.3);
    Bt.box(36.4, 0.6, -5.6, 0.08, 1.2, 0.08, WOODD, { ink: 0.01 }); K.board('shrine', 36.4, 1.25, -5.53, 0, 0.9, 0.36, { bg: '#d9c9a4', fg: '#3a3036', px: 256 }); K.read('shrine', 36.4, -4.5);
    stoneLantern(Bt, HL, 41.1, -6.6, 0.75); K.S(41.1, -6.6, 0.25, 0.25);
    gwall(K, -44.7, -9.9, -44.7, -3.8, 2.2);
    // the back rows (roofs over roofs up to the pad's edge)
    for (const h of [{ x: -35, z: -27, w: 10, d: 9, fl: 2 }, { x: -22, z: -26.5, w: 9, d: 8, fl: 1, pent: true }, { x: -5.5, z: -26.5, w: 9, d: 9, fl: 2, door: 2 },
      { x: 6.5, z: -27, w: 8, d: 9, fl: 1, pent: true }, { x: 17, z: -27.5, w: 10, d: 10, fl: 2 }, { x: 29, z: -26.5, w: 9, d: 8, fl: 1 }, { x: 40, z: -27.5, w: 9, d: 10, fl: 2 },
      { x: -28, z: -37, w: 12, d: 6, fl: 2, lit: 0.3 }, { x: -8, z: -37, w: 14, d: 6, fl: 1, lit: 0.3 }, { x: 12, z: -37, w: 12, d: 6, fl: 2, lit: 0.3 }, { x: 32, z: -37, w: 12, d: 6, fl: 1, lit: 0.3 }])
      K.house(Object.assign({ face: 's', backs: false, lit: 0.5, seed: Math.round(h.x * 7 - h.z) }, h));
    // the south row between the canal and the river (alleys between), the little square south of the big bridge
    K.house({ x: -39.5, z: 14.5, w: 9, d: 9, fl: 2, face: 'n', door: 0.5, lit: 0.7, lant: 'orange', seed: 31 });
    K.house({ x: -27.5, z: 14, w: 9, d: 8, fl: 1, face: 'n', pent: true, shut: true, lit: 0.4, seed: 32 });
    K.house({ x: -19, z: 14.5, w: 8, d: 9, fl: 2, face: 's', door: 1, lit: 0.75, lant: 'orange', seed: 33 });
    K.house({ x: -7.5, z: 14.5, w: 9, d: 9, fl: 2, face: 'n', open: '#3f5f8a', lit: 0.7, seed: 34 });
    // (part 3, from p3: the town hall in its place, on the little square's east side)
    if (p3) townHall(K, 13.5, 14.5); else K.house({ x: 13, z: 14.5, w: 8, d: 9, fl: 2, face: 'w', door: 0, lit: 0.65, seed: 35 });
    K.house({ x: 24, z: 14, w: 8, d: 8, fl: 1, face: 'n', pent: true, door: -1.5, lit: 0.6, seed: 36 });
    K.house({ x: 32, z: 14.5, w: 8, d: 9, fl: 2, face: 'n', door: 1, lit: 0.6, lant: 'cream', seed: 37 });
    K.house({ x: 41.5, z: 14, w: 7, d: 8, fl: 2, face: 'n', door: 0, lit: 0.55, seed: 38 });
    lampPost(K, 7.4, 11.0, { k: 'cream' }); pot(Bt, -1.8, 11.0, 0.9); K.C(-1.8, 11.0, 0.35); pot(Bt, 7.8, 18.4, 0.8, '#6d8a4a'); K.C(7.8, 18.4, 0.3);
    bench(Bt, 3, 18.4, PI); K.S(3, 18.4, 0.95, 0.3);
    Bt.cyl(0.6, 1.2, 15, 0.16, 2.4, '#5b4c3e', { ink: 0.02 }).ball(0.6, 3.0, 15, 1.6, 1.3, 1.6, '#55744a', { ink: 0.04, lo: true }); K.C(0.6, 15, 0.3);
    // the gates at the street's ends: the way to the station (west), to the night market (east); their boards name the way
    { const m = gateArch(Bt, HL, -44.2, 6.4, PI / 2, 5.4, { h: 4.4 }); K.board('', m[0] + 0.1, m[1], m[2], PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'station') }); K.C(-44.2, 3.7, 0.48); K.C(-44.2, 9.1, 0.48); }
    { const m = gateArch(Bt, HL, 44.2, 23.2, PI / 2, 5.2, { h: 4.4 }); K.board('', m[0] - 0.1, m[1], m[2], -PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'market') }); K.C(44.2, 20.6, 0.48); K.C(44.2, 25.8, 0.48); }
    // (the north street's east end: the lane to the craft street; closed until part 2, a notice pinned to the garden wall)
    if (p2) {
      gwall(K, 44.7, -9.9, 44.7, -7.75, 2.2);
      const m = streetGate(Bt, HL, 44.2, -5.75, PI / 2, 3.2, { h: 4.0 });
      K.board('', m[0] - 0.1, m[1], m[2], -PI / 2, 2.3, 0.75, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'craft') });
      K.C(44.2, -7.35, 0.48); K.C(44.2, -4.15, 0.48);
    } else {
      gwall(K, 44.7, -9.9, 44.7, -3.8, 2.2);
      K.board('closed', 44.5, 1.45, -6.85, -PI / 2, 1.2, 0.5, { bg: '#f3ead6', fg: '#8a2f2a', px: 384 });
      for (const z of [-7.38, -6.32]) Bt.box(44.49, 1.66, z, 0.03, 0.05, 0.05, '#c9443a', { ink: 0 });
    }
    // (part 3, from p3: the path upriver to the hill, through a little gate in the garden wall at the middle street's east end, by a willow)
    if (p3) {
      gwall(K, 44.7, 3.8, 44.7, 4.95, 2.2); gwall(K, 44.7, 8.65, 44.7, 9.8, 2.2);
      const m = streetGate(Bt, HL, 44.3, 6.8, PI / 2, 3.4, { h: 3.7, lamp: 'cream' });
      K.board('hill', m[0] - 0.1, m[1], m[2], -PI / 2, 2.3, 0.75, { bg: '#3e2a22', fg: '#ffd88a', px: 512 });
      K.C(44.3, 5.1, 0.42); K.C(44.3, 8.5, 0.42);
      Bt.box(47.3, 0.012, 6.8, 5.2, 0.02, 2.4, '#8a7f6c', { ink: 0 });
      K.wil.push({ x: 41.9, z: 4.45, ry: PI / 2, s: 0.95 });
      pm.rect(44.4, 45, 5.6, 8.0, '#8a7f6c');
    } else gwall(K, 44.7, 3.8, 44.7, 9.8, 2.2);
    gwall(K, -44.7, 19.3, -44.7, 26.4, 2.2);
    // willows (the kid's old one by the big bridge), lantern strings over the canal, lamps along the river
    K.wil.push({ x: -4.5, z: 4.4, ry: PI / 2, s: 1.35 }, { x: -20, z: -4.3, ry: -PI / 2, s: 1.0 }, { x: 24, z: -4.35, ry: -PI / 2, s: 0.95 }, { x: -32, z: 26.0, ry: -PI / 2, s: 1.05 }, { x: 8.5, z: 26.1, ry: -PI / 2, s: 1.1 }, { x: 40, z: 26.0, ry: -PI / 2, s: 0.9 });
    for (const w of K.wil) K.C(w.x, w.z, 0.4);
    for (const x of [-38, -16, 16, 40]) {
      for (const s of [-1, 1]) { Bt.box(x, 0.1, s * 3.85, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 2.1, s * 3.85, 0.07, 4.2, '#3a3036', { ink: 0.02 }); K.C(x, s * 3.85, 0.15); }
      const L = lanString(Bt, HL, [x, 4.05, -3.85], [x, 4.05, 3.85], 4, 0.6, ['orange', 'cream', 'red', 'cream'], 0.7);
      for (const p of L) { K.SH.push([p[0], p[2], 'orange', 0, 1, 1.6], [p[0], p[2], 'orange', 0, -1, 1.6]); }
    }
    for (const x of [-36, -6, 10, 40]) lampPost(K, x, 26.3, { arm: [0, 0.5], sh: [0, 1, 0.75] });
    for (const x of [-28, 2]) { bench(Bt, x, 25.4, 0); K.S(x, 25.4, 0.95, 0.3); }
    // the water stage, its bank (a bench facing it, its board, a faded carp banner; part 2: the carp play's poster on a stand)
    waterStage(K, 26, 34, lit);
    if (lit) {
      Bt.at(23.4, 0, 25.95, 0, () => { for (const s of [-1, 1]) Bt.cyl(s * 0.5, 0.95, 0.02, 0.045, 1.9, WOODD, { ink: 0.02 }); Bt.box(0, 1.35, 0.03, 1.04, 1.38, 0.05, '#4a3424', { ink: 0.02 }).box(0, 2.1, 0.02, 1.25, 0.08, 0.24, ROOF, { ink: 0.01 }); });
      K.board('poster', 23.4, 1.35, 25.925, PI, 0.92, 1.26, { draw: drawPoster, drawKey: 'carpposter', bg: '#c9443a', fg: '#fff3d8', px: 384, textY: 0.13, fs: 0.075 });
      K.S(23.4, 25.97, 0.58, 0.1); if (hasCard('poster')) K.read('poster', 23.4, 24.75);
    }
    // (part 2: the carp lanterns, two on each pole, along both sides of the canal and the river's quay)
    if (carps) {
      for (const x of [-42, -33, -23, -11, -1.5, 10.5, 20.5, 27.5, 34.5]) carpPole(K, x, -3.85, { sh: [0, 1] });
      for (const x of [-41, -33, -22, -10, -1, 10.5, 21, 27.5, 36]) carpPole(K, x, 3.85, { sh: [0, -1] });
      for (const x of [-42, -24, -12, -1, 14.5, 37]) carpPole(K, x, 26.3, { sh: [0, 1], len: 3.2 });
    }
    bench(Bt, 30.5, 25.2, 0); K.S(30.5, 25.2, 0.95, 0.3);
    Bt.at(20.6, 0, 25.95, 0, () => { for (const s of [-1, 1]) Bt.cyl(s * 0.62, 0.75, 0, 0.05, 1.5, WOODD, { ink: 0.02 }); Bt.box(0, 1.45, 0.02, 1.4, 0.6, 0.06, '#4a3424', { ink: 0.02 }); });
    K.board('stage', 20.6, 1.45, 25.9, PI, 1.3, 0.5, { bg: '#d9c9a4', fg: '#3a3036', px: 384 }); K.S(20.6, 25.95, 0.7, 0.1); K.read('stage', 20.6, 24.7);
    Bt.cyl(34.2, 2.2, 25.9, 0.05, 4.4, WOODD, { ink: 0.02 }).bar(34.2, 4.3, 25.9, 35.0, 4.3, 25.9, 0.05, WOODD, { ink: 0.01 }); K.C(34.2, 25.9, 0.12);
    { const b = sign('', 0.72, 2.0, { draw: drawBanner, drawKey: 'carpbanner', bg: '#b9a888', double: true }); b.position.set(34.62, 3.25, 25.9); K.root.add(b); }
    // (part 3, festival: the gate of lanterns over the river just west of the stage, the carp float moored east of it; banners, tall ones
    // along the quay and one across the quay street by the pier; four stalls along the quay street (tea, a grill, sweets, the cook's: where
    // each keeper stands, spots festTea · festGrill · festSweets · festCook); more lantern strings, across the quay street and the canal;
    // red lanterns under the town hall's eaves; the programme on its stand at the bridge's foot)
    if (fest) {
      lanternGate(K, 16.5, 26.6, 41.6, 8.6);
      carpFloat(K, 35.3, WL, 32.4, PI / 2, [35.3, 26.55]);
      for (const [x, c] of [[-26, 0], [-9, 1], [4.8, 2], [28.5, 0], [42.5, 1]]) nobori(K, T, x, 25.75, PI, c);
      streetBanner(K, -22, 19.7, 25.9, 3.9);
      for (const [x, kind, key, c] of [[-10.4, 'tea', 'festTea', 2], [-6.4, 'grill', 'festGrill', 3], [22.2, 'sweets', 'festSweets', 4], [26.2, 'cook', 'festCook', 0]]) {
        const o = stall(K, x, 20.9, 0, kind, { c }); K.spot(key, o.cook[0], o.cook[2], 0);
      }
      for (const x of [-38, -31, -14, 0, 12, 32]) {
        for (const zz of [19.7, 25.7]) { Bt.box(x, 0.1, zz, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 2.2, zz, 0.06, 4.4, '#3a3036', { ink: 0.02 }); K.C(x, zz, 0.14); }
        lanString(Bt, HL, [x, 4.25, 19.7], [x, 4.05, 25.7], 4, 0.55, ['red', 'cream', 'orange', 'cream'], 0.62);
      }
      for (const x of [-7, 26]) {
        for (const s of [-1, 1]) { Bt.box(x, 0.1, s * 3.85, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 2.1, s * 3.85, 0.07, 4.2, '#3a3036', { ink: 0.02 }); K.C(x, s * 3.85, 0.15); }
        const L = lanString(Bt, HL, [x, 4.05, -3.85], [x, 4.05, 3.85], 4, 0.6, ['red', 'gold', 'red', 'cream'], 0.7);
        for (const p of L) K.SH.push([p[0], p[2], 'orange', 0, 1, 1.6], [p[0], p[2], 'orange', 0, -1, 1.6]);
      }
      if (p3) for (const zz of [10.9, 12.3, 16.7, 18.1]) hang(Bt, HL, 8.15, 3.5, zz, 0.12, 'red', 0.6);
      programme(K, 0, 10.3);
    }
    // the ferry's pier
    const J = jetty(Bt, HL, K.SH, { ex: -18, ez: 27, dx: 0, dz: 1, len: 4.4, w: 3.2 });
    K.board('ferry', J.sign[0], J.sign[1], J.sign[2], J.sign[3], 1.3, 0.44, { bg: '#7a2f2a', fg: '#fff3d8', px: 384 }); K.C(J.sign[0], J.sign[2] + 0.08, 0.12); K.read('ferry', J.read[0], J.read[1]);
    K.grounds.push((x, z) => (x >= J.rect[0] && x <= J.rect[1] && z >= J.rect[2] && z <= J.rect[3] ? 0.14 : null));
    pm.rect(J.rect[0], J.rect[1], J.rect[2], J.rect[3], '#8a6a4a', true);
    // the water's solids (less the bridges' decks and the pier), the water itself running on out of the pad
    waterSolids(K.S, -45, 45, -3, 3, [B1.hole, B2.hole, B3.hole]); waterSolids(K.S, -45, 45, 27, 40, [J.hole]);
    K.wat.push([-420, 140, -3, 3], [-420, GATE_X - P.x, 27, 41]);
    // the spots
    K.spot('pier', J.spot.x, J.spot.z, J.spot.yaw); K.spot('bridge', 4, 0, PI / 2); K.spot('stage', 26, 25.2, 0); K.spot('willow', -3.0, 6.6, PI / 2);
    K.spot('well', -5.5, -13.6, PI); K.spot('innDoor', -34, -8.5, PI); K.spot('shrine', 38.5, -4.7, PI); K.spot('teahouse', 15.5, -8.4, PI);
    K.spot('entry', -40, 6.4, PI / 2); K.spot('toStation', -43, 6.4, PI / 2); K.spot('toMarket', 43, 23.2, -PI / 2); K.spot('toCraft', 42.8, -5.75, -PI / 2);
    // (part 3: the town hall's door, the gate of lanterns seen from the quay, the path upriver; there whatever the flags, used from p3)
    K.spot('hall', 6.7, 14.5, -PI / 2); K.spot('lanterngate', 12.8, 24.4, 0.4); K.spot('toHill', 42.6, 6.8, -PI / 2);
    K.spots.boatAt = J.boatAt;
    far(K.root, { pad: [90, 80], cuts: [[-420, 140, -3, 3], [-420, GATE_X - P.x, 27, 41]], gate: { x: GATE_X - P.x, z: 34 }, tower: polar(P, TOWER_W[0], TOWER_W[1]),
      hills: HILLS, town: [[-PI, TAU2, 48, 150, 64]], near: 2, seed: 5 });
    return finish(K, { walk: [-43, 43, -21.5, 32] });
  };
  // ------------------------------------------------------------ market stalls: a wooden frame, a striped cloth awning (or rolled up, or none),
  // a counter. kind: 'cook' (lit and lively: the griddles, the menu board, lanterns, steam), 'covered' (a tarp over its table), 'furled'
  // (awning rolled up, crates), 'empty' (the bare frame). Local: its front toward +z, 3.4 × 2.4. → { cook: [x, z] (where the cook stands) }
  const CLOTH = [['#b8453a', '#efe4c8'], ['#3f5f8a', '#e8e2d0'], ['#5f7d4a', '#efe4c8'], ['#c98a3a', '#f3ead6'], ['#7a4a6e', '#ece0d0']];
  function stall(K, x, z, ry, kind, o = {}) {
    const Bt = K.Bt, HL = K.HL, Wd = 3.4, Dp = 2.4, cl = CLOTH[(o.c || 0) % CLOTH.length], POST = '#4a3a34';
    const out = {};
    Bt.at(x, 0, z, ry, () => {
      for (const sx of [-1, 1]) for (const [sz, hgt] of [[-1, 2.75], [1, 2.45]]) Bt.box(sx * (Wd / 2 - 0.06), hgt / 2, sz * (Dp / 2 - 0.06), 0.1, hgt, 0.1, POST, { ink: 0.015 });
      Bt.box(0, 2.72, -(Dp / 2 - 0.06), Wd, 0.08, 0.08, POST, { ink: 0.01 }).box(0, 2.42, Dp / 2 - 0.06, Wd, 0.08, 0.08, POST, { ink: 0.01 });
      for (const sx of [-1, 1]) Bt.bar(sx * (Wd / 2 - 0.06), 2.72, -(Dp / 2 - 0.06), sx * (Wd / 2 - 0.06), 2.42, Dp / 2 - 0.06, 0.07, POST, { ink: 0.01 });
      if (kind === 'empty') {
        Bt.box(0.5, 0.08, -0.5, 1.2, 0.16, 0.9, '#6b5444', { ink: 0.01, ry: 0.2 });
        if (o.seed % 2) Bt.box(-1.0, 0.6, -0.95, 1.0, 1.2, 0.06, '#6b5444', { ink: 0.01, rx: -0.25 });
        return;
      }
      if (kind === 'furled') Bt.cyl(0, 2.62, -(Dp / 2 - 0.2), 0.17, Wd - 0.1, cl[0], { rz: PI / 2, ink: 0.02 });
      else {
        const a = Math.atan2(0.45, Dp + 0.6), L = Math.hypot(Dp + 0.6, 0.45) + 0.1;
        for (let i = 0; i < 6; i++) Bt.box(-Wd / 2 - 0.05 + (i + 0.5) * (Wd + 0.1) / 6, 2.6, 0.3, (Wd + 0.1) / 6, 0.04, L, cl[i % 2], { ink: 0.01, rx: a });
        for (let i = 0; i < 7; i++) Bt.box(-Wd / 2 + (i + 0.5) * Wd / 7, 2.2, Dp / 2 + 0.58, Wd / 7 - 0.05, 0.24, 0.03, cl[(i + 1) % 2], { ink: 0 });
      }
      // the counter: a wooden top, a cloth skirt
      Bt.box(0, 0.45, 0.75, Wd - 0.2, 0.9, 0.6, WOOD, { ink: 0.02 }).box(0, 0.93, 0.75, Wd - 0.1, 0.06, 0.7, '#a07a52', { ink: 0.01 }).box(0, 0.5, 1.07, Wd - 0.25, 0.7, 0.03, cl[0], { ink: 0 });
      if (kind === 'covered') { Bt.box(0, 1.0, 0.75, Wd - 0.05, 0.12, 0.8, '#55657a', { ink: 0.02 }).box(0, 0.75, 1.17, Wd - 0.05, 0.5, 0.04, '#55657a', { ink: 0 }); return; }
      if (kind === 'furled') { for (const [cx, cy] of [[-0.9, 0.25], [0.2, 0.25], [-0.4, 0.75]]) Bt.box(cx, cy, -0.6, 0.8, 0.5, 0.6, '#8a6a4a', { ink: 0.02 }); return; }
      // (part 3, the festival's) 'tea': a charcoal brazier and the big kettle on the back table, a tea urn, two teapots and rows of cups on
      // the counter; 'sweets': zh candied hawthorns on skewers in a straw bale, ja candy apples in rows and bags of cotton candy hung from
      // the front beam; 'grill': corn on the cob over the coals (zh: a basket of roast sweet potatoes on the back table)
      if (kind === 'tea' || kind === 'sweets' || kind === 'grill') {
        const ja = langNow() === 'ja';
        Bt.box(0, 0.45, -0.85, Wd - 0.3, 0.9, 0.6, '#6b5444', { ink: 0.02 }).box(0, 0.92, -0.85, Wd - 0.25, 0.04, 0.66, '#94704a', { ink: 0 });
        if (kind === 'tea') {
          Bt.cyl(-1.0, 1.12, -0.85, 0.26, 0.36, '#4a4440', { ink: 0.015 }).cyl(-1.0, 1.31, -0.85, 0.23, 0.02, '#ff7a3a', { glow: true, ink: 0 });
          Bt.ball(-1.0, 1.5, -0.85, 0.24, 0.2, 0.24, '#3a3a3e', { ink: 0.015 }).bar(-0.8, 1.52, -0.85, -0.6, 1.66, -0.85, 0.05, '#3a3a3e', { ink: 0 }).box(-1.0, 1.75, -0.85, 0.3, 0.03, 0.04, '#3a3a3e', { ink: 0 });
          Bt.cyl(0.9, 1.25, -0.85, 0.24, 0.62, '#b0603a', { ink: 0.015 }).cyl(0.9, 1.58, -0.85, 0.2, 0.06, '#8a4a2e', { ink: 0 }).box(0.9, 1.05, -0.6, 0.05, 0.05, 0.12, '#c9a24a', { ink: 0 });
          for (const tx of [-0.95, -0.4]) Bt.ball(tx, 1.07, 0.72, 0.14, 0.11, 0.14, '#5a7a6a', { ink: 0.01 }).cyl(tx, 1.19, 0.72, 0.05, 0.03, '#4a6a5a', { ink: 0 }).bar(tx + 0.12, 1.08, 0.72, tx + 0.23, 1.15, 0.72, 0.03, '#5a7a6a', { ink: 0 });
          for (let i = 0; i < 10; i++) Bt.cyl(0.2 + (i % 5) * 0.2, 1.0, 0.62 + Math.floor(i / 5) * 0.22, 0.055, 0.07, '#f3ecdc', { ink: 0.004 });
        } else if (kind === 'sweets') {
          if (!ja) {
            Bt.cyl(0.95, 1.28, 0.72, 0.17, 0.66, '#d9b86a', { ink: 0.012 }).cyl(0.95, 1.62, 0.72, 0.12, 0.04, '#c9a25a', { ink: 0 });
            for (let i = 0; i < 12; i++) {
              const a = i / 12 * TAU2, hb = 1.08 + (i % 3) * 0.18, ca = Math.cos(a), sa = Math.sin(a), x0 = 0.95 + ca * 0.15, z0 = 0.72 + sa * 0.15, x1 = 0.95 + ca * 0.62, z1 = 0.72 + sa * 0.5, y1 = hb + 0.3;
              Bt.bar(x0, hb, z0, x1, y1, z1, 0.014, '#d9c9a4', { ink: 0 });
              for (let j = 0; j < 4; j++) { const f = 0.42 + j * 0.15; Bt.ball(x0 + (x1 - x0) * f, hb + (y1 - hb) * f, z0 + (z1 - z0) * f, 0.048, 0.048, 0.048, j % 2 ? '#d8342a' : '#c42a24', { ink: 0.004 }); }
            }
            for (let i = 0; i < 5; i++) { const tx = -1.2 + i * 0.28; Bt.box(tx, 1.15, 0.7, 0.014, 0.36, 0.014, '#d9c9a4', { ink: 0 }); Bt.cyl(tx, 1.38, 0.7, 0.1, 0.012, '#e8b040', { rx: PI / 2, ink: 0.004, glow: true }); }
          } else {
            Bt.box(0.55, 0.99, 0.72, 1.3, 0.05, 0.5, '#7d5c40', { ink: 0.008 });
            for (let i = 0; i < 12; i++) { const ax = 0.05 + (i % 6) * 0.2, az = 0.6 + Math.floor(i / 6) * 0.24; Bt.box(ax, 1.12, az, 0.014, 0.22, 0.014, '#d9c9a4', { ink: 0 }).ball(ax, 1.1, az, 0.075, 0.07, 0.075, '#d02a24', { ink: 0.004 }); }
            for (const [lx, c] of [[-1.25, '#f2b8c8'], [-0.75, '#b8d8f2'], [-0.25, '#f3f0ea'], [0.25, '#f2e2a0'], [0.75, '#f2b8c8'], [1.25, '#b8d8f2']]) {
              Bt.box(lx, 2.18, Dp / 2 - 0.06, 0.015, 0.24, 0.015, INK, { ink: 0 }).ball(lx, 1.88, Dp / 2 - 0.06, 0.15, 0.22, 0.11, c, { ink: 0.006 });
            }
            Bt.ball(-0.9, 1.1, 0.72, 0.2, 0.16, 0.2, '#f6e2ea', { ink: 0.006 }).cyl(-0.9, 0.98, 0.72, 0.03, 0.08, '#d9c9a4', { ink: 0 });
          }
        } else {
          Bt.box(0, 1.08, 0.72, Wd - 0.6, 0.24, 0.48, '#2f2c2c', { ink: 0.015 }).box(0, 1.2, 0.72, Wd - 0.7, 0.02, 0.4, '#ff7a3a', { glow: true, ink: 0 });
          for (let i = 0; i < 8; i++) Bt.box(-1.25 + i * 0.36, 1.23, 0.72, 0.02, 0.02, 0.44, '#4a4648', { ink: 0 });
          for (let i = 0; i < 7; i++) { const cx = -1.1 + i * 0.36; Bt.cyl(cx, 1.29, 0.72, 0.06, 0.34, i % 3 ? '#e8c03a' : '#d9a82e', { rx: PI / 2, ink: 0.006 }).box(cx, 1.35, 0.72, 0.05, 0.012, 0.3, '#8a5a2a', { ink: 0 }); }
          if (!ja) { Bt.cyl(0.9, 1.08, -0.85, 0.34, 0.26, '#a07a4a', { ink: 0.01 }); for (let i = 0; i < 6; i++) Bt.ball(0.78 + (i % 3) * 0.12, 1.25, -0.92 + Math.floor(i / 3) * 0.14, 0.09, 0.06, 0.06, '#7a3a4a', { ink: 0.004, ry: i }); }
          else for (let i = 0; i < 5; i++) Bt.cyl(0.6 + i * 0.16, 1.02, -0.85, 0.06, 0.2, '#e8c03a', { ink: 0.004, rx: 0.2 });
        }
        for (const [lx, k] of [[-1.2, 'cream'], [0, 'red'], [1.2, 'cream']]) hang(Bt, HL, lx, 2.38, Dp / 2 - 0.06, 0.12, k, 0.55, { k: 0.6 });
        out.steam = kind === 'sweets' ? [] : kind === 'tea' ? [Bt.tp(-1.0, 1.75, -0.85)] : [Bt.tp(-0.5, 1.35, 0.72), Bt.tp(0.5, 1.35, 0.72)];
        out.cook = Bt.tp(0, 0, -0.15);
        return;
      }
      // the cook's: the round griddle and the dimpled plate over their burners' glow, the prep table behind (batter, eggs, scallions, bowls)
      Bt.cyl(-0.75, 1.0, 0.72, 0.44, 0.06, '#2f2c2c', { ink: 0.015 }).cyl(-0.75, 0.97, 0.72, 0.4, 0.02, '#ff7a3a', { glow: true, ink: 0 });
      Bt.box(0.75, 1.0, 0.72, 0.9, 0.06, 0.52, '#2f2c2c', { ink: 0.015 }).box(0.75, 0.965, 0.72, 0.86, 0.02, 0.5, '#ff7a3a', { glow: true, ink: 0 });
      if (langNow() === 'ja') {   // ja: Kōta's takoyaki in the dimpled plate
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) Bt.ball(0.45 + i * 0.2, 1.04, 0.56 + j * 0.16, 0.065, 0.03, 0.065, (i + j) % 3 ? '#c98a4a' : '#d9a05a', { ink: 0 });
      } else {   // zh: A-Fu's jianbing, one spread thin on the round griddle and three folded ones waiting on the plate
        Bt.cyl(-0.75, 1.035, 0.72, 0.34, 0.012, '#e3b866', { ink: 0 });
        for (const [fx, fz, fr] of [[0.5, 0.62, 0.3], [0.8, 0.82, -0.2], [1.02, 0.6, 0.5]]) Bt.box(fx, 1.045, fz, 0.26, 0.035, 0.17, '#d9a05a', { ink: 0.005, ry: fr });
      }
      Bt.box(0, 0.45, -0.85, Wd - 0.3, 0.9, 0.6, '#6b5444', { ink: 0.02 }).box(0, 0.92, -0.85, Wd - 0.25, 0.04, 0.66, '#94704a', { ink: 0 });
      Bt.cyl(-1.0, 1.05, -0.85, 0.22, 0.2, '#e9dfc8', { ink: 0.01 }).cyl(-1.0, 1.16, -0.85, 0.19, 0.02, '#e8d29a', { ink: 0 });
      for (let i = 0; i < 6; i++) Bt.ball(-0.35 + (i % 3) * 0.14, 1.0, -0.95 + Math.floor(i / 3) * 0.14, 0.06, 0.075, 0.06, '#f3ecdc', { ink: 0 });
      Bt.box(0.45, 0.97, -0.8, 0.5, 0.06, 0.3, '#5f8a4a', { ink: 0 });
      for (let i = 0; i < 4; i++) Bt.cyl(1.1, 0.97 + i * 0.07, -0.85, 0.16 - i * 0.005, 0.06, '#f3ecdc', { ink: 0.005 });
      Bt.cyl(1.45, 0.25, -0.2, 0.2, 0.5, '#7d5c40', { ink: 0.01 });
      for (const [lx, k] of [[-1.2, 'orange'], [0, 'red'], [1.2, 'orange']]) hang(Bt, HL, lx, 2.38, Dp / 2 - 0.06, 0.12, k, 0.55, { k: 0.6 });
      out.menu = Bt.tp(0, 2.62, Dp / 2 + 0.6);
      for (const sx of [-0.9, 0.9]) Bt.box(sx, 2.45, Dp / 2 + 0.56, 0.05, 0.3, 0.05, POST, { ink: 0 });
      out.steam = [Bt.tp(-0.75, 1.15, 0.72), Bt.tp(0.75, 1.15, 0.72)];
      out.cook = Bt.tp(0, 0, -0.15);
    });
    K.S(x, z, Wd / 2, Dp / 2 + 0.1, ry);
    K.pm.rect(x - Wd / 2, x + Wd / 2, z - Dp / 2, z + Dp / 2, kind === 'cook' ? '#e2b23e' : kind === 'empty' ? '#6a6466' : cl[0], true);
    return out;
  }
  function drawNotices(c, w, h) {
    c.fillStyle = '#b89a6a'; c.fillRect(0, 0, w, h);
    const R = rng(41);
    for (const [x, y, ww, hh, a] of [[0.06, 0.26, 0.26, 0.34, -0.04], [0.37, 0.24, 0.24, 0.3, 0.03], [0.66, 0.27, 0.28, 0.36, -0.02], [0.1, 0.63, 0.3, 0.3, 0.05], [0.45, 0.6, 0.22, 0.32, -0.05], [0.7, 0.68, 0.24, 0.26, 0.02]]) {
      c.save(); c.translate(w * (x + ww / 2), h * (y + hh / 2)); c.rotate(a);
      c.fillStyle = R() < 0.3 ? '#f3d9a0' : '#f6f0e2'; c.fillRect(-w * ww / 2, -h * hh / 2, w * ww, h * hh);
      c.fillStyle = 'rgba(43,34,53,0.55)'; for (let i = 0; i < 4; i++) c.fillRect(-w * ww * 0.38, -h * hh * 0.3 + i * h * hh * 0.17, w * ww * (0.5 + R() * 0.26), h * 0.018);
      c.fillStyle = '#c9443a'; c.beginPath(); c.arc(0, -h * hh * 0.42, h * 0.022, 0, TAU2); c.fill();
      c.restore();
    }
  }
  // ------------------------------------------------------------ the night market (90 × 50): through its gate in a white wall, two rows of
  // stalls under strings of lanterns (most frames bare; the cook's stall lit and busy), the notice board, the long table with its benches,
  // the big lantern post and its bench by the river, the ferry's pier; shuttered houses all round, the Dragon Gate's hill near in the east
  B.market = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm;
    pm.rect(-45, 45, -25, 25, '#7f7a72').rect(-45, 45, 15, 25, '#3f6a72').rect(-34, 36, -11.6, 1.6, '#8a847a');
    paving(K.root, [[-45, 45, -25, 15, 0, 0, '#7f7a72'], [-34, 36, -11.6, 1.6, 0.005, 0, '#8a847a']]);
    flags(Bt, -38, 45, 4.4, 14.3, 2.4, '#716c65');
    // the walls round it: the gate (west) in a white wall, the shuttered houses behind the north row, the east end
    const gm = gateArch(Bt, HL, -38, -3, PI / 2, 6.4, { h: 5.0, lamp: 'red' });
    K.board('market', gm[0] - 0.1, gm[1], gm[2], -PI / 2, 2.5, 0.9, { bg: '#3e2a22', fg: '#ffd88a', px: 512 });
    K.board('', gm[0] + 0.1, gm[1], gm[2], PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'old') });
    K.C(-38, -6.2, 0.48); K.C(-38, 0.2, 0.48); K.read('market', -40.5, -3);
    gwall(K, -38, -24.8, -38, -6.65, 2.6); gwall(K, -38, 0.65, -38, 14.7, 2.6);
    for (const [hx, hw] of [[-37.5, 8], [-29, 8.5], [-20, 9], [-11, 8.5], [-2, 9], [7, 8.5], [16, 9], [25, 8.5], [33.8, 7.4]])
      K.house({ x: hx, z: -20, w: hw, d: 10, fl: 2, face: 's', shut: true, lit: 0.45, backs: false, seed: Math.round(hx * 3 + 50) });
    K.house({ x: 41.2, z: -13, w: 7.6, d: 10, fl: 2, face: 'w', door: 0, lit: 0.6, lant: 'orange', seed: 61 });
    K.house({ x: 41.2, z: -2.5, w: 7.6, d: 9, fl: 1, face: 'w', pent: true, shut: true, lit: 0.4, seed: 62 });
    gwall(K, 44.7, 2.6, 44.7, 14.7, 2.4);
    // the stalls: the north row (the cook's lit; the notice board in its slot), the south row (bare and covered)
    // (part 3, festival: the bare frames dressed as stalls again: tea, sweets, grills)
    const fest = flagOf(T, 'festival');
    const NK = fest ? ['sweets', 'covered', 'tea', 'grill', 'cook', 'sweets', 'furled', 'board', 'tea', 'covered', 'grill', 'sweets', 'furled', 'tea']
      : ['empty', 'covered', 'empty', 'empty', 'cook', 'empty', 'furled', 'board', 'empty', 'covered', 'empty', 'empty', 'furled', 'empty'];
    let cook = null;
    NK.forEach((k, i) => { const x = -31.2 + i * 4.8; if (k === 'board') return; const r = stall(K, x, -12.8, 0, k, { c: i, seed: i }); if (k === 'cook') cook = r; });
    (fest ? ['grill', 'furled', 'sweets', 'covered', 'tea', 'grill'] : ['empty', 'furled', 'empty', 'covered', 'empty', 'empty']).forEach((k, i) => stall(K, -31.2 + i * 4.8, 2.8, PI, k, { c: i + 2, seed: i + 3 }));
    K.board('stall', cook.menu[0], cook.menu[1], cook.menu[2], 0, 2.3, 0.5, { bg: '#c9443a', fg: '#fff3d8', px: 512 });
    K.read('stall', -13.4, -10.6);
    // its steam (a few soft puffs rising off the griddles)
    {
      const N = 10, pos = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.9, map: TK.glowTex, color: '#f2ece0', transparent: true, opacity: 0.32, depthWrite: false }));
      pts.frustumCulled = false; K.root.add(pts);
      K.anims.push((dt, t) => { for (let i = 0; i < N; i++) { const s = cook.steam[i % 2], f = (t * 0.45 + i / N) % 1; pos[i * 3] = s[0] + Math.sin(t * 1.3 + i * 2.1) * 0.18 * f; pos[i * 3 + 1] = s[1] + f * 1.5; pos[i * 3 + 2] = s[2] + Math.cos(t + i) * 0.12 * f; } g.attributes.position.needsUpdate = true; });
    }
    // the notice board (in the north row's slot)
    Bt.at(2.4, 0, -12.1, 0, () => {
      for (const s of [-1, 1]) Bt.cyl(s * 1.3, 1.25, 0, 0.07, 2.5, WOODD, { ink: 0.02 });
      Bt.box(0, 1.6, -0.05, 2.75, 1.55, 0.1, '#5a4030', { ink: 0.03 }).roof(0, 2.5, 0, 3.2, 0.42, 0.6, ROOF, { ink: 0.03 });
    });
    K.board('notice', 2.4, 1.6, -12.03, 0, 2.55, 1.4, { px: 512, draw: drawNotices, drawKey: 'notices', textY: 0.11, fs: 0.14, bg: '#b89a6a' });
    K.S(2.4, -12.1, 1.45, 0.15); K.read('notice', 4.3, -10.6); pm.rect(1, 3.8, -12.4, -11.8, '#c9b48a', true);
    // the long table and its benches, a few bowls and a teapot left on it
    Bt.box(14, 0.78, -4.7, 12, 0.08, 1.1, '#8a6a4a', { ink: 0.03 });
    for (const x of [8.4, 12.1, 15.9, 19.6]) for (const s of [-1, 1]) Bt.box(x, 0.38, -4.7 + s * 0.42, 0.1, 0.76, 0.1, WOODD, { ink: 0.01 });
    for (const s of [-1, 1]) { Bt.box(14, 0.45, -4.7 + s * 0.95, 12, 0.07, 0.36, '#7d5c40', { ink: 0.02 }); for (const x of [8.6, 14, 19.4]) Bt.box(x, 0.21, -4.7 + s * 0.95, 0.1, 0.42, 0.3, WOODD, { ink: 0 }); }
    for (const [x, z] of [[9.5, -4.9], [11.2, -4.5], [16.3, -4.8], [17.9, -4.5]]) Bt.cyl(x, 0.86, z, 0.14, 0.08, '#efe4c8', { ink: 0.005 });
    Bt.ball(13.4, 0.92, -4.6, 0.17, 0.13, 0.17, '#5a7a6a', { ink: 0.01 }).cyl(13.4, 1.06, -4.6, 0.05, 0.05, '#4a6a5a', { ink: 0 });
    K.S(14, -4.7, 6.05, 1.15); pm.rect(8, 20, -5.8, -3.6, '#8a6a4a', true);
    // the strings of lanterns over the aisle: from the houses' fronts to tall poles along the south side
    for (const x of [-28.8, -19.2, -9.6, 0.6, 10, 20, 30]) {
      Bt.box(x, 0.1, 1.4, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 2.3, 1.4, 0.07, 4.6, '#3a3036', { ink: 0.02 }); K.C(x, 1.4, 0.15);
      lanString(Bt, HL, [x + 0.4, 5.0, -14.95], [x, 4.5, 1.4], 7, 0.9, ['orange', 'red', 'cream', 'orange', 'gold', 'red', 'cream'], 0.6);
    }
    lanString(Bt, HL, [-36.9, 4.4, -6.2], [-28.8, 4.5, 1.4], 4, 0.6, ['red', 'cream', 'orange', 'cream'], 0.6);
    // (part 3, festival: more strings between those, the festival's banners along the river and across the aisle inside the gate)
    if (fest) {
      for (const x of [-24, -14.4, -4.6, 5.3, 15, 25]) {
        Bt.box(x, 0.1, 1.4, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 2.3, 1.4, 0.06, 4.6, '#3a3036', { ink: 0.02 }); K.C(x, 1.4, 0.14);
        lanString(Bt, HL, [x + 0.4, 5.2, -14.95], [x, 4.6, 1.4], 6, 0.8, ['red', 'gold', 'red', 'cream', 'orange', 'gold'], 0.55);
      }
      for (const [x, c] of [[-31.5, 0], [-11, 1], [7, 2], [13, 0], [42.5, 1]]) nobori(K, T, x, 13.6, PI, c);
      streetBanner(K, -35.2, -10.4, 0.4, 3.9);
    }
    // the big lantern post and its bench, by the river
    Bt.box(-2, 0.3, 9.5, 1.1, 0.6, 1.1, STONE, { ink: 0.03 }).cyl(-2, 3.3, 9.5, 0.2, 6.0, '#5a2f2a', { ink: 0.03 });
    Bt.box(-1.1, 6.2, 9.5, 2.3, 0.2, 0.22, '#5a2f2a', { ink: 0.02 }).bar(-1.85, 5.2, 9.5, -0.9, 6.15, 9.5, 0.12, '#5a2f2a', { ink: 0.01 });
    Bt.box(-2.9, 5.6, 9.5, 1.6, 0.14, 0.16, '#5a2f2a', { ink: 0.02 }).ball(-2, 6.42, 9.5, 0.26, 0.2, 0.26, '#c9a24a', { ink: 0.02 });
    hang(Bt, HL, -0.25, 6.1, 9.5, 0.3, 'red', 2.3, { k: 0.75 });
    hang(Bt, HL, -3.45, 5.53, 9.5, 0.2, 'cream', 0.75);
    Bt.box(-2, 1.0, 8.94, 0.5, 0.36, 0.04, '#c9a24a', { ink: 0.01 });
    K.C(-2, 9.5, 0.62); K.read('lamp', -2.5, 8.1); pm.circ(-2, 9.5, 1.0, '#e2b23e', true);
    K.SH.push([-0.25, 15.1, 'red', 0, 1, 5.5]);
    bench(Bt, 2.0, 9.6, PI); K.S(2.0, 9.6, 0.95, 0.3);
    // the river: its wall, lamps, willows, mud and an old boat; the ferry's pier with crates by it
    wallRun(Bt, 'x', -45, 45, 15, 1);
    for (const x of [-30, -14, 10, 40]) lampPost(K, x, 14.3, { arm: [0, 0.5], sh: [0, 1, 0.75] });
    K.wil.push({ x: -22, z: 14.1, ry: -PI / 2, s: 1.0 }, { x: 36.5, z: 14.1, ry: -PI / 2, s: 0.95 }); K.C(-22, 14.1, 0.4); K.C(36.5, 14.1, 0.4);
    mudflat(Bt, -8, 15.9, 8, 1.5, 0, 6, 11); mudflat(Bt, 16, 15.8, 5, 1.3, 0, 4, 12);
    oldBoat(K, 8, 15.95, 0.04, { tilt: 0.14, roof: false });
    const J = jetty(Bt, HL, K.SH, { ex: 26, ez: 15, dx: 0, dz: 1, len: 4.4, w: 3.0 });
    K.board('ferry', J.sign[0], J.sign[1], J.sign[2], J.sign[3], 1.3, 0.44, { bg: '#7a2f2a', fg: '#fff3d8', px: 384 }); K.C(J.sign[0], J.sign[2] + 0.08, 0.12); K.read('ferry', J.read[0], J.read[1]);
    K.grounds.push((x, z) => (x >= J.rect[0] && x <= J.rect[1] && z >= J.rect[2] && z <= J.rect[3] ? 0.14 : null));
    pm.rect(J.rect[0], J.rect[1], J.rect[2], J.rect[3], '#8a6a4a', true);
    for (const [cx, cz, cy] of [[29.2, 13.6, 0.3], [30.1, 13.9, 0.3], [29.6, 13.7, 0.85]]) Bt.box(cx, cy, cz, 0.8, 0.55, 0.7, '#8a6a4a', { ink: 0.02, ry: cx * 0.3 });
    K.S(29.7, 13.75, 0.95, 0.5);
    if (flagOf(T, 'carpLanterns')) for (const x of [-35, -26, -18, -8, 4, 16, 21, 33]) carpPole(K, x, 14.3, { sh: [0, 1], len: 3.2 });
    waterSolids(K.S, -45, 45, 15, 25, [J.hole]);
    K.wat.push([-420, GATE_X - P.x, 15, 29]);
    // the spots
    K.spot('gate', -35.6, -3, PI / 2); K.spot('stall', cook.cook[0], cook.cook[2], 0); K.spot('board', 2.4, -10.45, 0); K.spot('table', 6.7, -4.7, PI / 2);
    K.spot('pier', J.spot.x, J.spot.z, J.spot.yaw); K.spot('lamp', -3.3, 10.4, PI); K.spot('bench', 2.0, 8.75, PI);
    K.spot('entry', -35, -1.2, PI / 2); K.spot('toOld', -43, -3, PI / 2);
    K.spots.boatAt = J.boatAt;
    far(K.root, { pad: [90, 50], cuts: [[-420, GATE_X - P.x, 15, 29]], gate: { x: GATE_X - P.x, z: 22 }, tower: polar(P, TOWER_W[0], TOWER_W[1]),
      hills: HILLS, town: [[1.6, 3.4, 40, 150, 46], [-1.2, 1.0, 40, 70, 8]], near: 3, seed: 9 });
    return finish(K, { walk: [-43, 43, -11.4, 19.6] });
  };
  // ------------------------------------------------------------ the inn's pieces: a wall (posts, plaster, beams; lattice windows dark with the
  // night, or paper screens lit from the room behind), the koi in the courtyard's pond, the carp scroll in the guest room's alcove
  function innWall(K, x0, z0, x1, z1, o = {}) {
    const Bt = K.Bt, ax = Math.abs(x1 - x0) >= Math.abs(z1 - z0), L = ax ? Math.abs(x1 - x0) : Math.abs(z1 - z0), H = o.h || 3.2;
    const a0 = ax ? Math.min(x0, x1) : Math.min(z0, z1), c = ax ? z0 : x0, n = Math.max(1, Math.round(L / 1.9)), mid = a0 + L / 2;
    const B = (al, y, l, h, t, col, op = {}) => (ax ? Bt.box(al, y, c, l, h, t, col, op) : Bt.box(c, y, al, t, h, l, col, op));
    if (!o.shoji) B(mid, H / 2, L, H, 0.14, o.col || '#efe6d2', { ink: 0.02 });
    else {
      B(mid, 0.2, L, 0.4, 0.12, '#e8dcc0', { ink: 0.01 }); B(mid, H - 0.45, L, 0.9, 0.12, '#efe6d2', { ink: 0.01 });
      B(mid, 1.35, L, 1.9, 0.04, '#ffe6b5', { glow: true, ink: 0 });
      for (let a = a0 + 0.45; a < a0 + L; a += 0.45) B(a, 1.35, 0.035, 1.9, 0.07, WOODD, { ink: 0 });
      for (const y of [0.75, 1.35, 1.95]) B(mid, y, L, 0.035, 0.07, WOODD, { ink: 0 });
    }
    B(mid, 0.12, L + 0.02, 0.24, 0.18, WOODD, { ink: 0 });
    B(mid, H - 0.08, L + 0.04, 0.18, 0.22, WOOD, { ink: 0.01 });
    if (!o.shoji) B(mid, 2.3, L + 0.02, 0.1, 0.18, WOOD, { ink: 0 });
    for (let i = 0; i <= n; i++) B(a0 + i * L / n, H / 2, 0.14, H, 0.22, WOOD, { ink: 0.01 });
    for (const [wa, ww] of o.wins || []) {
      B(wa, 1.6, ww + 0.16, 1.1, 0.2, WOODD, { ink: 0.01 }); B(wa, 1.6, ww, 0.95, 0.21, '#2c3550', { ink: 0 });
      for (let k = 1; k < 4; k++) B(wa - ww / 2 + k * ww / 4, 1.6, 0.03, 0.95, 0.23, WOODD, { ink: 0 });
      B(wa, 1.6, ww, 0.03, 0.23, WOODD, { ink: 0 });
    }
  }
  function drawScroll(c, w, h) {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5a4a3a'; c.fillRect(0, 0, w, h * 0.06); c.fillRect(0, h * 0.94, w, h * 0.06);
    c.strokeStyle = 'rgba(43,34,53,0.85)'; c.lineCap = 'round';
    c.lineWidth = w * 0.05; c.beginPath(); c.moveTo(w * 0.3, h * 0.62); c.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.62, h * 0.3); c.stroke();
    c.lineWidth = w * 0.03; c.beginPath(); c.moveTo(w * 0.62, h * 0.3); c.lineTo(w * 0.74, h * 0.2); c.moveTo(w * 0.62, h * 0.3); c.lineTo(w * 0.78, h * 0.34); c.stroke();
    c.fillStyle = 'rgba(43,34,53,0.85)'; c.beginPath(); c.ellipse(w * 0.42, h * 0.5, w * 0.2, h * 0.06, -0.75, 0, TAU2); c.fill();
    c.fillStyle = '#efe6cf'; c.beginPath(); c.arc(w * 0.3, h * 0.6, w * 0.025, 0, TAU2); c.fill();
    c.strokeStyle = 'rgba(43,34,53,0.5)'; c.lineWidth = w * 0.012; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(w * 0.5, h * 0.78, w * (0.1 + i * 0.08), PI * 1.1, PI * 1.9); c.stroke(); }
    c.fillStyle = '#c9443a'; c.fillRect(w * 0.74, h * 0.82, w * 0.1, w * 0.1);
  }
  function koiMesh() {
    const P = [];
    for (const [r, a, cA, cB] of [[0.95, 0, '#f08a3a', '#f6f0e2'], [1.25, 2.6, '#f6f0e2', '#e0582e']]) {
      const x = Math.cos(a) * r, z = Math.sin(a) * r, ry = -a;
      P.push({ geo: BALL, m: M4(x, 0, z, 0.09, 0.06, 0.24, ry), color: cA });
      P.push({ geo: BALL, m: M4(x + Math.cos(a) * 0.01, 0.03, z + Math.sin(a) * 0.01, 0.05, 0.03, 0.1, ry), color: cB });
      P.push({ geo: G.box, m: M4(x + 0.27 * Math.sin(a), 0, z - 0.27 * Math.cos(a), 0.16, 0.02, 0.12, ry), color: cA });
    }
    const m = new THREE.Mesh(TK.merge(P), new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: TK.grad }));
    return m;
  }
  // ------------------------------------------------------------ the inn (24 × 18, indoors): wood and plaster, paper screens. In by the
  // entrance (its noren, the shoe shelf), the front desk (its little bell, the keys behind), the inn's rules on the wall, the kitchen behind
  // its curtain (the stove's fire, the pots), the stairs up, the guest room behind its sliding screens (mats, a low table, the lamp, a carp
  // scroll in the alcove), the courtyard open to the night (the pond and its koi, the stone lantern, a little pine), a sitting corner
  B.inn = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm;
    pm.rect(-12, 12, -9, 9, '#8a6248').rect(-3, 3, 5.6, 9, '#7d776d').rect(4, 11.4, -2.6, 5.2, '#a39d90').rect(6, 9.6, -0.6, 2.8, '#3f6a72', true)
      .rect(-12, -4, -9, -3, '#6f5a48', true).rect(3.2, 12, -9, -3.6, '#b8b07a', true).rect(-3.8, -1.6, -9, -3, '#5a4436', true).rect(-9.2, -4.6, 1.65, 2.35, '#4a3424', true);
    const POND = [6, 9.6, -0.6, 2.8];
    paving(K.root, [...rectMinus([-12, 12, -9, 9], [POND]).map(r => [...r, 0, 0, '#8a6248']), [-3, 3, 5.6, 9, 0.006, 0, '#7d776d'], ...rectMinus([4, 11.4, -2.6, 5.2], [POND]).map(r => [...r, 0.006, 0, '#a39d90']), [-12, -4, -9, -3, 0.006, 0, '#7a5a42']]);
    for (let x = -3.8; x < 3.6; x += 0.45) Bt.box(x, 0.004, 1.3, 0.03, 0.01, 8.6, '#6f4e38', { ink: 0 });
    for (let x = -11.8; x < -4.2; x += 0.45) Bt.box(x, 0.004, 1.3, 0.03, 0.01, 8.6, '#6f4e38', { ink: 0 });
    // the outer walls (the entrance in the south one) and the inner ones
    innWall(K, -12, 9, -1.4, 9, { wins: [[-9.2, 1.6], [-5.6, 1.4]] }); innWall(K, 1.4, 9, 12, 9, { wins: [[5.4, 1.6], [9.4, 1.6]] });
    innWall(K, -12, -9, 12, -9, {}); innWall(K, -12, -9, -12, 9, { wins: [[0.8, 1.4], [5.4, 1.4]] }); innWall(K, 12, -9, 12, 9, { wins: [[-1, 1.4], [6.8, 1.4]] });
    innWall(K, -12, -3, -8.2, -3, {}); innWall(K, -6.8, -3, -4, -3, {}); innWall(K, -4, -9, -4, -3, {}); innWall(K, 3.2, -9, 3.2, -3.6, {});
    innWall(K, 3.2, -3.6, 6.6, -3.6, { shoji: true }); innWall(K, 8.6, -3.6, 12, -3.6, { shoji: true });
    Bt.box(-7.5, 3.0, -3, 1.4, 0.4, 0.16, WOOD, { ink: 0.01 }).box(7.6, 3.0, -3.6, 2.0, 0.4, 0.16, WOOD, { ink: 0.01 });
    for (const [x, z, w, d] of [[-0.2, 5.6, 7.6, 0.2], [-0.2, -3, 7.6, 0.2], [-4, 1.3, 0.2, 8.6], [3.6, 1.3, 0.2, 8.6], [-0.2, 1.3, 7.6, 0.16], [4.5, 7.4, 15, 0.18], [-8, 2.0, 8, 0.18]]) Bt.box(x, 3.12, z, w, 0.2, d, WOOD, { ink: 0.01 });
    for (const [x, z] of [[-4, 5.6], [3.6, 5.6], [3.6, -3], [3.6, 1.3]]) Bt.box(x, 1.6, z, 0.18, 3.2, 0.18, WOOD, { ink: 0.01 });
    for (const [x, z, hw, hd] of [[-10.1, -3, 1.9, 0.12], [-5.4, -3, 1.4, 0.12], [-4, -6, 0.12, 3], [3.2, -6.3, 0.12, 2.7], [4.9, -3.6, 1.7, 0.1], [10.3, -3.6, 1.7, 0.1]]) K.S(x, z, hw, hd);
    for (const [x, z] of [[3.6, 5.6], [3.6, 1.3], [3.6, -3], [-4, 5.6]]) K.C(x, z, 0.14);
    // the entrance: the sliding lattice doors pushed open, the noren, the shoe shelf, the umbrella stand, a big paper lantern
    for (const s of [-1, 1]) { Bt.box(s * 1.95, 1.3, 9.05, 1.1, 2.6, 0.06, WOODD, { ink: 0.01 }); for (let k = 0; k < 4; k++) Bt.box(s * 1.95, 0.4 + k * 0.6, 9.0, 1.0, 0.04, 0.04, '#6b4a32', { ink: 0 }); }
    Bt.box(0, 2.9, 9.0, 2.9, 0.3, 0.24, WOOD, { ink: 0.01 });
    for (let i = 0; i < 4; i++) Bt.box(-1.05 + i * 0.7, 2.35, 8.86, 0.66, 0.85, 0.03, '#2f4a6e', { ink: 0 });
    Bt.box(-3.4, 0.6, 7.3, 0.5, 1.2, 2.4, '#6b4a32', { ink: 0.02 }); for (let k = 0; k < 3; k++) Bt.box(-3.14, 0.3 + k * 0.35, 7.3, 0.02, 0.03, 2.3, WOODD, { ink: 0 });
    for (const [z, c] of [[6.5, '#3a3440'], [6.9, '#c9443a'], [7.6, '#2f4a6e'], [8.1, '#5f7d4a']]) Bt.box(-3.28, 1.3, z, 0.18, 0.12, 0.3, c, { ink: 0 });
    K.S(-3.4, 7.3, 0.28, 1.22);
    Bt.cyl(2.6, 0.3, 6.2, 0.18, 0.6, '#5a4a40', { ink: 0.01 }); for (const [ox, c] of [[-0.06, '#c9443a'], [0.07, '#2f4a6e']]) Bt.bar(2.6 + ox, 0.4, 6.2, 2.6 + ox * 2, 1.25, 6.25, 0.05, c, { ink: 0 });
    K.C(2.6, 6.2, 0.25);
    hang(Bt, HL, 0, 3.1, 7.4, 0.25, 'gold', 1.2, { k: 0.45 });
    // the front desk: the counter, the little bell, the ledger, a lamp; the keys on the wall behind; the rules on the wall by the door
    Bt.box(-6.9, 0.52, 2.0, 4.6, 1.04, 0.62, '#6b4a32', { ink: 0.03 }).box(-6.9, 1.07, 2.0, 4.7, 0.06, 0.72, '#a07a52', { ink: 0.01 }).box(-6.9, 0.52, 2.32, 4.4, 0.8, 0.03, '#5a3b24', { ink: 0 });
    Bt.cyl(-5.4, 1.15, 2.1, 0.11, 0.05, '#5a4a40', { ink: 0.005 }).ball(-5.4, 1.2, 2.1, 0.09, 0.08, 0.09, '#d9b04a', { ink: 0.01 }).ball(-5.4, 1.29, 2.1, 0.02, 0.02, 0.02, '#d9b04a', { ink: 0 });
    Bt.box(-7.6, 1.11, 2.0, 0.5, 0.03, 0.36, '#f3ecdc', { ink: 0.005, ry: 0.15 }).box(-7.6, 1.115, 2.0, 0.02, 0.035, 0.36, '#8a7a6a', { ink: 0, ry: 0.15 });
    Bt.cyl(-8.7, 1.25, 2.0, 0.09, 0.3, '#7a8a9a', { ink: 0.01 }).ball(-8.7, 1.5, 2.0, 0.16, 0.12, 0.16, '#c9443a', { ink: 0.01 });
    Bt.box(-4.85, 1.38, 2.0, 0.32, 0.5, 0.32, '#ffe6b5', { glow: true, ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(-4.85 + a * 0.16, 1.38, 2.0 + b * 0.16, 0.03, 0.52, 0.03, WOODD, { ink: 0 });
    HL.push([-4.85, 1.38, 2.0, '#ffd593', 0.35]);
    K.S(-6.9, 2.0, 2.35, 0.36);
    Bt.box(-5.4, 1.7, -2.88, 2.6, 1.0, 0.06, '#5a3b24', { ink: 0.01 });                 // (on the wall beside the kitchen's doorway)
    // (the room keys: each on its hook, a wide wooden tag with the room's number, the brass key hanging under it; one's out)
    for (let i = 0; i < 8; i++) {
      const kx = -6.4 + (i % 4) * 0.66, ky = 1.98 - Math.floor(i / 4) * 0.45; Bt.box(kx, ky + 0.06, -2.83, 0.04, 0.04, 0.06, '#5a4a40', { ink: 0 });
      if (i === 3) continue;
      Bt.box(kx, ky - 0.03, -2.83, 0.17, 0.11, 0.03, '#d9c9a4', { ink: 0 }).box(kx, ky - 0.03, -2.81, 0.05, 0.05, 0.01, '#3a3036', { ink: 0 });
      Bt.box(kx, ky - 0.15, -2.83, 0.025, 0.13, 0.015, '#c9a24a', { ink: 0 }).box(kx + 0.025, ky - 0.2, -2.83, 0.04, 0.02, 0.015, '#c9a24a', { ink: 0 });
    }
    K.board('desk', -6.9, 2.55, 2.0, 0, 1.4, 0.4, { bg: '#3e2a22', fg: '#ffe6b0', px: 384 }); for (const x of [-7.5, -6.3]) Bt.box(x, 2.92, 2.0, 0.03, 0.36, 0.03, INK, { ink: 0 });
    K.read('desk', -5.0, 3.0);
    K.board('rules', -7.5, 1.75, 8.83, PI, 1.5, 0.85, { bg: '#f3ead6', fg: '#3a3036', px: 384, textY: 0.3, fs: 0.22, draw: (c, w, h) => { c.fillStyle = 'rgba(43,34,53,0.45)'; for (let i = 0; i < 3; i++) c.fillRect(w * 0.12, h * (0.55 + i * 0.12), w * (0.76 - i * 0.12), h * 0.035); }, drawKey: 'rules' });
    Bt.box(-7.5, 1.75, 8.9, 1.62, 0.97, 0.04, '#5a3b24', { ink: 0.01 }); K.read('rules', -7.5, 7.7);
    bench(Bt, -11.35, 4.0, PI / 2, 1.8); K.S(-11.35, 4.0, 0.3, 0.95);
    pot(Bt, -11.3, 7.9, 0.9, '#5d7a46'); K.C(-11.3, 7.9, 0.35);
    // the kitchen: the stove (its fire, a pot steaming), the counter, the shelves, the water jar; the curtain in its doorway
    Bt.box(-10.2, 0.45, -7.5, 1.6, 0.9, 2.2, '#9a6a4a', { ink: 0.03 }).box(-10.2, 0.92, -7.5, 1.7, 0.06, 2.3, '#7a5038', { ink: 0.01 });
    for (const z of [-8.0, -7.0]) { Bt.cyl(-10.2, 1.05, z, 0.36, 0.26, '#3a3036', { ink: 0.01 }).cyl(-10.2, 1.2, z, 0.3, 0.05, '#4a4248', { ink: 0 }); }
    Bt.box(-9.38, 0.35, -7.5, 0.04, 0.4, 1.2, '#ff8a3a', { glow: true, ink: 0 }); HL.push([-9.2, 0.35, -7.5, '#ff8a3a', 0.45]);
    Bt.box(-7, 0.45, -8.4, 4.0, 0.9, 0.62, '#7d5c40', { ink: 0.02 }).box(-7, 0.92, -8.4, 4.1, 0.05, 0.7, '#a07a52', { ink: 0 });
    Bt.box(-7.6, 0.97, -8.35, 0.7, 0.05, 0.4, '#c9a878', { ink: 0 }).ball(-7.4, 1.04, -8.35, 0.1, 0.07, 0.1, '#e8a040', { ink: 0 }).box(-7.85, 1.02, -8.3, 0.25, 0.05, 0.05, '#5f8a4a', { ink: 0 });
    for (let i = 0; i < 4; i++) Bt.cyl(-6.0, 0.97 + i * 0.07, -8.4, 0.15, 0.06, '#f3ecdc', { ink: 0.005 });
    for (const y of [1.6, 2.2]) { Bt.box(-11.8, y, -6.0, 0.36, 0.05, 2.6, WOOD, { ink: 0.01 }); for (let k = 0; k < 4; k++) Bt.cyl(-11.75, y + 0.12, -7.0 + k * 0.62, 0.1, 0.2, ['#d9c9a4', '#8a5a3c', '#5a7a6a', '#c9b48a'][k], { ink: 0.005 }); }
    Bt.cyl(-5.0, 0.45, -7.6, 0.4, 0.9, '#6a5a4a', { ink: 0.02 }).cyl(-5.0, 0.91, -7.6, 0.33, 0.03, '#2c3a40', { ink: 0 });
    for (const x of [-8.6, -8.3, -8.0]) Bt.box(x, 2.2, -8.9, 0.04, 0.5, 0.04, '#5a4a40', { ink: 0 }).cyl(x, 1.92, -8.88, 0.07, 0.04, '#5a4a40', { ink: 0 });
    for (const [x, z, hw, hd] of [[-10.2, -7.5, 0.85, 1.15], [-7, -8.4, 2.05, 0.35]]) K.S(x, z, hw, hd);
    K.C(-5.0, -7.6, 0.45);
    for (let i = 0; i < 3; i++) Bt.box(-7.95 + i * 0.47, 2.25, -2.86, 0.44, 0.8, 0.03, '#2f4a6e', { ink: 0 });
    K.board('kitchen', -7.5, 2.85, -2.85, 0, 1.2, 0.3, { bg: '#2f4a6e', fg: '#f4ecd8', px: 384 }); K.read('kitchen', -7.5, -1.8);
    {
      const N = 6, pos = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.7, map: TK.glowTex, color: '#f2ece0', transparent: true, opacity: 0.3, depthWrite: false }));
      pts.frustumCulled = false; K.root.add(pts);
      K.anims.push((dt, t) => { for (let i = 0; i < N; i++) { const f = (t * 0.35 + i / N) % 1; pos[i * 3] = -10.2 + Math.sin(t + i * 2) * 0.12 * f; pos[i * 3 + 1] = 1.3 + f * 1.3; pos[i * 3 + 2] = -7.0 + Math.cos(t * 0.8 + i) * 0.1 * f; } g.attributes.position.needsUpdate = true; });
    }
    // the stairs up (a rail on their open side)
    for (let i = 0; i < 11; i++) { const y = 0.27 * (i + 1); Bt.box(-2.7, y / 2, -3.3 - i * 0.52, 2.2, y, 0.52, i % 2 ? '#7a5a42' : '#86644a', { ink: 0.01 }); }
    // (the rail stops where it meets the wall's top, 3.2: the stairs go on up out of sight)
    const railY = z => 1.17 + (-3.2 - z) * 0.5077;
    Bt.bar(-1.62, railY(-3.2), -3.2, -1.62, railY(-7.1), -7.1, 0.08, WOODD, { ink: 0.01 });
    for (const z of [-3.3, -4.6, -5.9, -7.0]) { const tr = 0.27 * (1 + Math.round((-3.3 - z) / 0.52)), ry = railY(z); Bt.box(-1.62, (tr + ry) / 2, z, 0.06, ry - tr, 0.06, WOODD, { ink: 0 }); }
    K.S(-2.7, -6.0, 1.15, 3.0);
    Bt.box(1.2, 0.6, -8.5, 1.6, 1.2, 0.6, '#6b4a32', { ink: 0.02 }); for (const y of [0.35, 0.75, 1.05]) Bt.box(1.2, y, -8.18, 1.5, 0.02, 0.02, WOODD, { ink: 0 }); K.S(1.2, -8.5, 0.82, 0.32);
    pot(Bt, 2.6, -8.3, 0.9, '#5d7a46'); K.C(2.6, -8.3, 0.35);
    // the guest room: mats, the low table and its tea, cushions, the folded bedding, the lamp, the alcove and its carp scroll
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = 4.6 + i * 2.0, z = -8.3 + j * 0.96; Bt.box(x, 0.02, z, 1.98, 0.04, 0.94, '#3a3226', { ink: 0 }).box(x, 0.045, z, 1.9, 0.03, 0.86, (i + j) % 2 ? '#c9c08a' : '#bfb47e', { ink: 0 }); }
    Bt.box(7.6, 0.3, -6.2, 1.3, 0.08, 0.95, '#5a3b24', { ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(7.6 + a * 0.55, 0.14, -6.2 + b * 0.38, 0.08, 0.26, 0.08, '#4a3424', { ink: 0 });
    Bt.ball(7.4, 0.42, -6.2, 0.12, 0.1, 0.12, '#6a7a6a', { ink: 0.01 }); for (const x of [7.8, 8.0]) Bt.cyl(x, 0.38, -6.05, 0.04, 0.06, '#efe4c8', { ink: 0 });
    for (const z of [-7.0, -5.4]) Bt.box(7.6, 0.08, z, 0.7, 0.1, 0.7, '#8a3a3e', { ink: 0.01 });
    for (let k = 0; k < 3; k++) Bt.box(11.1, 0.12 + k * 0.2, -4.6, 1.1, 0.18, 1.4, ['#e8e0cc', '#5a6e8a', '#e8e0cc'][k], { ink: 0.01 });
    Bt.box(11.2, 0.4, -8.2, 0.4, 0.8, 0.4, '#ffe6b5', { glow: true, ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(11.2 + a * 0.2, 0.42, -8.2 + b * 0.2, 0.03, 0.84, 0.03, WOODD, { ink: 0 });
    HL.push([11.2, 0.5, -8.2, '#ffd593', 0.5]);
    Bt.box(8.2, 0.14, -8.6, 2.2, 0.2, 0.7, '#6b4a32', { ink: 0.02 }).cyl(9.0, 0.45, -8.6, 0.09, 0.4, '#5a6e7a', { ink: 0.01 }).bar(9.0, 0.6, -8.6, 9.25, 1.05, -8.55, 0.03, '#4a3424', { ink: 0 }).ball(9.27, 1.07, -8.55, 0.07, 0.06, 0.07, '#d98aa0', { ink: 0 });
    { const sc = sign('', 0.62, 1.4, { draw: drawScroll, drawKey: 'carpscroll', bg: '#efe6cf', edge: '#5a4a3a' }); sc.position.set(7.8, 1.45, -8.9); K.root.add(sc); }
    for (const [x, z, hw, hd] of [[7.6, -6.2, 0.68, 0.52], [11.1, -4.6, 0.58, 0.72], [8.2, -8.6, 1.12, 0.38]]) K.S(x, z, hw, hd);
    K.C(11.2, -8.2, 0.3);
    // the courtyard, open to the night: gravel, the pond with its koi, stepping stones, the stone lantern, a little pine, rocks; eaves round it
    Bt.box(7.8, -0.27, 1.1, 3.6, 0.24, 3.4, '#22383e', { ink: 0 });
    for (const [x, z, w, d] of [[7.8, -0.75, 4.0, 0.3], [7.8, 2.95, 4.0, 0.3], [5.85, 1.1, 0.3, 3.4], [9.75, 1.1, 0.3, 3.4]]) Bt.box(x, 0.08, z, w, 0.18, d, '#8b877e', { ink: 0.02 });
    for (const [x, z] of [[4.6, 0.6], [5.3, 1.8]]) Bt.cyl(x, 0.03, z, 0.28, 0.06, '#9a958b', { ink: 0.01 });
    stoneLantern(Bt, HL, 10.5, -1.7, 0.9); K.S(10.5, -1.7, 0.3, 0.3);
    Bt.cyl(10.6, 0.8, 3.8, 0.12, 1.6, '#5b4c3e', { ink: 0.02, rz: 0.12 });
    for (const [y, s, dx] of [[1.5, 0.95, 0.1], [2.1, 0.75, -0.15], [2.6, 0.5, 0.05]]) Bt.ball(10.6 + dx, y, 3.8, s, 0.24, s * 0.85, '#3f5f3a', { ink: 0.03, lo: true });
    for (const [x, z, s] of [[9.4, 4.4, 0.4], [5.0, -1.8, 0.32], [10.8, 1.0, 0.36]]) { Bt.ball(x, s * 0.4, z, s, s * 0.7, s * 0.85, '#7d7a74', { ink: 0.02, lo: true }); K.C(x, z, s + 0.05); }
    K.S(7.8, 1.1, 2.0, 1.85); K.C(10.6, 3.8, 0.35);
    for (const [x, z, w, d, rx, rz] of [[7.7, -3.0, 7.9, 1.4, 0.35, 0], [7.7, 5.75, 7.9, 1.3, -0.35, 0], [11.75, 1.4, 1.1, 8.6, 0, 0.35]]) Bt.box(x, 3.25, z, w, 0.12, d, ROOF, { ink: 0.03, rx, rz });
    for (const [x, z, w, d] of [[7.7, -2.4, 7.6, 0.16], [7.7, 5.2, 7.6, 0.16], [4.0, 1.3, 0.16, 7.6], [11.4, 1.3, 0.16, 7.6]]) Bt.box(x, 0.07, z, w, 0.14, d, '#6b4a32', { ink: 0.01 });
    const koi = koiMesh(); koi.position.set(7.8, -0.12, 1.1); K.root.add(koi);
    K.anims.push((dt, t) => { koi.rotation.y = -t * 0.35; });
    // the sitting corner by the front windows: a low table, cushions, a tea tray
    Bt.box(8.0, 0.3, 7.2, 1.5, 0.08, 0.9, '#5a3b24', { ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(8.0 + a * 0.65, 0.14, 7.2 + b * 0.36, 0.08, 0.26, 0.08, '#4a3424', { ink: 0 });
    for (const [x, z] of [[6.8, 7.2], [9.2, 7.2]]) Bt.box(x, 0.08, z, 0.7, 0.1, 0.7, '#5a6e8a', { ink: 0.01 });
    Bt.ball(8.0, 0.42, 7.2, 0.12, 0.1, 0.12, '#8a5a3c', { ink: 0.01 }); K.S(8.0, 7.2, 0.8, 0.5);
    hang(Bt, HL, -2.0, 3.04, 1.3, 0.3, 'cream', 0.9, { k: 0.45 }); hang(Bt, HL, 1.6, 3.04, 1.3, 0.3, 'cream', 0.9, { k: 0.45 }); hang(Bt, HL, 8.0, 3.05, 7.4, 0.25, 'orange', 0.8, { k: 0.4 });
    // the spots
    K.spot('desk', -6.9, 1.15, 0); K.spot('room', 7.6, -4.5, 0); K.spot('kitchen', -7.5, -5.4, 0); K.spot('yard', 5.0, 1.1, PI / 2);
    K.spot('entry', 0, 5.4, PI); K.spot('door', 0, 7.9, PI);
    return finish(K, { walk: [-11.4, 11.4, -8.4, 8.4], indoor: true });
  };
  // ------------------------------------------------------------ part 2 (W-B2): the craft street's pieces. A workshop on the street, its front
  // toward +z at z (the lane's edge), from x0 to x1, d deep: white walls and dark tiles like the old town's houses, an open bay 3.4 m deep under
  // the upper floor (packed earth, a ceiling of joists), the back room behind it. Shuttered (boards across the bay) until it opens (o.open:
  // the shutters stacked inside, its lamp lit, the back room's doorway warm behind a short curtain). → { cx, zb (the bay's back), w, x0, x1, z }
  const BAY = 3.4, PAPER = ['#c9443a', '#efe2c4', '#e0a040', '#f3e7a0', '#3f5f8a', '#efe2c4', '#d86a4a'];
  const langOf = T => { try { return (T && T.lang && T.lang()) || langNow(); } catch (e) { return langNow(); } };
  function shop(K, o) {
    const Bt = K.Bt, Nc = K.nc || (K.nc = Batch()), { x0, x1, z } = o, w = x1 - x0, cx = (x0 + x1) / 2, d = o.d || 8.5, fl = o.fl || 2, FH = 2.9, top = fl * FH + 0.25;
    const zb = z - BAY, bd = d - BAY, bc = zb - bd / 2, zc = z - d / 2, R = rng(o.seed || 11);
    // the back room's block (it casts its shadow); the upper floor over the bay, the bay's side walls (plinths under all) and its ceiling in
    // K.nc, which casts none: the low sun reaches into the bay, so whoever stands at their bench reads as clearly as the street; the floor
    Bt.box(cx, 0.3, bc, w + 0.12, 0.6, bd + 0.12, PLINTH, { ink: 0.03 }).box(cx, (0.6 + top) / 2, bc, w, top - 0.6, bd, o.wall || WALL, { ink: 0.05 });
    Nc.box(cx, (FH + top) / 2, z - BAY / 2, w, top - FH, BAY, o.wall || WALL, { ink: 0.05 });
    Nc.box(cx, FH - 0.06, z - BAY / 2, w - 0.6, 0.12, BAY - 0.1, WOODD, { ink: 0 });
    for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.25) Nc.box(x, FH - 0.17, z - BAY / 2, 0.13, 0.12, BAY - 0.15, WOOD, { ink: 0 });
    for (const sx of [x0 + 0.17, x1 - 0.17]) Nc.box(sx, 0.3, z - BAY / 2, 0.46, 0.6, BAY, PLINTH, { ink: 0.02 }).box(sx, (0.6 + FH) / 2, z - BAY / 2, 0.34, FH - 0.6, BAY, o.wall || WALL, { ink: 0.04 });
    Bt.box(cx, 0.011, z - BAY / 2, w - 0.66, 0.022, BAY - 0.02, '#7a6a56', { ink: 0 });
    // the front: two posts, the beam, the pent roof over it; the upper floor's windows; the gable roof (its ends and corners turned up)
    for (const px of [x0 + 0.17, x1 - 0.17]) Nc.box(px, FH / 2, z - 0.12, 0.27, FH, 0.27, WOODD, { ink: 0.02 });
    Nc.box(cx, FH - 0.12, z - 0.1, w + 0.04, 0.26, 0.22, WOODD, { ink: 0.02 });
    Nc.box(cx, FH + 0.2, z + 0.45, w + 0.5, 0.1, 1.0, ROOF, { ink: 0.03, rx: 0.38 });
    if (fl >= 2) { const n = Math.max(1, Math.floor((w - 0.6) / 2.5)); for (let i = 0; i < n; i++) win(Nc, cx + ((i + 0.5) / n - 0.5) * w, FH + 1.6, z, 0, 1, R() < (o.lit === undefined ? 0.55 : o.lit), 1); }
    const rw = w + 1.0, rd = d + 1.2, rh = clamp(rd * 0.34, 1.3, 2.6);
    Nc.roof(cx, top, zc, rw, rh, rd, ROOF, {});
    Nc.box(cx, top + rh + 0.06, zc, rw - 0.3, 0.28, 0.32, RIDGE, { ink: 0.03 });
    for (const sg of [-1, 1]) Nc.bar(cx + sg * (rw / 2 - 0.55), top + rh + 0.06, zc, cx + sg * (rw / 2 + 0.08), top + rh + 0.46, zc, 0.24, RIDGE, { t2: 0.3, ink: 0.03 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Nc.bar(cx + sx * (rw / 2 - 0.55), top + 0.04, zc + sz * (rd / 2 - 0.55), cx + sx * (rw / 2 + 0.12), top + 0.42, zc + sz * (rd / 2 + 0.12), 0.12, ROOF, { t2: 0.22, ink: 0.03 });
    if (!o.open) boards(Bt, cx, z - 0.05, 0, 1, w - 0.5, FH - 0.55);
    else {
      Bt.box(x1 - 0.55, 1.15, z - 0.75, 0.22, 2.2, 1.1, '#76573c', { ink: 0.02, rz: 0.06 }).box(x1 - 0.43, 1.15, z - 0.75, 0.03, 2.1, 1.0, '#4e3626', { ink: 0, rz: 0.06 });
      if (o.back !== false) {
        const bx = cx + (o.back || 0);
        Bt.box(bx, 1.15, zb + 0.02, 1.5, 2.3, 0.04, WOODD, { ink: 0.01 }).box(bx, 1.1, zb + 0.045, 1.25, 2.1, 0.03, '#e9b46c', { glow: true, ink: 0 });
        for (const s of [-0.32, 0.32]) Bt.box(bx + s, 1.86, zb + 0.08, 0.6, 0.62, 0.02, o.noren || '#3f5f8a', { ink: 0.01 });
      }
      hang(Bt, K.HL, cx + (o.lampX || 0), FH - 0.24, z - 1.5, 0.16, o.lamp || 'cream', 0.8, { k: 0.55 });
    }
    K.S(cx, bc, w / 2 + 0.06, bd / 2 + 0.06);
    K.S(x0 + 0.17, z - BAY / 2, 0.23, BAY / 2); K.S(x1 - 0.17, z - BAY / 2, 0.23, BAY / 2);
    if (!o.open) K.S(cx, z - 0.05, w / 2, 0.2);
    K.pm.rect(x0, x1, z - d, z, '#5a5560', true);
    if (o.open) K.pm.rect(x0 + 0.34, x1 - 0.34, zb, z, '#9a8a6e');
    return { cx, zb, w, x0, x1, z };
  }
  // a shop's name board: tall and narrow, one character under the other, on its front corner post (k: the sign's key)
  function nameBoard(K, k, S) {
    const x = S.x0 + 0.17;
    K.Bt.box(x, 1.95, S.z + 0.1, 0.52, 1.58, 0.04, '#2b1f1a', { ink: 0.01 });
    K.board(k, x, 1.95, S.z + 0.125, 0, 0.44, 1.48, { vert: true, bg: '#3e2a22', fg: '#ffd88a', px: 160 });
    if (hasCard(k)) K.read(k, S.x0 + 0.7, S.z + 1.3);
  }
  // the lantern maker's workshop: the workbench (paper rolls, paint pots with their brushes, the glue pot, a lantern being papered, a
  // bundle of bamboo strips), lanterns hanging half-made from the joists (bare frames, half-papered, finished and drying), folded ones on a
  // shelf, a stool
  function lanternShop(K, S) {
    const Bt = K.Bt, { cx, zb, z, x0 } = S, wb = cx - 1.4;
    Bt.box(wb, 0.86, zb + 0.5, 4.4, 0.1, 0.85, '#8a6a4a', { ink: 0.02 }).box(wb, 0.25, zb + 0.5, 4.2, 0.05, 0.7, '#7d5c40', { ink: 0 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(wb + a * 2.0, 0.41, zb + 0.5 + b * 0.32, 0.1, 0.82, 0.1, WOODD, { ink: 0 });
    for (const [x, c] of [[-1.95, '#efe2c4'], [-1.72, '#c9443a'], [-1.49, '#efe2c4']]) Bt.cyl(wb + x, 1.0, zb + 0.45, 0.09, 0.62, c, { rx: PI / 2, ink: 0.01 });
    for (const [x, c] of [[-0.55, '#c9443a'], [-0.3, '#e0a040'], [-0.05, '#2b2235'], [0.2, '#3f5f8a']]) {
      Bt.cyl(wb + x, 0.99, zb + 0.78, 0.085, 0.16, '#d8cfc0', { ink: 0.008 }).cyl(wb + x, 1.072, zb + 0.78, 0.07, 0.01, c, { ink: 0 });
      Bt.bar(wb + x, 1.0, zb + 0.78, wb + x + 0.05, 1.3, zb + 0.72, 0.025, '#c9a25a', { ink: 0 });
    }
    Bt.cyl(wb + 0.6, 1.0, zb + 0.4, 0.12, 0.18, '#6b5444', { ink: 0.01 }).cyl(wb + 0.6, 1.095, zb + 0.4, 0.1, 0.01, '#efe6d2', { ink: 0 });
    frameLan(Bt, wb + 1.35, 1.3, zb + 0.5, 1.0); Bt.ball(wb + 1.35, 1.18, zb + 0.5, 0.31, 0.24, 0.31, '#efe2c4', { lo: true, ink: 0.02 });
    for (let i = 0; i < 6; i++) Bt.bar(cx - 4.55 + i * 0.07, 0.02, zb + 0.28, cx - 4.35 + i * 0.07, 2.3, zb + 0.12, 0.03, '#c9a25a', { ink: 0 });
    for (const [x, y, k, zz] of [[-3.6, 2.2, 'frame', -1.3], [-2.4, 2.1, 'half', -2.2], [-1.0, 2.25, 'frame', -1.4], [0.1, 2.15, 'red', -2.4], [2.5, 2.2, 'half', -1.2], [3.6, 2.1, 'cream', -2.2]]) {
      const lx = cx + x, lz = z + zz;
      Bt.box(lx, (2.66 + y + 0.36) / 2, lz, 0.02, 2.66 - y - 0.36, 0.02, INK, { ink: 0 });
      if (k === 'frame') frameLan(Bt, lx, y, lz, 1);
      else if (k === 'half') { frameLan(Bt, lx, y, lz, 1); Bt.ball(lx, y - 0.12, lz, 0.31, 0.24, 0.31, '#efe2c4', { lo: true, ink: 0.02 }); }
      else dryLan(Bt, lx, y, lz, k === 'red' ? '#c9443a' : '#efe2c4');
    }
    Bt.box(x0 + 0.5, 1.6, z - 2.0, 0.36, 0.05, 1.7, WOOD, { ink: 0.01 }).box(x0 + 0.5, 1.6, z - 2.0, 0.04, 0.5, 1.7, WOODD, { ink: 0 });
    for (let i = 0; i < 4; i++) Bt.cyl(x0 + 0.5, 1.66 + i * 0.07, z - 2.0 + (i % 2) * 0.2 - 0.3, 0.28, 0.06, i % 2 ? '#c9443a' : '#efe2c4', { ink: 0.008 });
    Bt.cyl(cx + 1.6, 0.25, zb + 1.3, 0.2, 0.5, '#7d5c40', { ink: 0.015 });
    K.S(wb, zb + 0.5, 2.25, 0.45); K.C(cx + 1.6, zb + 1.3, 0.24); K.S(cx - 4.28, zb + 0.22, 0.3, 0.16); K.S(x0 + 0.5, z - 2.0, 0.22, 0.85);
  }
  // the music room (an old instrument shop, for both languages): two long-necked lutes and a frame drum on the back wall, a barrel drum on
  // its stand, a speaker box, a little table with a beat maker's pad box (its pads lit) and headphones, a music stand, a lute on a stand
  function musicShop(K, S) {
    const Bt = K.Bt, { cx, zb, z, x0, x1 } = S;
    const lute = (x, y, zz, rz, s = 1, col = '#b5773e') => Bt.at(x, y, zz, 0, () => Bt.atM(new THREE.Matrix4().makeRotationZ(rz), () => {
      Bt.ball(0, 0, 0, 0.26 * s, 0.36 * s, 0.06 * s, col, { ink: 0.015 }).box(0, 0.62 * s, 0.01, 0.07 * s, 0.72 * s, 0.05 * s, '#5a3b24', { ink: 0.01 });
      Bt.box(0, 1.03 * s, -0.02, 0.09 * s, 0.16 * s, 0.05 * s, '#4a3424', { ink: 0.01, rx: -0.35 });
      for (const k of [-1, 1]) Bt.box(k * 0.07 * s, 1.0 * s, -0.02, 0.08 * s, 0.025 * s, 0.025 * s, '#e8dcc0', { ink: 0 });
      Bt.box(0, -0.14 * s, 0.065 * s, 0.16 * s, 0.03 * s, 0.02 * s, '#4a3424', { ink: 0 });
      for (const k of [-0.022, 0, 0.022]) Bt.box(k * s, 0.42 * s, 0.07 * s, 0.006, 1.12 * s, 0.006, '#efe6d2', { ink: 0 });
    }));
    lute(cx - 3.1, 1.6, zb + 0.08, 0.12); lute(cx - 2.25, 1.65, zb + 0.08, -0.08, 0.9, '#8a5a36');
    Bt.cyl(cx - 1.1, 1.95, zb + 0.06, 0.32, 0.07, '#e8d8b0', { rx: PI / 2, ink: 0.015 }).cyl(cx - 1.1, 1.95, zb + 0.05, 0.34, 0.06, '#7a3a2a', { rx: PI / 2, ink: 0 });
    Bt.box(cx + 0.4, 1.7, zb + 0.16, 1.4, 0.05, 0.3, WOOD, { ink: 0.01 }); Bt.cyl(cx + 0.1, 1.86, zb + 0.16, 0.13, 0.26, '#a33a30', { ink: 0.01 }).cyl(cx + 0.1, 2.0, zb + 0.16, 0.135, 0.02, '#e8d8b0', { ink: 0 }).cyl(cx + 0.7, 1.8, zb + 0.16, 0.1, 0.14, '#c9a24a', { ink: 0.01 });
    // the barrel drum on its stand (red, studded, a pale head), its sticks
    const dx = cx + 2.7, dz = zb + 1.65;
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU2; Bt.bar(dx + Math.cos(a) * 0.42, 0, dz + Math.sin(a) * 0.42, dx + Math.cos(a) * 0.25, 0.5, dz + Math.sin(a) * 0.25, 0.05, WOODD, { ink: 0 }); }
    Bt.cyl(dx, 0.75, dz, 0.36, 0.5, '#a33a30', { ink: 0.02 }).cyl(dx, 1.01, dz, 0.37, 0.03, '#e8d8b0', { ink: 0.01 }).cyl(dx, 0.98, dz, 0.39, 0.04, '#3a2a22', { ink: 0 }).cyl(dx, 0.52, dz, 0.39, 0.04, '#3a2a22', { ink: 0 });
    for (const s of [-1, 1]) Bt.bar(dx + s * 0.12, 1.04, dz + 0.1, dx + s * 0.22, 1.05, dz + 0.42, 0.03, '#c9a25a', { ink: 0 });
    // the speaker box, its cones
    const sx = x1 - 0.85, sz = zb + 0.5;
    Bt.box(sx, 0.55, sz, 0.66, 1.1, 0.5, '#2a2730', { ink: 0.02 });
    for (const [y, r] of [[0.75, 0.2], [0.3, 0.11]]) Bt.cyl(sx, y, sz + 0.26, r, 0.03, '#5a5660', { rx: PI / 2, ink: 0.005 }).cyl(sx, y, sz + 0.275, r * 0.35, 0.02, '#3a3640', { rx: PI / 2, ink: 0 });
    // the little table: the pad box (its pads glow), headphones
    const tx = cx - 0.6, tz = zb + 0.95;
    Bt.box(tx, 0.75, tz, 1.0, 0.06, 0.6, '#6b4a32', { ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(tx + a * 0.44, 0.36, tz + b * 0.24, 0.06, 0.72, 0.06, WOODD, { ink: 0 });
    Bt.box(tx - 0.15, 0.81, tz, 0.5, 0.06, 0.4, '#2a2730', { ink: 0.01 });
    const PADC = ['#ff6b4d', '#ffd166', '#6fd0c0', '#b48aff'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) Bt.box(tx - 0.31 + i * 0.105, 0.845, tz - 0.155 + j * 0.105, 0.08, 0.02, 0.08, PADC[(i + j) % 4], { glow: true, ink: 0 });
    Bt.cyl(tx + 0.3, 0.85, tz - 0.05, 0.07, 0.05, '#3a3640', { ink: 0 }).cyl(tx + 0.3, 0.85, tz + 0.15, 0.07, 0.05, '#3a3640', { ink: 0 }).bar(tx + 0.3, 0.88, tz - 0.05, tx + 0.36, 0.88, tz + 0.15, 0.025, '#ff6b4d', { ink: 0 });
    // the music stand, a lute on its stand by the door, a stool
    Bt.cyl(x0 + 1.0, 0.6, z - 1.2, 0.025, 1.2, '#3a3640', { ink: 0 }).box(x0 + 1.0, 1.25, z - 1.2, 0.5, 0.36, 0.03, '#3a3640', { ink: 0.005, rx: -0.3 }).box(x0 + 1.0, 1.25, z - 1.17, 0.42, 0.3, 0.01, '#efe6d2', { ink: 0, rx: -0.3 });
    Bt.box(x0 + 1.1, 0.12, zb + 1.8, 0.4, 0.06, 0.3, WOODD, { ink: 0.01 }); lute(x0 + 1.1, 0.55, zb + 1.8, -0.15, 0.95, '#c98a4a');
    Bt.cyl(cx + 1.2, 0.25, zb + 1.9, 0.19, 0.5, '#7d5c40', { ink: 0.015 });
    K.C(dx, dz, 0.45); K.S(sx, sz, 0.36, 0.28); K.S(tx, tz, 0.52, 0.32); K.C(x0 + 1.0, z - 1.2, 0.18); K.C(x0 + 1.1, zb + 1.8, 0.28); K.C(cx + 1.2, zb + 1.9, 0.22);
  }
  // the herb shop (zh): the wall of small drawers (a brass ring and a paper label on each), jars on top; the counter with the hand scale,
  // packets of herbs tied with string, a mortar, jars; the doctor's little table for taking a pulse (its pillow), stools; dried herbs hanging.
  // → where the herbalist stands (behind the counter)
  function herbShop(K, S) {
    const Bt = K.Bt, { cx, zb, z } = S, CW = 5.6, CX = cx - 1.0, CH = 2.45;
    Bt.box(CX, CH / 2, zb + 0.28, CW, CH, 0.52, '#5a3b24', { ink: 0.03 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
      const x = CX - CW / 2 + 0.36 + i * (CW - 0.72) / 8, y = 0.36 + j * 0.37;
      Bt.box(x, y, zb + 0.555, 0.54, 0.32, 0.03, '#8a5a36', { ink: 0 }).box(x, y + 0.08, zb + 0.575, 0.24, 0.08, 0.01, '#efe4c8', { ink: 0 }).box(x, y - 0.05, zb + 0.58, 0.05, 0.05, 0.02, '#d9b04a', { ink: 0 });
    }
    for (const x of [-2.3, -1.4, -0.5, 0.4, 1.3, 2.2]) Bt.ball(CX + x, CH + 0.18, zb + 0.28, 0.16, 0.19, 0.16, '#e8e0cc', { ink: 0.01 }).cyl(CX + x, CH + 0.38, zb + 0.28, 0.08, 0.06, '#3f5f8a', { ink: 0 });
    const kx = CX - 0.6, kz = zb + 1.78;
    // (the counter low enough to see the herbalist over it)
    Bt.at(0, -0.17, 0, 0, () => {
      Bt.box(kx, 0.5, kz, 3.8, 1.0, 0.62, '#6b4a32', { ink: 0.03 }).box(kx, 1.03, kz, 3.95, 0.06, 0.72, '#8a5a36', { ink: 0.01 });
      // the hand scale: a stand, the beam, the pan on its strings, the weight
      const hx = kx - 1.2;
      Bt.box(hx, 1.4, kz - 0.1, 0.04, 0.7, 0.04, WOODD, { ink: 0 }).bar(hx - 0.42, 1.72, kz - 0.1, hx + 0.45, 1.75, kz - 0.1, 0.02, '#c9a24a', { ink: 0 });
      Bt.cyl(hx - 0.36, 1.4, kz - 0.1, 0.13, 0.02, '#c9a24a', { ink: 0.005 }); for (const a of [0, 2.1, 4.2]) Bt.bar(hx - 0.36 + Math.cos(a) * 0.12, 1.41, kz - 0.1 + Math.sin(a) * 0.12, hx - 0.4, 1.72, kz - 0.1, 0.008, '#8a7a5a', { ink: 0 });
      Bt.box(hx + 0.36, 1.62, kz - 0.1, 0.06, 0.08, 0.06, '#3a3036', { ink: 0 }).box(hx + 0.36, 1.69, kz - 0.1, 0.006, 0.06, 0.006, '#8a7a5a', { ink: 0 });
      for (let k = 0; k < 5; k++) { const x = kx - 0.3 + k * 0.2, zz = kz - 0.05 + (k % 2) * 0.12; Bt.box(x, 1.1, zz, 0.16, 0.08, 0.13, '#d8c8a0', { ink: 0.005 }).box(x, 1.142, zz, 0.17, 0.006, 0.012, '#8a3a2e', { ink: 0 }).box(x, 1.142, zz, 0.012, 0.006, 0.14, '#8a3a2e', { ink: 0 }); }
      Bt.cyl(kx + 0.75, 1.12, kz, 0.12, 0.14, '#7a7a74', { ink: 0.01 }).bar(kx + 0.75, 1.15, kz, kx + 0.84, 1.36, kz + 0.06, 0.035, '#8a8a84', { ink: 0 });
      for (const [x, c] of [[1.2, '#e8e0cc'], [1.5, '#b88a5a']]) Bt.ball(kx + x, 1.18, kz - 0.05, 0.12, 0.14, 0.12, c, { ink: 0.01 }).cyl(kx + x, 1.32, kz - 0.05, 0.06, 0.04, '#3f5f8a', { ink: 0 });
    });
    // the doctor's little table, its pulse pillow, a brush and paper; two stools
    const dx = cx + 3.0, dz = z - 1.9;
    Bt.box(dx, 0.74, dz, 1.0, 0.06, 0.7, '#6b4a32', { ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(dx + a * 0.44, 0.36, dz + b * 0.29, 0.06, 0.72, 0.06, WOODD, { ink: 0 });
    Bt.cyl(dx - 0.15, 0.82, dz, 0.07, 0.24, '#c9443a', { rz: PI / 2, ink: 0.005 }).box(dx + 0.25, 0.775, dz + 0.1, 0.3, 0.01, 0.4, '#f3ecdc', { ink: 0 }).bar(dx + 0.2, 0.79, dz - 0.15, dx + 0.42, 0.79, dz - 0.1, 0.02, '#3a2a22', { ink: 0 });
    for (const zz of [dz + 0.75, dz - 0.75]) Bt.cyl(dx, 0.24, zz, 0.18, 0.48, '#7d5c40', { ink: 0.015 });
    // dried herbs hanging from the joists
    for (const [x, zz] of [[-3.6, -1.0], [-2.3, -1.4], [-0.9, -1.0], [0.6, -1.3], [2.2, -0.9]]) Bt.box(cx + x, 2.55, z + zz, 0.015, 0.22, 0.015, INK, { ink: 0 }).cone(cx + x, 2.28, z + zz, 0.13, 0.34, ['#6b7a4a', '#7d6a42', '#5f6e44'][Math.abs(Math.round(x)) % 3], { rx: PI, ink: 0.01 });
    K.S(CX, zb + 0.28, CW / 2, 0.28); K.S(kx, kz, 1.95, 0.34); K.S(dx, dz, 0.52, 0.36); K.C(dx, dz + 0.75, 0.2); K.C(dx, dz - 0.75, 0.2);
    return { x: kx + 0.1, z: zb + 1.0 };
  }
  // the town's small clinic (ja): the reception counter with its bell, a clipboard and a little plant; the waiting bench by the west wall;
  // the medicine cabinet (glass doors, bottles) on the back wall, the clock over it; a white curtain on its rail closing off the east part
  // (the bed behind it); a white noren with a pale blue band over the bay's front. → where the doctor stands
  function clinic(K, S) {
    const Bt = K.Bt, { cx, zb, z, x0 } = S, W0 = '#f4f1ea';
    const rx = cx - 2.4, rz = zb + 0.6;
    Bt.box(rx, 0.5, rz, 2.2, 1.0, 0.6, '#c9a878', { ink: 0.03 }).box(rx, 1.03, rz, 2.3, 0.06, 0.7, W0, { ink: 0.01 });
    Bt.cyl(rx + 0.7, 1.09, rz + 0.1, 0.08, 0.04, '#5a4a40', { ink: 0 }).ball(rx + 0.7, 1.13, rz + 0.1, 0.07, 0.06, 0.07, '#d9b04a', { ink: 0.005 });
    Bt.box(rx - 0.3, 1.08, rz, 0.3, 0.02, 0.4, '#8a6a4a', { ink: 0.005, ry: 0.2 }).box(rx - 0.3, 1.095, rz, 0.24, 0.01, 0.32, W0, { ink: 0, ry: 0.2 });
    Bt.cyl(rx - 0.85, 1.12, rz - 0.1, 0.07, 0.12, '#c9443a', { ink: 0.005 }).ball(rx - 0.85, 1.26, rz - 0.1, 0.12, 0.1, 0.12, '#5d7a46', { ink: 0.01 });
    bench(Bt, x0 + 0.75, z - 1.45, PI / 2, 2.0);
    // the medicine cabinet: white, two glass doors, bottles on its shelves; the clock
    const mx = cx + 0.1;
    Bt.box(mx, 1.05, zb + 0.24, 2.0, 1.8, 0.44, W0, { ink: 0.03 });
    for (const s of [-1, 1]) Bt.box(mx + s * 0.48, 1.2, zb + 0.47, 0.86, 1.3, 0.02, '#bcd8e0', { ink: 0.005 });
    for (const y of [0.85, 1.3]) for (let i = 0; i < 7; i++) { const bx = mx - 0.8 + i * 0.27; Bt.cyl(bx, y + 0.12, zb + 0.49, 0.06, 0.22, ['#8a5a36', W0, '#5a7a9a', '#8a5a36', W0, '#c9a24a', '#5a7a9a'][(i + (y > 1 ? 2 : 0)) % 7], { ink: 0.004 }); }
    Bt.box(mx, 0.25, zb + 0.47, 1.9, 0.4, 0.02, '#e4dccb', { ink: 0.004 });
    Bt.cyl(mx, 2.35, zb + 0.05, 0.19, 0.05, W0, { rx: PI / 2, ink: 0.01 }).bar(mx, 2.35, zb + 0.085, mx + 0.1, 2.4, zb + 0.085, 0.02, INK, { ink: 0 }).bar(mx, 2.35, zb + 0.085, mx - 0.02, 2.48, zb + 0.085, 0.015, INK, { ink: 0 });
    // the curtain on its rail (along z), the bed behind it
    const cxr = cx + 1.25;
    Bt.box(cxr, 2.3, zb + 1.05, 0.04, 0.04, 2.1, '#b8b4aa', { ink: 0 });
    for (let i = 0; i < 7; i++) Bt.box(cxr + (i % 2) * 0.06, 1.25, zb + 0.18 + i * 0.29, 0.05, 2.0, 0.31, i % 2 ? '#ecebe4' : W0, { ink: 0.006 });
    Bt.box(cx + 3.1, 0.55, zb + 1.05, 0.9, 0.12, 1.9, W0, { ink: 0.02 }).box(cx + 3.1, 0.3, zb + 1.05, 0.8, 0.45, 1.8, '#b8b4aa', { ink: 0.01 });
    Bt.box(cx + 3.1, 0.66, zb + 0.3, 0.6, 0.1, 0.32, W0, { ink: 0.01 }).box(cx + 3.1, 0.64, zb + 1.5, 0.86, 0.06, 0.7, '#8fb8d0', { ink: 0.005 });
    // the noren over the bay's front (white, a pale blue band), a potted plant
    for (const o of [-1, 0, 1]) Bt.box(cx + o * 0.95, 2.36, z + 0.0, 0.9, 0.66, 0.02, W0, { ink: 0.006 }).box(cx + o * 0.95, 2.62, z + 0.015, 0.9, 0.12, 0.01, '#8fb8d0', { ink: 0 });
    pot(Bt, cx + 1.0, z - 0.55, 0.8, '#5d7a46');
    K.S(rx, rz, 1.15, 0.34); K.S(x0 + 0.75, z - 1.45, 0.3, 1.0); K.S(mx, zb + 0.24, 1.02, 0.26); K.S(cxr + 0.03, zb + 1.05, 0.06, 1.07); K.S(cx + 3.1, zb + 1.05, 0.48, 0.98); K.C(cx + 1.0, z - 0.55, 0.3);
    return { x: cx - 0.4, z: zb + 1.75 };
  }
  // the boatyard at the street's east end: a sawdust yard, an open timber shed, the half-built boat on its trestles (keel, stem and stern
  // posts, ribs, the lower planks on; until part 2 a tarp over it), the rails down to the slipway, the slipway into the canal (its side
  // curbs, sleepers), the winch, stacked planks, a sawhorse with a plank and its saw, the workbench, curved ribs against the wall, a tar
  // bucket, a coil of rope, the work lamp (lit from part 2)
  function boatyard(K, on) {
    const Bt = K.Bt, HL = K.HL, BX = 36, F = '#c49a62', RIB = '#a47a4a', KEEL = '#7d5c40';
    gwall(K, 27.2, -12.5, 36, -12.5, 2.6); gwall(K, 36, -12.5, 44.8, -12.5, 2.6); gwall(K, 44.8, -12.5, 44.8, -4.2, 2.6); gwall(K, 44.8, -4.2, 44.8, 3.7, 2.6);
    // the shed: posts, plates, tie beams, the roof (its ridge along z)
    for (const x of [30.4, 41.6]) for (const zz of [-11.6, -7.6, -3.6, 0.4]) { Bt.box(x, 0.08, zz, 0.42, 0.16, 0.42, STONE, { ink: 0.02 }).cyl(x, 1.85, zz, 0.13, 3.7, WOODD, { ink: 0.02 }); K.C(x, zz, 0.2); }
    for (const x of [30.4, 41.6]) Bt.box(x, 3.62, -5.6, 0.22, 0.22, 12.6, WOODD, { ink: 0.02 });
    for (const zz of [-11.6, -7.6, -3.6, 0.4]) Bt.box(BX, 3.55, zz, 11.6, 0.18, 0.18, WOOD, { ink: 0.01 });
    K.over = K.over || Batch();
    K.over.roof(BX, 3.72, -5.6, 13.6, 2.3, 13.2, ROOF, { ry: PI / 2, ink: 0.05 }).box(BX, 6.08, -5.6, 0.32, 0.26, 13.2, RIDGE, { ink: 0.03 });
    // the trestles, the boat on them
    for (const zz of [-6.8, -4.4, -2.0]) { for (const s of [-1, 1]) Bt.bar(BX + s * 0.75, 0, zz, BX + s * 0.4, 0.85, zz, 0.09, WOODD, { ink: 0.01 }); Bt.box(BX, 0.85, zz, 1.1, 0.12, 0.2, WOOD, { ink: 0.01 }); }
    if (!on) {
      Bt.roof(BX, 0.95, -4.6, 7.8, 1.25, 2.8, '#55606e', { ry: PI / 2, ink: 0.04 });
      for (const zz of [-7.2, -4.6, -2.0]) Bt.box(BX, 1.55, zz, 0.03, 0.03, 0.03, '#c9b48a', { ink: 0 }).bar(BX - 1.42, 0.95, zz, BX, 2.22, zz, 0.025, '#c9b48a', { ink: 0 }).bar(BX + 1.42, 0.95, zz, BX, 2.22, zz, 0.025, '#c9b48a', { ink: 0 });
    } else {
      const L = 7.2, z0 = -8.2, hw = zz => 1.05 * Math.sqrt(Math.max(0, 1 - Math.pow((zz - (z0 + L / 2)) / (L / 2 + 0.25), 2)));
      Bt.box(BX, 0.98, z0 + L / 2, 0.18, 0.16, L, KEEL, { ink: 0.02 });
      Bt.bar(BX, 0.95, z0 + L - 0.1, BX, 2.15, z0 + L + 0.45, 0.16, KEEL, { ink: 0.02 }).bar(BX, 0.95, z0 + 0.1, BX, 2.0, z0 - 0.2, 0.16, KEEL, { ink: 0.02 });
      for (let i = 1; i < 12; i++) {
        const zz = z0 + i * L / 12, b = hw(zz);
        Bt.box(BX, 1.06, zz, 2 * b * 0.45, 0.08, 0.08, RIB, { ink: 0 });
        for (const s of [-1, 1]) { Bt.bar(BX + s * b * 0.22, 1.02, zz, BX + s * b * 0.9, 1.4, zz, 0.08, RIB, { ink: 0.008 }).bar(BX + s * b * 0.9, 1.4, zz, BX + s * b, 2.05, zz, 0.08, RIB, { ink: 0.008 }); }
      }
      for (const [y0, y1, f0, f1] of [[1.05, 1.12, 0.3, 0.5], [1.16, 1.3, 0.55, 0.78], [1.32, 1.5, 0.8, 0.94]]) for (const s of [-1, 1]) for (let i = 0; i < 12; i++) {
        const za = z0 + i * L / 12, zb2 = z0 + (i + 1) * L / 12, ba = hw(za), bb = hw(zb2);
        Bt.bar(BX + s * ba * f1, (y0 + y1) / 2, za, BX + s * bb * f1, (y0 + y1) / 2, zb2, y1 - y0 + 0.04, F, { t2: 0.06, ink: 0.006 });
      }
      for (let i = 0; i < 3; i++) Bt.box(BX - 1.6, 0.06 + i * 0.07, -1.2 + i * 0.05, 0.25, 0.06, 2.6, i % 2 ? F : '#b88a52', { ink: 0.005 });
    }
    // the rails from the trestles down to the slipway, the slipway (its sleepers, its curbs), the winch
    for (const s of [-1, 1]) { Bt.box(BX + s * 0.55, 0.04, 1.5, 0.16, 0.08, 5.0, '#5a4436', { ink: 0.005 }); Bt.bar(BX + s * 0.55, 0.04, 4.0, BX + s * 0.55, -2.76, 11.0, 0.08, '#5a4436', { t2: 0.16, ink: 0.005 }); }
    Bt.bar(BX, -0.06, 4.0, BX, -2.86, 11.0, 0.2, '#7d776d', { t2: 3.2, ink: 0.01 });
    for (let k = 0; k < 9; k++) { const zz = 4.4 + k * 0.75, y = -(zz - 4) * 0.4; Bt.box(BX, y + 0.01, zz, 1.5, 0.06, 0.14, '#4a3a30', { ink: 0 }); }
    for (const s of [-1, 1]) Bt.bar(BX + s * 1.7, 0.08, 3.7, BX + s * 1.7, -2.72, 10.7, 0.3, STONE, { t2: 0.32, ink: 0.02 });
    const wx = 39.4, wz = 2.5;
    for (const s of [-1, 1]) Bt.box(wx + s * 0.5, 0.55, wz, 0.12, 1.1, 0.5, WOODD, { ink: 0.01 });
    Bt.cyl(wx, 0.85, wz, 0.22, 0.88, '#8a6a4a', { rz: PI / 2, ink: 0.01 }).cyl(wx, 0.85, wz, 0.24, 0.6, '#c9b48a', { rz: PI / 2, ink: 0 });
    Bt.bar(wx + 0.58, 0.85, wz, wx + 0.66, 1.15, wz + 0.25, 0.04, '#3a3036', { ink: 0 }).bar(wx + 0.66, 1.15, wz + 0.25, wx + 0.9, 1.15, wz + 0.25, 0.04, '#3a3036', { ink: 0 });
    if (on) Bt.bar(wx - 0.2, 0.95, wz - 0.1, BX + 0.1, 1.2, -0.85, 0.03, '#c9b48a', { ink: 0 });
    K.S(wx, wz, 0.65, 0.32);
    // stacked planks, a sawhorse with a plank and its saw, the workbench and its tools, curved ribs against the wall, tar, rope
    for (let k = 0; k < 6; k++) for (let i = 0; i < 4; i++) Bt.box(42.0 + i * 0.34, 0.2 + k * 0.08, -8.6, 0.3, 0.06, 4.2 - (k % 2) * 0.3, (i + k) % 3 ? F : '#b88a52', { ink: 0.004 });
    for (const zz of [-10.2, -7.0]) Bt.box(42.5, 0.08, zz, 1.5, 0.12, 0.2, WOODD, { ink: 0 });
    K.S(42.5, -8.6, 0.82, 2.15);
    const hx = 31.6, hz = 1.4;
    for (const s of [-1, 1]) { Bt.bar(hx + s * 0.6, 0, hz - 0.28, hx + s * 0.6, 0.72, hz, 0.06, WOODD, { ink: 0 }).bar(hx + s * 0.6, 0, hz + 0.28, hx + s * 0.6, 0.72, hz, 0.06, WOODD, { ink: 0 }); }
    Bt.box(hx, 0.75, hz, 1.5, 0.08, 0.12, WOOD, { ink: 0.01 }).box(hx + 0.1, 0.83, hz, 2.6, 0.05, 0.3, F, { ink: 0.008, ry: 0.08 });
    Bt.box(hx + 0.9, 0.98, hz + 0.02, 0.5, 0.26, 0.01, '#b8b8c0', { ink: 0.004, rz: 0.4 }).box(hx + 1.12, 1.12, hz + 0.02, 0.12, 0.08, 0.04, WOODD, { ink: 0, rz: 0.4 });
    K.S(hx + 0.1, hz, 1.3, 0.35);
    const bx = 30.95, bz = -9.6;
    Bt.box(bx, 0.88, bz, 0.8, 0.08, 2.8, '#8a6a4a', { ink: 0.02 }); for (const zz of [-1.2, 1.2]) for (const s of [-1, 1]) Bt.box(bx + s * 0.32, 0.42, bz + zz, 0.08, 0.84, 0.08, WOODD, { ink: 0 });
    Bt.box(bx, 0.97, bz - 0.8, 0.14, 0.1, 0.36, '#8a6a4a', { ink: 0.004 }).box(bx, 1.06, bz - 0.8, 0.04, 0.06, 0.1, WOODD, { ink: 0 });
    Bt.cyl(bx - 0.1, 0.98, bz + 0.3, 0.07, 0.24, '#6b5444', { rx: PI / 2, ink: 0.004 }).bar(bx - 0.1, 0.98, bz + 0.42, bx - 0.1, 0.98, bz + 0.8, 0.03, WOODD, { ink: 0 });
    for (let k = 0; k < 4; k++) Bt.box(bx + 0.25, 0.95, bz + 0.9 + k * 0.12, 0.2, 0.03, 0.04, '#9a9aa4', { ink: 0 });
    K.S(bx, bz, 0.45, 1.45);
    for (let k = 0; k < 3; k++) Bt.bar(33.2 + k * 0.7, 0.02, -12.05, 33.5 + k * 0.7, 2.0, -12.15, 0.1, RIB, { ink: 0.006, t2: 0.12 }).bar(33.5 + k * 0.7, 2.0, -12.15, 33.1 + k * 0.7, 2.5, -12.15, 0.1, RIB, { ink: 0.006, t2: 0.12 });
    Bt.cyl(39.7, 0.22, -1.6, 0.22, 0.44, '#2a2628', { ink: 0.01 }).cyl(39.7, 0.45, -1.6, 0.19, 0.02, '#141214', { ink: 0 }).bar(39.7, 0.4, -1.6, 39.85, 0.9, -1.5, 0.03, WOODD, { ink: 0 });
    Bt.cyl(40.7, 0.07, 0.4, 0.38, 0.14, '#b8a07a', { ink: 0.01 }).cyl(40.7, 0.15, 0.4, 0.16, 0.02, '#6b5a44', { ink: 0 });
    K.C(39.7, -1.6, 0.28); K.C(40.7, 0.4, 0.4);
    // the work lamp under the shed, lit from part 2
    if (on) hang(Bt, HL, BX + 1.6, 3.45, -3.6, 0.35, 'cream', 0.9, { k: 0.6 });
    else Bt.box(BX + 1.6, 3.27, -3.6, 0.02, 0.35, 0.02, INK, { ink: 0 }).ball(BX + 1.6, 2.75, -3.6, 0.27, 0.32, 0.27, '#9a8e7e', { lo: true, ink: 0.02 });
    // solids: the boat on its trestles, the slipway's curbs
    K.S(BX, -4.6, 1.15, 3.75);
    for (const s of [-1, 1]) K.S(BX + s * 1.7, 7.3, 0.18, 3.5);
    K.pm.rect(27.2, 44.8, -12.5, 3.7, '#9a8a6e').rect(30.2, 41.8, -11.8, 0.6, '#8a7a62').rect(BX - 1.2, BX + 1.2, -8.4, -0.8, '#c49a62', true).rect(BX - 1.6, BX + 1.6, 4, 11, '#7d776d', true);
  }
  // ------------------------------------------------------------ the craft street (90 × 50; part 2): a narrow lane along a side canal at dusk.
  // In from the old town through a gate arch at its west end; the workshops along its north side, most shut (the lantern maker's, the
  // music room, the herb shop (zh) or the town's small clinic (ja) open from part 2, their lamps lit; until then all shuttered and dark);
  // strings of paper drying over the lane, a bamboo rack of sheets, a bench under drying lanterns by the water, the ferry's little pier, the
  // boatyard at the far end (the shed, the half-built boat, the slipway into the canal); across the canal, houses with lit windows.
  B.craft = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm, on = flagOf(T, 'p2'), carps = flagOf(T, 'carpLanterns'), ja = langOf(T) === 'ja', Z = -4;
    K.overShadow = false;
    pm.rect(-45, 45, -25, 25, '#8b8579').rect(-45, 45, 4, 12, '#3f6a72');
    paving(K.root, [[-45, 45, -25, 4, 0, 0, '#8b8579'], [-45, 45, 12, 25, 0, 0, '#8b8579'], [27.2, 44.6, -12.4, 3.7, 0.006, 0, '#8f7c62']]);
    flags(Bt, -45, 27, Z, 3.7, 2.1, '#7b756b'); flags(Bt, -45, 45, 12.6, 14.2, 2.3, '#7b756b');
    // the canal: its walls (a gap for the slipway), mud, an old boat on the mud
    wallRun(Bt, 'x', -45, 34.3, 4, 1); wallRun(Bt, 'x', 37.7, 45, 4, 1); wallRun(Bt, 'x', -45, 45, 12, -1);
    mudflat(Bt, -16, 4.9, 6, 1.2, 0, 5, 21); mudflat(Bt, 21, 11.1, 7, 1.3, 0, 5, 22); mudflat(Bt, -34, 11.0, 5, 1.2, 0, 4, 23);
    oldBoat(K, -33, 10.9, PI + 0.03, { tilt: 0.13, roof: false });
    // the workshops along the north side (the open ones from part 2), the house outside the gate, the back rows' roofs
    K.house({ x: -42.2, z: Z - 4.25, w: 5.6, d: 8.5, fl: 1, face: 's', pent: true, door: 0.6, lit: 0.6, seed: 70 });
    shop(K, { x0: -39.4, x1: -30.5, z: Z, fl: 2, seed: 71, lit: 0.4 });
    const LS = shop(K, { x0: -30.5, x1: -20, z: Z, fl: 2, open: on, seed: 72, lamp: 'cream', back: 2.7, noren: '#7a3a2e' });
    shop(K, { x0: -20, x1: -13.5, z: Z, fl: 1, seed: 73 });
    const MS = shop(K, { x0: -13.5, x1: -4, z: Z, fl: 2, open: on, seed: 74, lamp: 'orange', back: 2.3, noren: '#5f3f7a', lampX: 1.2 });
    shop(K, { x0: -4, x1: 3, z: Z, fl: 2, seed: 75, lit: 0.45 });
    const HS = shop(K, { x0: 3, x1: 13, z: Z, fl: 2, open: on, seed: 76, lamp: ja ? 'pale' : 'gold', back: ja ? false : 3.4, noren: '#4f6a3e', lampX: ja ? -1.6 : 0.8 });
    shop(K, { x0: 13, x1: 20.5, z: Z, fl: 1, seed: 77 });
    shop(K, { x0: 20.5, x1: 27.2, z: Z, fl: 2, seed: 78, lit: 0.4 });
    nameBoard(K, 'lantern', LS); nameBoard(K, 'music', MS); nameBoard(K, 'herb', HS);
    let herbAt = { x: HS.cx - 0.3, z: Z + 0.9 };
    if (on) { lanternShop(K, LS); musicShop(K, MS); herbAt = ja ? clinic(K, HS) : herbShop(K, HS); }
    for (const h of [{ x: -38, w: 11, fl: 2 }, { x: -25, w: 10, fl: 1, pent: true }, { x: -13, w: 11, fl: 2 }, { x: 0, w: 10, fl: 1 }, { x: 12, w: 10, fl: 2 }, { x: 24.5, w: 10, fl: 2 }, { x: 37.5, w: 13, fl: 1, pent: true }])
      K.house(Object.assign({ z: -18.6, d: 8, face: 's', backs: false, lit: 0.35, seed: Math.round(h.x * 5 + 31) }, h));
    for (const [x, z] of [[-35.2, -3.4], [-1.2, -3.4], [17.0, -3.4]]) { Bt.cyl(x, 0.4, z, 0.34, 0.8, '#6b4a32', { ink: 0.02 }).cyl(x, 0.81, z, 0.3, 0.02, '#2c3a40', { ink: 0 }); for (const y of [0.2, 0.62]) Bt.cyl(x, y, z, 0.355, 0.05, '#3a3036', { ink: 0 }); K.C(x, z, 0.38); }
    for (const [x, z] of [[-16.3, -3.45], [23.6, -3.45]]) { pot(Bt, x, z, 0.85, '#5d7a46'); K.C(x, z, 0.36); }
    // the street gate at the lane's west end: the street's name outward, the way back to the old town inward
    { const m = streetGate(Bt, HL, -38.5, 0, PI / 2, 6.4, { h: 4.6 }); K.board('craft', m[0] - 0.1, m[1], m[2], -PI / 2, 2.5, 0.9, { bg: '#3e2a22', fg: '#ffd88a', px: 512 }); K.board('', m[0] + 0.1, m[1], m[2], PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'old') }); K.C(-38.5, -3.2, 0.48); K.C(-38.5, 3.2, 0.48); if (hasCard('craft')) K.read('craft', -41.2, 0.2); }
    // the lamps along the canal, the strings of paper drying over the lane (sheets on them from part 2), the bamboo rack, the bench under its
    // drying lanterns, a willow
    for (const x of [-24, -8, 14, 24]) lampPost(K, x, 3.7, { arm: [0, 0.5], sh: [0, 1, 0.75] });
    for (const x of [-33.5, 4.5]) { Bt.box(x, 0.1, 3.75, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 1.8, 3.75, 0.06, 3.6, '#b89a5a', { ink: 0.02 }); K.C(x, 3.75, 0.14); }
    {
      const Ov = K.over = K.over || Batch();
      for (const [x, top] of [[-33.5, 3.55], [-24, 3.18], [-8, 3.18], [4.5, 3.55], [24, 3.18]]) {
        const a = [x + 0.3, 4.45, Z - 0.15], b = [x, top, 3.75], sag = 0.32, Pt = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
        for (let i = 0; i < 10; i++) { const p = Pt(i / 10), q = Pt((i + 1) / 10); Ov.bar(p[0], p[1], p[2], q[0], q[1], q[2], 0.025, INK, { ink: 0 }); }
        if (on) for (let i = 0; i < 7; i++) { const p = Pt((i + 0.6) / 8); Ov.box(p[0], p[1] - 0.24, p[2], 0.012, 0.44, 0.32, PAPER[(((i + Math.round(x)) % PAPER.length) + PAPER.length) % PAPER.length], { ink: 0.006 }); }
      }
    }
    Bt.at(-16.75, 0, -1.6, 0, () => {
      for (const s of [-1, 1]) { Bt.bar(s * 1.6, 0, -0.32, s * 1.6, 2.45, 0, 0.07, '#b89a5a', { ink: 0.01 }).bar(s * 1.6, 0, 0.32, s * 1.6, 2.45, 0, 0.07, '#b89a5a', { ink: 0.01 }); }
      for (const y of [1.0, 1.85, 2.3]) Bt.cyl(0, y, 0, 0.035, 3.4, '#c9a25a', { rz: PI / 2, ink: 0.01 });
      if (on) for (const [y, off, zz] of [[1.85, 0, 0.03], [2.3, 0.3, -0.03]]) for (let i = 0; i < 5; i++) Bt.box(-1.25 + off + i * 0.6, y - 0.28, zz, 0.5, 0.56, 0.026, PAPER[(i * 2 + (off ? 1 : 0)) % PAPER.length], { ink: 0.006 });
    });
    K.S(-16.75, -1.6, 1.72, 0.36); pm.rect(-18.4, -15.1, -1.9, -1.3, '#c9a25a', true);
    bench(Bt, -27.5, 2.1, 0); K.S(-27.5, 2.1, 0.95, 0.3);
    for (const s of [-1, 1]) { Bt.cyl(-27.5 + s * 1.75, 1.35, 2.1, 0.05, 2.7, '#b89a5a', { ink: 0.01 }); K.C(-27.5 + s * 1.75, 2.1, 0.1); }
    Bt.cyl(-27.5, 2.62, 2.1, 0.04, 3.7, '#c9a25a', { rz: PI / 2, ink: 0.01 });
    if (on) [['#c9443a', -0.75], ['#efe2c4', -0.25], ['#e0a040', 0.25], ['#c9443a', 0.75]].forEach(([c, ox], i) => { Bt.box(-27.5 + ox * 1.45, 2.38, 2.1, 0.02, 0.48, 0.02, INK, { ink: 0 }); dryLan(Bt, -27.5 + ox * 1.45, 1.86 - (i % 2) * 0.06, 2.1, c, 0.9); });
    K.wil.push({ x: 7.5, z: 3.55, ry: -PI / 2, s: 0.95 }); K.C(7.5, 3.55, 0.38);
    // (part 3, festival: the festival's banners along the canal and across the lane inside the gate, two strings of lanterns over the lane)
    if (flagOf(T, 'festival')) {
      for (const [x, c] of [[-18, 1], [1.8, 0], [16.5, 2], [27, 0]]) nobori(K, T, x, 3.3, PI, c);
      streetBanner(K, -32.5, -3.5, 3.3, 3.8);
      const Ov = K.over = K.over || Batch();
      for (const x of [-16, 12]) { Bt.box(x, 0.1, 3.75, 0.3, 0.2, 0.3, STONE, { ink: 0.02 }).cyl(x, 1.95, 3.75, 0.06, 3.9, '#3a3036', { ink: 0.02 }); K.C(x, 3.75, 0.14); lanString(Ov, HL, [x + 0.3, 4.5, Z - 0.15], [x, 3.8, 3.75], 5, 0.35, ['red', 'gold', 'cream', 'red', 'orange'], 0.55); }
    }
    // the far bank: its quay, lamps, willows and houses facing the canal
    for (const h of [{ x: -40, w: 9, fl: 2, door: 1 }, { x: -30.5, w: 8, fl: 1, pent: true }, { x: -21.5, w: 9, fl: 2, lant: 'orange', door: 0 }, { x: -12, w: 8, fl: 2 }, { x: -3, w: 8, fl: 1, pent: true, door: -1 },
      { x: 6.5, w: 9, fl: 2, door: 1.5 }, { x: 16, w: 8, fl: 2, lant: 'cream', door: 0 }, { x: 25, w: 8, fl: 1, pent: true }, { x: 34, w: 9, fl: 2, door: 0 }, { x: 42.5, w: 5, fl: 1 }])
      K.house(Object.assign({ z: 18.5, d: 8.4, face: 'n', backs: false, lit: 0.6, seed: Math.round(h.x * 3 + 90) }, h));
    for (const x of [-33, -11.5, 9.5, 30.5]) lampPost(K, x, 13.3, { arm: [0, -0.5], sh: [0, -1, 0.75] });
    K.wil.push({ x: -24, z: 13.4, ry: PI / 2, s: 1.0 }, { x: 20.5, z: 13.4, ry: PI / 2, s: 0.9 });
    // the boatyard
    boatyard(K, on);
    { Bt.cyl(28.1, 1.2, -3.6, 0.06, 2.4, WOODD, { ink: 0.02 }); Bt.box(28.04, 1.95, -3.6, 0.06, 0.6, 1.6, '#3e2a22', { ink: 0.02 }); K.board('boatyard', 27.99, 1.95, -3.6, -PI / 2, 1.5, 0.5, { bg: '#3e2a22', fg: '#ffd88a', px: 384 }); K.C(28.1, -3.6, 0.12); if (hasCard('boatyard')) K.read('boatyard', 26.9, -2.9); }
    // the ferry's pier
    const J = jetty(Bt, HL, K.SH, { ex: -3.5, ez: 4, dx: 0, dz: 1, len: 2.6, w: 2.4 });
    K.board('ferry', J.sign[0], J.sign[1], J.sign[2], J.sign[3], 1.3, 0.44, { bg: '#7a2f2a', fg: '#fff3d8', px: 384 }); K.C(J.sign[0], J.sign[2] + 0.08, 0.12); K.read('ferry', J.read[0], J.read[1]);
    K.grounds.push((x, z) => (x >= J.rect[0] && x <= J.rect[1] && z >= J.rect[2] && z <= J.rect[3] ? 0.14 : null));
    pm.rect(J.rect[0], J.rect[1], J.rect[2], J.rect[3], '#8a6a4a', true);
    // (part 2's end: the carp lanterns along both sides of the canal)
    if (carps) {
      for (const x of [-35.5, -31, -21, -14.5, -11.5, 0, 10.5, 19, 29.8, 41.5]) carpPole(K, x, 3.6, { sh: [0, 1] });
      for (const x of [-38, -28, -17, -6, 4, 15, 26, 36]) carpPole(K, x, 13.3, { sh: [0, -1] });
    }
    // the slipway's ground (down into the water), the water's solids less the pier and the slipway, the canal on out of the pad
    K.grounds.push((x, z) => (x >= 34.35 && x <= 37.65 && z > 4 && z <= 11 ? -(z - 4) * 0.4 : null));
    waterSolids(K.S, -45, 45, 4, 12, [J.hole, [34.45, 37.55, 3.9, 8.3]]);
    K.wat.push([-420, 420, 4, 12]);
    // the spots
    K.spot('gate', -36.3, -1.7, PI / 2); K.spot('entry', -36, 0.8, PI / 2); K.spot('toOld', -43, 0.2, PI / 2);
    K.spot('lantern', LS.cx + 0.9, on ? Z - 1.5 : Z + 0.9, 0); K.spot('music', MS.cx + 0.4, on ? Z - 1.5 : Z + 0.9, 0); K.spot('herb', herbAt.x, herbAt.z, 0);
    K.spot('boatyard', 33.4, -3.2, -PI / 2); K.spot('slip', 36, 6.0, 0); K.spot('bench', -27.5, 3.0, 0); K.spot('rack', -16.75, -0.3, PI);
    K.spot('pier', J.spot.x, J.spot.z, J.spot.yaw); K.spots.boatAt = J.boatAt;
    far(K.root, { pad: [90, 50], cuts: [[-420, 420, 4, 12]], gate: { x: GATE_X - P.x, z: -206 - P.z }, tower: polar(P, TOWER_W[0], TOWER_W[1]),
      hills: HILLS, town: [[-PI, TAU2, 45, 150, 50]], near: 2, seed: 13 });
    return finish(K, { walk: [-43.5, 43.5, -7.2, 8.4] });
  };
  // ------------------------------------------------------------ part 2 (W-B2): the teahouse's pieces. A teapot (its spout toward its own +x),
  // a cup of tea, a low table with its cushions, tea and sweets (zh little round cakes, ja dango on their sticks)
  function teapot(Bt, x, y, z, c = '#8a5a3c', s = 1, ry = 0) {
    Bt.at(x, y, z, ry, () => {
      Bt.ball(0, 0.1 * s, 0, 0.13 * s, 0.1 * s, 0.13 * s, c, { ink: 0.012 * s })
        .cyl(0, 0.2 * s, 0, 0.065 * s, 0.03 * s, c, { ink: 0.006 * s }).ball(0, 0.23 * s, 0, 0.025 * s, 0.022 * s, 0.025 * s, c, { ink: 0 })
        .bar(0.1 * s, 0.1 * s, 0, 0.21 * s, 0.18 * s, 0, 0.035 * s, c, { ink: 0.006 * s })
        .bar(-0.11 * s, 0.16 * s, 0, -0.2 * s, 0.12 * s, 0, 0.025 * s, c, { ink: 0 }).bar(-0.2 * s, 0.12 * s, 0, -0.12 * s, 0.05 * s, 0, 0.025 * s, c, { ink: 0 });
    });
  }
  function cup(Bt, x, y, z, c = '#efe8d8', s = 1) {
    Bt.cyl(x, y + 0.03 * s, z, 0.042 * s, 0.06 * s, c, { ink: 0.006 * s }).cyl(x, y + 0.061 * s, z, 0.034 * s, 0.004, '#9a6a2a', { ink: 0 });
  }
  const CUSH = ['#5a6e8a', '#8a3a3e', '#6a7a4a', '#7a5a8a'], POTC = ['#8a5a3c', '#5a6e7a', '#3e4e40', '#a0644a'];
  function lowTable(K, x, z, n, ja) {
    const Bt = K.Bt;
    Bt.box(x, 0.3, z, 1.3, 0.07, 0.85, '#6b4a32', { ink: 0.02 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(x + a * 0.56, 0.14, z + b * 0.34, 0.08, 0.27, 0.08, WOODD, { ink: 0 });
    for (const b of [-1, 1]) Bt.box(x, 0.06, z + b * 0.8, 0.62, 0.1, 0.58, CUSH[(n + (b > 0 ? 1 : 0)) % 4], { ink: 0.01 });
    teapot(Bt, x - 0.34, 0.335, z - 0.08, POTC[n % 4], 0.85, n * 1.7);
    cup(Bt, x + 0.02, 0.335, z + 0.22); cup(Bt, x + 0.1, 0.335, z - 0.22);
    Bt.cyl(x + 0.38, 0.345, z + 0.02, 0.15, 0.02, '#f3ecdc', { ink: 0.005 });
    if (ja) {
      for (let k = 0; k < 2; k++) {
        const zz = z - 0.03 + k * 0.1; Bt.bar(x + 0.25, 0.385, zz, x + 0.53, 0.385, zz, 0.012, '#d9c08a', { ink: 0 });
        for (let i = 0; i < 3; i++) Bt.ball(x + 0.3 + i * 0.07, 0.39, zz, 0.034, 0.034, 0.034, ['#f2a6b8', '#f6f0e2', '#9cc47a'][i], { ink: 0.005 });
      }
    } else for (const [dx, dz] of [[0.31, -0.03], [0.45, -0.03], [0.38, 0.09]]) Bt.cyl(x + dx, 0.375, z + dz, 0.055, 0.04, '#d9a04a', { ink: 0.005 }).cyl(x + dx, 0.396, z + dz, 0.02, 0.004, '#a8642a', { ink: 0 });
    K.S(x, z, 0.68, 0.46);
    K.pm.rect(x - 0.65, x + 0.65, z - 0.43, z + 0.43, '#5a3b24', true);
  }
  // the canal from the teahouse's window (a painting just outside it): night over the water, the far bank's houses and their lit windows, a
  // string of lanterns and their light on the water, a stone bridge, a boat with its lamp, a willow's strands; carps: the carp lanterns too
  function drawCanalView(c, w, h, carps) {
    const base = h * 0.56, sky = c.createLinearGradient(0, 0, 0, base);
    sky.addColorStop(0, '#121838'); sky.addColorStop(0.7, '#2e2a58'); sky.addColorStop(1, '#5a3f6a'); c.fillStyle = sky; c.fillRect(0, 0, w, base);
    const R = rng(41); c.fillStyle = 'rgba(255,246,214,0.85)';
    for (let i = 0; i < 46; i++) { const s = 1 + R() * 2; c.fillRect(R() * w, R() * h * 0.3, s, s); }
    c.fillStyle = 'rgba(255,241,200,0.16)'; c.beginPath(); c.arc(w * 0.8, h * 0.13, h * 0.1, 0, TAU2); c.fill();
    c.fillStyle = '#fff1c8'; c.beginPath(); c.arc(w * 0.8, h * 0.13, h * 0.055, 0, TAU2); c.fill();
    c.fillStyle = '#272247'; c.beginPath(); c.moveTo(0, h * 0.4); c.quadraticCurveTo(w * 0.18, h * 0.26, w * 0.4, h * 0.36); c.quadraticCurveTo(w * 0.62, h * 0.24, w * 0.84, h * 0.33);
    c.quadraticCurveTo(w * 0.94, h * 0.3, w, h * 0.34); c.lineTo(w, base); c.lineTo(0, base); c.closePath(); c.fill();
    // the far bank's houses: walls, roofs, the lit windows
    const R2 = rng(7); let x = -w * 0.03;
    while (x < w) {
      const hw = w * (0.075 + R2() * 0.06), hh = h * (0.11 + R2() * 0.09);
      c.fillStyle = R2() < 0.5 ? '#3d3556' : '#453c5e'; c.fillRect(x, base - hh, hw, hh);
      c.fillStyle = '#211b30'; c.beginPath(); c.moveTo(x - hw * 0.1, base - hh + 2); c.lineTo(x + hw * 0.5, base - hh - h * 0.045); c.lineTo(x + hw * 1.1, base - hh + 2); c.closePath(); c.fill();
      for (let k = 0; k < 2; k++) if (R2() < 0.75) { c.fillStyle = R2() < 0.3 ? '#ffb45a' : '#ffd987'; c.fillRect(x + hw * (0.18 + k * 0.42), base - hh * 0.72, hw * 0.22, hh * 0.28); }
      x += hw + w * 0.004;
    }
    // (the carp lanterns along the far quay, once they're up)
    if (carps) for (let i = 0; i < 10; i++) {
      const px = w * (0.05 + i * 0.1), py = base - h * 0.075;
      c.strokeStyle = '#2a2336'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, base); c.lineTo(px, py - h * 0.03); c.stroke();
      c.fillStyle = '#ff6a3c'; c.beginPath(); c.ellipse(px + w * 0.012, py, w * 0.012, h * 0.016, -0.3, 0, TAU2); c.fill();
      c.beginPath(); c.moveTo(px - w * 0.002, py + h * 0.004); c.lineTo(px - w * 0.01, py - h * 0.012); c.lineTo(px - w * 0.01, py + h * 0.02); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,106,60,0.35)'; for (let k = 0; k < 4; k++) c.fillRect(px + w * 0.012 - (4 - k) * 1.5, base + h * (0.06 + k * 0.05), (4 - k) * 3, 3);
    }
    // the quay and the water
    c.fillStyle = '#2a2336'; c.fillRect(0, base, w, h * 0.035);
    const wg = c.createLinearGradient(0, base + h * 0.035, 0, h); wg.addColorStop(0, '#1d3348'); wg.addColorStop(1, '#0e1b28'); c.fillStyle = wg; c.fillRect(0, base + h * 0.035, w, h);
    c.strokeStyle = 'rgba(140,180,200,0.25)'; c.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const rx = R() * w, ry = base + h * 0.06 + R() * h * 0.38; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + 10 + R() * 26, ry); c.stroke(); }
    // the stone bridge (right) and its reflection
    c.strokeStyle = '#4a4258'; c.lineWidth = h * 0.05; c.beginPath(); c.arc(w * 0.87, base + h * 0.15, w * 0.11, PI * 1.12, PI * 1.88); c.stroke();
    c.strokeStyle = 'rgba(74,66,88,0.4)'; c.lineWidth = h * 0.03; c.beginPath(); c.arc(w * 0.87, base + h * 0.02, w * 0.11, PI * 0.15, PI * 0.85); c.stroke();
    // a string of lanterns over the water, their light streaks
    const lp = []; for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; lp.push([w * (0.04 + t * 0.6), h * (0.19 + Math.sin(t * PI) * 0.06 + t * 0.07)]); }
    c.strokeStyle = 'rgba(20,16,30,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * 0.17); for (const [px, py] of lp) c.lineTo(px, py - h * 0.03); c.lineTo(w * 0.68, h * 0.3); c.stroke();
    lp.forEach(([px, py], i) => {
      const col = ['#ff6b4d', '#ffad55', '#ffe7b3'][i % 3];
      c.fillStyle = col; c.beginPath(); c.ellipse(px, py, h * 0.02, h * 0.027, 0, 0, TAU2); c.fill();
      c.globalAlpha = 0.4; for (let k = 0; k < 6; k++) c.fillRect(px - (6 - k) * 2, base + h * (0.07 + k * 0.055), (6 - k) * 4, 3); c.globalAlpha = 1;
    });
    // a boat with its lamp
    c.fillStyle = '#241b22'; c.beginPath(); c.moveTo(w * 0.28, base + h * 0.22); c.lineTo(w * 0.43, base + h * 0.22); c.lineTo(w * 0.41, base + h * 0.265); c.lineTo(w * 0.3, base + h * 0.265); c.closePath(); c.fill();
    c.strokeStyle = '#241b22'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.415, base + h * 0.22); c.lineTo(w * 0.415, base + h * 0.15); c.stroke();
    c.fillStyle = '#ffad55'; c.beginPath(); c.arc(w * 0.415, base + h * 0.15, h * 0.013, 0, TAU2); c.fill();
    c.fillStyle = 'rgba(255,173,85,0.35)'; for (let k = 0; k < 3; k++) c.fillRect(w * 0.415 - 6 + k * 2, base + h * (0.29 + k * 0.04), 12 - k * 4, 3);
    // a willow's strands across the top left (near, dark)
    c.strokeStyle = 'rgba(28,38,30,0.9)'; c.lineWidth = 3;
    for (let i = 0; i < 18; i++) { const sx = w * (i * 0.012); c.beginPath(); c.moveTo(sx, 0); c.quadraticCurveTo(sx + 8, h * 0.12, sx + 3, h * (0.2 + R() * 0.18)); c.stroke(); }
  }
  // the storyteller's folding screen: three panels of gold-washed paper, ink mountains, the waterfall between two cliffs, pines, gold clouds,
  // a red sun, the little carp leaping at the fall's foot
  function drawScreen(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ead7a0'); g.addColorStop(1, '#d4b878'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,112,48,0.2)'; c.lineWidth = 1.5; const q = w / 14; for (let x = 0; x < w; x += q) for (let y = 0; y < h; y += q) c.strokeRect(x, y, q, q);
    c.fillStyle = 'rgba(70,62,80,0.28)';
    c.beginPath(); c.moveTo(0, h * 0.7); c.lineTo(w * 0.08, h * 0.38); c.lineTo(w * 0.16, h * 0.5); c.lineTo(w * 0.26, h * 0.24); c.lineTo(w * 0.37, h * 0.6); c.lineTo(w * 0.37, h * 0.84); c.lineTo(0, h * 0.84); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w * 0.63, h * 0.62); c.lineTo(w * 0.74, h * 0.3); c.lineTo(w * 0.82, h * 0.44); c.lineTo(w * 0.91, h * 0.22); c.lineTo(w, h * 0.5); c.lineTo(w, h * 0.84); c.lineTo(w * 0.63, h * 0.84); c.closePath(); c.fill();
    c.fillStyle = 'rgba(43,34,53,0.72)';
    c.beginPath(); c.moveTo(w * 0.35, h); c.lineTo(w * 0.38, h * 0.32); c.lineTo(w * 0.44, h * 0.15); c.lineTo(w * 0.47, h * 0.2); c.lineTo(w * 0.47, h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w * 0.53, h); c.lineTo(w * 0.53, h * 0.2); c.lineTo(w * 0.56, h * 0.13); c.lineTo(w * 0.62, h * 0.34); c.lineTo(w * 0.65, h); c.closePath(); c.fill();
    c.fillStyle = '#f7f1e2'; c.fillRect(w * 0.47, h * 0.18, w * 0.06, h * 0.66);
    c.strokeStyle = 'rgba(120,150,170,0.5)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = w * (0.478 + i * 0.011); c.beginPath(); c.moveTo(x, h * 0.2); c.lineTo(x, h * 0.82); c.stroke(); }
    c.fillStyle = '#7f9aa6'; c.fillRect(0, h * 0.82, w, h * 0.18);
    c.strokeStyle = '#f7f1e2'; c.lineWidth = 3; for (let x = 0; x < w; x += w / 20) { c.beginPath(); c.arc(x + w / 40, h * 0.88, w / 44, PI, 0); c.stroke(); }
    for (const [px, py, s] of [[0.41, 0.3, 1], [0.6, 0.36, 0.8], [0.3, 0.55, 0.7], [0.72, 0.58, 0.6]]) {
      c.strokeStyle = '#3a2c22'; c.lineWidth = w * 0.006 * s; c.beginPath(); c.moveTo(w * px, h * py); c.lineTo(w * px, h * (py + 0.12 * s)); c.stroke();
      c.fillStyle = '#2f3a2c'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(w * px, h * (py + k * 0.035 * s), w * (0.045 - k * 0.01) * s, h * 0.018 * s, 0, 0, TAU2); c.fill(); }
    }
    c.fillStyle = 'rgba(214,170,70,0.75)';
    for (const [cx, cy, cw] of [[0.2, 0.16, 0.24], [0.76, 0.66, 0.2], [0.5, 0.07, 0.3], [0.12, 0.7, 0.16]]) { c.beginPath(); c.ellipse(w * cx, h * cy, w * cw / 2, h * 0.03, 0, 0, TAU2); c.fill(); }
    c.fillStyle = '#c9443a'; c.beginPath(); c.arc(w * 0.85, h * 0.15, h * 0.07, 0, TAU2); c.fill();
    c.save(); c.translate(w * 0.44, h * 0.77); c.rotate(-0.9);
    c.fillStyle = '#e0602e'; c.beginPath(); c.ellipse(0, 0, w * 0.028, h * 0.032, 0, 0, TAU2); c.fill();
    c.beginPath(); c.moveTo(-w * 0.024, 0); c.lineTo(-w * 0.045, -h * 0.03); c.lineTo(-w * 0.045, h * 0.03); c.closePath(); c.fill();
    c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(w * 0.014, -h * 0.008, w * 0.004, 0, TAU2); c.fill(); c.restore();
    c.strokeStyle = 'rgba(74,52,36,0.85)'; c.lineWidth = Math.max(3, w * 0.006); for (const f of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(w * f, 0); c.lineTo(w * f, h); c.stroke(); }
  }
  // the paper theater's picture (ja: Yae-san's 紙芝居): the little carp below the Dragon Gate's waterfall, bright as a children's picture
  function drawKami(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fc4e8'); g.addColorStop(1, '#c4e6f2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(w * 0.86, h * 0.17, h * 0.09, 0, TAU2); c.fill();
    c.fillStyle = '#6dbb5a'; c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(w * 0.16, h * 0.4, w * 0.36, h * 0.56); c.lineTo(w * 0.36, h); c.lineTo(0, h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w * 0.64, h * 0.56); c.quadraticCurveTo(w * 0.84, h * 0.42, w, h * 0.6); c.lineTo(w, h); c.lineTo(w * 0.64, h); c.closePath(); c.fill();
    c.fillStyle = '#9a6e48'; c.beginPath(); c.moveTo(w * 0.3, h); c.lineTo(w * 0.33, h * 0.3); c.lineTo(w * 0.43, h * 0.24); c.lineTo(w * 0.43, h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(w * 0.57, h); c.lineTo(w * 0.57, h * 0.24); c.lineTo(w * 0.67, h * 0.3); c.lineTo(w * 0.7, h); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(w * 0.43, h * 0.25, w * 0.14, h * 0.6);
    c.fillStyle = '#9fd0ea'; for (let i = 0; i < 4; i++) c.fillRect(w * (0.447 + i * 0.032), h * 0.28, w * 0.009, h * 0.54);
    c.fillStyle = '#d9402e'; c.fillRect(w * 0.41, h * 0.1, w * 0.03, h * 0.16); c.fillRect(w * 0.56, h * 0.1, w * 0.03, h * 0.16); c.fillRect(w * 0.37, h * 0.07, w * 0.26, h * 0.04); c.fillRect(w * 0.39, h * 0.14, w * 0.22, h * 0.022);
    c.fillStyle = '#3a78c2'; c.fillRect(0, h * 0.82, w, h * 0.18);
    c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, w * 0.012); for (let x = 0; x < w; x += w / 9) { c.beginPath(); c.arc(x + w / 18, h * 0.87, w / 22, PI, 0); c.stroke(); }
    c.save(); c.translate(w * 0.24, h * 0.6); c.rotate(-0.6);
    c.fillStyle = '#ff7a3c'; c.beginPath(); c.ellipse(0, 0, w * 0.1, h * 0.085, 0, 0, TAU2); c.fill();
    c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(w * 0.01, h * 0.035, w * 0.07, h * 0.035, 0, 0, TAU2); c.fill();
    c.fillStyle = '#ff7a3c'; c.beginPath(); c.moveTo(-w * 0.085, 0); c.lineTo(-w * 0.16, -h * 0.08); c.lineTo(-w * 0.15, h * 0.08); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w * 0.055, -h * 0.025, w * 0.022, 0, TAU2); c.fill();
    c.fillStyle = '#2b2235'; c.beginPath(); c.arc(w * 0.06, -h * 0.025, w * 0.011, 0, TAU2); c.fill();
    c.strokeStyle = '#2b2235'; c.lineWidth = Math.max(2, w * 0.006); c.beginPath(); c.arc(w * 0.075, h * 0.02, w * 0.015, 0.2, PI - 0.6); c.stroke(); c.restore();
    c.fillStyle = '#ffffff'; for (const [dx, dy] of [[0.36, 0.48], [0.39, 0.4], [0.34, 0.36]]) { c.beginPath(); c.arc(w * dx, h * dy, w * 0.01, 0, TAU2); c.fill(); }
  }
  // the tea menu's list (under its title): six lines, each with a little cup, a red seal at the foot
  function drawMenu(c, w, h) {
    c.fillStyle = 'rgba(43,34,53,0.5)';
    for (let i = 0; i < 6; i++) {
      const y = h * (0.3 + i * 0.1);
      c.beginPath(); c.ellipse(w * 0.2, y, w * 0.05, h * 0.018, 0, 0, PI); c.fill(); c.fillRect(w * 0.15, y - h * 0.012, w * 0.1, h * 0.012);
      c.fillRect(w * 0.32, y - h * 0.008, w * (0.36 + (i % 3) * 0.06), h * 0.018);
    }
    c.fillStyle = '#c9443a'; c.fillRect(w * 0.66, h * 0.88, w * 0.14, w * 0.14);
  }
  // ------------------------------------------------------------ the teahouse (24 × 18, indoors), behind the old town's teahouse door: warm wood
  // and paper, lamplight. In by the south door (the lattice doors pushed open, the noren); the counter at the back left, Granny Qi's / Yae-san's
  // place (the tea things, the kettle steaming on its little clay stove, shelves of tins and pots, the curtain to the storeroom, the house's
  // name board over it); low tables and cushions about the room, tea and sweets on each; the storytelling platform at the back right (a
  // painted folding screen, a chair, a little table: zh the folding fan and the wooden clapper on a red cloth, ja the paper-theater box on its
  // stand and the wooden clappers), paper floor lamps at its corners and cushions in front of it for the children; the big window in the west
  // wall over the canal and the town's lights (a painting just outside it, with the carp lanterns once they're up); a hanging scroll (茶) in
  // the east wall's alcove; the back door to a tiny garden (gravel, stepping stones, the stone lantern, a little maple, bamboo, a water
  // basin). The storeroom behind the counter is seen from above (tea chests, sacks, shelves). Teas and sweets only.
  B.tea = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm, ja = langOf(T) === 'ja', carps = flagOf(T, 'carpLanterns'), BW = -5, PL = '#efe0c4';
    pm.rect(-12, 12, -9, 9, '#8a6248').rect(-12, -1, -9, BW, '#5a4436', true).rect(-1, 12, -9, BW, '#a39d90', true).rect(4.7, 11.6, BW, -0.7, '#b07a4a', true)
      .rect(-11.8, -4.4, -2.77, -2.03, '#6f5a48', true).rect(-12.2, -11.8, 1.2, 5.2, '#86a7b4');
    paving(K.root, [[-12, 12, BW, 9, 0, 0, '#8a6248'], [-12, -1, -9, BW, 0, 0, '#6f5a48'], [-1, 12, -9, BW, 0, 0, '#a8a197']]);
    for (let x = -11.8; x < 12; x += 0.45) Bt.box(x, 0.004, 2, 0.03, 0.01, 14, '#6f4e38', { ink: 0 });
    // the walls: the south one (the door), the west (the window), the east (two windows, the alcove), the back wall (the curtain to the
    // storeroom, the back door to the garden); the garden's own walls; the beams overhead
    innWall(K, -12, 9, -1.4, 9, { col: PL, wins: [[-8.8, 1.6], [-5.2, 1.4]] }); innWall(K, 1.4, 9, 12, 9, { col: PL, wins: [[4.8, 1.6], [8.8, 1.6]] });
    innWall(K, -12, -9, -12, 1.2, { col: PL }); innWall(K, -12, 5.2, -12, 9, { col: PL });
    innWall(K, 12, BW, 12, 9, { col: PL, wins: [[0.4, 1.4], [6.4, 1.4]] });
    innWall(K, -12, BW, -5.9, BW, { col: PL }); innWall(K, -4.5, BW, 1.3, BW, { col: PL }); innWall(K, 2.7, BW, 12, BW, { col: PL });
    innWall(K, -12, -9, -1, -9, { col: PL });
    gwall(K, -1, -9, 12, -9, 2.4); gwall(K, 12, -9, 12, BW, 2.4); gwall(K, -1, -9, -1, BW, 2.4);
    for (const [x, w] of [[-5.2, 1.4], [2.0, 1.4]]) Bt.box(x, 2.75, BW, w, 0.9, 0.14, PL, { ink: 0.02 }).box(x, 2.25, BW, w + 0.1, 0.12, 0.2, WOOD, { ink: 0.01 });
    for (const [x, z, hw, hd] of [[-6.7, 9, 5.3, 0.12], [6.7, 9, 5.3, 0.12], [-12, -3.9, 0.12, 5.1], [-12, 7.1, 0.12, 1.9], [12, 2, 0.12, 7], [-5.35, BW, 6.65, 0.12], [7.35, BW, 4.65, 0.12], [-6.5, -9, 5.5, 0.12]]) K.S(x, z, hw, hd);
    Bt.box(0, 3.12, 0.4, 24, 0.2, 0.2, WOOD, { ink: 0.01 });
    for (const x of [-8.5, -4, 4, 8.5]) Bt.box(x, 3.12, 2, 0.2, 0.2, 14, WOOD, { ink: 0.01 });
    Bt.box(-8.1, 3.12, -2.4, 7.6, 0.18, 0.18, WOOD, { ink: 0.01 });
    // the west window: open over the canal (its frame, two mullions, the rolled blind, a little vase on the sill); the view outside it
    Bt.box(-12, 0.45, 3.2, 0.14, 0.9, 4.0, PL, { ink: 0.02 }).box(-12, 2.8, 3.2, 0.14, 0.8, 4.0, PL, { ink: 0.02 }).box(-12, 0.12, 3.2, 0.18, 0.24, 4.0, WOODD, { ink: 0 });
    Bt.box(-11.85, 0.93, 3.2, 0.36, 0.07, 4.1, WOOD, { ink: 0.01 }).box(-12, 2.42, 3.2, 0.22, 0.1, 4.1, WOOD, { ink: 0.01 }).box(-12, 3.12, 3.2, 0.22, 0.18, 4.1, WOOD, { ink: 0.01 });
    for (const z of [1.2, 5.2]) Bt.box(-12, 1.6, z, 0.2, 3.2, 0.2, WOOD, { ink: 0.01 });
    for (const z of [2.53, 3.87]) Bt.box(-12, 1.67, z, 0.08, 1.45, 0.06, WOODD, { ink: 0 });
    Bt.cyl(-11.92, 2.3, 3.2, 0.09, 3.9, '#c9a86a', { rx: PI / 2, ink: 0.01 });
    Bt.cyl(-11.78, 1.06, 4.75, 0.06, 0.2, '#5a6e8a', { ink: 0.005 }).bar(-11.78, 1.15, 4.75, -11.72, 1.42, 4.7, 0.012, '#5f7d4a', { ink: 0 }).ball(-11.71, 1.44, 4.69, 0.05, 0.04, 0.05, '#f2a6b8', { ink: 0 });
    { const v = sign('', 4.8, 2.1, { draw: (c, w, h) => drawCanalView(c, w, h, carps), drawKey: carps ? 'canalview-carps' : 'canalview', bg: '#141a3e', edge: '#141a3e', px: 1024 }); v.position.set(-12.38, 1.66, 3.2); v.rotation.y = PI / 2; K.root.add(v); }
    // the entrance: the lattice doors pushed open, the noren, a big lantern, plants
    for (const s of [-1, 1]) { Bt.box(s * 1.95, 1.3, 9.05, 1.1, 2.6, 0.06, WOODD, { ink: 0.01 }); for (let k = 0; k < 4; k++) Bt.box(s * 1.95, 0.4 + k * 0.6, 9.0, 1.0, 0.04, 0.04, '#6b4a32', { ink: 0 }); }
    Bt.box(0, 2.9, 9.0, 2.9, 0.3, 0.24, WOOD, { ink: 0.01 });
    for (let i = 0; i < 4; i++) Bt.box(-1.05 + i * 0.7, 2.35, 8.86, 0.66, 0.85, 0.03, ja ? '#2f4a6e' : '#3f5f4a', { ink: 0 });
    hang(Bt, HL, 0, 3.1, 7.4, 0.25, 'gold', 1.1, { k: 0.45 });
    for (const x of [-11.3, 11.3]) { pot(Bt, x, 8.3, 0.9, '#5d7a46'); K.C(x, 8.3, 0.35); }
    // the counter: the tray, the pot and its cups, the tins, the jar of sweets, the lamp; the shelves behind; the stove and its kettle
    Bt.box(-8.1, 0.52, -2.4, 7.4, 1.04, 0.62, '#6b4a32', { ink: 0.03 }).box(-8.1, 1.07, -2.4, 7.5, 0.06, 0.74, '#a07a52', { ink: 0.01 }).box(-8.1, 0.52, -2.08, 7.2, 0.8, 0.03, '#5a3b24', { ink: 0 });
    for (let x = -11.3; x < -4.6; x += 0.9) Bt.box(x, 0.52, -2.06, 0.05, 0.8, 0.02, WOODD, { ink: 0 });
    Bt.box(-9.6, 1.11, -2.4, 0.8, 0.03, 0.45, '#5a3b24', { ink: 0.005 }); teapot(Bt, -9.8, 1.125, -2.42, '#8a5a3c', 1, 0.4);
    for (const [dx, dz] of [[0.1, -0.12], [0.26, -0.12], [0.1, 0.1], [0.26, 0.1]]) cup(Bt, -9.6 + dx, 1.125, -2.4 + dz);
    for (let k = 0; k < 4; k++) Bt.cyl(-8.6, 1.13 + k * 0.025, -2.3, 0.07, 0.02, '#efe8d8', { ink: 0.004 });
    for (const [x, c] of [[-7.6, '#c9443a'], [-7.35, '#5f7d4a'], [-7.1, '#d9a83a']]) Bt.cyl(x, 1.2, -2.5, 0.08, 0.2, c, { ink: 0.008 }).cyl(x, 1.31, -2.5, 0.082, 0.025, '#3a3036', { ink: 0 });
    Bt.cyl(-6.2, 1.24, -2.4, 0.15, 0.28, '#cfe3e6', { ink: 0.008 }).cyl(-6.2, 1.39, -2.4, 0.11, 0.04, '#8a5a3c', { ink: 0 });
    for (const [dx, dy, c] of [[-0.05, 1.15, '#d9a04a'], [0.05, 1.16, '#f2a6b8'], [0, 1.24, '#9cc47a']]) Bt.ball(-6.2 + dx, dy, -2.4, 0.05, 0.04, 0.05, c, { ink: 0 });
    Bt.box(-4.85, 1.38, -2.4, 0.32, 0.5, 0.32, '#ffe6b5', { glow: true, ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(-4.85 + a * 0.16, 1.38, -2.4 + b * 0.16, 0.03, 0.52, 0.03, WOODD, { ink: 0 });
    HL.push([-4.85, 1.38, -2.4, '#ffd593', 0.35]);
    K.S(-8.1, -2.4, 3.75, 0.37);
    {
      const R = rng(61);
      for (const y of [1.25, 1.7, 2.15]) {
        Bt.box(-9.0, y, -4.78, 5.2, 0.05, 0.3, WOOD, { ink: 0.01 });
        for (let x = -11.3; x < -6.6; x += 0.44) {
          const k = Math.floor(R() * 4), xx = x + (R() - 0.5) * 0.08;
          if (k === 0) teapot(Bt, xx, y + 0.025, -4.76, POTC[Math.floor(R() * 4)], 0.7, -PI / 2);
          else if (k === 1) Bt.cyl(xx, y + 0.12, -4.76, 0.1, 0.2, '#d9c9a4', { ink: 0.006 }).cyl(xx, y + 0.23, -4.76, 0.07, 0.03, '#3a3036', { ink: 0 });
          else Bt.cyl(xx, y + 0.11, -4.76, 0.075, 0.17, ['#c9443a', '#5f7d4a', '#d9a83a', '#3f5f8a'][Math.floor(R() * 4)], { ink: 0.006 });
        }
      }
      for (const x of [-11.55, -6.45]) Bt.box(x, 1.7, -4.78, 0.06, 1.0, 0.3, WOOD, { ink: 0.005 });
    }
    Bt.cyl(-11.0, 0.4, -3.7, 0.38, 0.8, '#9a6a4a', { ink: 0.02 }).cyl(-11.0, 0.81, -3.7, 0.4, 0.05, '#7a5038', { ink: 0.005 });
    Bt.box(-11.0, 0.3, -3.33, 0.26, 0.22, 0.04, '#ff8a3a', { glow: true, ink: 0 }); HL.push([-11.0, 0.32, -3.25, '#ff8a3a', 0.4]);
    {
      const kc = ja ? '#3a3a40' : '#b8743a';
      Bt.ball(-11.0, 0.99, -3.7, 0.26, 0.19, 0.26, kc, { ink: 0.015 }).cyl(-11.0, 1.17, -3.7, 0.11, 0.04, kc, { ink: 0.005 }).ball(-11.0, 1.21, -3.7, 0.04, 0.03, 0.04, kc, { ink: 0 });
      Bt.bar(-10.78, 0.98, -3.7, -10.56, 1.16, -3.7, 0.06, kc, { ink: 0.006 });
      Bt.bar(-11.22, 1.12, -3.7, -11.0, 1.42, -3.7, 0.03, '#3a3036', { ink: 0 }).bar(-11.0, 1.42, -3.7, -10.78, 1.12, -3.7, 0.03, '#3a3036', { ink: 0 });
      const N = 6, pos = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.55, map: TK.glowTex, color: '#f2ece0', transparent: true, opacity: 0.32, depthWrite: false }));
      pts.frustumCulled = false; K.root.add(pts);
      K.anims.push((dt, t) => { for (let i = 0; i < N; i++) { const f = (t * 0.4 + i / N) % 1; pos[i * 3] = -10.54 + f * 0.25 + Math.sin(t + i * 2) * 0.06 * f; pos[i * 3 + 1] = 1.2 + f * 1.1; pos[i * 3 + 2] = -3.7 + Math.cos(t * 0.8 + i) * 0.08 * f; } g.attributes.position.needsUpdate = true; });
    }
    K.C(-11.0, -3.7, 0.45);
    for (let i = 0; i < 2; i++) Bt.box(-5.55 + i * 0.7, 1.9, BW + 0.1, 0.66, 0.75, 0.03, ja ? '#2f4a6e' : '#7a3a2e', { ink: 0 });
    Bt.box(-5.2, 1.1, BW, 1.4, 2.2, 0.04, '#3a2a22', { ink: 0 });
    K.board('tea', -8.1, 2.78, BW + 0.12, 0, 1.7, 0.52, { bg: '#3e2a22', fg: '#ffe6b0', px: 384 }); for (const x of [-8.7, -7.5]) Bt.box(x, 3.0, BW + 0.12, 0.03, 0.2, 0.03, INK, { ink: 0 });
    K.board('menu', -3.2, 1.75, BW + 0.12, 0, 0.9, 1.3, { bg: '#f3ead6', fg: '#3a3036', px: 256, textY: 0.12, fs: 0.1, draw: drawMenu, drawKey: 'teamenu' });
    Bt.box(-3.2, 1.75, BW + 0.09, 1.0, 1.4, 0.04, '#5a3b24', { ink: 0.01 });
    if (hasCard('tea')) K.read('tea', -11.0, -1.4);
    if (hasCard('menu')) K.read('menu', -3.2, -3.9);
    hang(Bt, HL, -10.0, 3.04, -2.4, 0.3, 'cream', 0.85, { k: 0.4 }); hang(Bt, HL, -6.4, 3.04, -2.4, 0.3, 'cream', 0.85, { k: 0.4 });
    // the storeroom (seen from above): tea chests, sacks, a shelf of jars, the water jar
    for (const [x, z, y] of [[-11.2, -8.3, 0.3], [-10.5, -8.3, 0.3], [-11.2, -8.3, 0.88], [-9.8, -8.4, 0.3], [-11.2, -7.6, 0.3]]) Bt.box(x, y, z, 0.62, 0.56, 0.6, '#8a6a4a', { ink: 0.02 }).box(x, y + 0.05, z + 0.305, 0.3, 0.22, 0.01, '#efe2c4', { ink: 0 });
    for (const [x, z] of [[-7.6, -8.3], [-7.0, -8.5], [-7.3, -7.8], [-6.5, -8.2]]) Bt.ball(x, 0.25, z, 0.32, 0.26, 0.28, '#c9b48a', { ink: 0.02, lo: true });
    Bt.box(-3.0, 0.9, -8.75, 3.4, 0.05, 0.36, WOOD, { ink: 0.01 }).box(-3.0, 1.5, -8.75, 3.4, 0.05, 0.36, WOOD, { ink: 0.01 });
    for (let i = 0; i < 6; i++) for (const y of [0.9, 1.5]) Bt.cyl(-4.4 + i * 0.55, y + 0.15, -8.75, 0.12, 0.26, i % 2 ? '#8a5a3c' : '#d9c9a4', { ink: 0.008 });
    Bt.cyl(-2.0, 0.45, -6.2, 0.4, 0.9, '#6a5a4a', { ink: 0.02 }).cyl(-2.0, 0.91, -6.2, 0.33, 0.03, '#2c3a40', { ink: 0 });
    Bt.box(-8.4, 0.4, -6.4, 1.4, 0.06, 0.8, '#7d5c40', { ink: 0.01 }); for (const a of [-1, 1]) Bt.box(-8.4 + a * 0.6, 0.2, -6.4, 0.08, 0.4, 0.7, WOODD, { ink: 0 });
    // the low tables
    [[-7.0, 1.4], [-6.6, 6.0], [3.2, 1.6], [7.8, 4.6], [-2.8, 3.0], [10.0, 7.6], [4.2, 6.8], [-9.6, 7.6]].forEach(([x, z], n) => lowTable(K, x, z, n, ja));
    for (const [x, z, k] of [[-8.5, 1.4, 'cream'], [-8.5, 6.0, 'orange'], [4.0, 1.6, 'cream'], [8.5, 4.6, 'orange'], [-4.0, 3.0, 'cream'], [8.5, 7.6, 'cream'], [4.0, 6.8, 'orange']]) hang(Bt, HL, x, 3.04, z, 0.35, k, 0.8, { k: 0.4 });
    // the storytelling platform: the boards, the step round it, a red rug, the folding screen, the chair, the little table and its things
    Bt.box(8.4, 0.175, -3.1, 6.4, 0.35, 3.8, '#7a5038', { ink: 0.02 }).box(8.4, 0.36, -1.23, 6.4, 0.03, 0.06, '#c9a24a', { ink: 0 });
    Bt.box(8.15, 0.0875, -0.95, 6.9, 0.175, 0.5, '#6b4a32', { ink: 0.02 }).box(4.95, 0.0875, -3.1, 0.5, 0.175, 3.8, '#6b4a32', { ink: 0.02 });
    for (let x = 5.5; x < 11.6; x += 0.5) Bt.box(x, 0.352, -3.1, 0.02, 0.006, 3.8, '#5f4030', { ink: 0 });
    Bt.box(8.4, 0.358, -3.05, 4.6, 0.012, 2.6, '#9a2f2a', { ink: 0 }).box(8.4, 0.362, -3.05, 4.3, 0.012, 2.3, '#b8423a', { ink: 0 });
    { const sc = sign('', 4.0, 2.0, { draw: drawScreen, drawKey: 'teascreen', bg: '#e2cc90', edge: '#4a3424', px: 768 }); sc.position.set(8.4, 1.38, -4.66); K.root.add(sc); }
    Bt.box(8.4, 1.38, -4.72, 4.14, 2.1, 0.06, WOODD, { ink: 0.01 }); for (const x of [6.4, 7.73, 9.07, 10.4]) Bt.box(x, 1.38, -4.64, 0.07, 2.1, 0.05, WOODD, { ink: 0 });
    for (const x of [6.6, 10.2]) Bt.box(x, 0.4, -4.6, 0.12, 0.1, 0.4, WOODD, { ink: 0 });
    Bt.at(8.4, 0.35, -3.9, 0, () => {
      Bt.box(0, 0.45, 0, 0.6, 0.06, 0.52, '#5a3424', { ink: 0.01 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(a * 0.26, 0.22, b * 0.22, 0.06, 0.44, 0.06, '#4a2a1c', { ink: 0 });
      Bt.box(0, 0.85, -0.24, 0.56, 0.7, 0.05, '#5a3424', { ink: 0.01 }).box(0, 1.22, -0.24, 0.78, 0.06, 0.07, '#4a2a1c', { ink: 0.01 });
      for (const a of [-1, 1]) Bt.box(a * 0.3, 0.66, 0, 0.05, 0.05, 0.5, '#4a2a1c', { ink: 0 }).box(a * 0.3, 0.56, 0.22, 0.05, 0.2, 0.05, '#4a2a1c', { ink: 0 });
    });
    K.S(8.4, -3.9, 0.36, 0.34);
    if (!ja) {
      // zh: the storyteller's table under its red cloth; the folding fan open, the wooden clapper (醒木), a lidded cup
      Bt.box(8.4, 0.35 + 0.39, -2.75, 0.84, 0.78, 0.56, '#5a3424', { ink: 0.02 }).box(8.4, 1.15, -2.75, 0.92, 0.04, 0.64, '#b8322a', { ink: 0.01 });
      Bt.box(8.4, 0.82, -2.43, 0.92, 0.66, 0.02, '#b8322a', { ink: 0.005 }).box(8.4, 0.52, -2.42, 0.92, 0.06, 0.02, '#e0b04a', { ink: 0 });
      Bt.at(8.25, 1.18, -2.72, 0.35, () => {
        for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.2875; Bt.box(Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12 - 0.08, 0.05, 0.006, 0.17, i % 2 ? '#f3e6c4' : '#efdcb4', { ry: a, ink: 0 }); }
        Bt.box(0, 0.004, -0.08 + 0.2, 0.3, 0.004, 0.012, '#c9443a', { ink: 0 }).cyl(0, 0.004, -0.08, 0.018, 0.012, '#4a2a1c', { ink: 0 });
      });
      Bt.box(8.62, 1.2, -2.66, 0.17, 0.06, 0.07, '#3a2418', { ink: 0.006, ry: -0.3 });
      Bt.cyl(8.66, 1.18, -2.88, 0.07, 0.012, '#efe8d8', { ink: 0.004 }).cyl(8.66, 1.215, -2.88, 0.05, 0.06, '#efe8d8', { ink: 0.005 }).ball(8.66, 1.25, -2.88, 0.052, 0.02, 0.052, '#5a7aa0', { ink: 0 });
    } else {
      // ja: the paper theater (紙芝居) on its stand, its doors open, today's picture in it; the wooden clappers (拍子木) by it
      Bt.box(8.4, 0.35 + 0.41, -2.75, 0.7, 0.04, 0.46, '#6b4a32', { ink: 0.01 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(8.4 + a * 0.3, 0.35 + 0.2, -2.75 + b * 0.18, 0.05, 0.4, 0.05, WOODD, { ink: 0 });
      const by = 0.35 + 0.43 + 0.24;
      Bt.box(8.4, by, -2.8, 0.66, 0.48, 0.14, '#8a5a34', { ink: 0.01 });
      for (const [dx, dy, w, h] of [[0, 0.21, 0.66, 0.06], [0, -0.21, 0.66, 0.06], [-0.3, 0, 0.06, 0.48], [0.3, 0, 0.06, 0.48]]) Bt.box(8.4 + dx, by + dy, -2.72, w, h, 0.03, '#6b4024', { ink: 0 });
      for (const s of [-1, 1]) Bt.at(8.4 + s * 0.33, by, -2.72, 0, () => Bt.box(s * 0.13, 0, 0.1, 0.3, 0.46, 0.025, '#8a5a34', { ry: -s * 0.95, ink: 0.005 }));
      Bt.box(8.4, by + 0.25 + 0.06, -2.68, 0.64, 0.025, 0.24, '#8a5a34', { rx: -0.45, ink: 0.005 });
      const kc = sign('', 0.52, 0.36, { draw: drawKami, drawKey: 'kamishibai', bg: '#7fc4e8', edge: '#6b4024', px: 384 }); kc.position.set(8.4, by, -2.715); K.root.add(kc);
      Bt.box(8.86, 0.81, -2.62, 0.04, 0.04, 0.26, '#c9a46a', { ink: 0.005 }).box(8.94, 0.81, -2.62, 0.04, 0.04, 0.26, '#c9a46a', { ink: 0.005 }).bar(8.86, 0.83, -2.75, 8.94, 0.83, -2.75, 0.012, '#c9443a', { ink: 0 });
    }
    K.S(8.4, -2.75, 0.47, 0.33);
    // paper floor lamps at the platform's front corners; lanterns over it; the children's cushions in front
    for (const x of [5.75, 11.05]) {
      Bt.box(x, 0.35 + 0.55, -1.7, 0.36, 0.62, 0.36, '#ffe6b5', { glow: true, ink: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(x + a * 0.18, 0.35 + 0.45, -1.7 + b * 0.18, 0.04, 0.9, 0.04, WOODD, { ink: 0 });
      Bt.box(x, 0.35 + 0.88, -1.7, 0.42, 0.04, 0.42, WOODD, { ink: 0 });
      HL.push([x, 0.95, -1.7, '#ffd593', 0.4]); K.C(x, -1.7, 0.28);
    }
    for (const x of [5.6, 11.2]) hang(Bt, HL, x, 3.04, 0.4, 0.3, 'red', 0.85, { k: 0.45 });
    for (let i = 0; i < 8; i++) Bt.box(6.4 + (i % 4) * 1.3, 0.05, 0.15 + Math.floor(i / 4) * 1.0, 0.56, 0.09, 0.56, CUSH[i % 4], { ink: 0.01 });
    K.grounds.push((x, z) => (x >= 5.2 && x <= 11.6 && z >= BW && z <= -1.2 ? 0.35 : x >= 4.7 && x <= 11.6 && z >= BW && z <= -0.7 ? 0.175 : null));
    // the east wall's alcove: a hanging scroll (茶), a low stand with a vase of flowers
    K.board('scroll', 11.9, 1.75, 3.4, -PI / 2, 0.62, 1.4, { text: '茶', vert: true, art: true, bg: '#efe6cf', fg: INK, edge: '#5a4a3a', px: 256 });
    Bt.box(11.94, 1.75, 3.4, 0.03, 1.5, 0.7, '#5a4a3a', { ink: 0 });
    Bt.box(11.6, 0.3, 3.4, 0.6, 0.6, 1.4, '#5a3b24', { ink: 0.02 }).cyl(11.6, 0.75, 3.4, 0.09, 0.3, '#5a6e7a', { ink: 0.008 });
    for (const [dz, c] of [[-0.06, '#f2a6b8'], [0.07, '#ffffff'], [0.0, '#e0602e']]) Bt.bar(11.6, 0.9, 3.4, 11.62, 1.2, 3.4 + dz * 3, 0.012, '#5f7d4a', { ink: 0 }).ball(11.62, 1.22, 3.4 + dz * 3, 0.05, 0.04, 0.05, c, { ink: 0 });
    K.S(11.6, 3.4, 0.32, 0.72);
    // the back door, open to the garden; an eave over it outside, its lantern
    for (const s of [-1, 1]) Bt.box(2.0 + s * 0.72, 1.12, BW, 0.1, 2.24, 0.2, WOOD, { ink: 0.01 });
    Bt.box(3.15, 1.1, BW - 0.16, 0.85, 2.2, 0.05, '#8a6a4a', { ink: 0.01 });
    Bt.box(2.0, 2.62, BW - 0.55, 2.2, 0.08, 1.0, ROOF, { rx: -0.3, ink: 0.02 });
    hang(Bt, HL, 2.0, 2.55, BW - 0.85, 0.15, 'orange', 0.6, { k: 0.4 });
    // the garden: stepping stones, the stone lantern, a little maple, bamboo along the back wall, the water basin, rocks
    for (const [x, z] of [[2.0, -5.6], [2.3, -6.3], [3.0, -6.9], [3.9, -7.3], [5.0, -7.0], [6.1, -6.7], [7.2, -6.8], [8.3, -7.1]]) Bt.cyl(x, 0.03, z, 0.27, 0.06, '#8b877e', { ink: 0.01 });
    stoneLantern(Bt, HL, 9.6, -7.6, 0.9); K.S(9.6, -7.6, 0.3, 0.3);
    Bt.cyl(0.6, 0.7, -7.9, 0.09, 1.4, '#5b4c3e', { ink: 0.02, rz: 0.1 });
    for (const [dx, y, dz, s, c] of [[0, 1.7, 0, 0.75, '#c9543a'], [0.35, 2.05, 0.15, 0.5, '#d9703a'], [-0.3, 1.95, -0.1, 0.5, '#b8402e'], [0.1, 2.35, 0, 0.38, '#d9703a']]) Bt.ball(0.6 + dx, y, -7.9 + dz, s, s * 0.45, s * 0.8, c, { ink: 0.02, lo: true });
    K.C(0.6, -7.9, 0.3);
    {
      const R = rng(83);
      for (let i = 0; i < 8; i++) {
        const x = 5.7 + i * 0.32, z = -8.55 + (i % 2) * 0.22, hh = 2.6 + R() * 0.8;
        Bt.cyl(x, hh / 2, z, 0.045, hh, '#6f8f4a', { ink: 0.01, six: true }); for (const y of [0.8, 1.6, 2.4]) Bt.cyl(x, y, z, 0.055, 0.03, '#56703a', { ink: 0, six: true });
        Bt.ball(x + 0.15, hh - 0.1, z + 0.05, 0.38, 0.12, 0.22, '#5d8a3e', { lo: true, ink: 0.015, ry: R() * PI });
      }
      K.S(6.85, -8.45, 1.3, 0.3);
    }
    Bt.cyl(4.6, 0.25, -8.2, 0.38, 0.5, STONE, { ink: 0.02 }).cyl(4.6, 0.505, -8.2, 0.28, 0.01, '#2c4450', { ink: 0 });
    Bt.cyl(4.6, 0.6, -8.75, 0.05, 1.2, '#9a8a52', { ink: 0.01 }).bar(4.6, 1.05, -8.72, 4.6, 0.95, -8.4, 0.05, '#9a8a52', { ink: 0.005 });
    Bt.bar(4.35, 0.52, -8.1, 4.85, 0.52, -8.0, 0.015, '#b89a5a', { ink: 0 }).cyl(4.85, 0.54, -8.0, 0.045, 0.05, '#b89a5a', { ink: 0 });
    K.C(4.6, -8.2, 0.42);
    for (const [x, z, s] of [[10.8, -6.0, 0.35], [8.4, -6.0, 0.25], [1.1, -6.1, 0.28], [11.2, -8.3, 0.3]]) { Bt.ball(x, s * 0.4, z, s, s * 0.7, s * 0.85, '#7d7a74', { ink: 0.02, lo: true }).ball(x, s * 0.75, z, s * 0.6, s * 0.2, s * 0.5, MOSS, { ink: 0, lo: true }); K.C(x, z, s + 0.05); }
    pm.circ(9.6, -7.6, 0.4, '#8b877e', true).circ(0.6, -7.9, 0.6, '#c9543a', true).circ(4.6, -8.2, 0.4, '#5a7a8a', true);
    // the spots
    K.spot('door', 0, 7.9, PI); K.spot('entry', 0, 5.4, PI); K.spot('counter', -8.0, -3.6, 0); K.spot('table', 3.2, 2.5, PI);
    K.spot('stage', 8.4, -1.85, 0); K.spot('window', -10.4, 3.2, -PI / 2); K.spot('garden', 3.6, -6.4, PI / 2 + 0.2);
    return finish(K, { walk: [-11.4, 11.4, -8.4, 8.4], indoor: true });
  };
  // ================================================================ part 3 (W-B3, «The Dragon Gate»; the bible's §11.3, §11.5): the hill (the
  // upriver end of town, the tunnel's mouth) and the tunnel under it. Their pieces first.
  // a hillside: a heightfield on the grid lines xs × zs (pad coords; the lines go where its steps must hide inside a wall), heights hf(x, z),
  // colors cf(x, z, y); the land's shading, no dither
  function slope(root, xs, zs, hf, cf, skip) {
    const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), c = new THREE.Color();
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3, x = xs[i], z = zs[j], y = hf(x, z);
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; c.set(cf(x, z, y)); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
    }
    const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (skip && skip(xs[i], zs[j], xs[i + 1], zs[j + 1])) continue; const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, vcMat(false)); m.receiveShadow = true; root.add(m); return m;
  }
  // grid lines every `step` from a to b, and a close pair round each cut (a terrace's or a wall's edge)
  const lines = (a, b, step, cuts = []) => { const s = new Set(); for (let v = a; v < b + 1e-6; v += step) s.add(Math.round(v * 1000) / 1000); for (const c of cuts) { s.add(Math.round((c - 0.03) * 1000) / 1000); s.add(Math.round((c + 0.03) * 1000) / 1000); } return [...s].sort((p, q) => p - q); };
  // lantern light on the ground (the tunnel's warm pools): soft discs, additive, just over it. list [x, y, z, r, color, k]
  function pools(root, list) {
    if (!list.length) return null;
    const pos = [], uv = [], col = [], c = new THREE.Color();
    for (const [x, y, z, r, k, f] of list) { c.set(LC[k] || k).multiplyScalar(f === undefined ? 0.5 : f); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.push(x + (u - 0.5) * 2 * r, y, z + (v - 0.5) * 2 * r); uv.push(u, v); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TK.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.renderOrder = 2; m.frustumCulled = false; root.add(m); return m;
  }
  // a haze hanging in the air (the silt chamber's brown murk): soft sprites. list [x, y, z, size, color, opacity]
  function haze(root, list) {
    const g = new THREE.Group();
    for (const [x, y, z, s, c, o] of list) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: c, transparent: true, opacity: o, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s * 0.55, 1); sp.renderOrder = 4; g.add(sp); }
    root.add(g); return g;
  }
  // a dragon boat: a long narrow hull, scales painted along its sides, benches for the paddlers, the drummer's seat at the bow, a carved
  // dragon head on a post at the bow (red, a gold snout and horns, open jaws, a green mane) and its tail curling up at the stern. Bow
  // toward +x, the keel at y 0, ≈10.4 m
  function dragonBoat(Bt, o = {}) {
    const L = o.L || 10.4, Wb = 0.62, N = 16, sl = L / N, H = 0.62, HULL = o.hull || '#8a3a26', TRIM = '#e0aa3e', S1 = o.sc || '#3f8a5a', S2 = '#62a872';
    const half = k => Wb * Math.sqrt(Math.max(0.06, 1 - Math.pow(Math.abs(k), 3)));
    for (let i = 0; i < N; i++) {
      const x = -L / 2 + (i + 0.5) * sl, k = x / (L / 2), hw = half(k);
      Bt.box(x, 0.08, 0, sl + 0.02, 0.16, 2 * hw, '#3a2a22', { ink: 0 });
      for (const s of [-1, 1]) {
        Bt.box(x, H / 2, s * (hw - 0.03), sl + 0.02, H - 0.1, 0.07, HULL, { ink: 0.015 });
        Bt.box(x, H - 0.03, s * (hw - 0.02), sl + 0.02, 0.07, 0.11, TRIM, { ink: 0.008 });
        if (i > 0 && i < N - 1) for (const r of [0, 1]) Bt.cyl(x + (r ? sl / 2 : 0), H * (0.34 + r * 0.26), s * (hw + 0.012), 0.085, 0.02, (i + r) % 2 ? S1 : S2, { rx: PI / 2, ink: 0.005 });
      }
      if (i % 2 === 1 && i > 1 && i < N - 2) Bt.box(x, H * 0.62, 0, 0.18, 0.05, 2 * hw - 0.1, '#a07a52', { ink: 0.006 });
    }
    // the head: a long snout (its gold nose, nostrils), the upper teeth, the jaw hanging open (its teeth, the tongue), bulging eyes under gold
    // brows, branching horns swept back, long whiskers, cheek fins, the green mane down the neck
    const hx = L / 2 - 0.15, RED = '#d8442e', GOLD = '#e8b03a';
    Bt.bar(hx - 0.2, H - 0.05, 0, hx + 0.02, H + 0.5, 0, 0.24, HULL, { t2: 0.2, ink: 0.01 });
    Bt.box(hx + 0.12, H + 0.62, 0, 0.5, 0.36, 0.34, RED, { ink: 0.02 }).box(hx + 0.6, H + 0.6, 0, 0.5, 0.2, 0.28, RED, { ink: 0.015 });
    Bt.box(hx + 0.86, H + 0.63, 0, 0.1, 0.24, 0.32, GOLD, { ink: 0.012 }).box(hx + 0.55, H + 0.72, 0, 0.42, 0.05, 0.2, GOLD, { rz: -0.08, ink: 0.008 });
    for (const s of [-1, 1]) {
      Bt.ball(hx + 0.91, H + 0.69, s * 0.08, 0.035, 0.035, 0.035, INK, { ink: 0 });
      for (let i = 0; i < 4; i++) Bt.cone(hx + 0.46 + i * 0.11, H + 0.46, s * 0.11, 0.028, 0.09, '#fff6dc', { rx: PI, ink: 0.004 });
      Bt.ball(hx + 0.2, H + 0.78, s * 0.16, 0.1, 0.1, 0.08, '#fff6dc', { ink: 0.012 }).ball(hx + 0.27, H + 0.79, s * 0.21, 0.05, 0.05, 0.035, INK, { ink: 0 });
      Bt.box(hx + 0.2, H + 0.88, s * 0.13, 0.26, 0.06, 0.13, GOLD, { rz: 0.22, ink: 0.008 });
      Bt.bar(hx - 0.04, H + 0.8, s * 0.09, hx - 0.46, H + 1.26, s * 0.22, 0.06, TRIM, { t2: 0.035, ink: 0.01 }).bar(hx - 0.22, H + 1.0, s * 0.14, hx - 0.18, H + 1.24, s * 0.3, 0.035, TRIM, { ink: 0.006 });
      Bt.bar(hx + 0.78, H + 0.57, s * 0.15, hx + 0.36, H + 0.38, s * 0.56, 0.022, TRIM, { ink: 0.004 }).bar(hx + 0.36, H + 0.38, s * 0.56, hx + 0.02, H + 0.5, s * 0.74, 0.018, TRIM, { ink: 0.004 });
      Bt.box(hx - 0.02, H + 0.56, s * 0.2, 0.24, 0.2, 0.03, GOLD, { rz: 0.5, ink: 0.006 });
    }
    Bt.at(hx + 0.3, H + 0.47, 0, 0, () => Bt.atM(new THREE.Matrix4().makeRotationZ(-0.36), () => {
      Bt.box(0.27, -0.04, 0, 0.54, 0.08, 0.27, GOLD, { ink: 0.012 }).box(0.2, 0.01, 0, 0.34, 0.03, 0.15, '#f06a7a', { ink: 0 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) Bt.cone(0.2 + i * 0.12, 0.04, s * 0.1, 0.025, 0.08, '#fff6dc', { ink: 0.004 });
    }));
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) Bt.cone(hx - 0.14 - k * 0.055, H + 0.42 + k * 0.085, s * 0.07, 0.08, 0.4, (k + (s > 0 ? 1 : 0)) % 2 ? S1 : S2, { rz: PI / 2 + 0.5, ink: 0.007 });
    const tx = -L / 2 + 0.1;
    Bt.bar(tx + 0.3, H, 0, tx - 0.2, H + 0.75, 0, 0.14, HULL, { t2: 0.1, ink: 0.012 });
    for (const s of [-1, 1]) Bt.box(tx - 0.32, H + 0.98, s * 0.08, 0.44, 0.14, 0.03, TRIM, { rz: s * 0.7 + 0.5, ry: s * 0.3, ink: 0.008 });
    Bt.box(hx - 0.95, H * 0.66, 0, 0.36, 0.06, 0.6, '#a07a52', { ink: 0.008 });
    if (o.oar !== false) Bt.bar(tx + 0.7, H + 0.25, 0.22, tx - 1.3, -0.05, 0.3, 0.07, '#8a6a4a', { ink: 0.01 });
  }
  // the team's drum: a barrel drum on a wooden stand (its heads along local z), brass tacks, the team's mark, the sticks across its top
  function drum(Bt, x, y, z, ry = 0, s = 1) {
    Bt.at(x, y, z, ry, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.bar(sx * 0.36 * s, 0, sz * 0.32 * s, sx * 0.24 * s, 0.72 * s, sz * 0.22 * s, 0.05 * s, WOODD, { ink: 0.008 });
      Bt.cyl(0, 1.0 * s, 0, 0.42 * s, 0.62 * s, '#b8382c', { rx: PI / 2, ink: 0.02 });
      for (const sz of [-1, 1]) {
        Bt.cyl(0, 1.0 * s, sz * 0.31 * s, 0.4 * s, 0.02 * s, '#efe2c0', { rx: PI / 2, ink: 0.006 });
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU2; Bt.ball(Math.cos(a) * 0.405 * s, 1.0 * s + Math.sin(a) * 0.405 * s, sz * 0.3 * s, 0.022 * s, 0.022 * s, 0.015 * s, '#d9b04a', { ink: 0 }); }
        Bt.cyl(0, 1.0 * s, sz * 0.322 * s, 0.13 * s, 0.004 * s, '#d8442e', { rx: PI / 2, ink: 0 });
      }
      Bt.bar(-0.24 * s, 1.44 * s, -0.12 * s, 0.26 * s, 1.43 * s, 0.02 * s, 0.035 * s, '#8a6a4a', { ink: 0.005 }).bar(-0.2 * s, 1.44 * s, 0.1 * s, 0.24 * s, 1.43 * s, 0.2 * s, 0.035 * s, '#8a6a4a', { ink: 0.005 });
    });
  }
  // fishing nets drying between two poles (a, b: [x, z], the ground under each), sagging, red and white floats along the top
  function netPoles(Bt, a, ya, b, yb, h = 2.3) {
    for (const [p, y0] of [[a, ya], [b, yb]]) Bt.cyl(p[0], y0 + h / 2, p[1], 0.06, h, '#7d6a4a', { ink: 0.012 });
    const nx = 9, ny = 5, top = h - 0.15, bot = 0.55;
    const P = (u, v) => { const sag = 0.32 * 4 * u * (1 - u) * (0.5 + v); return [a[0] + (b[0] - a[0]) * u, ya + (yb - ya) * u + top - v * (top - bot) - sag, a[1] + (b[1] - a[1]) * u]; };
    for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) { const p = P(i / nx, j / ny), q = P((i + 1) / nx, j / ny); Bt.bar(p[0], p[1], p[2], q[0], q[1], q[2], 0.018, '#9a9a86', { ink: 0 }); }
    for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) { const p = P(i / nx, j / ny), q = P(i / nx, (j + 1) / ny); Bt.bar(p[0], p[1], p[2], q[0], q[1], q[2], 0.016, '#9a9a86', { ink: 0 }); }
    for (let i = 1; i < nx; i += 2) { const p = P(i / nx, 0); Bt.ball(p[0], p[1] - 0.06, p[2], 0.075, 0.075, 0.075, i % 4 === 1 ? '#d8442e' : '#f2ead6', { ink: 0.006 }); }
  }
  // a pine: a crooked trunk, layered flat crowns (the lookout's, the hillside's)
  function pine(Bt, x, y, z, s = 1, lean = 0.15) {
    Bt.bar(x, y, z, x + lean * 3 * s, y + 3.2 * s, z, 0.32 * s, '#5b4c3e', { t2: 0.32 * s, ink: 0.02 });
    for (const [h, r, dx] of [[2.2, 1.7, 0.1], [2.9, 1.35, 0.3], [3.5, 0.9, 0.45]]) Bt.ball(x + (lean * 3 * dx / 0.45) * s, y + h * s, z, r * s, 0.42 * s, r * 0.9 * s, h > 3 ? '#4f6c45' : '#45603f', { ink: 0.03, lo: true });
  }
  // the water gauge's face: a cream staff, a red or dark bar every 10 cm (a bold E each half meter), the meters numbered, the red line where
  // the water should stand (the river's old level)
  function drawGauge(c, w, h) {
    const m = h / 5.2;
    c.fillStyle = '#f3eee2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 52; i++) { const y = h - (i + 1) * m * 0.1; if (i % 2 === 0) { c.fillStyle = Math.floor(i / 10) % 2 ? '#2b2235' : '#c0392b'; c.fillRect(w * 0.12, y, w * (i % 10 === 0 ? 0.62 : 0.42), m * 0.1); } }
    c.fillStyle = '#c0392b'; c.fillRect(w * 0.12, 0, w * 0.08, h);
    c.fillStyle = INK; c.font = `800 ${Math.round(w * 0.36)}px "Segoe UI", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 1; k <= 5; k++) c.fillText(String(k), w * 0.8, h - k * m + m * 0.18);
    c.fillStyle = '#d63a2a'; c.fillRect(0, h - (5.2 - 3.2 - 1.15) * m - 3, w, 6);
    c.fillStyle = 'rgba(90,110,80,0.35)'; c.fillRect(0, h - m * 0.9, w, m * 0.9);
  }
  // ------------------------------------------------------------ the hill (90 × 60, outdoors, dusk going on night): the riverside path in from
  // the old town (west) along the river's north bank to the tunnel's mouth (east): the hill's stone face, the big arch the river comes out of
  // (the carved carp on its keystone, the water gauge at its north side), the iron door beside it (locked, its «keep out» notice, until
  // tunnelOpen; then ajar, a lantern lit by it). On the bank below the path: the ferry's pier (the fifth stop, from riverUp), the dragon
  // boat shed (two boats, the drum) and the fishers' shingle reach (nets drying on poles). Up a stair on the slope: the keeper's terrace (his
  // hut, his lantern pole, dark for seven years until keeperLamp), and higher up, the lookout on the hill's shoulder (a little pavilion, a
  // bench, the town's roofs and lanterns below in the west). Low water until riverUp: mud along the banks, a boat stuck; then high and clear.
  B.hill = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm;
    const open = flagOf(T, 'tunnelOpen'), lamp = flagOf(T, 'keeperLamp'), up = risen();
    const FX = 43.3, T1 = [8, 34, -13, -2, 2.2], T2 = [14, 36, -28, -19, 6.0], S1 = [13, 16.5, -2, 1.6], S2 = [29.5, 32.5, -19, -13];
    const SHR = [-1, 23, 12, 21.5], shk = 2.4 / (SHR[3] - SHR[2]);
    const inR = (r, x, z) => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3];
    // the ground you walk on (null: the hillside's, not walkable)
    const gy = (x, z) => {
      if (inR(T1, x, z)) return T1[4];
      if (inR(T2, x, z)) return T2[4];
      if (inR(S2, x, z)) return T1[4] + (T2[4] - T1[4]) * clamp((S2[3] - z) / (S2[3] - S2[2]), 0, 1);
      if (inR(S1, x, z)) return T1[4] * clamp((S1[3] - z) / (S1[3] - S1[2]), 0, 1);
      if (inR(SHR, x, z)) return -shk * (z - SHR[2]);
      if (x < FX && (z >= 0.5 || (x >= 8 && x <= 34 && z >= -2))) return 0;
      return null;
    };
    // the hillside: rising to the north, higher toward the east; past the face, the hill over the tunnel (falling away south of the river)
    const hh = (x, z) => {
      const f = clamp((x + 30) / 60, 0.12, 1), n = 0.55 + Math.max(0, 0.5 - z) * 0.3 * f + Math.sin(x * 0.21 + z * 0.13) * 0.35 + Math.sin(x * 0.07 - z * 0.19) * 0.5 - Math.max(0, 13.5 - x) * 0.28 * clamp((-z - 12) / 8, 0, 1);
      const e = x > FX + 0.4 ? 11 + Math.min(40, Math.max(0, x - 46)) * 0.42 - Math.max(0, z - 32) * 0.9 + 6 * Math.exp(-((x - 75) * (x - 75) + (z - 5) * (z - 5)) / 900) + Math.sin(x * 0.11 + z * 0.09) * 0.7 : -9;
      return Math.max(n, e);
    };
    const surf = (x, z) => { const g = gy(x, z); return g !== null ? g : hh(x, z); };
    {
      // (the tunnel's band: the river's bed on under the arch into the hill, the hill's step hidden behind the tunnel's walls; its lid, the
      // hill over the tunnel, a patch of its own on the same lines)
      const BZ = [17.4, 30.9], BX = 53.06;
      const xs = lines(-90, 140, 2.5, [8, 34, S1[0] - 0.3, S1[1] + 0.3, 14, 36, S2[0] - 0.3, S2[1] + 0.3, FX + 0.4, BX]), zs = lines(-100, 70, 2.5, [0.5, -2, -13, -19, -28, 1.6, BZ[0], BZ[1]]);
      const inBand = (x, z) => z > BZ[0] && z < BZ[1] && x < BX;
      const gyH = (x, z) => { for (const S of [S1, S2]) if (x >= S[0] - 0.3 && x <= S[1] + 0.3 && z >= S[2] && z <= S[3]) return gy(clamp(x, S[0], S[1]), z); return gy(x, z); };
      const cf = (x, z, y) => { const n = Math.sin(x * 0.37 + z * 0.23) + Math.sin(x * 0.11 - z * 0.41); return y < -1 ? '#3b3a34' : x > FX + 1 && n > 0.7 ? '#6f6c62' : n > 1.2 ? '#6b6450' : n > 0 ? '#55684a' : '#4c5f44'; };
      slope(K.root, xs, zs, (x, z) => { if (inBand(x, z)) return -3.2; const g = gyH(x, z); return g === null ? hh(x, z) : g > 0.1 ? g - 0.4 : -3.2; }, cf);
      slope(K.root, xs.filter(x => x > FX + 0.41 && x < BX + 0.05), zs.filter(z => z > BZ[0] - 0.05 && z < BZ[1] + 0.05), hh, cf);
    }
    // the ground: grass along the bank, the path, the flagstones in front of the tunnel's mouth, the terraces' packed earth
    paving(K.root, [[-45, FX, 0.5, 12, 0, 0, '#5d6a4c'], [-45, -1, 12, 18, 0, 0, '#5d6a4c'], [23, FX, 12, 18, 0, 0, '#5d6a4c'], [8, 34, -2, 0.5, 0, 0, '#5d6a4c'],
      [-45, 30, 3.2, 8.6, 0.006, 0, '#8a7f6c'], [28, FX, 1.2, 17.4, 0.01, 0, '#8d877c']]);
    flags(Bt, 28.4, FX, 1.4, 17.3, 2.1, '#7b756b', 0.016);
    Bt.box((T1[0] + T1[1]) / 2, T1[4] - 0.25, (T1[2] + T1[3]) / 2, T1[1] - T1[0], 0.5, T1[3] - T1[2], '#857e70', { ink: 0 });
    Bt.box((T2[0] + T2[1]) / 2, T2[4] - 0.25, (T2[2] + T2[3]) / 2, T2[1] - T2[0], 0.5, T2[3] - T2[2], '#8f897d', { ink: 0 });
    flags(Bt, T2[0], T2[1], T2[2], T2[3], 2.0, '#7d776c', T2[4] + 0.005);
    pm.rect(-45, 45, -30, 30, '#56664a').rect(-45, FX, 18, 30, '#3f6a72').rect(-45, 30, 3.2, 8.6, '#8a7f6c').rect(28, FX, 1.2, 17.4, '#8d877c');
    pm.rect(T1[0], T1[1], T1[2], T1[3], '#857e70', true).rect(T2[0], T2[1], T2[2], T2[3], '#8f897d', true).rect(SHR[0], SHR[1], SHR[2], 18, '#a39a86');
    pm.rect(FX, 45, -30, 30, '#6f6c62');
    // solids in ≤10 m pieces along a line (axis-aligned)
    const lineS = (x0, z0, x1, z1, t = 0.3) => { const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), n = Math.max(1, Math.ceil(L / 10)), a0 = ax ? Math.min(x0, x1) : Math.min(z0, z1); for (let i = 0; i < n; i++) { const m = a0 + (i + 0.5) * L / n; if (ax) K.S(m, z0, L / n / 2, t); else K.S(x0, m, t, L / n / 2); } };
    // a retaining wall along an edge (axis-aligned), centered on it, 0.6 thick, from the lower side's ground to the higher's, its coping; in
    // pieces that follow the slope. yIn: the ground on the walk's side (a number, or a function along the edge: a stair's cheek)
    const rwall = (x0, z0, x1, z1, yIn, o = {}) => {
      const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = ax ? Math.abs(x1 - x0) : Math.abs(z1 - z0), st0 = o.piece || 2, n = Math.max(1, Math.ceil(L / st0)), st = L / n;
      const a0 = ax ? Math.min(x0, x1) : Math.min(z0, z1), c = ax ? z0 : x0, yi = a => (typeof yIn === 'function' ? yIn(a) : yIn);
      for (let i = 0; i < n; i++) {
        const m = a0 + (i + 0.5) * st; let lo = Math.min(yi(m - st / 2), yi(m + st / 2)), hi = Math.max(yi(m - st / 2), yi(m + st / 2));
        for (const d of [-0.6, 0.6]) for (const t of [-0.45, 0, 0.45]) { const s = ax ? surf(m + t * st, c + d) : surf(c + d, m + t * st); lo = Math.min(lo, s); hi = Math.max(hi, s); }
        const top = hi + 0.12, bot = lo - 0.5;
        if (ax) Bt.box(m, (top + bot) / 2, c, st + 0.02, top - bot, 0.6, o.col || STONE, { ink: 0.02 }).box(m, top + 0.04, c, st + 0.04, 0.08, 0.72, STONE_L, { ink: 0.01 });
        else Bt.box(c, (top + bot) / 2, m, 0.6, top - bot, st + 0.02, o.col || STONE, { ink: 0.02 }).box(c, top + 0.04, m, 0.72, 0.08, st + 0.04, STONE_L, { ink: 0.01 });
      }
      if (o.solid !== false) lineS(x0, z0, x1, z1, 0.32);
    };
    // a wooden railing (posts and two rails) along a line at height y
    const rail = (x0, z0, x1, z1, y) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6));
      for (let i = 0; i <= n; i++) Bt.box(x0 + (x1 - x0) * i / n, y + 0.5, z0 + (z1 - z0) * i / n, 0.12, 1.0, 0.12, '#6b4f36', { ink: 0.015 });
      Bt.bar(x0, y + 0.96, z0, x1, y + 0.96, z1, 0.08, '#7d5c40', { t2: 0.1, ink: 0.01 }).bar(x0, y + 0.52, z0, x1, y + 0.52, z1, 0.06, '#7d5c40', { t2: 0.08, ink: 0.008 });
    };
    // a stair along z from za (ground ya) to zb (yb), between x0 and x1, its stone cheeks
    const stair = (x0, x1, za, ya, zb, yb) => {
      const n = Math.max(2, Math.round(Math.abs(zb - za) / 0.3)), dz = (zb - za) / n, dy = (yb - ya) / n;
      for (let i = 0; i < n; i++) { const z = za + (i + 0.5) * dz, y = ya + (i + 1) * dy; Bt.box((x0 + x1) / 2, (y + ya - 0.6) / 2, z, x1 - x0, y - ya + 0.6, Math.abs(dz) + 0.012, i % 2 ? '#9a9488' : '#a7a195', { ink: 0.01 }); }
      const yAt = z => ya + (yb - ya) * clamp((z - za) / (zb - za), 0, 1);
      for (const x of [x0 - 0.3, x1 + 0.3]) rwall(x, za, x, zb, yAt, { piece: 1 });
    };
    // the terraces' walls, the stairs, the low wall between the path and the hillside, the railings
    rwall(8, -2, 13, -2, T1[4]); rwall(16.5, -2, 34, -2, T1[4]); rwall(8, -13, 8, -2, T1[4]); rwall(34, -13, 34, -2, T1[4]);
    rwall(8, -13, 29.5, -13, T1[4]); rwall(32.5, -13, 34, -13, T1[4]);
    rwall(14, -19, 29.5, -19, T2[4]); rwall(32.5, -19, 36, -19, T2[4]); rwall(14, -28, 14, -19, T2[4]); rwall(36, -28, 36, -19, T2[4]); rwall(14, -28, 36, -28, T2[4]);
    stair(S1[0], S1[1], S1[3], 0, S1[2], T1[4]); stair(S2[0], S2[1], S2[3], T1[4], S2[2], T2[4]);
    rwall(-45, 0.5, 8, 0.5, 0); rwall(34, 0.5, FX, 0.5, 0); rwall(8, -2, 8, 0.5, 0); rwall(34, -2, 34, 0.5, 0);
    rail(8.3, -2, 12.7, -2, T1[4] + 0.12); rail(16.8, -2, 33.7, -2, T1[4] + 0.12);
    rail(14, -27.7, 14, -19.3, T2[4] + 0.12); rail(14.3, -19, 29.2, -19, T2[4] + 0.12); rail(32.8, -19, 35.7, -19, T2[4] + 0.12);
    // the hill's face over the tunnel: dressed stone, its top following the hill; the big arch over the river (its ring of stones, the
    // keystone's carved carp leaping), the dark of the tunnel inside, the river running out of it
    const ZC = 24.3, RA = 6.3, YS = 0.8, Z0 = ZC - RA, Z1 = ZC + RA;
    const archTop = z => (Math.abs(z - ZC) < RA ? YS + Math.sqrt(RA * RA - (z - ZC) * (z - ZC)) : -3.2);
    for (let z = -45; z < 62; ) {
      const inA = z >= Z0 - 1e-6 && z < Z1 - 1e-6, st = inA ? 0.6 : 1.5, z1 = Math.min(inA ? Z1 : z < Z0 ? Z0 : 62, z + st), zm = (z + z1) / 2;
      const top = Math.max(hh(FX + 0.45, z), hh(FX + 0.45, z1), hh(46, zm)) + 0.25, bot = inA ? Math.max(archTop(z), archTop(z1)) : -3.2;
      if (top > bot + 0.05) Bt.box(FX + 1.35, (top + bot) / 2, zm, 2.7, top - bot, z1 - z + 0.01, (Math.floor(z / 1.5) & 1) ? '#7d776d' : '#77716a', { ink: 0.03 });
      z = z1;
    }
    for (let y = 1.6, r = 0; y < 10.5; y += 1.25, r++) {
      Bt.box(FX - 0.01, y, 4.6, 0.02, 0.05, 25.2, '#6a645c', { ink: 0 });
      for (let z = -8 + (r % 2) * 1.3; z < 17.1; z += 2.6) if (y + 1.25 < 10.6) Bt.box(FX - 0.01, y + 0.62, z, 0.02, 1.2, 0.05, '#6a645c', { ink: 0 });
    }
    {
      const R = rng(29);
      for (const [z, s] of [[-7.5, 1.2], [-0.5, 1.0], [6.8, 1.35], [13.6, 1.1], [34.5, 1.25], [-19, 1.1]]) {
        const yt = Math.max(hh(FX + 0.45, z), hh(46, z)) + 0.25;
        Bt.ball(FX + 0.9, yt + 0.25, z, 1.0 * s, 0.75 * s, 1.5 * s, '#4a6640', { ink: 0.03, lo: true }).ball(FX + 1.6, yt + 0.45, z + 0.8 * s, 0.8 * s, 0.6 * s, 0.9 * s, '#557448', { ink: 0.02, lo: true });
        for (let k = 0; k < 6; k++) {
          const zz = z - 1.25 * s + k * 0.5 * s, len = (1.2 + R() * 2.6) * s;
          Bt.box(FX - 0.03, yt - len / 2, zz, 0.06, len, 0.26, k % 2 ? '#3f5a3a' : '#4a6a42', { ink: 0 }).ball(FX - 0.06, yt - len, zz, 0.12, 0.2, 0.18, '#557448', { ink: 0, lo: true });
        }
      }
    }
    lineS(FX + 0.25, -30, FX + 0.25, 18, 0.35);
    {
      const N = 16;
      for (let i = 0; i <= N; i++) {
        const a = PI * i / N, rr = RA + 0.42, z = ZC + Math.cos(a) * rr, y = YS + Math.sin(a) * rr, key = i === N / 2;
        Bt.box(FX - 0.15, y, z, 0.62, key ? 1.35 : 0.95, key ? 1.15 : 0.82, key ? '#b2aa9a' : i % 2 ? '#9a948a' : '#8b857b', { ink: 0.03, rx: -(a - PI / 2) });
      }
      for (const z of [Z0 - 0.35, Z1 + 0.35]) Bt.box(FX - 0.15, (YS - 3.2) / 2, z, 0.62, YS + 3.2, 0.72, '#8b857b', { ink: 0.03 });
      // the keystone's carp, carved in relief and once painted (its gold-red gone soft): leaping, its head up toward the north
      Bt.at(FX - 0.5, YS + RA + 0.55, ZC - 0.1, 0, () => Bt.atM(new THREE.Matrix4().makeRotationX(0.42), () => {
        Bt.ball(0, 0, 0, 0.16, 0.42, 1.0, '#c98e62', { ink: 0.03 }).ball(0, -0.12, -0.05, 0.17, 0.2, 0.7, '#ddb07a', { ink: 0 });
        for (const s of [-1, 1]) Bt.box(0, s * 0.42, 1.18, 0.1, 0.62, 0.26, '#b8734a', { rx: s * 0.6, ink: 0.02 });
        Bt.box(0, 0.5, 0.1, 0.08, 0.36, 0.9, '#b8734a', { rx: -0.1, ink: 0.015 });
        Bt.ball(-0.12, 0.12, -0.72, 0.05, 0.07, 0.07, INK, { ink: 0 });
        for (let k = 0; k < 4; k++) Bt.cyl(-0.13, 0.04, 0.42 - k * 0.28, 0.16, 0.02, '#a8653e', { rz: PI / 2, ink: 0 });
        Bt.bar(-0.05, -0.18, -0.95, -0.05, -0.55, -1.3, 0.035, '#ddb07a', { ink: 0.006 });
      }));
      // inside: the tunnel's dark (its walls, the vault's underside, the far dark), the river running in under it
      Bt.box(48, 3.4, Z0 - 0.3, 9.4, 13, 0.6, '#1c2126', { ink: 0 }).box(48, 3.4, 30.3, 9.4, 13, 0.6, '#1c2126', { ink: 0 }).box(52.6, 3.4, ZC, 0.4, 13, 14, '#0b0e11', { ink: 0 });
      for (let i = 0; i < 12; i++) { const a = PI * (i + 0.5) / 12, z = ZC + Math.cos(a) * (RA + 0.3), y = YS + Math.sin(a) * (RA + 0.3); Bt.box(48, y, z, 9.4, 0.4, 1.8, '#161a1f', { ink: 0, rx: -(a - PI / 2) }); }
      for (const z of [ZC - 3.2, ZC + 2.6]) { Bt.box(47.2, 4.4, z, 0.06, 3.8, 0.06, '#3b302a', { ink: 0 }); Bt.box(47.2, 2.4, z, 0.14, 0.18, 0.14, '#3b302a', { ink: 0 }); }
      // the river out of the dark: a trickle until it's up; then running strong
      const fl = up ? [[19.6, 13], [21.4, 10], [23.0, 14], [24.6, 12], [26.2, 13.5], [27.8, 10], [29.2, 9]] : [[23.6, 5.5], [25.2, 4.2]];
      for (const [z, len] of fl) K.SH.push([FX + 1.0, z, '#9fc7d0', -1, 0, len]);
    }
    // the water gauge on the arch's north side, standing in the river (the red line: where the water should be), its little plate
    { const g = sign('', 0.36, 5.2, { draw: drawGauge, drawKey: 'gauge', bg: '#f3eee2', px: 64, edge: '#3b302a' }); g.position.set(FX - 0.22, -0.6, Z0 + 0.42); g.rotation.y = -PI / 2; K.root.add(g); }
    for (const y of [-1.4, 0.6, 1.8]) Bt.box(FX - 0.12, y, Z0 + 0.2, 0.2, 0.08, 0.5, '#3b302a', { ink: 0.01 });
    Bt.box(FX - 0.16, 1.65, Z0 - 1.1, 0.08, 0.5, 1.0, '#3e2a22', { ink: 0.02 });
    K.board('gauge', FX - 0.21, 1.65, Z0 - 1.1, -PI / 2, 0.9, 0.42, { bg: '#3e2a22', fg: '#ffe6b0', px: 256 });
    if (hasCard('gauge')) K.read('gauge', FX - 1.6, Z0 - 1.4);
    // the iron door beside the arch: its stone frame and lintel, the door (iron bands, rivets, a big lock); locked, the «keep out» notice
    // on it and on a board; from tunnelOpen, ajar (dark inside), a lantern lit by it
    {
      const dz = 5, Wd = 1.7, Hd = 2.8;
      for (const s of [-1, 1]) Bt.box(FX - 0.18, Hd / 2 + 0.1, dz + s * (Wd / 2 + 0.3), 0.5, Hd + 0.2, 0.55, '#5e5a55', { ink: 0.03 });
      Bt.box(FX - 0.2, Hd + 0.45, dz, 0.55, 0.55, Wd + 1.3, '#5e5a55', { ink: 0.03 }).box(FX - 0.5, Hd + 0.82, dz, 0.9, 0.12, Wd + 1.6, '#3f4248', { ink: 0.02 });
      Bt.box(FX - 0.35, 0.06, dz, 0.9, 0.12, Wd + 0.8, STONE_L, { ink: 0.02 });
      const leaf = Bt2 => {
        Bt2.box(0, 0, 0, Wd, Hd, 0.12, '#3d4a48', { ink: 0.02 });
        for (const y of [-1.0, 0, 1.0]) Bt2.box(0, y, 0.07, Wd + 0.02, 0.14, 0.03, '#2c3533', { ink: 0 });
        for (const y of [-1.0, 0, 1.0]) for (let i = 0; i < 6; i++) Bt2.ball(-Wd / 2 + 0.14 + i * (Wd - 0.28) / 5, y, 0.09, 0.03, 0.03, 0.02, '#6a7270', { ink: 0 });
        Bt2.box(Wd / 2 - 0.25, -0.05, 0.1, 0.2, 0.32, 0.06, '#8a7a4a', { ink: 0.01 }).cyl(Wd / 2 - 0.25, -0.05, 0.14, 0.05, 0.03, INK, { rx: PI / 2, ink: 0 });
      };
      if (!open) {
        Bt.at(FX - 0.08, Hd / 2 + 0.1, dz, -PI / 2, () => leaf(Bt));
        K.board('irondoor', FX - 0.16, 1.85, dz - 0.15, -PI / 2, 0.62, 0.42, { bg: '#f3ead6', fg: '#a8302a', px: 256 });
        Bt.at(41.2, 0, 2.9, 0, () => { Bt.cyl(0, 0.75, 0, 0.06, 1.5, WOODD, { ink: 0.015 }); Bt.box(0, 1.45, 0, 0.08, 0.62, 1.1, '#6b5444', { ink: 0.02 }); });
        K.board('irondoor', 41.15, 1.45, 2.9, -PI / 2, 1.0, 0.54, { bg: '#f3ead6', fg: '#a8302a', px: 384 }); K.C(41.2, 2.9, 0.12);
        if (hasCard('irondoor')) K.read('irondoor', 40.0, 3.4);
      } else {
        Bt.box(FX - 0.07, Hd / 2 + 0.1, dz, 0.08, Hd, Wd, '#07090b', { ink: 0 });
        const a = 1.75, hx = FX - 0.1, hz = dz - Wd / 2, ex = hx - Math.sin(a) * Wd, ez = hz + Math.cos(a) * Wd, ry = Math.atan2(-(ez - hz), ex - hx);
        Bt.at((hx + ex) / 2, Hd / 2 + 0.1, (hz + ez) / 2, ry, () => leaf(Bt));
        K.S((hx + ex) / 2, (hz + ez) / 2, Wd / 2, 0.1, ry);
        Bt.bar(FX - 0.05, 2.5, dz + Wd / 2 + 0.75, FX - 0.6, 2.5, dz + Wd / 2 + 0.75, 0.05, '#3a3036', { ink: 0.01 });
        hang(Bt, HL, FX - 0.6, 2.47, dz + Wd / 2 + 0.75, 0.14, 'orange', 0.7, { k: 0.65 });
      }
      for (const s of [-1, 1]) { stoneLantern(Bt, HL, FX - 1.2, dz + s * 2.6, 0.75); K.S(FX - 1.2, dz + s * 2.6, 0.24, 0.24); }
    }
    // the river's north bank: the quay's wall (west of the shingle, and east of it to the arch), mud at its foot, the boat stuck on it;
    // the shingle reach between (sloping into the water; its sides walled)
    wallRun(Bt, 'x', -45, -1, 18, 1); wallRun(Bt, 'x', 23, FX, 18, 1);
    wallRun(Bt, 'z', 12, 18, -1, 1); wallRun(Bt, 'z', 12, 18, 23, -1);
    mudflat(Bt, -36, 19.0, 8, 1.8, 0, 6, 31); mudflat(Bt, -12, 18.9, 12, 1.6, 0, 5, 32); mudflat(Bt, 33, 19.1, 9, 2.0, 0, 4, 33); mudflat(Bt, 28, 24.5, 12, 3.4, 0.15, 5, 34); mudflat(Bt, 4, 29.0, 14, 1.8, 0, 5, 35);
    oldBoat(K, 13.5, 21.0, 0.18, { tilt: 0.2, roof: false });
    {
      const L = Math.hypot(SHR[3] - SHR[2], 2.4), a = Math.atan2(2.4, SHR[3] - SHR[2]);
      Bt.box((SHR[0] + SHR[1]) / 2, -1.2 - 0.1 * Math.cos(a), (SHR[2] + SHR[3]) / 2 - 0.1 * Math.sin(a), SHR[1] - SHR[0] - 0.2, 0.2, L, '#a39a86', { ink: 0, rx: a });
      const R = rng(41);
      for (let i = 0; i < 70; i++) { const x = SHR[0] + 0.5 + R() * (SHR[1] - SHR[0] - 1), z = SHR[2] + 0.3 + R() * (SHR[3] - SHR[2] - 0.6), y = -shk * (z - SHR[2]); Bt.ball(x, y + 0.03, z, 0.09 + R() * 0.12, 0.05, 0.08 + R() * 0.1, ['#8a8272', '#b5ac98', '#6f6a60', '#c8bea8'][i % 4], { ink: 0, lo: true }); }
      // the nets on their poles, the fisher's baskets, a little rowboat upside down
      for (const [a0, b0] of [[[1.6, 14.4], [5.8, 16.0]], [[8.6, 15.6], [13.0, 14.6]], [[15.8, 13.3], [20.4, 15.0]]]) { netPoles(Bt, a0, -shk * (a0[1] - SHR[2]), b0, -shk * (b0[1] - SHR[2])); K.C(a0[0], a0[1], 0.12); K.C(b0[0], b0[1], 0.12); }
      for (const [x, z] of [[6.6, 12.9], [7.4, 13.3]]) { const y = -shk * (z - SHR[2]); Bt.cyl(x, y + 0.22, z, 0.3, 0.44, '#b89a5a', { ink: 0.015 }).cyl(x, y + 0.45, z, 0.32, 0.04, '#8a6a3a', { ink: 0 }); K.C(x, z, 0.32); }
      Bt.ball(19.4, -shk * (12.8 - SHR[2]) + 0.22, 12.8, 1.45, 0.34, 0.6, '#6b4a32', { ry: 0.25, ink: 0.025 }); K.S(19.4, 12.8, 1.45, 0.6, 0.25);
      pm.circ(4, 15, 0.4, '#9a9a86').circ(11, 15, 0.4, '#9a9a86').circ(18, 14, 0.4, '#9a9a86');
    }
    // the ferry's pier (the fifth stop, from riverUp; at low water its ladder stands in the mud)
    const J = jetty(Bt, HL, K.SH, { ex: -28, ez: 18, dx: 0, dz: 1, len: 4.4, w: 2.8 });
    K.board('ferry', J.sign[0], J.sign[1], J.sign[2], J.sign[3], 1.3, 0.44, { bg: '#7a2f2a', fg: '#fff3d8', px: 384 }); K.C(J.sign[0], J.sign[2] + 0.08, 0.12); K.read('ferry', J.read[0], J.read[1]);
    K.grounds.push((x, z) => (x >= J.rect[0] && x <= J.rect[1] && z >= J.rect[2] && z <= J.rect[3] ? 0.14 : null));
    pm.rect(J.rect[0], J.rect[1], J.rect[2], J.rect[3], '#8a6a4a', true);
    // the water's solids (less the pier), the shingle's edge (higher water: nearer), the water itself (on out of the pad; into the tunnel)
    const shLim = Math.min(17.6, SHR[2] + (-WL - 0.25) / shk);
    waterSolids(K.S, -45, FX, 18, 30, [J.hole]); area(K.S, SHR[0], SHR[1], shLim, 18);
    K.wat.push([-420, 52.6, 18, 30], [SHR[0], SHR[1], 15.4, 18]);
    // the dragon boat shed: posts, its long roof (fading over you), the back wall on the quay, the west end's paddle rack; the two boats
    // on trestles, heads east; the drum out front by the captain's spot, the team's board over the front
    {
      const x0 = -20, x1 = -3, z0 = 9.6, z1 = 17.2, EY = 3.4;
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) for (const z of [z0, z1]) { Bt.box(x, EY / 2, z, 0.22, EY, 0.22, '#5a4030', { ink: 0.02 }); K.C(x, z, 0.16); }
      Bt.box((x0 + x1) / 2, EY - 0.1, z0, x1 - x0 + 0.3, 0.24, 0.26, '#5a4030', { ink: 0.02 }).box((x0 + x1) / 2, EY - 0.1, z1, x1 - x0 + 0.3, 0.24, 0.26, '#5a4030', { ink: 0.02 });
      for (let x = x0 + 0.6; x < x1; x += 0.62) Bt.box(x, EY / 2 - 0.1, z1 + 0.06, 0.56, EY - 0.3, 0.06, x % 2 > 1 ? '#6b5444' : '#634d3e', { ink: 0.005 });
      for (let z = z0 + 0.5; z < z1; z += 0.62) Bt.box(x0 - 0.06, EY / 2 - 0.1, z, 0.06, EY - 0.3, 0.56, '#634d3e', { ink: 0.005 });
      K.S(x0 - 0.06, (z0 + z1) / 2, 0.15, (z1 - z0) / 2); K.S((x0 + x1) / 2, z1 + 0.06, (x1 - x0) / 2, 0.15);
      const Bo = Batch(); K.over = Bo;
      Bo.roof((x0 + x1) / 2, EY, (z0 + z1) / 2, x1 - x0 + 1.4, 1.9, z1 - z0 + 1.6, ROOF, { ink: 0.05 }).box((x0 + x1) / 2, EY + 1.95, (z0 + z1) / 2, x1 - x0 + 1.1, 0.22, 0.3, RIDGE, { ink: 0.03 });
      for (const s of [-1, 1]) Bo.bar((x0 + x1) / 2 + s * ((x1 - x0) / 2 + 0.3), EY + 1.95, (z0 + z1) / 2, (x0 + x1) / 2 + s * ((x1 - x0) / 2 + 1.0), EY + 2.3, (z0 + z1) / 2, 0.2, RIDGE, { t2: 0.26, ink: 0.03 });
      for (const [bz, hull, sc] of [[12.1, '#8a3a26', '#3f8a5a'], [15.0, '#2f5a7a', '#c9a04a']]) {
        for (const tx of [-15.2, -11.3, -7.4]) Bt.box(tx, 0.22, bz, 0.12, 0.44, 1.3, WOODD, { ink: 0.01 }).box(tx, 0.44, bz, 0.3, 0.06, 1.4, WOOD, { ink: 0.01 });
        Bt.at(-11.3, 0.47, bz, 0, () => dragonBoat(Bt, { hull, sc }));
        K.S(-11.3, bz, 5.6, 0.68);
      }
      for (let i = 0; i < 7; i++) { const z = z0 + 1.2 + i * 0.75; Bt.bar(x0 + 0.25, 0.1, z, x0 + 0.45, 2.1, z + 0.1, 0.05, '#a07a52', { ink: 0.006 }).box(x0 + 0.24, 0.45, z, 0.04, 0.6, 0.2, '#c0563a', { rz: -0.1, ink: 0.006 }); }
      Bt.box(x0 + 0.3, 2.2, (z0 + z1) / 2, 0.1, 0.08, z1 - z0 - 1, '#5a4030', { ink: 0.008 });
      drum(Bt, -7.4, 0, 8.7, 0, 1.0); K.C(-7.4, 8.7, 0.48);
      Bt.box(-11.5, 2.85, z0 - 0.15, 2.6, 0.68, 0.08, '#3e2a22', { ink: 0.02 });
      K.board('team', -11.5, 2.85, z0 - 0.2, PI, 2.4, 0.56, { bg: '#7a2f2a', fg: '#ffe6b0', px: 512 });
      if (hasCard('team')) K.read('team', -14.2, 8.6);
      pm.rect(x0, x1, z0, z1, '#6b5444', true);
    }
    // the path's lamps (by the river, their light on the water), the willows, the board at the path's start
    for (const x of [-38.5, -21.5, 27.5, 36.5]) lampPost(K, x, 17.1, { arm: [0, 0.5], sh: [0, 1, 0.75] });
    lampPost(K, -30, 2.4, { k: 'cream', arm: [0, 0.5] }); lampPost(K, 4, 2.4, { k: 'cream', arm: [0, 0.5] });
    K.wil.push({ x: -43.4, z: 16.6, ry: -PI / 2, s: 1.0 }, { x: 24.8, z: 16.4, ry: -PI / 2, s: 0.95 }); K.C(-43.4, 16.6, 0.4); K.C(24.8, 16.4, 0.4);
    // the far bank (south of the river, out of reach): willows leaning over the water, reeds, a few rocks
    {
      const R = rng(67);
      for (const [x, s] of [[-36, 1.0], [-14, 0.9], [9, 1.05], [31, 0.95]]) K.wil.push({ x, z: 31.4, ry: PI / 2, s });
      for (let i = 0; i < 14; i++) { const x = -44 + R() * 86, z = 30.5 + R() * 1.4; for (let k = 0; k < 5; k++) { const a = R() * TAU2, h = 0.8 + R() * 0.7; Bt.bar(x + Math.cos(a) * 0.15, -0.1, z + Math.sin(a) * 0.15, x + Math.cos(a) * 0.4, h, z + Math.sin(a) * 0.4, 0.04, k % 2 ? '#6f8248' : '#7d8a52', { ink: 0 }); } }
      for (let i = 0; i < 8; i++) { const x = -42 + R() * 84, s = 0.4 + R() * 0.5; Bt.ball(x, s * 0.15, 31 + R() * 2, s * 1.2, s * 0.6, s, '#7d7a74', { ink: 0.02, lo: true }); }
    }
    Bt.at(-37.6, 0, 2.3, 0, () => { Bt.cyl(0, 1.0, 0, 0.07, 2.0, WOODD, { ink: 0.015 }); Bt.box(0, 1.6, 0, 0.08, 0.6, 1.5, '#3e2a22', { ink: 0.02 }); });
    K.board('hill', -37.65, 1.6, 2.3, -PI / 2, 1.4, 0.5, { bg: '#3e2a22', fg: '#ffd88a', px: 384 }); K.C(-37.6, 2.3, 0.12);
    if (hasCard('hill')) K.read('hill', -39.0, 3.4);
    // in front of the tunnel's mouth: the engineer's surveying level on its tripod, her case
    Bt.at(38.8, 0, 13.6, 0.4, () => {
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU2; Bt.bar(0, 1.25, 0, Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, 0.04, '#c9a24a', { ink: 0.008 }); }
      Bt.box(0, 1.36, 0, 0.36, 0.16, 0.16, '#e0b030', { ink: 0.012 }).cyl(0.2, 1.38, 0, 0.05, 0.12, INK, { rz: PI / 2, ink: 0 });
    });
    K.C(38.8, 13.6, 0.4);
    Bt.box(40.0, 0.2, 12.4, 0.9, 0.4, 0.55, '#3a5a7a', { ink: 0.015, ry: 0.3 }).box(40.0, 0.42, 12.4, 0.3, 0.05, 0.1, '#c9c2b2', { ink: 0, ry: 0.3 }); K.S(40.0, 12.4, 0.5, 0.32, 0.3);
    // the keeper's terrace: his hut (dark wood on a stone base, a dim lamp in the window), a bench by the door, his woodpile, the rain
    // barrel, his vegetable rows, a rod leaning; his lantern pole (seven years dark; lit with keeperLamp)
    {
      const y = T1[4];
      Bt.at(0, y, 0, 0, () => house(Bt, HL, { x: 21.2, z: -10.4, w: 6.4, d: 4.2, fl: 1, face: 's', door: -0.5, lit: 0.45, wall: '#7a6450', roof: '#4a4440', seed: 77 }));
      K.S(21.2, -10.4, 3.35, 2.25);
      Bt.at(0, y, 0, 0, () => bench(Bt, 17.4, -7.6, 0, 1.6)); K.S(17.4, -7.6, 0.85, 0.3);
      for (let i = 0; i < 9; i++) Bt.cyl(26.2 + (i % 3) * 0.32, y + 0.17 + Math.floor(i / 3) * 0.3, -11.6, 0.15, 1.1, i % 2 ? '#8a6a4a' : '#7a5a3a', { rx: PI / 2, ink: 0.01 });
      K.S(26.5, -11.6, 0.6, 0.6);
      Bt.cyl(16.6, y + 0.45, -11.2, 0.36, 0.9, '#5a4a3a', { ink: 0.02 }).cyl(16.6, y + 0.91, -11.2, 0.3, 0.02, '#2c4450', { ink: 0 }); K.C(16.6, -11.2, 0.4);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) Bt.ball(9.6 + j * 0.8, y + 0.15, -11.8 + i * 1.0, 0.22, 0.18, 0.22, (i + j) % 3 ? '#5f8a46' : '#4f7a3e', { ink: 0.008, lo: true });
      Bt.box(12, y + 0.05, -10.3, 5.6, 0.1, 4.2, '#5a4a38', { ink: 0 }); K.S(12, -10.3, 2.8, 2.1);
      Bt.bar(24.55, y + 0.1, -8.5, 24.75, y + 2.9, -8.75, 0.04, '#8a6a4a', { ink: 0.006 });
      const px = 26.2, pz = -6.8;
      Bt.box(px, y + 0.15, pz, 0.5, 0.3, 0.5, STONE, { ink: 0.02 }).cyl(px, y + 2.35, pz, 0.09, 4.7, '#5a4a3c', { ink: 0.02 });
      Bt.bar(px, y + 4.5, pz, px - 1.0, y + 4.5, pz, 0.07, '#5a4a3c', { ink: 0.01 }).bar(px, y + 3.9, pz, px - 0.65, y + 4.47, pz, 0.05, '#5a4a3c', { ink: 0.01 });
      if (lamp) { const p = hang(Bt, HL, px - 0.9, y + 4.47, pz, 0.2, 'gold', 1.15, { k: 0.85 }); HL.push([p[0], p[1], p[2], LC.gold, 0.5, true]); }
      else {
        const ly = y + 3.86;
        Bt.box(px - 0.9, y + 4.32, pz, 0.025, 0.3, 0.025, INK, { ink: 0 }).ball(px - 0.9, ly, pz, 0.34, 0.41, 0.34, '#8f887a', { ink: 0.025, lo: true });
        Bt.cyl(px - 0.9, ly + 0.41, pz, 0.17, 0.08, '#2f2622', { ink: 0 }).cyl(px - 0.9, ly - 0.41, pz, 0.17, 0.08, '#2f2622', { ink: 0 });
        Bt.box(px - 0.7, ly - 0.08, pz + 0.2, 0.2, 0.34, 0.04, '#5e574c', { ink: 0, ry: 0.5 });
      }
      K.C(px, pz, 0.28);
      Bt.box(20.7, y + 2.78, -8.27, 1.0, 0.44, 0.06, '#3e2a22', { ink: 0.02 });
      K.board('hut', 20.7, y + 2.78, -8.23, 0, 0.92, 0.38, { bg: '#3e2a22', fg: '#ffe6b0', px: 256 });
      if (hasCard('hut')) K.read('hut', 22.4, -7.1);
    }
    // the lookout on the hill's shoulder: a little pavilion (red posts, a hipped roof, its corners turned up), a bench inside facing west
    // over the town, a crooked pine, a stone lantern, its board by the stair's top
    {
      const y = T2[4], cx = 18.2, cz = -23.8, hw = 1.55;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { Bt.cyl(cx + sx * hw, y + 1.35, cz + sz * hw, 0.11, 2.7, '#7d3a2c', { ink: 0.02 }); K.C(cx + sx * hw, cz + sz * hw, 0.16); }
      const Bo = K.over;
      Bo.box(cx, y + 2.72, cz, 2 * hw + 0.5, 0.16, 2 * hw + 0.5, '#5a2f2a', { ink: 0.02 }).pyr(cx, y + 2.8, cz, 2 * hw + 1.9, 1.5, 2 * hw + 1.9, ROOF, { ink: 0.05 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bo.bar(cx + sx * (hw + 0.55), y + 2.82, cz + sz * (hw + 0.55), cx + sx * (hw + 1.25), y + 3.2, cz + sz * (hw + 1.25), 0.12, ROOF, { t2: 0.24, ink: 0.03 });
      Bo.ball(cx, y + 4.4, cz, 0.16, 0.22, 0.16, '#c9a24a', { ink: 0.015 });
      Bt.at(0, y, 0, 0, () => bench(Bt, cx + 0.7, cz, -PI / 2, 2.0)); K.S(cx + 0.7, cz, 0.3, 1.05);
      pine(Bt, 21.5, y, -27.0, 1.25, 0.25); K.C(21.5, -27.0, 0.4);
      stoneLantern(Bt, HL, 34.6, -20.6, 0.8, y); K.S(34.6, -20.6, 0.26, 0.26);
      Bt.at(33.6, y, -21.6, 0, () => { Bt.cyl(0, 0.8, 0, 0.06, 1.6, WOODD, { ink: 0.015 }); Bt.box(0, 1.35, 0, 0.08, 0.52, 1.2, '#3e2a22', { ink: 0.02 }); });
      K.board('lookout', 33.55, y + 1.35, -21.6, -PI / 2, 1.1, 0.44, { bg: '#3e2a22', fg: '#ffd88a', px: 384 }); K.C(33.6, -21.6, 0.12);
      if (hasCard('lookout')) K.read('lookout', 32.3, -21.4);
      pm.rect(cx - hw, cx + hw, cz - hw, cz + hw, '#7d3a2c', true);
    }
    // the hillside's pines, rocks, a few bamboo clumps; pines on the hill over the face
    {
      const R = rng(53);
      for (const [x, z, s] of [[-41, -6, 1.1], [-33, -14, 1.3], [-25, -5, 1.0], [-16, -18, 1.4], [-8, -9, 1.1], [0, -22, 1.3], [3, -5, 0.9], [-36, -24, 1.2], [-20, -27, 1.1], [6, -27, 1.2], [39, -8, 1.2], [39, -24, 1.3], [41, -16, 1.0]])
        pine(Bt, x, hh(x, z) - 0.1, z, s, (R() - 0.5) * 0.4);
      for (const [x, z, s] of [[50, -6, 1.6], [56, 10, 1.8], [52, 26, 1.5], [62, -14, 1.7], [49, 38, 1.4]]) pine(Bt, x, hh(x, z) - 0.2, z, s, (R() - 0.5) * 0.3);
      for (const [x, z] of [[-29, -3], [-12, -3.5], [-2, -14], [-38, -16]]) for (let i = 0; i < 7; i++) { const bx = x + (R() - 0.5) * 1.6, bz = z + (R() - 0.5) * 1.6, hgt = 3.5 + R() * 2.5; Bt.cyl(bx, hh(bx, bz) + hgt / 2 - 0.2, bz, 0.05, hgt, '#6f8a4a', { ink: 0.008, rz: (R() - 0.5) * 0.12 }).ball(bx, hh(bx, bz) + hgt - 0.3, bz, 0.55, 0.9, 0.55, '#5f7e46', { ink: 0.01, lo: true }); }
      for (let i = 0; i < 16; i++) { const x = -44 + R() * 50, z = -28 + R() * 26; if (inR([6, 38, -30, 0], x, z)) continue; const s = 0.4 + R() * 0.7; Bt.ball(x, hh(x, z) + s * 0.2, z, s * 1.3, s * 0.7, s, ['#7d7a74', '#8a857c', '#6f6c66'][i % 3], { ink: 0.02, lo: true }); }
    }
    // the town's lanterns far below in the west (the lookout's view), over the roofs far() puts there
    {
      const R = rng(61), N = 90, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
      for (let i = 0; i < N; i++) { const a = 2.55 + R() * 1.25, r = 48 + R() * 110; pos.set([Math.cos(a) * r, 2.4 + R() * 3.6, Math.sin(a) * r], i * 3); c.set(['#ffad55', '#ff6b4d', '#ffd166', '#ffe7b3'][i % 4]).multiplyScalar(0.85); col.set([c.r, c.g, c.b], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.7, map: TK.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; K.root.add(pts);
    }
    K.grounds.push(gy);
    // the spots
    K.spot('foot', -31, 5.8, PI / 2); K.spot('shed', -11.5, 8.85, PI); K.spot('bank', 9.6, 13.4, PI); K.spot('hut', 20.6, -5.6, 0);
    K.spot('mouth', 36.6, 11.4, PI / 2); K.spot('lookout', 15.7, -23.8, -PI / 2); K.spot('entry', -40, 5.8, PI / 2); K.spot('toOld', -43.5, 5.8, PI / 2);
    K.spot('ironDoor', 40.9, 5.0, PI / 2); K.spot('pier', J.spot.x, J.spot.z, J.spot.yaw); K.spots.boatAt = J.boatAt;
    far(K.root, { pad: [90, 60], cuts: [[-420, FX, 18, 30], [FX, 53.5, 17.7, 30.3]], avoid: [[-130, 230, -300, 0.5], [FX, 300, -300, 80]], tower: polar(P, TOWER_W[0], TOWER_W[1]),
      hills: HILLS, town: [[2.45, 1.45, 45, 165, 70], [1.15, 1.2, 40, 110, 16]], near: 3, seed: 13, trees: 40 });
    // (the walk box takes in the ferry's pier, z 18 → 22.4: the water round it is solid)
    return finish(K, { walk: [-44.6, 43.0, -27.6, 22.6] });
  };
  // ------------------------------------------------------------ the tunnel (140 × 24, indoors, dark): the old river tunnel under the hill. A
  // stone towpath along its north side (y 0, z −11.4…0), the dark water along the south (z 0…11.4), five rooms in a row from the iron door
  // in the west to the Dragon Gate in the east: the door room, the sluice hall (the inner sluice gate, its three levers), the echo gallery
  // (three lantern posts, the iron grille), the silt chamber (the mound, the stuck old boat) and the Dragon Gate (the murk's whirl until
  // the carp is free; then the carp circling in the cave lake behind it). No ceiling: the vault's ribs fade over you, the dark above is the
  // fog. Warm lantern pools in the blue-black: the hall's lanterns always, the gallery's posts with tLamps, the chamber's with tSilt, the
  // gate's with tCarp; with riverUp all of them, the water higher and clear, no silt. Its parts for the scenes, on the build: parts { murk
  // (the whirl, the towpath's murk and its haze: one group), glint, carp (VESB.carp's, circling; null until tCarp), panel (the Dragon
  // Gate's sluice: raise its position.y to open it), wheel (turn its rotation.x) }.
  B.tunnel = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm, Bo = Batch(); K.over = Bo; K.overShadow = false;
    const open = flagOf(T, 'tunnelOpen'), up = flagOf(T, 'riverUp'), on = k => up || flagOf(T, k);
    const sluice = on('tSluice'), lamps = on('tLamps'), grilleOpen = on('tGrille'), calm = on('tSilt'), free = on('tCarp');
    WL = up ? -0.75 : -1.4; WCLEAR = free; WTINT = free ? '#7f9399' : '#55656b';
    const wl = WL;                     // (the water's height for the scenes' anims: WL itself is the town's again once the build is made)
    const ZN = -11.4, ZS = 11.4, XW = -70, XE = 70, XG = 58.6, XL = 61.4, PL = [];
    const R = rng(83);
    // solids in ≤10 m pieces along an axis-aligned line
    const lineS = (x0, z0, x1, z1, t = 0.3) => { const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), n = Math.max(1, Math.ceil(L / 10)), a0 = ax ? Math.min(x0, x1) : Math.min(z0, z1); for (let i = 0; i < n; i++) { const m = a0 + (i + 0.5) * L / n; if (ax) K.S(m, z0, L / n / 2, t); else K.S(x0, m, t, L / n / 2); } };
    // a dressed-stone wall along x, its face at z toward dir (+1: the face looks +z), h tall: its courses and staggered joints
    const wallX = (x0, x1, z, dir, h, c1 = '#5c5961', c2 = '#56535b') => {
      const n = Math.max(1, Math.ceil((x1 - x0) / 10)), st = (x1 - x0) / n;
      for (let i = 0; i < n; i++) Bt.box(x0 + (i + 0.5) * st, (h - 2.4) / 2, z - dir * 0.4, st + 0.02, h + 2.4, 0.8, i % 2 ? c2 : c1, { ink: 0.02 });
      for (let y = 0.85, r = 0; y < h - 0.3; y += 0.85, r++) {
        Bt.box((x0 + x1) / 2, y, z + dir * 0.006, x1 - x0, 0.045, 0.02, '#3d3b43', { ink: 0 });
        for (let x = x0 + 0.9 + (r % 2) * 0.85; x < x1 - 0.2; x += 1.7) Bt.box(x, y - 0.425, z + dir * 0.006, 0.045, 0.8, 0.02, '#3d3b43', { ink: 0 });
      }
    };
    // a rough rock wall along x (the caves): a dark backing, boulders heaped against it
    const rockX = (x0, x1, z, dir, h) => {
      Bt.box((x0 + x1) / 2, (h - 2.4) / 2, z - dir * 0.7, x1 - x0, h + 2.4, 0.6, '#36343a', { ink: 0 });
      for (let x = x0 + 0.7; x < x1 - 0.3; x += 1.5 + R() * 1.1) for (let y = 0.3; y < h; y += 1.3 + R() * 0.8) {
        const s = 0.85 + R() * 0.6;
        Bt.ball(x + (R() - 0.5) * 0.5, y, z - dir * (0.35 + R() * 0.2), s * 1.1, s * 0.78, s * 0.62, ['#4a474d', '#423f46', '#504c52', '#3c3940'][Math.floor(R() * 4)], { ink: 0.022, lo: true, ry: (R() - 0.5) * 0.8 });
      }
    };
    // a vault rib across the tunnel (overhead: it fades over you), its feet on the walls' tops (H), rising S to its crown
    const rib = (x, H, S, w = 0.8, c = '#4a4750') => {
      const N = 12, Pt = u => [ZN - 0.3 + u * (ZS - ZN + 0.6), H + S * (1 - Math.pow(2 * u - 1, 2))];
      for (let i = 0; i < N; i++) { const [z0, y0] = Pt(i / N), [z1, y1] = Pt((i + 1) / N); Bo.bar(x, y0, z0, x, y1, z1, 0.62, c, { t2: w, ink: 0.02 }); }
    };
    // a lantern on an iron bracket out from the north wall (lit: its glow, its pool on the floor; dark: grey paper, no light)
    const wallLan = (x, y, lit, k = 'orange', s = 0.85) => {
      const z = ZN + 0.62;
      Bt.bar(x, y + 0.42, ZN + 0.02, x, y + 0.42, z + 0.04, 0.06, '#2c2a30', { ink: 0.008 }).bar(x, y - 0.05, ZN + 0.02, x, y + 0.4, z - 0.25, 0.04, '#2c2a30', { ink: 0.006 });
      if (lit) { const p = hang(Bt, HL, x, y + 0.42, z, 0.1, k, s, { k: 0.7 }); PL.push([x, 0.025, ZN + 2.3, 3.5, k, 0.42]); return p; }
      Bt.box(x, y + 0.36, z, 0.02, 0.12, 0.02, INK, { ink: 0 }).ball(x, y - 0.06, z, 0.26 * s / 0.85, 0.31 * s / 0.85, 0.26 * s / 0.85, '#76716a', { ink: 0.02, lo: true });
      Bt.cyl(x, y + 0.24, z, 0.13, 0.07, '#2f2622', { ink: 0 }).cyl(x, y - 0.36, z, 0.13, 0.07, '#2f2622', { ink: 0 });
      return null;
    };
    pm.rect(XW, XE, ZN - 0.6, ZS + 0.6, '#24262c').rect(XW, XE, 0, ZS, '#2f4f5a');
    // ---- the floor: the towpath's flagstones, its curb along the water, the quay's face down into it (the old water mark on it)
    paving(K.root, [[XW, XG, ZN, 0, 0, 0, '#4b4950']]);
    flags(Bt, XW, XG, ZN, -0.4, 1.9, '#3b3940', 0.004);
    for (let x = XW, i = 0; x < XG - 0.01; x += 8, i++) {
      const x1 = Math.min(XG, x + 8), m = (x + x1) / 2;
      Bt.box(m, 0.05, -0.28, x1 - x, 0.14, 0.56, i % 2 ? '#625f68' : '#68656e', { ink: 0.012 });
      Bt.box(m, (WL - 1.2) / 2, 0.06, x1 - x, 1.2 - WL, 0.12, '#3a383e', { ink: 0 }).box(m, -0.72, 0.13, x1 - x, 0.12, 0.03, '#2a3a36', { ink: 0 });
    }
    K.wat.push([XW - 1, XE + 1, 0, ZS + 0.2], [XL, XE + 1, ZN - 0.2, 0]);
    lineS(XW, -0.12, XG, -0.12, 0.2);
    // ---- the walls: dressed stone along the door room, the sluice hall and the gallery; rough rock in the silt chamber and the gate's cave
    wallX(XW, -50, ZN, 1, 5.6); wallX(-50, -21, ZN, 1, 7.4, '#5a5760', '#54515a'); wallX(-21, 10.2, ZN, 1, 6.4, '#58555e', '#524f58');
    rockX(10.2, 40, ZN, 1, 7.0); rockX(40, XE, ZN, 1, 9.2);
    wallX(XW, -21, ZS, -1, 6.6, '#4e4b53', '#49464e'); wallX(-21, 10.2, ZS, -1, 6.6, '#4c4951', '#47444c');
    rockX(10.2, 40, ZS, -1, 7.4); rockX(40, XE, ZS, -1, 9.6);
    lineS(XW, ZN - 0.15, 10.2, ZN - 0.15, 0.3); lineS(10.2, ZN + 0.5, XG, ZN + 0.5, 0.35);
    // the far wall's old water mark and its moss line (the river once ran this high), its mooring rings
    Bt.box(-29.9, -0.55, ZS - 0.02, 80.2, 0.5, 0.03, '#2c3a35', { ink: 0 }).box(-29.9, -0.2, ZS - 0.025, 80.2, 0.05, 0.03, '#56684e', { ink: 0 });
    for (const x of [-60, -40, -12]) Bt.cyl(x, 0.6, ZS - 0.1, 0.16, 0.04, '#2a2830', { rx: PI / 2, ink: 0.006 });
    // the vault's ribs (each room its own: the door room's low, the sluice hall's high, the gallery's close set and slender)
    for (const x of [-64, -56]) rib(x, 5.6, 1.6, 0.8);
    for (const x of [-46, -38.5, -28.5]) rib(x, 7.4, 2.4, 1.0, '#4c4952');
    for (let x = -17; x < 9; x += 4) rib(x, 6.4, 2.2, 0.5, '#4f4c56');
    // (between the rooms: heavy arches, their piers against the walls)
    for (const [x, H] of [[-50, 5.6], [10.2, 6.4], [40, 7.0]]) {
      rib(x, H, 2.0, 1.6, '#45424b');
      for (const z of [ZN + 0.45, ZS - 0.45]) Bt.box(x, (H - 2.4) / 2, z, 1.7, H + 2.4, 0.9, '#4d4a53', { ink: 0.025 });
      K.S(x, ZN + 0.45, 0.85, 0.45);
    }
    // ---- the west end: the iron door (open since tunnelOpen: its leaf swung in, the dusk outside), the river's arch out to the hill
    {
      const dz = -5, Wd = 1.7, Hd = 2.8, H = 6.2, AZ = 5.7, AR = 5.1, AS = -0.2;
      const top = z => (Math.abs(z - AZ) < AR ? AS + Math.sqrt(AR * AR - (z - AZ) * (z - AZ)) : -3);
      for (const [z0, z1] of [[ZN, dz - Wd / 2], [dz + Wd / 2, AZ - AR]]) Bt.box(XW - 0.4, H / 2 - 0.3, (z0 + z1) / 2, 0.8, H + 0.6, z1 - z0, '#55525a', { ink: 0.02 });
      Bt.box(XW - 0.4, (Hd + H) / 2, dz, 0.8, H - Hd, Wd + 0.02, '#55525a', { ink: 0.02 }).box(XW - 0.4, H / 2 - 0.3, (AZ + AR + ZS) / 2, 0.8, H + 0.6, ZS - AZ - AR, '#55525a', { ink: 0.02 });
      for (let z = AZ - AR; z < AZ + AR - 1e-6; z += 0.6) { const z1 = Math.min(AZ + AR, z + 0.6), b = Math.max(top(z), top(z1)); Bt.box(XW - 0.4, (b + H) / 2, (z + z1) / 2, 0.8, H - b, z1 - z + 0.01, '#55525a', { ink: 0.02 }); }
      for (let i = 0; i <= 12; i++) { const a = PI * i / 12, z = AZ + Math.cos(a) * (AR + 0.3), y = AS + Math.sin(a) * (AR + 0.3); Bt.box(XW + 0.05, y, z, 0.3, 0.6, 0.7, i % 2 ? '#6a6670' : '#625e68', { ink: 0.02, rx: -(a - PI / 2) }); }
      // the frame round the door, the door's leaf (in, against the wall when open), the dusk through the doorway and under the arch
      for (const s of [-1, 1]) Bt.box(XW + 0.12, Hd / 2, dz + s * (Wd / 2 + 0.18), 0.3, Hd, 0.36, '#4a474f', { ink: 0.02 });
      Bt.box(XW + 0.12, Hd + 0.18, dz, 0.3, 0.36, Wd + 0.72, '#4a474f', { ink: 0.02 });
      const leaf = () => {
        Bt.box(0, 0, 0, Wd, Hd, 0.12, '#3d4a48', { ink: 0.02 });
        for (const y of [-1.0, 0, 1.0]) Bt.box(0, y, 0.07, Wd + 0.02, 0.14, 0.03, '#2c3533', { ink: 0 });
        Bt.box(Wd / 2 - 0.25, -0.05, 0.1, 0.2, 0.32, 0.06, '#8a7a4a', { ink: 0.01 });
      };
      if (open) {
        const a = 1.25, hx = XW + 0.1, hz = dz - Wd / 2, ex = hx + Math.sin(a) * Wd, ez = hz + Math.cos(a) * Wd, ry = Math.atan2(-(ez - hz), ex - hx);
        Bt.at((hx + ex) / 2, Hd / 2, (hz + ez) / 2, ry, leaf); K.S((hx + ex) / 2, (hz + ez) / 2, Wd / 2, 0.1, ry);
        PL.push([XW + 1.6, 0.025, dz, 1.9, '#9a86c8', 0.42]);
      } else { Bt.at(XW + 0.06, Hd / 2, dz, -PI / 2, leaf); }
      const dt = TK.canvasTex(16, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1a33'); g.addColorStop(0.4, '#40375e'); g.addColorStop(0.72, '#76597a'); g.addColorStop(1, '#a06e70'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      const dusk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dt, fog: false }));
      dusk.scale.set(ZS - ZN, H + 4, 1); dusk.position.set(XW - 1.0, (H - 4) / 2, 0); dusk.rotation.y = PI / 2; K.root.add(dusk);
      PL.push([XW + 2.2, WL + 0.02, AZ, 4.2, '#7a6aa8', 0.38]);
      lineS(XW + 0.2, ZN, XW + 0.2, 0, 0.3);
    }
    // a board on the north wall (its plank behind), readable once the town's text has its card
    const wallBoard = (k, x, y, w = 1.3, h = 0.52) => {
      Bt.box(x, y, ZN + 0.035, w + 0.12, h + 0.1, 0.06, '#3e2a22', { ink: 0.02 });
      K.board(k, x, y, ZN + 0.075, 0, w, h, { bg: '#3e2a22', fg: '#ffe6b0', px: 256 });
      if (hasCard(k)) K.read(k, x, ZN + 1.9);
    };
    // ---- 1. the door room: the first lantern, bollards and a rope on the curb, crates and a barrel by the wall, the boat hooks
    wallLan(-61, 2.9, true);
    wallBoard('tdoor', -57.5, 2.5);
    for (const x of [-64.5, -53.5]) { Bt.cyl(x, 0.36, -0.75, 0.17, 0.72, '#3a3836', { ink: 0.015 }).ball(x, 0.74, -0.75, 0.19, 0.1, 0.19, '#46433f', { ink: 0.01 }); K.C(x, -0.75, 0.24); }
    Bt.cyl(-62.6, 0.07, -1.5, 0.36, 0.12, '#8a7a5a', { ink: 0.01 }).cyl(-62.6, 0.14, -1.5, 0.16, 0.04, '#4b4950', { ink: 0 }).bar(-64.5, 0.55, -0.75, -64.8, WL + 0.1, 0.7, 0.04, '#8a7a5a', { ink: 0 });
    [[-67.6, 0.45, -10.5, 0.9], [-66.6, 0.45, -10.4, 0.9], [-67.1, 1.33, -10.5, 0.85], [-65.5, 0.35, -9.5, 0.7]].forEach(([x, y, z, s], i) => Bt.box(x, y, z, s, s, s, i % 2 ? '#7a5c3e' : '#6b4f36', { ink: 0.015, ry: i * 0.12 }));
    K.S(-66.7, -10.2, 1.5, 0.75);
    Bt.cyl(-52.4, 0.45, -10.6, 0.36, 0.9, '#6b4a32', { ink: 0.015 }).cyl(-52.4, 0.2, -10.6, 0.37, 0.06, '#2c2a30', { ink: 0 }).cyl(-52.4, 0.7, -10.6, 0.37, 0.06, '#2c2a30', { ink: 0 }); K.C(-52.4, -10.6, 0.4);
    for (const x of [-55.2, -54.6]) Bt.bar(x, 0.2, ZN + 0.12, x + 0.1, 3.0, ZN + 0.12, 0.05, '#8a6a4a', { ink: 0.006 }).box(x + 0.12, 3.05, ZN + 0.12, 0.05, 0.22, 0.05, '#4a4850', { ink: 0 });
    pm.rect(-69.6, -50, ZN, 0, '#5a5760');
    // ---- 2. the sluice hall: tall, the levers on the north wall (yellow, blue, red, each under its painted square), the rods from them to
    // the inner sluice gate at its east end (shut, a solid, until tSluice; then raised into its frame), its winch and chains
    wallLan(-44, 3.2, true); wallLan(-27, 3.2, true); wallLan(-34, 4.3, true, 'gold', 0.8);
    wallBoard('tsluice', -47, 2.6);
    {
      const LV = [['#e8c23a', '#b8922a'], ['#3f78c8', '#2c5592'], ['#d0442e', '#9a2f20']], pz = ZN + 0.45, py = 0.66;
      Bt.box(-34, 0.06, pz + 0.1, 4.6, 0.12, 1.3, '#3f3d45', { ink: 0.01 });
      LV.forEach(([c, cd], i) => {
        const x = -35.5 + i * 1.5, a = sluice ? 1.15 : -0.25, ex = 0, ey = Math.cos(a) * 1.2, ez = Math.sin(a) * 1.2;
        Bt.box(x, 0.33, pz, 0.52, 0.62, 0.62, '#3a3840', { ink: 0.02 }).box(x, 0.33, pz + 0.32, 0.36, 0.36, 0.02, c, { ink: 0.006 });
        Bt.cyl(x, py, pz, 0.09, 0.62, '#2c2a30', { rz: PI / 2, ink: 0.008 });
        Bt.bar(x + ex, py, pz, x + ex, py + ey * 0.5, pz + ez * 0.5, 0.11, '#4a4850', { ink: 0.01 }).bar(x + ex, py + ey * 0.5, pz + ez * 0.5, x + ex, py + ey, pz + ez, 0.12, c, { ink: 0.012 });
        Bt.ball(x, py + ey * 1.04, pz + ez * 1.04, 0.17, 0.17, 0.17, c, { ink: 0.014 });
        Bt.box(x, 2.3, ZN + 0.02, 0.62, 0.62, 0.03, c, { ink: 0.01 }).box(x, 2.3, ZN + 0.04, 0.42, 0.42, 0.02, cd, { ink: 0 });
        Bt.bar(x, 0.66, ZN + 0.12, x, 3.32, ZN + 0.12, 0.05, '#2c2a30', { ink: 0.005 });
      });
      K.S(-34, pz, 2.4, 0.4);
      Bt.box(-28.2, 3.36, ZN + 0.12, 15.0, 0.06, 0.06, '#2c2a30', { ink: 0.005 });
      for (let x = -35; x < -21.5; x += 2.2) Bt.box(x, 3.36, ZN + 0.07, 0.1, 0.22, 0.12, '#2c2a30', { ink: 0 });
      // the inner sluice gate: its piers, the lintel and the winch (overhead), the timber gate (iron bands, rivets) shut or raised
      const GX = -21, GZ0 = ZN + 1.2, GZ1 = ZS - 1.2, HP = 5.4, y0 = sluice ? 3.0 : WL - 0.6;
      for (const z of [ZN + 0.6, ZS - 0.6]) Bt.box(GX, 2.5, z, 1.7, 9.8, 1.2, '#4b4851', { ink: 0.025 }).box(GX - 0.5, 2.5, z + (z < 0 ? 0.62 : -0.62), 0.14, 9.8, 0.06, '#2c2a30', { ink: 0 }).box(GX + 0.5, 2.5, z + (z < 0 ? 0.62 : -0.62), 0.14, 9.8, 0.06, '#2c2a30', { ink: 0 });
      K.S(GX, ZN + 0.6, 0.85, 0.6);
      Bo.box(GX, 7.75, 0, 1.8, 1.1, ZS - ZN, '#46434c', { ink: 0.025 });
      for (const z of [-6, 6]) Bo.cyl(GX, 8.7, z, 0.5, 1.4, '#3a3036', { rx: PI / 2, ink: 0.015 }).box(GX, 8.25, z, 0.5, 0.5, 0.3, '#2c2a30', { ink: 0.01 });
      const panel = B2 => {
        const yc = y0 + HP / 2, Wp = GZ1 - GZ0;
        B2.box(GX, yc, 0, 0.42, HP, Wp, '#5e4630', { ink: 0.025 });
        for (let z = GZ0 + 0.85; z < GZ1 - 0.2; z += 0.85) for (const s of [-1, 1]) B2.box(GX + s * 0.215, yc, z, 0.02, HP, 0.04, '#463424', { ink: 0 });
        for (const h of [0.5, HP / 2, HP - 0.5]) for (const s of [-1, 1]) {
          B2.box(GX + s * 0.23, y0 + h, 0, 0.04, 0.2, Wp, '#2c2a30', { ink: 0 });
          for (let z = GZ0 + 0.4; z < GZ1; z += 1.2) B2.ball(GX + s * 0.255, y0 + h, z, 0.04, 0.04, 0.04, '#6a7270', { ink: 0 });
        }
        for (const z of [-6, 6]) B2.bar(GX, y0 + HP, z, GX, 8.25, z, 0.07, '#2c2a30', { ink: 0.006 });
      };
      panel(sluice ? Bo : Bt);
      if (!sluice) K.S(GX, (GZ0 + 0) / 2, 0.3, -GZ0 / 2);
      Bt.bar(GX - 1.1, 0.05, ZN + 0.3, GX - 1.1, 6.6, ZN + 0.3, 0.06, '#6b4f36', { ink: 0.006 }).bar(GX - 1.1, 0.05, ZN + 0.8, GX - 1.1, 6.6, ZN + 0.8, 0.06, '#6b4f36', { ink: 0.006 });
      for (let y = 0.4; y < 6.6; y += 0.4) Bt.box(GX - 1.1, y, ZN + 0.55, 0.05, 0.05, 0.5, '#6b4f36', { ink: 0 });
      K.S(GX - 1.1, ZN + 0.55, 0.12, 0.3);
      pm.rect(-50, GX, ZN, 0, '#5a5760').rect(-36.2, -31.8, ZN, ZN + 0.9, '#e8c23a', true);
      if (!sluice) pm.rect(GX - 0.3, GX + 0.3, GZ0, ZS - 1.2, '#6b4f36', true);
    }
    // ---- 3. the echo gallery: slender ribs close set, a colonnade along the water, a dark arched niche between each pair of ribs (old jars,
    // a little stone carp in one); the three lantern posts (lamp1…3, in front of their niches: dark until tLamps); at its far end the
    // iron grille across the tunnel, its gate locked (a solid) until tGrille, then swung open
    wallBoard('tgallery', -18.9, 3.2);
    for (let x = -17; x < 9; x += 4) {
      Bt.box(x, 0.12, -0.8, 0.86, 0.24, 0.86, '#5e5b64', { ink: 0.015 }).cyl(x, 3.2, -0.8, 0.3, 6.2, '#6a6670', { ink: 0.02 }).box(x, 6.3, -0.8, 0.8, 0.22, 0.8, '#5e5b64', { ink: 0.015 });
      K.C(x, -0.8, 0.42);
    }
    Bo.box(-5, 6.52, -0.8, 24.8, 0.42, 0.55, '#57545d', { ink: 0.015 });
    for (let x = -15; x < 9; x += 4) {
      const y0 = 0.62, h = 2.4;
      Bt.box(x, y0 + h / 2, ZN + 0.012, 1.8, h, 0.02, '#17171c', { ink: 0 }).cyl(x, y0 + h, ZN + 0.012, 0.9, 0.02, '#17171c', { rx: PI / 2, ink: 0 });
      for (const s of [-1, 1]) Bt.box(x + s * 1.05, y0 + h / 2 - 0.3, ZN + 0.08, 0.26, h + 0.6, 0.16, '#68646e', { ink: 0.012 });
      for (let i = 0; i <= 6; i++) { const a = PI * i / 6; Bt.box(x + Math.cos(a) * 1.02, y0 + h + Math.sin(a) * 1.02, ZN + 0.08, 0.34, 0.24, 0.16, '#68646e', { ink: 0.01, rz: a - PI / 2 }); }
      Bt.box(x, y0 - 0.06, ZN + 0.14, 2.2, 0.12, 0.28, '#6e6a74', { ink: 0.01 });
      const kind = Math.round((x + 15) / 4) % 3;
      if (kind === 0) Bt.cyl(x - 0.35, y0 + 0.3, ZN + 0.2, 0.2, 0.6, '#8a5a3c', { ink: 0.012 }).cyl(x - 0.35, y0 + 0.63, ZN + 0.2, 0.12, 0.08, '#7a4e34', { ink: 0.008 });
      else if (kind === 1) Bt.at(x, y0 + 0.36, ZN + 0.24, 0, () => { Bt.ball(0, 0, 0, 0.34, 0.16, 0.12, '#8d8880', { ink: 0.012 }); Bt.box(-0.38, 0.06, 0, 0.16, 0.2, 0.04, '#8d8880', { rz: 0.5, ink: 0.008 }); Bt.ball(0.2, 0.05, 0.11, 0.03, 0.03, 0.02, INK, { ink: 0 }); });
      else Bt.cyl(x + 0.3, y0 + 0.22, ZN + 0.2, 0.15, 0.44, '#6a7a6a', { ink: 0.01 }).cyl(x - 0.15, y0 + 0.16, ZN + 0.22, 0.12, 0.32, '#7a6a5a', { ink: 0.01 });
    }
    [-15, -7, 1].forEach((x, i) => {
      const z = -10.2;
      Bt.box(x, 0.12, z, 0.62, 0.24, 0.62, '#5e5b64', { ink: 0.015 }).box(x, 1.0, z, 0.36, 1.6, 0.36, '#6e6a74', { ink: 0.02 }).box(x, 1.84, z, 0.56, 0.08, 0.56, '#5e5b64', { ink: 0.015 });
      Bt.box(x, 2.12, z, 0.32, 0.42, 0.32, lamps ? LC.gold : '#6e6a64', { glow: lamps, ink: 0 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) Bt.box(x + a * 0.19, 2.12, z + b * 0.19, 0.05, 0.48, 0.05, '#2c2a30', { ink: 0.005 });
      Bt.pyr(x, 2.36, z, 0.6, 0.3, 0.6, '#2c2a30', { ink: 0.012 }).ball(x, 2.7, z, 0.06, 0.07, 0.06, '#2c2a30', { ink: 0 });
      if (lamps) { HL.push([x, 2.12, z, LC.gold, 0.6]); PL.push([x, 0.025, z + 1.1, 3.6, 'gold', 0.5]); }
      K.S(x, z, 0.32, 0.32);
      pm.circ(x, z, 0.5, lamps ? '#ffd166' : '#6e6a64', true);
    });
    {
      const GX = 10.2, D0 = -6.2, D1 = -3.8, top = 3.6;
      for (let z = ZN + 1.0; z < ZS - 0.9; z += 0.3) { if (z > D0 - 0.05 && z < D1 + 0.05) continue; const b = z < 0 ? 0 : WL - 0.4; Bt.box(GX, (top + b) / 2, z, 0.06, top - b, 0.06, '#2e2c32', { ink: 0.006 }); }
      for (const y of [0.45, 1.8, 3.2]) { Bt.box(GX, y, (ZN + 0.9 + D0) / 2, 0.09, 0.1, D0 - ZN - 0.9, '#2e2c32', { ink: 0.006 }); Bt.box(GX, y, (D1 + ZS - 0.9) / 2, 0.09, 0.1, ZS - 0.9 - D1, '#2e2c32', { ink: 0.006 }); }
      Bt.box(GX, top + 0.3, 0, 0.9, 0.6, ZS - ZN, '#4f4c56', { ink: 0.02 });
      for (const z of [D0 - 0.08, D1 + 0.08]) Bt.box(GX, top / 2, z, 0.16, top, 0.16, '#2e2c32', { ink: 0.008 });
      const door = () => {
        for (let u = 0.15; u < D1 - D0 - 0.1; u += 0.3) Bt.box(u - (D1 - D0) / 2, 1.6, 0, 0.06, 3.1, 0.06, '#2e2c32', { ink: 0.006 });
        for (const y of [0.35, 1.6, 2.9]) Bt.box(0, y, 0, D1 - D0, 0.1, 0.09, '#2e2c32', { ink: 0.006 });
        Bt.box((D1 - D0) / 2 - 0.18, 1.3, 0.1, 0.2, 0.26, 0.12, '#b8922a', { ink: 0.01 }).cyl((D1 - D0) / 2 - 0.18, 1.5, 0.1, 0.07, 0.03, '#8a7a4a', { rx: PI / 2, ink: 0 });
      };
      if (!grilleOpen) { Bt.at(GX, 0, (D0 + D1) / 2, -PI / 2, door); K.S(GX, (D0 + D1) / 2, 0.15, (D1 - D0) / 2); }
      else { const a = 1.7, W = D1 - D0, ex = GX - Math.sin(a) * W, ez = D0 + Math.cos(a) * W, ry = Math.atan2(-(ez - D0), ex - GX); Bt.at((GX + ex) / 2, 0, (D0 + ez) / 2, ry, door); K.S((GX + ex) / 2, (D0 + ez) / 2, W / 2, 0.1, ry); }
      lineS(GX, ZN + 0.9, GX, D0, 0.15); lineS(GX, D1, GX, 0, 0.15);
      pm.rect(GX - 31.2, GX, ZN, 0, '#57545d').rect(GX - 0.2, GX + 0.2, ZN, grilleOpen ? D0 : 0, '#2e2c32').rect(GX - 0.2, GX + 0.2, D1, 0, '#2e2c32');
    }
    // a lantern on a pole (the caves: their rock walls take no bracket), lit or dark; a board on a post
    const poleLan = (x, z, lit, k = 'orange') => {
      Bt.box(x, 0.1, z, 0.36, 0.2, 0.36, '#4a474f', { ink: 0.015 }).cyl(x, 1.65, z, 0.065, 3.3, '#3a3036', { ink: 0.015 }).bar(x, 3.18, z, x, 3.18, z + 0.62, 0.05, '#3a3036', { ink: 0.008 });
      K.C(x, z, 0.2);
      if (lit) { hang(Bt, HL, x, 3.16, z + 0.62, 0.1, k, 0.8, { k: 0.7 }); PL.push([x, 0.025, z + 1.6, 3.6, k, 0.42]); return; }
      Bt.box(x, 3.1, z + 0.62, 0.02, 0.12, 0.02, INK, { ink: 0 }).ball(x, 2.7, z + 0.62, 0.25, 0.29, 0.25, '#76716a', { ink: 0.02, lo: true });
    };
    const postBoard = (k, x, z) => {
      Bt.cyl(x, 1.0, z, 0.07, 2.0, WOODD, { ink: 0.015 }).box(x, 1.72, z, 1.42, 0.58, 0.08, '#3e2a22', { ink: 0.02 });
      K.board(k, x, 1.72, z + 0.05, 0, 1.3, 0.5, { bg: '#3e2a22', fg: '#ffe6b0', px: 256 }); K.C(x, z, 0.14);
      if (hasCard(k)) K.read(k, x, z + 1.6);
    };
    // ---- 4. the silt chamber: a rock cave, roots hanging from the dark; until tSilt the mound across the towpath (a solid), the brown haze,
    // the mud underfoot and the water thick with silt, the old boat stuck fast; then the mound gone (pale sand where the clumps settled),
    // the air clear, the boat afloat
    postBoard('tsilt', 12.6, ZN + 1.1);
    poleLan(14.6, ZN + 1.0, true); poleLan(33.6, ZN + 1.0, calm);
    { const RR = rng(97); for (let i = 0; i < 18; i++) { const x = 11 + RR() * 28.5, z = ZN + 0.8 + RR() * 21.5, L = 0.8 + RR() * 2.2; Bo.bar(x, 7.4, z, x + (RR() - 0.5) * 0.3, 7.4 - L, z + (RR() - 0.5) * 0.3, 0.06, '#3a2e26', { ink: 0.004 }); } }
    oldBoat(K, 17.4, 3.1, 0.12, { float: calm, y: calm ? WL : WL - 0.3, tilt: 0.17, roof: false });
    if (!calm) {
      const RS = rng(91);
      Bt.ball(24.5, 0, -4.6, 4.0, 2.2, 7.0, '#4a4436', { ink: 0.03 });
      for (let i = 0; i < 14; i++) {
        const a = RS() * TAU2, rr = Math.sqrt(RS()) * 0.8, x = 24.5 + Math.cos(a) * rr * 3.6, z = -4.6 + Math.sin(a) * rr * 6.3, hgt = 2.2 * Math.sqrt(Math.max(0, 1 - rr * rr)), s = 0.6 + RS() * 0.7;
        Bt.ball(x, hgt - 0.12, z, s * 1.2, s * 0.42, s, ['#4f4839', '#3f3a30', '#5a5040', '#3c4c4b'][i % 4], { ink: 0.015, lo: true, ry: RS() * PI });
      }
      for (let i = 0; i < 6; i++) Bt.ball(21.5 + RS() * 6.5, WL + 0.04, 1.2 + RS() * 3.0, 1.3 + RS(), 0.22, 0.9 + RS() * 0.6, '#4a4436', { ink: 0.012, lo: true });
      for (const [x, z, r] of [[19.8, -8.2, 1.1], [20.2, -2.6, 0.8], [29.2, -6.8, 1.0]]) Bt.cyl(x, 0.014, z, r, 0.01, '#2e2a24', { ink: 0 });
      for (const [x, z] of [[15.2, 2.1], [19.6, 2.3], [16.2, 4.2], [19.0, 4.0]]) Bt.ball(x, WL + 0.05, z, 0.9, 0.22, 0.6, '#4a4436', { ink: 0.015, lo: true });
      Bt.box(25.1, 0.008, ZN / 2, 29.8, 0.012, -ZN, '#47402f', { ink: 0 });
      K.S(24.5, (ZN + 0.6) / 2, 3.7, -(ZN + 0.6) / 2 + 0.1);
      haze(K.root, [[14, 1.6, -6, 8, '#6b5a3c', 0.2], [19, 2.4, -2, 9, '#6b5a3c', 0.22], [24, 1.8, -7, 10, '#5e4f36', 0.26], [29, 2.6, -3, 9, '#6b5a3c', 0.2], [34, 1.7, -8, 8, '#6b5a3c', 0.18], [38, 2.4, 2, 8, '#5e4f36', 0.18], [22, 2.0, 5, 9, '#5e4f36', 0.2], [31, 1.8, 6, 9, '#6b5a3c', 0.18]]);
      const film = new THREE.Mesh(new THREE.PlaneGeometry(29.8, ZS), new THREE.MeshBasicMaterial({ color: '#5a4a32', transparent: true, opacity: 0.55, depthWrite: false }));
      film.rotation.x = -PI / 2; film.position.set(25.1, WL + 0.02, ZS / 2); film.renderOrder = 1; K.root.add(film);
      pm.rect(10.2, 40, ZN, 0, '#4f4636').circ(24.5, -5, 4.2, '#5e5240', true);
    } else {
      for (const [x, z, s] of [[19, -10.3, 1], [22.5, -9.8, 0.8], [25.5, -10.4, 1.1], [29, -10.1, 0.9], [32, -10.5, 0.8], [23.8, -6.0, 0.7], [27.2, -3.2, 0.6]]) Bt.ball(x, 0.05, z, 0.55 * s, 0.2 * s, 0.45 * s, '#cdbf98', { ink: 0.01, lo: true });
      pm.rect(10.2, 40, ZN, 0, '#56535c');
    }
    // ---- 5. the Dragon Gate: the cave's end, the great gate of carved stone across the water (its piers, the lintel and its eave, carp
    // leaping up the piers toward the dragon along the lintel, the gate's name), its sluice (shut and jammed; half raised once riverUp),
    // the big iron wheel on the north pier. Until tCarp the murk turns slowly in front of it (a whirl on the water, a dark pool over the
    // towpath, a gold glint of the carp inside, a solid between the gate's spot and the wheel); then clear water, the gate's lanterns lit,
    // light falling into the cave lake behind it and the carp circling there
    poleLan(44.2, ZN + 1.0, true);
    const parts = { murk: null, glint: null, carp: null, panel: null, wheel: null };
    {
      const GC = (XG + XL) / 2, OZ0 = 0, OZ1 = 9.0, LY = 5.6, TOP = 8.4, STN = '#7d776d', STL = '#9a948a', GLD = '#c9a24a';
      Bt.box(GC, (TOP - 2.4) / 2, ZN / 2, XL - XG, TOP + 2.4, -ZN, STN, { ink: 0.03 }).box(GC, (TOP - 2.4) / 2, (OZ1 + ZS) / 2, XL - XG, TOP + 2.4, ZS - OZ1, STN, { ink: 0.03 });
      Bt.box(GC, (LY + TOP) / 2, (OZ0 + OZ1) / 2, XL - XG, TOP - LY, OZ1 - OZ0, '#77716a', { ink: 0.03 });
      Bt.box(XG - 0.15, 0.2, ZN / 2, 0.3, 0.4, -ZN, STL, { ink: 0.015 }).box(XG - 0.12, TOP - 0.25, 0, 0.26, 0.5, ZS - ZN, STL, { ink: 0.015 });
      for (const z of [OZ0 + 0.35, OZ1 - 0.35]) Bt.box(XG - 0.1, LY - 0.3, z, 0.3, 0.7, 0.7, STL, { ink: 0.015, rx: PI / 4 });
      Bo.box(GC, TOP + 0.2, 0, XL - XG + 1.0, 0.4, ZS - ZN + 1.0, '#5a5560', { ink: 0.02 }).roof(GC, TOP + 0.4, 0, ZS - ZN + 1.4, 1.5, XL - XG + 1.6, ROOF, { ry: PI / 2, ink: 0.04 });
      K.S(GC, ZN / 2, (XL - XG) / 2, -ZN / 2);
      // (the carp leaping up the piers, head up: one on each, carved in the paler stone, a trace of their gold)
      const reliefCarp = (z, y, s) => Bt.at(XG - 0.08, y, z, 0, () => {
        Bt.ball(0, 0, 0, 0.12, 1.0 * s, 0.42 * s, STL, { ink: 0.02 }).ball(-0.03, 0.05, 0, 0.1, 0.62 * s, 0.24 * s, '#b0a898', { ink: 0 });
        for (const sd of [-1, 1]) Bt.box(0, -1.18 * s, sd * 0.24 * s, 0.1, 0.5 * s, 0.24 * s, STL, { rx: sd * 0.6, ink: 0.015 });
        Bt.box(0, 0.05, -0.46 * s, 0.08, 0.7 * s, 0.22 * s, STL, { rx: 0.15, ink: 0.012 });
        Bt.ball(-0.1, 0.72 * s, 0.14 * s, 0.04, 0.07 * s, 0.07 * s, INK, { ink: 0 });
        Bt.ball(0.05, 0, 0, 0.06, 1.07 * s, 0.47 * s, GLD, { ink: 0 });
        for (let k = 0; k < 4; k++) for (const sd of [-1, 0, 1]) Bt.ball(-0.11, 0.42 * s - k * 0.26 * s - Math.abs(sd) * 0.1 * s, sd * 0.17 * s, 0.02, 0.05 * s, 0.07 * s, GLD, { ink: 0 });
        for (const sd of [-1, 1]) Bt.bar(-0.05, 0.86 * s, sd * 0.1 * s, -0.05, 1.3 * s, sd * 0.42 * s, 0.035, GLD, { ink: 0.004 });
      });
      for (let y = 0.8, r = 0; y < TOP - 0.6; y += 0.8, r++) for (const [z0, z1] of [[ZN, 0], [OZ1, ZS]]) {
        Bt.box(XG - 0.006, y, (z0 + z1) / 2, 0.02, 0.04, z1 - z0, '#5f5a54', { ink: 0 });
        for (let z = z0 + 0.7 + (r % 2) * 0.7; z < z1 - 0.2; z += 1.4) Bt.box(XG - 0.006, y - 0.4, z, 0.02, 0.76, 0.04, '#5f5a54', { ink: 0 });
      }
      reliefCarp(-4.2, 4.2, 1.35); reliefCarp(10.2, 4.0, 0.85);
      // (the dragon along the lintel: its body in waves, the head at the north end, the gate's name under it)
      for (let i = 0; i < 18; i++) { const z0 = 8.2 - i * 0.46, z1 = z0 - 0.46, y0 = 7.55 + Math.sin(i * 0.9) * 0.28, y1 = 7.55 + Math.sin((i + 1) * 0.9) * 0.28; Bt.bar(XG - 0.12, y0, z0, XG - 0.12, y1, z1, 0.2 - i * 0.004, i % 2 ? GLD : '#b8923e', { t2: 0.1, ink: 0.008 }); }
      Bt.at(XG - 0.14, 7.6, 0.0, 0, () => { Bt.box(0, 0, -0.1, 0.12, 0.34, 0.5, GLD, { ink: 0.012 }).box(0, -0.12, -0.42, 0.1, 0.12, 0.34, '#b8923e', { rx: -0.3, ink: 0.008 }); for (const s of [-1, 1]) Bt.bar(0, 0.14, 0.05, 0, 0.42, 0.28 + s * 0.1, 0.035, GLD, { ink: 0.004 }); Bt.ball(-0.05, 0.08, -0.22, 0.04, 0.05, 0.05, INK, { ink: 0 }); });
      Bt.box(XG - 0.06, 6.45, 4.5, 0.08, 0.78, 1.9, '#3e2a22', { ink: 0.02 });
      K.board('tgate', XG - 0.11, 6.45, 4.5, -PI / 2, 1.7, 0.66, { bg: '#3e2a22', fg: '#ffd88a', px: 256 });
      if (hasCard('tgate')) K.read('tgate', 51.5, -1.4);
      // (the gate's lanterns, lit once the carp is free; their light on the water)
      for (const z of [-1.0, 10.0]) {
        Bt.bar(XG - 0.02, 4.9, z, XG - 0.7, 4.9, z, 0.06, '#2c2a30', { ink: 0.008 });
        if (free) { hang(Bt, HL, XG - 0.7, 4.88, z, 0.12, 'gold', 0.95, { k: 0.75 }); PL.push([XG - 1.6, z < 0 ? 0.025 : WL + 0.02, z, 3.2, 'gold', 0.45]); K.SH.push([XG - 0.9, z < 0 ? 0.3 : z, 'gold', -1, 0, 4.5]); }
        else Bt.ball(XG - 0.7, 4.38, z, 0.26, 0.31, 0.26, '#76716a', { ink: 0.02, lo: true }).box(XG - 0.7, 4.8, z, 0.02, 0.14, 0.02, INK, { ink: 0 });
      }
      // the sluice in the opening (its own group: panel.position.y raises it), dark timber, iron, the carp's gold mark in the middle; shut,
      // jammed with its top 1.2 m over the water (the carp leaps it); half raised once riverUp
      {
        const g = new THREE.Group(), Bp = Batch(), HPn = 5.4, W = OZ1 - OZ0 - 0.4;
        Bp.box(0, HPn / 2, 0, 0.44, HPn, W, '#4a3828', { ink: 0.025 });
        for (let z = -W / 2 + 0.75; z < W / 2 - 0.2; z += 0.75) Bp.box(-0.225, HPn / 2, z, 0.02, HPn, 0.04, '#352819', { ink: 0 });
        for (const h of [0.4, HPn / 2, HPn - 0.4]) { Bp.box(-0.24, h, 0, 0.04, 0.22, W, '#2c2a30', { ink: 0 }); for (let z = -W / 2 + 0.3; z < W / 2; z += 0.9) Bp.ball(-0.265, h, z, 0.045, 0.045, 0.045, '#6a7270', { ink: 0 }); }
        Bp.at(-0.26, HPn * 0.62, 0, 0, () => { Bp.cyl(0, 0, 0, 0.7, 0.03, '#2c2a30', { rz: PI / 2, ink: 0 }); Bp.ball(-0.02, 0.05, 0, 0.04, 0.42, 0.2, GLD, { ink: 0.006 }); Bp.box(-0.02, -0.42, 0, 0.03, 0.22, 0.3, GLD, { ink: 0 }); });
        Bp.build(g, { shadow: true });
        g.position.set(GC, up ? WL + 1.8 : WL + 1.2 - HPn, (OZ0 + OZ1) / 2); K.root.add(g); parts.panel = g;
      }
      // the wheel (its own group: turn rotation.x), on its axle out of the north pier; the gear box behind it, the chain up into the lintel
      {
        const g = new THREE.Group(), Bw = Batch(), RW = 1.05;
        for (let i = 0; i < 16; i++) { const a0 = i / 16 * TAU2, a1 = (i + 1) / 16 * TAU2; Bw.bar(0, Math.sin(a0) * RW, Math.cos(a0) * RW, 0, Math.sin(a1) * RW, Math.cos(a1) * RW, 0.12, '#3a3a40', { t2: 0.1, ink: 0.01 }); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2; Bw.bar(0, 0, 0, 0, Math.sin(a) * RW, Math.cos(a) * RW, 0.07, '#44444a', { ink: 0.008 }); }
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU2 + PI / 4; Bw.cyl(-0.18, Math.sin(a) * RW, Math.cos(a) * RW, 0.05, 0.36, '#6b4f36', { rz: PI / 2, ink: 0.008 }); }
        Bw.cyl(0, 0, 0, 0.2, 0.26, '#2c2a30', { rz: PI / 2, ink: 0.012 }).cyl(0.2, 0, 0, 0.09, 0.4, '#2c2a30', { rz: PI / 2, ink: 0.008 }).ball(-0.15, 0, 0, 0.08, 0.08, 0.08, '#8a7a4a', { ink: 0 });
        Bw.build(g, { shadow: true });
        g.position.set(XG - 0.42, 2.1, -9.0); K.root.add(g); parts.wheel = g;
        Bt.box(XG - 0.1, 2.1, -9.0, 0.22, 0.9, 0.9, '#2c2a30', { ink: 0.015 }).bar(XG - 0.12, 2.5, -8.75, XG - 0.12, TOP - 0.5, -8.75, 0.06, '#2c2a30', { ink: 0.005 });
        K.S(XG - 0.4, -9.0, 0.3, 1.1);
      }
      // until the carp is free: the murk (one group: the whirl on the water, its dark pool over the towpath, the dark haze), the glint
      if (!free) {
        const mt = TK.canvasTex(256, 256, (c, w, h) => {
          const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(12,9,7,0.92)'); gr.addColorStop(0.55, 'rgba(24,18,13,0.6)'); gr.addColorStop(1, 'rgba(24,18,13,0)');
          c.fillStyle = gr; c.fillRect(0, 0, w, h); c.lineCap = 'round';
          for (let k = 0; k < 4; k++) for (let i = 0; i < 40; i++) { const t0 = i / 40, t1 = (i + 1) / 40, A = r => k * PI / 2 + r * 5.2; c.strokeStyle = `rgba(8,6,5,${0.55 * (1 - t0 * 0.75)})`; c.lineWidth = 3 + 16 * t0; c.beginPath(); c.moveTo(w / 2 + Math.cos(A(t0)) * t0 * w * 0.47, h / 2 + Math.sin(A(t0)) * t0 * h * 0.47); c.lineTo(w / 2 + Math.cos(A(t1)) * t1 * w * 0.47, h / 2 + Math.sin(A(t1)) * t1 * h * 0.47); c.stroke(); }
        });
        const disc = (x, y, z, r, sp) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: mt, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.renderOrder = 2; m.userData.sp = sp; return m; };
        const G2 = new THREE.Group(), d1 = disc(54.4, WL + 0.05, 4.4, 4.8, 0.32), d2 = disc(54.2, 0.035, -5.4, 3.8, -0.22); G2.add(d1, d2);
        haze(G2, [[53.4, 1.0, -8.6, 5.0, '#0c0907', 0.6], [54.6, 2.0, -5.2, 5.6, '#0c0907', 0.62], [53.8, 1.2, -1.6, 5.0, '#0c0907', 0.58], [55.2, 1.6, 3.2, 6.4, '#0c0907', 0.55], [54.2, 1.4, 7.4, 5.4, '#0c0907', 0.5], [54.0, 3.2, -6.0, 6.0, '#0c0907', 0.4]]);
        K.root.add(G2); parts.murk = G2;
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: '#ffcf6a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        gl.scale.set(1.6, 1.6, 1); gl.renderOrder = 5; K.root.add(gl); parts.glint = gl;
        K.anims.push((dt, t) => {
          d1.rotation.z += dt * d1.userData.sp; d2.rotation.z += dt * d2.userData.sp;
          const a = t * 0.55, p = 0.5 + 0.5 * Math.sin(t * 2.3) * Math.sin(t * 0.7 + 1);
          gl.position.set(54.6 + Math.cos(a) * 1.3, wl + 0.4 + p * 0.25, 4.4 + Math.sin(a) * 1.3); gl.material.opacity = 0.25 + 0.7 * p;
        });
        K.S(54.0, (ZN + 0.6) / 2, 0.9, -(ZN + 0.6) / 2 + 0.05);
        pm.circ(54.4, 4.4, 4.8, '#2a2420').circ(54.2, -5.4, 3.8, '#2a2420');
      } else {
        // (the carp circling in the cave lake, light falling on it from a crack above)
        const C = carp({ s: 0.78 }), cx = 65.7, cz = 0.6, r = 3.0;
        K.root.add(C.root); parts.carp = C;
        K.anims.push((dt, t) => { const a = t * 0.3; C.root.position.set(cx + Math.cos(a) * r, wl + 0.05, cz + Math.sin(a) * r); C.root.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); C.anim(dt, t); });
        PL.push([cx, WL + 0.03, cz, 6.0, '#bfe3ee', 0.32]);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.4, 14, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#8fb8c8', transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
        shaft.position.set(cx, WL + 7, cz); shaft.renderOrder = 3; K.root.add(shaft);
        pm.circ(cx, cz, 1.0, '#e0894a', true);
      }
      // the cave's far wall behind the lake
      Bt.box(XE + 0.6, 3.4, 0, 1.0, 12, ZS - ZN + 1, '#36343a', { ink: 0 });
      for (let z = ZN + 0.8; z < ZS; z += 1.9) for (let y = 0.3; y < 8.5; y += 1.7) Bt.ball(XE + 0.1, y, z + (R() - 0.5) * 0.5, 0.6, 0.8 + R() * 0.3, 1.0 + R() * 0.4, ['#4a474d', '#423f46', '#504c52'][Math.floor(R() * 3)], { ink: 0.02, lo: true });
      pm.rect(XG, XL, ZN, 0, '#7d776d', true).rect(XG, XL, OZ1, ZS, '#7d776d', true).rect(XL, XE, ZN, ZS, '#2f4f5a');
    }
    // ---- the spots, the light pools, done
    K.spot('entry', -63, -5, PI / 2); K.spot('toHill', -67.4, -5, -PI / 2); K.spot('door', -58, -5, PI / 2);
    K.spot('sluice', -34, -5, PI / 2); K.spot('levers', -34, -9.3, PI);
    K.spot('gallery', -8, -5, PI / 2); K.spot('lamp1', -15, -8.8, PI); K.spot('lamp2', -7, -8.8, PI); K.spot('lamp3', 1, -8.8, PI); K.spot('grille', 8.6, -5, PI / 2);
    K.spot('silt', 13.6, -5, PI / 2); K.spot('boat', 17.4, -0.95, 0); K.spot('gate', 50, -4, PI / 2); K.spot('wheel', 56.6, -9.0, PI / 2);
    pools(K.root, PL);
    const b = finish(K, { walk: [XW + 0.6, XG - 0.4, ZN + 0.6, -0.4], indoor: true });
    b.parts = parts; b.water = WL;
    return b;
  };
  // ================================================================ part 3 (W-B3, «The Dragon Gate»): the creatures. Each is a group of its
  // own (the scenes place and move it, and call its anim(dt, t) every frame), its parts in batches in groups that bend, in materials of its
  // own (a glow, a fade). Nothing about them is ever hurt: the carp only swims, the clump only bobs and settles into sand.
  function ownMats(fade) {
    const solid = new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: TK.grad, emissive: new THREE.Color('#000000') });
    const glow = new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true });
    const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    if (fade) for (const [m, k] of [[solid, 's'], [glow, 'g'], [ink, 'i']]) { m.onBeforeCompile = patch(true, false); m.customProgramCacheKey = () => 'vescr' + k; }
    return { solid, glow, ink, all: [solid, glow, ink] };
  }
  // (a creature fading in or out: k 0…1; transparent only while it's under 1)
  function setOpacity(M, k) {
    const tr = k < 0.999;
    for (const m of M.all) { if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = k; m.depthWrite = !tr || m !== M.ink; }
  }
  const ownBuild = (Bt, g, M) => Bt.build(g, { mat: M.solid, glowMat: M.glow, inkMat: M.ink, shadow: false });
  // a point on an ellipsoid's surface: u along its x (−1…1), a round its x axis from +z (0) up to +y (π/2); side −1 mirrors it to −z
  const onEll = (e, u, a, side = 1) => { const r = Math.sqrt(Math.max(0, 1 - u * u)); return [e[0] + u * e[3], e[1] + e[4] * r * Math.sin(a), side * (e[2] + e[5] * r * Math.cos(a))]; };
  // ------------------------------------------------------------ the great carp: ≈4 m, gold-red, old: long pale whiskers, a calm half-lidded
  // eye, big gold scales edged in ink (a few gone pale with age), a dorsal fin of paper strips with a tear in it from the storm, a slow
  // swishing tail. Its head toward +x, its back up, its middle at the origin (put the origin at the water line and it swims half under).
  // carp(o) → { root, anim(dt, t), glow(k) (its scales shine: 0…1), light(k) (0…1, it fades), swish (the tail's swing, 1), rate (its
  //   speed, 1), head, tail (groups) }. o: { s (scale, 1 = 4 m), fade (the walls' dither: off unless asked) }
  const CARPC = { back: '#b3341f', side: '#de6a2a', gold: '#eea23a', gold2: '#f5c152', belly: '#f7d996', fin: '#ee8446', finE: '#f8c35c', pale: '#f3e3b8', whisk: '#f2dba4', lip: '#e39a72', iris: '#f4c63c', gill: '#a63c1c' };
  function carp(o = {}) {
    const s = o.s || 1, M = ownMats(!!o.fade), C = CARPC;
    const root = new THREE.Group(), inner = new THREE.Group(); root.add(inner); inner.scale.setScalar(s);
    const seg = (parent, x, y, z, fn) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const Bt = Batch(); fn(Bt); ownBuild(Bt, g, M); return g; };
    // scales: rows of discs laid on an ellipsoid, their back edges lifted, each ringed in ink
    const scales = (Bt, e, us, as, r, seed) => {
      const R = rng(seed), cols = [C.gold, C.gold2, C.gold, C.side];
      as.forEach((a, j) => us.forEach(u0 => {
        const u = u0 + (j % 2) * 0.09;
        for (const sd of [-1, 1]) {
          const p = onEll(e, u, a, sd), col = R() < 0.1 ? C.pale : cols[(j + Math.floor(R() * 4)) % 4];
          Bt.cyl(p[0], p[1], p[2], r, 0.018, col, { rx: sd > 0 ? PI / 2 - a : a - PI / 2, rz: -0.32, ink: 0.012 });
        }
      }));
    };
    // the front of the body (it doesn't bend): two-tone (a crimson back, a pale gold belly), scales, the pelvic fins, the front of the torn
    // dorsal fin (strips, three of them short and ragged, one gone)
    const EF = [0.3, 0.02, 0, 0.92, 0.58, 0.42];
    const dorsal = (Bt, x0, x1, top, h, torn) => {
      for (let x = x0, i = 0; x >= x1 - 1e-6; x -= 0.1, i++) {
        let hh = h(x); const tr = torn && torn[i]; if (tr === 0) continue; if (tr) hh *= tr;
        const yt = top(x);
        Bt.box(x, yt + hh / 2 - 0.06, 0, 0.1, hh + 0.12, 0.024, i % 2 ? C.fin : '#e87a3e', { rz: 0.3, ink: 0.01 });
        Bt.box(x - Math.sin(0.3) * (hh / 2 + 0.03), yt + hh - 0.03, 0, 0.1, 0.07, 0.03, tr ? '#e0824a' : C.finE, { rz: 0.3 + (tr ? (i % 2 ? 0.35 : -0.3) : 0), ink: 0.006 });
      }
    };
    const backTop = x => 0.24 + 0.4 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 0.3) / 0.86, 2)));
    const body = seg(inner, 0, 0, 0, Bt => {
      Bt.ball(EF[0], EF[1], EF[2], EF[3], EF[4], EF[5], C.side, { ink: 0.03 });
      Bt.ball(0.3, 0.24, 0, 0.86, 0.4, 0.32, C.back, { ink: 0.025 });
      Bt.ball(0.3, -0.22, 0, 0.84, 0.36, 0.35, C.belly, { ink: 0.025 });
      scales(Bt, EF, [-0.62, -0.37, -0.12, 0.13, 0.38], [-0.5, -0.15, 0.2, 0.55], 0.13, 31);
      for (const sd of [-1, 1]) Bt.ball(-0.05, -0.47, sd * 0.2, 0.22, 0.05, 0.1, C.fin, { rz: 0.5, ry: sd * 0.4, rx: sd * 0.5, ink: 0.012 });
      dorsal(Bt, 0.8, -0.5, backTop, x => 0.12 + 0.36 * Math.max(0, Math.min(1, (x + 0.5) / 1.1)), { 6: 0.35, 7: 0, 8: 0.5, 9: 0.7 });
    });
    // the head: gold, its crown darker, the blunt snout, round lips, the half-lidded eyes, the gills' curve, two pairs of whiskers (the
    // long pair in groups of their own, swaying)
    const EH = [0.42, 0.03, 0, 0.62, 0.45, 0.37];
    const whisk = (Bt, pts, w0, w1) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], w = w0 + (w1 - w0) * i / (pts.length - 2); Bt.bar(a[0], a[1], a[2], b[0], b[1], b[2], w, C.whisk, { t2: w, ink: 0.008 }); } };
    const head = seg(inner, 0.95, 0, 0, Bt => {
      Bt.ball(EH[0], EH[1], EH[2], EH[3], EH[4], EH[5], C.gold, { ink: 0.03 });
      Bt.ball(0.36, 0.2, 0, 0.55, 0.3, 0.28, C.back, { ink: 0.025 });
      Bt.ball(0.92, -0.04, 0, 0.2, 0.22, 0.22, C.gold2, { ink: 0.02 });
      Bt.cyl(1.09, -0.1, 0, 0.1, 0.07, C.lip, { rz: PI / 2, ink: 0.012 }).cyl(1.115, -0.1, 0, 0.055, 0.04, '#5a2418', { rz: PI / 2, ink: 0 });
      for (const sd of [-1, 1]) {
        Bt.cyl(0.62, 0.12, sd * 0.338, 0.12, 0.02, '#7a3018', { rx: PI / 2, ink: 0 }).cyl(0.62, 0.12, sd * 0.346, 0.098, 0.022, C.iris, { rx: PI / 2, ink: 0 }).cyl(0.63, 0.115, sd * 0.354, 0.055, 0.02, INK, { rx: PI / 2, ink: 0 });
        Bt.ball(0.655, 0.15, sd * 0.368, 0.022, 0.022, 0.012, '#fffaf0', { glow: true, ink: 0 });
        Bt.ball(0.61, 0.205, sd * 0.33, 0.135, 0.045, 0.055, C.gold, { ink: 0.008 });
        const g = []; for (let k = 0; k <= 6; k++) { const a = -0.95 + k * 0.3, p = onEll(EH, -0.4 + 0.1 * Math.cos(a), a, sd); g.push([p[0], p[1], p[2] * 1.03]); }
        for (let k = 0; k < g.length - 1; k++) Bt.bar(g[k][0], g[k][1], g[k][2], g[k + 1][0], g[k + 1][1], g[k + 1][2], 0.035, C.gill, { t2: 0.03, ink: 0 });
        whisk(Bt, [[1.05, -0.16, sd * 0.08], [1.08, -0.3, sd * 0.1], [1.04, -0.44, sd * 0.13], [0.96, -0.55, sd * 0.16]], 0.024, 0.014);
      }
    });
    const whiskers = [-1, 1].map(sd => seg(head, 0.98, -0.07, sd * 0.16, Bt => {
      const pts = []; for (let k = 0; k <= 7; k++) { const u = k / 7; pts.push([0.05 - u * 1.25 - Math.pow(u, 2) * 0.1, -0.1 * Math.sin(u * PI) - u * 0.32, sd * (0.32 * Math.sin(u * PI * 0.7) + u * 0.1)]); }
      whisk(Bt, pts, 0.038, 0.014);
    }));
    // the pectoral fins (the left one torn short), paddling slowly
    const pecs = [-1, 1].map(sd => seg(inner, 0.78, -0.3, sd * 0.36, Bt => {
      const torn = sd < 0;
      Bt.ball(-0.24, -0.06, 0, torn ? 0.2 : 0.3, 0.13, 0.016, C.fin, { rz: -0.25, ink: 0.012 });
      if (torn) for (const [x, y, w] of [[-0.43, -0.03, 0.08], [-0.41, -0.15, 0.06]]) Bt.box(x, y, 0, w, 0.05, 0.016, '#e0824a', { rz: 0.4, ink: 0.008 });
      for (let k = 0; k < 3; k++) { const a = -0.05 - k * 0.2, L = (torn ? 0.36 : 0.5) * (1 - k * 0.12); Bt.bar(-0.02, -0.02, 0.012, -Math.cos(a) * L, Math.sin(a) * L - 0.04, 0.012, 0.016, C.back, { t2: 0.008, ink: 0 }); }
      Bt.box(-0.48, -0.1, 0, 0.12, 0.06, 0.02, torn ? '#e0824a' : C.finE, { rz: -0.25, ink: 0.006 });
    }));
    pecs.forEach((g, i) => { const sd = i ? 1 : -1; g.rotation.set(sd * 0.85, sd * 0.35, 0); });
    // the back half (it bends at x −0.3), the tail's stalk (at −1.35) and the forked tail (at −1.83), each swinging a little more
    const ER = [-0.5, 0, 0, 0.78, 0.47, 0.33];
    const rear = seg(inner, -0.3, 0, 0, Bt => {
      Bt.ball(ER[0], ER[1], ER[2], ER[3], ER[4], ER[5], C.side, { ink: 0.03 });
      Bt.ball(-0.45, 0.19, 0, 0.72, 0.3, 0.24, C.back, { ink: 0.025 });
      Bt.ball(-0.42, -0.17, 0, 0.7, 0.3, 0.27, C.belly, { ink: 0.025 });
      scales(Bt, ER, [-0.55, -0.25, 0.05], [-0.4, -0.05, 0.3], 0.11, 37);
      dorsal(Bt, -0.25, -0.75, x => 0.19 + 0.3 * Math.sqrt(Math.max(0, 1 - Math.pow((x + 0.45) / 0.72, 2))), x => 0.1 + 0.06 * (x + 0.75) / 0.5);
      for (let k = 0; k < 4; k++) { const x = -0.38 - k * 0.1; Bt.box(x, -0.42 - 0.06, 0, 0.09, 0.2 - k * 0.03, 0.022, k % 2 ? C.fin : '#e87a3e', { rz: -0.35, ink: 0.008 }); }
    });
    const stalk = seg(rear, -1.05, 0, 0, Bt => {
      Bt.ball(-0.2, 0, 0, 0.44, 0.22, 0.15, C.side, { ink: 0.025 });
      Bt.ball(-0.2, 0.09, 0, 0.42, 0.13, 0.11, C.back, { ink: 0.02 });
      for (const sd of [-1, 1]) for (const [x, y] of [[-0.05, -0.04], [-0.25, 0.03], [-0.42, -0.02]]) Bt.cyl(x, y, sd * 0.142, 0.075, 0.014, C.gold, { rx: PI / 2, rz: -0.3, ink: 0.01 });
    });
    const tail = seg(stalk, -0.48, 0, 0, Bt => {
      Bt.ball(-0.08, 0, 0, 0.16, 0.17, 0.035, C.fin, { ink: 0.012 });
      for (const sd of [-1, 1]) {
        Bt.ball(-0.4, sd * 0.31, 0, 0.52, 0.18, 0.02, C.fin, { rz: -sd * 0.66, ink: 0.014 });
        Bt.ball(-0.76, sd * 0.6, 0, 0.13, 0.08, 0.024, C.finE, { rz: -sd * 0.66, ink: 0.01 });
        for (const [L, a] of [[0.85, 0.5], [0.9, 0.68], [0.7, 0.85]]) Bt.bar(-0.05, sd * 0.02, 0.02, -Math.cos(a) * L, sd * Math.sin(a) * L, 0.02, 0.018, C.back, { t2: 0.006, ink: 0 }).bar(-0.05, sd * 0.02, -0.02, -Math.cos(a) * L, sd * Math.sin(a) * L, -0.02, 0.018, C.back, { t2: 0.006, ink: 0 });
      }
    });
    let shine = 0;
    const api = {
      root, head, tail, swish: 1, rate: 1, mats: M,
      glow(k) { shine = clamp(k, 0, 1); M.solid.emissive.setRGB(0.95 * shine * 0.55, 0.62 * shine * 0.55, 0.2 * shine * 0.55); },
      light(k) { setOpacity(M, clamp(k, 0, 1)); },
      anim(dt, t) {
        const w = t * 2.3 * api.rate, a = 0.13 * api.swish;
        head.rotation.y = -Math.sin(w) * a * 0.3;
        rear.rotation.y = Math.sin(w - 0.6) * a;
        stalk.rotation.y = Math.sin(w - 1.2) * a * 1.5;
        tail.rotation.y = Math.sin(w - 1.8) * a * 2.1;
        pecs.forEach((g, i) => { const sd = i ? 1 : -1; g.rotation.y = sd * (0.35 + Math.sin(t * 1.6 + i * 0.9) * 0.18); });
        whiskers.forEach((g, i) => { const sd = i ? 1 : -1; g.rotation.y = sd * Math.sin(t * 1.1 + i * 1.7) * 0.14 + Math.sin(w - 0.4) * a * 0.6; g.rotation.z = Math.sin(t * 1.4 + i) * 0.1; });
        inner.position.y = Math.sin(t * 0.9) * 0.035 * s; inner.rotation.z = Math.sin(t * 0.7) * 0.025; inner.rotation.x = Math.sin(t * 0.55) * 0.02;
      },
    };
    return api;
  }
  // ------------------------------------------------------------ the dragon the carp becomes: a lantern dragon of paper and light in the carp's
  // gold-red. Its head (horns, a flame mane, big round eyes, an open mouth, long whiskers) leads a chain of glowing paper drums (ribs, scales,
  // a flame on each, a cream belly) narrowing to the carp's forked tail made of light; soft halos round it. ≈14 m long (o.s 1).
  // dragon(o) → { root, anim(dt, t), mode ('curl': it circles up a spiral round the origin · 'fly': it flies toward +x · 'rise': it climbs
  //   straight up), speed (1), radius (curl's, 2.8), light(k) (0…1: it fades in from light), head, tail (groups), at(i) (a body drum's
  //   middle, in the root's coordinates) }. The scene moves root (up to the moon); the body follows its own path.
  function dragon(o = {}) {
    const s = o.s || 1, N = o.n || 16, M = ownMats(!!o.fade), D = { red: '#ec4a2e', gold: '#ffc64c', cream: '#fff1cc', orange: '#ff9440', deep: '#9a2a1c', ink: INK };
    const root = new THREE.Group(), inner = new THREE.Group(); root.add(inner); inner.scale.setScalar(s);
    // one drum of the body (along its own x, the back up): it's instanced N times (three draw calls for the whole body)
    // (the drums overlap into one tube: a red back, gold sides with rows of orange scales ringed in ink, a cream belly with its plates,
    // a thin dark hoop, a flame on the back)
    const SB = Batch();
    SB.cyl(0, 0, 0, 0.46, 0.84, D.gold, { rz: PI / 2, glow: true, ink: 0.03 });
    SB.ball(0, 0.17, 0, 0.44, 0.33, 0.4, D.red, { glow: true, ink: 0.012 });
    SB.cyl(0.4, 0, 0, 0.475, 0.035, D.deep, { rz: PI / 2, ink: 0.008 });
    for (const [a, x] of [[1.15, -0.2], [1.15, 0.2], [1.6, 0], [1.6, 0.38], [2.05, -0.2], [2.05, 0.2]]) for (const sd of [-1, 1]) {
      const y = Math.cos(a) * 0.465, z = sd * Math.sin(a) * 0.465;
      SB.cyl(x, y, z, 0.13, 0.02, a > 2 ? '#ffb040' : D.orange, { rx: sd * a, rz: -0.3, glow: true, ink: 0.01 });
    }
    SB.ball(0, -0.38, 0, 0.44, 0.12, 0.3, D.cream, { glow: true, ink: 0.01 });
    for (const x of [-0.14, 0.14]) SB.box(x, -0.48, 0, 0.025, 0.03, 0.42, '#c9a070', { ink: 0 });
    SB.cone(-0.08, 0.66, 0, 0.13, 0.42, D.red, { rz: 0.6, glow: true, ink: 0.012 }).cone(0.14, 0.58, 0, 0.07, 0.22, D.gold, { rz: 0.55, glow: true, ink: 0.008 });
    const sg = SB.geos(), body = [];
    for (const [geo, mat] of [[sg.solid, M.solid], [sg.glow, M.glow], [sg.hull, M.ink]]) if (geo) { const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; inner.add(im); body.push(im); }
    // the head (its neck at the origin, facing +x)
    const head = new THREE.Group(); inner.add(head);
    {
      const Bt = Batch();
      Bt.ball(0.42, 0.06, 0, 0.56, 0.44, 0.46, D.red, { glow: true, ink: 0.03 });
      Bt.ball(0.98, -0.03, 0, 0.44, 0.27, 0.33, D.gold, { glow: true, ink: 0.025 });
      Bt.ball(1.36, 0.03, 0, 0.13, 0.16, 0.24, D.red, { glow: true, ink: 0.015 });
      for (const sd of [-1, 1]) Bt.ball(1.47, 0.09, sd * 0.09, 0.03, 0.035, 0.03, INK, { ink: 0 });
      Bt.ball(0.92, -0.34, 0, 0.42, 0.09, 0.27, D.gold, { rz: -0.22, glow: true, ink: 0.02 }).ball(0.92, -0.22, 0, 0.36, 0.08, 0.2, '#6a1a16', { ink: 0 });
      Bt.box(1.12, -0.3, 0, 0.36, 0.04, 0.1, '#f06a7a', { rz: -0.35, glow: true, ink: 0.006 });
      for (const sd of [-1, 1]) for (const x of [1.0, 1.22]) Bt.cone(x, -0.18, sd * 0.2, 0.035, 0.1, D.cream, { rx: PI, glow: true, ink: 0.005 });
      for (const sd of [-1, 1]) {
        Bt.ball(0.62, 0.34, sd * 0.29, 0.16, 0.16, 0.12, D.cream, { glow: true, ink: 0.02 }).ball(0.71, 0.35, sd * 0.36, 0.075, 0.08, 0.05, INK, { ink: 0 }).ball(0.74, 0.39, sd * 0.4, 0.022, 0.022, 0.012, '#ffffff', { glow: true, ink: 0 });
        Bt.cone(0.6, 0.55, sd * 0.28, 0.09, 0.32, D.gold, { rz: 1.0, rx: sd * 0.3, glow: true, ink: 0.01 });
        // the horns: two antlers, branching
        Bt.bar(0.28, 0.45, sd * 0.18, -0.05, 1.0, sd * 0.34, 0.08, D.gold, { glow: true, ink: 0.012 }).bar(-0.05, 1.0, sd * 0.34, -0.35, 1.25, sd * 0.42, 0.06, D.gold, { glow: true, ink: 0.01 });
        Bt.bar(0.1, 0.78, sd * 0.27, 0.32, 1.02, sd * 0.36, 0.05, D.gold, { glow: true, ink: 0.008 });
        // the long whiskers from the snout, trailing back in a wave
        const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([1.25 - u * 1.9, -0.05 + Math.sin(u * PI * 1.5) * 0.22 - u * 0.2, sd * (0.26 + u * 0.55)]); }
        for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1]; Bt.bar(a[0], a[1], a[2], b[0], b[1], b[2], 0.045 - k * 0.004, D.gold, { t2: 0.045 - k * 0.004, glow: true, ink: 0.006 }); }
      }
      // the mane: flames round the back of the head, red and gold; a cream beard under the jaw
      for (let k = 0; k < 9; k++) { const a = -PI * 0.85 + k * (PI * 1.7 / 8), y = 0.05 + Math.sin(a) * 0.38, z = Math.cos(a) * 0.42; Bt.cone(-0.12, y, z, 0.1, 0.5, k % 2 ? D.gold : D.red, { rz: PI / 2, rx: a - PI / 2, glow: true, ink: 0.01 }); }
      for (const z of [-0.12, 0, 0.12]) Bt.cone(0.72, -0.52, z, 0.05, 0.28, D.cream, { rx: PI, rz: 0.3, glow: true, ink: 0.006 });
      ownBuild(Bt, head, M);
    }
    // the tail: the carp's forked tail, made of light
    const tail = new THREE.Group(); inner.add(tail);
    {
      const Bt = Batch();
      Bt.ball(-0.15, 0, 0, 0.24, 0.2, 0.06, D.orange, { glow: true, ink: 0.012 });
      for (const sd of [-1, 1]) {
        Bt.ball(-0.62, sd * 0.42, 0, 0.62, 0.2, 0.03, D.gold, { rz: -sd * 0.62, glow: true, ink: 0.014 }).ball(-1.08, sd * 0.78, 0, 0.18, 0.1, 0.035, D.red, { rz: -sd * 0.62, glow: true, ink: 0.01 });
        for (const [L, a] of [[1.0, 0.45], [1.15, 0.62], [0.9, 0.8]]) Bt.bar(-0.1, 0, 0.035, -Math.cos(a) * L, sd * Math.sin(a) * L, 0.035, 0.024, D.red, { t2: 0.008, glow: true, ink: 0 });
      }
      ownBuild(Bt, tail, M);
    }
    // halos along it (one per drum, the head's, the tail's)
    const HN = N + 2, hp = new Float32Array(HN * 3), hc = new Float32Array(HN * 3), hcol = new THREE.Color();
    for (let i = 0; i < HN; i++) { hcol.set(i === 0 ? D.gold : i % 2 ? D.orange : D.gold).multiplyScalar(0.55); hc[i * 3] = hcol.r; hc[i * 3 + 1] = hcol.g; hc[i * 3 + 2] = hcol.b; }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('color', new THREE.BufferAttribute(hc, 3));
    const hm = new THREE.PointsMaterial({ size: 3.4 * s, map: TK.glowTex, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const halo = new THREE.Points(hg, hm); halo.frustumCulled = false; halo.renderOrder = 3; inner.add(halo);
    // the path the body follows: u ≥ 0 meters back from the head, at time t
    const SP = [], taper = i => 1 - 0.45 * Math.pow(i / Math.max(1, N - 1), 1.4);
    let acc = 0.62; for (let i = 0; i < N; i++) { const k = taper(i); acc += 0.34 * k; SP.push(acc); acc += 0.34 * k; }
    const TU = acc + 0.1, HS = 1.7;
    const api = { root, head, tail, mode: o.mode || 'curl', speed: 1, radius: 2.8, mats: M };
    const path = (u, t, out) => {
      const sp = t * api.speed;
      if (api.mode === 'fly') { out.set(-u, Math.sin(sp * 2.2 - u * 0.7) * 0.45, Math.sin(sp * 1.6 - u * 0.5) * 0.6); return out; }
      if (api.mode === 'rise') { out.set(Math.sin(sp * 1.6 - u * 0.55) * 0.6, -u, Math.sin(sp * 2.1 - u * 0.7) * 0.5); return out; }
      const R = api.radius + Math.sin(sp * 1.1 - u * 0.6) * 0.25, a = sp * 0.8 - u / api.radius;
      out.set(Math.cos(a) * R, -u * 0.34 + Math.sin(sp * 1.7 - u * 0.9) * 0.18, -Math.sin(a) * R); return out;
    };
    const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _up = new THREE.Vector3(), _mm = new THREE.Matrix4(), _sc = new THREE.Vector3();
    // (a frame at u: x toward the head, y the back (up when it can), scaled k)
    const frameAt = (u, t, k, m) => {
      path(u, t, _p); path(Math.max(0, u - 0.12), t, _q); _x.subVectors(_q, _p); if (u < 0.12) { path(u + 0.12, t, _q); _x.subVectors(_p, _q); }
      _x.normalize(); _up.set(0, 1, 0); if (Math.abs(_x.dot(_up)) > 0.92) _up.set(-1, 0, 0);
      _z.crossVectors(_x, _up).normalize(); _y.crossVectors(_z, _x).normalize();
      m.makeBasis(_x, _y, _z); m.scale(_sc.set(k, k, k)); m.setPosition(_p); return m;
    };
    api.at = i => { const m = frameAt(SP[clamp(i | 0, 0, N - 1)], api._t || 0, 1, _mm), v = new THREE.Vector3().setFromMatrixPosition(m).multiplyScalar(s); return v; };
    api.light = k => { k = clamp(k, 0, 1); setOpacity(M, k); hm.opacity = k; };
    api.anim = (dt, t) => {
      api._t = t;
      for (let i = 0; i < N; i++) { frameAt(SP[i], t, taper(i), _mm); for (const im of body) im.setMatrixAt(i, _mm); _p.setFromMatrixPosition(_mm); hp.set([_p.x, _p.y, _p.z], (i + 1) * 3); }
      for (const im of body) im.instanceMatrix.needsUpdate = true;
      frameAt(0, t, HS, _mm); head.matrixAutoUpdate = false; head.matrix.copy(_mm); head.matrixWorldNeedsUpdate = true; hp.set([_p.x + _x.x, _p.y + _x.y, _p.z + _x.z], 0);
      frameAt(TU, t, 0.62, _mm); tail.matrixAutoUpdate = false; tail.matrix.copy(_mm); tail.matrixWorldNeedsUpdate = true; hp.set([_p.x, _p.y, _p.z], (HN - 1) * 3);
      hg.attributes.position.needsUpdate = true;
    };
    api.anim(0, 0);
    return api;
  }
  // ------------------------------------------------------------ a silt clump: a dark blob of river silt with two pale dots for eyes, a lump or
  // two on top, wisps of murk going round it, a dark ring on the water; it bobs, squashes and blinks. settle(): it calms, sinks and goes pale,
  // and a little heap of clean sand is left (a Promise, done in ≈1.2 s). Its eyes toward +x, its bottom at y 0 (the water or the floor).
  // clump(o) → { root, anim(dt, t), settle(), settled }. o: { s (1: ≈1 m wide; the silt chamber's big one ≈2.4), seed, fade }
  function clump(o = {}) {
    const s = o.s || 1, M = ownMats(!!o.fade), ph = o.seed !== undefined ? o.seed * 1.37 : Math.random() * 6, R = rng(o.seed !== undefined ? o.seed + 3 : 9);
    const root = new THREE.Group(), inner = new THREE.Group(), blob = new THREE.Group(); root.add(inner); inner.add(blob); inner.scale.setScalar(s);
    const SILT2 = ['#3c4c4b', '#4a5c59', '#334241'];
    {
      const Bt = Batch();
      Bt.ball(0, 0.4, 0, 0.5, 0.42, 0.46, SILT2[0], { ink: 0.03 });
      Bt.ball(-0.06, 0.58, 0, 0.36, 0.22, 0.32, SILT2[1], { ink: 0 });
      Bt.ball(-0.32, 0.27, -0.26, 0.2, 0.17, 0.18, SILT2[2], { ink: 0.02 });
      Bt.ball(-0.26, 0.22, 0.3, 0.17, 0.14, 0.16, SILT2[2], { ink: 0.02 });
      Bt.cone(-0.08, 0.86, 0, 0.13, 0.26, SILT2[1], { rz: 0.75, ink: 0.02 }).cone(-0.22, 0.95, 0, 0.06, 0.14, SILT2[1], { rz: 1.9, ink: 0.015 });
      for (let i = 0; i < 3; i++) { const a = 0.8 + i * 1.9 + R() * 0.4; Bt.ball(Math.cos(a) * 0.4, 0.62 + R() * 0.1, Math.sin(a) * 0.36, 0.045, 0.035, 0.045, '#788474', { ink: 0, lo: true }); }
      ownBuild(Bt, blob, M);
    }
    const eyes = new THREE.Group(); eyes.position.set(0.462, 0.48, 0); blob.add(eyes);
    { const Bt = Batch(); for (const sd of [-1, 1]) Bt.ball(0, 0, sd * 0.16, 0.035, 0.095, 0.07, '#f2eedc', { glow: true, ink: 0 }); ownBuild(Bt, eyes, M); }
    const wisp = new THREE.Group(); inner.add(wisp);
    { const Bt = Batch(); for (const [a0, y0, r0] of [[0, 0.2, 0.68], [PI, 0.5, 0.62]]) for (let i = 0; i < 6; i++) { const a = a0 + i * 0.3, b = a + 0.3, w = 0.055 * (1 - i / 7), y = y0 + i * 0.03; Bt.bar(Math.cos(a) * r0, y, Math.sin(a) * r0, Math.cos(b) * r0, y + 0.03, Math.sin(b) * r0, w, '#5b706b', { t2: w * 0.8, ink: 0.008, lo: true }); } ownBuild(Bt, wisp, M); }
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#18201c', transparent: true, opacity: 0.3, depthWrite: false }));
    ring.position.y = 0.02; ring.renderOrder = 2; inner.add(ring);
    const heap = new THREE.Group(); heap.visible = false; inner.add(heap);
    {
      const Bt = Batch();
      Bt.ball(0, 0, 0, 0.56, 0.24, 0.5, '#d9caa0', { ink: 0.02 }).ball(0.12, 0.12, -0.08, 0.28, 0.13, 0.25, '#e6d8b2', { ink: 0.015 }).ball(-0.16, 0.07, 0.14, 0.2, 0.1, 0.18, '#cdbd92', { ink: 0.012 });
      for (let i = 0; i < 7; i++) { const a = R() * TAU2, r = 0.2 + R() * 0.3; Bt.ball(Math.cos(a) * r, 0.12 + R() * 0.06, Math.sin(a) * r, 0.03, 0.02, 0.03, i % 2 ? '#b8a77c' : '#f3ead0', { ink: 0 }); }
      ownBuild(Bt, heap, M);
    }
    let st = 0, k = 0, done = null, blinkT = 1.5 + R() * 3;
    const sand = new THREE.Color('#e2d2a4');
    const api = {
      root, settled: false, mats: M,
      anim(dt, t) {
        dt = Math.min(dt || 0.016, 0.1);
        if (st === 0) {
          const q = Math.sin(t * 5.0 + ph) * 0.05;
          blob.position.y = Math.max(0, Math.sin(t * 2.5 + ph) * 0.07); blob.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5);
          blob.rotation.y = Math.sin(t * 0.9 + ph) * 0.15; wisp.rotation.y = t * 0.8 + ph; wisp.position.y = Math.sin(t * 1.7 + ph) * 0.05;
          blinkT -= dt; eyes.scale.y = blinkT < 0 ? 0.12 : 1; if (blinkT < -0.12) blinkT = 2 + Math.random() * 3.5;
        } else if (st === 1) {
          k = Math.min(1, k + dt / 1.2); const e = k * k * (3 - 2 * k);
          blob.position.y = -0.5 * e; blob.scale.set(1 - 0.55 * e, 1 - 0.8 * e, 1 - 0.55 * e); eyes.scale.y = Math.max(0.05, 1 - e * 3);
          M.solid.emissive.copy(sand).multiplyScalar(0.5 * e); wisp.scale.setScalar(Math.max(0.01, 1 - e)); wisp.rotation.y += dt * (2 - e * 2);
          ring.material.opacity = 0.3 * (1 - e); heap.visible = true; heap.scale.set(e, e, e);
          if (k >= 1) { st = 2; blob.visible = wisp.visible = ring.visible = false; M.solid.emissive.setRGB(0, 0, 0); api.settled = true; if (done) { done(); done = null; } }
        }
      },
      settle() {
        if (st) return Promise.resolve();
        st = 1; k = 0;
        return new Promise(res => { done = res; setTimeout(() => { if (st === 1) { k = 0.999; api.anim(0.05, 0); } }, 2400); });
      },
    };
    return api;
  }
  // ------------------------------------------------------------ the build
  // (part 3: the outdoor pads read riverUp: the river up again, their water high and clear, the boats afloat, the mud gone; b.water is the
  // build's water height in pad coords)
  const OUTDOOR = { station: 1, old: 1, market: 1, craft: 1, hill: 1 };
  function build(id, P, T) {
    const f = B[id]; if (!f || !P) return null;
    WL = OUTDOOR[id] && flagOf(T, 'riverUp') ? WATER_UP : WATER;
    try { const b = f(P, T); if (b && OUTDOOR[id]) b.water = WL; return b; } finally { WL = WATER; WCLEAR = null; WTINT = null; }
  }
  // ------------------------------------------------------------ part 3's build tests: VESB._.tests() → Promise { pass, fail, fails, builds,
  // ms }. The hill, the tunnel, the old town, the market and the craft street, in every combination of the part 3 flags each one reads
  // (part 2's on): each builds without errors and its anim runs; the contract's spot keys are there, none lost from the first state, each
  // on ground and not in a solid; on foot from the entry (a 0.5 m grid, the player's 0.42 m, steps up to 0.55 m, the walk box) you get
  // within a prompt's reach (1.8 m) of every spot (a Talk's, 2.6 m, where someone stands: a host's home, a festival stall's keeper behind
  // the counter), except in the tunnel the spots past a gate that's still shut: the sluice, the grille, the silt mound and the murk, each
  // a solid exactly while its flag is off (riverUp opens them all); the water's height follows riverUp; the tunnel's parts (VG2's); the
  // old town's path upriver walled until p3. (Nothing is added to the scene: each build is dropped after its checks.)
  async function tests() {
    const PADS = typeof VES !== 'undefined' && VES && VES.PADS, t0 = performance.now(), fails = [];
    let pass = 0, builds = 0;
    const ok = (c, m) => { if (c) pass++; else fails.push(m); };
    if (!PADS) return { pass, fail: 1, fails: ['no VES.PADS'], builds, ms: 0 };
    const P3F = ['p3', 'tunnelOpen', 'riverUp', 'festival', 'keeperLamp', 'tSluice', 'tLamps', 'tGrille', 'tSilt', 'tCarp'], P2F = { p2: true, stageLit: true, carpLanterns: true };
    const lg = (typeof UI !== 'undefined' && UI.lang) || 'zh';
    const txt = (fn, k) => { try { const s = typeof VESTXT !== 'undefined' && VESTXT[fn] ? VESTXT[fn](k, lg) : ''; return typeof CJK !== 'undefined' && CJK.plain ? CJK.plain(String(s || ''), { lang: lg }) : String(s || ''); } catch (e) { return ''; } };
    const mkT = (F, seen) => ({ lang: () => lg, sign: k => txt('sign', k), stop: k => txt('stop', k), flag: n => { if (seen) seen.add(n); return n in P2F ? P2F[n] : !!F[n]; } });
    const CONTRACT = { hill: ['foot', 'shed', 'bank', 'hut', 'mouth', 'lookout', 'entry', 'toOld', 'ironDoor', 'pier'],
      tunnel: ['door', 'sluice', 'gallery', 'silt', 'gate', 'wheel', 'entry', 'toHill', 'levers', 'lamp1', 'lamp2', 'lamp3', 'grille', 'boat'],
      old: ['hall', 'lanterngate', 'toHill', 'entry'], market: ['entry'], craft: ['entry'] };
    const PAST = { tSluice: ['gallery', 'lamp1', 'lamp2', 'lamp3', 'grille', 'silt', 'boat', 'gate', 'wheel'], tGrille: ['silt', 'boat', 'gate', 'wheel'], tSilt: ['gate', 'wheel'], tCarp: ['wheel'] };
    const GATES = [['tSluice', -21], ['tGrille', 10.2], ['tSilt', 24.5], ['tCarp', 54.0]];
    const hit = (S, x, z, r) => S.some(c => {
      if (!c.obox) return Math.hypot(x - c.x, z - c.z) < c.r + r;
      const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), lx = (x - c.x) * cs - (z - c.z) * sn, lz = (x - c.x) * sn + (z - c.z) * cs;
      return Math.hypot(lx - Math.max(-c.hw, Math.min(c.hw, lx)), lz - Math.max(-c.hd, Math.min(c.hd, lz))) < r;
    });
    // where you get to on foot from (sx, sz) (pad coordinates): → (x, z, r) → whether a reached cell is within r m of it
    const reach = (b, P, sx, sz) => {
      const wk = b.walk || [-P.w / 2 + 2, P.w / 2 - 2, -P.d / 2 + 2, P.d / 2 - 2], C = 0.5, nx = Math.floor((wk[1] - wk[0]) / C) + 1, nz = Math.floor((wk[3] - wk[2]) / C) + 1;
      const near = b.solids.filter(c => c.x > P.x + wk[0] - 12 && c.x < P.x + wk[1] + 12 && c.z > P.z + wk[2] - 12 && c.z < P.z + wk[3] + 12);
      const free = new Uint8Array(nx * nz), gy = new Float32Array(nx * nz), seen = new Uint8Array(nx * nz), q = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = wk[0] + i * C, z = wk[2] + j * C, k = i * nz + j; gy[k] = b.ground(x, z); free[k] = isFinite(gy[k]) && !hit(near, P.x + x, P.z + z, 0.42) ? 1 : 0; }
      const i0 = Math.round((sx - wk[0]) / C), j0 = Math.round((sz - wk[2]) / C); let s0 = -1, bd = 1e9;
      for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) { const i = i0 + di, j = j0 + dj; if (i >= 0 && j >= 0 && i < nx && j < nz && free[i * nz + j] && di * di + dj * dj < bd) { bd = di * di + dj * dj; s0 = i * nz + j; } }
      if (s0 >= 0) { seen[s0] = 1; q.push(s0); }
      while (q.length) {
        const k = q.pop(), i = (k / nz) | 0, j = k % nz;
        for (const [a, c] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (a < 0 || c < 0 || a >= nx || c >= nz) continue; const n = a * nz + c; if (!seen[n] && free[n] && gy[n] - gy[k] <= 0.55) { seen[n] = 1; q.push(n); } }
      }
      return (x, z, r) => { const i = Math.round((x - wk[0]) / C), j = Math.round((z - wk[2]) / C), n = Math.ceil(r / C); for (let a = i - n; a <= i + n; a++) for (let c = j - n; c <= j + n; c++) if (a >= 0 && c >= 0 && a < nx && c < nz && seen[a * nz + c] && Math.hypot(wk[0] + a * C - x, wk[2] + c * C - z) <= r) return true; return false; };
    };
    for (const id of ['hill', 'tunnel', 'old', 'market', 'craft']) {
      const P = PADS[id]; if (!P) { ok(false, `${id}: no pad`); continue; }
      const seen = new Set();
      for (const v of [false, true]) { try { build(id, P, mkT(Object.fromEntries(P3F.map(f => [f, v])), seen)); } catch (e) { /* (the combinations below say it) */ } }
      const fl = P3F.filter(f => seen.has(f));
      let keys0 = null;
      for (let m = 0; m < 1 << fl.length; m++) {
        const F = {}; fl.forEach((f, i) => { F[f] = !!((m >> i) & 1); });
        const tag = `${id} {${fl.filter(f => F[f]).join(' ') || 'none'}}`, on = f => !!(F.riverUp || F[f]);
        let b = null;
        try { b = build(id, P, mkT(F)); } catch (e) { ok(false, `${tag}: ${e && e.message}`); continue; }
        builds++;
        ok(!!b && !!b.root, `${tag}: no build`); if (!b || !b.root) continue;
        try { for (let k = 0; k < 3; k++) b.anim(0.016, 1 + k * 0.4); ok(true); } catch (e) { ok(false, `${tag}: anim: ${e && e.message}`); }
        const S = b.spots || {}, ks = Object.keys(S).filter(k => k !== 'boatAt');
        const miss = (CONTRACT[id] || []).filter(k => !S[k]); ok(!miss.length, `${tag}: spots missing: ${miss.join()}`);
        if (!keys0) keys0 = ks; else { const lost = keys0.filter(k => !S[k]); ok(!lost.length, `${tag}: spots lost: ${lost.join()}`); }
        const bad = ks.filter(k => !isFinite(b.ground(S[k].x, S[k].z)) || (CONTRACT[id].includes(k) && hit(b.solids, P.x + S[k].x, P.z + S[k].z, 0.2))); ok(!bad.length, `${tag}: spots in a solid or off the ground: ${bad.join()}`);
        const st = S.entry || S[ks[0]], at = reach(b, P, st.x, st.z);
        const shut = new Set(id === 'tunnel' ? Object.entries(PAST).flatMap(([f, l]) => (on(f) ? [] : l)) : []);
        const who = k => /^fest/.test(k) || (typeof VESQ !== 'undefined' && VESQ.HOME && Object.values(VESQ.HOME).includes(id + '.' + k));
        const wrong = ks.filter(k => at(S[k].x, S[k].z, who(k) ? 2.6 : 1.8) === shut.has(k));
        ok(!wrong.length, `${tag}: ${wrong.map(k => (shut.has(k) ? k + ' (past a shut gate) reachable' : k + ' out of reach')).join(', ')}`);
        if (id === 'tunnel') {
          for (const [f, x] of GATES) ok(hit(b.solids, P.x + x, P.z - 5, 0.05) === !on(f), `${tag}: the ${f} gate at x ${x} ${on(f) ? 'still a solid' : 'not a solid'}`);
          const pt = b.parts || {};
          ok(!!pt.panel && !!pt.wheel && !!pt.murk === !on('tCarp') && !!pt.glint === !on('tCarp') && !!pt.carp === on('tCarp'), `${tag}: the parts: panel ${!!pt.panel}, wheel ${!!pt.wheel}, murk ${!!pt.murk}, glint ${!!pt.glint}, carp ${!!pt.carp}`);
        } else ok(b.water === (F.riverUp ? WATER_UP : WATER), `${tag}: the water at ${b.water}`);
        if (id === 'old') ok(hit(b.solids, P.x + 44.7, P.z + 6.8, 0.05) === !F.p3, `${tag}: the path upriver by the willow ${F.p3 ? 'walled' : 'open'}`);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    return { pass, fail: fails.length, fails, builds, ms: Math.round(performance.now() - t0) };
  }
  return { build, U, WATER, WATER_UP, SIGNS, BOAT, TRAIN, boat, train, carp, dragon, clump, Batch, sign, signTex, painter, vcMat, inkMat, glowMat, halos, B, _: { tests } };
})();

// ------------------------------------------------------------ part 2's keepsake icons (vespera_bible §10.8), each only if it isn't
// there yet: the carp lantern (main act 2), the lantern maker's brush, the boat builder's wooden carp, the dragon mask's old paper
// eye, the storyteller's husband's teacup, the herb pouch (zh) / the first-aid tin (ja; the language when it's drawn)
(() => {
  if (typeof ICONS === 'undefined' || !ICONS.add) return;
  const add = (key, fn) => { if (!ICONS.keys.includes(key)) ICONS.add(key, fn); };
  const line = (c, w, col, fn) => { c.beginPath(); fn(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  // a small red-orange paper carp lantern hanging from a short bamboo stick
  add('carplantern', (c, p, h) => {
    h.shape(c, p, h.rr(-36, -42, 56, 6, 3), '#c9a25a');
    if (p) line(c, 1.8, h.INK, () => { c.moveTo(-4, -36); c.lineTo(-4, -16); });
    h.shape(c, p, h.poly([[18, 4], [38, -14], [32, 5], [38, 24]]), '#ec8a44');
    h.shape(c, p, h.poly([[-10, -12], [0, -23], [9, -11]]), '#ec8a44');
    h.shape(c, p, h.poly([[-4, 15], [4, 28], [9, 14]]), '#ec8a44');
    h.shape(c, p, h.ell(-2, 3, 26, 16), '#dc4f38');
    if (p) {
      h.dot(c, 1, 5, 10, 'rgba(255,214,140,0.5)');
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(43,34,53,0.4)';
      for (const x of [-10, 2, 13]) { c.beginPath(); c.ellipse(x, 3, 3.5, 15 - Math.abs(x) * 0.3, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); }
      c.strokeStyle = 'rgba(255,236,190,0.85)';
      for (const [x, y] of [[-4, -3], [6, -3], [1, 7], [11, 7]]) { c.beginPath(); c.arc(x, y, 4, 0.25, Math.PI - 0.25); c.stroke(); }
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(43,34,53,0.5)'; c.beginPath(); c.moveTo(24, 3); c.lineTo(34, -8); c.moveTo(24, 5); c.lineTo(34, 17); c.stroke();
      h.dot(c, -18, -1, 3.6, '#fffaf0'); h.dot(c, -18.6, -1, 2, h.INK);
      line(c, 1.6, h.INK, () => c.arc(-27, 5, 2.6, 0, Math.PI * 2));
    }
  });
  // a calligraphy brush: a bamboo handle with a hanging loop, the ferrule, cream bristles inked black at the tip
  add('brush', (c, p, h) => {
    c.save(); c.rotate(0.62);
    const tuft = (y0, w) => cc => { cc.moveTo(-w, y0); cc.bezierCurveTo(-w - 2, y0 + 12, -2, 36, 0, 42); cc.bezierCurveTo(2, 36, w + 2, y0 + 12, w, y0); cc.closePath(); };
    h.shape(c, p, h.ell(0, -45, 4, 4.5));
    h.shape(c, p, h.rr(-4.5, -42, 9, 52, 4), '#c9a25a');
    h.shape(c, p, tuft(15, 5.5), '#efe4c8');
    h.shape(c, p, h.rr(-6, 8, 12, 8, 2), '#6b4428');
    if (p) {
      h.shape(c, 1, tuft(25, 4.6), h.INK, 1);
      c.lineWidth = 1.4; c.strokeStyle = 'rgba(43,34,53,0.5)';
      for (const y of [-26, -9]) { c.beginPath(); c.moveTo(-4.5, y); c.lineTo(4.5, y); c.stroke(); }
      line(c, 1.2, 'rgba(255,250,240,0.7)', () => { c.moveTo(-1.5, -38); c.lineTo(-1.5, 4); });
    }
    c.restore();
  });
  // a little carved wooden carp leaping from a wave-shaped stand
  add('woodcarp', (c, p, h) => {
    const W = '#d9ab72', D = '#8a5a32';
    h.shape(c, p, h.rr(-28, 30, 56, 8, 2), '#7a4e2c');
    h.shape(c, p, cc => { cc.moveTo(-24, 31); cc.quadraticCurveTo(-20, 20, -9, 24); cc.quadraticCurveTo(1, 28, 8, 20); cc.quadraticCurveTo(18, 14, 24, 22); cc.lineTo(24, 31); cc.closePath(); }, '#a8733f');
    c.save(); c.translate(0, -10); c.rotate(0.45);
    h.shape(c, p, h.poly([[16, 2], [36, -14], [30, 3], [36, 20]]), W);
    h.shape(c, p, h.poly([[-12, -9], [-2, -21], [7, -9]]), W);
    h.shape(c, p, h.ell(-5, 2, 24, 12), W);
    if (p) {
      c.lineWidth = 1.4; c.strokeStyle = D;
      for (const [x, y] of [[-6, -2], [2, -2], [10, -2], [-2, 6], [6, 6]]) { c.beginPath(); c.arc(x, y, 4, 0.3, Math.PI - 0.3); c.stroke(); }
      c.beginPath(); c.moveTo(-17, -8); c.quadraticCurveTo(-13, 2, -17, 11); c.stroke();
      h.dot(c, -21, -2, 2.4, h.INK);
      c.strokeStyle = 'rgba(90,58,30,0.55)'; c.beginPath(); c.moveTo(20, 2); c.lineTo(31, -7); c.moveTo(20, 4); c.lineTo(31, 12); c.stroke();
      // the wood's grain along the body
      c.lineWidth = 1; c.strokeStyle = 'rgba(122,78,44,0.4)';
      for (const y of [-7, 9]) { c.beginPath(); c.moveTo(-22, y * 0.6); c.quadraticCurveTo(-4, y * 1.3, 16, y * 0.4); c.stroke(); }
    }
    c.restore();
    if (p) line(c, 1.2, 'rgba(255,240,210,0.55)', () => { c.moveTo(-18, 27); c.quadraticCurveTo(-8, 23, 2, 27); });
  });
  // an old paper dragon mask: faded red paper, gold horns, one eye painted and one still blank, whiskers, a crack across it
  add('dragonmask', (c, p, h) => {
    h.shape(c, p, h.poly([[-16, -22], [-31, -44], [-23, -40], [-21, -48], [-9, -28]]), '#d9a441');
    h.shape(c, p, h.poly([[16, -22], [31, -44], [23, -40], [21, -48], [9, -28]]), '#d9a441');
    h.shape(c, p, cc => { cc.moveTo(-30, -18); cc.quadraticCurveTo(0, -36, 30, -18); cc.quadraticCurveTo(36, 6, 22, 20); cc.quadraticCurveTo(0, 38, -22, 20); cc.quadraticCurveTo(-36, 6, -30, -18); cc.closePath(); }, '#c25742');
    h.shape(c, p, h.ell(0, 15, 15, 10), '#d47058');
    if (p) {
      h.dot(c, -20, 7, 6, 'rgba(240,214,176,0.35)'); h.dot(c, 21, 11, 4.5, 'rgba(240,214,176,0.35)'); h.dot(c, 8, -24, 4, 'rgba(240,214,176,0.3)');
      h.shape(c, 1, h.ell(-13, -6, 8, 6), '#fff6dc', 1.6); h.dot(c, -13, -6, 3.8, '#d9a441'); h.dot(c, -13, -6, 2.1, h.INK);
      h.shape(c, 1, h.ell(13, -6, 8, 6), '#ecdcbc', 1.2);
      line(c, 2.4, '#2f6a5a', () => { c.moveTo(-23, -14); c.quadraticCurveTo(-13, -21, -4, -14); c.moveTo(4, -14); c.quadraticCurveTo(13, -21, 23, -14); });
      h.dot(c, -5, 12, 1.9, h.INK); h.dot(c, 5, 12, 1.9, h.INK);
      c.fillStyle = '#fffaf0'; for (const x of [-9, -3, 3, 9]) { c.beginPath(); c.moveTo(x - 2.4, 20); c.lineTo(x + 2.4, 20); c.lineTo(x, 25); c.closePath(); c.fill(); }
      line(c, 1.7, '#d9a441', () => { c.moveTo(-14, 18); c.bezierCurveTo(-28, 20, -32, 31, -41, 27); c.moveTo(14, 18); c.bezierCurveTo(28, 20, 32, 31, 41, 27); });
      line(c, 1.5, h.INK, () => { c.moveTo(21, -28); c.lineTo(15, -18); c.lineTo(19, -10); c.lineTo(10, 0); c.lineTo(14, 7); });
    }
  });
  // a small lidded tea cup (gaiwan) on its saucer, its blue pattern faded
  add('teacup', (c, p, h) => {
    const W = '#f4f0e4', B = 'rgba(112,146,196,0.8)';
    h.shape(c, p, h.ell(0, 27, 33, 8), W);
    h.shape(c, p, cc => { cc.moveTo(-24, -4); cc.bezierCurveTo(-24, 18, -12, 26, 0, 26); cc.bezierCurveTo(12, 26, 24, 18, 24, -4); cc.closePath(); }, W);
    h.shape(c, p, cc => { cc.moveTo(-27, -4); cc.bezierCurveTo(-24, -23, 24, -23, 27, -4); cc.closePath(); }, W);
    h.shape(c, p, h.ell(0, -20, 6.5, 4), W);
    if (p) {
      line(c, 1.6, B, () => { c.moveTo(-23, 3); c.quadraticCurveTo(0, 8, 23, 3); c.moveTo(-18, -9); c.quadraticCurveTo(0, -14, 18, -9); c.moveTo(-22, 27); c.quadraticCurveTo(0, 31, 22, 27); });
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; h.dot(c, Math.cos(a) * 4.2, 14 + Math.sin(a) * 4.2, 2.7, 'rgba(142,169,204,0.75)'); }
      h.dot(c, 0, 14, 1.7, B);
      line(c, 1.4, B, () => { c.moveTo(-8, 18); c.quadraticCurveTo(-14, 14, -17, 9); c.moveTo(8, 18); c.quadraticCurveTo(14, 15, 16, 10); });
      h.shape(c, 1, h.ell(-15, 10, 3.6, 1.8, -0.8), 'rgba(142,169,204,0.6)', 1); h.shape(c, 1, h.ell(15, 11, 3.6, 1.8, 0.8), 'rgba(142,169,204,0.6)', 1);
      line(c, 1.2, 'rgba(255,255,255,0.8)', () => { c.moveTo(-19, 0); c.quadraticCurveTo(-18, 10, -12, 16); });
    }
  });
  // zh: a little cloth herb pouch tied with string, a sprig peeking out; ja: a small first-aid tin (a white cross on green)
  add('herbpouch', (c, p, h) => {
    const lg = (typeof UI !== 'undefined' && UI.lang) || 'zh';
    if (lg === 'ja') {
      h.shape(c, p, h.rr(-32, -14, 64, 42, 6), '#eeeae0');
      h.shape(c, p, h.rr(-33, -24, 66, 14, 5), '#e2ddd0');
      h.shape(c, p, h.rr(-14, -2, 28, 24, 4), '#3f9a5c', 1.6);
      if (p) {
        h.shape(c, 1, h.poly([[-3.5, 1.5], [3.5, 1.5], [3.5, 6.5], [9, 6.5], [9, 13.5], [3.5, 13.5], [3.5, 18.5], [-3.5, 18.5], [-3.5, 13.5], [-9, 13.5], [-9, 6.5], [-3.5, 6.5]]), '#fffaf0', 1);
        h.shape(c, 1, h.rr(-6, -14, 12, 7, 2), '#b9b2a4', 1.2);
        line(c, 1.2, 'rgba(255,255,255,0.8)', () => { c.moveTo(-27, -20); c.lineTo(20, -20); });
      }
      return;
    }
    h.shape(c, p, cc => { cc.moveTo(-3, -12); cc.quadraticCurveTo(-8, -30, -17, -40); cc.lineTo(-14, -42); cc.quadraticCurveTo(-4, -31, 1, -12); cc.closePath(); }, '#5a8a3a', 1.4);
    h.shape(c, p, cc => { cc.moveTo(1, -12); cc.quadraticCurveTo(6, -26, 15, -34); cc.lineTo(17, -31); cc.quadraticCurveTo(9, -24, 4, -12); cc.closePath(); }, '#5a8a3a', 1.4);
    for (const [x, y, r] of [[-18, -38, -0.8], [-9, -30, 0.7], [-13, -24, -0.6], [16, -31, 0.6], [9, -25, -0.6]]) h.shape(c, p, h.ell(x, y, 6.5, 3.2, r), '#6fae52', 1.6);
    h.shape(c, p, cc => { cc.moveTo(-10, -12); cc.bezierCurveTo(-36, 0, -31, 35, 0, 35); cc.bezierCurveTo(31, 35, 36, 0, 10, -12); cc.closePath(); }, '#b98d5c');
    h.shape(c, p, h.poly([[-12, -11], [-17, -20], [-9, -17], [-4, -23], [1, -17], [7, -22], [10, -16], [16, -20], [12, -11]]), '#c9a070', 1.6);
    if (p) {
      line(c, 2.8, '#c9483a', () => { c.moveTo(-12, -10); c.quadraticCurveTo(0, -6, 12, -10); });
      line(c, 2.2, '#c9483a', () => { c.moveTo(4, -9); c.quadraticCurveTo(13, -3, 9, 7); c.moveTo(4, -9); c.quadraticCurveTo(17, -11, 20, -1); });
      c.setLineDash([3, 3]); line(c, 1.2, 'rgba(90,58,30,0.55)', () => c.arc(0, 13, 14, 0.25, Math.PI - 0.25)); c.setLineDash([]);
      h.dot(c, -14, 8, 3, 'rgba(255,240,210,0.35)');
    }
  });
})();

// ------------------------------------------------------------ part 3's keepsake icons (W-B3), each only if it isn't there yet: the
// great carp's golden scale, the old water gate's key, the surveyor's tape measure, the festival ribbon, the fishing float, the
// dragon boat's paddle
(() => {
  if (typeof ICONS === 'undefined' || !ICONS.add) return;
  const add = (key, fn) => { if (!ICONS.keys.includes(key)) ICONS.add(key, fn); };
  const line = (c, w, col, fn) => { c.beginPath(); fn(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const TAU = Math.PI * 2;
  const fillP = (c, path, col) => { c.beginPath(); path(c); c.fillStyle = col; c.fill(); };
  const star = (c, x, y, r, col) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k & 1 ? r * 0.32 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); };
  // a golden carp scale, tilted: gold with a faint rainbow sheen (pink on one side, teal on the other), its growth rings
  // closing in on the narrow end it grew from, a shine; it glows a little
  add('scale', (c, p, h) => {
    if (p) { const g = c.createRadialGradient(0, 4, 12, 0, 4, 50); g.addColorStop(0, 'rgba(255,212,96,0.7)'); g.addColorStop(1, 'rgba(255,212,96,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 4, 50, 0, TAU); c.fill(); }
    c.save(); c.rotate(-0.55);
    // the outline, or a ring k of the way from the narrow end's focus
    const S = (k = 1) => cc => {
      const P = (x, y) => [x * k, -26 + (y + 26) * k];
      cc.moveTo(...P(0, -38)); cc.bezierCurveTo(...P(12, -28), ...P(31, -8), ...P(29, 11)); cc.bezierCurveTo(...P(27, 30), ...P(13, 37), ...P(0, 37));
      cc.bezierCurveTo(...P(-13, 37), ...P(-27, 30), ...P(-29, 11)); cc.bezierCurveTo(...P(-31, -8), ...P(-12, -28), ...P(0, -38)); cc.closePath();
    };
    let fill = '#e8b23e';
    if (p) { fill = c.createLinearGradient(0, -38, 0, 37); fill.addColorStop(0, '#d99a34'); fill.addColorStop(0.5, '#efbc4c'); fill.addColorStop(1, '#f8d872'); }
    h.shape(c, p, S(), fill);
    if (p) {
      c.save(); c.beginPath(); S()(c); c.clip();
      const g = c.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, 'rgba(255,150,170,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,220,210,0.25)');
      c.fillStyle = g; c.fillRect(-40, -40, 80, 80);
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(160,98,20,0.42)';
      for (const k of [0.74, 0.5, 0.27]) { c.beginPath(); S(k)(c); c.stroke(); }
      fillP(c, cc => { cc.moveTo(-19, -6); cc.quadraticCurveTo(-23, 12, -12, 27); cc.lineTo(-7, 24); cc.quadraticCurveTo(-16, 11, -13, -6); cc.closePath(); }, 'rgba(255,252,230,0.7)');
      line(c, 4, 'rgba(255,244,190,0.6)', () => { c.moveTo(-26, 16); c.bezierCurveTo(-20, 32, 20, 32, 26, 16); });
      c.restore();
    }
    c.restore();
    if (p) { star(c, 27, -28, 10, '#fff6cf'); star(c, -32, 26, 5, 'rgba(255,240,180,0.95)'); star(c, 33, 22, 4, 'rgba(255,240,180,0.9)'); }
  });
  // a big old iron key, a paper tag tied to its bow with red string
  add('gatekey', (c, p, h) => {
    const I = '#66707b';
    c.save(); c.translate(-27, 18); c.rotate(0.22);
    h.shape(c, p, h.poly([[-9, -14], [9, -14], [13, -8], [13, 18], [-13, 18], [-13, -8]]), '#f1e6cc');
    if (p) {
      h.shape(c, 1, h.ell(0, -8, 2.6, 2.6), '#fffaf0', 1.2);
      line(c, 1.6, 'rgba(43,34,53,0.55)', () => { c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(-7, 5); c.lineTo(4, 5); c.moveTo(-7, 10); c.lineTo(6, 10); });
      h.shape(c, 1, h.rr(3, 11, 6, 5, 1), '#c9483a', 1);
    }
    c.restore();
    if (p) line(c, 1.7, '#c4473a', () => { c.moveTo(-25.3, 10.2); c.quadraticCurveTo(-29, -2, -21, -13); });
    c.save(); c.rotate(0.68);
    const bow = cc => { cc.arc(-27, 0, 14, 0, TAU); cc.moveTo(-21, 0); cc.arc(-27, 0, 6, 0, TAU, true); };
    h.shape(c, p, h.poly([[17, 2], [34, 2], [34, 18], [30, 18], [30, 12], [26, 12], [26, 18], [21, 18], [21, 9], [17, 9]]), I);
    h.shape(c, p, h.rr(-15, -4, 50, 8, 3), I);
    h.shape(c, p, h.rr(-16, -6.5, 6, 13, 2), '#56606a', 1.8);
    h.shape(c, p, bow, I);
    if (p) {
      line(c, 1.6, 'rgba(205,214,224,0.75)', () => { c.moveTo(-8, -1.6); c.lineTo(31, -1.6); c.moveTo(-36, -6); c.arc(-27, 0, 10.5, Math.PI * 1.15, Math.PI * 1.6); });
      for (const [x, y, r] of [[4, 1.5, 1.6], [24, 7, 1.4], [-31, 8, 1.8], [-20, -6, 1.2]]) h.dot(c, x, y, r, 'rgba(176,98,52,0.65)');
    }
    c.restore();
  });
  // a yellow tape measure, the tape pulled out a little, its metal hook at the end
  add('tape', (c, p, h) => {
    h.shape(c, p, h.rr(4, 12, 38, 11, 1.5), '#f9e07a');
    h.shape(c, p, h.rr(39, 7, 6, 20, 1.5), '#b3bac2', 1.8);
    h.shape(c, p, h.rr(-40, -27, 52, 52, 13), '#f2c02a');
    h.shape(c, p, h.rr(-26, -34, 16, 8, 2.5), '#3a3a42', 1.8);
    h.shape(c, p, h.ell(-14, -1, 15, 15), '#3a3a42');
    h.shape(c, p, h.ell(-14, -1, 6.5, 6.5), '#cfd5dc', 1.8);
    if (p) {
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(43,34,53,0.75)';
      for (let k = 0; k < 8; k++) { const x = 15 + k * 3.2; c.beginPath(); c.moveTo(x, 12.5); c.lineTo(x, k % 5 === 0 ? 19 : 15.5); c.stroke(); }
      h.dot(c, 31, 18.5, 1.5, '#c9483a');
      line(c, 1.4, 'rgba(43,34,53,0.6)', () => { c.moveTo(-16.5, -3.5); c.lineTo(-11.5, 1.5); });
      line(c, 2, 'rgba(255,248,214,0.8)', () => { c.moveTo(-34, -12); c.quadraticCurveTo(-34, -21, -27, -22); });
      h.dot(c, 4, 16, 2, '#3a3a42');
    }
  });
  // a festival ribbon: a red rosette with a gold disc, a little carp leaping on it, two tails notched at the ends
  add('ribbon', (c, p, h) => {
    h.shape(c, p, h.poly([[-6, 6], [-24, 42], [-17, 37], [-11, 44], [5, 10]]), '#c43d33');
    h.shape(c, p, h.poly([[6, 6], [24, 42], [17, 37], [11, 44], [-5, 10]]), '#d9493d');
    const ros = cc => { for (let k = 0; k <= 24; k++) { const a = k * TAU / 24, r = k & 1 ? 27 : 31; k ? cc.lineTo(Math.cos(a) * r, -10 + Math.sin(a) * r) : cc.moveTo(Math.cos(a) * r, -10 + Math.sin(a) * r); } cc.closePath(); };
    h.shape(c, p, ros, '#e05a4b');
    h.shape(c, p, h.ell(0, -10, 20, 20), '#f3cc5c');
    if (p) {
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(140,40,30,0.5)';
      for (let k = 0; k < 12; k++) { const a = k * TAU / 12; c.beginPath(); c.moveTo(Math.cos(a) * 21, -10 + Math.sin(a) * 21); c.lineTo(Math.cos(a) * 28, -10 + Math.sin(a) * 28); c.stroke(); }
      line(c, 1.3, 'rgba(160,110,30,0.6)', () => c.arc(0, -10, 16.5, 0, TAU));
      c.save(); c.translate(-1, -10); c.rotate(-0.5);
      h.shape(c, 1, h.poly([[8, 0], [17, -7], [14, 0], [17, 7]]), '#ec8a44', 1.5);
      h.shape(c, 1, h.ell(-2, 0, 11, 5.8), '#ec8a44', 1.5);
      h.dot(c, -8.5, -1, 1.4, h.INK);
      c.lineWidth = 1; c.strokeStyle = 'rgba(150,70,30,0.6)'; for (const x of [-2, 3]) { c.beginPath(); c.arc(x, 0, 2.6, -1.2, 1.2); c.stroke(); }
      c.restore();
      line(c, 1.4, 'rgba(255,245,215,0.7)', () => { c.moveTo(-15, 5); c.lineTo(-22, 22); });
    }
  });
  // a red and white fishing float bobbing on the water, its little stick on top, rings spreading
  add('fishfloat', (c, p, h) => {
    h.shape(c, p, h.ell(0, 26, 38, 10), '#8cc9e6');
    h.shape(c, p, h.rr(-2.5, -40, 5, 23, 2.5), '#fffaf0', 1.8);
    h.shape(c, p, h.ell(0, 2, 21, 21), '#fbf6ec');
    h.shape(c, p, cc => { cc.arc(0, 2, 21, Math.PI, 0); cc.closePath(); }, '#d8433a');
    if (p) {
      h.shape(c, 1, h.rr(-2.5, -40, 5, 7, 2.5), '#d8433a', 1.4);
      line(c, 2.2, h.INK, () => { c.moveTo(-21, 2); c.lineTo(21, 2); });
      h.dot(c, -9, -8, 4, 'rgba(255,225,215,0.75)'); h.dot(c, -12, 10, 2.4, 'rgba(255,255,255,0.9)');
      line(c, 1.6, 'rgba(255,255,255,0.85)', () => { c.ellipse(0, 26, 28, 6, 0, Math.PI * 0.08, Math.PI * 0.92); });
      line(c, 1.4, 'rgba(60,120,160,0.55)', () => { c.moveTo(-30, 31); c.quadraticCurveTo(-24, 28, -18, 31); c.moveTo(16, 32); c.quadraticCurveTo(23, 29, 30, 32); });
      line(c, 1.1, 'rgba(43,34,53,0.5)', () => { c.moveTo(0, 23); c.lineTo(0, 30); });
    }
  });
  // a dragon boat's paddle: a T grip, a long shaft, the blade painted red with gold scales and a white tip
  add('paddle', (c, p, h) => {
    c.save(); c.rotate(-0.62);
    const B = cc => { cc.moveTo(-4, 2); cc.bezierCurveTo(-14, 10, -13, 32, -9, 41); cc.quadraticCurveTo(0, 50, 9, 41); cc.bezierCurveTo(13, 32, 14, 10, 4, 2); cc.closePath(); };
    h.shape(c, p, h.rr(-3.2, -42, 6.4, 50, 3), '#c99a5e');
    h.shape(c, p, h.rr(-10, -48, 20, 7, 3.5), '#8a5a32');
    h.shape(c, p, B, '#e2b277');
    if (p) {
      c.save(); c.beginPath(); B(c); c.clip();
      c.fillStyle = '#c9483a'; c.fillRect(-16, 14, 32, 40);
      c.fillStyle = '#fbf3df'; c.fillRect(-16, 38, 32, 14);
      c.fillStyle = '#f0c24f'; c.fillRect(-16, 10, 32, 3.5);
      c.lineWidth = 1.4; c.strokeStyle = '#f0c24f';
      for (const [x, y] of [[-5, 21], [5, 21], [0, 28], [-7, 32], [7, 32]]) { c.beginPath(); c.arc(x, y, 3.6, 0.2, Math.PI - 0.2); c.stroke(); }
      c.restore();
      h.shape(c, 1, B, null);
      line(c, 1.2, 'rgba(255,240,210,0.7)', () => { c.moveTo(-1.2, -38); c.lineTo(-1.2, 0); });
      line(c, 1.2, 'rgba(90,58,30,0.4)', () => { c.moveTo(-3.2, -20); c.lineTo(3.2, -20); c.moveTo(-3.2, -18); c.lineTo(3.2, -18); });
    }
    c.restore();
  });
})();
