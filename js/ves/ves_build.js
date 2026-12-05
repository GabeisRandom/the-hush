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
const VESB = (() => {
  if (typeof THREE === 'undefined' || typeof TK === 'undefined') return null;
  const INK = '#2b2235', G = TK.G, M4 = TK.M4, TAU2 = Math.PI * 2, PI = Math.PI;
  const WATER = -2.3;                       // the canals' water: low, a meter under the old marks on the walls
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
      build(parent, o = {}) {
        const out = [];
        const ov = !!o.over;
        if (solid.length) { const m = new THREE.Mesh(TK.merge(solid), o.mat || vcMat(o.fade !== false, ov ? { over: true } : {})); m.castShadow = o.shadow !== false; m.receiveShadow = true; parent.add(m); out.push(m); }
        if (glow.length) { const m = new THREE.Mesh(TK.merge(glow), glowMat(o.fade !== false, ov)); m.castShadow = false; parent.add(m); out.push(m); }
        if (hull.length && o.hull !== false) { const h = new THREE.Mesh(TK.merge(hull), inkMat(o.fade !== false, ov)); h.castShadow = false; parent.add(h); out.push(h); }
        return out;
      },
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
    });
    tex.anisotropy = 4;
    return (SIGNTEX[k] = tex);
  }
  function sign(text, w, h, o = {}) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex(text, Object.assign({ w, h }, o)), side: o.double ? THREE.DoubleSide : THREE.FrontSide, fog: true }));
  }
  // the sign keys each pad asks T.sign for (ves_text.js); until it has one, a stand-in in the language
  const SIGNS = { station: ['station', 'timetable', 'map', 'gate', 'ferry'], old: ['bridge', 'stage', 'teahouse', 'shrine', 'well', 'inn', 'ferry'], market: ['market', 'notice', 'stall', 'lamp', 'ferry'], inn: ['desk', 'rules', 'kitchen'] };
  const FALL = {
    zh: { station: '晚霞镇站', timetable: '开往阿尔巴', map: '导游图', gate: '晚霞镇', ferry: '渡船', bridge: '古石桥', stage: '水上戏台', teahouse: '茶馆', shrine: '河神小庙', well: '古井', inn: '晚霞客栈', market: '夜市', notice: '通知', stall: '阿福煎饼', lamp: '大灯笼', desk: '前台', rules: '住店须知', kitchen: '厨房' },
    ja: { station: 'ベスペラ駅', timetable: 'アルバ行き', map: '案内図', gate: 'ようこそ ベスペラ へ', ferry: '渡し舟', bridge: '石橋', stage: '水上舞台', teahouse: '茶屋', shrine: '水神さま', well: '古井戸', inn: '旅館 ゆうばえ', market: '夜市', notice: 'お知らせ', stall: 'たこ焼き', lamp: '大提灯', desk: 'フロント', rules: 'お客さまへ', kitchen: '厨房' },
  };
  const langNow = () => { try { const g = typeof window !== 'undefined' && window.__g && window.__g.state; return (g && g.lang) || (typeof LEX !== 'undefined' && LEX.lang) || 'zh'; } catch (e) { return 'zh'; } };
  const sgn = (T, k) => { let s = ''; try { s = T && T.sign ? T.sign(k) : ''; } catch (e) { /* */ } return s || (FALL[langNow()] || FALL.zh)[k] || ''; };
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
  const RIPPLE = (() => {
    const t = TK.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#26454a'; c.fillRect(0, 0, w, h);
      const R = rng(17); c.lineCap = 'round';
      for (let i = 0; i < 38; i++) {
        const x = R() * w, y = R() * h, L = 16 + R() * 46, bend = 3 + R() * 4, lw = 2 + R() * 2.5;
        c.strokeStyle = i % 6 === 0 ? 'rgba(122,168,160,0.5)' : 'rgba(64,104,104,0.85)'; c.lineWidth = lw;
        for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.quadraticCurveTo(x + dx + L / 2, y + dy - bend, x + dx + L, y + dy); c.stroke(); }
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
  function water(root, rects) {
    const pos = [], uv = [];
    for (const [x0, x1, z0, z1] of rects) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { pos.push(x, 0, z); uv.push(x / 7, z / 7); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: RIPPLE, color: '#ffffff' }));
    m.position.y = WATER; m.receiveShadow = false; root.add(m);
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
    const mesh = new THREE.Mesh(g, m); mesh.position.y = WATER + 0.03; mesh.renderOrder = 2; mesh.frustumCulled = false; root.add(mesh);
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
    return { rect, hole, spot: { x: spx, z: spz, yaw: ry }, boatAt: { x: bx, z: bz, ry: Math.atan2(-pz, px), y: WATER }, sign: [qx - dx * 0.08, 2.05, qz - dz * 0.08, ry], read: [rx, rz] };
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
        Bf.box(-2.4, 2.2, -2.6, 5.4, 7.6, 0.5, '#4d3a2c', { ink: 0.04, ry: 0.35, rz: 0.06 });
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
    const Bt = K.Bt, tilt = o.float ? 0 : (o.tilt || 0.12);
    Bt.at(x, WATER + (o.float ? 0 : 0.1), z, ry, () => Bt.atM(new THREE.Matrix4().makeRotationX(tilt), () => boatPieces(Bt, K.HL, { lamp: false, oar: false, roof: o.roof })));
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
    if (K.over) K.over.build(K.root, { shadow: true, over: true });
    halos(K.root, K.HL);
    const sh = shimmer(K.root, K.SH), wl = willows(K.root, K.wil);
    if (K.wat.length) water(K.root, K.wat);
    const anims = K.anims;
    return { root: K.root, solids: K.solids, ground: K.ground, map: (ctx, k) => K.pm.draw(ctx, k), spots: K.spots, signs: K.signs, walk: o.walk, indoor: !!o.indoor,
      anim(dt, t) { RIPPLE.offset.set(t * 0.012, t * 0.005); if (sh) sh.userData.uT.value = t; if (wl) wl.userData.sway(t); for (const f of anims) f(dt, t); } };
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
  const stopName = (T, k) => { let s = ''; try { s = T && T.stop ? T.stop(k) : ''; } catch (e) { /* */ } return s || ({ zh: { station: '车站', old: '古镇', market: '夜市' }, ja: { station: '駅', old: '古町', market: '夜市' } }[langNow()] || {})[k] || ''; };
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
  // the water stage on its stilts in the river (its front toward −z, the bank): dusty, its curtain drawn, its lanterns dead, a faded carp
  // on its board, a carp weathervane on the roof
  function waterStage(K, cx, cz) {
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
      for (let i = 0; i < 4; i++) Bt.box(0, FY + 0.9 + i * 0.55, 3.66, W - 1.4, 0.08, 0.03, '#7a8a8a', { ink: 0 });
      for (const s of [-1, 1]) Bt.box(s * 5.85, FY + 2.45, 1.0, 0.25, 4.5, 5.4, '#5e534d', { ink: 0.04 });
      for (const s of [-1, 1]) { Bt.cyl(s * 5.6, FY + 2.4, -3.7, 0.2, 4.6, RED, { ink: 0.03 }); Bt.box(s * 5.6, FY + 0.25, -3.7, 0.5, 0.2, 0.5, '#4a3a32', { ink: 0.02 }); }
      Bt.box(0, FY + 4.62, -3.7, W + 0.2, 0.42, 0.36, RED, { ink: 0.03 }).box(0, FY + 5.25, -3.82, 3.45, 1.05, 0.12, '#4a3424', { ink: 0.03 });
      // the curtain, drawn: folds of faded red, a valance
      for (let i = 0; i < 16; i++) { const x = -5.1 + i * 0.68; Bt.box(x, FY + 2.25, -3.35 + (i % 2) * 0.08, 0.7, 4.0, 0.08, i % 2 ? '#5e2a30' : '#6b3038', { ink: 0 }); }
      Bt.box(0, FY + 4.15, -3.48, W - 0.8, 0.5, 0.1, '#7a3a3e', { ink: 0.02 });
      for (let i = 0; i < 12; i++) Bt.box(-5.0 + i * 0.91, FY + 3.86, -3.5, 0.5, 0.14, 0.08, '#8a6a3a', { ink: 0 });
      // the roof: hipped, its corners turned up; the carp weathervane
      const ry0 = FY + 4.85;
      Bt.pyr(0, ry0, 0.1, W + 2.6, 2.4, D + 2.4, ROOF, { ink: 0.06 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bt.bar(sx * (W / 2 + 0.6), ry0 + 0.05, 0.1 + sz * (D / 2 + 0.6), sx * (W / 2 + 1.5), ry0 + 0.55, 0.1 + sz * (D / 2 + 1.5), 0.14, ROOF, { t2: 0.28, ink: 0.03 });
      Bt.cyl(0, ry0 + 2.6, 0.1, 0.04, 1.3, INK, { ink: 0 });
      Bt.ball(0.05, ry0 + 3.1, 0.1, 0.42, 0.17, 0.06, '#b8683a', { ink: 0.015 }).box(0.55, ry0 + 3.14, 0.1, 0.3, 0.3, 0.04, '#a5592e', { ink: 0.015, rz: 0.6 }).ball(-0.2, ry0 + 3.15, 0.15, 0.03, 0.03, 0.03, INK, { ink: 0 });
      // the dead lanterns at the front's corners (grey paper, unlit), one torn
      for (const s of [-1, 1]) {
        const x = s * 5.1, y = FY + 3.85, z = -4.3;
        Bt.box(x, y + 0.55, z, 0.02, 0.3, 0.02, INK, { ink: 0 }).ball(x, y, z, 0.3, 0.36, 0.3, s < 0 ? '#a89c8a' : '#988c7a', { ink: 0.02, lo: true });
        Bt.cyl(x, y + 0.36, z, 0.15, 0.08, '#2f2622', { ink: 0 }).cyl(x, y - 0.36, z, 0.15, 0.08, '#2f2622', { ink: 0 });
        if (s > 0) Bt.box(x + 0.18, y - 0.1, z - 0.18, 0.04, 0.3, 0.2, '#3a2c26', { ink: 0, ry: 0.6 });
      }
      // a few steps down to the water at its side (the old landing), dry now
      for (let i = 0; i < 4; i++) Bt.box(6.4 + i * 0.01, FY - 0.25 - i * 0.55, -1.8 + i * 0.6, 0.9, 0.18, 0.6, '#6b5444', { ink: 0.02 });
    });
    const cb = sign('', 3.25, 0.88, { draw: drawCarp, drawKey: 'carp', bg: '#6d4a3a' }); cb.position.set(cx, FY + 5.25, cz - 3.9); cb.rotation.y = PI; K.root.add(cb);
    K.pm.rect(cx - W / 2, cx + W / 2, cz - D / 2, cz + D / 2, '#5a4a40', true);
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
  // ------------------------------------------------------------ the old town (90 × 80): the canal through its middle (three bridges: the big
  // stone arch, a flat slab bridge, a little arch), the river along the south with the ferry's pier and the dark water stage on its stilts,
  // white houses and dark roofs in rows (the inn's front and door, the closed teahouse), the well's little square, the river god's shrine by
  // the water, willows, lantern strings over the canal, boats left on the mud
  B.old = (P, T) => {
    const K = frame(P, T), Bt = K.Bt, HL = K.HL, pm = K.pm;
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
    K.house({ x: 15.5, z: -15, w: 11, d: 10, fl: 2, face: 's', shut: true, lit: 0.25, seed: 45 });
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
    K.house({ x: 13, z: 14.5, w: 8, d: 9, fl: 2, face: 'w', door: 0, lit: 0.65, seed: 35 });
    K.house({ x: 24, z: 14, w: 8, d: 8, fl: 1, face: 'n', pent: true, door: -1.5, lit: 0.6, seed: 36 });
    K.house({ x: 32, z: 14.5, w: 8, d: 9, fl: 2, face: 'n', door: 1, lit: 0.6, lant: 'cream', seed: 37 });
    K.house({ x: 41.5, z: 14, w: 7, d: 8, fl: 2, face: 'n', door: 0, lit: 0.55, seed: 38 });
    lampPost(K, 7.4, 11.0, { k: 'cream' }); pot(Bt, -1.8, 11.0, 0.9); K.C(-1.8, 11.0, 0.35); pot(Bt, 7.8, 18.4, 0.8, '#6d8a4a'); K.C(7.8, 18.4, 0.3);
    bench(Bt, 3, 18.4, PI); K.S(3, 18.4, 0.95, 0.3);
    Bt.cyl(0.6, 1.2, 15, 0.16, 2.4, '#5b4c3e', { ink: 0.02 }).ball(0.6, 3.0, 15, 1.6, 1.3, 1.6, '#55744a', { ink: 0.04, lo: true }); K.C(0.6, 15, 0.3);
    // the gates at the street's ends: the way to the station (west), to the night market (east); their boards name the way
    { const m = gateArch(Bt, HL, -44.2, 6.4, PI / 2, 5.4, { h: 4.4 }); K.board('', m[0] + 0.1, m[1], m[2], PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'station') }); K.C(-44.2, 3.7, 0.48); K.C(-44.2, 9.1, 0.48); }
    { const m = gateArch(Bt, HL, 44.2, 23.2, PI / 2, 5.2, { h: 4.4 }); K.board('', m[0] - 0.1, m[1], m[2], -PI / 2, 2.4, 0.8, { bg: '#3e2a22', fg: '#ffd88a', px: 512, text: stopName(T, 'market') }); K.C(44.2, 20.6, 0.48); K.C(44.2, 25.8, 0.48); }
    gwall(K, 44.7, -9.9, 44.7, -3.8, 2.2); gwall(K, 44.7, 3.8, 44.7, 9.8, 2.2); gwall(K, -44.7, 19.3, -44.7, 26.4, 2.2);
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
    // the water stage, its bank (a bench facing it, its board, a faded carp banner)
    waterStage(K, 26, 34);
    bench(Bt, 30.5, 25.2, 0); K.S(30.5, 25.2, 0.95, 0.3);
    Bt.at(20.6, 0, 25.95, 0, () => { for (const s of [-1, 1]) Bt.cyl(s * 0.62, 0.75, 0, 0.05, 1.5, WOODD, { ink: 0.02 }); Bt.box(0, 1.45, 0.02, 1.4, 0.6, 0.06, '#4a3424', { ink: 0.02 }); });
    K.board('stage', 20.6, 1.45, 25.9, PI, 1.3, 0.5, { bg: '#d9c9a4', fg: '#3a3036', px: 384 }); K.S(20.6, 25.95, 0.7, 0.1); K.read('stage', 20.6, 24.7);
    Bt.cyl(34.2, 2.2, 25.9, 0.05, 4.4, WOODD, { ink: 0.02 }).bar(34.2, 4.3, 25.9, 35.0, 4.3, 25.9, 0.05, WOODD, { ink: 0.01 }); K.C(34.2, 25.9, 0.12);
    { const b = sign('', 0.72, 2.0, { draw: drawBanner, drawKey: 'carpbanner', bg: '#b9a888', double: true }); b.position.set(34.62, 3.25, 25.9); K.root.add(b); }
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
    K.spot('entry', -40, 6.4, PI / 2); K.spot('toStation', -43, 6.4, PI / 2); K.spot('toMarket', 43, 23.2, -PI / 2);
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
    const NK = ['empty', 'covered', 'empty', 'empty', 'cook', 'empty', 'furled', 'board', 'empty', 'covered', 'empty', 'empty', 'furled', 'empty'];
    let cook = null;
    NK.forEach((k, i) => { const x = -31.2 + i * 4.8; if (k === 'board') return; const r = stall(K, x, -12.8, 0, k, { c: i, seed: i }); if (k === 'cook') cook = r; });
    ['empty', 'furled', 'empty', 'covered', 'empty', 'empty'].forEach((k, i) => stall(K, -31.2 + i * 4.8, 2.8, PI, k, { c: i + 2, seed: i + 3 }));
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
  // ------------------------------------------------------------ the build
  function build(id, P, T) {
    const f = B[id]; if (!f || !P) return null;
    return f(P, T);
  }
  return { build, U, WATER, SIGNS, BOAT, TRAIN, boat, train, Batch, sign, signTex, painter, vcMat, inkMat, glowMat, halos, B };
})();
