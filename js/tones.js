'use strict';
// TONES: the tone trainer at Teacher Lin's (zh games only; DESIGN.md §21.35 wave 2, T). A row in the teacher's list (SCHOOL.extras,
// key T, "Tones") opens six short sets in the school's own panel, through the school's kit (SCHOOL.kit):
//   1 four     the four tones: each one's pitch drawn on the five-level chart (55 · 35 · 214, just 21 in most speech · 51 · the
//              light neutral tone), hummed by a little WebAudio voice that follows the drawing (it always works: offline, with no
//              Chinese voice installed) and said by the browser's Chinese voice when there is one (妈 麻 马 骂 吗); then drawings to
//              name and sounds to match
//   2 hear     one syllable: which tone? (keys 1–4)
//   3 pairs    a two-syllable word: which pattern? (1–4, 3–2, 2 · light…)
//   4 minimal  one word of a pair (买 / 卖, 汤 / 糖, 书 / 树…): which one? Real speech only: with no Chinese voice it says why it waits
//   5 changes  3 + 3 → 2 + 3 (你好 is said ní hǎo), 不 → bú before a 4th tone, 一 → yí / yì: a card each, then picks
//   6 say      with Settings → Speak your answers on: say a word; what was heard is compared syllable by syllable (SPEAK.toneDiff,
//              js/speak.js), with a note for each tone that's off. Speaking off: the set says how to turn it on.
// With no Chinese voice, sets 1–3 and 5 hum instead (one syllable's hum is a fair pitch drill) and say plainly that a voice makes
// them better (Settings → the voice picker: voices.js).
// A round is 8–12 questions; stars by mistakes (0–1 ★★★, 2–3 ★★, more ★); a done set gets ✓; everything replays. Every set you can
// play here done (the four always-there ones, the pairs when there's a voice, «say it» when speaking is on): Teacher Lin's seal 声
// and 40 coins, once.
// State: game.state.tones = { v: 1, stars: { <set>: 1–3 }, ear: { n, ok, last: '1101…' (the last 40 sounds you named) }, seal }
// (saved with the game; an old save starts empty). The "tone ear" is the share right of those last 40.
// Tests: TONES._.check() → [] when every reading matches the dictionary (DICT's zh pack) and every notation string is valid;
// TONES._.T: { voice: true | false (forces a Chinese voice on or off), fast: no pauses, log: what was hummed and said };
// TONES._.spoken(syls) (a word's pitch as said) · chart(parts) · plan(): the six sets and what each one needs.
const TONES = (() => {
  const INK = '#2b2235', RED = '#c8322a', PAPER = '#fffaf0';
  const T = { voice: null, fast: false, log: [] };
  let G = null, K = null;

  // the game (story.js hands it over at boot, like the training yard's board does)
  if (typeof STORY !== 'undefined' && typeof STORY.init === 'function') {
    const init0 = STORY.init;
    STORY.init = function (game) { G = game; return init0.apply(this, arguments); };
  }
  const game = () => G || (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const lang = () => { const g = game(); return (g && g.state && g.state.lang) || (typeof LEX !== 'undefined' && LEX.lang) || ''; };
  // (English with a word in characters, «不 before a 4th tone»: in pinyin mode read the way the mode shows it, CJK.enText)
  const enZ = s => { const t = String(s == null ? '' : s); try { return typeof CJK !== 'undefined' && lang() === 'zh' ? CJK.enText(t, 'zh') : t; } catch (e) { return t; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pause = ms => new Promise(r => setTimeout(r, T.fast ? 0 : ms));
  const snd = n => { try { if (typeof Sound !== 'undefined') Sound.play(n); } catch (e) { /* */ } };

  // ------------------------------------------------------------ progress (game.state.tones, saved with the game)
  function S() {
    const g = game(), fresh = { v: 1, stars: {}, ear: { n: 0, ok: 0, last: '' }, seal: false };
    if (!g || !g.state) return fresh;
    let t = g.state.tones;
    if (!t || typeof t !== 'object') t = g.state.tones = fresh;
    t.v = 1;
    if (!t.stars || typeof t.stars !== 'object') t.stars = {};
    if (!t.ear || typeof t.ear !== 'object') t.ear = { n: 0, ok: 0, last: '' };
    t.ear.last = String(t.ear.last || '').replace(/[^01]/g, '').slice(-40);
    return t;
  }
  const save = () => { const g = game(); try { if (g && g.save) g.save(); } catch (e) { /* (storage blocked) */ } };
  function ear(ok) { const e = S().ear; e.n = (e.n || 0) + 1; if (ok) e.ok = (e.ok || 0) + 1; e.last = (e.last + (ok ? '1' : '0')).slice(-40); }
  function earPct() { const l = S().ear.last; return l.length ? Math.round((100 * [...l].filter(c => c === '1').length) / l.length) : null; }

  // ------------------------------------------------------------ the voice, the hum, the microphone
  function voiceName() {
    if (T.voice != null) return T.voice ? 'a test voice' : '';
    try {
      if (typeof VOICES !== 'undefined' && VOICES.best) { const v = VOICES.best('zh'); return v ? v.name || 'a Chinese voice' : ''; }
      const s = typeof window !== 'undefined' && window.speechSynthesis, v = s && s.getVoices().find(x => /^(zh[-_](cn|tw|sg)|cmn)/i.test(x.lang) && !/hk|yue/i.test(x.lang));
      return v ? v.name : '';
    } catch (e) { return ''; }
  }
  const voiceOn = () => !!voiceName();
  // a word in the notation, said by the browser's Chinese voice (false: none)
  function sayZh(src) {
    if (!voiceOn()) return false;
    T.log.push({ say: src });
    if (T.voice === true) return true;
    try { return typeof CJK !== 'undefined' && CJK.say(src, 'zh') !== false; } catch (e) { return false; }
  }
  const speakOK = () => { try { return typeof SPEAK !== 'undefined' && !!SPEAK.supported && SPEAK.supported(); } catch (e) { return false; } };
  const speakOn = () => speakOK() && !!SPEAK.on;

  // the five-level chart (1 the bottom of your voice … 5 the top): each tone's pitch across its syllable, [time 0–1, level]
  const SHAPE = { 1: [[0, 5], [1, 5]], 2: [[0, 3], [0.22, 3.05], [1, 5]], 3: [[0, 2], [0.42, 1], [0.64, 1], [1, 4]], 4: [[0, 5], [1, 1]],
    h3: [[0, 2], [0.72, 1], [1, 1]] };          // (h3: the half third, 21, before another syllable: how it's heard most)
  const NEUTRAL_AT = { 1: 2, 2: 3, 3: 4, 4: 1, 0: 3 };      // the light tone sits where the syllable before leaves it
  const DUR = { 1: 0.42, 2: 0.42, 3: 0.58, h3: 0.36, 4: 0.32, 0: 0.2 };
  // a word's pitch as it's said: the 3 + 3 change, 不 and 一, the half third before another syllable, the light tone's pitch.
  // syls: [{ t: the written tone (0: light), c: the character }] → [{ t: as said, shape, dur, dot }]
  function spoken(syls, o = {}) {
    const out = [];
    for (let k = 0; k < syls.length; k++) {
      const s = syls[k], nx = syls[k + 1];
      let t = s.t;
      if (s.c === '不' && t === 4 && nx && nx.t === 4) t = 2;
      else if (s.c === '一' && t === 1 && nx && nx.t && !o.counting) t = nx.t === 4 ? 2 : 4;
      else if (t === 3 && nx && nx.t === 3) t = 2;
      let shape, dur, dot = false;
      if (!t) { const lv = NEUTRAL_AT[out.length ? out[out.length - 1].t : 0]; shape = [[0, lv], [1, Math.max(1, lv - 0.45)]]; dur = DUR[0]; dot = true; }
      else if (t === 3 && nx) { shape = SHAPE.h3; dur = DUR.h3; }
      else { shape = SHAPE[t]; dur = DUR[t]; }
      out.push({ t, shape, dur, dot, c: s.c || '' });
    }
    return out;
  }
  // the hum: a small voice of our own (a saw and a soft triangle through a low pass, an "mm"), its pitch on the drawing, through the
  // game's own sound bus (Sound.ctx / Sound.out), the music dipped while it sounds. → its length in seconds (0: no sound here)
  const BASE = 150, STEP = 2.5;                    // level 1 at 150 Hz, 2.5 semitones a level (10 in all)
  const hz = lv => BASE * Math.pow(2, ((lv - 1) * STEP) / 12);
  function hum(plan) {
    plan = plan.map(p => (p.shape ? p : spoken([p])[0]));
    const len = plan.reduce((a, p) => a + p.dur + 0.07, 0);
    T.log.push({ hum: plan.map(p => p.t) });
    let ac = null;
    try { if (typeof Sound !== 'undefined') { ac = Sound.ctx; if (!ac && Sound.start) { Sound.start(); ac = Sound.ctx; } } } catch (e) { ac = null; }
    if (!ac || ac.state === 'closed') return 0;
    try {
      if (ac.state === 'suspended') ac.resume();
      if (Sound.duck) Sound.duck('tones', 0.25, len + 0.6);
      const out = ac.createGain(); out.gain.value = 0.42; out.connect(Sound.out || ac.destination);
      let t0 = ac.currentTime + 0.06;
      for (const p of plan) {
        const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(), g2 = ac.createGain();
        o1.type = 'sawtooth'; o2.type = 'triangle';
        lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.9;
        g2.gain.value = 0.55;
        o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(out);
        for (const o of [o1, o2]) {
          const f = o === o2 ? 2 : 1;
          o.frequency.setValueAtTime(hz(p.shape[0][1]) * f, t0);
          for (const [u, lv] of p.shape.slice(1)) o.frequency.linearRampToValueAtTime(hz(lv) * f, t0 + u * p.dur);
        }
        const v = p.dot ? 0.32 : 0.5, end = t0 + p.dur;
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.035);
        g.gain.setValueAtTime(v, Math.max(t0 + 0.04, end - 0.07)); g.gain.linearRampToValueAtTime(0.0001, end);
        o1.start(t0); o2.start(t0); o1.stop(end + 0.02); o2.stop(end + 0.02);
        t0 = end + 0.07;
      }
      setTimeout(() => { try { out.disconnect(); } catch (e) { /* */ } }, (len + 0.5) * 1000);
      return len;
    } catch (e) { console.error('[tones] hum', e); return 0; }
  }
  // a syllable or a word: the voice when there is one (o.hum: the hum first, then the voice), else the hum of how it's said
  async function play(syls, src, o = {}) {
    const plan = spoken(syls, o);
    if (voiceOn()) {
      if (o.hum) { const s = hum(plan); await pause(Math.max(250, s * 1000 + 220)); if (K && K.quitting) return; }
      sayZh(src);
      return;
    }
    hum(plan);
  }

  // ------------------------------------------------------------ the drawings: the five-level chart, as SVG
  // parts: [{ shape, dot, w }] one per syllable; o: { w, h, label (the level numbers), anim (drawn as it plays) }
  function chart(parts, o = {}) {
    const W = o.w || 150, H = o.h || 110, lab = o.label !== false, padL = lab ? 22 : 7, padR = 10, top = 10, bot = 10;
    const y = v => top + ((5 - v) * (H - top - bot)) / 4;
    let s = `<svg class="tn-chart${o.anim ? ' anim' : ''}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
    for (let v = 1; v <= 5; v++) {
      s += `<line class="gl" x1="${padL}" x2="${W - padR}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`;
      if (lab) s += `<text class="gn" x="${padL - 7}" y="${(y(v) + 3.6).toFixed(1)}" text-anchor="end">${v}</text>`;
    }
    const total = parts.reduce((a, p) => a + (p.dot ? 0.55 : 1), 0), span = W - padL - padR;
    let x0 = padL, delay = 0;
    parts.forEach(p => {
      const pw = (span * (p.dot ? 0.55 : 1)) / total, gap = parts.length > 1 ? 7 : 0, a = x0 + gap / 2 + 3, b = x0 + pw - gap / 2 - 5;
      const pts = p.shape.map(([u, v]) => [a + (b - a) * u, y(v)]);
      const d = 'M' + pts.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L');
      const dur = Math.max(0.2, (p.dur || 0.45) * 1.15);
      s += `<path class="c${p.dot ? ' lt' : ''}" d="${d}"/>`;
      if (o.anim) s += `<path class="run" pathLength="100" d="${d}" style="--d:${dur.toFixed(2)}s;--dl:${delay.toFixed(2)}s"/>`;     // (a gold streak runs along it as it plays)
      const [px, py] = pts[pts.length - 2], [qx, qy] = pts[pts.length - 1], ang = Math.atan2(qy - py, qx - px);
      if (p.dot) s += `<circle class="ah" cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="4.2"/>`;
      else {
        const L = 11, Wd = 6.5, tx = qx + Math.cos(ang) * 5, ty = qy + Math.sin(ang) * 5, bx = tx - Math.cos(ang) * L, by = ty - Math.sin(ang) * L;
        const pt = (sx, sy) => `${sx.toFixed(1)},${sy.toFixed(1)}`;
        s += `<polygon class="ah" points="${pt(tx, ty)} ${pt(bx + Math.sin(ang) * Wd, by - Math.cos(ang) * Wd)} ${pt(bx - Math.sin(ang) * Wd, by + Math.cos(ang) * Wd)}"/>`;
      }
      delay += dur + 0.07;
      x0 += pw;
    });
    return s + '</svg>';
  }
  const toneChart = (t, o) => chart(spoken([{ t }], o), o);
  // a word's pattern, as said, drawn small
  const wordChart = (syls, o) => chart(spoken(syls), Object.assign({ w: 92, h: 52, label: false }, o));

  // ------------------------------------------------------------ the words (every reading checked against the dictionary: _.check())
  const ORD = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 0: 'light' };
  const NAME = { 1: 'high and level', 2: 'rising', 3: 'low, dipping', 4: 'falling', 0: 'light and short' };
  const DOES = { 1: 'stays high and level', 2: 'rises', 3: 'dips low', 4: 'falls', 0: 'is light and short' };
  const CHAO = { 1: '55', 2: '35', 3: '214', 4: '51', 0: '' };
  const tonesOf = py => String(py).split(' ').map(s => (typeof CJK !== 'undefined' ? CJK.toneOf(s) : 0));
  // the syllables without their tone marks (ü stays ü), joined the way pinyin writes a word
  const bare = s => String(s).normalize('NFD').replace(/[̀́̄̌]/g, '').normalize('NFC');
  const pyWord = (py, toneless) => { const sy = String(py).split(' ').map(x => (toneless ? bare(x) : x)); return typeof CJK !== 'undefined' && CJK.pyJoin ? CJK.pyJoin(sy) : sy.join(''); };
  const srcOf = (c, py) => `[${c}|${py}]`;
  const sylsOf = (c, py) => { const ch = [...c], t = tonesOf(py); return t.map((x, k) => ({ t: x, c: ch[k] || '' })); };

  // set 1: one syllable, five meanings
  const MA = [{ c: '妈', py: 'mā', en: 'mother' }, { c: '麻', py: 'má', en: 'hemp' }, { c: '马', py: 'mǎ', en: 'horse' }, { c: '骂', py: 'mà', en: 'to scold' },
    { c: '吗', py: 'ma', en: '(makes a question)' }];
  const DESC = {
    1: 'High and level, like holding a note: 5 → 5.',
    2: 'From the middle up, like a surprised «what?»: 3 → 5.',
    3: 'Low and dipping: 2 → 1, and back up to 4 when it’s said alone. Before another syllable it’s just low (2 → 1): that’s how you’ll hear it most.',
    4: 'From the top straight down, short and firm, like «No!»: 5 → 1.',
    0: 'Light and short, with no tone of its own: its pitch comes from the syllable before it (low after mā, high after mǎ).',
  };
  // set 2: common characters with one clear reading, by tone: [character, pinyin, meaning, icon]
  const ONE = [
    ['妈', 'mā', 'mother'], ['书', 'shū', 'book', 'book'], ['天', 'tiān', 'sky; day'], ['吃', 'chī', 'to eat'], ['飞', 'fēi', 'to fly'], ['高', 'gāo', 'tall'], ['猫', 'māo', 'cat', 'cat'],
    ['三', 'sān', 'three', 'num3'], ['山', 'shān', 'mountain', 'mountain'], ['风', 'fēng', 'wind'], ['花', 'huā', 'flower', 'flower'], ['开', 'kāi', 'to open'], ['说', 'shuō', 'to speak'],
    ['家', 'jiā', 'home', 'house'], ['杯', 'bēi', 'cup', 'cup'], ['听', 'tīng', 'to listen'], ['星', 'xīng', 'star', 'star'], ['东', 'dōng', 'east'], ['歌', 'gē', 'song'], ['汤', 'tāng', 'soup', 'soup'],
    ['灯', 'dēng', 'lamp', 'lamp'], ['冰', 'bīng', 'ice', 'ice'],
    ['人', 'rén', 'person'], ['来', 'lái', 'to come'], ['学', 'xué', 'to learn'], ['茶', 'chá', 'tea', 'gm_tea'], ['鱼', 'yú', 'fish', 'fish'], ['年', 'nián', 'year'], ['白', 'bái', 'white'],
    ['门', 'mén', 'door', 'door'], ['钱', 'qián', 'money', 'coin'], ['球', 'qiú', 'ball'], ['蓝', 'lán', 'blue'], ['红', 'hóng', 'red'], ['床', 'chuáng', 'bed', 'bed'], ['糖', 'táng', 'candy', 'candy'],
    ['河', 'hé', 'river', 'sc_river'], ['牛', 'niú', 'cow'], ['船', 'chuán', 'boat', 'boat'], ['云', 'yún', 'cloud'], ['黄', 'huáng', 'yellow'], ['十', 'shí', 'ten', 'num10'], ['熊', 'xióng', 'bear'],
    ['马', 'mǎ', 'horse'], ['我', 'wǒ', 'I, me'], ['你', 'nǐ', 'you'], ['水', 'shuǐ', 'water', 'water'], ['买', 'mǎi', 'to buy'], ['米', 'mǐ', 'rice'], ['雨', 'yǔ', 'rain', 'sc_rain'],
    ['小', 'xiǎo', 'small'], ['狗', 'gǒu', 'dog'], ['手', 'shǒu', 'hand'], ['走', 'zǒu', 'to walk'], ['写', 'xiě', 'to write'], ['五', 'wǔ', 'five', 'num5'], ['九', 'jiǔ', 'nine', 'num9'],
    ['草', 'cǎo', 'grass'], ['老', 'lǎo', 'old'], ['早', 'zǎo', 'early'], ['有', 'yǒu', 'to have'], ['海', 'hǎi', 'sea', 'sea'], ['伞', 'sǎn', 'umbrella'], ['冷', 'lěng', 'cold'],
    ['去', 'qù', 'to go'], ['大', 'dà', 'big'], ['卖', 'mài', 'to sell'], ['树', 'shù', 'tree', 'tree'], ['睡', 'shuì', 'to sleep', 'bed'], ['看', 'kàn', 'to look'], ['四', 'sì', 'four', 'num4'],
    ['六', 'liù', 'six', 'num6'], ['是', 'shì', 'to be'], ['爱', 'ài', 'to love', 'heart'], ['饭', 'fàn', 'meal'], ['菜', 'cài', 'dish'], ['肉', 'ròu', 'meat'], ['路', 'lù', 'road'],
    ['坐', 'zuò', 'to sit', 'chair'], ['字', 'zì', 'character'], ['二', 'èr', 'two', 'num2'], ['月', 'yuè', 'moon; month'], ['热', 'rè', 'hot'], ['跳', 'tiào', 'to jump', 'jump'], ['快', 'kuài', 'fast'],
  ];
  // set 3: two-syllable words a player knows or is learning (HSK 1–3), every pattern; no 一 / 不 and no 3 + 3 here (set 5 has those)
  const PAIRS = [
    ['飞机', 'fēi jī', 'plane'], ['咖啡', 'kā fēi', 'coffee'], ['今天', 'jīn tiān', 'today'], ['春天', 'chūn tiān', 'spring'], ['医生', 'yī shēng', 'doctor'], ['公司', 'gōng sī', 'company'],
    ['中国', 'Zhōng guó', 'China'], ['欢迎', 'huān yíng', 'welcome'], ['今年', 'jīn nián', 'this year'], ['新闻', 'xīn wén', 'the news'], ['花园', 'huā yuán', 'garden'],
    ['铅笔', 'qiān bǐ', 'pencil'], ['身体', 'shēn tǐ', 'body'], ['开始', 'kāi shǐ', 'to begin'], ['黑板', 'hēi bǎn', 'blackboard'], ['机场', 'jī chǎng', 'airport'],
    ['音乐', 'yīn yuè', 'music'], ['高兴', 'gāo xìng', 'happy'], ['商店', 'shāng diàn', 'shop'], ['工作', 'gōng zuò', 'work'], ['生日', 'shēng rì', 'birthday'], ['天气', 'tiān qì', 'the weather'],
    ['明天', 'míng tiān', 'tomorrow'], ['昨天', 'zuó tiān', 'yesterday'], ['时间', 'shí jiān', 'time'], ['房间', 'fáng jiān', 'room'], ['熊猫', 'xióng māo', 'panda'], ['南方', 'nán fāng', 'the south'],
    ['银行', 'yín háng', 'bank'], ['同学', 'tóng xué', 'classmate'], ['学习', 'xué xí', 'to study'], ['回来', 'huí lái', 'to come back'], ['足球', 'zú qiú', 'football'], ['食堂', 'shí táng', 'canteen'],
    ['苹果', 'píng guǒ', 'apple'], ['没有', 'méi yǒu', 'not have'], ['游泳', 'yóu yǒng', 'to swim'], ['牛奶', 'niú nǎi', 'milk'], ['词典', 'cí diǎn', 'dictionary'], ['门口', 'mén kǒu', 'doorway'],
    ['学校', 'xué xiào', 'school'], ['同意', 'tóng yì', 'to agree'], ['文化', 'wén huà', 'culture'], ['节日', 'jié rì', 'festival'], ['颜色', 'yán sè', 'color'],
    ['老师', 'lǎo shī', 'teacher'], ['北京', 'Běi jīng', 'Beijing'], ['每天', 'měi tiān', 'every day'], ['小心', 'xiǎo xīn', 'careful'], ['手机', 'shǒu jī', 'phone'],
    ['旅游', 'lǚ yóu', 'to travel'], ['小时', 'xiǎo shí', 'hour'], ['以前', 'yǐ qián', 'before'], ['女儿', 'nǚ ér', 'daughter'], ['有名', 'yǒu míng', 'famous'],
    ['考试', 'kǎo shì', 'exam'], ['晚饭', 'wǎn fàn', 'dinner'], ['比赛', 'bǐ sài', 'match'], ['可爱', 'kě ài', 'cute'], ['礼物', 'lǐ wù', 'gift'], ['米饭', 'mǐ fàn', 'rice'],
    ['面包', 'miàn bāo', 'bread'], ['汽车', 'qì chē', 'car'], ['上班', 'shàng bān', 'to go to work'], ['唱歌', 'chàng gē', 'to sing'], ['大家', 'dà jiā', 'everyone'], ['夏天', 'xià tiān', 'summer'],
    ['问题', 'wèn tí', 'question'], ['大学', 'dà xué', 'university'], ['练习', 'liàn xí', 'to practice'], ['去年', 'qù nián', 'last year'], ['地图', 'dì tú', 'map'],
    ['电脑', 'diàn nǎo', 'computer'], ['跳舞', 'tiào wǔ', 'to dance'], ['汉语', 'Hàn yǔ', 'Chinese'], ['历史', 'lì shǐ', 'history'], ['下雨', 'xià yǔ', 'to rain'], ['报纸', 'bào zhǐ', 'newspaper'],
    ['再见', 'zài jiàn', 'goodbye'], ['电视', 'diàn shì', 'TV'], ['现在', 'xiàn zài', 'now'], ['睡觉', 'shuì jiào', 'to sleep'], ['教室', 'jiào shì', 'classroom'], ['照片', 'zhào piàn', 'photo'],
    ['妈妈', 'mā ma', 'mom'], ['东西', 'dōng xi', 'thing'], ['桌子', 'zhuō zi', 'table'], ['衣服', 'yī fu', 'clothes'], ['朋友', 'péng you', 'friend'], ['名字', 'míng zi', 'name'],
    ['孩子', 'hái zi', 'child'], ['椅子', 'yǐ zi', 'chair'], ['姐姐', 'jiě jie', 'older sister'], ['耳朵', 'ěr duo', 'ear'], ['谢谢', 'xiè xie', 'thanks'], ['爸爸', 'bà ba', 'dad'],
  ];
  // set 4: two words that differ only in their tone (PG, nothing rude): [character, pinyin, meaning, icon]
  const MINI = [
    [['买', 'mǎi', 'to buy'], ['卖', 'mài', 'to sell']], [['汤', 'tāng', 'soup', 'soup'], ['糖', 'táng', 'candy', 'candy']],
    [['书', 'shū', 'book', 'book'], ['树', 'shù', 'tree', 'tree']], [['水', 'shuǐ', 'water', 'water'], ['睡', 'shuì', 'to sleep', 'bed']],
    [['包', 'bāo', 'bag'], ['报', 'bào', 'newspaper', 'newspaper']], [['七', 'qī', 'seven', 'num7'], ['骑', 'qí', 'to ride']],
    [['鸡', 'jī', 'chicken'], ['几', 'jǐ', 'how many?']], [['喝', 'hē', 'to drink', 'cup'], ['河', 'hé', 'river', 'sc_river']],
    [['打', 'dǎ', 'to hit', 'hit'], ['大', 'dà', 'big']], [['问', 'wèn', 'to ask'], ['文', 'wén', 'writing']],
    [['妈', 'mā', 'mother'], ['马', 'mǎ', 'horse']], [['鱼', 'yú', 'fish', 'fish'], ['雨', 'yǔ', 'rain', 'sc_rain']],
    [['花', 'huā', 'flower', 'flower'], ['话', 'huà', 'words', 'speech']], [['床', 'chuáng', 'bed', 'bed'], ['窗', 'chuāng', 'window', 'window']],
    [['灯', 'dēng', 'lamp', 'lamp'], ['等', 'děng', 'to wait']], [['猫', 'māo', 'cat', 'cat'], ['毛', 'máo', 'fur']],
    [['冰', 'bīng', 'ice', 'ice'], ['病', 'bìng', 'ill']], [['星', 'xīng', 'star', 'star'], ['醒', 'xǐng', 'to wake up']],
  ];
  // set 5: the changes, [word, written, said, meaning]
  const CHANGE = {
    t33: [['你好', 'nǐ hǎo', 'ní hǎo', 'hello'], ['很好', 'hěn hǎo', 'hén hǎo', 'very good'], ['水果', 'shuǐ guǒ', 'shuí guǒ', 'fruit'], ['可以', 'kě yǐ', 'ké yǐ', 'may; can'],
      ['雨伞', 'yǔ sǎn', 'yú sǎn', 'umbrella'], ['小狗', 'xiǎo gǒu', 'xiáo gǒu', 'puppy'], ['洗手', 'xǐ shǒu', 'xí shǒu', 'to wash your hands'], ['老虎', 'lǎo hǔ', 'láo hǔ', 'tiger']],
    bu: [['不对', 'bù duì', 'bú duì', 'not right'], ['不是', 'bù shì', 'bú shì', 'it isn’t'], ['不去', 'bù qù', 'bú qù', 'not go'], ['不要', 'bù yào', 'bú yào', 'don’t want'],
      ['不好', 'bù hǎo', 'bù hǎo', 'not good'], ['不来', 'bù lái', 'bù lái', 'not come'], ['不吃', 'bù chī', 'bù chī', 'not eat'], ['不想', 'bù xiǎng', 'bù xiǎng', 'not feel like']],
    yi: [['一个', 'yī gè', 'yí gè', 'one (of them)'], ['一样', 'yī yàng', 'yí yàng', 'the same'], ['一共', 'yī gòng', 'yí gòng', 'in all'],
      ['一天', 'yī tiān', 'yì tiān', 'one day'], ['一年', 'yī nián', 'yì nián', 'one year'], ['一起', 'yī qǐ', 'yì qǐ', 'together'], ['一点', 'yī diǎn', 'yì diǎn', 'a little'],
      ['第一', 'dì yī', 'dì yī', 'first'], ['十一', 'shí yī', 'shí yī', 'eleven']],
  };
  // set 6: words to say
  const SAY = [['你好', 'nǐ hǎo', 'hello'], ['谢谢', 'xiè xie', 'thank you'], ['老师', 'lǎo shī', 'teacher'], ['中国', 'Zhōng guó', 'China'], ['苹果', 'píng guǒ', 'apple'],
    ['喝水', 'hē shuǐ', 'to drink water'], ['电视', 'diàn shì', 'TV'], ['学校', 'xué xiào', 'school'], ['朋友', 'péng you', 'friend'], ['飞机', 'fēi jī', 'plane'],
    ['米饭', 'mǐ fàn', 'rice'], ['面包', 'miàn bāo', 'bread'], ['熊猫', 'xióng māo', 'panda'], ['汉语', 'Hàn yǔ', 'Chinese'], ['再见', 'zài jiàn', 'goodbye'],
    ['跳舞', 'tiào wǔ', 'to dance'], ['汽车', 'qì chē', 'car'], ['妈妈', 'mā ma', 'mom'], ['睡觉', 'shuì jiào', 'to sleep'], ['音乐', 'yīn yuè', 'music']];

  // Teacher Lin's lines (CJK.md notation: citation tones for 一 and 不), with their English (the weave mixes them)
  const LT = {
    menu: ['[声调|shēng diào] [很|hěn] [重要|zhòng yào] 。 [我们|wǒ men] [一起|yī qǐ] [练|liàn] [一|yī] [练|liàn] [吧|ba] ！', 'Tones matter. Let’s practice them together!'],
    four: ['[汉语|Hàn yǔ] [有|yǒu] [四|sì] [个|gè] [声调|shēng diào] 。 [音|yīn] [一样|yī yàng] ， [声调|shēng diào] [不|bù] [一样|yī yàng] ， [意思|yì si] [就|jiù] [不|bù] [一样|yī yàng] 。', 'Chinese has four tones. The same sound with another tone means something else.'],
    t1: ['[第一声|dì yī shēng] ： [高|gāo] [高|gāo] [的|de] ， [平|píng] [平|píng] [的|de] 。', 'The 1st tone: high and level.'],
    t2: ['[第二声|dì èr shēng] ： [往|wǎng] [上|shàng] [走|zǒu] ， [像|xiàng] [问|wèn] [问题|wèn tí] 。', 'The 2nd tone: it goes up, like asking a question.'],
    t3: ['[第三声|dì sān shēng] ： [先|xiān] [往|wǎng] [下|xià] ， [再|zài] [往|wǎng] [上|shàng] 。 [说话|shuō huà] [的|de] [时候|shí hou] [常常|cháng cháng] [只|zhǐ] [是|shì] [低|dī] [低|dī] [的|de] 。', 'The 3rd tone: down, then up. When people talk it’s often just low.'],
    t4: ['[第四声|dì sì shēng] ： [从|cóng] [高|gāo] [到|dào] [低|dī] ， [很|hěn] [快|kuài] 。', 'The 4th tone: from high to low, fast.'],
    t0: ['[轻声|qīng shēng] ： [又|yòu] [轻|qīng] [又|yòu] [短|duǎn] 。', 'The light tone: light and short.'],
    quiz: ['[现在|xiàn zài] [看看|kàn kan] [你|nǐ] [记住|jì zhù] [了|le] [没有|méi yǒu] 。', 'Now let’s see if you remember them.'],
    hear: ['[听|tīng] [好|hǎo] ： [是|shì] [第|dì] [几|jǐ] [声|shēng] ？', 'Listen: which tone is it?'],
    pairs: ['[两|liǎng] [个|gè] [字|zì] ， [两|liǎng] [个|gè] [声调|shēng diào] 。 [听|tīng] [一|yī] [听|tīng] ！', 'Two characters, two tones. Listen!'],
    minimal: ['[听|tīng] [仔细|zǐ xì] [了|le] ： [是|shì] [哪|nǎ] [个|gè] [字|zì] ？', 'Listen closely: which one is it?'],
    changes: ['[说话|shuō huà] [的|de] [时候|shí hou] ， [有|yǒu] [的|de] [声调|shēng diào] [会|huì] [变|biàn] 。', 'When people talk, some tones change.'],
    c33: ['[两|liǎng] [个|gè] [第三声|dì sān shēng] [在|zài] [一起|yī qǐ] ， [前面|qián miàn] [那|nà] [个|gè] [要|yào] [说|shuō] [成|chéng] [第二声|dì èr shēng] 。', 'Two 3rd tones together: the first one is said as a 2nd tone.'],
    cbu: ['[不|bù] [在|zài] [第四声|dì sì shēng] [前面|qián miàn] ， [要|yào] [说|shuō] [成|chéng] [第二声|dì èr shēng] 。', 'Before a 4th tone, 不 is said as a 2nd tone.'],
    cyi: ['[一|yī] [也|yě] [会|huì] [变|biàn] ： [第四声|dì sì shēng] [前面|qián miàn] [说|shuō] [第二声|dì èr shēng] ， [别的|bié de] [声调|shēng diào] [前面|qián miàn] [说|shuō] [第四声|dì sì shēng] 。', '一 changes too: a 2nd tone before a 4th, a 4th tone before the others.'],
    say: ['[现在|xiàn zài] [你|nǐ] [来|lái] [说|shuō] ！', 'Now you say it!'],
    end: ['[你|nǐ] [的|de] [耳朵|ěr duo] [越来越|yuè lái yuè] [好|hǎo] [了|le] ！', 'Your ear is getting better and better!'],
    all: ['[太|tài] [棒|bàng] [了|le] ！ [四|sì] [个|gè] [声调|shēng diào] [你|nǐ] [都|dōu] [听|tīng] [得|de] [出来|chū lái] [了|le] 。', 'Wonderful! You can hear all four tones now.'],
  };
  const say = key => { if (K && LT[key]) K.say(LT[key][0], LT[key][1]); };

  // ------------------------------------------------------------ the sets
  const SETS = [
    { id: 'four', name: 'The four tones', sub: 'each one drawn, hummed and said, then a quiz', run: () => setFour() },
    { id: 'hear', name: 'Hear and pick', sub: 'one syllable: which tone? (keys 1–4)', run: () => setHear() },
    { id: 'pairs', name: 'Tone pairs', sub: 'a two-syllable word: which pattern?', run: () => setPairs() },
    { id: 'minimal', name: 'Minimal pairs', sub: () => (chars() ? '买 or 卖? 汤 or 糖? which word was it?' : 'mǎi or mài? tāng or táng? which word was it?'), needs: 'voice', run: () => setMinimal() },
    { id: 'changes', name: 'The tone changes', sub: () => (chars() ? '你好 is said ní hǎo; 不 and 一 change too' : 'nǐ hǎo is said ní hǎo; bù and yī change too'), run: () => setChanges() },
    { id: 'say', name: 'Say it', sub: 'say a word out loud: every tone checked', needs: 'speak', run: () => setSay() },
  ];
  const doneN = () => SETS.filter(s => S().stars[s.id]).length;
  const chars = () => { try { return (K ? K.mode() : CJK.mode('zh')) === 'chars'; } catch (e) { return true; } };
  const subOf = s => (typeof s.sub === 'function' ? s.sub() : s.sub);
  // the sets the seal waits for: the four that always play, the pairs when there's a voice, «say it» when speaking is on
  const needed = () => SETS.filter(s => (s.needs === 'voice' ? voiceOn() : s.needs === 'speak' ? speakOn() : true));
  const waitWhy = s => (s.needs === 'voice' && !voiceOn() ? 'waits for a Chinese voice (Settings → Voices)'
    : s.needs === 'speak' && !speakOK() ? 'needs a browser that listens (Chrome or Edge)' : s.needs === 'speak' && !speakOn() ? 'turn on Settings → Speak your answers' : '');

  // the school's RUN (the kit's wait resolves when it's woken)
  const RUNo = () => (typeof SCHOOL !== 'undefined' && SCHOOL._ ? SCHOOL._.RUN : null);
  const wake = v => { const R = RUNo(); if (R && R.wake) R.wake(v); };
  // (each screen has its number: an answer that lands after Esc moved on never wakes the next screen's wait)
  let SEQ = 0;
  const wakeIf = (my, v) => { if (my === SEQ) wake(v); };
  const quitting = () => !!(K && K.quitting);
  const paintIcons = el => { try { el.querySelectorAll('canvas[data-icon]').forEach(cv => ICONS.draw(cv, cv.dataset.icon)); } catch (e) { /* */ } };
  const icon = key => (key && typeof ICONS !== 'undefined' && ICONS.keys.includes(key) ? `<canvas width="96" height="96" data-icon="${esc(key)}"></canvas>` : '');
  const hzs = (t, cls) => (K ? K.hz(t, cls || '') : esc(t));

  // a question: the prompt, options [{ html, value }], the right value; number keys pick, R plays it again (o.play), the 🔊 too.
  // → { ok, i } or { quit }
  async function ask(prompt, options, right, o = {}) {
    const P = K.panel, my = ++SEQ;
    P.body.innerHTML = `${prompt}<div class="sc-opts${o.cls ? ' ' + o.cls : ''}">${options.map((op, i) => `<button class="sc-opt" data-i="${i}"><kbd>${i + 1}</kbd>${op.html}</button>`).join('')}</div><div class="sc-note"></div>`;
    paintIcons(P.body);
    P.foot.innerHTML = `<span>${esc(o.foot || `1–${options.length} or click to pick`)}${o.play ? ' · R: hear it again' : ''}</span><span>${o.play ? '<button class="sc-btn light tn-again">🔊 Again</button>' : ''}</span>`;
    const btns = [...P.body.querySelectorAll('.sc-opt')], ri = options.findIndex(op => op.value === right);
    let done = false;
    const again = () => { if (!done && o.play) o.play(); };
    const pick = async i => {
      if (done || !options[i]) return;
      done = true;
      const ok = options[i].value === right;
      btns[i].classList.add(ok ? 'right' : 'wrong'); if (!ok && btns[ri]) btns[ri].classList.add('right');
      btns.forEach((b, k) => { if (k !== i && k !== ri) b.classList.add('dim'); });
      snd(ok ? 'review' : 'wrong'); K.cheer(ok);
      if (o.heard) ear(ok);
      if (o.note) P.body.querySelector('.sc-note').innerHTML = typeof o.note === 'function' ? o.note(ok) : o.note;
      paintIcons(P.body);
      if (o.after) { try { o.after(ok); } catch (e) { /* */ } }
      await pause(ok ? (o.note ? 1500 : 800) : (o.note ? 2300 : 1500));
      wakeIf(my, { ok, i });
    };
    btns.forEach((b, i) => { b.onclick = () => pick(i); });
    P.body.querySelectorAll('.tn-play').forEach(b => { b.onclick = again; });
    const ag = P.foot.querySelector('.tn-again'); if (ag) ag.onclick = again;
    K.keys((e, inInput) => {
      if (inInput) return false;
      const m = /^(Digit|Numpad)([1-9])$/.exec(e.code);
      if (m && +m[2] <= options.length) { pick(+m[2] - 1); return true; }
      if (e.code === 'KeyR' && o.play) { again(); return true; }
      return false;
    });
    K.cur({ kind: 'choice', right: ri, pick, set: o.set || null });
    if (o.play && o.auto !== false) setTimeout(() => { if (!done && !quitting() && my === SEQ) o.play(); }, T.fast ? 0 : 320);
    return K.wait();
  }
  // a card: Next (E / Enter / Space); o.play (R and the 🔊), o.hum (H), o.voice (V), o.auto (played when it opens)
  async function card(label = 'Next ▸', o = {}) {
    const P = K.panel, my = ++SEQ, keysTxt = [o.hum ? 'H: hum' : '', o.voice ? 'V: the voice' : '', o.play ? 'R: again' : ''].filter(Boolean).join(' · ');
    P.foot.innerHTML = `<span>E / Enter / Space${keysTxt ? ' · ' + keysTxt : ''}</span><button class="sc-btn sc-next">${esc(label)}</button>`;
    const b = P.foot.querySelector('.sc-next');
    b.onclick = () => wakeIf(my, { ok: true });
    const wire = (sel, fn) => P.body.querySelectorAll(sel).forEach(x => { x.onclick = e => { e.stopPropagation(); if (fn) fn(); }; });
    wire('.tn-hum', o.hum); wire('.tn-voice', o.voice); wire('.tn-play', o.play);
    K.keys((e, inInput) => {
      if (inInput) return false;
      if (['KeyE', 'Enter', 'Space', 'NumpadEnter'].includes(e.code) && !e.repeat) { b.click(); return true; }
      if (e.code === 'KeyH' && o.hum) { o.hum(); return true; }
      if (e.code === 'KeyV' && o.voice) { o.voice(); return true; }
      if (e.code === 'KeyR' && o.play) { o.play(); return true; }
      return false;
    });
    K.cur({ kind: 'next', next: () => b.click() });
    if (o.auto) setTimeout(() => { if (!quitting() && my === SEQ) o.auto(); }, T.fast ? 0 : 300);
    return K.wait();
  }
  // a set's questions in turn: qs = [() => Promise<{ ok } | { quit }>] → { bad } or { quit }
  async function series(qs) {
    let bad = 0;
    for (let i = 0; i < qs.length; i++) {
      if (quitting()) return { quit: true };
      K.dots(qs.length, i);
      const r = await qs[i]();
      if (!r || r.quit || quitting()) return { quit: true };
      if (!r.ok) bad++;
    }
    K.dots(qs.length, qs.length);
    return { bad };
  }
  // the four tones as options (keys 1–4 are the tones), each with its drawing and its name
  const toneOpts = () => [1, 2, 3, 4].map(t => ({ value: t, html: `<span class="tn-opt">${toneChart(t, { w: 64, h: 44, label: false })}<span><b>${ORD[t]}</b><small>${esc(NAME[t])}</small></span></span>` }));
  const hearHTML = (title, shown, sub) => `<div class="sc-q">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>`
    + `<div class="tn-hear"><button type="button" class="tn-play" title="Hear it again (R)">🔊</button>${shown ? `<span class="tn-shown">${shown}</span>` : ''}</div>`;
  const humNote = () => (voiceOn() ? '' : 'Hummed: this computer has no Chinese voice the game can use. A voice makes this better: Settings → Voices.');
  const reveal = (c, py, en, ic) => `${icon(ic)}<span class="sc-read">${esc(pyWord(py))}</span> ${hzs(c, 'tn-hz')} <span class="tn-en">${esc(en)}</span>`;

  // 1 · the four tones: the overview, a card each, then 8 questions
  async function setFour() {
    const P = K.open('Tones · The four tones', 'mā má mǎ mà ma');
    say('four');
    P.body.innerHTML = `<div class="sc-q">Four tones, and a light one<small>The same syllable with another tone is another word</small></div>`
      + `<div class="tn-row">${MA.map(m => { const t = tonesOf(m.py)[0]; return `<div class="tn-mini">${toneChart(t, { w: 104, h: 76, label: false, dot: !t })}<b>${esc(m.py)}</b><span>${hzs(m.c)} ${esc(m.en)}</span></div>`; }).join('')}</div>`
      + '<div class="sc-hint">The drawings use the five-level chart: 5 is the top of your voice, 1 the bottom.</div>';
    let r = await card('Next ▸');
    if (r.quit) return r;
    for (const m of MA) {
      const t = tonesOf(m.py)[0], syl = [{ t, c: m.c }], src = srcOf(m.c, m.py), v = voiceOn();
      say('t' + t);
      const ch = t ? toneChart(t, { w: 236, h: 172, anim: true }) : chart(spoken([{ t: 1, c: '妈' }, { t: 0, c: '吗' }]), { w: 236, h: 172, anim: true });
      P.body.innerHTML = `<div class="tn-card"><div class="tn-big">${ch}</div><div class="tn-info"><div class="tn-ord">${t ? `${ORD[t]} tone <small>${CHAO[t]}</small>` : 'the light tone'}</div>`
        + `<div class="tn-syl">${esc(m.py)}</div><div class="tn-word">${hzs(m.c, 'tn-hz')} <span>${esc(m.en)}</span></div><div class="sc-hint">${esc(DESC[t])}</div>`
        + `<div class="tn-btns"><button class="sc-btn light tn-hum">🎵 Hum (H)</button> <button class="sc-btn light tn-voice"${v ? '' : ' disabled title="No Chinese voice here: Settings → Voices"'}>🗣 Say it (V)</button></div>`
        + `${v ? '' : '<div class="tn-small">No Chinese voice here, so it hums. A voice makes this better: Settings → Voices.</div>'}</div></div>`;
      const redraw = () => { const sv = P.body.querySelector('.tn-chart'); if (sv) { sv.classList.remove('anim'); void sv.getBoundingClientRect(); sv.classList.add('anim'); } };
      const humIt = () => { redraw(); hum(t ? spoken(syl) : spoken([{ t: 1, c: '妈' }, { t: 0, c: '吗' }])); };
      const voiceIt = () => { if (v) sayZh(t ? src : '[妈|mā] [吗|ma]'); };
      r = await card(m === MA[MA.length - 1] ? 'The quiz ▸' : 'Next ▸', { hum: humIt, voice: v ? voiceIt : null, auto: async () => { humIt(); if (v) { await pause(900); if (!quitting()) voiceIt(); } } });
      if (r.quit) return r;
    }
    say('quiz');
    const look = shuffle([1, 2, 3, 4]).map(t => () => ask(`<div class="sc-q">Which tone is this drawing?</div><div class="tn-big">${toneChart(t, { w: 200, h: 140 })}</div>`, toneOpts(), t,
      { note: ok => `${ok ? '' : `It’s the ${ORD[t]} tone: `}${esc(NAME[t])}: ${esc(MA[t - 1].py)} ${hzs(MA[t - 1].c)} ${esc(MA[t - 1].en)}`, play: () => hum(spoken([{ t }])), auto: false, set: 'four' }));
    const listen = shuffle([1, 2, 3, 4]).map(t => () => ask(hearHTML('Listen: which drawing is it?', '', humNote()), toneOpts(), t,
      { heard: true, play: () => play([{ t, c: MA[t - 1].c }], srcOf(MA[t - 1].c, MA[t - 1].py)), note: () => reveal(MA[t - 1].c, MA[t - 1].py, MA[t - 1].en), set: 'four' }));
    return series(look.concat(listen));
  }

  // 2 · hear and pick: 10 syllables, two or three of each tone
  async function setHear() {
    K.open('Tones · Hear and pick', 'one syllable: which tone?');
    say('hear');
    const by = t => shuffle(ONE.filter(x => tonesOf(x[1])[0] === t)), n = shuffle([3, 3, 2, 2]);
    const pick = shuffle([1, 2, 3, 4].flatMap((t, k) => by(t).slice(0, n[k])));
    return series(pick.map(([c, py, en, ic]) => () => {
      const t = tonesOf(py)[0];
      return ask(hearHTML('Listen: which tone?', `<span class="tn-bare">${esc(bare(py))}</span>`, humNote() || 'Keys 1–4 are the tones'), toneOpts(), t,
        { heard: true, play: () => play([{ t, c }], srcOf(c, py)), note: () => reveal(c, py, en, ic), set: 'hear' });
    }));
  }

  // 3 · tone pairs: 10 words, the pattern from four
  const patKey = ts => ts.join('-');
  const patName = ts => ts.map((t, k) => (t ? String(t) : k ? 'light' : '?')).join(' – ');
  function patOpts(ts, syls) {
    const cand = [patKey(ts)], seen = new Set(cand), out = [ts];
    const tries = [];
    for (let k = 0; k < ts.length; k++) for (const x of [1, 2, 3, 4, 0]) { if (x === ts[k] || (!x && !k)) continue; const v = ts.slice(); v[k] = x; tries.push(v); }
    for (const v of shuffle(tries)) {
      if (out.length >= 4) break;
      if (v[0] === 3 && v[1] === 3) continue;                    // (3 – 3 is said 2 – 3: set 5)
      const key = patKey(v); if (seen.has(key)) continue;
      seen.add(key); out.push(v);
    }
    return shuffle(out).map(v => ({ value: patKey(v), html: `<span class="tn-opt">${wordChart(v.map((t, k) => ({ t, c: (syls[k] || {}).c })))}<b>${esc(patName(v))}</b></span>` }));
  }
  async function setPairs() {
    K.open('Tones · Tone pairs', 'two syllables: which pattern?');
    say('pairs');
    // (ten words, each with a pattern of its own while there are enough)
    const pool = shuffle(PAIRS.slice()), pats = new Set(), pick = pool.filter(w => { const k = patKey(tonesOf(w[1])); if (pats.has(k)) return false; pats.add(k); return true; }).slice(0, 10);
    for (const w of pool) { if (pick.length >= 10) break; if (!pick.includes(w)) pick.push(w); }
    return series(pick.map(([c, py, en]) => () => {
      const ts = tonesOf(py), syls = sylsOf(c, py);
      return ask(hearHTML('Listen: which pattern?', `<span class="tn-bare">${esc(pyWord(py, true))}</span> <span class="tn-en">${esc(en)}</span>`, humNote()), patOpts(ts, syls), patKey(ts),
        { heard: true, play: () => play(syls, srcOf(c, py)), note: () => `${reveal(c, py, en)} <span class="tn-pat">${esc(patName(ts))}</span>`, set: 'pairs' });
    }));
  }

  // 4 · minimal pairs: 10, real speech only
  async function setMinimal() {
    const P = K.open('Tones · Minimal pairs', 'which word was it?');
    if (!voiceOn()) {
      K.say(null, 'This one needs a real voice.');
      P.body.innerHTML = '<div class="sc-q">Minimal pairs wait for a Chinese voice<small>Two words that differ only in their tone: 买 mǎi (to buy) and 卖 mài (to sell)</small></div>'
        + `<div class="tn-pair">${MINI[0].map(([c, py, en]) => `<span class="sc-word"><b class="sc-zh" lang="zh-Hans">${esc(c)}</b> ${esc(py)} · ${esc(en)}</span>`).join('')}</div>`
        + '<div class="sc-hint" style="max-width:560px">A hum can draw a tone, but it can’t say a word, and this computer has no Chinese voice the browser can use. Settings → Voices: pick a Chinese one there (Edge and Chrome have good online ones), then come back. The other sets hum in the meantime.</div>';
      const r = await card('Back to the sets ▸');
      return r.quit ? r : { wait: true };
    }
    say('minimal');
    const pick = shuffle(MINI.slice()).slice(0, 10);
    return series(pick.map(pair => () => {
      const k = rnd(2), [c, py, en] = pair[k];
      const opts = pair.map(([c2, py2, en2, ic2]) => ({ value: c2, html: `<span class="tn-mw">${icon(ic2)}<span><b class="sc-zh" lang="zh-Hans">${esc(c2)}</b><span class="sc-read">${esc(py2)}</span><small>${esc(en2)}</small></span></span>` }));
      return ask(hearHTML('Listen: which word?', '', 'Keys 1–2'), opts, c, { heard: true, play: () => sayZh(srcOf(c, py)), note: () => `${esc(pyWord(py))} · ${esc(en)}: the ${ORD[tonesOf(py)[0]]} tone`, set: 'minimal' });
    }));
  }

  // 5 · the tone changes: a card each, then 9 picks
  async function setChanges() {
    const P = K.open('Tones · The tone changes', '3 + 3 · 不 · 一');
    say('changes');
    const ex = (w, wr, sd) => `<span class="tn-ex"><b class="sc-zh" lang="zh-Hans">${esc(w)}</b> <span class="tn-wr">${esc(wr)}</span> → <span class="sc-read">${esc(sd)}</span></span>`;
    const said = (w, sd) => w ? [...w].map((ch, k) => ({ t: tonesOf(sd)[k], c: '' })) : [];
    const cards = [
      { key: 'c33', title: 'Two 3rd tones in a row', sub: 'the first one rises: it’s said as a 2nd tone', rows: CHANGE.t33.slice(0, 3), draw: [[3, 3], [2, 3]],
        hint: 'Pinyin still writes the 3rd-tone mark (nǐ hǎo): only your voice changes. Three in a row: the first two usually rise.' },
      { key: 'cbu', title: '不 before a 4th tone', sub: 'bù becomes bú', rows: [CHANGE.bu[0], CHANGE.bu[1], CHANGE.bu[4]], draw: [[4, 4], [2, 4]],
        hint: 'Before the other tones it stays bù: 不好 bù hǎo, 不来 bù lái, 不吃 bù chī. The game writes 不 as bù, like dictionaries do: say it changed.' },
      { key: 'cyi', title: '一 changes too', sub: 'yí before a 4th tone, yì before the others', rows: [CHANGE.yi[0], CHANGE.yi[3], CHANGE.yi[5]], draw: [[1, 4], [2, 4]],
        hint: 'Alone, counting, and at the end of a number it stays yī: 一, 第一 dì yī, 十一 shí yī. The game writes yī: say it changed.' },
    ];
    for (const cd of cards) {
      say(cd.key);
      const [a, b] = cd.draw;
      P.body.innerHTML = `<div class="sc-q">${esc(enZ(cd.title))}<small>${esc(enZ(cd.sub))}</small></div>`
        + `<div class="tn-row"><div class="tn-mini">${chart(a.map(t => ({ t, shape: SHAPE[t], dur: DUR[t] })), { w: 150, h: 96, label: false })}<span>written: ${esc(a.join(' + '))}</span></div>`
        + `<span class="tn-arrow">→</span><div class="tn-mini">${chart(b.map(t => ({ t, shape: SHAPE[t], dur: DUR[t] })), { w: 150, h: 96, label: false, anim: true })}<span>said: ${esc(b.join(' + '))}</span></div></div>`
        + `<div class="tn-exs">${cd.rows.map(([w, wr, sd]) => ex(w, wr, sd)).join('')}</div><div class="sc-hint" style="max-width:600px">${esc(cd.hint)}</div>`
        + '<div class="tn-btns"><button class="sc-btn light tn-play">🔊 Hear the first (R)</button></div>';
      const [w0, , sd0] = cd.rows[0];
      const r = await card('Next ▸', { play: () => play(said(w0, sd0), srcOf(w0, cd.rows[0][1])) });
      if (r.quit) return r;
    }
    const q33 = shuffle(CHANGE.t33.slice()).slice(0, 3).map(([w, wr, sd, en]) => () => {
      const s = String(wr).split(' '), alt = [sd, wr, `${CJK.markTone(bare(s[0]), 4)} ${s[1]}`];
      return ask(hearHTML(`Said out loud, ${w} (${en}) is…`, hzs(w, 'tn-hz'), 'Two 3rd tones in a row'), shuffle(alt.map(v => ({ value: v, html: `<span class="sc-read">${esc(v)}</span>` }))), sd,
        { heard: true, play: () => play(said(w, sd), srcOf(w, wr)), note: ok => `${ok ? 'Yes: ' : ''}written ${esc(wr)}, said ${esc(sd)}: the first 3rd tone rises.`, set: 'changes' });
    });
    const qbu = shuffle(CHANGE.bu.slice(0, 4)).slice(0, 2).concat(shuffle(CHANGE.bu.slice(4)).slice(0, 1)).map(([w, wr, sd, en]) => () => {
      const b = sd.split(' ')[0];
      return ask(hearHTML(`In ${w} (${en}), 不 is said…`, hzs(w, 'tn-hz'), 'bù, or bú?'), [{ value: 'bù', html: '<span class="sc-read">bù</span><small>falling</small>' }, { value: 'bú', html: '<span class="sc-read">bú</span><small>rising</small>' }], b,
        { heard: true, play: () => play(said(w, sd), srcOf(w, wr)), note: () => `${esc(sd)}: ${b === 'bú' ? `before a 4th tone (${esc(sd.split(' ')[1])}), 不 rises` : 'before the other tones, 不 stays bù'}.`, set: 'changes' });
    });
    const qyi = shuffle(CHANGE.yi.slice(0, 3)).slice(0, 1).concat(shuffle(CHANGE.yi.slice(3, 7)).slice(0, 1), shuffle(CHANGE.yi.slice(7)).slice(0, 1)).map(([w, wr, sd, en]) => () => {
      const k = [...w].indexOf('一'), y = sd.split(' ')[k];
      return ask(hearHTML(`In ${w} (${en}), 一 is said…`, hzs(w, 'tn-hz'), 'yī, yí or yì?'),
        [{ value: 'yī', html: '<span class="sc-read">yī</span><small>level</small>' }, { value: 'yí', html: '<span class="sc-read">yí</span><small>rising</small>' }, { value: 'yì', html: '<span class="sc-read">yì</span><small>falling</small>' }], y,
        { heard: true, play: () => play(said(w, sd), srcOf(w, wr), { counting: true }), note: () => `${esc(sd)}: ${y === 'yí' ? 'before a 4th tone, 一 rises' : y === 'yì' ? 'before the other tones, 一 falls' : 'alone, counting and at the end of a number, 一 stays yī'}.`, set: 'changes' });
    });
    return series(shuffle(q33.concat(qbu, qyi)));
  }

  // 6 · say it: 8 words, out loud (SPEAK), each tone checked
  async function setSay() {
    const P = K.open('Tones · Say it', 'out loud: every tone checked');
    if (!speakOn()) {
      K.say(null, 'This one listens to you.');
      P.body.innerHTML = `<div class="sc-q">«Say it» listens to you<small>${speakOK() ? 'Speaking is off right now' : 'This browser can’t turn speech into text'}</small></div>`
        + `<div class="sc-hint" style="max-width:580px">${speakOK()
          ? 'Turn it on in Settings → <b>Speak your answers</b> (it needs the internet: the browser’s own speech service turns your voice into text). Then come back: say a word, and Teacher Lin checks every tone.'
          : 'Firefox can’t do it yet; Chrome and Edge can. In one of those, Settings → <b>Speak your answers</b> turns it on. The other sets work everywhere.'}</div>`;
      const r = await card('Back to the sets ▸');
      return r.quit ? r : { wait: true };
    }
    say('say');
    const words = shuffle(SAY.slice()).slice(0, 8);
    return series(words.map(w => () => sayOne(w)));
  }
  // one word to say, in the school's own typing box (school.js typeIt: speaking puts pinyin in it, tones and all, and its 🎤 and
  // speak.js's tone note come with it). A tone that's off isn't a pass: precheck stops it with a note (which syllable, which tone)
  // and counts a miss; the third time it lets the word through (still a miss), so nobody is stuck on one word.
  async function sayOne([c, py, en]) {
    const src = srcOf(c, py), chars = K.mode() === 'chars', syls = sylsOf(c, py);
    let toneMiss = 0;
    const visual = `<div class="tn-sayw">${chars ? K.rubyHTML(src, new Set(), { all: true, cls: 'tn-sayc' }) : `<span class="tn-syl">${esc(pyWord(py))}</span>`}`
      + `<span class="tn-en">${esc(en)}</span>${wordChart(syls, { w: 120, h: 60 })}</div>`;
    const pre = v => {
      const d = typeof SPEAK !== 'undefined' && SPEAK.toneDiff ? SPEAK.toneDiff(v, src) : null;
      if (!d || !d.found) return null;                       // (other syllables: the box's own miss)
      if (d.diffs.length) {
        toneMiss++;
        if (toneMiss >= 3) return null;
        return d.diffs.map(x => `${x.said} → ${x.want}: the ${ORD[x.tone]} tone ${DOES[x.tone]}`).join(' · ') + (toneMiss >= 2 ? ' · ?: hear it' : '');
      }
      if (d.unknown) return 'Typed letters carry no tones: say it (F4 or 🎤), or type the tone numbers (ni3 hao3).';
      return null;
    };
    const p = K.typeIt(`<div class="sc-q">Say it out loud<small>F4 or 🎤, then Enter · ?: hear it</small></div>`, visual, src, pyWord(py), { precheck: pre });
    try { const f = K.panel.foot.querySelector('span'); if (f) f.textContent = 'F4 or 🎤: say it · Enter: check · Tab: a hint · ?: hear it'; } catch (e) { /* */ }
    const r = await p;
    if (!r || r.quit) return r || { quit: true };
    return { ok: !!r.ok && !toneMiss };
  }

  // ------------------------------------------------------------ the list of sets, a set's end, the seal
  async function menu() {
    const st = S(), my = ++SEQ, P = K.open('Tones', `${doneN()} / ${SETS.length} sets${earPct() != null ? ` · tone ear ${earPct()}%` : ''}`);
    say('menu');
    const next = SETS.find(s => !st.stars[s.id] && !waitWhy(s));
    const rows = SETS.map((s, i) => {
      const stars = st.stars[s.id] || 0, why = waitWhy(s), sub = subOf(s);
      return `<button class="sc-lesson${s === next ? ' next' : ''}" data-i="${i}"><span class="n">${i + 1}</span><span class="t"><b>${esc(s.name)}${stars ? ' ✓' : ''}</b><span>${esc(why ? sub + ' · ' + why : (s === next ? 'Next: ' : '') + sub + (stars ? ' · again?' : ''))}</span></span>`
        + `<span class="st">${'★'.repeat(stars)}</span>${stars ? '<span class="stamp sc-zh" lang="zh-Hans">声</span>' : '<span style="width:28px"></span>'}</button>`;
    });
    const vn = voiceName(), pct = earPct();
    P.body.innerHTML = `<div class="sc-list">${rows.join('')}</div>`
      + `<div class="sc-today">${vn ? `🗣 Chinese voice: ${esc(vn)}` : '🎵 No Chinese voice here: the sets hum the tones instead. Settings → Voices can pick one (Edge and Chrome have online ones).'}`
      + `${pct != null ? ` · 👂 Tone ear: ${pct}% (your last ${st.ear.last.length} sounds)` : ''}${st.seal ? ' · 声 sealed' : ''}</div>`;
    P.foot.innerHTML = '<span>1–6, or click · Esc: back to Teacher Lin’s list</span><span></span>';
    const go = i => { if (SETS[i]) wakeIf(my, { pick: SETS[i].id }); };
    P.body.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => go(+b.dataset.i); });
    K.keys((e, inInput) => { if (inInput) return false; const m = /^(Digit|Numpad)([1-6])$/.exec(e.code); if (m) { go(+m[2] - 1); return true; } return false; });
    K.cur({ kind: 'menu', pick: v => wakeIf(my, v && SETS.some(s => s.id === v.pick) ? v : { pick: (next || SETS[0]).id }) });
    return K.wait();
  }
  async function finish(s, bad, n) {
    const st = S(), stars = bad <= 1 ? 3 : bad <= 3 ? 2 : 1, P = K.panel;
    st.stars[s.id] = Math.max(st.stars[s.id] || 0, stars);
    save();
    say('end');
    const pct = earPct();
    K.dots(0, 0);
    P.title.innerHTML = `${esc(enZ(s.name))}<small>Done!</small>`;
    P.body.innerHTML = `<div class="sc-q">${esc(s.name)} ✓<small>${bad ? `${bad} miss${bad > 1 ? 'es' : ''} out of ${n}` : `all ${n} right`}</small></div>`
      + `<div class="sc-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>`
      + `<div class="sc-note">${pct != null ? `Tone ear: ${pct}% of your last ${st.ear.last.length} sounds.` : ''} ${stars < 3 ? 'Every set replays: the more you hear them, the clearer they get.' : ''}</div>`;
    snd('learned');
    let r = await card('Back to the sets ▸');
    if (r.quit) return r;
    if (!st.seal && needed().every(x => st.stars[x.id])) {
      st.seal = true;
      const g = game(); if (g && g.state) g.state.coins = (g.state.coins || 0) + 40;
      save();
      say('all');
      P.title.innerHTML = 'Tones<small>Every set!</small>';
      P.body.innerHTML = '<div class="sc-q">Every set, done!<small>Teacher Lin’s seal for your ear</small></div>'
        + '<div class="tn-seal" lang="zh-Hans">声</div><div class="sc-note">«声» (shēng) is sound, and «声调» (shēng diào) is tone. 🪙 +40 coins</div>';
      snd('chest'); setTimeout(() => snd('fanfare'), 500);
      r = await card('Thank you! ▸');
      if (r.quit) return r;
    }
    return { ok: true };
  }
  async function run(kit) {
    K = kit;
    try { if (typeof VOICES !== 'undefined' && VOICES.ready) await VOICES.ready(900); } catch (e) { /* */ }
    for (let guard = 0; guard < 80; guard++) {
      const R = RUNo(); if (R) R.quit = false;
      const r = await menu();
      if (!r || r.quit || !r.pick) return 'menu';
      const s = SETS.find(x => x.id === r.pick); if (!s) return 'menu';
      let res = null;
      try { res = await s.run(); } catch (e) { console.error('[tones] ' + s.id, e); res = { quit: true }; }
      if (!res || res.quit || res.wait) continue;
      const n = s.id === 'four' ? 8 : s.id === 'changes' ? 9 : s.id === 'say' ? 8 : 10;
      await finish(s, res.bad || 0, n);
    }
    return 'menu';
  }

  // ------------------------------------------------------------ the row in Teacher Lin's list
  if (typeof SCHOOL !== 'undefined' && SCHOOL.extras && !SCHOOL.extras.some(x => x && x.id === 'tones')) {
    SCHOOL.extras.push({
      id: 'tones', key: 'T', lang: 'zh', label: 'Tones',
      sub: () => { const p = earPct(); return `Hear and say the four tones · ${doneN()} / ${SETS.length} sets${p != null ? ` · tone ear ${p}%` : ''}${S().seal ? ' · 声' : ''}`; },
      ok: () => true, run,
    });
  }

  // ------------------------------------------------------------ the look (the school's panel, plus the drawings)
  (function css() {
    if (typeof document === 'undefined' || document.getElementById('tn-css')) return;
    const s = document.createElement('style'); s.id = 'tn-css';
    s.textContent = `
      #sc-panel .tn-chart { display: block; overflow: visible; }
      #sc-panel .tn-chart .gl { stroke: rgba(43,34,53,.13); stroke-width: 1.5; }
      #sc-panel .tn-chart .gn { font: 700 10px Bahnschrift, "Segoe UI", sans-serif; fill: rgba(43,34,53,.45); }
      #sc-panel .tn-chart .c { fill: none; stroke: ${RED}; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
      #sc-panel .tn-chart .c.lt { stroke-width: 5; opacity: .8; }
      #sc-panel .tn-chart .ah { fill: ${RED}; }
      #sc-panel .tn-chart .run { fill: none; stroke: #ffd166; stroke-width: 3.5; stroke-linecap: round; stroke-dasharray: 14 120; stroke-dashoffset: 14; opacity: 0; }
      #sc-panel .tn-chart.anim .run { animation: tnrun var(--d, .5s) linear var(--dl, 0s) forwards; }
      @keyframes tnrun { 0% { stroke-dashoffset: 14; opacity: 1; } 92% { opacity: 1; } 100% { stroke-dashoffset: -100; opacity: 0; } }
      #sc-panel .tn-row { display: flex; gap: 12px; justify-content: center; align-items: center; flex-wrap: wrap; }
      #sc-panel .tn-mini { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 8px; background: #fff; border: 2px solid rgba(43,34,53,.14); border-radius: 12px; }
      #sc-panel .tn-mini b { font: 800 22px Bahnschrift, "Segoe UI", sans-serif; color: ${RED}; }
      #sc-panel .tn-mini span { font-size: 13px; opacity: .8; }
      #sc-panel .tn-arrow { font: 800 30px "Segoe UI", sans-serif; opacity: .5; }
      #sc-panel .tn-card { display: flex; gap: 24px; align-items: center; justify-content: center; flex-wrap: wrap; }
      #sc-panel .tn-big { background: #fff; border: 2px solid rgba(43,34,53,.14); border-radius: 14px; padding: 6px; }
      #sc-panel .tn-info { text-align: left; max-width: 340px; display: flex; flex-direction: column; gap: 4px; }
      #sc-panel .tn-ord { font: 800 15px Bahnschrift, "Segoe UI", sans-serif; text-transform: uppercase; letter-spacing: .05em; opacity: .7; }
      #sc-panel .tn-ord small { font-size: 13px; letter-spacing: .12em; margin-left: 6px; opacity: .8; }
      #sc-panel .tn-syl { font: 800 58px Bahnschrift, "Segoe UI", sans-serif; color: ${RED}; line-height: 1; }
      #sc-panel .tn-word { font-size: 18px; display: flex; align-items: center; gap: 8px; }
      #sc-panel .tn-hz { font-size: 34px; }
      #sc-panel .tn-btns { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
      #sc-panel .tn-small { font: 600 12.5px "Segoe UI", sans-serif; opacity: .7; margin-top: 4px; }
      #sc-panel .tn-hear { display: flex; align-items: center; gap: 16px; justify-content: center; }
      #sc-panel .tn-play { width: 64px; height: 64px; border-radius: 50%; border: 3px solid ${INK}; background: #fff; font-size: 28px; cursor: pointer; box-shadow: 0 4px 0 rgba(43,34,53,.18); }
      #sc-panel .tn-play:hover { background: #fff3c4; }
      #sc-panel .tn-shown { font: 800 34px Bahnschrift, "Segoe UI", sans-serif; display: inline-flex; align-items: baseline; gap: 10px; }
      #sc-panel .tn-bare { color: ${INK}; letter-spacing: .02em; }
      #sc-panel .tn-en { font: italic 600 16px "Segoe UI", sans-serif; opacity: .75; }
      #sc-panel .tn-opt { display: inline-flex; align-items: center; gap: 8px; text-align: left; }
      #sc-panel .tn-opt b { font: 800 18px Bahnschrift, "Segoe UI", sans-serif; display: block; }
      #sc-panel .tn-opt small { display: block; font: 600 12px "Segoe UI", sans-serif; opacity: .7; }
      #sc-panel .sc-opt small { display: block; font: 600 12px "Segoe UI", sans-serif; opacity: .7; }
      #sc-panel .tn-mw { display: inline-flex; align-items: center; gap: 10px; text-align: left; }
      #sc-panel .tn-mw b { font-size: 46px; line-height: 1.1; display: block; }
      #sc-panel .tn-mw .sc-read { font-size: 22px; display: block; }
      #sc-panel .tn-pair { display: flex; gap: 12px; justify-content: center; }
      #sc-panel .tn-exs { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
      #sc-panel .tn-ex { display: inline-flex; align-items: baseline; gap: 6px; padding: 4px 12px; background: #f3eadb; border-radius: 12px; font-size: 16px; }
      #sc-panel .tn-ex b { font-size: 26px; font-weight: 400; } #sc-panel .tn-ex .sc-read { font-size: 22px; } #sc-panel .tn-wr { opacity: .6; text-decoration: line-through; text-decoration-color: rgba(200,50,42,.5); }
      #sc-panel .tn-pat { font: 800 14px Bahnschrift, "Segoe UI", sans-serif; background: ${INK}; color: ${PAPER}; border-radius: 8px; padding: 1px 8px; margin-left: 6px; }
      #sc-panel .tn-sayw { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      #sc-panel .tn-sayw .tn-sayc { font-size: 46px; line-height: 2; }
      #sc-panel .tn-sayw .tn-sayc ruby rt { font: 700 17px "Segoe UI", sans-serif; color: ${RED}; }
      #sc-panel .tn-seal { margin: 6px auto; display: grid; place-items: center; width: 112px; height: 112px; background: ${RED}; color: ${PAPER}; border-radius: 10px; transform: rotate(-6deg);
        font: 400 78px "KaiTi", "STKaiti", "Kaiti SC", "Microsoft YaHei", serif; box-shadow: inset 0 0 0 6px ${RED}, inset 0 0 0 9px ${PAPER}; animation: scpop .5s ease-out; }`;
    document.head.appendChild(s);
  })();

  // ------------------------------------------------------------ the check: every reading against the dictionary, every notation string
  function check() {
    const out = [];
    if (typeof CJK === 'undefined') return ['CJK is missing'];
    const val = (where, src) => { try { const p = CJK.validate(src, 'zh'); if (p.length) out.push({ where, src, problems: p }); } catch (e) { out.push({ where, src, problems: [String(e)] }); } };
    for (const [k, [src]] of Object.entries(LT)) val('line ' + k, src);
    // (a headword's reading has to be one of the dictionary's; a word that isn't one, each character's: a reading the dictionary
    // gives that character somewhere, 星 xīng in 星期)
    let heads = null, chars = null;
    try {
      const p = typeof DICT !== 'undefined' && DICT.pack ? DICT.pack('zh') : null;
      if (p && p.entries) {
        heads = new Map(); chars = new Map();
        const add = (M, k, v) => { let a = M.get(k); if (!a) M.set(k, a = new Set()); a.add(v); };
        for (const e of p.entries.values()) {
          if (!e || !e.ch) continue;
          const py = String(e.py || '').toLowerCase(), cs = [...e.ch], sy = py.split(' ');
          add(heads, e.ch, py);
          if (cs.length === sy.length) cs.forEach((c, k) => add(chars, c, sy[k]));
        }
      }
    } catch (e) { heads = null; }
    if (!heads) out.push({ where: 'dictionary', problems: ['the zh pack could not be read'] });
    const word = (where, c, py) => {
      val(where, srcOf(c, py));
      if (!heads) return;
      const have = heads.get(c), want = String(py).toLowerCase();
      if (have) { if (!have.has(want)) out.push({ where, src: srcOf(c, py), problems: [`the dictionary reads it ${[...have].join(' / ')}`] }); return; }
      const cs = [...c], sy = want.split(' ');
      cs.forEach((ch, k) => { const r = chars.get(ch); if (!r || !r.has(sy[k])) out.push({ where, src: srcOf(c, py), problems: [`${ch} ${sy[k]}: the dictionary reads ${ch} ${r ? [...r].join(' / ') : '(nowhere)'}`] }); });
    };
    MA.forEach(m => word('set 1', m.c, m.py));
    ONE.forEach(([c, py]) => word('set 2', c, py));
    PAIRS.forEach(([c, py]) => word('set 3', c, py));
    MINI.forEach(p => p.forEach(([c, py]) => word('set 4', c, py)));
    for (const g of Object.values(CHANGE)) g.forEach(([c, py]) => word('set 5', c, py));
    SAY.forEach(([c, py]) => word('set 6', c, py));
    // (the data's own rules: one tone per syllable, the sets' tones, the icons)
    ONE.forEach(([c, py, , ic]) => { if ([...c].length !== 1 || !tonesOf(py)[0]) out.push({ where: 'set 2', src: c, problems: ['one syllable with a tone'] }); if (ic && typeof ICONS !== 'undefined' && !ICONS.keys.includes(ic)) out.push({ where: 'icon', src: c, problems: ['no icon ' + ic] }); });
    MINI.forEach(p => { const [a, b] = p; if (bare(a[1]) !== bare(b[1]) || a[1] === b[1]) out.push({ where: 'set 4', src: a[0] + b[0], problems: ['not a minimal pair'] }); p.forEach(x => { if (x[3] && typeof ICONS !== 'undefined' && !ICONS.keys.includes(x[3])) out.push({ where: 'icon', src: x[0], problems: ['no icon ' + x[3]] }); }); });
    PAIRS.forEach(([c, py]) => { const t = tonesOf(py); if (t.length !== 2 || !t[0] || (t[0] === 3 && t[1] === 3) || /[一不]/.test(c)) out.push({ where: 'set 3', src: c, problems: ['two syllables, no 3 + 3, no 一 / 不'] }); });
    return out;
  }

  return {
    run, SETS, get state() { return S(); },
    _: { T, S, check, spoken, chart, hum, play, voiceOn, voiceName, speakOn, speakOK, needed, earPct, MA, ONE, PAIRS, MINI, CHANGE, SAY, LT, SHAPE,
      plan: () => SETS.map(s => ({ id: s.id, needs: s.needs || null, wait: waitWhy(s), stars: S().stars[s.id] || 0 })), get kit() { return K; } },
  };
})();
