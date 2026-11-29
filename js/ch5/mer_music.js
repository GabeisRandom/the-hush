'use strict';
// Chapter 5, «Meridiana» (CH5-W1): the city's songs, each its own instruments, groove, tempo, key and form (the variety lesson). Funky
// game music and hip-hop, never phonk, never film orchestra; every melody is the game's own.
//   'mer_train'  «Window Seat» (the ride home): a city-pop ballad at 92 in E♭: Rhodes sevenths, a chorus guitar's arpeggios, a fretless bass,
//                brushes and a rim, a soprano sax singing the hook; a glockenspiel answers as the city comes up.
//   'mer_centro' «Noon Avenue» (Barrio del Faro): city pop / boogie at 112 in D: a Linn kick on every beat, a gated snare, a DX piano's bell
//                chords, a Juno bass bouncing octaves, synth-brass stabs, the chorus guitar chopping offbeats, a square-wave hook.
//   'mer_home'   «The Flat Upstairs» (home): warm acoustic soul at 76 in F: an upright piano, a kalimba tune, a baby bass, brushes, a shaker.
//   'mer_uni'    «Office Hours» (Ciudad Universitaria): jazzy boom-bap at 90 in A minor: a swung kit, a walking upright, a vibraphone hook,
//                record scratches on the turnarounds, a muted-trumpet answer.
//   'mer_market' «Harbor Haggle» (Mercado del Puerto): horn-section funk at 116 in G mixolydian: congas, a timbale, a cowbell, a clav riff,
//                a slap bass, a brass section's riff, the sax calling like a vendor.
//   'mer_battle' «Talk Over» (the noise's fights): hip-hop / funk-rock at 152 in E minor: a 909 kick, claps, a chopper bass, overdriven power
//                chords, chopped vowel stabs, zaps: everyone shouting at once.
//   'mer_boss'   «Feedback» (el Megáfono, el Gran Pregón): 160 in F♯ phrygian: a reese bass, double-time hats, a choir's stabs, the overdriven
//                guitar, the Noon Avenue hook bent out of shape and fighting back; the key steps up each loop.
// (wave 2, CH5-W2)
//   'mer_hosp'      «Bedside Manner» (Hospital del Mirador): acid jazz at 104 in B♭ dorian: a heartbeat kick (lub-dub), a dusty break, swung hats,
//                   a wah bass, Hammond stabs, the wah guitar chopping 2 and 4, a flute singing the hook; the monitor's soft beep on each bar.
//   'mer_press'     «Above the Fold» (Plaza de la Imprenta): new jack swing at 108 in C minor (a triplet grid): a swung 909, claps and a gated
//                   snare, a thumb-slap bass, poly-brass stabs, an EWI hook, typewriter keys on the off-beats and its bell every fourth bar.
//   'mer_boss_cura' «Side Effects» (el Curalotodo): liquid jungle at 172 in D minor: a chopped break with ghost snares and cracks, a sub bass,
//                   wide pads, vowel stabs, the hospital's flute hook sped up and pushed into D.
//   'mer_boss_tel'  «Word of Mouth» (el Teléfono Descompuesto): big beat at 132 in G minor: a fat kick, a slamming snare, open hats, a squelchy
//                   acid riff climbing a minor third every other phrase, fuzz bass, scratches, the newsroom's typewriter bell bent out of shape.
// (wave 3a, CH5-W3a)
//   'mer_flat'      «Top Floor» (Noa's room in El Vencejo): neo-soul with a drunk, Dilla-style swing at 86 in A♭: the kick a hair early, the
//                   snare late, a Wurlitzer's sevenths, a sub bass, vinyl crackle, a flute hook, the radiator's clank now and then.
//   'mer_roofs'     «Early Bloom» (the old center: the plaza and the rooftop gardens): Brazilian jazz-funk at 118 in A mixolydian: a surdo,
//                   tamborim and pandeiro, an agogô, the cuíca's whoops, a finger bass, Rhodes comping, a Moog hook, birdsong in the breaks.
//   'mer_boss_ahuy' «Scare Tactics» (el Ahuyentador): 2-step garage at 134 in F minor: a skipping kick, rimshots and claps on 2 and 4, a
//                   gliding sub, chord stabs, a hawk's screech chopped into the groove, and every eighth bar a car alarm's wee-oo.
// (wave 3b, CH5-W3b)
//   'mer_hall'        «Point of Order» (the council chamber): go-go at 96 in G minor: the pocket's kick, swung hats, congas talking, a cowbell
//                     on the off-beats, roto-tom fills, a finger-bass riff, brass stabs, a muted trumpet's hook, the crowd's «hey!», the gavel.
//   'mer_boss_orador' «Out of Order» (el Orador Eterno): electro-funk at 112 in E♭ minor: a Linn kick, a gated snare and claps, a Juno bass
//                     slapping octaves, a «talkbox» (a voice opening and closing on each note) singing the hook, poly-brass, the gavel.
//   'mer_boss_eco'    «Say It Another Way» (la Tormenta de Ecos): jazz-fusion at 148: a ride-cymbal kit with ghost notes, a walking
//                     fretless, Rhodes comping, an FM lead quoting each district's hook in its own key (four bars each), a long echo.
//   'mer_bird'        «The Voice That Repeats» (the bird; the dome before noon): a music box at 72 in B♭: the celesta sings, and its echo
//                     answers half a bar later, an octave up; a warm pad, a heartbeat, brushes.
//   'mer_listen'      «The City Listens» (the finale; the dome after it): city pop at 108 in E built from the city's own sounds: the tram's
//                     bell, typewriter keys for hats and their bell, the hospital's soft beep, a vendor's call, birds; a Linn kick, a DX
//                     piano, a Juno bass, the chorus guitar, a sax hook.
//   'mer_quiet'       the Listening Minute: nothing at all.
const MERMUSIC = (() => {
  const TITLES = { mer_train: 'Window Seat', mer_centro: 'Noon Avenue', mer_home: 'The Flat Upstairs', mer_uni: 'Office Hours', mer_market: 'Harbor Haggle', mer_battle: 'Talk Over', mer_boss: 'Feedback',
    mer_hosp: 'Bedside Manner', mer_press: 'Above the Fold', mer_boss_cura: 'Side Effects', mer_boss_tel: 'Word of Mouth', mer_flat: 'Top Floor', mer_roofs: 'Early Bloom', mer_boss_ahuy: 'Scare Tactics',
    mer_hall: 'Point of Order', mer_boss_orador: 'Out of Order', mer_boss_eco: 'Say It Another Way', mer_bird: 'The Voice That Repeats', mer_listen: 'The City Listens' };
  const out = { TITLES, songs: [] };
  if (typeof Sound === 'undefined' || !Sound.addSong || !Sound.kit) return out;
  const K = Sound.kit;
  const has = n => (Sound.songs || []).includes(n);
  const add = (name, def) => { if (has(name)) return; try { Sound.addSong(name, def); out.songs.push(name); } catch (e) { console.error('[mer music] ' + name, e); } };
  const safe = (fn, ...a) => { try { fn(...a); } catch (e) { /* (an instrument this build doesn't have) */ } };
  const CG = (t, k, v) => safe(K.conga, t, k, v);
  // the city's hook (D major), shared by Noon Avenue and Feedback (bent there)
  const HOOK = K.mel('F#5/2 A5/2 B5/2 A5/2 F#5/4 E5/4 | D5/2 E5/2 F#5/2 A5/6 r/4 | B5/2 A5/2 F#5/2 E5/2 D5/4 B4/4 | D5/2 E5/2 D5/12', 0);
  // ---------------------------------------------------------------- «Window Seat»
  {
    const CH = K.CH('Eb2: G3 Bb3 D4 F4, C2: G3 Bb3 Eb4 F4, Ab1: G3 C4 Eb4 F4, Bb1: Ab3 C4 D4 F4');
    const SAX = K.mel('Bb4/4 C5/2 Eb5/2 F5/6 Eb5/2 | G5/4 F5/2 Eb5/2 C5/8 | Ab4/4 Bb4/2 C5/2 Eb5/4 F5/4 | G5/2 F5/2 Eb5/12', 0);
    add('mer_train', { bpm: 92, len: 128, swing: 0.1, vol: 0.34, verb: 0.26, echo: 0.12, echoSteps: 3, tone: 7200, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b8 = bar & 7;
      if (st === 0 || st === 10) K.kick(t, 0.5); if (st === 4 || st === 12) K.rim(t, 0.6); if (st % 2 === 0) K.brush(t, st % 4 === 2 ? 0.8 : 0.5, 0.12);
      if (st === 0) ch.slice(1).forEach((m, k) => K.epiano(m, t + k * 0.014, s16 * 7, 0.5)); if (st === 8) ch.slice(1).forEach((m, k) => K.epiano(m + 12, t + k * 0.01, s16 * 4, 0.22));
      if (st % 4 === 2) safe(K.chorusgtr, [ch[1 + ((st >> 2) % 4)] + 12], t, s16 * 2, 0.35);
      if (st === 0) K.fretless(ch[0] + 12, t, s16 * 6, 0.7); if (st === 7) K.fretless(ch[0] + 19, t, s16 * 2, 0.5); if (st === 10) K.fretless(ch[0] + 24, t, s16 * 4, 0.5);
      const n = SAX[i % 64]; if (n && b8 >= 2) K.lead(n[0], t, n[1] * s16 * 0.95, 'sax', 0.42);
      if (b8 >= 6 && st % 4 === 0) K.glock(ch[1 + ((st >> 2) & 3)] + 24, t, 0.3);
    } });
  }
  // ---------------------------------------------------------------- «Noon Avenue»
  {
    const CH = K.CH('D2: F#3 A3 C#4 E4, B1: F#3 A3 D4 E4, G1: F#3 B3 D4 E4, A1: G3 C#4 E4 F#4');
    add('mer_centro', { bpm: 112, len: 256, swing: 0.04, vol: 0.33, verb: 0.18, echo: 0.08, echoSteps: 3, tone: 8200, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      if (st % 4 === 0) K.linnkick(t, 0.8); if (st === 4 || st === 12) K.gatesnare(t, 0.7); if (st % 2 === 1) K.hat(t, 0.32, st === 15);
      if (st % 4 === 2) K.shaker(t, 0.5);
      if ([0, 3, 6, 8, 11, 14].includes(st)) K.junobass(ch[0] + 12 + (st % 6 === 3 ? 12 : 0), t, s16 * 1.4, 0.62);
      if (st === 0) ch.slice(1).forEach((m, k) => K.dxpiano(m + 12, t + k * 0.01, s16 * 3, 0.32));
      if (st === 6 || st === 14) safe(K.chorusgtr, ch.slice(1).map(m => m + 12), t, s16 * 0.9, 0.42);
      if ((st === 10 && (bar & 1)) || st === 2) K.polybrass(ch.slice(1).map(m => m + 12), t, s16 * 1.2, 0.36);
      const n = HOOK[i % 64]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.9, 'square', 0.32);
      if (b16 === 15 && st >= 8 && st % 2 === 0) K.tom(t, 0.5);
    } });
  }
  // ---------------------------------------------------------------- «The Flat Upstairs»
  {
    const CH = K.CH('F2: A3 C4 E4 G4, D2: A3 C4 F4 G4, Bb1: A3 D4 F4 G4, C2: Bb3 D4 E4 G4');
    const KAL = K.mel('C6/2 A5/2 G5/2 F5/2 G5/4 r/4 | A5/2 C6/2 D6/2 C6/2 A5/8 | G5/2 F5/2 D5/2 F5/2 G5/4 A5/4 | F5/16', 0);
    add('mer_home', { bpm: 76, len: 128, swing: 0.18, vol: 0.34, verb: 0.24, echo: 0.1, echoSteps: 3, tone: 6600, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3];
      if (st === 0 || st === 9) K.feltkick ? safe(K.feltkick, t, 0.55) : K.kick(t, 0.4); if (st === 4 || st === 12) K.brush(t, 0.9, 0.2); if (st % 2 === 0) K.shaker(t, 0.32);
      if (st === 0 || st === 6) ch.slice(1).forEach((m, k) => K.piano(m, t + k * 0.02, s16 * (st ? 4 : 6), 0.42));
      if (st === 0) safe(K.babybass, ch[0] + 12, t, s16 * 5, 0.7); if (st === 10) safe(K.babybass, ch[0] + 19, t, s16 * 3, 0.5);
      const n = KAL[i % 64]; if (n) safe(K.kalimba, n[0] - 12, t, 0.5);
    } });
  }
  // ---------------------------------------------------------------- «Office Hours»
  {
    const CH = K.CH('A1: G3 C4 E4 B4, D2: F3 A3 C4 E4, G1: F3 B3 D4 E4, E2: D4 G#3 B3 F4');
    const VIB = K.mel('E5/3 G5/1 A5/4 C6/2 B5/2 A5/4 | G5/3 E5/1 D5/4 E5/8 | C5/3 D5/1 E5/4 G5/2 A5/2 B5/4 | A5/12 r/4', 0);
    const WALK = [[0, 3, 5, 7], [0, 2, 3, 5], [0, 4, 7, 9], [0, 3, 6, -1]];
    add('mer_uni', { bpm: 90, len: 128, swing: 0.28, vol: 0.3, verb: 0.2, echo: 0.1, echoSteps: 3, tone: 7000, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b8 = bar & 7;
      if (st === 0 || st === 10 || (st === 7 && (bar & 1))) K.kick(t, 0.75); if (st === 4 || st === 12) K.snare(t, 0.55); if (st % 2 === 0) K.hat(t, st % 4 === 2 ? 0.42 : 0.24);
      if (st % 4 === 0) K.upright(ch[0] + 12 + WALK[bar & 3][st >> 2], t, 0.8, s16 * 3.2);
      if (st === 2 || st === 11) ch.slice(1).forEach((m, k) => K.epiano(m, t + k * 0.012, s16 * 2.5, 0.3, 0.6));
      const n = VIB[i % 64]; if (n) K.vibes(n[0], t, 0.55, n[1] * s16 * 1.4);
      if (b8 === 7 && (st === 12 || st === 14)) K.scrape(t, s16 * 1.6, 0.7, 3200, 70);
      if (b8 === 3 && st === 12) K.lead(69, t, s16 * 3, 'mute', 0.35);
    } });
  }
  // ---------------------------------------------------------------- «Harbor Haggle»
  {
    const CH = K.CH('G2: B3 D4 F4, C3: E4 G4 Bb4, G2: B3 D4 F4, D3: F#4 A4 C5');
    const RIFF = [67, 0, 70, 0, 72, 0, 70, 67, 0, 65, 0, 67, 0, 0, 62, 65];
    const CALL = K.mel('D5/2 G5/2 F5/2 D5/2 C5/4 D5/4 | r/8 G5/2 F5/2 D5/4 | F5/2 G5/2 Bb5/2 G5/2 F5/4 D5/4 | C5/2 D5/2 r/12', 0);
    add('mer_market', { bpm: 116, len: 256, swing: 0.06, vol: 0.37, verb: 0.14, echo: 0.06, echoSteps: 3, tone: 8400, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      if (st === 0 || st === 7 || st === 10) K.funkkick(t, 0.8); if (st === 4 || st === 12) K.fsnare(t, 0.65); if (st % 2 === 1) K.hat(t, 0.24);
      if (st % 4 === 2) K.cowbell(t, 0.35, st === 10);
      CG(t, ['open', 'slap', 'mute', 'open'][st & 3], st % 2 ? 0.45 : 0.6);
      if (b16 % 4 === 3 && st >= 12) K.timbale(t, st % 2 === 0, 0.7);
      const r = RIFF[st]; if (r) K.clav(r - (bar & 2 ? 5 : 0), t, 0.5);
      if ([0, 3, 6, 10, 13].includes(st)) K.fslap(ch[0] + (st === 10 ? 12 : 0), t, s16 * 1.2, 0.65, st === 13);
      if ((st === 6 || st === 14) && (bar & 1)) K.brass(ch.slice(1).map(m => m + 12), t, s16 * (st === 14 ? 2 : 1), 0.5, 1.1);
      const n = CALL[i % 64]; if (n && b16 >= 8) K.lead(n[0], t, n[1] * s16 * 0.9, 'sax', 0.45);
    } });
  }
  // ---------------------------------------------------------------- «Talk Over»
  {
    const CH = K.CH('E2: G3 B3 D4, C2: G3 C4 E4, D2: F#3 A3 D4, B1: F#3 B3 D4');
    const VOW = ['a', 'e', 'o', 'a'];
    add('mer_battle', { bpm: 152, len: 256, swing: 0, vol: 0.3, verb: 0.12, echo: 0.06, echoSteps: 2, tone: 9000, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      if (st === 0 || st === 6 || st === 10 || (st === 13 && (bar & 1))) K.k909(t, 0.85); if (st === 4 || st === 12) { K.cl909(t, 0.7); K.gatesnare(t, 0.45); }
      K.ch909(t, st % 2 ? 0.35 : 0.2); if (st === 2 && (bar & 3) === 3) K.oh909(t, 0.4);
      if ([0, 3, 6, 8, 10, 14].includes(st)) K.chopper(ch[0] + 12 + (st === 14 ? 12 : st === 10 ? 7 : 0), t, s16 * 1.1, 0.7, st === 14);
      if (st === 0 || st === 8) K.odgtr(ch[0] + 24, t, s16 * (st ? 3 : 5), 0.4); if (st === 0) K.odgtr(ch[0] + 31, t, s16 * 5, 0.32);
      if (b16 >= 4 && (st === 6 || st === 14)) K.vox(ch[1] + 12, t, s16 * 0.7, 0.4, VOW[(bar + st) & 3], 'a');
      if (b16 >= 8 && st % 8 === 3) K.stab(ch.slice(1).map(m => m + 12), t, s16 * 0.8, 0.45);
      if (b16 === 15 && st === 8) K.zap(t, 0.5, 3000, 200);
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.6);
    } });
  }
  // ---------------------------------------------------------------- «Feedback»
  {
    const CH = K.CH('F#1: A3 C#4 E4, G1: B3 D4 F#4, E1: G3 B3 E4, F#1: A#3 C#4 F#4');
    add('mer_boss', { bpm: 160, len: 256, swing: 0, vol: 0.31, verb: 0.14, echo: 0.08, echoSteps: 2, tone: 9200, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, up = (bar >> 3) & 1 ? 2 : 0, ch = CH[bar & 3].map(m => m + up), b16 = bar & 15;
      if (st % 4 === 0 || st === 14) K.kick(t, 0.9); if (st === 4 || st === 12) { K.snare(t, 0.7); K.claps(t, 0.5); } K.hat(t, st % 2 ? 0.3 : 0.18);
      if (st % 2 === 0) K.reese(ch[0] + 12, t, s16 * 1.8, 0.55);
      if (st === 0 || st === 3 || st === 6) K.odgtr(ch[0] + 24, t, s16 * 2.4, 0.42);
      if (st === 0 && (bar & 1) === 0) K.vox(ch[1] + 12, t, s16 * 6, 0.32, 'o', 'a');
      if (st === 8 || st === 11) K.stab(ch.slice(1).map(m => m + 12), t, s16, 0.4);
      const n = HOOK[i % 64]; if (n && b16 >= 8) K.lead(n[0] - 4 + up + (st % 8 === 7 ? 1 : 0), t, n[1] * s16 * 0.8, 'moog', 0.38);
      if (b16 === 7 && st === 12) K.zap(t, 0.6, 4200, 120);
      if (st === 0 && (bar & 3) === 0) K.crash(t, 0.55);
    } });
  }
  // ---------------------------------------------------------------- «Bedside Manner» (wave 2: the hospital)
  const FL = K.mel('F5/2 Ab5/2 Bb5/4 C6/2 Bb5/2 Ab5/4 | Ab5/2 F5/2 Eb5/4 F5/8 | Db5/2 F5/2 Ab5/2 Bb5/2 C6/4 Db6/4 | C6/2 Bb5/2 Ab5/12', 0);
  {
    const CH = K.CH('Bb1: Db4 F4 Ab4 C5, Eb2: Db4 G4 Bb4 C5, Gb1: Bb3 Db4 F4 Ab4, F1: Eb4 A3 C4 F4');
    add('mer_hosp', { bpm: 104, len: 256, swing: 0.16, vol: 0.32, verb: 0.2, echo: 0.1, echoSteps: 3, tone: 7600, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      // a heartbeat kick (lub-dub), the dusty break's snare on 2 and 4, swung hats, a rim now and then
      if (st === 0 || st === 2 || st === 8 || st === 10) safe(K.dustkick, t, st % 8 === 0 ? 0.8 : 0.5);
      if (st === 4 || st === 12) safe(K.dustsnare, t, 0.7);
      if (st % 2 === 1 || st % 4 === 2) safe(K.dusthat, t, st % 4 === 2 ? 0.7 : 0.45);
      if (st === 14 && (bar & 1)) K.rim(t, 0.4);
      if (st === 0) safe(K.handbell, 94, t, 0.16);                                // (the monitor's soft beep)
      if ([0, 3, 6, 10, 13].includes(st)) safe(K.wahbass, ch[0] + 12 + (st === 10 ? 7 : st === 13 ? 12 : 0), t, s16 * 1.4, 0.7);
      if (st === 2 || st === 9) safe(K.hammond, ch.slice(1), t, s16 * (st === 2 ? 3 : 2), 0.4);
      if (st === 4 || st === 12) safe(K.wahgtr, ch.slice(1).map(m => m + 12), t, 0.4, 0.16);
      const n = FL[i % 64]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.92, 'flute', 0.4);
      if (b16 === 15 && st >= 12) K.tom(t, 0.4);
    } });
  }
  // ---------------------------------------------------------------- «Above the Fold» (wave 2: the newsroom; a triplet grid: 12 steps a bar, bpm × 3/4)
  {
    const CH = K.CH('C2: Eb4 G4 Bb4 D5, Ab1: Eb4 G4 C5 D5, F1: Eb4 Ab4 C5 D5, G1: D4 F4 B4 D5');
    const NJ = K.mel('C5/3 Eb5/3 G5/2 F5/1 Eb5/3 | D5/6 Bb4/3 C5/3 | Eb5/3 G5/3 Bb5/3 C6/3 | Bb5/2 G5/1 F5/6 r/3', 0);
    add('mer_press', { bpm: 81, len: 192, swing: 0, vol: 0.32, verb: 0.16, echo: 0.08, echoSteps: 3, tone: 8600, play(i, t, s16) {
      const bar = Math.floor(i / 12), st = i % 12, ch = CH[bar & 3], b16 = bar & 15;
      if (st === 0 || st === 5 || (st === 8 && (bar & 1))) K.k909(t, 0.85);
      if (st === 3 || st === 9) { K.cl909(t, 0.6); K.gatesnare(t, 0.5); }
      if (st % 3 !== 1) K.ch909(t, st % 3 === 0 ? 0.35 : 0.22);
      // typewriter keys on the off-triplets; its bell at the end of every fourth bar
      if (st % 3 === 1 && b16 >= 2) safe(K.tick, t, st % 2 === 1, 0.6);
      if ((bar & 3) === 3 && st === 9) safe(K.handbell, 91, t, 0.32);
      if ([0, 2, 5, 6, 8, 11].includes(st)) safe(K.thumbbass, ch[0] + 12 + (st === 6 ? 12 : st === 11 ? 7 : 0), t, s16 * 1.2, 0.7);
      if (st === 0 && (bar & 1) === 0) K.polybrass(ch.slice(1).map(m => m + 12), t, s16 * 2, 0.4);
      if (st === 8 && (bar & 1)) K.stab(ch.slice(1).map(m => m + 12), t, s16 * 1.5, 0.38);
      const n = NJ[i % 48]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.9, 'ewi', 0.38);
      if (b16 === 15 && st >= 6 && st % 2 === 0) K.tom(t, 0.45);
    } });
  }
  // ---------------------------------------------------------------- «Side Effects» (el Curalotodo)
  {
    const CH = K.CH('D2: F4 A4 C5 E5, Bb1: D4 F4 A4 C5, F1: C4 F4 A4 E5, C2: E4 G4 Bb4 D5');
    add('mer_boss_cura', { bpm: 172, len: 256, swing: 0, vol: 0.3, verb: 0.14, echo: 0.08, echoSteps: 3, tone: 9400, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[(bar >> 1) & 3], b16 = bar & 15;
      if (st === 0 || st === 10 || (st === 3 && (bar & 1))) safe(K.dustkick, t, 0.9);
      if (st === 4 || st === 12) safe(K.stacksnare, t, 0.7);
      if ((st === 7 || st === 9 || st === 15) && b16 >= 2) safe(K.dustsnare, t, 0.3);
      safe(K.dusthat, t, st % 2 ? 0.35 : 0.6);
      if (b16 % 4 === 3 && st >= 12) safe(K.rimcrack, t, 0.5);
      if (st === 0 || st === 8) safe(K.sub808, ch[0] + 12, t, s16 * 7, 0.8);
      if (st === 0 && (bar & 1) === 0) ch.slice(1).forEach((m, k) => safe(K.warmpad, m, t + k * 0.01, s16 * 30, 0.22));
      const n = FL[i % 64]; if (n && b16 >= 4) K.lead(n[0] + 4 + (b16 >= 12 ? 12 : 0), t, n[1] * s16 * 0.8, 'flute', 0.34);
      if (b16 >= 4 && st % 4 === 2) K.vox(ch[2] + 12, t, s16 * 0.8, 0.3, 'a', 'o');
      if (b16 === 15 && st === 8) safe(K.swell, t, s16 * 8, 0.6);
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.55);
    } });
  }
  // ---------------------------------------------------------------- «Word of Mouth» (el Teléfono Descompuesto)
  {
    const RIFF = [55, 0, 55, 58, 0, 55, 62, 0, 60, 0, 58, 55, 0, 53, 55, 0];
    add('mer_boss_tel', { bpm: 132, len: 256, swing: 0.04, vol: 0.31, verb: 0.12, echo: 0.1, echoSteps: 3, tone: 9000, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, b16 = bar & 15, up = (bar >> 2) & 1 ? 3 : 0;
      if (st === 0 || st === 8 || (st === 11 && (bar & 1)) || st === 14) safe(K.bigkick, t, 0.85);
      if (st === 4 || st === 12) safe(K.slam, t, 0.7);
      if (st % 4 === 2) K.oh909(t, 0.35);
      if (st % 2 === 1) K.ch909(t, 0.25);
      const r = RIFF[st]; if (r) safe(K.acid, r + up - 12, t, s16 * 0.9, 0.55, st % 4 === 0 ? 1 : 0, st === 3 || st === 13 ? 1 : 0, 0.8 + 0.2 * Math.sin(bar));
      if (st === 0 || st === 6) safe(K.fuzzbass, 43 + up, t, s16 * 2, 0.45);
      if ((bar & 1) && st === 15) safe(K.handbell, 91 + up, t, 0.3);
      if (b16 % 4 === 3 && (st === 8 || st === 12)) K.scrape(t, s16 * 2, 0.7, 3000, 60);
      if (b16 >= 8 && st % 8 === 6) K.vox(67 + up, t, s16 * 0.7, 0.35, 'e', 'a');
      if (b16 === 15 && st === 0) safe(K.swell, t, s16 * 16, 0.5);
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.6);
    } });
  }
  // ---------------------------------------------------------------- «Top Floor» (wave 3a: Noa's room)
  {
    const CH = K.CH('Ab1: C4 Eb4 G4 Bb4, F1: Ab3 C4 Eb4 G4, Db2: F3 Ab3 C4 Eb4, Eb2: G3 Bb3 Db4 F4');
    const HK = K.mel('Eb5/3 F5/1 Ab5/4 G5/2 F5/2 Eb5/4 | C5/6 Eb5/2 F5/8 | Ab5/3 Bb5/1 C6/4 Bb5/2 Ab5/2 G5/4 | F5/4 Eb5/12', 0);
    add('mer_flat', { bpm: 86, len: 128, swing: 0.22, vol: 0.33, verb: 0.22, echo: 0.1, echoSteps: 3, tone: 6800, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b8 = bar & 7, late = s16 * 0.12, early = -s16 * 0.06;
      // a drunk kit: the kick a hair early, the snare late, the hats loose
      if (st === 0 || st === 7 || (st === 10 && (bar & 1))) safe(K.dustkick, t + (st ? early : 0), 0.8);
      if (st === 4 || st === 12) safe(K.dustsnare, t + late, 0.6);
      if (st % 2 === 0) safe(K.dusthat, t + (st % 4 === 2 ? late * 0.6 : 0), st % 4 === 2 ? 0.6 : 0.35);
      if (st === 12 && (bar & 1)) K.claps(t + late, 0.25);
      safe(K.crackle, t, s16, 0.7);
      if (st === 0 || st === 8) ch.slice(1).forEach((m, k) => K.epiano(m, t + k * 0.018 + (st ? late : 0), s16 * (st ? 5 : 7), 0.34, 0.7));
      if (st === 0) safe(K.sub808, ch[0] + 12, t, s16 * 6, 0.62); if (st === 10) safe(K.sub808, ch[0] + 19, t + late, s16 * 3, 0.45);
      const n = HK[i % 64]; if (n && b8 >= 2) K.lead(n[0], t + late * 0.5, n[1] * s16 * 0.9, 'flute', 0.3);
      if ((b8 === 7 && st === 14) || (b8 === 3 && st === 15)) safe(K.clank, t, b8 === 7 ? 0.5 : 0.35);          // (the radiator)
    } });
  }
  // ---------------------------------------------------------------- «Early Bloom» (wave 3a: the old center, the rooftop gardens)
  {
    const CH = K.CH('A1: C#4 E4 G4 B4, D2: C4 E4 F#4 A4, B1: A3 D4 F#4 C#5, E2: D4 A4 B4 E5');
    const MG = K.mel('E5/2 F#5/2 A5/4 B5/2 A5/2 F#5/4 | E5/2 C#5/2 E5/12 | A5/2 B5/2 C#6/4 E6/2 C#6/2 B5/4 | A5/4 F#5/4 E5/8', 0);
    add('mer_roofs', { bpm: 118, len: 256, swing: 0.08, vol: 0.34, verb: 0.18, echo: 0.08, echoSteps: 3, tone: 8800, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      if (st === 0 || st === 7 || st === 10) K.funkkick(t, 0.7);
      if (st === 4 || st === 12) { safe(K.surdo, t, true, 0.8); K.snare(t, 0.28); } if (st === 0 || st === 8) safe(K.surdo, t, false, 0.55);
      if ([0, 3, 6, 8, 10, 12, 14].includes(st)) safe(K.tamborim, t, st % 4 === 0 ? 0.7 : 0.45);
      safe(K.pandeiro, t, st % 8 === 0 ? 'tum' : st % 8 === 4 ? 'tak' : 'jingle', st % 2 ? 0.3 : 0.5);
      if ([0, 2, 8, 10].includes(st) && b16 >= 2) safe(K.agogo, t, st % 8 === 0, 0.45);
      if ((st === 6 || st === 14) && (bar & 1)) safe(K.cuica, t, st === 6, 0.6, s16 * 1.6);
      if ([0, 3, 6, 10, 13].includes(st)) K.fbass(ch[0] + 12 + (st === 6 ? 12 : st === 13 ? 7 : 0), t, s16 * 1.3, 0.62);
      if (st === 2 || st === 7 || st === 11) ch.slice(1).forEach((m, k) => K.epiano(m, t + k * 0.012, s16 * 2.2, 0.3, 0.9));
      const n = MG[i % 64]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.9, 'moog', 0.32);
      if (b16 % 4 === 1 && st === 9) safe(K.canary, 96, 100, t, 3, 0.35);                                  // (birdsong in the breaks)
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.4);
    } });
  }
  // ---------------------------------------------------------------- «Scare Tactics» (wave 3a: el Ahuyentador)
  {
    const CH = K.CH('F1: Ab3 C4 Eb4 G4, Db2: F3 Ab3 C4 Eb4, Bb1: Db4 F4 Ab4 C5, C2: E3 G3 Bb3 D4');
    add('mer_boss_ahuy', { bpm: 134, len: 256, swing: 0.1, vol: 0.31, verb: 0.14, echo: 0.1, echoSteps: 3, tone: 9200, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      // the 2-step: a kick that skips, the snare's rimshot and claps on 2 and 4, shuffled hats
      if (st === 0 || st === 7 || (st === 10 && (bar & 1))) K.k909(t, 0.85);
      if (st === 4 || st === 12) { safe(K.rimcrack, t, 0.6); K.claps(t, 0.45); }
      if (st % 2 === 1) safe(K.dusthat, t, st % 4 === 3 ? 0.7 : 0.4); if (st === 14) K.oh909(t, 0.3);
      if (st === 0 || st === 6 || st === 11) safe(K.subglide, ch[0] + 12, t, s16 * (st === 11 ? 2 : 3), 0.6);
      if ((st === 2 || st === 10) && b16 >= 2) K.stab(ch.slice(1).map(m => m + 12), t, s16 * 0.9, 0.38);
      if (b16 >= 4 && (st === 3 || st === 9) && (bar & 1)) safe(K.zap, t, 0.5, 3400, 1600);                // (a hawk's screech, chopped)
      if (b16 >= 8 && st % 8 === 5) K.vox(ch[2] + 24, t, s16 * 0.6, 0.32, 'i', 'a');
      if ((bar & 7) === 7 && st % 2 === 0) K.lead(st % 4 < 2 ? 84 : 79, t, s16 * 1.8, 'square', 0.18);    // (the car alarm: wee-oo)
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.55);
      if (b16 === 15 && st === 8) safe(K.swell, t, s16 * 8, 0.5);
    } });
  }
  // ---------------------------------------------------------------- «Point of Order» (wave 3b: the council chamber)
  {
    const CH = K.CH('G1: Bb3 D4 F4 A4, C2: Bb3 Eb4 G4 A4, Eb2: G3 Bb3 D4 F4, D2: F#3 A3 C4 Eb4');
    const TP = K.mel('D5/2 F5/2 G5/4 F5/2 D5/2 C5/4 | Bb4/2 C5/2 D5/8 r/4 | G5/2 F5/2 D5/2 F5/2 G5/4 Bb5/4 | A5/2 G5/2 F5/2 D5/10', 0);
    const RIFF = { 0: 0, 3: 0, 6: 3, 8: 5, 10: 7, 13: 10 };
    add('mer_hall', { bpm: 96, len: 256, swing: 0.14, vol: 0.34, verb: 0.16, echo: 0.08, echoSteps: 3, tone: 8000, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      // the go-go pocket: the kick on 1 and the «and» of 2, the snare on 2 and 4, swung hats, congas talking, the cowbell on the off-beats
      if (st === 0 || st === 6 || (st === 10 && (bar & 1))) K.kick(t, 0.8);
      if (st === 4 || st === 12) K.snare(t, 0.45);
      K.hat(t, st % 4 === 2 ? 0.7 : 0.35, st === 14);
      if ([2, 3, 7, 10, 14, 15].includes(st)) CG(t, st === 7 ? 'lo' : st === 10 ? 'slap' : 'hi', 0.7);
      if (st % 4 === 2) K.cowbell(t, 0.45, (st >> 2) & 1);
      if ((bar & 3) === 3 && st >= 12) safe(K.simtom, t, [240, 200, 170, 140][st - 12], 0.5);
      const r = RIFF[st]; if (r !== undefined) K.fbass(ch[0] + 12 + r, t, s16 * 1.4, 0.6);
      if ((st === 4 || st === 11) && (bar & 1)) K.brass(ch.slice(1), t, s16 * 1.2, 0.5);
      const n = TP[i % 64]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.9, 'mute', 0.34);
      if ((bar & 3) === 1 && st === 14) K.vox(ch[2] + 12, t, s16 * 1.2, 0.4, 'e', 'a');            // (the crowd's «hey!»)
      if ((bar & 7) === 7 && (st === 0 || st === 3)) K.woodblock(t, false, 0.9);                  // (the gavel: order!)
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.4);
    } });
  }
  // ---------------------------------------------------------------- «Out of Order» (wave 3b: el Orador Eterno)
  {
    const CH = K.CH('Eb1: Gb3 Bb3 Db4 F4, B1: Eb3 Gb3 Bb3 Db4, Ab1: B3 Eb4 Gb4 Bb4, Bb1: D4 F4 Ab4 C5');
    const TB = K.mel('Bb4/2 Db5/2 Eb5/4 Db5/2 Bb4/2 Ab4/4 | Gb4/2 Ab4/2 Bb4/8 r/4 | Eb5/2 F5/2 Gb5/4 F5/2 Eb5/2 Db5/4 | Eb5/12 r/4', 0);
    add('mer_boss_orador', { bpm: 112, len: 256, swing: 0.06, vol: 0.31, verb: 0.12, echo: 0.1, echoSteps: 3, tone: 8800, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      // electro-funk: a Linn kick, a gated snare and claps, tight hats; a synth bass slapping octaves; a «talkbox» singing the hook (a voice
      // whose mouth opens and closes on every note); poly-brass stabs; and every fourth bar the gavel: «order! order!»
      if (st === 0 || st === 7 || st === 10) K.linnkick(t, 0.8);
      if (st === 4 || st === 12) { K.gatesnare(t, 0.55); K.claps(t, 0.3); }
      K.ch909(t, st % 2 ? 0.25 : 0.45); if (st === 14) K.oh909(t, 0.35);
      if ([0, 3, 6, 8, 11, 14].includes(st)) safe(K.junobass, ch[0] + 12 + (st === 3 || st === 11 ? 12 : 0), t, s16 * 1.2, 0.6);
      const n = TB[i % 64]; if (n && b16 >= 2) K.vox(n[0], t, n[1] * s16 * 0.95, 0.55, (i >> 1) & 1 ? 'o' : 'a', (i >> 1) & 1 ? 'a' : 'e');
      if ((st === 2 || st === 10) && (bar & 1)) safe(K.polybrass, ch.slice(1), t, s16 * 1.4, 0.45);
      if ((bar & 3) === 3 && (st === 8 || st === 12)) K.woodblock(t, false, 1.0);
      if (b16 >= 8 && st === 15 && (bar & 1)) K.zap(t, 0.5, 2600, 300);
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.45);
    } });
  }
  // ---------------------------------------------------------------- «Say It Another Way» (wave 3b: la Tormenta de Ecos)
  {
    // jazz-fusion that quotes each district's hook in turn, in its own key: Noon Avenue, Office Hours, Bedside Manner, Harbor Haggle,
    // Early Bloom (four bars each)
    const Q = [[HOOK, K.CH('D2: F#3 A3 C#4 E4, B1: D4 F#4 A4 C#5, G1: B3 D4 F#4 A4, A1: C#4 E4 G4 B4')],
      [K.mel('E5/3 G5/1 A5/4 C6/2 B5/2 A5/4 | G5/3 E5/1 D5/4 E5/8 | C5/3 D5/1 E5/4 G5/2 A5/2 B5/4 | A5/12 r/4', 0), K.CH('A1: C4 E4 G4 B4, F1: A3 C4 E4 G4, D2: F3 A3 C4 E4, E2: G#3 B3 D4 F4')],
      [K.mel('F5/2 Ab5/2 Bb5/4 C6/2 Bb5/2 Ab5/4 | Ab5/2 F5/2 Eb5/4 F5/8 | Db5/2 F5/2 Ab5/2 Bb5/2 C6/4 Db6/4 | C6/2 Bb5/2 Ab5/12', 0), K.CH('F1: Ab3 C4 Eb4 G4, Db2: F3 Ab3 C4 Eb4, Bb1: Db4 F4 Ab4 C5, C2: E3 G3 Bb3 D4')],
      [K.mel('D5/2 G5/2 F5/2 D5/2 C5/4 D5/4 | r/8 G5/2 F5/2 D5/4 | F5/2 G5/2 Bb5/2 G5/2 F5/4 D5/4 | C5/2 D5/2 r/12', 0), K.CH('G1: B3 D4 F4 A4, C2: E4 G4 Bb4 D5, F1: A3 C4 E4 G4, G1: B3 D4 F4 A4')],
      [K.mel('E5/2 F#5/2 A5/4 B5/2 A5/2 F#5/4 | E5/2 C#5/2 E5/12 | A5/2 B5/2 C#6/4 E6/2 C#6/2 B5/4 | A5/4 F#5/4 E5/8', 0), K.CH('A1: C#4 E4 G4 B4, D2: C4 E4 F#4 A4, B1: A3 D4 F#4 C#5, E2: D4 A4 B4 E5')]];
    const WALK = [0, 7, 12, 7, 10, 7, 5, 4];
    add('mer_boss_eco', { bpm: 148, len: 320, swing: 0.1, vol: 0.3, verb: 0.16, echo: 0.18, echoSteps: 3, tone: 9200, play(i, t, s16) {
      const sec = Math.floor(i / 64) % Q.length, j = i % 64, bar = j >> 4, st = i & 15, [M, CH] = Q[sec], ch = CH[bar & 3];
      // a busy fusion kit: the ride on the eighths (its bell on the beat), the kick and snare pushing, ghost notes, a fill at each fourth bar
      if (st % 2 === 0) safe(K.ride, t, st % 4 === 0 ? 0.6 : 0.4);
      if (st === 0 || st === 6 || st === 11) K.kick(t, 0.7);
      if (st === 4 || st === 12) K.snare(t, 0.5); if (st === 7 || st === 15) K.snare(t, 0.12);
      if (bar === 3 && st >= 10) safe(K.simtom, t, [260, 220, 190, 160, 140, 120][st - 10], 0.45);
      if (st % 2 === 0) K.fretless(ch[0] + 12 + WALK[st >> 1], t, s16 * 1.8, 0.55);
      if (st === 2 || st === 7 || st === 10) ch.slice(1).forEach((m, k) => K.epiano(m, t + k * 0.01, s16 * 2.5, 0.3, 1));
      const n = M[j]; if (n) K.fmlead(n[0], t, n[1] * s16 * 0.92, 0.3, 2.2);
      if (st === 0 && j === 0) { K.crash(t, 0.5); safe(K.swell, t - s16 * 4, s16 * 4, 0.4); }
    } });
  }
  // ---------------------------------------------------------------- «The Voice That Repeats» (wave 3b: the bird; the dome before noon)
  {
    const CH = K.CH('Bb1: D4 F4 A4 C5, G1: Bb3 D4 F4 A4, Eb2: G3 Bb3 D4 F4, F1: A3 C4 Eb4 G4');
    const CE = K.mel('F5/4 D5/2 C5/2 Bb4/8 | D5/4 F5/2 G5/2 F5/8 | G5/4 A5/2 Bb5/2 C6/4 A5/4 | Bb5/16', 0);
    add('mer_bird', { bpm: 72, len: 128, swing: 0.1, vol: 0.34, verb: 0.3, echo: 0.2, echoSteps: 3, tone: 6400, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3];
      // a music box: the celesta sings a phrase, and an echo of it answers half a bar later, an octave up and softer: everything it hears,
      // it says again. A warm pad, a heartbeat, brushes
      if (st === 0) ch.slice(1).forEach(m => safe(K.warmpad, m, t, s16 * 15, 0.35));
      if (st === 0 || st === 3) safe(K.feather, t, st ? 0.35 : 0.6);
      if (st % 4 === 2) K.brush(t, 0.35, 0.1);
      if (st === 0) K.fretless(ch[0] + 12, t, s16 * 8, 0.45);
      const n = CE[i % 64]; if (n) { safe(K.celesta, n[0], t, 0.6, n[1] * s16); safe(K.celesta, n[0] + 12, t + s16 * 8, 0.22, n[1] * s16 * 0.8); }
      if ((bar & 3) === 3 && st === 12) K.glock(ch[3] + 24, t, 0.25);
    } });
  }
  // ---------------------------------------------------------------- «The City Listens» (wave 3b: the finale at noon; the dome after)
  {
    const CH = K.CH('E2: G#3 B3 D#4 F#4, C#2: E4 G#4 B4 D#5, A1: C#4 E4 G#4 B4, B1: D#4 F#4 A4 C#5');
    const HK = K.mel('G#5/2 B5/2 C#6/2 B5/4 G#5/2 E5/4 | F#5/2 G#5/2 F#5/2 E5/2 C#5/8 | E5/2 F#5/2 G#5/2 B5/4 C#6/2 E6/4 | D#6/2 C#6/2 B5/12', 0);
    add('mer_listen', { bpm: 108, len: 256, swing: 0.05, vol: 0.34, verb: 0.2, echo: 0.1, echoSteps: 3, tone: 8600, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, ch = CH[bar & 3], b16 = bar & 15;
      // city pop built from the city's own sounds: the tram's bell opens every phrase, the typewriters' keys are the hats (their bell
      // ends the line), the hospital monitor's soft beep, a vendor's call, birds on every roof; a Linn kick, a DX piano, a Juno bass, the
      // chorus guitar on the off-beats, a sax singing the hook
      if (st % 4 === 0) K.linnkick(t, st ? 0.6 : 0.8);
      if (st === 4 || st === 12) K.gatesnare(t, 0.45);
      if (st % 2 === 1) K.tick(t, st % 4 === 1, 0.7);                                               // (typewriter keys)
      if ((bar & 3) === 3 && st === 15) K.handbell(96, t, 0.45);                                    // (the typewriter's bell)
      if ((bar & 3) === 0 && (st === 0 || st === 3)) K.handbell(88, t, 0.5);                       // (the tram: ding, ding)
      if ((bar & 1) && st === 8) K.sonar(100, t, 0.5);                                               // (the hospital's soft beep)
      if ((bar & 3) === 2 && st === 14) K.vox(ch[1] + 12, t, s16 * 1.5, 0.35, 'a', 'o');           // (a vendor's call)
      if (b16 % 4 === 1 && st === 10) safe(K.canary, 96, 100, t, 3, 0.3);                         // (birds)
      if (st === 0 || st === 8) ch.slice(1).forEach((m, k) => safe(K.dxpiano, m, t + k * 0.012, s16 * 6, 0.32));
      if ([0, 3, 6, 10, 13].includes(st)) safe(K.junobass, ch[0] + 12 + (st === 6 ? 12 : st === 13 ? 7 : 0), t, s16 * 1.3, 0.55);
      if (st % 4 === 2) safe(K.chorusgtr, [ch[1 + ((st >> 2) & 3)] + 12], t, s16 * 1.5, 0.3);
      const n = HK[i % 64]; if (n && b16 >= 4) K.lead(n[0], t, n[1] * s16 * 0.92, 'sax', 0.36);
      if (st === 0 && (bar & 7) === 0) K.crash(t, 0.35);
    } });
  }
  // (wave 3b) the Listening Minute: a song that plays nothing at all
  add('mer_quiet', { bpm: 60, len: 16, vol: 0.0001, verb: 0, play() {} });
  // previews (the dev server's /shot saves them as .png: rename to .wav)
  out.render = async (name, sec = 26) => {
    const r = await Sound._render(name, sec, { buffer: true, rate: 44100 }); if (!r || !r.buf) return null;     // ({ peak, rms, nan, buf })
    const saved = typeof FBM !== 'undefined' && FBM._ && FBM._.save ? await FBM._.save(r.buf, 'ch5_music_' + name) : null;
    return { saved, sec: +r.buf.duration.toFixed(1), peak: r.peak, rms: r.rms, nan: r.nan };
  };
  return out;
})();
