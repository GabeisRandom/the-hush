'use strict';
// Chapter 5, «Meridiana», wave 3b (CH5-W3b): city hall's 3D, in mer_build.js's drawing rule (merged batches, one solid mesh and one ink
// hull per pad, the dither on walls between the camera and you). Two new pads (mer_cabildo.js places them in a fourth row, z −240):
//   B.salon   the council chamber of the Palacio Municipal (indoors): the dais and the council's bench (Alcaldesa Garza in the middle,
//             concejal Arriaga, Sra. Quintanilla), the lectern and its microphone, the public's benches, the brass meridian line down the
//             middle aisle and its noon mark under the dome's eye (a shaft of light: o.beam(k)), the permits window, the public hearings'
//             table, the spiral stair up to the dome.
//   B.cupula  the gallery around the dome's lantern, 48 meters over the plaza: the balustrade, the lantern's columns, the eye in its
//             floor (the hall far below, the line), the nest of newspaper strips, the stair hut; the old center and the city all around;
//             the noon sunbeam (o.beam(on)); the echoes' whirl (o.storm.on).
//   MERB.cityDoors(root)  the Palacio's doors standing open, on the plaza (mer_cabildo.js adds it once the council meets).
(() => {
  if (typeof MERB === 'undefined' || !MERB || typeof THREE === 'undefined') return;
  const { Batch, sign, skyline, hills, painter, noiseCloud, vcMat, roofGardens, ground } = MERB;
  const TAU2 = Math.PI * 2, INK = '#2b2235';
  const B = MERB.B;
  // a soft shaft of light (additive: it never hides anyone)
  function shaft(r, h, color) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, h, 24, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 5; return m;
  }
  // ---------------------------------------------------------------- the council chamber
  B.salon = (P, T) => {
    const root = new THREE.Group(), Bt = Batch(), Gl = Batch(), solids = [], signs = [], spots = {};
    const S = (x, z, hw, hd, rot = 0) => solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot });
    const C = (x, z, r) => solids.push({ x: P.x + x, z: P.z + z, r });
    // the floor: warm stone, the middle aisle in pale marble
    ground(root, [[-24, 24, -22, 22, 0, 0, '#d9c6a6'], [-1.6, 1.6, -11, 21.6, 0.01, 0, '#ece2cc'], [-15.4, 15.4, -21.6, -12.2, 0.01, 0, '#c9b593']]);
    for (let x = -23; x < 24; x += 2) Bt.box(x, 0.015, 0, 0.04, 0.01, 44, '#cdb894', { ink: 0 });
    // the walls: tall on three sides (wainscot, pilasters, tall windows), low on the plaza's side (the camera looks over it), the ceiling
    // with the dome's eye over the noon mark
    const WALL = '#efe2c8', WOOD = '#8a5f3e', TRIM = '#c9a46a', HW = 8.4;
    Bt.box(0, HW / 2, -22.2, 48.4, HW, 0.4, WALL, { ink: 0.04 }).box(-24.2, HW / 2, 0, 0.4, HW, 44.4, WALL, { ink: 0.04 }).box(24.2, HW / 2, 0, 0.4, HW, 44.4, WALL, { ink: 0.04 });
    Bt.box(0, 0.6, -21.96, 48, 1.2, 0.08, WOOD, { ink: 0 }).box(-23.96, 0.6, 0, 0.08, 1.2, 44, WOOD, { ink: 0 }).box(23.96, 0.6, 0, 0.08, 1.2, 44, WOOD, { ink: 0 });
    for (const s of [-1, 1]) for (let z = -18; z <= 18; z += 6) Bt.box(s * 23.75, HW / 2, z, 0.5, HW, 0.7, '#e4d4b4', { ink: 0.02 });
    for (const s of [-1, 1]) for (const z of [-15, -9, -3, 3, 9, 15]) { Bt.box(s * 23.92, 4.6, z, 0.06, 4.4, 2.2, '#f4eee2', { ink: 0 }).box(s * 23.88, 4.6, z, 0.06, 4.0, 1.8, '#4f6d8f', { ink: 0 }).ball(s * 23.88, 6.6, z, 0.06, 0.9, 0.9, '#4f6d8f', { ink: 0 }); }
    S(0, -22.2, 24.2, 0.3); S(-24.2, 0, 0.3, 22.2); S(24.2, 0, 0.3, 22.2);
    // (the plaza's side: low, with the doors in the middle)
    for (const s of [-1, 1]) { Bt.box(s * 13.4, 1.4, 22.2, 21.2, 2.8, 0.4, WALL, { ink: 0.04 }); S(s * 13.4, 22.2, 10.6, 0.3); }
    Bt.box(0, 2.95, 22.2, 4.4, 0.3, 0.5, TRIM, { ink: 0.03 }); for (const s of [-1, 1]) Bt.box(s * 2.15, 1.4, 22.2, 0.3, 2.8, 0.5, TRIM, { ink: 0.02 });
    for (const s of [-1, 1]) Bt.box(s * 1.6, 1.3, 21.6, 0.08, 2.6, 1.2, '#7a4b2c', { ink: 0.02, ry: s * 0.4 });
    const CY = 9.2;
    for (const [x0, x1, z0, z1] of [[-24.4, 24.4, -22.4, 2.4], [-24.4, 24.4, 5.6, 22.4], [-24.4, -1.6, 2.4, 5.6], [1.6, 24.4, 2.4, 5.6]]) Bt.box((x0 + x1) / 2, CY, (z0 + z1) / 2, x1 - x0, 0.3, z1 - z0, '#e8dcc0', { ink: 0 });
    for (let z = -20; z <= 20; z += 5) if (Math.abs(z - 4) > 2) Bt.box(0, CY - 0.3, z, 48, 0.3, 0.4, WOOD, { ink: 0 });
    for (const s of [-1, 1]) Bt.box(s * 1.75, CY - 0.25, 4, 0.2, 0.4, 3.4, TRIM, { ink: 0 }); for (const s of [-1, 1]) Bt.box(0, CY - 0.25, 4 + s * 1.75, 3.4, 0.4, 0.2, TRIM, { ink: 0 });
    // the dais and the council's bench; their three chairs (the mayor's tallest); the city's emblem: a sun over the meridian
    Bt.box(0, 0.3, -17, 30.4, 0.6, 9.2, WOOD, { ink: 0.03 }).box(0, 0.15, -12.1, 30.4, 0.3, 0.8, '#7a4b2c', { ink: 0.02 }); S(0, -16.8, 15.3, 4.9);
    Bt.box(0, 1.0, -14.1, 20.4, 0.8, 0.2, '#7a4b2c', { ink: 0.03 }).box(0, 1.44, -14.6, 20.8, 0.08, 1.2, TRIM, { ink: 0.02 });
    for (const x of [-5.5, 0, 5.5]) Bt.box(x, 1.0, -13.98, 1.6, 0.3, 0.04, '#e8c34a', { ink: 0 });
    for (const [x, h] of [[-5.5, 1.3], [0, 1.8], [5.5, 1.3]]) { Bt.box(x, 1.05, -16.0, 0.8, 0.1, 0.8, '#9a3c40', { ink: 0.01 }).box(x, 1.1 + h / 2, -16.45, 0.8, h, 0.12, '#9a3c40', { ink: 0.02 }); }
    Bt.cyl(0, 5.9, -21.9, 2.0, 0.1, '#e8c34a', { ink: 0.03, rx: Math.PI / 2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU2; Bt.box(Math.cos(a) * 2.7, 5.9 + Math.sin(a) * 2.7, -21.92, 0.9, 0.22, 0.06, '#e8c34a', { ink: 0, rz: a }); }
    Bt.box(0, 2.6, -21.9, 0.14, 2.8, 0.06, TRIM, { ink: 0 });
    for (const s of [-1, 1]) { Bt.box(s * 8, 5.2, -21.85, 2.2, 5.2, 0.06, '#9a3c40', { ink: 0.02 }).box(s * 8, 2.5, -21.82, 2.2, 0.2, 0.06, '#e8c34a', { ink: 0 }).ball(s * 8, 2.3, -21.8, 0.2, 0.2, 0.06, '#e8c34a', { ink: 0 }); }
    spots.garza = { x: 0, z: -15.6, y: 1.1, yaw: 0 }; spots.arriaga = { x: 5.5, z: -15.6, y: 1.1, yaw: 0 }; spots.quintanilla = { x: -5.5, z: -15.6, y: 1.1, yaw: 0 };
    // the lectern and its microphone (where the public speaks): you stand behind it, facing the bench
    Bt.box(0, 0.6, -8.7, 1.2, 1.2, 0.7, '#7a4b2c', { ink: 0.03 }).box(0, 1.24, -8.75, 1.3, 0.1, 0.9, TRIM, { ink: 0.02, rx: -0.2 }).cyl(0, 1.5, -9.0, 0.025, 0.6, '#3a3440', { ink: 0, rx: -0.4 }).ball(0, 1.8, -9.2, 0.08, 0.1, 0.08, '#3a3440', { ink: 0.01 });
    S(0, -8.7, 0.65, 0.4);
    spots.lectern = { x: 0, z: -7.4, yaw: Math.PI }; spots.mic = { x: 0, z: -9.2 };
    // the public's benches: five rows each side of the aisle (they face the bench)
    const ROWS = [-2, 1.5, 5, 8.5, 12];
    for (const z of ROWS) for (const s of [-1, 1]) { const cx = s * 7.7; Bt.box(cx, 0.45, z, 10.6, 0.1, 0.6, '#a8673a', { ink: 0.02 }).box(cx, 0.85, z + 0.3, 10.6, 0.7, 0.08, '#a8673a', { ink: 0.02 }); for (const d of [-5, 0, 5]) Bt.box(cx + d, 0.22, z, 0.1, 0.44, 0.5, '#5a3a24', { ink: 0 }); S(cx, z + 0.08, 5.35, 0.42); }
    spots.seats = ROWS.flatMap(z => [-1, 1].flatMap(s => [2.9, 4.2, 5.5, 6.8, 8.1, 9.4, 10.7].map(d => ({ x: s * d, z: z - 0.05, y: 0.5, yaw: Math.PI }))));
    spots.noa = { x: -2.9, z: -2.05, y: 0.5, yaw: Math.PI }; spots.mom = { x: -4.2, z: -2.05, y: 0.5, yaw: Math.PI }; spots.ollie = { x: -5.5, z: -2.05, y: 0.5, yaw: Math.PI }; spots.dad = { x: -6.8, z: -2.05, y: 0.5, yaw: Math.PI };
    spots.noaUp = { x: -1.9, z: -3.6, yaw: Math.PI * 0.9 }; spots.momUp = { x: -3.0, z: -4.4, yaw: Math.PI * 0.95 };
    // the brass meridian line down the aisle, its ticks, the noon mark under the eye, and its plaque
    Bt.box(0, 0.03, 5, 0.14, 0.02, 32, '#d6a446', { ink: 0 }); for (let z = -10; z <= 20; z += 1) Bt.box(0, 0.032, z, z % 5 === 0 ? 0.7 : 0.36, 0.02, 0.05, '#c9a46a', { ink: 0 });
    Bt.cyl(0, 0.035, 4, 0.9, 0.03, '#e8c34a', { ink: 0 }).cyl(0, 0.04, 4, 0.6, 0.03, '#d6a446', { ink: 0 });
    { const s = sign(T.sign('linea'), 2.2, 0.5, { bg: '#e8c34a', fg: '#5a3a24', px: 640 }); s.rotation.x = -Math.PI / 2; s.position.set(1.8, 0.05, 6.2); root.add(s); signs.push({ k: 'linea', x: 2.2, z: 7.6 }); }
    spots.noon = { x: 0, z: 4 };
    // the permits window (west): its counter and glass; the public hearings' table (east)
    Bt.box(-22.4, 0.55, 12, 0.8, 1.1, 3.4, '#7a4b2c', { ink: 0.03 }).box(-22.4, 1.14, 12, 1.0, 0.08, 3.6, TRIM, { ink: 0.02 }); Gl.box(-22.6, 1.9, 12, 0.06, 1.4, 3.2, '#cfe6f0', { ink: 0 }); S(-22.4, 12, 0.5, 1.8);
    { const s = sign(T.sign('permisos'), 4.2, 0.6, { bg: '#3f6f9a', fg: '#fffaf0', px: 640 }); s.position.set(-23.9, 3.2, 12); s.rotation.y = Math.PI / 2; root.add(s); signs.push({ k: 'permisos', x: -20.6, z: 14.6 }); }
    spots.quinWin = { x: -23.3, z: 12, yaw: Math.PI / 2 }; spots.permit = { x: -20.8, z: 12, yaw: -Math.PI / 2 };
    Bt.box(20.6, 0.75, 12, 1.4, 0.08, 3.0, '#a8673a', { ink: 0.02 }); for (const [dx, dz] of [[-0.6, -1.3], [0.6, -1.3], [-0.6, 1.3], [0.6, 1.3]]) Bt.box(20.6 + dx, 0.37, 12 + dz, 0.08, 0.74, 0.08, '#5a3a24', { ink: 0 }); S(20.6, 12, 0.8, 1.6);
    Bt.box(22.3, 0.45, 12, 0.6, 0.08, 0.6, '#9a3c40', { ink: 0.01 }).box(22.6, 0.85, 12, 0.08, 0.8, 0.6, '#9a3c40', { ink: 0.01 });
    { const s = sign(T.sign('audiencias'), 4.0, 0.6, { bg: '#7a3f5a', fg: '#fffaf0', px: 640 }); s.position.set(23.9, 3.2, 12); s.rotation.y = -Math.PI / 2; root.add(s); signs.push({ k: 'audiencias', x: 18.6, z: 14.8 }); }
    spots.arrMesa = { x: 22.2, z: 12, y: 0.45, yaw: -Math.PI / 2 }; spots.hearing = { x: 18.6, z: 12, yaw: Math.PI / 2 };
    // the spiral stair up to the dome (north-east corner)
    const SX = 20.4, SZ = -18.6;
    Bt.cyl(SX, HW / 2, SZ, 0.3, HW, '#c9b8a0', { ink: 0.02 }); for (let i = 0; i < 22; i++) { const a = i * 0.55, y = 0.2 + i * 0.36; Bt.box(SX + Math.cos(a) * 0.95, y, SZ + Math.sin(a) * 0.95, 1.5, 0.12, 0.55, '#a8673a', { ink: 0.01, ry: -a }); }
    for (let i = 0; i < 22; i += 2) { const a = i * 0.55, y = 0.2 + i * 0.36; Bt.cyl(SX + Math.cos(a) * 1.65, y + 0.5, SZ + Math.sin(a) * 1.65, 0.03, 1.0, '#3a3440', { ink: 0 }); }
    C(SX, SZ, 1.9);
    { const s = sign(T.sign('cupulaUp'), 3.2, 0.5, { bg: '#7fa99a', fg: '#fffaf0', px: 512 }); s.position.set(16.2, 2.6, -21.95); root.add(s); signs.push({ k: 'cupulaUp', x: 16.2, z: -19.6 }); }
    spots.stair = { x: 18.0, z: -15.6, yaw: 2.45 };
    { const s = sign(T.sign('salon'), 5.0, 0.6, { bg: '#7a4b2c', fg: '#fff3d8', px: 768 }); s.position.set(-6.6, 2.2, 21.95); s.rotation.y = Math.PI; root.add(s); signs.push({ k: 'salon', x: -6.6, z: 19.6 }); }
    spots.door = { x: 0, z: 19.2, yaw: Math.PI }; spots.entry = spots.door;
    // the chandeliers' light
    for (const z of [-8, 10]) { const L0 = new THREE.PointLight('#ffe2b0', 0.55, 30, 1.4); L0.position.set(0, 7.4, z); root.add(L0); Bt.cyl(0, 7.9, z, 0.9, 0.2, '#e8c34a', { ink: 0.02 }).cyl(0, 8.6, z, 0.03, 1.2, '#3a3440', { ink: 0 }); }
    Bt.build(root); Gl.build(root, { mat: vcMat(true, { opacity: 0.45 }), hull: false, shadow: false });
    // the dome's eye: a shaft of light down onto the noon mark (faint by day; mer_cabildo.js brightens it at noon)
    const beam = shaft(1.3, CY, '#fff1c0'); beam.position.set(0, CY / 2, 4); root.add(beam);
    // the session's noise: over the lectern (el Orador), and over the benches
    const crowd = [noiseCloud(root, 0, -8.6, 7), noiseCloud(root, 7.7, 5, 5)];
    for (const c of crowd) { c.on = 0; c.g.position.y = 0.4; }
    const pm = painter(48, 44).rect(-24, 24, -22, 22, '#d9c6a6', 1).rect(-1.6, 1.6, -11, 21.6, '#ece2cc').rect(-15.4, 15.4, -21.6, -12.2, '#8a5f3e', 1).rect(-10.2, 10.2, -14.6, -13.6, '#c9a46a', 1)
      .rect(-0.6, 0.6, -9.1, -8.3, '#7a4b2c', 1).line([[0, -10], [0, 21]], '#d6a446', 0.25).circ(0, 4, 0.9, '#e8c34a', 1).rect(-22.8, -22, 10.3, 13.7, '#7a4b2c', 1).rect(19.9, 21.3, 10.5, 13.5, '#a8673a', 1).circ(SX, SZ, 1.6, '#c9b8a0', 1);
    for (const z of ROWS) for (const s of [-1, 1]) pm.rect(s * 7.7 - 5.3, s * 7.7 + 5.3, z - 0.3, z + 0.4, '#a8673a', 1);
    const o = { root, solids, signs, spots, map: (ctx, K) => pm.draw(ctx, K), crowd, beam, indoor: true,
      ground: () => 0, walk: [-23.4, 23.4, -21.4, 21.2],
      // (k: 0 the eye's faint daylight … 1 noon)
      beamK: 0.07, setBeam(k) { o.beamK = k; },
      anim(dt, t) { crowd.forEach(c => c.anim(t)); beam.material.opacity = o.beamK * (0.85 + 0.15 * Math.sin(t * 0.8)); } };
    return o;
  };
  // ---------------------------------------------------------------- the dome's gallery (the lantern, the eye, the nest), over the city
  B.cupula = (P, T) => {
    const root = new THREE.Group(), Bt = Batch(), Far = Batch(), solids = [], signs = [], spots = {};
    const S = (x, z, hw, hd, rot = 0) => solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot });
    const C = (x, z, r) => solids.push({ x: P.x + x, z: P.z + z, r });
    const RG = 8.6;
    // the gallery: a stone ring around the lantern; under it, the dome's green copper falling away on every side
    Bt.cyl(0, -0.15, 0, RG + 0.3, 0.3, '#d9c6a6', { ink: 0.03 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU2; Bt.box(Math.cos(a) * (RG - 0.6), 0.005, Math.sin(a) * (RG - 0.6), 1.6, 0.01, 0.06, '#c9b593', { ink: 0, ry: -a }); }
    Bt.ball(0, -22.6, 0, 22, 22, 22, '#7fa99a', { ink: 0.06 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU2; for (let k = 0; k < 3; k++) { const r0 = 9.4 + k * 3.2, ph = Math.asin(Math.min(1, r0 / 22)), y = -22.6 + 22 * Math.cos(ph); Bt.box(Math.cos(a) * r0, y + 0.05, Math.sin(a) * r0, 3.4, 0.16, 0.22, '#c9a46a', { ink: 0, ry: -a, rz: -ph * Math.cos(0) }); } }
    // the balustrade: posts, a rail (and the solid ring that keeps you on the gallery)
    const NP = 40;
    for (let i = 0; i < NP; i++) {
      const a = i / NP * TAU2, x = Math.cos(a) * RG, z = Math.sin(a) * RG, a2 = (i + 0.5) / NP * TAU2;
      Bt.cyl(x, 0.5, z, 0.09, 1.0, '#eadfc8', { ink: 0.01, six: true });
      Bt.box(Math.cos(a2) * RG, 1.04, Math.sin(a2) * RG, TAU2 * RG / NP + 0.08, 0.12, 0.26, '#eadfc8', { ink: 0.02, ry: -a2 + Math.PI / 2 });
      S(Math.cos(a2) * (RG + 0.3), Math.sin(a2) * (RG + 0.3), TAU2 * RG / NP / 2 + 0.1, 0.3, -a2 + Math.PI / 2);
    }
    // the lantern: a base, eight columns, a little cupola and its gilded finial; the eye in its floor (the hall far below: the line, the
    // noon mark), a low rail around the eye
    Bt.cyl(0, 0.2, 0, 3.1, 0.4, '#eadfc8', { ink: 0.03 });
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU2; Bt.cyl(Math.cos(a) * 2.7, 2.0, Math.sin(a) * 2.7, 0.2, 3.2, '#f2e9d8', { ink: 0.02 }); C(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0.3); }
    Bt.cyl(0, 3.75, 0, 3.15, 0.3, '#c9a46a', { ink: 0.03 }).ball(0, 3.9, 0, 3.0, 1.7, 3.0, '#7fa99a', { ink: 0.04 }).cyl(0, 5.8, 0, 0.3, 0.6, '#eadfc8', { ink: 0.02 }).cone(0, 6.5, 0, 0.36, 0.8, '#7fa99a', { ink: 0.02 }).ball(0, 7.0, 0, 0.16, 0.16, 0.16, '#e8c34a', { ink: 0.01 });
    Bt.cyl(0, 0.41, 0, 1.7, 0.03, '#3a2c26', { ink: 0 }).box(0, 0.43, 0, 0.1, 0.01, 3.2, '#d6a446', { ink: 0 }).cyl(0, 0.435, 0, 0.3, 0.01, '#e8c34a', { ink: 0 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU2; Bt.cyl(Math.cos(a) * 1.85, 0.7, Math.sin(a) * 1.85, 0.03, 0.6, '#3a3440', { ink: 0 }); }
    Bt.cyl(0, 1.0, 0, 1.87, 0.04, '#3a3440', { ink: 0 });
    C(0, 0, 2.2);
    // the nest: newspaper strips on the lantern's floor, between the eye and a column
    const NX = 1.2, NZ = -2.0;
    Bt.cyl(NX, 0.55, NZ, 0.42, 0.28, '#8a5f3e', { ink: 0.02 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU2; Bt.box(NX + Math.cos(a) * 0.32, 0.72, NZ + Math.sin(a) * 0.32, 0.34, 0.04, 0.07, i % 2 ? '#f4ecd8' : '#d8cdb8', { ink: 0, ry: a + 0.6 }); }
    spots.nest = { x: NX, z: NZ, y: 0.8 };
    // the stair hut (east): the way down; its door faces the lantern
    Bt.box(7.0, 1.2, 0, 1.8, 2.4, 2.2, '#eadfc8', { ink: 0.04 }).roof(7.0, 2.4, 0, 2.0, 0.8, 2.4, '#7fa99a', { ry: Math.PI / 2 }).box(6.08, 1.0, 0, 0.06, 2.0, 1.0, '#7a4b2c', { ink: 0.02 }); S(7.0, 0, 1.0, 1.2);
    spots.hut = { x: 5.4, z: 0.2, yaw: -Math.PI / 2 }; spots.arrive = { x: 0.6, z: 6.0, yaw: Math.PI };
    { const s = sign(T.sign('mirador'), 3.0, 0.5, { bg: '#fdf6ea' }); s.position.set(-2.6, 0.85, RG - 0.45); s.rotation.y = Math.PI; root.add(s); signs.push({ k: 'mirador', x: -2.6, z: RG - 2.0 }); }
    // the family's places for noon, the bird's perch on the rail, Eugenia's way in
    spots.noa = { x: -2.4, z: 5.6, yaw: Math.PI * 0.95 }; spots.mom = { x: -4.6, z: 4.2, yaw: Math.PI * 0.8 }; spots.dad = { x: -5.9, z: 2.4, yaw: Math.PI * 0.7 }; spots.ollie = { x: -3.7, z: 6.6, yaw: Math.PI * 0.85 };
    spots.celes = { x: 3.6, z: 5.6, yaw: -Math.PI * 0.85 }; spots.eugenia = { x: 4.4, z: 3.0, yaw: -Math.PI * 0.75 }; spots.perch = { x: 1.4, z: 8.15, y: 1.12 };
    // far below: the old center's roofs and gardens, the city, the hills (48 meters down)
    const far = new THREE.Group(); far.position.y = -48; root.add(far);
    ground(far, [[-90, 90, -90, 90, -6, 0, '#a09888']]);
    roofGardens(far, { a0: 0, arc: TAU2, r0: 26, r1: 90, n: 70, seed: 131 });
    skyline(far, { a0: 0, arc: TAU2, r0: 90, r1: 170, n: 90, seed: 133, hmax: 22 });
    hills(far, { a0: Math.PI * 0.9, arc: Math.PI * 0.9, r: 240, seed: 135 });
    Far.build(far, { fade: false });
    Bt.build(root);
    // the noon sunbeam, through the eye; the echoes' whirl around the lantern (until the storm is gone)
    const beam = shaft(1.4, 40, '#fff1c0'); beam.position.set(0, 20.4, 0); root.add(beam);
    const storm = noiseCloud(root, 0, 0, 10); storm.g.position.y = 2.6; for (const p of storm.sp) p.r *= 2.6;
    const pm = painter(36, 36).rect(-18, 18, -18, 18, '#7fa99a').circ(0, 0, RG + 0.3, '#d9c6a6', 1).circ(0, 0, 3.1, '#eadfc8', 1).circ(0, 0, 1.7, '#3a2c26', 1).rect(6.1, 7.9, -1.1, 1.1, '#eadfc8', 1);
    const o = { root, solids, signs, spots, map: (ctx, K) => pm.draw(ctx, K), crowd: [storm], storm, beam,
      ground: () => 0, walk: [-RG, RG, -RG, RG], beamOn: 0,
      anim(dt, t) { storm.anim(t); beam.material.opacity = o.beamOn * (0.42 + 0.08 * Math.sin(t * 1.3)); beam.visible = o.beamOn > 0.01; } };
    return o;
  };
  // ---------------------------------------------------------------- the Palacio's doors, open (on the plaza: a group for B.viejo's root)
  MERB.cityDoors = root => {
    const g = new THREE.Group(), Bt = Batch();
    Bt.box(-4, 1.55, -22.98, 2.8, 3.1, 0.06, '#2e2420', { ink: 0 });
    for (const s of [-1, 1]) Bt.box(-4 + s * 1.95, 1.5, -22.4, 0.1, 3.0, 1.3, '#7a4b2c', { ink: 0.02, ry: s * 0.25 });
    Bt.box(-4, 3.2, -22.9, 3.2, 0.3, 0.2, '#c9a46a', { ink: 0.02 });
    Bt.build(g); root.add(g);
    return g;
  };
})();
