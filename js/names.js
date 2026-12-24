'use strict';
// Names in two scripts (DESIGN.md 21.42). The playtest in Chinese, 2026-12-23: «Bruno's name shows in Chinese but he calls
// himself Bruno… the same issue pops up when Bruno talks about Alba or anyone else we have to meet since their Chinese name is
// different. We need to figure out a system for this.» And: «signs don't show an English translation, like for towns. Chances
// are the names have some type of meaning… just give that at least.»
// In zh / ja every person and place has a name in the language (CJK.md's names tables). Most people's are sound-names:
// characters (zh) or katakana (ja) picked for how they sound, 布鲁诺 Bù lǔ nuò = Bruno. Most places' are meaning-names:
// 磨坊镇 Mò fáng zhèn = Molinar, "Mill Town". The system:
//  • a speaker's nameplate shows the name as written and its English small after it: 布鲁诺 Bruno (ui.js drawLine)
//  • hovering a nameplate, or a name inside a line of the language (cjk.js html), shows how the name is built: a sound-name's
//    characters and their sounds, a meaning-name's parts and what they mean
//  • the first time a name shows up, a name card says what it is and how it's built (only the first three sound-names get one:
//    by then you know how they work; every name with a meaning gets one)
//  • a sign with a place name shows the name's English and meaning without asking (signs.js); the road posts and the town
//    boards paint the English name small under it (world3d.js, molinar.js, lake.js); a chapter card adds the name as written
// es / pt / de: nothing changes (the names are written the same in English).
//
// One global, NAMEBOOK (loads after cjk.js and dict, before the world's files and story.js, which add their names; everything that
// calls it checks typeof NAMEBOOK first; not NAMES, which many files use for their own tables):
//   NAMEBOOK.add(list)            [[en, zh, ja, o]]: zh / ja in the notation (null: none in that language); o, all optional:
//                              { p: a place, z / j: { m: what it means, p: [[notation, gloss]] } for zh / ja (a gloss '~Rosa':
//                              that part is the sound of "Rosa"), ze / je: the English to show in zh / ja ('Grandma Rosa'),
//                              n: a Japanese name in katakana, i: 0 (also an everyday word, 小雨 "light rain": no hover in lines) }
//                              The first one added under a name wins (this file's list before story.js's sound-names).
//   NAMEBOOK.addMap(map)          { Latin: { zh, ja } } (a module's NAME_CJ), as sound-names
//   NAMEBOOK.find(text, l)        the entry for a name as shown or written (the notation, characters, pinyin / rōmaji), or null
//   NAMEBOOK.en(text, l)          its English for l ('' if none)
//   NAMEBOOK.tip(text, l)         one line on how it's built, for a tooltip ('' if it isn't a name)
//   NAMEBOOK.plate(name, l)       a nameplate's HTML (the name, its English, the tooltip), or null for "draw it as before"
//   NAMEBOOK.sub(en, l)           the English to paint under a place's name on a board: 'Molinar · Mill Town' ('' outside zh / ja)
//   NAMEBOOK.meet(text, l)        the name card, the first time (the save remembers) → true if it showed
//   NAMEBOOK.see(line)            ui.js: a line's nameplate and the names in it, once it's out
//   NAMEBOOK.met(ens), card(en)   a scene introduces names itself (Bruno on the road): met without a card / show one now
//   NAMEBOOK.setMimo()            Mimo's own entry, again: the sound-name 米莫 / ミモ, or the name in the language you gave it
//                              (js/mimoname.js, CJK.mimoSrc; a game loading, a new name). mimoCard(l): its card, now
//   NAMEBOOK.init(game)

const NAMEBOOK = (() => {
  const lang = () => (typeof UI !== 'undefined' && UI.lang) || 'es';
  const cjOn = l => typeof CJK !== 'undefined' && CJK.isCJK(l);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s == null ? '' : s).normalize('NFKC').replace(/[\s·・\-‐«»「」『』“”"]+/g, '').toLowerCase();
  const NOTE = /\[([^\]|]+)\|([^\]]+)\]/g, HAS_NOTE = /\[[^\]|]+\|[^\]]+\]/;
  const alike = (a, b) => norm(String(a || '').replace(/^the /i, '')) === norm(String(b || '').replace(/^the /i, ''));     // ('Mirror Lake' is 'the Mirror Lake')
  const KATA = /^[\u30a0-\u30ff\s]+$/;
  let G = null, busy = false;
  // (busy: NAMEBOOK asks CJK for readings, and CJK's html asks it for a name's tooltip; while it's working, CJK gets none)
  const quiet = fn => { if (busy) return null; busy = true; try { return fn(); } catch (e) { return null; } finally { busy = false; } };

  // ------------------------------------------------------------ titles (a name's other part: 奶奶 grandma, さん Ms. / Mr.)
  const TITLE = {
    zh: { 奶奶: 'grandma', 爷爷: 'grandpa', 老师: 'teacher', 阿姨: 'auntie', 大爷: 'grandpa (for an older man)', 叔叔: 'uncle', 师父: 'master (of a craft)',
      妈妈: 'mom', 爸爸: 'dad', 大夫: 'doctor', 村长: 'village head', 老: 'old: a friendly way to call an older person',
      小: 'young: a friendly way to call a younger person', 阿: 'a friendly way to start a name', 哥: 'big brother', 姐: 'big sister' },
    ja: { さん: 'polite, like Mr. or Ms.', 先生: 'teacher', おばあちゃん: 'grandma', おじいちゃん: 'grandpa', じいちゃん: 'grandpa', ちゃん: 'a cute way to say a name',
      くん: 'a friendly way to say a younger person’s name' },
  };

  // ------------------------------------------------------------ the names with a meaning (CJK.md's names tables)
  // (people with sound-names come from story.js's SPEAKER_CJ and the modules' NAME_CJ maps; these are the places, the story's
  // words, and the people whose name in the language means something or carries a title)
  const T = [
    // places
    ['Alba', '[阿尔巴|Ā ěr bā]', 'アルバ', { p: 1 }],
    ['Molinar', '[磨坊镇|Mò fáng zhèn]', 'モリナール', { p: 1, z: { m: 'Mill Town', p: [['[磨坊|mò fáng]', 'mill'], ['[镇|zhèn]', 'town']] } }],
    ['Remanso', '[静水村|Jìng shuǐ cūn]', 'レマンソ', { p: 1, z: { m: 'Still Water Village', p: [['[静|jìng]', 'still, quiet'], ['[水|shuǐ]', 'water'], ['[村|cūn]', 'village']] } }],
    ['the Mirror Lake', '[镜湖|Jìng hú]', '[鏡湖|かがみこ]', { p: 1, z: { m: 'Mirror Lake', p: [['[镜|jìng]', 'mirror'], ['[湖|hú]', 'lake']] }, j: { m: 'Mirror Lake', p: [['[鏡|かがみ]', 'mirror'], ['[湖|こ]', 'lake']] } }],
    ['the Old Quarter', '[老城区|lǎo chéng qū]', '[旧市街|きゅうしがい]', { p: 1, z: { m: 'the old part of town', p: [['[老|lǎo]', 'old'], ['[城区|chéng qū]', 'part of a city']] }, j: { m: 'the old town', p: [['[旧|きゅう]', 'old'], ['[市街|しがい]', 'streets of a town']] } }],
    ['the Quarry Caves', '[采石场|cǎi shí chǎng] [洞穴|dòng xué]', '[採石場|さいせきじょう] の [洞窟|どうくつ]', { p: 1, z: { m: 'the quarry caves', p: [['[采石场|cǎi shí chǎng]', 'quarry'], ['[洞穴|dòng xué]', 'caves']] }, j: { m: 'the caves of the quarry', p: [['[採石場|さいせきじょう]', 'quarry'], ['の', 'of'], ['[洞窟|どうくつ]', 'caves']] } }],
    ['the Bloom Gardens', '[花园谷|Huā yuán gǔ]', '[花園|はなぞの]', { p: 1, z: { m: 'Garden Valley', p: [['[花园|huā yuán]', 'garden'], ['[谷|gǔ]', 'valley']] }, j: { m: 'flower garden', p: [['[花|はな]', 'flower'], ['[園|その]', 'garden']] } }],
    ['the Frost Peaks', '[霜峰|Shuāng fēng]', '[霜|しも] の [峰|みね]', { p: 1, z: { m: 'Frost Peaks', p: [['[霜|shuāng]', 'frost'], ['[峰|fēng]', 'peak']] }, j: { m: 'the peaks of frost', p: [['[霜|しも]', 'frost'], ['の', 'of'], ['[峰|みね]', 'peak']] } }],
    ['Escarcha', '[霜村|Shuāng cūn]', 'エスカルチャ', { p: 1, z: { m: 'Frost Village', p: [['[霜|shuāng]', 'frost'], ['[村|cūn]', 'village']] } }],
    ['the Ice Clock Tower', '[冰钟楼|Bīng zhōng lóu]', '[氷|こおり] の [時計塔|とけいとう]', { p: 1, z: { m: 'Ice Clock Tower', p: [['[冰|bīng]', 'ice'], ['[钟楼|zhōng lóu]', 'clock tower']] }, j: { m: 'the clock tower of ice', p: [['[氷|こおり]', 'ice'], ['の', 'of'], ['[時計塔|とけいとう]', 'clock tower']] } }],
    ['Port Brisa', '[微风港|Wēi fēng gǎng]', 'ブリサ [港|こう]', { p: 1, z: { m: 'Breeze Port', p: [['[微风|wēi fēng]', 'breeze'], ['[港|gǎng]', 'port']] }, j: { m: 'Brisa Port', p: [['ブリサ', '~Brisa'], ['[港|こう]', 'port']] } }],
    ['the Sunken Ruins', '[遗迹|yí jì]', '[遺跡|いせき]', { p: 1, z: { m: 'the ruins', p: [['[遗迹|yí jì]', 'ruins']] }, j: { m: 'the ruins', p: [['[遺跡|いせき]', 'ruins']] } }],
    ['Candil', '[灯村|Dēng cūn]', 'カンディル', { p: 1, z: { m: 'Lamp Village', p: [['[灯|dēng]', 'lamp'], ['[村|cūn]', 'village']] } }],
    ['Meridiana', '[正午城|Zhèng wǔ chéng]', 'メリディアナ', { p: 1, z: { m: 'Noon City', p: [['[正午|zhèng wǔ]', 'noon'], ['[城|chéng]', 'city']] } }],
    ['Vespera', '[晚霞镇|Wǎn xiá zhèn]', 'ベスペラ', { p: 1, z: { m: 'Sunset Glow Town', p: [['[晚霞|wǎn xiá]', 'the glow at sunset'], ['[镇|zhèn]', 'town']] } }],
    ['the Great Mill', '[大磨坊|Dà mò fáng]', '[大風車|だいふうしゃ]', { p: 1, z: { m: 'the Great Mill', p: [['[大|dà]', 'great'], ['[磨坊|mò fáng]', 'mill']] }, j: { m: 'the Great Windmill', p: [['[大|だい]', 'great'], ['[風車|ふうしゃ]', 'windmill']] } }],
    ['the bell tower', '[钟楼|zhōng lóu]', '[鐘|かね] の [塔|とう]', { p: 1, z: { m: 'bell tower', p: [['[钟|zhōng]', 'bell'], ['[楼|lóu]', 'tall building']] }, j: { m: 'the tower of the bell', p: [['[鐘|かね]', 'bell'], ['の', 'of'], ['[塔|とう]', 'tower']] } }],
    ['the old tower', '[古塔|gǔ tǎ]', null, { p: 1, z: { m: 'the old tower', p: [['[古|gǔ]', 'ancient'], ['[塔|tǎ]', 'tower']] } }],
    // the story's words
    ['the Hush', '[寂静|Jì jìng]', '[静寂|せいじゃく]', { z: { m: 'silence', p: [['[寂|jì]', 'still, lonely'], ['[静|jìng]', 'quiet']] }, j: { m: 'silence', p: [['[静|せい]', 'quiet'], ['[寂|じゃく]', 'still, lonely']] } }],
    ['Hushlings', '[小默默|xiǎo mò mò]', 'だまりっこ', { z: { m: 'little silent ones', p: [['[小|xiǎo]', 'little'], ['[默默|mò mò]', 'silent, without a word']] }, j: { m: 'little quiet ones', p: [['だまり', 'going quiet (damaru: to fall silent)'], ['っこ', 'little one']] } }],
    ['the big Hushling', '[大默默|dà mò mò]', '[大|おお]だまりっこ', { z: { m: 'the big silent one', p: [['[大|dà]', 'big'], ['[默默|mò mò]', 'silent']] }, j: { m: 'the big quiet one', p: [['[大|おお]', 'big'], ['だまりっこ', 'Hushling']] } }],
    // people whose name means something or has a title
    ['Doña Rosa', '[罗莎|Luó shā] [奶奶|nǎi nai]', 'ロサ さん', { ze: 'Grandma Rosa', je: 'Rosa-san' }],
    ['Teacher Lin', '[林|Lín] [老师|lǎo shī]', null, { z: { m: 'Teacher Lin', p: [['[林|lín]', 'a family name; it means woods (two trees)'], ['[老师|lǎo shī]', 'teacher']] } }],
    ['Mori-sensei', null, '[森|もり] [先生|せんせい]', { je: 'Mori-sensei', j: { m: 'Teacher Mori', p: [['[森|もり]', 'a family name; it means forest (three trees)'], ['[先生|せんせい]', 'teacher']] } }],
    ['Grandma Mei', '[梅|Méi] [奶奶|nǎi nai]', 'メイ おばあちゃん', { z: { p: [['[梅|méi]', 'her name; it means plum blossom'], ['[奶奶|nǎi nai]', 'grandma']] } }],
    ['Master Mei', '[梅|Méi] [师父|shī fu]', null, { z: { p: [['[梅|méi]', 'her name; it means plum blossom'], ['[师父|shī fu]', 'master (of a craft)']] } }],
    ['Grandpa Chen', '[陈|Chén] [爷爷|yé ye]', null, {}],
    ['Grandpa Hu', '[胡|Hú] [爷爷|yé ye]', null, {}],
    ['Lao Hu', '[老|Lǎo] [胡|Hú]', null, {}],
    ['Longlong', '[龙龙|Lóng long]', null, { z: { m: 'little dragon', p: [['[龙龙|lóng long]', 'dragon, said twice: a pet name']] } }],
    ['Longlong’s mom', '[龙龙|Lóng long] [妈妈|mā ma]', null, {}],
    ['Longlong’s dad', '[龙龙|Lóng long] [爸爸|bà ba]', null, {}],
    ['Auntie Liu', '[刘|Liú] [阿姨|ā yí]', null, {}],
    ['Xiao Zhou', '[小|Xiǎo] [周|Zhōu]', null, {}],
    ['Grandma He', '[何|Hé] [奶奶|nǎi nai]', null, {}],
    ['Lao Gao', '[老|Lǎo] [高|Gāo]', null, {}],
    ['Lao Zhang', '[老|Lǎo] [张|Zhāng]', null, {}],
    ['Auntie Li', '[李|Lǐ] [阿姨|ā yí]', null, {}],
    ['Auntie Zhao', '[赵|Zhào] [阿姨|ā yí]', null, {}],
    ['Auntie Ma', '[马|Mǎ] [阿姨|ā yí]', null, {}],
    ['Grandpa Qian', '[钱|Qián] [大爷|dà ye]', null, {}],
    ['Grandpa Sun', '[孙|Sūn] [大爷|dà ye]', null, {}],
    ['Grandpa Feng', '[冯|Féng] [大爷|dà ye]', null, {}],
    ['Dapeng', '[大鹏|Dà péng]', null, { z: { m: 'great roc', p: [['[大|dà]', 'great'], ['[鹏|péng]', 'roc, a giant bird of legend']] } }],
    ['A-Jie', '[阿|Ā] [杰|Jié]', null, { z: { p: [['[阿|ā]', 'a friendly way to start a name'], ['[杰|jié]', 'his name; it means outstanding']] } }],
    ['Tiezhu', '[铁柱|Tiě zhù]', null, { z: { m: 'iron pillar', p: [['[铁|tiě]', 'iron'], ['[柱|zhù]', 'pillar']] } }],
    ['Xiaoyu', '[小雨|Xiǎo yǔ]', null, { i: 0, z: { m: 'light rain', p: [['[小|xiǎo]', 'little'], ['[雨|yǔ]', 'rain']] } }],
    ['Juzi', '[橘子|Jú zi]', null, { i: 0, z: { m: 'tangerine', p: [['[橘子|jú zi]', 'tangerine']] } }],
    ['Doudou', '[豆豆|Dòu dou]', null, { i: 0, z: { m: 'little bean', p: [['[豆豆|dòu dou]', 'bean, said twice: a pet name']] } }],
    ['Xiaogang', '[小刚|Xiǎo gāng]', null, { z: { p: [['[小|xiǎo]', 'young: a friendly way to start a name'], ['[刚|gāng]', 'his name; it means strong']] } }],
    ['Wangcai', '[旺财|Wàng cái]', null, { z: { m: 'lucky: a classic dog’s name', p: [['[旺|wàng]', 'thriving'], ['[财|cái]', 'riches']] } }],
    ['Xiaoxiao', '[晓晓|Xiǎo xiao]', null, { z: { m: 'dawn, said twice: a pet name', p: [['[晓晓|xiǎo xiao]', 'dawn, said twice']] } }],
    ['A-Wen', '[阿|Ā] [文|Wén]', null, { z: { p: [['[阿|ā]', 'a friendly way to start a name'], ['[文|wén]', 'his name; it means writing']] } }],
    ['Yuki', '[小雪|Xiǎo xuě]', 'ユキ', { n: 1, z: { m: 'light snow', p: [['[小|xiǎo]', 'little'], ['[雪|xuě]', 'snow']] }, j: { m: 'snow' } }],
    ['Wei', '[魏|Wèi]', 'ウェイ', { z: { m: 'a Chinese family name', p: [['[魏|wèi]', 'a family name']] } }],
    ['the Great Worm', '[大沙虫|dà shā chóng]', '[大|おお]ミミズ', { z: { m: 'the big sand worm', p: [['[大|dà]', 'big'], ['[沙|shā]', 'sand'], ['[虫|chóng]', 'worm, bug']] }, j: { m: 'the big earthworm', p: [['[大|おお]', 'big'], ['ミミズ', 'earthworm']] } }],
    // ja: Japanese names, written in katakana so they're easy to read
    ['Yoshie-san', null, 'ヨシエ さん', { n: 1 }], ['Kenta', null, 'ケンタ', { n: 1 }], ['Haru-san', null, 'ハル さん', { n: 1 }],
    ['Masa', null, 'マサ', { n: 1 }], ['Shō', null, 'ショウ', { n: 1 }], ['Kai', null, 'カイ', { n: 1, j: { m: 'the sea' } }], ['Gen-san', null, 'ゲン さん', { n: 1 }],
    ['Gorō-san', null, 'ゴロウ さん', { n: 1 }], ['Sachiko', null, 'サチコ', { n: 1 }], ['Mitsuko', null, 'ミツコ', { n: 1 }], ['Fumi-san', null, 'フミ さん', { n: 1 }],
    ['Yui', null, 'ユイ', { n: 1 }], ['Mikan', null, 'ミカン', { i: 0, j: { m: 'mandarin orange', p: [['ミカン', 'mandarin orange']] } }], ['Sōta', null, 'ソウタ', { n: 1 }],
    ['Jirō', null, 'ジロウ', { n: 1 }], ['Saburō', null, 'サブロウ', { n: 1 }], ['Heikichi', null, 'ヘイキチ', { n: 1 }], ['Ryō', null, 'リョウ', { n: 1 }], ['Pochi', null, 'ポチ', { n: 1, j: { m: 'a classic dog’s name' } }],
    ['Aoi', null, 'アオイ', { n: 1 }], ['Yūki', null, 'ユウキ', { n: 1 }],
    ['Otoha', null, 'オトハ', { n: 1, j: { m: 'sound and feather' } }], ['Susumu', null, 'ススム', { n: 1, j: { m: 'to go forward' } }], ['Natsu', null, 'ナツ', { n: 1, j: { m: 'summer' } }],
    ['Tetsu-san', null, 'テツ さん', { n: 1, j: { m: 'iron' } }], ['Shige-san', null, 'シゲ さん', { n: 1 }],
  ];

  // ------------------------------------------------------------ the list and its index
  const LIST = [], BY_EN = new Map();
  const IDX = { zh: null, ja: null };           // (built on first use: key → entry; keys: the characters and the pinyin / rōmaji)
  function add(list) {
    for (const r of list || []) {
      if (!r || !r[0] || BY_EN.has(r[0])) continue;
      const e = { en: r[0], zh: r[1] || null, ja: r[2] || null, o: r[3] || {} };
      LIST.push(e); BY_EN.set(e.en, e);
    }
    IDX.zh = IDX.ja = null; SYN.zh.clear(); SYN.ja.clear();
  }
  const addMap = map => add(Object.entries(map || {}).map(([en, v]) => [en, v && v.zh, v && v.ja]));
  const keysOf = (src, l) => quiet(() => [norm(CJK.chars(src, { lang: l, register: false, cap: false })), norm(CJK.roman(src, { lang: l, register: false, cap: false }))]) || [];
  function index(l) {
    if (IDX[l]) return IDX[l];
    if (busy || typeof CJK === 'undefined') return new Map();
    const m = new Map();
    for (const e of LIST) { const s = e[l]; if (!s) continue; for (const k of keysOf(s, l)) if (k && !m.has(k)) m.set(k, e); }
    return (IDX[l] = m);
  }
  function find(text, l) {
    l = l || lang();
    if (!cjOn(l) || text == null || text === '') return null;
    const s = String(text).replace(/[←→↑↓✕♥]/g, ' ').trim(), k = HAS_NOTE.test(s) ? (keysOf(s, l)[0] || '') : norm(s);      // (a sign's arrows aren't the name)
    return (k && (index(l).get(k) || titled(k, l))) || null;
  }
  // A name with a title that isn't in the list as a whole: a name that is, and a title after it (安帕罗奶奶 = Grandma Amparo,
  // ティナ さん = Tina-san), worked out once and kept. (Every house's grandma and grandpa, the corner store's auntie…)
  const TITLED = { zh: [['[奶奶|nǎi nai]', 'Grandma ', ''], ['[爷爷|yé ye]', 'Grandpa ', ''], ['[阿姨|ā yí]', 'Auntie ', ''], ['[老师|lǎo shī]', 'Teacher ', ''],
    ['[大爷|dà ye]', 'Grandpa ', ''], ['[叔叔|shū shu]', 'Uncle ', ''], ['[师父|shī fu]', 'Master ', ''], ['[妈妈|mā ma]', '', '’s mom'], ['[爸爸|bà ba]', '', '’s dad']],
    ja: [['さん', '', '-san'], ['[先生|せんせい]', '', '-sensei'], ['おばあちゃん', 'Grandma ', ''], ['おじいちゃん', 'Grandpa ', ''], ['ちゃん', '', '-chan'], ['くん', '', '-kun']] };
  const SYN = { zh: new Map(), ja: new Map() }, TKEYS = { zh: null, ja: null };
  function titled(k, l) {
    if (busy) return null;
    if (SYN[l].has(k)) return SYN[l].get(k);
    if (!TKEYS[l]) TKEYS[l] = TITLED[l].map(([t, pre, post]) => ({ t, pre, post, keys: keysOf(t, l) })).filter(x => x.keys.length);
    let out = null;
    for (const x of TKEYS[l]) {
      for (const tk of x.keys) {
        if (!tk || k.length <= tk.length || !k.endsWith(tk)) continue;
        const base = index(l).get(k.slice(0, -tk.length));
        if (base && base[l] && tokens(base[l]).length === 1) { out = { en: x.pre + base.en + x.post, [l]: base[l] + ' ' + x.t, o: {} }; break; }
      }
      if (out) break;
    }
    SYN[l].set(k, out);
    return out;
  }
  const opt = (e, l) => (l === 'zh' ? e.o.z : e.o.j) || null;
  const enFor = (e, l) => (l === 'zh' ? e.o.ze : e.o.je) || e.en;
  // (a name with its parts written out: 'meaning'; two words or more, a name and a title: 'titled'; ja: a Japanese name in katakana,
  // 'native', or a name from another language spelled in katakana, 'kana'; zh: a 'sound'-name)
  const kindOf = (e, l) => {
    const x = opt(e, l), src = e[l] || '';
    if (x && x.p) return 'meaning';
    if (tokens(src).length > 1) return 'titled';
    if (l === 'ja') return e.o.n ? 'native' : KATA.test(src) ? 'kana' : 'meaning';
    return 'sound';
  };
  // (the notation's words: spaces split them, except inside [字|zì zì])
  const tokens = src => String(src || '').match(/(?:[^\s[\]]*\[[^\]]*\])+[^\s[\]]*|\S+/g) || [];

  // ------------------------------------------------------------ how a name is built
  // → { src, en, kind, means, place, parts: [{ t, r, g }] } (t: as written in the mode, r: its reading in character mode, g: what it
  // means or sounds like), or null
  function build(e, l) {
    const src = e[l]; if (!src) return null;
    return quiet(() => {
      const chars = CJK.mode(l) === 'chars', x = opt(e, l) || {}, kind = kindOf(e, l);
      const said = s => ({ t: chars ? CJK.chars(s, { lang: l, register: false, cap: false }) : CJK.roman(s, { lang: l, register: false, cap: false }), r: chars ? CJK.roman(s, { lang: l, register: false, cap: false }) : '' });
      const part = (s, g) => Object.assign(said(s), { g: g && g[0] === '~' ? `sounds like “${g.slice(1)}”` : g || '' });
      let parts = [];
      if (x.p) parts = x.p.map(([s, g]) => part(s, g));
      else if (kind === 'sound' && l === 'zh' && chars) {
        // (each character with its syllable: 布 bù · 鲁 lǔ · 诺 nuò)
        for (const m of String(src).matchAll(NOTE)) {
          const cs = [...m[1]], ys = m[2].trim().split(/\s+/);
          if (cs.length === ys.length) cs.forEach((c, i) => parts.push({ t: c, r: ys[i].toLowerCase(), g: '' }));
          else parts.push({ t: m[1], r: m[2].toLowerCase(), g: '' });
        }
      } else if (kind === 'titled') {
        // (a name and a title, worked out: 罗莎 sounds like "Rosa" + 奶奶 grandma; 刘 a family name + 阿姨 auntie)
        const toks = tokens(src);
        parts = toks.map(tk => {
          const base = tk.replace(NOTE, '$1'), ti = TITLE[l][base];
          if (ti) return part(tk, ti);
          const own = findRaw(base, l);
          if (own && own !== e) return part(tk, kindOf(own, l) === 'sound' || kindOf(own, l) === 'kana' ? '~' + enFor(own, l) : enFor(own, l));
          if (l === 'zh' && [...base].length === 1) return part(tk, 'a family name');
          if (l === 'ja' && KATA.test(base)) return part(tk, e.o.n ? 'a Japanese name' : '~' + enFor(e, l).replace(/^(Grandma|Grandpa|Auntie|Teacher|Master) |-san$|-sensei$/g, ''));
          return part(tk, '');
        });
      }
      return { src, en: enFor(e, l), kind, means: x.m || '', place: !!e.o.p, parts, chars };
    });
  }
  const findRaw = (text, l) => index(l).get(norm(text)) || null;
  // the one line under a hover: «Bruno · a sound-name: 布 bù · 鲁 lǔ · 诺 nuò», «Molinar · 磨坊 mill + 镇 town: “Mill Town”»
  const TIPS = { zh: new Map(), ja: new Map() };
  function tipOfEntry(e, l) {
    const key = e.en + '|' + (typeof CJK !== 'undefined' ? CJK.mode(l) : '');
    if (TIPS[l].has(key)) return TIPS[l].get(key);
    const b = build(e, l); if (!b) return '';
    const ps = b.parts.map(p => (b.chars && p.r ? `${p.t} ${p.r}` : p.t) + (p.g ? ` ${p.g}` : ''));
    const t = b.kind === 'sound' ? `${b.en} · a sound-name` + (ps.length ? `: ${ps.join(' · ')}` : '')
      : b.kind === 'kana' ? `${b.en} · a name in katakana, by its sound`
      : b.kind === 'native' ? `${b.en} · a Japanese name` + (b.means ? `: “${b.means}”` : '')
      : `${b.en} · ` + ps.join(' + ') + (b.means && !alike(b.means, b.en) ? `: “${b.means}”` : '');
    TIPS[l].set(key, t);
    return t;
  }
  const tip = (text, l) => { l = l || lang(); const e = find(text, l); return e ? tipOfEntry(e, l) : ''; };
  // (cjk.js: a word inside a line of the language that's a name gets this as its hover, unless it's an everyday word too)
  function tipOf(word, l) {
    if (busy || !word) return '';
    const e = find(word, l);
    return e && e.o.i !== 0 ? tipOfEntry(e, l) : '';
  }
  const en = (text, l) => { l = l || lang(); const e = find(text, l); return e ? enFor(e, l) : ''; };

  // ------------------------------------------------------------ nameplates and boards
  function plate(name, l) {
    l = l || lang();
    if (!cjOn(l) || !name) return null;
    // (Mimo's lines carry the name you gave it at the hatching: in zh / ja its plate shows its name in the language, 米莫 Mimo, or
    // the one you gave it there, 小光 Mimo)
    if (typeof UI !== 'undefined' && name === (UI.mimoName || 'Mimo') && CJK.mimoSrc) name = quiet(() => CJK.plain(CJK.mimoSrc(l), { lang: l })) || name;
    const e = find(name, l); if (!e) return null;
    const shown = HAS_NOTE.test(String(name)) ? CJK.plain(String(name), { lang: l }) : String(name), eng = enFor(e, l), t = tipOfEntry(e, l);
    const same = norm(eng) === norm(shown);         // (a Japanese name in rōmaji mode: «Natsu» is its English already)
    return `<span class="nmp"${t ? ` data-nm="${esc(t)}"` : ''}>${esc(shown)}</span>` + (same ? '' : `<span class="nm-en">${esc(eng)}</span>`);
  }
  function sub(enName, l) {
    l = l || lang();
    if (!cjOn(l)) return '';
    const e = BY_EN.get(enName); if (!e || !e[l]) return '';
    const x = opt(e, l), m = x && x.m;
    const bare = t => norm(String(t).replace(/^the /i, ''));
    return enFor(e, l).replace(/^the /, '') + (m && bare(m) !== bare(enFor(e, l)) && !/^the /.test(m) ? ` · ${m}` : '');
  }

  // ------------------------------------------------------------ the name card
  let el = null, queue = [], showing = null, hideT = 0, held = false;
  const S = () => (G && G.state ? G.state : null);
  const store = () => { const st = S(); if (!st) return null; if (!st.names || typeof st.names !== 'object') st.names = {}; return st.names; };
  const metKey = (e, l) => l + ':' + e.en;
  function isMet(e, l) { const s = store(); return !!(s && s[metKey(e, l)]); }
  function setMet(e, l) { const s = store(); if (s) s[metKey(e, l)] = 1; }
  function count(l, kind, n) { const s = store(); if (!s) return 0; const k = kind + l; if (n) s[k] = (s[k] || 0) + n; return s[k] || 0; }
  function meet(text, l, o = {}) {
    l = l || lang();
    if (!cjOn(l)) return false;
    const e = typeof text === 'object' && text && text.en ? text : find(text, l);
    if (!e || !e[l] || !store() || isMet(e, l)) return false;
    setMet(e, l);
    // (sound-names: a card for the first three, then you know how they work; names with a title: the first six, each teaching
    // its title word; names with a meaning, places above all: always)
    const k = kindOf(e, l), cap = k === 'sound' || k === 'kana' || k === 'native' ? ['_snd_', 3] : k === 'titled' ? ['_ttl_', 6] : null;
    if (cap && !o.force) { if (count(l, cap[0]) >= cap[1]) return false; count(l, cap[0], 1); }
    queue.push({ e, l });
    if (!showing) next();
    return true;
  }
  function card(enName, l) { l = l || lang(); const e = BY_EN.get(enName); if (!e || !e[l] || !cjOn(l)) return false; setMet(e, l); const k = kindOf(e, l); if (k === 'sound' || k === 'kana') count(l, '_snd_', 1); queue.push({ e, l }); if (!showing) next(); return true; }
  function met(list, l) { l = l || lang(); for (const n of [].concat(list || [])) { const e = BY_EN.get(n); if (e && e[l]) setMet(e, l); } }
  function holder() {
    if (el || typeof document === 'undefined') return el;
    el = document.createElement('div'); el.id = 'namecard'; el.setAttribute('role', 'status');
    el.addEventListener('mouseenter', () => { held = true; });
    el.addEventListener('mouseleave', () => { held = false; if (showing) { clearTimeout(hideT); hideT = setTimeout(close, 2500); } });
    el.addEventListener('click', ev => { const b = ev.target && ev.target.closest && ev.target.closest('button'); if (b && b.classList.contains('nc-say')) { say(); return; } close(); });
    document.body.appendChild(el);
    return el;
  }
  function say() {
    if (!showing || typeof CJK === 'undefined') return;
    const { e, l } = showing;
    try { if (!CJK.say(e[l], l) && typeof UI !== 'undefined' && UI.toast) UI.toast('No voice for this language is installed on this PC'); } catch (err) { /* no voice */ }
  }
  function next() {
    const h = holder(); if (!h) return;
    showing = queue.shift() || null;
    if (!showing) { h.classList.remove('on'); return; }
    const { e, l } = showing, b = build(e, l); if (!b) { showing = null; next(); return; }
    const name = quiet(() => CJK.html(b.src, { lang: l, ruby: 'always', register: false })) || esc(b.src);
    const sep = b.kind === 'sound' ? '<span class="nc-dot">·</span>' : '<span class="nc-plus">+</span>';
    const parts = b.parts.length ? `<div class="nc-parts">${b.parts.map(p => `<span class="nc-p"><b>${esc(p.t)}</b>${p.r ? `<i>${esc(p.r)}</i>` : ''}${p.g ? `<u>${esc(p.g)}</u>` : ''}</span>`).join(sep)}</div>` : '';
    const roman = quiet(() => CJK.roman(b.src, { lang: l, register: false })) || '';
    const note = b.kind === 'sound' ? (b.chars ? `A sound-name: these characters spell how “${b.en}” sounds. What each one means doesn’t matter here.` : `A sound-name: it spells how “${b.en}” sounds in Chinese.`)
      : b.kind === 'kana' ? `Katakana: the letters for names from other languages. «${roman}» is how “${b.en}” sounds in Japanese.`
      : b.kind === 'native' ? 'A Japanese name, written in katakana here so it’s easy to read.' + (b.means ? ` It means “${b.means}”.` : '')
      : b.means && !alike(b.means, b.en) ? `It means “${b.means}”.` : b.kind === 'titled' ? 'A name and a title: the way people are called here.' : '';
    h.innerHTML = `<div class="nc-tag">${b.place ? 'A place' : 'A name'} in ${l === 'zh' ? 'Chinese' : 'Japanese'}</div>`
      + `<div class="nc-top"><span class="nc-name">${name}</span><span class="nc-eq">=</span><span class="nc-en">${esc(b.en)}</span>`
      + '<button type="button" class="nc-say" title="Hear it" data-quiet="1">🔊</button></div>' + parts + (note ? `<div class="nc-note">${esc(note)}</div>` : '');
    // (under the quest box at the top left, however tall it is today)
    const ob = document.getElementById('objective'), r = ob && ob.classList.contains('on') ? ob.getBoundingClientRect() : null;
    h.style.top = Math.round(r && r.height ? r.bottom + 14 : 14) + 'px';
    h.classList.add('on');
    if (typeof Sound !== 'undefined' && Sound.play) Sound.play('page');
    clearTimeout(hideT);
    hideT = setTimeout(close, 5000 + 60 * note.length);
  }
  function close() {
    if (held) { clearTimeout(hideT); hideT = setTimeout(close, 1500); return; }
    clearTimeout(hideT);
    if (el) el.classList.remove('on');
    showing = null;
    if (queue.length) setTimeout(next, 450);
  }
  // ui.js, as a line comes out: its nameplate's name, and once it's all out, the names written in it
  function see(L) {
    if (!L) return;
    const l = lang(); if (!cjOn(l)) return;
    if (!L._nmPlate) { L._nmPlate = true; if (L.name && L.who !== 'you') meet(L.name, l); }
    if (L.full && !L._nmText) {
      L._nmText = true;
      const srcs = [L.text || ''].concat((L.parts || []).map(p => p.src || (p.tl && HAS_NOTE.test(p.s || '') ? p.s : '')));
      for (const s of srcs) for (const e of inText(s, l)) meet(e, l);
    }
  }
  // the names written in a line of the language (the notation's words, alone or two together: [罗莎|Luó shā] [奶奶|nǎi nai])
  function inText(src, l) {
    const out = [];
    if (!src || !cjOn(l)) return out;
    const toks = tokens(String(src).replace(/\{mimo\}/g, CJK.mimoSrc ? CJK.mimoSrc(l) : l === 'zh' ? '[米莫|Mǐ mò]' : 'ミモ')).filter(t => HAS_NOTE.test(t) || /[\u30a0-\u30ff]/.test(t));
    for (let i = 0; i < toks.length; i++) {
      const two = i + 1 < toks.length ? find(toks[i] + ' ' + toks[i + 1], l) : null;
      const e = two || find(toks[i], l);
      if (e && e.o.i !== 0 && !out.includes(e)) out.push(e);
      if (two) i++;
    }
    return out;
  }
  // ------------------------------------------------------------ Mimo's own name (js/mimoname.js, CJK.mimoSrc)
  // Its entry, under the name you gave it at the hatching: story.js's sound-name 米莫 / ミモ, or, once you've given it a name in
  // the language, that one, a meaning-name with its parts (小光 = 小 little + 光 light). It goes first, so its keys win.
  let MIMO_E = null, mimoWas = null;
  function setMimo() {
    const own = (typeof UI !== 'undefined' && UI.mimoCJ) || {}, en = (typeof UI !== 'undefined' && UI.mimoName) || 'Mimo';
    if (MIMO_E) {
      const i = LIST.indexOf(MIMO_E); if (i >= 0) LIST.splice(i, 1);
      if (BY_EN.get(MIMO_E.en) === MIMO_E) { if (mimoWas) BY_EN.set(MIMO_E.en, mimoWas); else BY_EN.delete(MIMO_E.en); }
      MIMO_E = null; mimoWas = null;
    }
    const z = own.zh && own.zh.src ? own.zh : null, j = own.ja && own.ja.src ? own.ja : null;
    if (z || j) {
      const o = { mimo: 1 };
      if (z) { o.z = { m: z.m || '', p: z.p || [] }; if (z.ze) o.ze = z.ze; }
      if (j) { o.j = { m: j.m || '', p: j.p || [] }; if (j.je) o.je = j.je; }
      MIMO_E = { en, zh: z ? z.src : null, ja: j ? j.src : null, o };
      LIST.unshift(MIMO_E);
      mimoWas = BY_EN.get(en) || null; BY_EN.set(en, MIMO_E);
    }
    IDX.zh = IDX.ja = null; SYN.zh.clear(); SYN.ja.clear(); TIPS.zh.clear(); TIPS.ja.clear();
  }
  // its name card, now (the naming scene, once you've said it)
  function mimoCard(l) {
    l = l || lang();
    const e = MIMO_E && MIMO_E[l] ? MIMO_E : null; if (!e || !cjOn(l)) return false;
    setMet(e, l); queue.push({ e, l }); if (!showing) next();
    return true;
  }
  function init(game) { G = game; }

  // (the list goes in last, once everything add() touches exists: a throw here would leave NAMEBOOK, and every file that checks
  // typeof NAMEBOOK, broken)
  try { add(T); } catch (e) { console.error('[names]', e); }
  const byEn = enName => BY_EN.get(enName) || null;
  // (what a place's name means in l, for a chapter card: '' when it's a sound-name, or means just its English)
  const means = (enName, l) => { const e = BY_EN.get(enName), x = e && opt(e, l || lang()), bare = t => norm(String(t).replace(/^the /i, '')); return x && x.m && bare(x.m) !== bare(enName) ? x.m : ''; };
  return { add, addMap, find, byEn, means, en, tip, tipOf, plate, sub, meet, met, card, see, inText, setMimo, mimoCard, init, get list() { return LIST.slice(); }, get mimo() { return MIMO_E; }, _build: build };
})();
