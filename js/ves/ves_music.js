'use strict';
// Vespera (DESIGN.md §21.35 wave 4, W-B1; catchup/vespera_bible.md): the river town's five songs. Funky game music and hip-hop, lo-fi
// for the calm places, never phonk, never film orchestra. The town's color is a pentatonic hook over funk and hip-hop drums; every
// melody is the game's own. The regional voices follow Sound.lang: ja a koto, a shakuhachi, a shamisen, a shime drum; zh (and
// anything else) a guzheng, a dizi, an erhu, a pipa, a sheng, the bangzi.
//   'ves_train'  «Evening Train» (the ride in): city pop at 96 in D♭: the rails' click-clack under a soft kit, Rhodes ninths, a fretless,
//                the flugelhorn singing the hook; the flute (dizi / shakuhachi) takes over as the town comes into view; a breakdown
//                with only the rails, the keys and the plucked strings. 30 bars, the loop 70 s.
//   'ves_dusk'   «Vespera at Dusk» (the station and the old town): neo-soul / lo-fi hip-hop at 84 in E♭, a lazy swing: a dusty kit,
//                vinyl crackle, a gliding sub, warm Rhodes ninths; the guzheng / koto plucks the hook, the flute sings the middle
//                and the strings answer it; vibes an octave up on the way back. 30 bars, the loop 80 s.
//   'ves_market' «Night Market» (the market): acid-jazz funk at 112 in D dorian: a funk kit with ghost notes, congas, a tambourine,
//                a slap bass popping octaves, Rhodes, a Hammond, a wah guitar, brass stabs; the hook is a riff for the sax and the
//                pipa / shamisen, the erhu / shakuhachi sings the middle, then a break (the drums, the congas, the bass, the lute's
//                tremolo, a «hey!») and everything together, the trumpets a fourth under the sax. 38 bars, the loop 77 s.
//   'ves_inn'    «Lamplight Inn» (the inn): lo-fi at 72 in F: rain on the window (a soft hiss, drops on the glass, drips from the
//                eaves in the key), crackle, a felt piano, a round bass, a brushed kit; the strings take the tune in the middle,
//                the erhu / shakuhachi hums long notes under the piano at the end. 30 bars, the loop 93 s.
//   'ves_ferry'  «Ferry Song» (the boat ride): a rowing song in 6/8 at 78 in G (a triplet grid: 12 steps a bar): the oar's pull and
//                creak, the water, the bangzi / shime drum; the erhu / shakuhachi calls and the crew answers (zh the sheng, ja the
//                koto, with a low flugelhorn), the strings hum a call alone, the last answer comes back in thirds. Instruments only.
//                28 bars, the loop 60 s.
const VESMUSIC = (() => {
  const TITLES = { ves_train: 'Evening Train', ves_dusk: 'Vespera at Dusk', ves_market: 'Night Market', ves_inn: 'Lamplight Inn', ves_ferry: 'Ferry Song' };
  const out = { TITLES, songs: [] };
  if (typeof Sound === 'undefined' || !Sound.addSong || !Sound.kit) return out;
  const K = Sound.kit;
  const has = n => (Sound.songs || []).includes(n);
  const add = (name, def) => { if (has(name)) return; try { Sound.addSong(name, def); out.songs.push(name); } catch (e) { console.error('[ves music] ' + name, e); } };
  const safe = (fn, ...a) => { try { if (fn) fn(...a); } catch (e) { /* (an instrument this build doesn't have) */ } };
  // the regional voices: the plucked strings (koto / guzheng, bend: pushed or wobbled after the pluck), the flute (shakuhachi /
  // dizi), the singing lead (shakuhachi / erhu), the lute (shamisen / pipa, trem: its tremolo)
  const JA = () => Sound.lang === 'ja';
  const PL = (m, t, v, len, bend) => (JA() ? safe(K.koto, m, t, v, len, bend ? 1 : 0) : safe(K.zheng, m, t, v, len, bend ? 1 : 0));
  const FL = () => (JA() ? 'shaku' : 'dizi');
  const SING = () => (JA() ? 'shaku' : 'erhu');
  const LUTE = (m, t, v, len, trem) => (JA() ? safe(trem ? K.tsugaru : K.shami, m, t, v, len, trem) : safe(K.pipa, m, t, v, len, trem));
  // a run up the plucked strings; a chord's voicing (no bass) moved k semitones
  const GL = (notes, t, v = 0.55, gap = 0.035) => notes.forEach((m, k) => PL(m, t + k * gap, v * (0.55 + 0.45 * k / notes.length), 0.45));
  const up = (ch, k) => ch.slice(1).map(m => m + k);
  // ---------------------------------------------------------------- «Evening Train»
  {
    // A: D♭maj9 B♭m9 G♭maj9 A♭13sus4 D♭maj9 Fm7 G♭maj9 A♭7sus4 · B: G♭maj9 Fm7 E♭m9 A♭13sus4 G♭maj9 Fm7 B♭m9 A♭7sus4
    const CA = K.CH('Db2: F3 Ab3 C4 Eb4, Bb1: Ab3 C4 Db4 F4, Gb1: F3 Ab3 Bb3 Db4, Ab1: Gb3 Bb3 Db4 F4, Db2: F3 Ab3 C4 Eb4, F2: Ab3 C4 Eb4, Gb1: F3 Ab3 Bb3 Db4, Ab1: Gb3 Bb3 Db4 Eb4');
    const CB = K.CH('Gb1: F3 Ab3 Bb3 Db4, F2: Ab3 C4 Eb4, Eb2: Gb3 Bb3 Db4 F4, Ab1: Gb3 Bb3 Db4 F4, Gb1: F3 Ab3 Bb3 Db4, F2: Ab3 C4 Eb4, Bb1: Ab3 C4 Db4 F4, Ab1: Gb3 C4 Eb4');
    // the hook (D♭ major pentatonic) for the flugelhorn, and the flute's line over the B chords
    const HOOK = K.mel('r/2 Ab4/2 Bb4/2 Db5/2 Eb5/4 F5/4 | Eb5/6 Db5/2 Bb4/8 | r/2 Bb4/2 Db5/2 Eb5/2 F5/4 Ab5/4 | F5/4 Eb5/4 Db5/2 Eb5/6 | ' +
      'r/2 Ab4/2 Bb4/2 Db5/2 Eb5/4 Ab5/4 | F5/6 Eb5/2 Db5/4 Bb4/4 | Db5/4 Eb5/4 F5/2 Eb5/2 Db5/4 | Db5/12 r/4');
    const LINE = K.mel('Bb5/6 Ab5/2 F5/4 Eb5/4 | F5/8 r/4 C5/2 Eb5/2 | Eb5/4 F5/4 Ab5/4 Bb5/4 | Ab5/12 r/4 | ' +
      'Bb5/6 Ab5/2 F5/4 Db6/4 | C6/6 Ab5/2 F5/8 | Db5/2 Eb5/2 F5/4 Ab5/4 Bb5/4 | Ab5/4 F5/4 Eb5/8');
    const RUN = K.N('Ab3 Bb3 Db4 Eb4 F4 Ab4 Bb4 Db5');
    // the form (bars): 0–1 the rails alone · 2–9 A (the flugelhorn) · 10–17 B (the flute) · 18–25 A' (the flugelhorn, the flute an
    // octave up in the second half) · 26–29 the breakdown (the rails, the keys, the plucked strings), a fill back in
    const chordAt = b => (b < 2 ? CA[b ? 7 : 0] : b < 10 ? CA[(b - 2) & 7] : b < 18 ? CB[(b - 10) & 7] : b < 26 ? CA[(b - 18) & 7] : CA[(b - 26) & 3]);
    add('ves_train', { bpm: 96, len: 480, from: 32, swing: 0.08, vol: 0.33, verb: 0.24, echo: 0.12, echoSteps: 3, tone: 7000, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, sec = bar < 2 ? 0 : bar < 10 ? 1 : bar < 18 ? 2 : bar < 26 ? 3 : 4;
      const ch = chordAt(bar), nx = chordAt(bar + 1), v = up(ch, 0);
      // the rails: two wheels over each joint, twice a bar
      const rv = sec === 4 || sec === 0 ? 0.75 : 1;
      if (st === 0 || st === 8) { K.chk(t, 0.9 * rv); K.feather(t, 0.45 * rv); }
      if (st === 1 || st === 9) K.chk(t + s16 * 0.25, 0.55 * rv);
      // the keys: Rhodes ninths on the one, the top pushed on the "and" of 2; a warm pad under the intro and the breakdown
      if (st === 0) v.forEach((m, k) => K.epiano(m, t + k * 0.014, s16 * (sec === 0 || sec === 4 ? 14 : 6), sec === 0 ? 0.5 : 0.42));
      if (st === 6 && sec > 0 && sec < 4) v.slice(-2).forEach((m, k) => K.epiano(m + 12, t + k * 0.01, s16 * 3, 0.24));
      if (st === 0 && (sec === 0 || sec === 4)) v.slice(0, 3).forEach(m => K.warmpad(m + 12, t, s16 * 15, 0.7));
      if (sec === 0) { if (bar === 1 && st === 8) GL(RUN, t, 0.5); return; }
      // the bass: a fretless, the root and its fifth and octave, walking a half step up into the next chord
      if (st === 0) K.fretless(ch[0] + 12, t, s16 * (sec === 4 ? 14 : 6), 0.72);
      if (sec < 4) {
        if (st === 7) K.fretless(ch[0] + 19, t, s16 * 2, 0.5);
        if (st === 10) K.fretless(ch[0] + 24, t, s16 * 3, 0.5);
        if (st === 14 && nx[0] !== ch[0]) K.fretless(nx[0] + 11, t, s16 * 2, 0.45);
        // the kit: soft, a side stick on 2 and 4
        if (st === 0 || st === 10 || (st === 7 && (bar & 1))) K.kick(t, st ? 0.42 : 0.58);
        if (st === 4 || st === 12) K.sidestick(t, 0.75);
        if (st === 12 && sec === 3 && (bar & 1)) K.snare(t, 0.2);
        if (st % 2 === 0) K.hat(t, st % 4 === 2 ? 0.5 : 0.26);
        if (st % 4 === 3) K.shaker(t, 0.32);
        if (st === 0 && (bar === 2 || bar === 18)) K.crash(t, 0.3);
      }
      // the flugelhorn's hook (A, A'); the flute's line (B), the glockenspiel and the chorus guitar with it; the flute doubles the
      // hook an octave up in A' 's second half
      if (sec === 1 || sec === 3) { const n = HOOK[(i - 32) & 127]; if (n) K.lead(n[0], t, n[1] * s16 * 0.95, 'flugel', 0.5); }
      if (sec === 3 && bar >= 22) { const n = HOOK[(i - 32) & 127]; if (n) K.lead(n[0] + 12, t, n[1] * s16 * 0.9, FL(), 0.28); }
      if (sec === 2) {
        const n = LINE[(i - 160) & 127]; if (n) K.lead(n[0], t, n[1] * s16 * 0.95, FL(), 0.44);
        if (!(bar & 1) && (st === 0 || st === 6 || st === 12)) K.glock(v[(st / 6) % v.length] + 24, t, 0.25);
      }
      if ((sec === 2 && st % 4 === 2) || (sec === 3 && (st === 2 || st === 10))) safe(K.chorusgtr, [v[(st >> 2) % v.length] + 12], t, s16 * 2, 0.3);
      // the breakdown: the plucked strings go up and down the chord; a fill back into the groove
      if (sec === 4) {
        if (st % 2 === 0) { const k = st >> 1, idx = k < 4 ? k : 7 - k; PL(v[idx % v.length] + 12, t, 0.5, 0.6, false); }
        if (bar === 29 && st >= 8 && st % 2 === 0) K.tom(t, [190, 160, 130, 105][(st - 8) >> 1], 0.7);
      }
    } });
  }
  // ---------------------------------------------------------------- «Vespera at Dusk»
  {
    // A: A♭maj9 Gm7 Fm9 B♭9sus4 (×2) · B: Cm9 Fm9 D♭maj9 B♭9sus4, Cm9 Fm9 D♭maj9 B♭13
    const CA = K.CH('Ab1: G3 Bb3 C4 Eb4, G1: F3 Bb3 D4 G4, F1: Ab3 C4 Eb4 G4, Bb1: Ab3 C4 Eb4 G4, Ab1: G3 Bb3 C4 Eb4, G1: F3 Bb3 D4 G4, F1: Ab3 C4 Eb4 G4, Bb1: Ab3 C4 Eb4 G4');
    const CB = K.CH('C2: Eb3 G3 Bb3 D4, F1: Ab3 C4 Eb4 G4, Db2: F3 Ab3 C4 Eb4, Bb1: Ab3 C4 Eb4 G4, C2: Eb3 G3 Bb3 D4, F1: Ab3 C4 Eb4 G4, Db2: F3 Ab3 C4 Eb4, Bb1: Ab3 D4 G4');
    // the hook (E♭ major pentatonic) for the plucked strings; the flute's song in B, and the strings' answers where it holds
    const HOOK = K.mel('C5/3 Eb5/3 F5/2 G5/4 Bb5/4 | G5/6 F5/2 Eb5/4 C5/4 | r/2 C5/2 Eb5/2 F5/2 G5/3 F5/3 Eb5/2 | F5/12 r/4 | ' +
      'C5/3 Eb5/3 F5/2 G5/4 C6/4 | Bb5/6 G5/2 F5/4 Eb5/4 | F5/3 G5/3 Bb5/2 G5/3 F5/3 Eb5/2 | Eb5/12 r/4');
    const SONG = K.mel('G5/8 Bb5/4 C6/4 | C6/6 Bb5/2 G5/8 | F5/4 Ab5/4 C6/4 Bb5/4 | Bb5/12 r/4 | ' +
      'G5/4 Bb5/4 C6/2 Eb6/6 | C6/4 Bb5/4 G5/8 | F5/4 Eb5/4 C5/4 Eb5/4 | F5/12 r/4');
    const ANS = K.mel('r/16 | r/16 | r/16 | r/10 C6/2 Bb5/2 G5/2 | r/16 | r/8 Eb5/2 F5/2 G5/4 | r/16 | r/10 Eb6/2 C6/2 Bb5/2');
    const RUN = K.N('Eb4 F4 G4 Bb4 C5 Eb5 F5 G5 Bb5');
    const KP = [K.pat('x......x..x.....'), K.pat('x.........x..x..')];
    // the form (bars): 0–1 the keys alone · 2–9 A (the strings' hook) · 10–17 B (the flute; the strings answer) · 18–25 A' (the hook,
    // vibes an octave up every other bar) · 26–29 the kit drops out but the hats, the strings go up and down the chords
    const chordAt = b => (b < 2 ? CA[b ? 3 : 0] : b < 10 ? CA[(b - 2) & 7] : b < 18 ? CB[(b - 10) & 7] : b < 26 ? CA[(b - 18) & 7] : CA[(b - 26) & 3]);
    add('ves_dusk', { bpm: 84, len: 480, from: 32, swing: 0.3, vol: 0.26, verb: 0.22, echo: 0.14, echoSteps: 3, tone: 5600, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, sec = bar < 2 ? 0 : bar < 10 ? 1 : bar < 18 ? 2 : bar < 26 ? 3 : 4;
      const ch = chordAt(bar), nx = chordAt(bar + 1), v = up(ch, 0), calm = sec === 0 || sec === 4;
      K.crackle(t, s16, 0.7);
      // the keys: a warm Rhodes, the whole voicing on the one, its top two pushed on the "and" of 3
      if (st === 0) v.forEach((m, k) => K.epiano(m, t + k * 0.016, s16 * (calm ? 14 : 9), 0.42, 0.6));
      if (st === 11 && !calm) v.slice(-2).forEach((m, k) => K.epiano(m, t + k * 0.012, s16 * 3, 0.26, 0.6));
      if (sec === 0) { if (bar === 1 && st === 8) GL(RUN, t, 0.5); return; }
      // the kit (in the last four bars only the hats and a rim)
      if (!calm && KP[bar & 1][st]) K.dustkick(t, 0.85);
      if (!calm && (st === 4 || st === 12)) K.dustsnare(t, 0.75);
      if (st % 2 === 0) K.dusthat(t, st % 4 === 2 ? 0.6 : 0.35);
      if ((st === 14 && (bar & 1)) || (calm && st === 12)) K.rim(t, 0.4);
      // the bass: a sub that slides between its notes
      if (st === 0) K.subglide(ch[0] + 12, t, s16 * (calm ? 12 : 7), 0.7);
      if (!calm) {
        if (st === 7) K.subglide(ch[0] + 19, t, s16 * 2, 0.5);
        if (st === 10) K.subglide(ch[0] + 12, t, s16 * 3, 0.6);
        if (st === 14 && nx[0] !== ch[0]) K.subglide(nx[0] + 11, t, s16 * 2, 0.45);
      }
      // the hook, plucked (A, A'), vibes an octave up every other bar of A'; the flute's song and the strings' answers (B)
      if (sec === 1 || sec === 3) {
        const n = HOOK[(i - 32) & 127];
        if (n) { PL(n[0], t, 0.85, n[1] * s16 * 1.1, n[1] >= 8); if (sec === 3 && (bar & 1)) K.vibes(n[0] + 12, t, 0.32, n[1] * s16); }
      }
      if (sec === 2) {
        const n = SONG[(i - 160) & 127]; if (n) K.lead(n[0], t, n[1] * s16 * 0.95, FL(), 0.52);
        const a = ANS[(i - 160) & 127]; if (a) PL(a[0], t, 0.55, 0.4, false);
      }
      // the last bars: the strings go up and down the chord; a run back in
      if (sec === 4) {
        if (st % 4 === 0) PL(v[(st >> 2) % v.length] + 12, t, 0.45, 0.7, st === 0);
        if (bar === 29 && st === 8) GL(RUN, t, 0.55);
      }
    } });
  }
  // ---------------------------------------------------------------- «Night Market»
  {
    // A: Dm9 Dm9 G13 G13 Dm9 Dm9 B♭maj9 A7♯9 · B: Gm9 C13 Fmaj9 B♭maj9 Em7♭5 A7♯9 Dm9 A7♯9
    const CA = K.CH('D2: F3 A3 C4 E4, D2: F3 A3 C4 E4, G1: F3 B3 E4 A4, G1: F3 B3 E4 A4, D2: F3 A3 C4 E4, D2: F3 A3 C4 E4, Bb1: A3 C4 D4 F4, A1: C#4 G4 C5');
    const CB = K.CH('G1: Bb3 D4 F4 A4, C2: Bb3 D4 E4 A4, F1: A3 C4 E4 G4, Bb1: A3 C4 D4 F4, E2: D4 G4 Bb4, A1: C#4 G4 C5, D2: F3 A3 C4 E4, A1: C#4 G4 C5');
    // the hook (D minor pentatonic): a riff for the sax and the lute, twice, the second time climbing into the turnaround
    const HOOK = K.mel('D5/2 r/1 F5/1 G5/2 A5/2 r/2 C6/2 A5/2 G5/2 | A5/3 G5/3 F5/2 D5/4 r/2 C5/1 D5/1 | ' +
      'D5/2 r/1 F5/1 G5/2 A5/2 r/2 D6/2 C6/2 A5/2 | C6/3 A5/3 G5/2 A5/8 | ' +
      'D5/2 r/1 F5/1 G5/2 A5/2 r/2 C6/2 A5/2 G5/2 | A5/3 G5/3 F5/2 D5/4 r/2 C5/1 D5/1 | ' +
      'D5/2 r/1 F5/1 G5/2 A5/2 r/2 C6/2 D6/2 F6/2 | E6/4 D6/2 C6/2 A5/4 G5/2 A5/2');
    // the singing lead's tune over the B chords; the lute's tremolo in the break
    const SONG = K.mel('A5/6 G5/2 F5/4 D5/4 | E5/6 D5/2 C5/8 | A5/4 C6/4 D6/4 C6/4 | A5/12 r/4 | ' +
      'G5/4 Bb5/4 A5/4 G5/4 | F5/6 E5/2 C#5/8 | D5/2 F5/2 G5/2 A5/2 C6/4 A5/4 | G5/4 F5/4 E5/8');
    const BRK = K.mel('D5/8 F5/4 G5/4 | A5/6 G5/2 F5/8 | D5/8 F5/4 A5/4 | C6/8 A5/4 D6/4');
    const CONG = ['lo', 'mute', 'hi', 'slap', 'mute', 'hi', 'slap', 'hi'];
    // the form (bars): 0–1 the drums' break · 2–9 A (the sax and the lute) · 10–17 A2 (+ the wah, the brass's answers) · 18–25 B (the
    // erhu / shakuhachi, the Hammond) · 26–29 the break (the drums, the congas, the bass, the lute's tremolo, «hey!») · 30–37 A3 (the
    // wah, the brass, the trumpets a fourth under the sax)
    const chordAt = b => (b < 2 ? CA[0] : b < 18 ? CA[(b - 2) & 7] : b < 26 ? CB[(b - 18) & 7] : b < 30 ? CA[[0, 0, 2, 7][b - 26]] : CA[(b - 30) & 7]);
    add('ves_market', { bpm: 112, len: 608, from: 32, swing: 0.06, vol: 0.35, verb: 0.14, echo: 0.06, echoSteps: 3, tone: 8600, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, sec = bar < 2 ? 0 : bar < 10 ? 1 : bar < 18 ? 2 : bar < 26 ? 3 : bar < 30 ? 4 : 5;
      const ch = chordAt(bar), v = up(ch, 0), hk = sec === 5 ? (i - 480) & 127 : (i - 32) & 127, b8 = (bar - (sec === 5 ? 30 : 2)) & 7;
      // the kit: a funk kick, the snare on 2 and 4 with ghost notes, eighth hats with a few sixteenths (open on the last "and" of odd
      // bars), a tambourine
      if (st === 0 || st === 10 || (st === 6 && (bar & 1)) || (st === 3 && sec === 4)) K.funkkick(t, st ? 0.7 : 0.88);
      if (st === 4 || st === 12) { K.fsnare(t, 0.72); K.tamb(t, 0.5, true); }
      if (st === 7 || st === 15 || (st === 9 && (bar & 1))) K.fsnare(t, 0.13);
      if (st % 2 === 0 || st === 5 || st === 13) K.hat(t, st % 2 ? 0.18 : st % 4 === 2 ? 0.42 : 0.3, st === 14 && (bar & 1) === 1);
      if (st === 0 && (bar === 2 || bar === 10 || bar === 30)) K.crash(t, 0.45);
      // the congas (busier in the break)
      if (sec > 0 && (!(st & 1) || (sec === 4 && (st & 3) === 3))) K.conga(t, st & 1 ? 'mute' : CONG[st >> 1], st & 1 ? 0.3 : 0.5);
      // the slap bass: the root, its octave popped, the fifth (a flat fifth on the half-diminished chord)
      const f5 = v.some(m => (m - ch[0]) % 12 === 6) ? 6 : 7;
      if (st === 0) K.fslap(ch[0], t, s16 * 2.5, 0.8);
      if (st === 3 || st === 11) K.fslap(ch[0] + 12, t, s16, 0.6, true);
      if (st === 6) K.fslap(ch[0], t, s16 * 1.5, 0.7);
      if (st === 7) K.fslap(ch[0], t, s16 * 0.6, 0.35);
      if (st === 10) K.fslap(ch[0] + f5, t, s16, 0.6);
      if (st === 14) K.fslap(ch[0] + (sec === 4 ? 12 : 0), t, s16 * 1.5, 0.65, sec === 4);
      if (sec === 4 && (st === 12 || st === 13)) K.fslap(ch[0] + (st === 13 ? 10 : 12), t, s16 * 0.8, 0.5, true);
      if (sec === 0) { if (bar === 1 && (st === 12 || st === 14)) K.brass(up(CA[0], 12), t, s16 * (st === 14 ? 2 : 1), 0.5, 1.1); return; }
      // the keys: Rhodes stabs in A; the Hammond's chord under B
      if (sec === 1 && (st === 2 || st === 7 || (st === 13 && (bar & 1)))) v.slice(-3).forEach((m, k) => K.epiano(m + 12, t + k * 0.006, s16 * 1.4, 0.34, 1));
      if (sec === 3 && st === 0) K.hammond(v, t, s16 * 15, 0.32);
      // the wah guitar chopping the "and"s (A2, A3)
      if ((sec === 2 || sec === 5) && st % 4 === 2) safe(K.wahgtr, v.slice(-2), t, 0.4, 0.12);
      // the hook: the sax, the lute an octave under it (A, A2), the trumpets a fourth under (A3)
      if (sec === 1 || sec === 2 || sec === 5) {
        const n = HOOK[hk];
        if (n) {
          K.lead(n[0], t, n[1] * s16 * 0.9, 'sax', 0.46);
          if (sec === 5) K.lead(n[0] - 5, t, n[1] * s16 * 0.85, 'tptlead', 0.32);
          else LUTE(n[0] - 12, t, 0.62, Math.min(n[1] * s16, 0.32), false);
        }
        // the brass answers where the hook holds, and hits the turnaround
        if (sec !== 1 && (b8 === 3 || b8 === 7) && (st === 10 || st === 13)) K.brass(up(ch, 12), t, s16 * (st === 13 ? 2 : 1), 0.5, 1.1);
        if (sec !== 1 && b8 === 6 && st === 0) K.brass(up(ch, 12), t, s16 * 3, 0.42, 1);
      }
      // B: the singing lead, the brass swelling under the long notes
      if (sec === 3) {
        const n = SONG[(i - 288) & 127]; if (n) K.lead(n[0], t, n[1] * s16 * 0.95, SING(), 0.5);
        if (((bar - 18) & 3) === 3 && st === 0) K.brass(up(ch, 12), t, s16 * 10, 0.3, 0.7);
      }
      // the break: the lute's tremolo, the crowd's «hey!», a riser into A3
      if (sec === 4) {
        const n = BRK[(i - 416) & 63]; if (n) LUTE(n[0] - 12, t, 0.62, n[1] * s16 * 0.95, true);
        if ((bar === 26 || bar === 28) && st === 0) K.vox(62, t, s16 * 1.6, 0.45, 'e', 'i');
        if (bar === 29 && st === 0) K.swell(t, s16 * 16, 0.6);
        if (bar === 29 && (st === 12 || st === 14)) K.brass(up(CA[0], 12), t, s16 * (st === 14 ? 2 : 1), 0.5, 1.1);
      }
    } });
  }
  // ---------------------------------------------------------------- «Lamplight Inn»
  {
    // A: B♭maj9 Am7 Gm9 C9sus4 (×2) · B: Dm9 B♭maj7 F/A Gm9→C9sus4 (×2)
    const CA = K.CH('Bb1: A3 C4 D4 F4, A1: G3 C4 E4, G1: F3 A3 Bb3 D4, C2: Bb3 D4 F4 G4, Bb1: A3 C4 D4 F4, A1: G3 C4 E4, G1: F3 A3 Bb3 D4, C2: Bb3 D4 F4 G4');
    const CB = K.CH('D2: F3 A3 C4 E4, Bb1: A3 D4 F4, A1: C4 E4 F4 A4, G1: F3 A3 Bb3 D4, D2: F3 A3 C4 E4, Bb1: A3 D4 F4, A1: C4 E4 F4 A4, G1: F3 A3 Bb3 D4');
    const C9 = K.CH('C2: Bb3 D4 F4 G4')[0];
    // the piano's tune (F major pentatonic) and the strings' tune in B
    const MEL = K.mel('C5/4 D5/2 F5/2 A5/8 | G5/4 F5/2 D5/2 C5/8 | D5/4 F5/2 G5/2 A5/4 C6/4 | A5/12 r/4 | ' +
      'C5/4 D5/2 F5/2 A5/6 G5/2 | F5/4 D5/4 C5/8 | D5/4 C5/2 A4/2 C5/4 D5/4 | F5/12 r/4');
    const PLM = K.mel('A5/3 C6/3 D6/2 C6/4 A5/4 | G5/6 F5/2 D5/8 | C5/3 D5/3 F5/2 G5/4 A5/4 | G5/8 F5/4 G5/4 | ' +
      'A5/3 C6/3 D6/2 F6/4 D6/4 | C6/6 A5/2 G5/8 | F5/4 G5/4 A5/4 C6/4 | A5/8 G5/8');
    const DRIP = K.N('F5 G5 A5 C6 D6 F6 G6 A6');
    // the form (bars): 0–1 the rain and the piano · 2–9 A (the piano's tune) · 10–17 B (the strings' tune, a kalimba) · 18–25 A' (the
    // piano an octave up, the erhu / shakuhachi's long notes under it) · 26–29 the rain alone with the keys, the eaves dripping a tune
    const chordAt = b => (b < 2 ? CA[b ? 3 : 0] : b < 10 ? CA[(b - 2) & 7] : b < 18 ? CB[(b - 10) & 7] : b < 26 ? CA[(b - 18) & 7] : CA[(b - 26) & 3]);
    add('ves_inn', { bpm: 72, len: 480, from: 32, swing: 0.28, vol: 0.27, verb: 0.24, echo: 0.16, echoSteps: 3, tone: 4200, play(i, t, s16) {
      const bar = i >> 4, st = i & 15, sec = bar < 2 ? 0 : bar < 10 ? 1 : bar < 18 ? 2 : bar < 26 ? 3 : 4, calm = sec === 0 || sec === 4;
      const turn = sec === 2 && (bar - 10) % 4 === 3 && st >= 8;            // (B's fourth bars: Gm9, then C9sus4 halfway)
      const ch = turn ? C9 : chordAt(bar), nx = chordAt(bar + 1), v = up(ch, 0);
      // the rain: a soft hiss, drops on the glass, now and then a drip from the eaves (in the key); the record's crackle
      if (st % 4 === 0) K.brush(t, 0.32, s16 * 4.4);
      if (Math.random() < 0.3) K.drop(t + Math.random() * s16, 0.32);
      if (st === 6 && Math.random() < 0.3) K.drip(DRIP[(Math.random() * DRIP.length) | 0], t, 0.4);
      K.crackle(t, s16, 0.55);
      // the felt piano's chords (the C9sus4 halfway through B's fourth bars), a warm pad in the quiet parts
      if (st === 0 || (turn && st === 8)) v.forEach((m, k) => K.felt(m, t + k * 0.03, s16 * (calm ? 14 : 8), 0.75));
      if (st === 10 && !calm && !turn) v.slice(-2).forEach((m, k) => K.felt(m, t + k * 0.02, s16 * 4, 0.4));
      if (st === 0 && (calm || sec === 3)) v.slice(0, 3).forEach(m => K.warmpad(m + 12, t, s16 * 15, 0.55));
      if (sec === 0) return;
      // the bass: round and low, a step into the next chord
      if (st === 0) K.roundbass(ch[0], t, s16 * (calm ? 13 : 7), 0.85);
      if (!calm) {
        if (st === 10 || (turn && st === 8)) K.roundbass(ch[0], t, s16 * 3, 0.6);
        if (st === 14 && nx[0] !== ch[0]) K.roundbass(nx[0] + (nx[0] > ch[0] ? -2 : 2), t, s16 * 2, 0.5);
        // the kit: a felt kick, a side stick and a brush on 2 and 4, quiet hats
        if (st === 0 || st === 10 || (st === 7 && (bar & 1))) K.feltkick(t, 0.9);
        if (st === 4 || st === 12) { K.sidestick(t, 0.5); K.brush(t, 0.6, 0.2); }
        if (st % 2 === 0) K.dusthat(t, st % 4 === 2 ? 0.42 : 0.22);
      }
      // A, A': the piano's tune (an octave up in A', the erhu / shakuhachi holding long notes under it)
      if (sec === 1 || sec === 3) { const n = MEL[(i - 32) & 127]; if (n) K.felt(n[0] + (sec === 3 ? 12 : 0), t, n[1] * s16 * 1.1, 0.9); }
      if (sec === 3 && st === 0) K.lead(v[1] + 12, t, s16 * 13, SING(), 0.22);
      // B: the strings' tune, the kalimba's sprinkles
      if (sec === 2) {
        const n = PLM[(i - 160) & 127]; if (n) PL(n[0], t, 0.75, n[1] * s16 * 1.2, n[1] >= 8);
        if (st === 8 && (bar & 1)) K.kalimba(v[v.length - 1] + 12, t, 0.45);
      }
      // the last bars: the eaves drip a little tune; a felt run back in
      if (sec === 4) {
        if ([0, 3, 6, 10].includes(st)) K.drip(DRIP[(bar * 3 + st) % DRIP.length], t, 0.75);
        if (bar === 29 && st >= 8 && st % 2 === 0) K.felt(v[((st - 8) >> 1) % v.length] + 12, t, s16 * 3, 0.5);
      }
    } });
  }
  // ---------------------------------------------------------------- «Ferry Song» (a triplet grid: 12 steps a bar, a rowing 6/8)
  {
    // G6/9 Em7 Cmaj9 D (the last answer comes home: G6/9 Em7 Cmaj9 G6/9)
    const C = K.CH('G2: B3 D4 E4 A4, E2: D4 G4 B4, C2: B3 D4 E4 G4, D2: A3 D4 F#4');
    // the calls (the singing lead) and the crew's answers, two bars each, in G major pentatonic
    const CALL = [K.mel('D5/4 E5/2 G5/4 E5/2 | D5/6 B4/6'), K.mel('D5/4 E5/2 G5/4 A5/2 | B5/6 A5/6'),
      K.mel('B5/4 A5/2 G5/4 E5/2 | G5/6 E5/6'), K.mel('D5/4 E5/2 G5/4 E5/2 | D5/4 E5/2 G5/2 A5/4')];
    const ANS = [K.mel('E5/4 D5/2 B4/4 A4/2 | B4/6 A4/6'), K.mel('G5/4 E5/2 D5/4 B4/2 | D5/12'),
      K.mel('D5/4 E5/2 D5/4 B4/2 | A4/12'), K.mel('B5/4 A5/2 G5/4 E5/2 | G5/12')];
    // a third under, in G major (the answer's harmony at the end)
    const GMAJ = [0, 2, 4, 6, 7, 9, 11], third = m => (GMAJ.includes((m - 3) % 12) ? m - 3 : m - 4);
    // the form (bars): 0–1 the oars and the water · 2–17 four calls and answers · 18–21 the strings alone hum the first pair ·
    // 22–25 the last call and answer again, the answer in thirds · 26–27 the oars, the crew's long chord
    add('ves_ferry', { bpm: 78, len: 336, from: 24, swing: 0, vol: 0.3, verb: 0.26, echo: 0.13, echoSteps: 6, tone: 6000, play(i, t, s16) {
      const bar = Math.floor(i / 12), st = i % 12;
      const sec = bar < 2 ? 0 : bar < 18 ? 1 : bar < 22 ? 2 : bar < 26 ? 3 : 4;
      const p = sec === 1 ? (bar - 2) >> 2 : 3, q = sec === 1 ? (bar - 2) & 3 : sec === 2 ? (bar - 18) & 3 : (bar - 22) & 3;
      const home = (sec === 1 && p === 3) || sec === 3;
      const ch = sec === 0 || sec === 4 ? C[0] : home && q === 3 ? C[0] : C[q], v = up(ch, 0), ja = JA();
      // the oars: the pull (a soft thump, the water swelling), the creak in the oarlock, the bangzi / shime on the second beat
      if (st === 0) { K.feltkick(t, 0.85); K.wave(t, s16 * 10, 0.55); }
      if (st === 4) K.board(t, 0.32, 0.09);
      if (st === 6) { if (ja) K.shime(t, 0.55); else K.ban(t, 0.55); K.feltkick(t, 0.4); }
      if (st === 9 && (bar & 1)) { if (ja) K.shime(t, 0.3); else K.ban(t, 0.3); }
      if (st % 2 === 0) K.shaker(t, st === 0 || st === 6 ? 0.35 : 0.2);
      // the bass: the root on the pull, the fifth on the second beat
      if (sec !== 0) { if (st === 0) K.upright(ch[0], t, 0.85, s16 * 5); if (st === 6) K.upright(ch[0] + 7, t, 0.6, s16 * 4); }
      // a soft drone under the intro and the tag; the crew's long chord at the very end
      if (st === 0 && (sec === 0 || sec === 4)) [ch[0] + 12, ch[0] + 19].forEach(m => K.warmpad(m, t, s16 * 11, 0.6));
      if (sec === 4 && bar === 26 && st === 0) { if (ja) v.forEach((m, k) => PL(m + 12, t + k * 0.06, 0.5, 2.2, k === v.length - 1)); else safe(K.sheng, v, t, s16 * 20, 0.9); K.lead(ch[0] + 24, t, s16 * 20, 'flugel', 0.28); }
      if (sec === 0 || sec === 4) return;
      // the strings go up the chord in eighths under the calls (softly)
      const call = q < 2, k2 = q & 1;
      if (sec !== 2 && call && st % 2 === 0) PL(v[(st >> 1) % v.length] + (st >= 6 ? 12 : 0), t, 0.32, 0.4, false);
      // the calls and answers
      const pair = sec === 2 ? 0 : p, idx = k2 * 12 + st;
      if (sec === 2) {                                  // (the strings alone hum the first pair)
        const n = (call ? CALL : ANS)[pair][idx]; if (n) PL(n[0], t, 0.7, n[1] * s16 * 1.2, n[1] >= 6);
        return;
      }
      if (call) { const n = CALL[pair][idx]; if (n) K.lead(n[0], t, n[1] * s16 * 0.95, SING(), 0.5); return; }
      const n = ANS[pair][idx];
      if (n) {
        const len = n[1] * s16 * 0.95;
        if (ja) PL(n[0], t, 0.8, len * 1.2, n[1] >= 6); else safe(K.sheng, [n[0], n[0] - 5], t, len, 0.95);
        K.lead(n[0] - 12, t, len, 'flugel', 0.3);
        if (sec === 3) K.lead(third(n[0]) - 12, t, len, 'flugel', 0.22);
      }
    } });
  }
  return out;
})();
