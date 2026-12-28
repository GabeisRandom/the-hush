'use strict';
// Vespera part 3 (W-B3), the Dragon Gate Festival's scene: the leap (the great carp leaps through the gate of lanterns and becomes a
// dragon). The story is catchup/vespera_bible.md §11.6; main act 3's chapter 5 (js/ql/zh_vtown3.js, ja_vtown3.js) sends you to
// old.lanterngate late in the chapter, and the contract's errand hook (VES.beforeErrand) plays this first: the chapter resumes (Grandma
// Yin / Segawa-san: «a real dragon!») when it returns true.
//   VESF.leap(e?) → Promise<true>   ≈14 s, skippable (Esc or a click). The old town's dusk turns to a festival night (its sky, fog and
//                                    light, eased back after) and a moon comes out over the hills upriver; the crowd hushes (a caption);
//                                    a gold glow comes down the river from the hill and slips past the water stage, between it and the
//                                    quay; the great carp under it (VESB.carp, or a plain stand-in) leaps through the gate of lanterns,
//                                    and at the top of the leap its scales scatter into light and it becomes the dragon (VESB.dragon, or
//                                    a stand-in), which corkscrews up toward the moon; the lanterns sway, the crowd jumps and cheers (a
//                                    caption). Four shots, all inside the old town: a crane high over the river, down the lane by the stage,
//                                    through the gate from downriver, then up after the dragon. Music: ves_fest (else the pad's own).
//   VESF._.t.leap(o) / hold(s) / skip() / state()   test hooks: play it (o.hold: the scene's clock stops at that second, for a
//                                    screenshot; hold(s) moves the stop, hold(null) lets it run out) · start one, skip it with Esc, and
//                                    check it ended and cleaned up · what's running.
// The arch: the build's own (an object named 'lanterngate' in the old town's root: its children named 'lantern', or marked
// userData.sway, sway), else a stand-in arch of carp lanterns put up for the scene and taken down after. The old town's sky has no moon,
// so the scene brings its own. The carp's way assumes the gate stands just downriver (west) of the water stage, as old.lanterngate's
// spot does: the stage on its stilts fills the river's middle, so the carp comes down the lane between the stage and the quay.
// Only main act 3's own errand plays it (a line id ending in .vtown3): any other errand to the spot goes straight on.
const VESF = (() => {
  if (typeof THREE === 'undefined') return null;
  const PI = Math.PI, TAU = PI * 2;
  const DUR = 14.4;
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const hasVES = () => typeof VES !== 'undefined' && VES && typeof VES.beforeErrand === 'function';
  const snd = (n, ...a) => { try { if (typeof Sound !== 'undefined') Sound.play(n, ...a); } catch (e) { /* */ } };
  const lang = () => { const g = G(), l = g && g.state && g.state.lang; return l === 'ja' ? 'ja' : 'zh'; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const ph = (t, a, b) => clamp01((t - a) / (b - a));          // (how far t is from a to b, 0…1)

  // the two captions: the hush as the glow comes, the cheer as the dragon rises. Each fades in and out on the scene's own clock (a CSS
  // transition wouldn't follow a held or stepped scene)
  const CAP = {
    hush: { zh: '[嘘|xū] …… [你们|nǐ men] [看|kàn] ， [河|hé] [上|shang] ！', ja: 'しっ …… [川|かわ] を [見|み]て ！', en: 'Shh… look, on the river!', a: 0.5, b: 3.5 },
    cheer: { zh: '[鲤鱼|lǐ yú] [变成|biàn chéng] [龙|lóng] [了|le] ！', ja: '[鯉|こい] が [竜|りゅう] に なった ！', en: 'The carp became a dragon!', a: 10.0, b: DUR - 0.4 },
  };
  let capK = '';
  function caption(t) {
    if (typeof document === 'undefined') return;
    const k = Object.keys(CAP).find(n => t >= CAP[n].a && t < CAP[n].b) || '', x = CAP[k];
    let el = document.getElementById('vesf-cap');
    if (!x) { if (el) el.style.opacity = '0'; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'vesf-cap';
      el.style.cssText = 'position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:60;pointer-events:none;text-align:center;' +
        'color:#fff6dc;text-shadow:0 2px 8px rgba(0,0,0,.9),0 0 20px rgba(255,190,90,.5);opacity:0;max-width:80vw;';
      document.body.appendChild(el); capK = '';
    }
    if (capK !== k) {
      const l = lang(); let body = ''; capK = k;
      // (a beginner, before the weave's whole lines begin: the caption is mixed, the English with the words they know in the language,
      // and nothing under it; the user, 2026-12-28: no text all in the language for a beginner)
      let mx = null;
      try { if (typeof STORY !== 'undefined' && STORY.mixHTML && typeof UI !== 'undefined' && UI.wholeStarted && !UI.wholeStarted(LEX.weave())) { const m = STORY.mixHTML(x[l], x.en, { key: 'vesf:' + k, whole: true }); if (m && !m.full && m.html) mx = m.html; } } catch (e) { mx = null; }
      try { body = mx || (typeof CJK !== 'undefined' && CJK.html ? CJK.html(x[l], { lang: l }) : esc(VES.plainT(x[l], l))); } catch (e) { body = esc(x.en); }
      el.innerHTML = `<div style="font-size:32px;font-weight:600;letter-spacing:.04em">${body}</div>` +
        (mx ? '' : `<div style="font-size:17px;opacity:.88;margin-top:6px;font-style:italic">${esc(x.en)}</div>`);
    }
    el.style.opacity = String(Math.min(ph(t, x.a, x.a + 0.4), 1 - ph(t, x.b - 0.5, x.b)).toFixed(3));
  }
  function capOff() { const el = typeof document !== 'undefined' && document.getElementById('vesf-cap'); if (el) el.remove(); capK = ''; }

  // ------------------------------------------------------------ the pieces (all in the old town's pad coordinates, under its build's root)
  const OWN = [];                                   // (geometries, materials, textures of ours, freed after)
  const own = x => { OWN.push(x); return x; };
  function glowTex(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, col] of stops) r.addColorStop(at, col);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return own(new THREE.CanvasTexture(c));
  }
  const basic = (color, o = {}) => own(new THREE.MeshBasicMaterial(Object.assign({ color }, o)));
  function sprite(tex, sx, sy, o = {}) {
    const m = own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false, opacity: o.opacity !== undefined ? o.opacity : 1 }));
    const s = new THREE.Sprite(m); s.scale.set(sx, sy, 1); s.renderOrder = o.order || 5; return s;
  }
  // a glow lying flat on the water (a sprite would stand up off it like a ball): the radial texture on a plane, its light added
  function flatGlow(tex, w, d) {
    const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, d)), own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })));
    m.rotation.x = -PI / 2; m.renderOrder = 4; return m;
  }
  // the stand-in arch: two red posts on the quay and the far bank, a beam bowed over the river, eleven carp lanterns hanging from it
  function standInArch(gx, rz) {
    const g = new THREE.Group(); g.name = 'vesf-arch';
    const zA = rz - 7.2, zB = rz + 7.2, top = 7.4, peak = 9.6;
    const post = own(new THREE.CylinderGeometry(0.16, 0.2, 10.4, 10)), red = basic('#7a2a20');
    for (const z of [zA, zB]) { const m = new THREE.Mesh(post, red); m.position.set(gx, top - 5.2, z); g.add(m); }
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(gx, top, zA), new THREE.Vector3(gx, peak * 2 - top, rz), new THREE.Vector3(gx, top, zB));
    g.add(new THREE.Mesh(own(new THREE.TubeGeometry(curve, 24, 0.13, 6, false)), basic('#a5382a')));
    const body = own(new THREE.SphereGeometry(0.5, 12, 8)), tail = own(new THREE.ConeGeometry(0.3, 0.5, 8)), cord = own(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 4));
    const mats = [basic('#ff6a3a'), basic('#ffb347'), basic('#ff8a3c')], gold = basic('#ffd27a'), ink = basic('#3b2a2a');
    for (let i = 1; i <= 11; i++) {
      const p = curve.getPoint(i / 12), pv = new THREE.Group(); pv.name = 'lantern'; pv.position.copy(p); pv.userData.sway = 1; pv.userData.ph = i * 0.9;
      const c = new THREE.Mesh(cord, ink); c.position.y = -0.35; pv.add(c);
      const b = new THREE.Mesh(body, mats[i % 3]); b.scale.set(1.25, 0.82, 0.82); b.position.y = -1.05; pv.add(b);
      const t = new THREE.Mesh(tail, gold); t.rotation.z = PI / 2; t.position.set(-0.78, -1.05, 0); pv.add(t);
      g.add(pv);
    }
    return g;
  }
  // VG1's gate of lanterns is part of the build's merged meshes, so it's found by its name board: two canvas signs hung back to back under
  // its top, over the river, facing up and down it. Their middle gives the gate's line (x), the river's middle (z) and the top's height.
  function findGate(b) {
    const c = b.root.children.filter(o => o.isMesh && o.material && o.material.map && o.position.y > 4 && o.position.y < 16 && o.position.z > 27 && o.position.z < 42 &&
      Math.abs(Math.abs(o.rotation.y) - PI / 2) < 0.05);
    for (const a of c) for (const d of c) {
      if (a !== d && Math.abs(a.position.x - d.position.x) < 0.3 && Math.abs(a.position.z - d.position.z) < 0.05 && a.rotation.y * d.rotation.y < 0)
        return { x: (a.position.x + d.position.x) / 2, z: a.position.z, h: a.position.y + 1.25, boards: [a, d] };
    }
    return null;
  }
  // stand-ins for VG1's models (VESB.carp / VESB.dragon), the same contract: { root, anim(dt, t), light(k) }
  function plainCarp() {
    const root = new THREE.Group(), inner = new THREE.Group(); root.add(inner);
    const mB = basic('#e8792e', { transparent: true }), mG = basic('#ffc44d', { transparent: true });
    const b = new THREE.Mesh(own(new THREE.SphereGeometry(1, 16, 10)), mB); b.scale.set(2.0, 0.75, 0.6); inner.add(b);
    const tail = new THREE.Mesh(own(new THREE.ConeGeometry(0.7, 1.4, 10)), mG); tail.rotation.z = PI / 2; tail.position.x = -2.3; inner.add(tail);
    return { root, anim: (dt, t) => { tail.rotation.y = Math.sin(t * 7) * 0.35; }, light: k => { mB.opacity = mG.opacity = k; }, glow: () => {} };
  }
  function plainDragon() {
    const root = new THREE.Group(), segs = [], N = 16;
    const geo = own(new THREE.SphereGeometry(0.5, 12, 8)), mats = [basic('#ec4a2e', { transparent: true }), basic('#ffc64c', { transparent: true })];
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, mats[i % 2]); m.scale.setScalar(i === 0 ? 1.7 : 1.25 - i * 0.05); root.add(m); segs.push(m); }
    let tt = 0;
    const api = { root, segs, radius: 2.8, mode: 'curl',
      anim: (dt) => { tt += dt; segs.forEach((m, i) => { const a = tt * 2.2 - i * 0.42; m.position.set(Math.cos(a) * api.radius, -i * 0.42, Math.sin(a) * api.radius); }); },
      light: k => { for (const m of mats) m.opacity = k; } };
    return api;
  }
  // the scales turning to light: gold motes thrown out of the carp's body, drifting up and fading
  function motes(n) {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [];
    const geo = own(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pal = [new THREE.Color('#ffd27a'), new THREE.Color('#fff3a0'), new THREE.Color('#ff9a3c'), new THREE.Color('#ffffff')];
    for (let i = 0; i < n; i++) { const c = pal[i % pal.length]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; vel.push(new THREE.Vector3()); }
    const mat = own(new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    const pts = new THREE.Points(geo, mat); pts.visible = false; pts.frustumCulled = false; pts.renderOrder = 6;
    return {
      pts, life: 0,
      burst(x, y, z, yaw) {
        for (let i = 0; i < n; i++) {
          const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(Math.random());
          const lx = u * 2.0, ly = Math.sin(a) * r * 0.7, lz = Math.cos(a) * r * 0.6;            // (on the carp's body, about 4 m long)
          pos[i * 3] = x + lx * Math.cos(yaw); pos[i * 3 + 1] = y + ly; pos[i * 3 + 2] = z - lx * Math.sin(yaw) + lz;
          vel[i].set((Math.random() - 0.5) * 5.5, 1.2 + Math.random() * 3.8, (Math.random() - 0.5) * 5.5);
        }
        geo.attributes.position.needsUpdate = true; pts.visible = true; this.life = 1; mat.opacity = 1;
      },
      step(dt) {
        if (!pts.visible) return;
        this.life = Math.max(0, this.life - dt / 2.6); mat.opacity = this.life; if (this.life <= 0) { pts.visible = false; return; }
        for (let i = 0; i < n; i++) { const v = vel[i]; v.multiplyScalar(1 - 1.4 * dt); v.y += 0.6 * dt; pos[i * 3] += v.x * dt; pos[i * 3 + 1] += v.y * dt; pos[i * 3 + 2] += v.z * dt; }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }

  // ------------------------------------------------------------ the night: the old town's dusk eased into a festival night for the scene
  // (the sky dome's colors, the fog, the hemisphere and sun lights) and back after. VES sets the light again every frame before its ticks
  // (so this blends over it), the sky and the fog only on the way in (so they're put back by hand, and only while you're still here).
  const NIGHT = { sky: ['#070b26', '#1c1f4c', '#4a3058'], sunK: 0, stars: 1, fog: '#2a2440', hc: '#8090d8', hg: '#221c3a', hi: 0.5, sc: '#ffc27e', si: 0.28 };
  let NT = null;                                    // { k (0 dusk … 1 night), want, fast, u (the dome's uniforms), from, fog, fc }
  const _c = new THREE.Color(), _n = new THREE.Color();
  function skyU() {
    try { const m = G().w3d.scene.children.find(o => o.material && o.material.uniforms && o.material.uniforms.uTop && o.material.uniforms.uStars); return m ? m.material.uniforms : null; } catch (e) { return null; }
  }
  function padFog() { const p = VES.PADS.old, f = p && (typeof p.fog === 'function' ? p.fog() : p.fog); return Array.isArray(f) && f.length >= 3 ? f : ['#c98583', 70, 330]; }
  function nightOn() {
    if (NT) { NT.want = 1; NT.fast = false; return; }
    const u = skyU();
    NT = { k: 0, want: 1, fast: false, u, fog: padFog(), fc: null,
      from: u ? { top: u.uTop.value.clone(), mid: u.uMid.value.clone(), hor: u.uHor.value.clone(), sunK: u.uSunK.value, stars: u.uStars.value } : null };
  }
  function nightOff(fast) { if (NT) { NT.want = 0; NT.fast = !!fast; } }
  const here = () => hasVES() && VES.inside && VES.cur === 'old';
  function nightEnd() {
    if (!NT) return; const N = NT, g = G(); NT = null;
    if (!here() || !g) return;                      // (gone to another pad: VES has set its own sky and fog already)
    const u = N.u, F = N.from;
    if (u && F) { u.uTop.value.copy(F.top); u.uMid.value.copy(F.mid); u.uHor.value.copy(F.hor); u.uSunK.value = F.sunK; u.uStars.value = F.stars; }
    try { g.w3d.setInterior({ fog: N.fog[0], near: N.fog[1], far: N.fog[2] }); } catch (e) { /* */ }
  }
  function nightStep(dt) {
    if (!NT) return;
    const g = G(); if (!g || !here()) { nightEnd(); return; }
    const up = NT.want > NT.k, rate = up ? 1 / 2.4 : 1 / (NT.fast ? 0.6 : 2.6);
    NT.k = up ? Math.min(NT.want, NT.k + dt * rate) : Math.max(NT.want, NT.k - dt * rate);
    if (NT.want === 0 && NT.k <= 0) { nightEnd(); return; }
    const k = ease(NT.k), u = NT.u, F = NT.from;
    if (u && F) {
      u.uTop.value.copy(F.top).lerp(_n.set(NIGHT.sky[0]), k); u.uMid.value.copy(F.mid).lerp(_n.set(NIGHT.sky[1]), k); u.uHor.value.copy(F.hor).lerp(_n.set(NIGHT.sky[2]), k);
      u.uSunK.value = lerp(F.sunK, NIGHT.sunK, k); u.uStars.value = lerp(F.stars, NIGHT.stars, k);
    }
    const fc = '#' + _c.set(NT.fog[0]).lerp(_n.set(NIGHT.fog), k).getHexString();
    if (fc !== NT.fc) { NT.fc = fc; try { g.w3d.setInterior({ fog: fc, near: NT.fog[1], far: NT.fog[2] }); } catch (e) { /* */ } }
    const sc = g.w3d.scene, hemi = sc.children.find(o => o.isHemisphereLight), sun = sc.children.find(o => o.isDirectionalLight);
    if (hemi) { hemi.color.lerp(_n.set(NIGHT.hc), k); hemi.groundColor.lerp(_n.set(NIGHT.hg), k); hemi.intensity = lerp(hemi.intensity, NIGHT.hi, k); }
    if (sun) { sun.color.lerp(_n.set(NIGHT.sc), k); sun.intensity = lerp(sun.intensity, NIGHT.si, k); }
  }

  // ------------------------------------------------------------ the scene
  let S = null;                                     // (the one that's playing)
  const P2 = s => (Array.isArray(s) ? { x: s[0], z: s[1] } : s && typeof s.x === 'number' ? s : null);
  function waterLevel() {
    let up = true; try { if (VES.flag) up = VES.flag('riverUp') !== false; } catch (e) { /* */ }
    const W = typeof VESB !== 'undefined' && VESB ? (up ? VESB.WATER_UP : VESB.WATER) : null;
    return typeof W === 'number' ? W : -1.15;
  }
  function camAt(pos, look, dur = 0.9) {
    const g = G(), p = VES.PADS.old; if (!g || !p) return null;
    const o = { pos: new THREE.Vector3(p.x + pos[0], p.y + pos[1], p.z + pos[2]), look: new THREE.Vector3(p.x + look[0], p.y + look[1], p.z + look[2]), dur, back: 1.4 };
    g.cam.override = o; return o;
  }
  const setV = (v, p, x, y, z) => v.set(p.x + x, p.y + y, p.z + z);
  const crowdOf = () => { try { return typeof VESP !== 'undefined' && VESP && VESP.crowd ? VESP.crowd('old.fest') : null; } catch (e) { return null; } };
  function leap(e) {
    if (e && e.line && !/\.vtown3$/.test(String(e.line))) return Promise.resolve(true);
    if (S) return S.done;
    const g = G(), b = hasVES() && VES.BUILT && VES.BUILT.old;
    if (!g || !b || !b.root || !here()) return Promise.resolve(true);
    const sp = b.spots || {}, lg = P2(sp.lanterngate) || { x: 16.5, z: 24.6 }, st = P2(sp.stage) || { x: 26, z: 25.2 };
    // the gate: VG1's (found by its name board), else a stand-in at the spot. Its arc runs bank to bank (the quay's edge at z 26.6)
    const gate = findGate(b), named = b.root.getObjectByName('lanterngate');
    const gx = gate ? gate.x : lg.x, rz = gate ? gate.z : lg.z > 20 && lg.z < 30 ? 34 : lg.z + 9.4, H = gate ? gate.h : 9.6, wl = waterLevel(), pad = VES.PADS.old;
    const z0 = Math.min(26.6, rz - 4), L = 2 * (rz - z0), arcY = z => H * Math.sin(PI * clamp01((z - z0) / L));
    // the carp's way: down mid-river from the hill, into the lane by the quay (z 27) before the carp float moored east of the water stage
    // (x sx ± 6, z 30…38), under the float's rope, along the stage's front, then the leap: up out of the lane, across the gate's line at
    // its top (well under the arc), toward mid-river
    const sx = st.x, lane = 28.8, zX = Math.min(rz - 1.6, lane + 3.7), apex = Math.min(6.0, arcY(zX) - 1.8);
    const xA = gx + 46, xL = gx + 3.8, xB = gx - 3.8, zB = 2 * zX - lane;
    const zAt = x => lerp(lane, 34, ease(ph(x, sx + 12.5, sx + 21)));
    const swim = p => (p < 0.25 ? p * p / 0.5 : p - 0.125) / 0.875;          // (a gentle start, then steady)
    const top = new THREE.Vector3(gx, apex, zX);
    const root = new THREE.Group(); root.name = 'vesf-leap'; b.root.add(root);
    // what sways: a named gate's lanterns, or our stand-in's; VG1's merged gate can't, but its name board swings on its cords. And a flare
    // of light runs up the arc's lanterns as the dragon goes by
    let arch = named, mine = null;
    if (!arch && !gate) { mine = standInArch(gx, rz); root.add(mine); arch = mine; }
    const sway = []; if (arch) arch.traverse(o => { if (o !== arch && (o.name === 'lantern' || (o.userData && o.userData.sway))) sway.push({ o, rx: o.rotation.x, rz: o.rotation.z, ph: (o.userData && o.userData.ph) || sway.length * 0.7 }); });
    const swing = gate ? gate.boards.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone(), piv: new THREE.Vector3(o.position.x, o.position.y + 0.39, o.position.z) })) : [];
    // the moon, over the hills upriver where the dragon will go (200 m off, 22° up); the glow on the water; the flash of the change
    const MOON = new THREE.Vector3(gx + 200 * Math.cos(0.384) * Math.cos(PI / 9), 200 * Math.sin(0.384), rz + 200 * Math.cos(0.384) * Math.sin(PI / 9));
    const moon = sprite(glowTex([[0, 'rgba(255,253,240,1)'], [0.42, 'rgba(255,246,214,1)'], [0.5, 'rgba(255,236,190,0.55)'], [0.75, 'rgba(255,220,160,0.12)'], [1, 'rgba(255,220,160,0)']]), 22, 22, { add: false, order: 1 });
    moon.position.copy(MOON); moon.material.opacity = 0; root.add(moon);
    const mdir = MOON.clone().sub(top).normalize();
    const gTex = glowTex([[0, 'rgba(255,244,190,1)'], [0.3, 'rgba(255,196,90,0.75)'], [0.7, 'rgba(255,150,40,0.18)'], [1, 'rgba(255,140,30,0)']]);
    const pool = flatGlow(gTex, 9, 4.4), core = sprite(gTex, 2.6, 1.3), flash = sprite(gTex, 2, 2);
    pool.position.set(xA, wl + 0.06, 34); core.position.set(xA, wl + 0.4, 34); core.material.opacity = 0; flash.material.opacity = 0; flash.visible = false;
    root.add(pool, core, flash);
    const flare = []; for (let i = 0; i < 15; i++) { const u = 0.06 + 0.88 * i / 14, z = z0 + L * u, f = sprite(gTex, 1.6, 1.6); f.position.set(gx, arcY(z), z); f.material.opacity = 0; root.add(f); flare.push({ f, u }); }
    // the carp and the dragon (VG1's, or ours)
    let carp = null, drag = null;
    try { if (typeof VESB !== 'undefined' && VESB && VESB.carp) carp = VESB.carp({ s: 1 }); } catch (err) { carp = null; }
    if (!carp || !carp.root) carp = plainCarp();
    try { if (typeof VESB !== 'undefined' && VESB && VESB.dragon) drag = VESB.dragon({ s: 1.15 }); } catch (err) { drag = null; }
    if (!drag || !drag.root) drag = plainDragon();
    carp.root.visible = false; drag.root.visible = false; root.add(carp.root, drag.root);
    try { if (drag.mode !== undefined) drag.mode = 'curl'; if (drag.light) drag.light(0); if (carp.glow) carp.glow(0.5); } catch (err) { /* */ }
    const M = motes(260); root.add(M.pts);
    const qUp = new THREE.Quaternion(), qTo = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), mdir);
    // the crowd (merged, and its few talkers), to jump for joy at the end
    const crowd = crowdOf(), crowdY = crowd && crowd.g ? crowd.g.position.y : 0;
    // the state, the music, the lock, the night
    const was = { song: VES.songOverride, busy: VES.busy };
    VES.songOverride = 'ves_fest'; VES.busy = true; VES.lock(true); nightOn();
    let resolve = null; const done = new Promise(r => { resolve = r; });
    const cue = new Set(); const at = (k, t, fn) => { if (S.t >= t && !cue.has(k)) { cue.add(k); try { fn(); } catch (err) { console.error('[vesf]', k, err); } } };
    const cam = { o: null, k: '' };
    const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finish(true); } };
    const onPtr = ev => { ev.preventDefault(); ev.stopPropagation(); finish(true); };
    addEventListener('keydown', onKey, true); addEventListener('pointerdown', onPtr, true);
    function finish(skipped) {
      if (!S || S.over) return; S.over = true; S.skipped = !!skipped;
      removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', onPtr, true);
      try { if (root.parent) root.parent.remove(root); } catch (err) { /* */ }
      for (const s of sway) { s.o.rotation.x = s.rx; s.o.rotation.z = s.rz; }
      for (const s of swing) { s.o.position.copy(s.p); s.o.quaternion.copy(s.q); }
      try { if (crowd && crowd.g) crowd.g.position.y = crowdY; } catch (err) { /* */ }
      for (const x of OWN.splice(0)) { try { x.dispose(); } catch (err) { /* */ } }
      capOff(); nightOff(skipped);
      VES.songOverride = was.song; VES.busy = was.busy;
      VES.lock(false); g.cam.back = skipped ? 0.6 : 1.4;          // (the glide back to your own view: quick after a skip)
      const t = S.t; S = null; resolve({ t, skipped: !!skipped });
    }
    // the shots (pad coordinates): a crane high over the river looking upriver to the Dragon Gate · down the lane by the stage · through the
    // gate from downriver · easing back and up after the dragon
    const A0 = [gx - 24.5, 23, rz - 1.1], A1 = [gx - 21.5, 21, rz - 1.6], AL0 = [gx + 39.5, 0, rz - 0.6], AL1 = [gx + 35.5, 0, rz - 0.6];
    const D0 = [gx - 14, 4.2, rz - 1.6], D1 = [gx - 16.5, 5.2, rz - 2.2];
    S = { t: 0, hold: null, over: false, skipped: false, done: done.then(() => true), finish, gx, rz, wl,
      step(dt, tt) {
        if (S.over) return;
        S.t = S.hold != null ? Math.min(S.hold, S.t + dt) : S.t + dt;
        const t = S.t;
        if (t < 3.6) {
          if (cam.k !== 'a') { cam.k = 'a'; cam.o = camAt(A0, AL0, 1.4); }
          const u = ease(ph(t, 0, 3.6));
          setV(cam.o.pos, pad, lerp(A0[0], A1[0], u), lerp(A0[1], A1[1], u), lerp(A0[2], A1[2], u));
          setV(cam.o.look, pad, lerp(AL0[0], AL1[0], u), lerp(AL0[1], AL1[1], u), lerp(AL0[2], AL1[2], u));
        } else if (t < 7.6) { if (cam.k !== 'b') { cam.k = 'b'; cam.o = camAt([gx + 1.1, 2.6, lane - 1.1], [gx + 19.5, -0.6, lane + 0.8], 0.001); } }
        else if (t < 9.7) { if (cam.k !== 'c') { cam.k = 'c'; cam.o = camAt([gx - 14, 4.5, rz - 2.6], [gx + 2.5, 3.6, rz - 1.1], 0.001); } }
        else if (cam.k !== 'd') { cam.k = 'd'; cam.o = camAt(D0, [top.x, top.y + 4, top.z], 2.4); }
        // the moon coming out as the night falls
        moon.material.opacity = Math.min(ease(ph(t, 0.4, 3.0)), 1 - ease(ph(t, DUR - 0.5, DUR)));
        // the glow coming down the river: the carp under it from 3.6 s, into the lane by the stage
        const p = ph(t, 0.6, 7.6), x = lerp(xA, xL, swim(p)), z = zAt(x), dz = z - zAt(x + 0.5);
        const gOn = Math.min(ease(ph(t, 0.6, 1.6)), 1 - ph(t, 7.7, 8.4));
        pool.position.set(x - 0.6, wl + 0.06, z); pool.rotation.z = Math.atan2(-dz, -0.5);
        pool.material.opacity = gOn * (0.8 + Math.sin(tt * 5) * 0.15); core.position.set(x - 0.4, wl + 0.45, z); core.material.opacity = gOn * 0.85;
        if (t >= 3.6 && t < 7.6) {
          carp.root.visible = true; carp.root.position.set(x, wl + Math.sin(tt * 1.7) * 0.05, z); carp.root.rotation.set(0, Math.atan2(-dz, -0.5), 0);
          try { if (carp.light) carp.light(ease(ph(t, 3.6, 4.3))); if (carp.glow) carp.glow(0.5 + 0.5 * ph(t, 3.6, 7.6)); } catch (err) { /* */ }
        }
        // the leap (7.6–9.2 s, its top over the gate's line at 8.4 s): gone into light at the top
        if (t >= 7.6 && t < 9.2) {
          const u = ph(t, 7.6, 9.2), hx = xB - xL, hz = zB - lane, hl = Math.hypot(hx, hz);
          carp.root.visible = true; carp.root.position.set(lerp(xL, xB, u), wl + Math.sin(u * PI) * (apex - wl), lerp(lane, zB, u));
          carp.root.rotation.set(0, Math.atan2(-hz, hx), Math.atan2(Math.cos(u * PI) * PI * (apex - wl), hl));
          try { if (carp.light) carp.light(1 - ease(ph(t, 8.4, 8.95))); if (carp.glow) carp.glow(1); } catch (err) { /* */ }
        }
        if (t >= 9.2) carp.root.visible = false;
        caption(t);
        at('chime', 3.7, () => snd('chime'));
        at('jump', 7.6, () => snd('swoosh'));
        at('burst', 8.4, () => {
          M.burst(top.x, top.y, top.z, Math.atan2(-(zB - lane), xB - xL)); snd('chime'); flash.visible = true;
          try { g.w3d.fx.sparkle(pad.x + top.x, pad.y + top.y, pad.z + top.z, 40, ['#ffd27a', '#fff3a0', '#ffffff']); } catch (err) { /* */ }
        });
        if (flash.visible) {
          const u = ph(t, 8.4, 9.1); flash.position.copy(top); flash.scale.setScalar(2 + 13 * ease(u)); flash.material.opacity = 1 - u;
          if (u >= 1) flash.visible = false;
        }
        M.step(dt);
        // the dragon: out of the light at the top of the leap, corkscrewing up toward the moon (its turns' axis leaning that way)
        if (t >= 8.4) {
          const r = drag.root, u = ease(ph(t, 8.6, DUR + 0.8));
          r.visible = true; r.position.copy(top).addScaledVector(mdir, 28 * u);
          r.quaternion.copy(qUp).slerp(qTo, 0.6 * ease(ph(t, 9.2, 12.5)));
          if (drag.radius !== undefined) drag.radius = 2.8 + 1.6 * ease(ph(t, 9, 13));
          try { if (drag.light) drag.light(Math.min(ease(ph(t, 8.4, 9.4)), 1 - ease(ph(t, DUR - 0.5, DUR)))); } catch (err) { /* */ }
          if (cam.k === 'd' && cam.o) {
            const v = ease(ph(t, 9.7, DUR)); setV(cam.o.pos, pad, lerp(D0[0], D1[0], v), lerp(D0[1], D1[1], v), lerp(D0[2], D1[2], v));
            _v.copy(r.position).lerp(MOON, 0.07 * ease(ph(t, 10.5, DUR))); setV(cam.o.look, pad, _v.x, _v.y, _v.z);
          }
        }
        // the lanterns: a breath before, a big sway as the dragon goes up past them (the name board swinging on its cords), and a flare of
        // light running down the arc from the top, where the carp changed, to both banks
        const A = 0.05 + 0.32 * ph(t, 8.4, 9.4) * (1 - 0.6 * ph(t, 10.5, DUR));
        for (const s of sway) { s.o.rotation.x = s.rx + Math.sin(tt * 2.1 + s.ph) * A; s.o.rotation.z = s.rz + Math.sin(tt * 1.6 + s.ph * 1.3) * A * 0.5; }
        for (const s of swing) {
          const th = Math.sin(tt * 2.3) * A * 0.8; _q.setFromAxisAngle(_z, th); s.o.quaternion.copy(_q).multiply(s.q);
          s.o.position.set(s.piv.x + 0.39 * Math.sin(th), s.piv.y - 0.39 * Math.cos(th), s.piv.z);
        }
        for (const { f, u } of flare) { const s0 = 8.4 + Math.abs(u - 0.5) * 1.2, k = ph(t, s0, s0 + 0.3) * (1 - ph(t, 10.2, 12.0)); f.material.opacity = k * (0.75 + Math.sin(tt * 7 + u * 20) * 0.25); }
        // the crowd cheers: they jump, the talkers each in their own time
        at('cheer', 10.0, () => snd('fanfare'));
        if (t >= 10.0 && t < 12.8) {
          const k = 1 - ph(t, 11.6, 12.8);
          try { if (crowd && crowd.g) crowd.g.position.y = crowdY + Math.max(0, Math.sin((t - 10.0) * TAU * 1.5)) * 0.13 * k; } catch (err) { /* */ }
          try { if (crowd && crowd.talkers) crowd.talkers.forEach((P, i) => { if (P.body) P.body.position.y = Math.max(0, Math.sin((t - 10.0) * TAU * 1.7 + i * 1.3)) * 0.18 * k; }); } catch (err) { /* */ }
        } else if (crowd && crowd.g && t >= 12.8) crowd.g.position.y = crowdY;
        for (const [k, t0, dx, dz] of [['f1', 10.6, -4, 2], ['f2', 11.4, 6, -1], ['f3', 12.2, 1, 4]]) {
          at(k, t0, () => { const q = drag.root.position; try { g.w3d.fx.sparkle(pad.x + q.x + dx, pad.y + q.y - 2 + Math.random() * 3, pad.z + q.z + dz, 30, ['#ffd27a', '#ff7a4a', '#fff3a0']); } catch (err) { /* */ } });
        }
        try { if (carp.root.visible && carp.anim) carp.anim(dt, tt); if (drag.root.visible && drag.anim) drag.anim(dt, tt); } catch (err) { /* */ }
        if (t >= DUR) finish(false);
      } };
    return S.done;
  }
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
  function step(dt, t) {
    if (S) { try { S.step(dt, t); } catch (e) { console.error('[vesf] leap', e); try { S.finish(true); } catch (e2) { /* */ } } }
    try { nightStep(dt); } catch (e) { console.error('[vesf] night', e); NT = null; }
  }

  // ------------------------------------------------------------ the hooks: the errand's (again on the old town's first build, in case VES
  // came up later) and VES's per-frame tick
  function reg() { try { if (hasVES()) VES.beforeErrand('old.lanterngate', e => leap(e)); } catch (e) { console.error('[vesf] hook', e); } }
  reg();
  try { if (typeof VES !== 'undefined' && VES && VES.onBuild) VES.onBuild(id => { if (id === 'old') reg(); }); } catch (e) { /* */ }
  try { if (typeof VES !== 'undefined' && VES && VES.tick) VES.tick(step); } catch (e) { /* */ }

  // ------------------------------------------------------------ tests (the game never calls these)
  const t = {
    leap(o = {}) { const p = leap({ line: lang() + '.vtown3' }); if (S && o.hold != null) S.hold = o.hold; return p; },
    hold(s) { if (S) S.hold = s; return !!S; },
    state() { return S ? { t: +S.t.toFixed(2), hold: S.hold, over: S.over, night: NT ? +NT.k.toFixed(2) : 0 } : { t: null, night: NT ? +NT.k.toFixed(2) : 0 }; },
    async skip() {
      const g = window.__g; if (!g || !here()) return { ok: false, why: 'not in the old town' };
      let res = null; const p = leap({ line: lang() + '.vtown3' }).then(v => { res = v; });
      const started = !!S; await g.go(2.0);
      const tAt = S ? S.t : null;
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      for (let i = 0; i < 10 && !res; i++) await g.go(0.05);
      await p;
      const b = VES.BUILT.old, left = b && b.root ? !!b.root.getObjectByName('vesf-leap') : false;
      await g.go(1.0);                              // (the night eases back)
      const u = skyU(), F = VES.PADS.old.sky, dusk = !NT && (!u || !F || '#' + u.uTop.value.getHexString() === String(F[0]).toLowerCase());
      const ok = started && res === true && !S && !left && !document.getElementById('vesf-cap') && !VES.busy && !g.sim.lock && G().cam.override === null && dusk;
      return { ok, started, skippedAt: tAt, left, busy: VES.busy, lock: g.sim.lock, cam: G().cam.override === null ? 'free' : 'held', dusk };
    },
  };
  return { leap, DUR, CAP, _: { t, get S() { return S; }, get NT() { return NT; } } };
})();
