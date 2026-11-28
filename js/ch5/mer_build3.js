'use strict';
// Chapter 5, «Meridiana», wave 3a (CH5-W3a): the old center's 3D, in mer_build.js's drawing rule (merged batches, one solid mesh and one ink
// hull per pad, the dither on walls between the camera and you). Three new pads (mer_piso.js places them at z −150):
//   B.viejo    Plaza de la Meridiana («Centro Viejo»): the Palacio Municipal and its dome (doors shut until the council meets), a bandstand,
//              the Bank of Meridiana (its hall open to the plaza), El Vencejo (Noa's building), Camelia's flower stall, the gardeners' stair
//              tower up to the roofs, the tram stop.
//   B.azoteas  the rooftop gardens: three roofs at three heights (the community garden, doña Eugenia's roof with her greenhouse, the east
//              roof and the water tank's deck), stairs and a plank bridge between them, parapets; the street far below; the dome next door.
//   B.piso     Noa's room on El Vencejo's top floor (indoors): her bed and desk, the shared kitchen (its dripping tap), Aitana's door, the
//              dormer window (day and night: o.night(on)).
(() => {
  if (typeof MERB === 'undefined' || !MERB || typeof THREE === 'undefined') return;
  const { Batch, sign, building, skyline, hills, trees, lamp, bench, painter, noiseCloud, vcMat, roofGardens, ground, planter } = MERB;
  const TAU2 = Math.PI * 2, INK = '#2b2235';
  // a dome: a drum, the cupola, a lantern on top (merged into a batch; x, z its center, y0 its base)
  function dome(Bt, x, y0, z, r) {
    Bt.cyl(x, y0 + r * 0.3, z, r, r * 0.6, '#eadfc8', { ink: 0.05 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU2; Bt.box(x + Math.cos(a) * (r + 0.02), y0 + r * 0.3, z + Math.sin(a) * (r + 0.02), 0.3, r * 0.42, 0.3, '#4f6d8f', { ink: 0, ry: -a }); }
    Bt.cyl(x, y0 + r * 0.62, z, r + 0.2, 0.18, '#c9a46a', { ink: 0.03 });
    Bt.ball(x, y0 + r * 0.66, z, r * 1.02, r * 0.86, r * 1.02, '#7fa99a', { ink: 0.05 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU2; Bt.box(x + Math.cos(a) * r * 0.55, y0 + r * 1.2, z + Math.sin(a) * r * 0.55, 0.16, r * 0.5, 0.16, '#f2e9d8', { ink: 0, ry: -a, rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5 }); }
    Bt.cyl(x, y0 + r * 1.62, z, r * 0.22, r * 0.36, '#eadfc8', { ink: 0.03 }).cone(x, y0 + r * 1.95, z, r * 0.27, r * 0.32, '#7fa99a', { ink: 0.03 }).ball(x, y0 + r * 2.14, z, r * 0.05, r * 0.05, r * 0.05, '#e8c34a', { ink: 0.01 });
  }
  const B = MERB.B;
  // ---------------------------------------------------------------- Plaza de la Meridiana (Centro Viejo)
  B.viejo = (P, T) => {
    const root = new THREE.Group(), Bt = Batch(), Gl = Batch(), solids = [], signs = [], spots = {};
    const S = (x, z, hw, hd, rot = 0) => solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot });
    const C = (x, z, r) => solids.push({ x: P.x + x, z: P.z + z, r });
    ground(root, [[-42, 42, -36, 36, 0, 0, '#c9b593'], [-24, 18, -15, 18, 0.02, 0, '#e0d2b6'], [30, 38, -36, 36, 0.01, 0, '#9a948c'], [-26, 22, -21, -17, 0.03, 0, '#d8c8a8']]);
    for (let x = -23; x < 18; x += 2) Bt.box(x, 0.035, 1.5, 0.05, 0.01, 33, '#cdbd9e', { ink: 0 });
    for (let z = -14; z < 18; z += 2) Bt.box(-3, 0.036, z, 42, 0.01, 0.05, '#cdbd9e', { ink: 0 });
    // the Palacio Municipal (north): an arcade, three floors, its name, and the dome over its hall
    const H0 = building(Bt, { x: -4, z: -29, w: 40, d: 12, fl: 3, wall: '#eadfc8', trim: '#c9a46a', face: 's', door: true, doorC: '#7a4b2c', roof: 'flat', shutters: '#7a4b2c' }); S(-4, -29, H0.hw, H0.hd);
    for (let x = -22; x <= 14; x += 4.5) { Bt.cyl(x, 1.9, -21.8, 0.32, 3.8, '#f2e9d8', { ink: 0.02 }); C(x, -21.8, 0.36); }
    Bt.box(-4, 3.95, -21.8, 40.6, 0.3, 0.9, '#c9a46a', { ink: 0.03 });
    Bt.box(-4, 9.7, -23.2, 14, 1.6, 0.6, '#eadfc8', { ink: 0.04 }).roof(-4, 10.5, -23.2, 14.4, 2.0, 0.8, '#c9a46a', { ink: 0.03 });
    dome(Bt, -4, 9.2, -29, 5.4);
    { const s = sign(T.sign('cityhall'), 10, 1.0, { bg: '#7a4b2c', fg: '#fff3d8', px: 900 }); s.position.set(-4, 7.7, -22.84); root.add(s); signs.push({ k: 'cityhall', x: -4, z: -19.6 }); }
    // the council's notice board, by the doors (wave 3b opens them)
    Bt.box(9, 1.4, -19.2, 2.4, 1.6, 0.12, '#7a4b2c', { ink: 0.02 }).box(9, 1.42, -19.12, 2.2, 1.4, 0.04, '#f4ecd8', { ink: 0 }); for (const x of [8.0, 10.0]) Bt.cyl(x, 0.6, -19.2, 0.06, 1.2, '#5a3a24', { ink: 0 }); S(9, -19.2, 1.3, 0.2);
    signs.push({ k: 'cabildo', x: 9, z: -17.4 });
    // the bandstand in the middle of the plaza (its roof stands high, over the play camera's height: walking past it, the camera goes
    // under the roof, never into it)
    Bt.cyl(-4, 0.3, 3, 4.6, 0.6, '#e0d2b6', { ink: 0.04 }); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU2; Bt.cyl(-4 + Math.cos(a) * 4.0, 3.0, 3 + Math.sin(a) * 4.0, 0.11, 4.8, '#3f6f6a', { ink: 0.01 }); }
    Bt.cyl(-4, 5.42, 3, 4.4, 0.24, '#2f5f5a', { ink: 0.02 }).cone(-4, 6.2, 3, 5.0, 1.6, '#3f6f6a', { ink: 0.04 }).ball(-4, 7.15, 3, 0.28, 0.28, 0.28, '#e8c34a', { ink: 0.01 }); C(-4, 3, 4.8);
    { const s = sign(T.sign('plaza'), 4.6, 0.6, { bg: '#3f6f6a', fg: '#fffaf0', px: 512 }); s.position.set(-4, 0.92, 7.66); root.add(s); signs.push({ k: 'plaza', x: -4, z: 9.2 }); }
    // El Vencejo (west): ochre, five floors, iron balconies; its door faces the plaza
    const V0 = building(Bt, { x: -32, z: -6, w: 12, d: 16, fl: 5, wall: '#e8b066', trim: '#f2e9d8', face: 'e', door: true, doorAt: 2, doorC: '#3f6f9a', balcony: true, shutters: '#3f6f9a', roof: 'tile', roofC: '#b8623e' }); S(-32, -6, V0.hw, V0.hd);
    { const s = sign(T.sign('vencejo'), 3.2, 0.55, { bg: '#3f6f9a', fg: '#fffaf0', px: 512 }); s.position.set(-25.93, 2.75, -4); s.rotation.y = Math.PI / 2; root.add(s); signs.push({ k: 'vencejo', x: -24.2, z: -1.6 }); }
    spots.vencejo = { x: -24.6, z: -4, yaw: -Math.PI / 2 };
    // the gardeners' stair tower (a narrow tower up to the rooftop gardens) and Camelia's flower stall at its foot
    building(Bt, { x: -32, z: 13.5, w: 7, d: 7, fl: 6, wall: '#d9c6b0', trim: '#f2e9d8', face: 'e', door: true, doorC: '#3f8a4a', roof: 'flat' }); S(-32, 13.5, 3.6, 3.6);
    Bt.box(-32, 18.6, 13.5, 7.4, 0.5, 7.4, '#5aa84a', { ink: 0.03 }); for (let i = 0; i < 4; i++) Bt.ball(-34 + i * 1.3, 19.2, 11.5 + (i % 2) * 3, 0.7, 0.6, 0.7, ['#5aa84a', '#4f9c3f', '#6ab653', '#ff8fb1'][i], { ink: 0.01 });
    { const s = sign(T.sign('stair'), 3.4, 0.6, { bg: '#3f8a4a', fg: '#fffaf0', px: 512 }); s.position.set(-28.45, 2.9, 13.5); s.rotation.y = Math.PI / 2; root.add(s); signs.push({ k: 'stair', x: -26.6, z: 16.4 }); }
    spots.stair = { x: -27.2, z: 13.5, yaw: -Math.PI / 2 };
    Bt.box(-23.6, 0.55, 7.6, 1.4, 1.1, 4.2, '#8a5f3e', { ink: 0.03 }).box(-23.6, 2.65, 7.6, 2.6, 0.1, 5.0, '#5aa84a', { ink: 0.03, rz: -0.15 });
    for (const z of [5.9, 7.6, 9.3]) Bt.cyl(-23.6, 1.3, z, 0.5, 0.5, '#9fb8c8', { ink: 0.01 });
    for (let i = 0; i < 12; i++) Bt.ball(-23.6 + ((i % 3) - 1) * 0.32, 1.75, 5.9 + ((i / 3) | 0) * 1.12, 0.22, 0.2, 0.22, ['#ff8fb1', '#ffd84a', '#ff7a5c', '#e2533f', '#f2f2ea', '#9b7bff'][i % 6], { ink: 0.01 });
    for (const [x, z] of [[-23.6, 5.2], [-23.6, 10]]) Bt.cyl(x, 1.3, z, 0.05, 2.6, '#5a3a24', { ink: 0 });
    S(-23.6, 7.6, 0.8, 2.2);
    { const s = sign(T.sign('stall'), 3.0, 0.5, { bg: '#fdf6ea' }); s.position.set(-22.85, 2.25, 7.6); s.rotation.y = Math.PI / 2; root.add(s); signs.push({ k: 'stall', x: -21.2, z: 10.6 }); }
    // (Camelia by the stall's south end, a little to one side of where you stand: the camera behind you sees her)
    spots.camelia = { x: -21.8, z: 4.4, yaw: Math.PI / 2 + 0.5 }; spots.stall = { x: -19.4, z: 6.0, yaw: -Math.PI / 2 };
    // the Bank of Meridiana (east): stone, columns, the hall open to the plaza (you walk in to the counter; its ceiling stands over the play
    // camera's height, so the camera behind you stays in the hall, under the floors above)
    Bt.box(22, 7.7, -6, 14.6, 5.4, 16.6, '#e4d8c4', { ink: 0.05 }); Bt.box(22, 10.55, -6, 15.2, 0.3, 17.2, '#c9b8a0', { ink: 0.03 });
    for (let i = 0; i < 4; i++) Bt.box(14.64, 8.4, -12 + i * 4, 0.08, 1.4, 1.2, '#4f6d8f', { ink: 0 });
    Bt.box(29.2, 2.5, -6, 0.3, 5.0, 16.4, '#efe6d4', { ink: 0.03 }).box(22, 2.5, -14.1, 14.4, 5.0, 0.3, '#efe6d4', { ink: 0.03 }).box(22, 2.5, 2.1, 14.4, 5.0, 0.3, '#efe6d4', { ink: 0.03 });
    S(29.2, -6, 0.3, 8.1); S(22, -14.1, 7.2, 0.3); S(22, 2.1, 7.2, 0.3);
    for (const z of [-13.4, -10.4, -1.6, 1.4]) { Bt.cyl(15, 2.5, z, 0.3, 5.0, '#f2e9d8', { ink: 0.02 }); C(15, z, 0.34); }
    Gl.box(15, 2.4, -12, 0.1, 4.6, 3.8, '#cfe6f0', { ink: 0 }).box(15, 2.4, 0, 0.1, 4.6, 3.8, '#cfe6f0', { ink: 0 }); S(15, -12, 0.2, 1.9); S(15, 0, 0.2, 1.9);
    for (let x = 16; x < 29; x += 1.2) Bt.box(x, 0.035, -6, 0.04, 0.01, 15.6, '#d6cab4', { ink: 0 });
    Bt.box(25.6, 0.45, -6, 1.1, 0.9, 6.4, '#8a5f3e', { ink: 0.03 }).box(25.6, 0.93, -6, 1.3, 0.08, 6.6, '#efe6d4', { ink: 0.02 }); for (const z of [-8.6, -3.4]) Bt.box(25.3, 1.28, z, 0.06, 0.62, 1.2, '#cfe6f0', { ink: 0 }); S(25.6, -6, 0.6, 3.3);
    Bt.box(28.6, 1.6, -11.6, 0.6, 1.0, 1.4, '#3a3440', { ink: 0.02 }); S(28.6, -11.6, 0.35, 0.75);
    { const s = sign(T.sign('bank'), 9, 0.9, { bg: '#2f4f7f', fg: '#fff3d8', px: 768 }); s.position.set(14.52, 5.75, -6); s.rotation.y = -Math.PI / 2; root.add(s); signs.push({ k: 'bank', x: 13.2, z: -6 }); }
    // (Lic. Olmos a little to one side of the hall's middle, so you never stand between him and the camera)
    spots.olmos = { x: 26.8, z: -7.0, yaw: -Math.PI / 2 }; spots.bank = { x: 23.6, z: -4.8, yaw: Math.PI / 2 };
    // the south side: old houses with shops (a café, the tamales), the corner store
    const BLD = [
      { x: -22, z: 30.5, w: 14, d: 9, fl: 3, wall: '#e9c3a6', face: 'n', shop: { awn: '#c9443a' }, doorAt: -3, balcony: true, shutters: '#5f7f4a' },
      { x: -6, z: 30.5, w: 14, d: 9, fl: 4, wall: '#c9d6e0', face: 'n', shop: { awn: '#3f8a6a' }, doorAt: 3, roof: 'tile', roofC: '#b8623e' },
      { x: 10, z: 30.5, w: 14, d: 9, fl: 3, wall: '#f2d8a0', face: 'n', door: true, balcony: true, shutters: '#7a3f5a' },
      { x: 24, z: 30.5, w: 10, d: 9, fl: 3, wall: '#e4c0d4', face: 'n', shop: { awn: '#e8b83e' }, doorAt: 1.5 },
    ];
    for (const b of BLD) { const r = building(Bt, b); S(b.x, b.z, r.hw, r.hd); }
    // trees, benches, lamps around the plaza
    const TR = [[-20, -12], [12, -12], [-20, 14], [12, 14], [-14, 22], [4, 22]].map(([x, z], i) => ({ x, z, s: 1.1 + (i % 3) * 0.2, k: 0.9 + (i % 4) * 0.06 }));
    trees(root, TR); TR.forEach(t => C(t.x, t.z, 0.5));
    for (const [x, z, ry] of [[-14, -6, Math.PI / 2], [6, -6, -Math.PI / 2], [-14, 12, Math.PI / 2], [6, 12, -Math.PI / 2]]) { bench(Bt, x, z, ry); C(x, z, 1.0); }
    for (const [x, z] of [[-18, -16], [10, -16], [-18, 18], [10, 18], [-26, 2], [18, 6]]) { lamp(Bt, x, z); C(x, z, 0.2); }
    planter(Bt, 4, -16); planter(Bt, -12, -16); C(4, -16, 0.9); C(-12, -16, 0.9);
    // the tram (east edge)
    for (const x of [33.25, 34.75]) Bt.box(x, 0.06, 0, 0.1, 0.1, 72, '#7f828c', { ink: 0 });
    { const tb = sign(T.sign('tram'), 4.4, 1.1, { bg: '#2f8f8a', fg: '#fffaf0', px: 640 }); tb.position.set(30.52, 1.7, 12); tb.rotation.y = -Math.PI / 2; root.add(tb); Bt.box(30.6, 1.3, 12, 0.12, 2.6, 4.6, '#a9d4e4', { ink: 0.02 }).box(31.2, 2.75, 12, 1.6, 0.14, 5.0, '#2f8f8a', { ink: 0.03 }); S(30.6, 12, 0.2, 2.4); signs.push({ k: 'tram', x: 29.2, z: 12 }); }
    // (where you arrive: off the shelter's line, and turned so the camera behind you stands in the open and sees the plaza: out of El
    // Vencejo's door and down the stair tower you face the dome across the plaza)
    spots.stop = { x: 31.6, z: 16.4, yaw: -Math.PI / 2 }; spots.tramAt = { x: 34, z: 12, ry: Math.PI / 2 }; spots.entry = { x: 26.4, z: 17.6, yaw: -Math.PI / 2 };
    spots.out = { x: -19, z: -4, yaw: 2.6 }; spots.stairOut = { x: -24, z: 17.2, yaw: 2.5 };
    spots.center = { x: -4, z: 12 }; spots.sign = { x: -12, z: -8, yaw: -Math.PI / 2 }; spots.eugenia = { x: -22.2, z: -2.4, yaw: Math.PI / 2 }; spots.noa = { x: 26, z: 14, yaw: -Math.PI / 2 };
    // far off: the old center's roofs and gardens all around, the city, hills
    const far = new THREE.Group(); root.add(far);
    roofGardens(far, { a0: Math.PI * 0.3, arc: Math.PI * 1.2, r0: 60, r1: 120, n: 40, seed: 91 });
    skyline(far, { a0: -Math.PI * 0.95, arc: Math.PI * 0.9, r0: 90, r1: 160, n: 60, seed: 93 });
    hills(far, { a0: -Math.PI, arc: Math.PI, r: 220, seed: 95 });
    S(-37.4, 0, 0.6, 36); S(37.4, 0, 0.6, 36); S(0, 35.6, 38, 0.6);
    Bt.build(root); Gl.build(root, { mat: vcMat(true, { opacity: 0.45 }), hull: false, shadow: false });
    const crowd = [noiseCloud(root, -4, 0, 7), noiseCloud(root, 8, 10, 5), noiseCloud(root, -16, -8, 5)];
    const pm = painter(84, 72).rect(-42, 42, -36, 36, '#ddcfb2').rect(-24, 18, -15, 18, '#efe4cc', 1).rect(30, 38, -36, 36, '#b3aca4').line([[34, -36], [34, 36]], '#6f6a74', 0.6)
      .rect(-24, 16, -35, -23, '#eadfc8', 1).circ(-4, -29, 5.4, '#7fa99a', 1).circ(-4, 3, 5, '#3f6f6a', 1).rect(-38, -26, -14, 2, '#e8b066', 1).rect(-35.5, -28.5, 10, 17, '#d9c6b0', 1)
      .rect(15, 29, -14, 2, '#e4d8c4', 1).rect(-24.4, -22.8, 5.4, 9.8, '#5aa84a', 1);
    for (const b of BLD) pm.rect(b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, b.roof === 'tile' ? '#d27445' : '#c9b8a6', 1);
    TR.forEach(t => pm.circ(t.x, t.z, 1.5, '#5aa84a', 1));
    return { root, solids, signs, spots, map: (ctx, K) => pm.draw(ctx, K), crowd,
      ground: () => 0, walk: [-36, 36, -20.6, 34.4], anim(dt, t) { crowd.forEach(c => c.anim(t)); } };
  };
  // ---------------------------------------------------------------- the rooftop gardens (Azoteas del Centro)
  // the roofs (pad coordinates): A the community garden (height 0); B doña Eugenia's roof over El Vencejo, her greenhouse and the
  // Ahuyentador (2.4), up a stair; C the east roof (1.2), over a plank bridge; D the water tank's deck on C (4.0), up a stair
  const ROOF = { A: [-30, 8, -2, 30, 0], B: [-34, -6, -32, -8, 2.4], C: [12, 36, -30, 18, 1.2], D: [24, 34, -30, -20, 4.0] };
  function roofY(x, z) {
    const inR = (r, m = 0) => x >= r[0] - m && x <= r[1] + m && z >= r[2] - m && z <= r[3] + m;
    if (inR(ROOF.D)) return 4.0;
    if (x >= 26 && x <= 30 && z > -20 && z <= -14) return 1.2 + 2.8 * ((-14 - z) / 6);           // the tank's stair
    if (inR(ROOF.C)) return 1.2;
    if (x > 8 && x < 12 && z >= 6 && z <= 10) return 1.2 * ((x - 8) / 4);                          // the plank bridge
    if (inR(ROOF.B)) return 2.4;
    if (x >= -24 && x <= -18 && z > -8 && z < -2) return 2.4 * ((-2 - z) / 6);                     // the stair up to B
    return 0;
  }
  B.azoteas = (P, T) => {
    const root = new THREE.Group(), Bt = Batch(), Gl = Batch(), Far = Batch(), solids = [], signs = [], spots = {};
    const S = (x, z, hw, hd, rot = 0) => solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot });
    const C = (x, z, r) => solids.push({ x: P.x + x, z: P.z + z, r });
    // the street far below, and the roofs as buildings standing up out of it
    ground(root, [[-60, 60, -60, 60, -22, 0, '#8f8a8e']]);
    const bld = (r, wall, top) => { const [x0, x1, z0, z1, h] = r, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; Bt.box(cx, (h - 22) / 2, cz, w, h + 22, d, wall, { ink: 0.05 }); Bt.box(cx, h - 0.03, cz, w - 0.2, 0.08, d - 0.2, top, { ink: 0 });
      for (const [fx, fz, fw, fd] of [[cx, z1 + 0.04, w, 0], [x1 + 0.04, cz, 0, d]]) for (let y = h - 4; y > -20; y -= 3) for (let i = 0; i < Math.floor((fw || fd) / 3); i++) { const t = (i + 0.5) / Math.floor((fw || fd) / 3) - 0.5; Bt.box(fd ? fx : fx + t * fw, y, fw ? fz : fz + t * fd, fd ? 0.08 : 1.0, 1.3, fw ? 0.08 : 1.0, '#4f6d8f', { ink: 0 }); } };
    bld(ROOF.A, '#e9d7c2', '#c9b8a0'); bld(ROOF.B, '#e8b066', '#b9a58a'); bld(ROOF.C, '#d9c6b0', '#c4b49c');
    Bt.box(29, 2.6, -25, 10, 2.8, 10, '#d9c6b0', { ink: 0.04 }).box(29, 3.97, -25, 9.8, 0.08, 9.8, '#a8673a', { ink: 0 });            // (the deck's base)
    for (let x = 24.5; x < 34; x += 0.9) Bt.box(x, 4.03, -25, 0.8, 0.04, 9.6, x % 1.8 < 0.9 ? '#b5794a' : '#a8673a', { ink: 0 });
    // the parapets (and the openings: the stairs, the bridge), the railings of the stair, the bridge and the deck
    const wall = (x0, z0, x1, z1, y, h = 0.9, c = '#e3d6bf') => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.abs(x1 - x0) || 0.3, d = Math.abs(z1 - z0) || 0.3; Bt.box(cx, y + h / 2, cz, w, h, d, c, { ink: 0.03 }); S(cx, cz, w / 2 + 0.05, d / 2 + 0.05); };
    const rail = (x0, z0, x1, z1, y) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.abs(x1 - x0) || 0.1, d = Math.abs(z1 - z0) || 0.1; Bt.box(cx, y + 0.9, cz, w, 0.08, d, '#3a3440', { ink: 0 }); const n = Math.max(2, Math.round(Math.max(w, d) / 1.2)); for (let i = 0; i <= n; i++) { const k = i / n; Bt.box(x0 + (x1 - x0) * k, y + 0.45, z0 + (z1 - z0) * k, 0.07, 0.9, 0.07, '#3a3440', { ink: 0 }); } S(cx, cz, w / 2 + 0.08, d / 2 + 0.08); };
    // A
    wall(-30, -2, -30, 30, 0); wall(-30, 30, 8, 30, 0); wall(8, 10, 8, 30, 0); wall(8, -2, 8, 6, 0); wall(-30, -2, -24, -2, 0); wall(-18, -2, 8, -2, 0);
    // B
    wall(-34, -32, -34, -8, 2.4); wall(-34, -32, -6, -32, 2.4); wall(-6, -32, -6, -8, 2.4); wall(-34, -8, -24, -8, 2.4); wall(-18, -8, -6, -8, 2.4);
    // the stair A ↔ B (steps), its railings
    for (let i = 0; i < 8; i++) { const z = -2.4 - i * 0.72, y = 2.4 * ((-2 - z) / 6); Bt.box(-21, y - 0.1, z, 6, 0.2, 0.72, '#c9b8a0', { ink: 0.02 }); }
    rail(-24, -8, -24, -2, 1.2); rail(-18, -8, -18, -2, 1.2);
    // C, the bridge A ↔ C, the deck D and its stair
    wall(12, -30, 12, 6, 1.2); wall(12, 10, 12, 18, 1.2); wall(12, 18, 36, 18, 1.2); wall(36, -30, 36, 18, 1.2); wall(12, -30, 24, -30, 1.2); wall(34, -30, 36, -30, 1.2);
    for (let x = 8.2; x < 12; x += 0.5) Bt.box(x, 1.2 * ((x - 8) / 4) - 0.06, 8, 0.44, 0.12, 4, '#a8673a', { ink: 0.02 });
    rail(8, 6, 12, 6, 0.6); rail(8, 10, 12, 10, 0.6);
    rail(24, -30, 24, -20, 4.0); rail(34, -30, 34, -20, 4.0); rail(24, -30, 34, -30, 4.0); rail(24, -20, 26, -20, 4.0); rail(30, -20, 34, -20, 4.0);
    for (let i = 0; i < 8; i++) { const z = -14.4 - i * 0.72, y = 1.2 + 2.8 * ((-14 - z) / 6); Bt.box(28, y - 0.1, z, 4, 0.2, 0.72, '#b5794a', { ink: 0.02 }); }
    rail(26, -20, 26, -14, 2.6); rail(30, -20, 30, -14, 2.6);
    // the water tank on the deck (a black tinaco on its stand, in the deck's west corner: from the deck you see the dome past it)
    const TK0 = { x: 25.6, z: -28.2 };
    Bt.cyl(TK0.x, 4.5, TK0.z, 1.0, 1.0, '#3a3440', { ink: 0.02 }).cyl(TK0.x, 5.8, TK0.z, 1.3, 1.8, '#2b2b35', { ink: 0.04 }).cyl(TK0.x, 6.8, TK0.z, 0.5, 0.2, '#2b2b35', { ink: 0.02 }); C(TK0.x, TK0.z, 1.5);
    spots.tank = { x: TK0.x, z: TK0.z, y: 6.9 };
    spots.tower = { x: 29.6, z: -23.4, yaw: 2.6 }; spots.deck = { x: 28, z: -17, yaw: Math.PI };
    // A: the community garden: raised beds, the tool bench, the stair hut (the way down), the three jobs' places
    const bed = (x, z, w, d, col) => { Bt.box(x, 0.35, z, w, 0.7, d, '#8a5f3e', { ink: 0.03 }).box(x, 0.68, z, w - 0.3, 0.06, d - 0.3, '#6b4a32', { ink: 0 }); const n = Math.max(2, Math.floor(w / 0.9)); for (let i = 0; i < n; i++) Bt.ball(x - w / 2 + 0.5 + i * (w - 1) / Math.max(1, n - 1), 1.0, z, 0.34, 0.3, 0.34, col[i % col.length], { ink: 0.01 }); S(x, z, w / 2, d / 2); };
    bed(-22, 4, 6, 1.6, ['#7aa84a', '#b8a04a', '#6a9440']); bed(-22, 10, 6, 1.6, ['#c9b04a', '#7aa84a', '#a08a3a']); bed(-12, 22, 7, 1.6, ['#7aa84a', '#ff7a5c', '#6a9440']); bed(-22, 18, 6, 1.6, ['#a08a3a', '#c9b04a', '#7aa84a']);
    bed(-6, 12, 1.6, 5, ['#e2533f', '#7aa84a']); bed(2, 14, 1.6, 5, ['#ffd84a', '#7aa84a']);
    Bt.box(-27.6, 0.5, 8, 1.4, 1.0, 4, '#a8673a', { ink: 0.03 }).box(-27.6, 1.02, 8, 1.6, 0.06, 4.2, '#c98a4a', { ink: 0.02 }); for (let i = 0; i < 3; i++) Bt.cyl(-27.6, 1.25, 6.8 + i * 1.2, 0.18, 0.4, ['#c9643f', '#5aa84a', '#3f7fc4'][i], { ink: 0.01 }); S(-27.6, 8, 0.8, 2.1);
    Bt.box(-27, 1.5, 26.4, 5, 3.0, 4.4, '#d9c6b0', { ink: 0.04 }).box(-27, 3.1, 26.4, 5.4, 0.2, 4.8, '#5aa84a', { ink: 0.03 }).box(-24.45, 1.1, 26.4, 0.08, 2.2, 1.3, '#3f8a4a', { ink: 0.02 }); S(-27, 26.4, 2.6, 2.3);
    spots.arrive = { x: -21.2, z: 25.8, yaw: 2.8 }; spots.hut = { x: -23.2, z: 26.4, yaw: -Math.PI / 2 };     // (out of the hut's door, facing the gardens: the hut beside the camera, not between)
    { const s = sign(T.sign('roofs'), 4.6, 0.6, { bg: '#fdf6ea' }); s.position.set(-15, 1.0, 29.7); s.rotation.y = Math.PI; root.add(s); Bt.box(-15, 0.6, 29.8, 4.8, 1.2, 0.12, '#8a5f3e'); signs.push({ k: 'roofs', x: -15, z: 27.6 }); }
    spots.camelia = { x: -18, z: 13, yaw: Math.PI * 0.7 }; spots.iris = { x: -10, z: 8, yaw: Math.PI }; spots.noa = { x: -16.4, z: 16.4, yaw: Math.PI };
    spots.nest = { x: -6, z: 4.4 }; spots.shade = { x: -14.5, z: 19.4 }; spots.rain = { x: -21.6, z: 22.0 }; spots.santi = { x: -19, z: 14.6, yaw: Math.PI * 0.75 };
    // (the jobs' things: built here, shown by mer_azoteas.js as each job is done)
    const job = k => { const g = new THREE.Group(); root.add(g); return { g, Bt: Batch() }; };
    const J = { nest: job('nest'), shade: job('shade'), rain: job('rain') };
    // the birdhouses: a post with three little houses (done), a crate of them on the floor (before)
    J.nest.Bt.box(-6, 1.4, 2.6, 0.18, 2.8, 0.18, '#8a5f3e', { ink: 0.02 }); for (const [dy, c] of [[2.6, '#e2533f'], [2.0, '#3f7fc4'], [1.4, '#f2c94c']]) { J.nest.Bt.box(-6, dy, 2.92, 0.5, 0.5, 0.45, c, { ink: 0.02 }).roof(-6, dy + 0.25, 2.92, 0.6, 0.3, 0.55, '#8a5f3e', { ink: 0.02 }).ball(-6, dy, 3.16, 0.07, 0.07, 0.02, INK, { ink: 0 }); }
    const nestBefore = Batch(); nestBefore.box(-6, 0.3, 2.6, 0.18, 0.6, 0.18, '#8a5f3e').box(-5, 0.25, 3.2, 1.0, 0.5, 0.8, '#c98a4a', { ink: 0.02 }); for (let i = 0; i < 3; i++) nestBefore.box(-5.3 + i * 0.32, 0.62, 3.2, 0.26, 0.26, 0.26, ['#e2533f', '#3f7fc4', '#f2c94c'][i], { ink: 0.01 });
    // the shade cloth: four poles and a green cloth over the beds (done), a folded cloth (before)
    for (const [x, z] of [[-18.5, 20.6], [-10.5, 20.6], [-18.5, 23.4], [-10.5, 23.4]]) J.shade.Bt.cyl(x, 1.2, z, 0.07, 2.4, '#8a8a96', { ink: 0 });
    J.shade.Bt.box(-14.5, 2.42, 22, 8.2, 0.05, 3.0, '#3f8a4a', { ink: 0.02 });
    const shadeBefore = Batch(); shadeBefore.box(-17.6, 0.18, 19.8, 1.4, 0.36, 0.9, '#3f8a4a', { ink: 0.02 }); for (let i = 0; i < 4; i++) shadeBefore.cyl(-15.6 + i * 0.25, 0.08, 19.6, 0.05, 2.4, '#8a8a96', { ink: 0, rz: Math.PI / 2 });
    // the rain barrel: under the hut's drainpipe (done), lying on its side (before)
    Bt.cyl(-24.35, 1.6, 23.9, 0.09, 2.8, '#8a8a96', { ink: 0 }).box(-24.35, 3.0, 24.15, 0.12, 0.1, 0.6, '#8a8a96', { ink: 0 });
    J.rain.Bt.cyl(-23.5, 0.55, 23.0, 0.6, 1.1, '#3f7fc4', { ink: 0.03 }).cyl(-23.5, 1.12, 23.0, 0.62, 0.06, '#2f5f8a', { ink: 0.01 }).box(-23.95, 1.25, 23.45, 0.1, 0.1, 1.0, '#8a8a96', { ink: 0, ry: 0.7 });
    const rainBefore = Batch(); rainBefore.cyl(-19.6, 0.6, 23.4, 0.6, 1.1, '#3f7fc4', { ink: 0.03, rz: Math.PI / 2 });
    for (const k of ['nest', 'shade', 'rain']) J[k].Bt.build(J[k].g);
    const before = { nest: new THREE.Group(), shade: new THREE.Group(), rain: new THREE.Group() };
    nestBefore.build(before.nest); shadeBefore.build(before.shade); rainBefore.build(before.rain); for (const g of Object.values(before)) root.add(g);
    C(-6, 2.6, 0.3); C(-23.5, 23.0, 0.7);
    // B: doña Eugenia's roof: the greenhouse (glass, a white frame; its door on the south side), the Ahuyentador's place, pots
    const GX = -26, GZ = -22, gw = 8, gd = 6, gy = 2.4;
    for (const [x, z] of [[GX - gw / 2, GZ - gd / 2], [GX + gw / 2, GZ - gd / 2], [GX - gw / 2, GZ + gd / 2], [GX + gw / 2, GZ + gd / 2]]) Bt.box(x, gy + 1.4, z, 0.14, 2.8, 0.14, '#f4f0e6', { ink: 0.01 });
    Bt.roof(GX, gy + 2.8, GZ, gw + 0.3, 1.4, gd + 0.3, '#f4f0e6', { ink: 0.03 });
    Gl.box(GX, gy + 1.4, GZ - gd / 2, gw, 2.8, 0.08, '#cfe6f0', { ink: 0 }).box(GX - gw / 2, gy + 1.4, GZ, 0.08, 2.8, gd, '#cfe6f0', { ink: 0 }).box(GX + gw / 2, gy + 1.4, GZ, 0.08, 2.8, gd, '#cfe6f0', { ink: 0 })
      .box(GX - 2.5, gy + 1.4, GZ + gd / 2, 3, 2.8, 0.08, '#cfe6f0', { ink: 0 }).box(GX + 2.5, gy + 1.4, GZ + gd / 2, 3, 2.8, 0.08, '#cfe6f0', { ink: 0 }).roof(GX, gy + 2.8, GZ, gw, 1.3, gd, '#cfe6f0', { ink: 0 });
    S(GX, GZ - gd / 2, gw / 2, 0.15); S(GX - gw / 2, GZ, 0.15, gd / 2); S(GX + gw / 2, GZ, 0.15, gd / 2); S(GX - 2.5, GZ + gd / 2, 1.5, 0.15); S(GX + 2.5, GZ + gd / 2, 1.5, 0.15);
    // its door (a frame that swings open: door), and inside: the shelves, the nest of newspaper strips, the blue shell, the dish
    const door = new THREE.Group(); door.position.set(GX - 1, gy, GZ + gd / 2); root.add(door);
    { const DB = Batch(); DB.box(1, 1.3, 0, 2, 2.6, 0.06, '#cfe6f0', { ink: 0 }).box(1, 1.3, 0, 2.1, 2.7, 0.04, '#f4f0e6', { ink: 0.01 }); DB.build(door, { mat: vcMat(true, { opacity: 0.6 }), hull: false }); }
    const doorS = { obox: 1, x: P.x + GX, z: P.z + GZ + gd / 2, hw: 1, hd: 0.15, rot: 0 }; solids.push(doorS);
    Bt.box(GX - 2.6, gy + 0.6, GZ - 1.8, 2.4, 1.2, 1.0, '#a8673a', { ink: 0.02 }); for (let i = 0; i < 4; i++) Bt.cyl(GX - 3.4 + i * 0.6, gy + 1.35, GZ - 1.8, 0.2, 0.3, '#c9643f', { ink: 0.01 }).ball(GX - 3.4 + i * 0.6, gy + 1.62, GZ - 1.8, 0.24, 0.22, 0.24, ['#7aa84a', '#b8a04a', '#7aa84a', '#a08a3a'][i], { ink: 0 });
    Bt.cyl(GX + 1.4, gy + 0.5, GZ - 1.2, 0.8, 1.0, '#8a5f3e', { ink: 0.02 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU2; Bt.box(GX + 1.4 + Math.cos(a) * 0.45, gy + 1.08, GZ - 1.2 + Math.sin(a) * 0.45, 0.4, 0.05, 0.08, i % 2 ? '#f4ecd8' : '#d8cdb8', { ink: 0, ry: a + 0.6 }); }
    Bt.ball(GX + 1.3, gy + 1.12, GZ - 1.3, 0.16, 0.1, 0.13, '#7fb6e8', { ink: 0.01 }).ball(GX + 1.55, gy + 1.1, GZ - 1.05, 0.14, 0.08, 0.12, '#7fb6e8', { ink: 0.01 });
    Bt.cyl(GX + 2.6, gy + 0.08, GZ + 1.4, 0.3, 0.06, '#e8e4dc', { ink: 0.01 });
    for (let i = 0; i < 4; i++) Bt.box(GX - 2 + i * 1.1, gy + 1.9, GZ - gd / 2 + 0.1, 0.4, 0.4, 0.02, ['#fff3a0', '#ffd0d8', '#bfe8f2', '#fff3a0'][i], { ink: 0 });
    { const s = sign(T.sign('green'), 2.6, 0.45, { bg: '#fdf6ea' }); s.position.set(GX + 2.5, gy + 2.2, GZ + gd / 2 + 0.06); root.add(s); signs.push({ k: 'green', x: GX + 2.5, z: GZ + gd / 2 + 1.4, y: gy }); }
    spots.green = { x: GX, z: GZ + gd / 2 + 1.6, yaw: Math.PI }; spots.inGreen = { x: GX + 0.6, z: GZ + 0.6 };
    spots.ahuy = { x: -13, z: -18 }; spots.ahuyFace = { x: -13, z: -13.6, yaw: Math.PI };
    for (const [x, z] of [[-31, -10], [-9, -30], [-31, -30]]) { Bt.cyl(x, gy + 0.35, z, 0.45, 0.7, '#c9643f', { ink: 0.02 }).ball(x, gy + 1.0, z, 0.55, 0.5, 0.55, '#5aa84a', { ink: 0.01 }); C(x, z, 0.6); }
    // C: AC units (the city's heat), solar panels, a pergola, the other gardeners' pots
    for (const [x, z] of [[16, -24], [19, -24], [16, -20]]) { Bt.box(x, 1.2 + 0.5, z, 2.2, 1.0, 1.4, '#d8d8d0', { ink: 0.03 }).cyl(x, 1.2 + 0.5, z + 0.72, 0.38, 0.04, '#3a3440', { ink: 0, rx: Math.PI / 2 }); S(x, z, 1.15, 0.75); }
    for (let i = 0; i < 3; i++) { Bt.box(20 + i * 4.2, 1.2 + 0.8, 10, 3.6, 0.1, 2.2, '#2f4f7f', { ink: 0.02, rx: -0.5 }).box(20 + i * 4.2, 1.2 + 0.4, 10.6, 0.1, 0.8, 0.1, '#8a8a96', { ink: 0 }); S(20 + i * 4.2, 10, 1.85, 1.2); }
    for (const x of [16, 22, 28]) for (const z of [-6, 2]) Bt.cyl(x, 1.2 + 1.4, z, 0.1, 2.8, '#8a5f3e', { ink: 0 });
    Bt.box(22, 1.2 + 2.85, -2, 13, 0.12, 9, '#8a5f3e', { ink: 0.02 }); for (let i = 0; i < 9; i++) Bt.ball(16 + i * 1.5, 1.2 + 3.0, -2 + ((i % 3) - 1) * 2.6, 0.7, 0.35, 0.7, '#5aa84a', { ink: 0.01 });
    for (const [x, z] of [[16, -6], [22, -6], [28, -6], [16, 2], [22, 2], [28, 2]]) C(x, z, 0.15);
    // the dome of the Palacio Municipal, next door (north-east), and the old center's other roofs, the city, hills
    dome(Far, 52, 6, -64, 12); Far.box(52, -6, -64, 30, 24, 26, '#eadfc8', { ink: 0.05 }).box(52, 6.04, -64, 29.6, 0.1, 25.6, '#b9a58a', { ink: 0 });
    for (const y of [-3, 0.5, 3.6]) { for (let x = 39.5; x < 65; x += 3.2) Far.box(x, y, -50.94, 1.1, 1.5, 0.08, '#4f6d8f', { ink: 0 }); for (let z = -75; z < -52; z += 3.2) Far.box(36.94, y, z, 0.08, 1.5, 1.1, '#4f6d8f', { ink: 0 }); }
    const far = new THREE.Group(); root.add(far);
    roofGardens(far, { a0: Math.PI * 0.05, arc: Math.PI * 1.9, r0: 50, r1: 110, n: 48, seed: 97 });
    skyline(far, { a0: -Math.PI * 1.0, arc: Math.PI * 1.0, r0: 110, r1: 170, n: 50, seed: 99 });
    hills(far, { a0: Math.PI * 0.1, arc: Math.PI * 0.8, r: 230, seed: 101 });
    Far.build(far, { fade: false });
    spots.dome = { x: 52, z: -64, y: 26 };
    Bt.build(root); Gl.build(root, { mat: vcMat(true, { opacity: 0.4 }), hull: false, shadow: false });
    // the noise: over doña Eugenia's roof (the Ahuyentador), and the cicadas' in the planters
    const crowd = [noiseCloud(root, -13, -18, 6), noiseCloud(root, -20, 10, 5)];
    for (const c of crowd) c.g.position.y = 2.4;
    const pm = painter(80, 72).rect(-40, 40, -36, 36, '#7d7a80').rect(-30, 8, -2, 30, '#d9cfb8', 1).rect(-34, -6, -32, -8, '#c9b58f', 1).rect(12, 36, -30, 18, '#cfc2a8', 1).rect(24, 34, -30, -20, '#b5794a', 1)
      .rect(-24, -18, -8, -2, '#c9b8a0', 1).rect(8, 12, 6, 10, '#a8673a', 1).rect(26, 30, -20, -14, '#b5794a', 1).rect(GX - 4, GX + 4, GZ - 3, GZ + 3, '#cfe6f0', 1).circ(25.6, -28.2, 1.3, '#2b2b35', 1)
      .rect(-25, -19, 3.2, 4.8, '#7aa84a').rect(-25, -19, 9.2, 10.8, '#7aa84a').rect(-15.5, -8.5, 21.2, 22.8, '#7aa84a').rect(-25, -19, 17.2, 18.8, '#7aa84a').rect(-29.5, -24.5, 24.2, 28.6, '#d9c6b0', 1);
    return { root, solids, signs, spots, map: (ctx, K) => pm.draw(ctx, K), crowd, jobs: J, before, door, doorS,
      ground: (x, z) => roofY(x, z), walk: [-36, 38, -34, 32], anim(dt, t) { crowd.forEach(c => c.anim(t)); } };
  };
  B.azoteas.roofY = roofY;
  // ---------------------------------------------------------------- Noa's room, top floor of El Vencejo (indoors)
  B.piso = (P, T) => {
    const root = new THREE.Group(), Bt = Batch(), solids = [], spots = {};
    const S = (x, z, hw, hd) => solids.push({ obox: 1, x: P.x + x, z: P.z + z, hw, hd, rot: 0 });
    ground(root, [[-8, 8, -6, 6, 0, 0, '#b98a5c']]);
    for (let x = -7.5; x < 8; x += 0.9) Bt.box(x, 0.005, 0, 0.04, 0.01, 12, '#a87a4e', { ink: 0 });
    // the walls (low on the camera's side), the sloping ceiling's beams, the dormer window over the roofs
    Bt.box(0, 1.6, -6.1, 16.2, 3.2, 0.2, '#f3e6cf').box(-8.1, 1.6, 0, 0.2, 3.2, 12.2, '#e9d5b8').box(8.1, 1.6, 0, 0.2, 3.2, 12.2, '#e9d5b8').box(0, 0.45, 6.1, 16.2, 0.9, 0.2, '#e9d5b8');
    S(0, -6.1, 8.1, 0.3); S(-8.1, 0, 0.3, 6.1); S(8.1, 0, 0.3, 6.1); S(0, 6.1, 8.1, 0.3);
    const day = TK.canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb6e8'); g.addColorStop(1, '#f6dfb8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = rng(5); for (let i = 0; i < 14; i++) { const x = R() * w, bw = 40 + R() * 50, bh = 50 + R() * 90; c.fillStyle = ['#e9d7c2', '#e8b066', '#d9c6b0'][i % 3]; c.fillRect(x, h - bh, bw, bh); c.fillStyle = '#5aa84a'; c.fillRect(x, h - bh - 8, bw, 8); }
      c.fillStyle = '#7fa99a'; c.beginPath(); c.arc(w * 0.72, h * 0.62, 46, Math.PI, 0); c.fill(); c.fillStyle = '#eadfc8'; c.fillRect(w * 0.72 - 50, h * 0.62, 100, h); });
    const night = TK.canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141a3a'); g.addColorStop(1, '#3a3060'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3a0'; for (let i = 0; i < 30; i++) c.fillRect((i * 97) % w, (i * 41) % 90, 2, 2);
      const R = rng(5); for (let i = 0; i < 14; i++) { const x = R() * w, bw = 40 + R() * 50, bh = 50 + R() * 90; c.fillStyle = '#2a2440'; c.fillRect(x, h - bh, bw, bh); c.fillStyle = '#ffd56a'; for (let k = 0; k < 3; k++) c.fillRect(x + 6 + k * 12, h - bh + 14 + (k % 2) * 16, 6, 8); }
      c.fillStyle = '#3a4a5a'; c.beginPath(); c.arc(w * 0.72, h * 0.62, 46, Math.PI, 0); c.fill(); c.fillStyle = '#4f9cff'; c.beginPath(); c.arc(w * 0.75, h * 0.36, 5, 0, TAU2); c.fill(); });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0), new THREE.MeshBasicMaterial({ map: day })); win.position.set(-2.2, 1.9, -5.98); root.add(win);
    Bt.box(-2.2, 1.9, -5.95, 4.3, 0.12, 0.08, '#f4eee2', { ink: 0 }).box(-2.2, 0.85, -5.95, 4.3, 0.12, 0.08, '#f4eee2', { ink: 0 }).box(-2.2, 2.95, -5.95, 4.3, 0.12, 0.08, '#f4eee2', { ink: 0 }).box(-4.3, 1.9, -5.95, 0.12, 2.2, 0.08, '#f4eee2', { ink: 0 }).box(-0.1, 1.9, -5.95, 0.12, 2.2, 0.08, '#f4eee2', { ink: 0 });
    // Noa's corner: the bed, the desk and its lamp, the wardrobe, a plant (Mom's), boxes
    Bt.box(-6, 0.35, -3.4, 2.6, 0.5, 3.8, '#8a5f3e', { ink: 0.02 }).box(-6, 0.65, -3.4, 2.4, 0.2, 3.6, '#f4f0e6', { ink: 0.01 }).box(-6, 0.8, -4.9, 2.0, 0.2, 0.7, '#ffffff', { ink: 0.01 }).box(-6, 0.78, -2.6, 2.4, 0.12, 2.0, '#2f8f8a', { ink: 0.01 }); S(-6, -3.4, 1.35, 1.95);
    Bt.box(-6.6, 0.75, 3.2, 2.6, 0.08, 1.2, '#a8673a', { ink: 0.02 }); for (const [x, z] of [[-7.7, 2.7], [-5.5, 2.7], [-7.7, 3.7], [-5.5, 3.7]]) Bt.box(x, 0.37, z, 0.08, 0.74, 0.08, '#7a4b2c', { ink: 0 });
    Bt.box(-6.9, 0.83, 3.4, 0.9, 0.06, 0.7, '#f4ecd8', { ink: 0 }).box(-6.2, 0.86, 3.1, 0.5, 0.08, 0.35, '#e2533f', { ink: 0 }).cyl(-5.6, 1.05, 3.5, 0.06, 0.5, '#3a3440', { ink: 0 }).cone(-5.6, 1.35, 3.5, 0.2, 0.2, '#f2c94c', { ink: 0.01 }); S(-6.6, 3.2, 1.35, 0.65);
    Bt.box(-7.2, 0.3, 1.8, 0.6, 0.6, 0.6, '#c98a4a', { ink: 0.02 }); S(-7.2, 1.8, 0.35, 0.35);
    Bt.box(-7.6, 1.3, -0.6, 0.8, 2.6, 2.0, '#8a5f3e', { ink: 0.03 }); S(-7.6, -0.6, 0.45, 1.05);
    Bt.cyl(-3.6, 0.3, -5.2, 0.3, 0.6, '#c9643f').ball(-3.6, 0.9, -5.2, 0.45, 0.5, 0.45, '#5aa84a'); S(-3.6, -5.2, 0.4, 0.4);
    for (const [x, z] of [[-1.5, 4.6], [-0.6, 5.0]]) { Bt.box(x, 0.3, z, 0.8, 0.6, 0.7, '#c98a4a', { ink: 0.02 }); S(x, z, 0.45, 0.4); }
    // the shared kitchen: the counter, the sink and its tap, a little stove, the fridge (the plumber's card on it), the table
    Bt.box(4.4, 0.5, -5.4, 6.0, 1.0, 1.1, '#f4ecd8', { ink: 0.03 }).box(4.4, 1.02, -5.4, 6.2, 0.08, 1.2, '#6f8fa8', { ink: 0.02 }); S(4.4, -5.4, 3.1, 0.65);
    Bt.box(3.4, 1.0, -5.3, 0.9, 0.06, 0.6, '#c9d2dc', { ink: 0 }).cyl(3.4, 1.3, -5.75, 0.04, 0.5, '#b8c0c8', { ink: 0 }).box(3.4, 1.52, -5.55, 0.06, 0.06, 0.45, '#b8c0c8', { ink: 0 });
    Bt.box(5.9, 1.08, -5.4, 0.9, 0.06, 0.7, '#2b2b35', { ink: 0 }); for (const x of [5.7, 6.1]) Bt.cyl(x, 1.12, -5.4, 0.12, 0.02, '#c9443a', { ink: 0 });
    Bt.box(7.4, 0.95, -4.9, 0.9, 1.9, 0.9, '#e8eef0', { ink: 0.03 }).box(6.94, 1.3, -4.9, 0.02, 0.4, 0.3, '#fff3a0', { ink: 0 }); S(7.4, -4.9, 0.5, 0.5);
    Bt.box(3, 0.75, 1, 2.0, 0.08, 1.2, '#c98a4a', { ink: 0.02 }); for (const [x, z] of [[2.2, 0.6], [3.8, 0.6], [2.2, 1.4], [3.8, 1.4]]) Bt.box(x, 0.37, z, 0.08, 0.74, 0.08, '#7a4b2c', { ink: 0 }); S(3, 1, 1.05, 0.65);
    for (const [x, z] of [[1.6, 1], [4.4, 1]]) Bt.box(x, 0.45, z, 0.5, 0.08, 0.5, '#3f8a6a', { ink: 0.02 }).box(x + (x < 3 ? -0.24 : 0.24), 0.8, z, 0.06, 0.6, 0.5, '#3f8a6a', { ink: 0.02 });
    Bt.cyl(3, 0.85, 1, 0.12, 0.14, '#ffffff', { ink: 0.01 });
    // the doors: Aitana's (east), the stairs (east, by the corner)
    Bt.box(7.98, 1.1, -1.4, 0.08, 2.2, 1.2, '#3f6f9a', { ink: 0.02 }).box(7.94, 1.1, -1.85, 0.04, 0.1, 0.1, '#e8c34a', { ink: 0 }); spots.aitanaDoor = { x: 7.2, z: -1.4 };
    Bt.box(7.98, 1.1, 4.4, 0.08, 2.2, 1.3, '#7a4b2c', { ink: 0.02 }); spots.door = { x: 6.9, z: 4.4, yaw: -Math.PI / 2 };
    const lampL = new THREE.PointLight('#ffd9a0', 0.5, 14, 1.4); lampL.position.set(-5.6, 1.9, 3.5); root.add(lampL);
    const ceilL = new THREE.PointLight('#fff1d6', 0.35, 16, 1.4); ceilL.position.set(1, 2.9, 0); root.add(ceilL);
    Bt.cyl(1, 2.95, 0, 0.4, 0.2, '#f2c94c', { ink: 0.02 });
    Bt.build(root);
    // the drip: a drop falling from the tap now and then
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#7fc7e8' })); drop.position.set(3.4, 1.4, -5.33); root.add(drop);
    spots.bed = { x: -4.2, z: -3.4 }; spots.desk = { x: -5.0, z: 3.2, yaw: -Math.PI / 2 }; spots.tap = { x: 3.4, z: -4.2, yaw: Math.PI }; spots.window = { x: -2.2, z: -4.6 };
    spots.noa = { x: -3.4, z: 0.6, yaw: Math.PI / 2 }; spots.aitana = { x: 5.2, z: -1.4, yaw: -Math.PI / 2 }; spots.eugenia = { x: 1.2, z: -2.6, yaw: Math.PI * 0.8 }; spots.you = { x: 0, z: 2.6, yaw: Math.PI }; spots.entry = spots.door;
    const o = { root, solids, signs: [{ k: 'plumber', x: 6.6, z: -4.2 }], spots, ground: () => 0, walk: [-7.6, 7.6, -5.4, 5.6], indoor: true, drip: true, isNight: false,
      map: null, anim(dt, t) { const k = (t * 0.7) % 1; drop.visible = o.drip && k < 0.4; drop.position.y = 1.4 - Math.min(0.4, k) * 0.9; },
      night(on) { o.isNight = !!on; win.material.map = on ? night : day; win.material.needsUpdate = true; lampL.intensity = on ? 0.95 : 0.5; ceilL.intensity = on ? 0.15 : 0.35; } };
    const pm = painter(16, 12).rect(-8, 8, -6, 6, '#c9a27a', 1).rect(-7.3, -4.7, -5.3, -1.5, '#2f8f8a', 1).rect(1.4, 7.4, -5.95, -4.85, '#f4ecd8', 1).rect(2, 4, 0.4, 1.6, '#c98a4a', 1).rect(-7.9, -5.3, 2.6, 3.8, '#a8673a', 1);
    o.map = (ctx, K) => pm.draw(ctx, K);
    return o;
  };
})();
