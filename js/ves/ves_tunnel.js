'use strict';
// VEST: Vespera part 3 (W-B3), the flooded tunnel under the hill (catchup/vespera_bible.md §11.5; the helpers' contract, VG2): the dungeon's
// spoken puzzles, the silt clumps, the calm boss (the murk around the great carp) and the wheel scene. zh / ja only, like all of Vespera.
//   The puzzles: E prompts on the tunnel pad (VES.items('tunnel')) at the build's spots, each a spoken task in the command box (VEST.ask: the
//     time worlds' ask with this file's graders): graded, never failed (a miss gives a tip, and you try again). Success plays a small effect
//     and calls VES.tunnelSet(key).
//       levers (the sluice hall)      the engineer's order, yellow, blue, red (首先 / 然后 / 最后; まず / 次に / 最後に) → 'sluice'
//       lamp1 lamp2 lamp3 (the gallery) an echo in the dark says where the lantern is (up, behind the pillar, down below); you say where
//                                     it is, and it's lit (state.ves.tunnel.lit) → all three: 'lamps'
//       grille (the gallery's end)     the keeper's ring of five tagged keys: which one, and how (插进去，往左转 / 差し込んで、左に回して) → 'grille'
//       boat (the silt chamber)        the boat song's answer part (the ferryman's chapter 5, quoted), twice; then the big clump rises out of
//                                     the mound (a fight; sung stays, so a loss goes straight back to it) → 'silt'
//     Only when they're due: the sluice, the lanterns and the grille once main act 3's chapter 3 is open, the boat song once chapter 4 is;
//     before that the keeper's «Not yet: we go in together, when we're ready.»
//   The silt clumps (zh 泥团, ja どろだま): a battle species (battle/lang.js's species, a model, an icon, lore, a voice, the meet lesson and
//     its LEX item n.ves_clump, as js/ch5/mer_noise.js does). In the gallery and the silt chamber they bob in the dark and drift after you;
//     touching one starts a short fight (biome BIOME). Won: it settles into sand for good (state.ves.tunnel.calmed[id]); lost: you're back a
//     few steps, and it waits. g1 g2 crowd the grille and s1 guards the old boat: those three must be calmed; o1 o2 o3 are optional
//     (o3 waits past the silt mound, on the way to the gate).
//     In their fights «KO!» says «沉下去了» / «静かになった»: nothing is ever killed.
//   The boss (BATTLE._.plugins.ves_murk, marsh_time_boss.js's plug-in shape; MERBOSS din_tormenta's calm judging): ask → listen → calm, every
//     turn an answer in the box (a command bounces: {mimo} won't attack it, and the carp is never hit). It thins as you answer; at the end
//     f.calmed, f.alive = false, 'win'. VES.beforeErrand('tunnel.gate') plays it (then VES.tunnelSet('carp') and the carp swims off);
//     VES.beforeErrand('tunnel.wheel') plays the wheel scene (the keeper and the engineer turn the wheel, the Dragon Gate grinds open,
//     about 10 s, Esc or a click skips; then VES.tunnelSet('opened'): the river is up from there, VES.FLAGS.riverUp). The music: 'ves_carp'
//     (BOSS_MUSIC, and VES.songOverride around the boss); won, «The Carp, Calm» ('ves_carp_calm') through the swim-off and the wheel.
//   state.ves.tunnel (the contract's { sluice, lamps, grille, silt, carp }, set through VES.tunnelSet) + this file's { lit, calmed, sung, met }.
//   VEST.ask(item, o) · VEST.grade(item, text, l) · VEST.due('a' | 'b') · VEST.done(key) · VEST.clumpFight(id) · VEST.boss() · VEST.wheel()
//   VEST.check() → [] (the text: notation, both languages, no alcohol) · VEST._.tests() → { pass, fail, fails }
const VEST = (() => {
  if (typeof VES === 'undefined' || !VES || typeof THREE === 'undefined') return null;
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const lang = () => VES.lang();
  const isCl = l => l === 'zh' || l === 'ja';
  const PI = Math.PI;
  const str = v => (v == null ? '' : String(v));
  const plain = (s, l = lang()) => (isCl(l) && typeof CJK !== 'undefined' ? CJK.plain(str(s), { lang: l }) : str(s));
  const snd = (n, ...a) => { try { if (typeof Sound !== 'undefined') Sound.play(n, ...a); } catch (e) { /* */ } };
  const mimoName = () => { const g = G(); return (g && g.state && g.state.mimoName) || 'Mimo'; };
  const fillM = (t, l = lang()) => (typeof FIN !== 'undefined' && FIN.fillMimo ? FIN.fillMimo(str(t), l) : str(t).replace(/\{mimo\}/g, mimoName()));
  const enM = t => str(t).replace(/\{mimo\}/g, mimoName());
  const wait = s => (typeof STORY !== 'undefined' && STORY.wait ? STORY.wait(s) : new Promise(r => setTimeout(r, s * 1000)));
  // (the battle kit, once it's there: battle/flow.js's BATTLE._)
  const BK = () => (typeof BATTLE !== 'undefined' && BATTLE._) || null;

  // ------------------------------------------------------------ the save: state.ves.tunnel (the contract's five, VES.tunnelSet's) and ours
  function T() { const s = VES.S(); return s.tunnel || (s.tunnel = {}); }
  const FLAG = { sluice: 'tSluice', lamps: 'tLamps', grille: 'tGrille', silt: 'tSilt', carp: 'tCarp' };
  const hasFlag = n => { try { return !!(VES.FLAGS && VES.FLAGS[n]); } catch (e) { return false; } };
  // a part of the dungeon done (the river up: all of it)
  function done(key) {
    if (hasFlag(FLAG[key])) { try { return !!VES.flag(FLAG[key]); } catch (e) { /* */ } }
    return !!T()[key] || riverUp();
  }
  const riverUp = () => { try { return hasFlag('riverUp') && !!VES.flag('riverUp'); } catch (e) { return false; } };
  // set one (VG0's VES.tunnelSet: saved, the pad made again when calm; without it, the save alone)
  function tset(key) {
    try { if (typeof VES.tunnelSet === 'function') return VES.tunnelSet(key); } catch (e) { console.error('[vest] tunnelSet', e); }
    T()[key] = true; try { VES.save(); } catch (e) { /* */ }
    return true;
  }
  const save = () => { try { VES.save(); } catch (e) { /* */ } };
  // due: 'a' the sluice, the lanterns and the grille (main act 3's chapter 3 open, or later); 'b' the boat song and the boss (chapter 4).
  // (A line or chapter not written yet: the test gates stand in.)
  function due(part) {
    if (riverUp()) return true;
    const l = lang(), n = part === 'b' ? 4 : 3;
    let k = 'none'; try { k = typeof QLINE !== 'undefined' && QLINE.status ? QLINE.status(l + '.vtown3', n).k : 'none'; } catch (e) { k = 'none'; }
    if (k === 'open' || k === 'done') return true;
    if (k !== 'none') return false;
    return !!VES.S().testGates;
  }

  // ------------------------------------------------------------ the text: { en, zh, ja } in CJK.md's notation (whole in the language when
  // said, EN on request); English-only rows are thoughts and tips
  const W = {
    keeper: { en: 'Old Zhuang', zh: '[老|Lǎo] [庄|Zhuāng]', ja: '[石丸|いしまる] さん' },
    eng: { en: 'Engineer Ji', zh: '[季|Jì] [工|gōng]', ja: '[仁科|にしな] さん' },
    echo: { en: 'The echo', zh: '[回音|huí yīn]', ja: 'こだま' },
    murk: { en: 'the Murk', zh: '[浑水|hún shuǐ]', ja: '[濁|にご]り' },
    carp: { en: 'the great carp', zh: '[大鲤鱼|dà lǐ yú]', ja: '[大鯉|おおごい]' },
    clump: { en: 'silt clump', zh: '[泥团|ní tuán]', ja: 'どろだま' },
    settled: { en: 'It settled.', zh: '[沉|chén] [下去|xià qu] [了|le] 。', ja: '[静|しず]か に なった 。' },
  };
  const L = {
    notYet: { en: 'Not yet: we go in together, when we’re ready.', zh: '[还|hái] [不|bù] [行|xíng] 。 [等|děng] [准备|zhǔn bèi] [好|hǎo] [了|le] ， [我们|wǒ men] [一起|yī qǐ] [进去|jìn qu] 。',
      ja: 'まだ だ 。 [準備|じゅんび] が できたら 、 いっしょ に [入|はい]る 。' },
    // the sluice hall
    levIntro: { en: 'Three levers. In the wrong order, all the water comes at once. Do you remember my plan?',
      zh: '[三|sān] [根|gēn] [拉杆|lā gān] 。 [顺序|shùn xù] [错|cuò] [了|le] ， [水|shuǐ] [会|huì] [一下子|yī xià zi] [全|quán] [冲|chōng] [出来|chū lai] 。 [还|hái] [记得|jì de] [我|wǒ] [的|de] [计划|jì huà] [吗|ma] ？',
      ja: 'レバー が [三本|さんぼん] あります 。 [順番|じゅんばん] を [間違|まちが]えたら 、 [水|みず] が [一度|いちど] に [来|き]ます 。 わたし の [計画|けいかく] 、 [覚|おぼ]えて います か ？' },
    levDone: { en: 'Yellow… blue… red. It’s open! The water’s going through, nice and slow.',
      zh: '[黄色|huáng sè] …… [蓝色|lán sè] …… [红色|hóng sè] 。 [开|kāi] [了|le] ！ [水|shuǐ] [慢慢|màn màn] [地|de] [流|liú] [过去|guò qu] [了|le] 。',
      ja: '[黄色|きいろ] …… [青|あお] …… [赤|あか] 。 [開|ひら]きました ！ [水|みず] が ゆっくり [流|なが]れて いきます 。' },
    // the echo gallery
    lampIntro: { en: 'The echo gallery. In the dark, listen: the echoes tell you where things are.',
      zh: '[这里|zhè lǐ] [是|shì] [回音廊|huí yīn láng] 。 [黑|hēi] [的|de] [时候|shí hou] ， [听|tīng] [回音|huí yīn] 。 [它|tā] [会|huì] [告诉|gào su] [你|nǐ] [东西|dōng xi] [在|zài] [哪里|nǎ lǐ] 。',
      ja: 'ここ が こだま の [回廊|かいろう] だ 。 [暗|くら]い [時|とき] は 、 こだま を [聞|き]け 。 どこ に [何|なに] が ある か 、 [教|おし]えて くれる 。' },
    lamp1Echo: { en: '…up… up…', zh: '…… [上面|shàng miàn] …… [上面|shàng miàn] ……', ja: '…… [上|うえ] …… [上|うえ] ……' },
    lamp2Echo: { en: '…behind the pillar… behind…', zh: '…… [柱子|zhù zi] [后面|hòu miàn] …… [后面|hòu miàn] ……', ja: '…… [柱|はしら] の [後|うし]ろ …… [後|うし]ろ ……' },
    lamp3Echo: { en: '…down… down below…', zh: '…… [下面|xià miàn] …… [下面|xià miàn] ……', ja: '…… [下|した] …… [下|した] ……' },
    lampsAll: { en: 'All three lit. Now we can see the way.', zh: '[三|sān] [盏|zhǎn] [灯|dēng] [都|dōu] [亮|liàng] [了|le] 。 [路|lù] [看得见|kàn de jiàn] [了|le] 。',
      ja: '[三|みっ]つ とも [点|つ]いた 。 [道|みち] が [見|み]える な 。' },
    // the grille
    keysIntro: { en: 'My keys. Five tags: read them. Which one opens the grille?', zh: '[我|wǒ] [的|de] [钥匙|yào shi] 。 [五|wǔ] [把|bǎ] [都|dōu] [有|yǒu] [牌子|pái zi] ， [你|nǐ] [看看|kàn kan] 。 [哪|nǎ] [把|bǎ] [能|néng] [开|kāi] [铁栅|tiě zhà] ？',
      ja: 'おれ の [鍵|かぎ] だ 。 [札|ふだ] が [五|いつ]つ 。 [読|よ]んで みろ 。 どれ が [鉄格子|てつごうし] の [鍵|かぎ] だ ？' },
    keysHow: { en: 'Careful: this old lock turns to the left.', zh: '[小心|xiǎo xīn] ， [这|zhè] [把|bǎ] [老|lǎo] [锁|suǒ] [要|yào] [往|wǎng] [左|zuǒ] [转|zhuǎn] 。',
      ja: '[気|き] を つけろ 。 この [古|ふる]い [錠|じょう] は 、 [左|ひだり] に [回|まわ]す 。' },
    keysDone: { en: 'Click. It turns… Seven years, and it still turns.', zh: '[咔|kā] 。 [转|zhuàn] [了|le] …… [七|qī] [年|nián] [了|le] ， [还|hái] [能|néng] [转|zhuàn] 。',
      ja: 'カチッ 。 [回|まわ]った …… [七年|しちねん] たって も 、 まだ [回|まわ]る か 。' },
    // the silt chamber
    boatIntro: { en: 'The water here is all silt. An old song used to calm this river… I’ll sing; you answer.',
      zh: '[这里|zhè lǐ] [的|de] [水|shuǐ] [全|quán] [是|shì] [泥|ní] 。 [以前|yǐ qián] ， [一|yī] [首|shǒu] [老|lǎo] [船歌|chuán gē] [能|néng] [让|ràng] [河|hé] [安静|ān jìng] [下来|xià lai] …… [我|wǒ] [唱|chàng] ， [你|nǐ] [接|jiē] 。',
      ja: 'ここ の [水|みず] は [泥|どろ] だらけ だ 。 [昔|むかし] は 、 [古|ふる]い [舟歌|ふなうた] で [川|かわ] が [静|しず]まった …… おれ が [歌|うた]う 。 あんた が [答|こた]えろ 。' },
    // (the ferryman's chapter 5, quoted: js/ql/zh_vferry.js, ja_vferry.js)
    song1: { en: '«The crescent moon lights the river, the boat goes by the orchard, by the vegetable garden…»',
      zh: '♪ [月亮|yuè liang] [弯弯|wān wān] [照|zhào] [河|hé] [水|shuǐ] ， [船|chuán] [过|guò] [果园|guǒ yuán] [过|guò] [菜园|cài yuán] …',
      ja: '♪ [月|つき] が [出|で]たら [舟|ふね] を [出|だ]せ 、 [岸|きし] で [畑|はたけ] を [耕|たがや]す [人|ひと] ……' },
    song2: { en: '«Views on both banks, more than you can see…»', zh: '♪ [两|liǎng] [岸|àn] [风景|fēng jǐng] [看|kàn] [不|bù] [完|wán] …',
      ja: '♪ [実|みの]った [稲|いね] に 、 [風|かぜ] が [吹|ふ]く ……' },
    songLast: { en: '«The Milky Way flows in the sky, our river flows under the boat.»',
      zh: '♪ [银河|yín hé] [在|zài] [天|tiān] [上|shàng] [流|liú] ， [我们|wǒ men] [的|de] [河|hé] [在|zài] [船|chuán] [下|xià] [流|liú] 。',
      ja: '♪ [天|あま]の[川|がわ] は [空|そら] を [流|なが]れ 、 おれたち の [川|かわ] は [舟|ふね] の [下|した] を [流|なが]れる 。' },
    songAnswer: { en: '«Hey-yo, row on!»', zh: '♪ [嘿|hēi] [哟|yō] ， [划|huá] [呀|ya] ！', ja: '♪ ヨイサ 、 [漕|こ]げ ！' },
    boatRise: { en: 'The water’s going still… Wait. Something’s coming out of the mound!',
      zh: '[水|shuǐ] [静|jìng] [下来|xià lai] [了|le] …… [等等|děng deng] ， [泥|ní] [堆|duī] [里|lǐ] [有|yǒu] [东西|dōng xi] [出来|chū lai] [了|le] ！',
      ja: '[水|みず] が [静|しず]か に なって きた …… [待|ま]て 。 [泥|どろ] の [山|やま] から [何|なに] か [出|で]て くる ぞ ！' },
    boatDone: { en: 'It settled into sand… and the mound’s going down. The way to the Dragon Gate is open.',
      zh: '[它|tā] [沉|chén] [下去|xià qu] [了|le] ， [变成|biàn chéng] [了|le] [沙子|shā zi] …… [泥|ní] [堆|duī] [也|yě] [平|píng] [了|le] 。 [去|qù] [龙门|Lóng mén] [的|de] [路|lù] [通|tōng] [了|le] 。',
      ja: '[砂|すな] に なって [沈|しず]んだ …… [泥|どろ] の [山|やま] も [消|き]える 。 [竜門|りゅうもん] へ の [道|みち] が [開|ひら]いた ぞ 。' },
    // the clumps
    clumpMeet: { en: 'Silt clumps! They bump into you, but they mean no harm. Calm them, and they settle.',
      zh: '[泥团|ní tuán] ！ [它们|tā men] [会|huì] [撞|zhuàng] [人|rén] ， [但|dàn] [不|bù] [是|shì] [坏|huài] [东西|dōng xi] 。 [让|ràng] [它们|tā men] [安静|ān jìng] [下来|xià lai] ， [就|jiù] [会|huì] [沉|chén] [下去|xià qu] 。',
      ja: 'どろだま だ ！ ぶつかって くる が 、 [悪|わる]い もん じゃ ない 。 [静|しず]か に させれば 、 [沈|しず]む 。' },
    // the boss (the gate) and after
    gateSee: { en: 'There… the great carp, inside all that murk.', zh: '[看|kàn] …… [大鲤鱼|dà lǐ yú] [就|jiù] [在|zài] [浑水|hún shuǐ] [里|lǐ] 。', ja: 'あそこ だ …… [濁|にご]り の [中|なか] に 、 [大鯉|おおごい] が いる 。' },
    gateAfraid: { en: 'It isn’t attacking us. It’s afraid.', zh: '[它|tā] [不|bù] [是|shì] [要|yào] [攻击|gōng jī] [我们|wǒ men] 。 [它|tā] [是|shì] [害怕|hài pà] 。', ja: '[襲|おそ]って いる ん じゃ ない 。 [怖|こわ]がって いる ん です 。' },
    carpFree: { en: 'Look… it’s free.', zh: '[你|nǐ] [看|kàn] …… [它|tā] [自由|zì yóu] [了|le] 。', ja: '[見|み]ろ …… [自由|じゆう] に なった 。' },
    // the wheel
    wheelGo: { en: 'Together, on three. One, two, three… turn!', zh: '[一起|yī qǐ] [来|lái] ！ [一|yī] 、 [二|èr] 、 [三|sān] …… [转|zhuàn] ！', ja: 'いっしょ に ！ せーの …… [回|まわ]せ ！' },
    wheelOpen: { en: 'The Dragon Gate… it’s opening!', zh: '[龙门|Lóng mén] …… [开|kāi] [了|le] ！', ja: '[竜門|りゅうもん] が …… [開|ひら]いた ！' },
  };
  // the boss's lines (its turns in the battle)
  const B = {
    roar: { en: 'Whoosh——!', zh: '[哗|huā] [哗|huā] ！', ja: 'ザザーッ ！' },
    dont: { en: 'Don’t fight it. Ask it why it’s angry.', zh: '[别|bié] [打|dǎ] 。 [问问|wèn wen] [它|tā] [为什么|wèi shén me] [生气|shēng qì] 。', ja: '[戦|たたか]う な 。 なぜ [怒|おこ]って いる の か 、 [聞|き]いて やれ 。' },
    noHit: { en: 'Don’t hit it! It’s only scared.', zh: '[别|bié] [打|dǎ] [它|tā] ！ [它|tā] [只是|zhǐ shì] [害怕|hài pà] 。', ja: '[叩|たた]く な ！ [怖|こわ]がって いる だけ だ 。' },
    ans1: { en: '…rain… so much rain…', zh: '…… [雨|yǔ] …… [好|hǎo] [大|dà] [的|de] [雨|yǔ] ……', ja: '…… [雨|あめ] …… すごい [雨|あめ] ……' },
    ans2: { en: '…the hill… came down… mud… so much mud…', zh: '…… [山|shān] …… [塌|tā] [了|le] …… [泥|ní] …… [好多|hǎo duō] [泥|ní] ……', ja: '…… [山|やま] が …… [崩|くず]れた …… [泥|どろ] が いっぱい ……' },
    ans3: { en: '…the gate… shut… can’t get out…', zh: '…… [门|mén] …… [关|guān] [着|zhe] …… [出|chū] [不|bu] [去|qù] ……', ja: '…… [門|もん] が …… [閉|し]まって …… [出|で]られない ……' },
    listen: { en: 'Listen… it’s that night. The storm.', zh: '[你|nǐ] [听|tīng] …… [是|shì] [那天|nà tiān] [晚上|wǎn shang] 。 [那|nà] [场|chǎng] [暴雨|bào yǔ] 。', ja: '[聞|き]け …… あの [夜|よる] だ 。 あの [嵐|あらし] の 。' },
    rain: { en: '…pouring… pouring…', zh: '…… [哗哗|huā huā] …… [哗哗|huā huā] ……', ja: '…… ザーザー …… ザーザー ……' },
    // ⚑ the keeper's own words that night (the contract: exactly these)
    echo1: { en: '«Open the sluice, quick!»', zh: '[快|kuài] [开闸|kāi zhá] ！', ja: '[早|はや]く [水門|すいもん] を [開|あ]けろ ！' },
    echo2: { en: '«The sluice gate won’t open!»', zh: '[闸门|zhá mén] [打不开|dǎ bu kāi] ！', ja: '[水門|すいもん] が [開|あ]かない ！' },
    echo3: { en: '«The water’s coming!»', zh: '[水|shuǐ] [来|lái] [了|le] ！', ja: '[水|みず] が [来|く]る ぞ ！' },
    echo4: { en: '«I’m sorry…»', zh: '[对不起|duì bu qǐ] ……', ja: 'すまない ……' },
    town1: { en: '«Off the bridge, everyone!»', zh: '[桥|qiáo] [上|shang] [的|de] [人|rén] ， [快|kuài] [下来|xià lai] ！', ja: '[橋|はし] から [降|お]りて ！' },
    town2: { en: '«But the play’s not finished…»', zh: '[戏|xì] [还|hái] [没|méi] [演|yǎn] [完|wán] [呢|ne] ……', ja: '[芝居|しばい] が まだ [途中|とちゅう] なのに ……' },
    myVoice: { en: '…That’s my voice.', zh: '…… [那|nà] [是|shì] [我|wǒ] [的|de] [声音|shēng yīn] 。', ja: '…… あれ は 、 おれ の [声|こえ] だ 。' },
    heard: { en: 'You heard it.', zh: '[你|nǐ] [听|tīng] [懂|dǒng] [了|le] 。', ja: 'ちゃんと [聞|き]こえた な 。' },
    sorry: { en: 'River… great carp… I’m sorry. That night I couldn’t open the sluice gate. Seven years… I’m sorry.',
      zh: '[河|hé] [啊|a] ， [大鲤鱼|dà lǐ yú] [啊|a] …… [对不起|duì bu qǐ] 。 [那天|nà tiān] [晚上|wǎn shang] ， [我|wǒ] [没|méi] [能|néng] [打开|dǎ kāi] [闸门|zhá mén] 。 [七|qī] [年|nián] [了|le] …… [对不起|duì bu qǐ] 。',
      ja: '[川|かわ] よ 、 [大鯉|おおごい] よ …… すまなかった 。 あの [夜|よる] 、 [水門|すいもん] を [開|あ]けられなかった 。 [七年|しちねん] も …… すまなかった 。' },
    singNow: { en: 'Now the boat song. Sing the answer, all together!', zh: '[现在|xiàn zài] [唱|chàng] [船歌|chuán gē] 。 [大家|dà jiā] [一起|yī qǐ] [接|jiē] ！', ja: '[舟歌|ふなうた] を [歌|うた]いましょう 。 みんな で [答|こた]えて ！' },
    quiet: { en: '…quiet… now…', zh: '…… [安静|ān jìng] [了|le] ……', ja: '…… [静|しず]か …… に なった ……' },
  };

  // ------------------------------------------------------------ the spoken tasks: { en (the box's title), zh / ja: { frame, model, want, no,
  // need, full, check } }. A fragment matches through GRAM's grader (characters, pinyin, kana or rōmaji: CJK.contains). Graded in this order:
  //   no    [{ has: [fragments: all], tip }]   a classic mistake (said first: it can share the right answer's words)
  //   check (t, l) → a miss | null            the levers' order, the grille's keys
  //   need  [{ any: [fragment | [all]], tip }] every one must be there (the first one missing says what's left to say)
  //   want  [fragment | [all]]                 one of them must be there (else: none, tip none)
  //   full  [[any of], …]                       an S needs every group; else an A ("the whole sentence for an S"). Without full: about half
  //                                            the model's length (GRAM's rule)
  const P = (s, l) => plain(s, l);
  const COL = { zh: { y: ['[黄|huáng]'], b: ['[蓝|lán]'], r: ['[红|hóng]'] }, ja: { y: ['[黄色|きいろ]', 'イエロー'], b: ['[青|あお]', 'ブルー'], r: ['[赤|あか]', 'レッド'] } };
  const KEYTAGS = { zh: [['[闸室|zhá shì]', 'the sluice hall'], ['[回音廊|huí yīn láng]', 'the echo gallery'], ['[铁栅|tiě zhà]', 'the grille'], ['[小屋|xiǎo wū]', 'the hut'], ['[仓库|cāng kù]', 'the storeroom']],
    ja: [['[水門|すいもん] の [間|ま]', 'the sluice hall'], ['[回廊|かいろう]', 'the gallery'], ['[鉄格子|てつごうし]', 'the grille'], ['[小屋|こや]', 'the hut'], ['[倉庫|そうこ]', 'the storeroom']] };
  const KEYHIT = { zh: ['[闸室|zhá shì]', '[回音廊|huí yīn láng]', '[铁栅|tiě zhà]', '[小屋|xiǎo wū]', '[仓库|cāng kù]'], ja: ['[水門|すいもん]', '[回廊|かいろう]', '[鉄格子|てつごうし]', '[小屋|こや]', '[倉庫|そうこ]'] };
  const RIGHT_TIP = { zh: 'The other way: this old lock turns to the left, «往左转».', ja: 'The other way: this old lock turns to the left, «左に回して».' };
  const VERSE_TIP = { zh: 'That’s the verse: you sing the answer, «嘿哟，划呀！»', ja: 'That’s the verse: you sing the answer, «ヨイサ、漕げ！»' };
  const TASKS = {
    levers: { en: 'The three levers: say the order of the engineer’s plan (first, then, last)',
      zh: { frame: '[首先|shǒu xiān] ___ ， [然后|rán hòu] ___ ， [最后|zuì hòu] ___ 。', model: '[首先|shǒu xiān] [拉|lā] [黄色|huáng sè] [的|de] ， [然后|rán hòu] [拉|lā] [蓝色|lán sè] [的|de] ， [最后|zuì hòu] [拉|lā] [红色|hóng sè] [的|de] 。',
        check: (t, l) => leverOrder(t, l), full: [['[首先|shǒu xiān]', '[先|xiān]', '[第一|dì yī]'], ['[然后|rán hòu]', '[再|zài]', '[接着|jiē zhe]', '[第二|dì èr]'], ['[最后|zuì hòu]', '[第三|dì sān]']] },
      ja: { frame: 'まず ___ 、 [次|つぎ] に ___ 、 [最後|さいご] に ___ 。', model: 'まず [黄色|きいろ] を [引|ひ]いて 、 [次|つぎ] に [青|あお] 、 [最後|さいご] に [赤|あか] を [引|ひ]きます 。',
        check: (t, l) => leverOrder(t, l), full: [['まず', '[最初|さいしょ]', 'はじめ', '[一番目|いちばんめ]'], ['[次|つぎ]', 'それから', 'そして', '[二番目|にばんめ]'], ['[最後|さいご]', '[三番目|さんばんめ]']] } },
    lamp1: { en: 'Where’s the lantern? Say where the echo says it is', echo: 'lamp1Echo',
      zh: { frame: '[灯笼|dēng long] [在|zài] ___ 。', model: '[灯笼|dēng long] [在|zài] [上面|shàng miàn] 。', want: ['[上|shàng]'], no: [{ has: ['[下|xià]'], tip: 'The echo said up, not down.' }] },
      ja: { frame: '[提灯|ちょうちん] は ___ に あります 。', model: '[提灯|ちょうちん] は [上|うえ] に あります 。', want: ['[上|うえ]'], no: [{ has: ['[下|した]'], tip: 'The echo said up, not down.' }] } },
    lamp2: { en: 'Where’s the lantern? Say where the echo says it is', echo: 'lamp2Echo',
      zh: { frame: '[灯笼|dēng long] [在|zài] ___ 。', model: '[灯笼|dēng long] [在|zài] [柱子|zhù zi] [后面|hòu miàn] 。', want: ['[后|hòu]'], no: [{ has: ['[前|qián]'], tip: 'Behind the pillar, not in front of it.' }] },
      ja: { frame: '[提灯|ちょうちん] は ___ に あります 。', model: '[提灯|ちょうちん] は [柱|はしら] の [後|うし]ろ に あります 。', want: ['[後|うし]ろ'], no: [{ has: ['[前|まえ]'], tip: 'Behind the pillar, not in front of it.' }] } },
    lamp3: { en: 'Where’s the lantern? Say where the echo says it is', echo: 'lamp3Echo',
      zh: { frame: '[灯笼|dēng long] [在|zài] ___ 。', model: '[灯笼|dēng long] [在|zài] [下面|xià miàn] 。', want: ['[下|xià]'], no: [{ has: ['[上|shàng]'], tip: 'The echo said down below, not up.' }] },
      ja: { frame: '[提灯|ちょうちん] は ___ に あります 。', model: '[提灯|ちょうちん] は [下|した] に あります 。', want: ['[下|した]'], no: [{ has: ['[上|うえ]'], tip: 'The echo said down below, not up.' }] } },
    grille: { en: 'Which key, and how? (in, then turn it left)',
      zh: { frame: '___ [的|de] [钥匙|yào shi] 。 [把|bǎ] [钥匙|yào shi] [插|chā] [进去|jìn qu] ， [往|wǎng] ___ [转|zhuǎn] 。', model: '[铁栅|tiě zhà] [的|de] [钥匙|yào shi] 。 [把|bǎ] [钥匙|yào shi] [插|chā] [进去|jìn qu] ， [往|wǎng] [左|zuǒ] [转|zhuǎn] 。',
        check: (t, l) => keyCheck(t, l), no: [['[往|wǎng] [右|yòu]'], ['[向|xiàng] [右|yòu]'], ['[右转|yòu zhuǎn]'], ['[右边|yòu biān]']].map(h => ({ has: h, tip: RIGHT_TIP.zh })),
        need: [{ any: ['[左|zuǒ]'], tip: 'And how? Put it in, then turn it to the left: «把钥匙插进去，往左转».' }], full: [['[插|chā]', '[放|fàng]'], ['[转|zhuǎn]', '[拧|nǐng]']] },
      ja: { frame: '___ の [鍵|かぎ] を [差|さ]し[込|こ]んで 、 ___ に [回|まわ]して 。', model: '[鉄格子|てつごうし] の [鍵|かぎ] を [差|さ]し[込|こ]んで 、 [左|ひだり] に [回|まわ]して 。',
        check: (t, l) => keyCheck(t, l), no: [{ has: ['[右|みぎ]'], tip: RIGHT_TIP.ja }],
        need: [{ any: ['[左|ひだり]'], tip: 'And how? Put it in, then turn it to the left: «差し込んで、左に回して».' }], full: [['[差|さ]し[込|こ]', 'さし', '[入|い]れ'], ['[回|まわ]']] } },
    song: { en: 'Sing the boat song’s answer part!',
      zh: { frame: '___ ！', model: '[嘿|hēi] [哟|yō] ， [划|huá] [呀|ya] ！', no: [['[月亮|yuè liang]'], ['[风景|fēng jǐng]'], ['[银河|yín hé]']].map(h => ({ has: h, tip: VERSE_TIP.zh })),
        need: [{ any: ['[嘿|hēi]'], tip: 'Start with the call: «嘿哟，…»' }, { any: ['[划|huá]'], tip: 'And the second half: «…，划呀！»' }], full: [['[嘿|hēi]'], ['[划|huá]']] },
      ja: { frame: '___ ！', model: 'ヨイサ 、 [漕|こ]げ ！', no: [['[月|つき]'], ['[稲|いね]'], ['[天|あま]の[川|がわ]']].map(h => ({ has: h, tip: VERSE_TIP.ja })),
        need: [{ any: ['ヨイサ'], tip: 'Start with the call: «ヨイサ、…»' }, { any: ['[漕|こ]げ', '[漕|こ]ぐ'], tip: 'And the second half: «…、漕げ！»' }], full: [['ヨイサ'], ['[漕|こ]げ', '[漕|こ]ぐ']] } },
    // the boss's turns: ask, listen, calm
    a1: { en: 'Ask the murk why it’s angry',
      zh: { frame: '[你|nǐ] [为什么|wèi shén me] ___ ？', model: '[你|nǐ] [为什么|wèi shén me] [生气|shēng qì] ？', need: [{ any: ['[为什么|wèi shén me]', '[怎么|zěn me]', '[干吗|gàn má]'], tip: 'Ask it why: «你为什么生气？»' }],
        full: [['[生气|shēng qì]', '[气|qì]', '[不高兴|bù gāo xìng]']] },
      ja: { frame: 'どうして ___ の ？', model: 'どうして [怒|おこ]って いる の ？', need: [{ any: ['どうして', 'なぜ', 'なんで'], tip: 'Ask it why: «どうして怒っているの？»' }], full: [['[怒|おこ]']] } },
    a2: { en: 'Ask it what happened',
      zh: { frame: '___ [了|le] [什么|shén me] [事|shì] ？', model: '[发生|fā shēng] [了|le] [什么|shén me] [事|shì] ？',
        need: [{ any: ['[发生|fā shēng]', ['[怎么|zěn me]', '[了|le]'], ['[什么|shén me]', '[事|shì]']], tip: 'Ask what happened: «发生了什么事？»' }], full: [['[发生|fā shēng]'], ['[什么|shén me]']] },
      ja: { frame: '[何|なに] が ___ の ？', model: '[何|なに] が あった の ？', need: [{ any: ['あった', 'どう した', '[起|お]き'], tip: 'Ask what happened: «何があったの？»' }], full: [['[何|なに]', 'どう']] } },
    a3: { en: 'Ask it if it’s scared',
      zh: { frame: '[你|nǐ] ___ [吗|ma] ？', model: '[你|nǐ] [害怕|hài pà] [吗|ma] ？', need: [{ any: ['[怕|pà]'], tip: 'Ask if it’s scared: «你害怕吗？»' }] },
      ja: { frame: '___ の ？', model: '[怖|こわ]い の ？', need: [{ any: ['[怖|こわ]'], tip: 'Ask if it’s scared: «怖いの？»' }] } },
    l1: { en: 'Listen: what did the voice want opened?', echo: 'echo1',
      zh: { frame: '___ 。', model: '[闸门|zhá mén] 。', want: ['[闸|zhá]'] }, ja: { frame: '___ 。', model: '[水門|すいもん] 。', want: ['[水門|すいもん]'] } },
    l2: { en: 'Listen: what was coming?', echo: 'echo3',
      zh: { frame: '___ 。', model: '[水|shuǐ] 。', want: ['[水|shuǐ]'], no: [{ has: ['[雨|yǔ]'], tip: 'Not the rain: listen to the third shout.' }] },
      ja: { frame: '___ 。', model: '[水|みず] 。', want: ['[水|みず]'], no: [{ has: ['[雨|あめ]'], tip: 'Not the rain: listen to the third shout.' }] } },
    l3: { en: 'Listen: whose voice said «I’m sorry…»?', echo: 'echo4',
      zh: { frame: '___ 。', model: '[老|Lǎo] [庄|Zhuāng] 。', want: ['[庄|Zhuāng]'] }, ja: { frame: '___ 。', model: '[石丸|いしまる] さん 。', want: ['[石丸|いしまる]'] } },
    c1: { en: 'Comfort it: tell it not to be afraid',
      zh: { frame: '[别|bié] ___ ， [我们|wǒ men] [来|lái] ___ [你|nǐ] 。', model: '[别|bié] [怕|pà] ， [我们|wǒ men] [来|lái] [帮|bāng] [你|nǐ] 。',
        need: [{ any: ['[怕|pà]', '[没事|méi shì]', '[放心|fàng xīn]', '[帮|bāng]', '[没关系|méi guān xi]', '[安心|ān xīn]'], tip: 'Comfort it: «别怕，我们来帮你。»' }] },
      ja: { frame: '___ よ 。 [助|たす]け に [来|き]た よ 。', model: '[怖|こわ]くない よ 。 [助|たす]け に [来|き]た よ 。',
        need: [{ any: ['[怖|こわ]くない', '[大丈夫|だいじょうぶ]', '[助|たす]け', '[安心|あんしん]', '[怖|こわ]がらない', '[心配|しんぱい]'], tip: 'Comfort it: «怖くないよ。助けに来たよ。»' }] } },
  };
  const task = (id, l = lang()) => { const t = TASKS[id]; return t && t[l] ? Object.assign({ id, en: t.en, echo: t.echo }, t[l]) : null; };

  // ------------------------------------------------------------ grading
  const hasG = (text, frag, l) => {
    if (typeof GRAM !== 'undefined' && GRAM._ && GRAM._.has) return GRAM._.has(text, frag, l);
    if (Array.isArray(frag)) return frag.length > 0 && frag.every(x => hasG(text, x, l));
    try { const ch = CJK.chars(frag, { lang: l }).replace(/\s+/g, ''); if (ch && str(text).replace(/\s+/g, '').includes(ch)) return true; return !!CJK.contains(text, frag, l); } catch (e) { return false; }
  };
  const keyLen = (s, l) => { try { return CJK.canonLoose(str(s), l).length; } catch (e) { return str(s).length; } };
  // where a fragment first shows up in what you typed: the length of the shortest start of it that holds it (Infinity: it isn't there)
  function firstAt(t, frag, l) {
    if (!hasG(t, frag, l)) return Infinity;
    let lo = 1, hi = t.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (hasG(t.slice(0, mid), frag, l)) hi = mid; else lo = mid + 1; }
    return lo;
  }
  // the levers: all three colors, the yellow first and the red last
  function leverOrder(t, l) {
    const C = COL[l]; if (!C) return null;
    const at = k => Math.min(...C[k].map(f => firstAt(t, f, l))), y = at('y'), b = at('b'), r = at('r'), n = [y, b, r].filter(Number.isFinite).length;
    if (!n) return { ok: false, letter: 'D', kind: 'need', tip: `Say the three levers’ colors, in the order of the plan: «${P(TASKS.levers[l].frame, l)}»` };
    if (n < 3) return { ok: false, letter: 'D', kind: 'need', tip: 'All three levers: the yellow, the blue and the red, in the plan’s order.' };
    if (r < y || r < b) return { ok: false, letter: 'D', kind: 'no', tip: 'Not the red one yet! The red is the upper sluice: last, or all the water comes at once.' };
    if (b < y) return { ok: false, letter: 'D', kind: 'no', tip: 'The yellow comes first: it lets the trapped air out. Then the blue, the lower sluice.' };
    return null;
  }
  // the grille: the key with the grille's tag (another key's tag says which room it opens)
  function keyCheck(t, l) {
    const K = KEYHIT[l], tags = KEYTAGS[l]; if (!K) return null;
    if (hasG(t, K[2], l)) return null;
    const i = K.findIndex((k, j) => j !== 2 && hasG(t, k, l));
    if (i >= 0) return { ok: false, letter: 'D', kind: 'no', tip: `That’s the key to ${tags[i][1]}: its tag says «${P(tags[i][0], l)}». The grille’s tag says «${P(tags[2][0], l)}».` };
    return { ok: false, letter: 'D', kind: 'need', tip: `Which key? Read the tags: the grille’s says «${P(tags[2][0], l)}».` };
  }
  function grade(it, text, l = lang()) {
    const t = str(text).trim();
    if (!it || !t) return { ok: false, letter: 'D', kind: t ? 'none' : 'empty', tip: '' };
    for (const n of it.no || []) if (n && n.has && hasG(t, n.has, l)) return { ok: false, letter: 'D', kind: 'no', tip: str(n.tip) };
    if (it.check) { const c = it.check(t, l); if (c) return c; }
    for (const nd of it.need || []) if (!nd.any.some(x => hasG(t, x, l))) return { ok: false, letter: 'D', kind: 'need', tip: str(nd.tip) };
    if (it.want && it.want.length && !it.want.some(x => hasG(t, x, l))) return { ok: false, letter: 'D', kind: 'none', tip: str(it.none) };
    const shortTip = `Right! The whole sentence for an S: «${P(it.model, l)}»`;
    if (it.full) { if (it.full.some(gp => !gp.some(x => hasG(t, x, l)))) return { ok: true, letter: 'A', kind: 'short', tip: shortTip }; }
    else { const mk = keyLen(it.model, l), tk = keyLen(t, l); if (mk && tk < mk * 0.5) return { ok: true, letter: 'A', kind: 'short', tip: shortTip }; }
    return { ok: true, letter: 'S', kind: 'right', tip: '' };
  }
  const LET = ['S', 'A', 'B', 'C', 'D'];
  const down = (letter, n) => LET[Math.min(LET.length - 1, LET.indexOf(letter) + Math.max(0, n | 0))];
  // one task in the command box (GRAM.ask's way, with this file's grader): asked until it's said, or the box is closed (null). A miss
  // gives its tip and lowers the letter one step; «?» (the whole sentence) two. o: { title, icon, hint, onMiss(g, n) }
  async function ask(it, o = {}) {
    const l = lang();
    if (!it || !isCl(l) || typeof UI === 'undefined' || !UI.command) return null;
    const frame = it.frame ? P(it.frame, l) : '', model = str(it.model);
    let misses = 0;
    for (;;) {
      const r = await UI.command({ name: mimoName(), icon: o.icon || 'star', title: o.title || enM(it.en) || 'Say it', verbs: [], model, modelEn: o.modelEn || '',
        placeholder: frame ? `«${frame}»` : '', hint: `${frame ? `«${frame}». ` : ''}${o.hint ? o.hint + ' ' : ''}Stuck? ? shows the whole sentence.` });
      if (!r || r.cancelled) return null;
      const h = typeof document !== 'undefined' && document.getElementById('command-hint'), peeked = !!(h && /^Try/.test(h.textContent || ''));
      const g = grade(it, r.text, l);
      if (g.ok) {
        const letter = down(g.letter, misses + (peeked ? 2 : 0));
        try { UI.toast(`${letter} · ${g.kind === 'short' ? g.tip : peeked ? 'Right, with the example' : misses ? 'Right, on another try' : 'Just right!'}`); } catch (e) { /* */ }
        snd(letter === 'S' ? 'chest' : 'review');
        try { if (CJK.mode && CJK.mode() === 'chars') CJK.used(r.text, model, { lang: l }); } catch (e) { /* */ }
        return { ok: true, letter, text: r.text, kind: g.kind, misses, peeked };
      }
      misses++; snd('wrong');
      try { G().sim.mimo.tiltT = 1.4; } catch (e) { /* */ }
      if (o.onMiss) { try { await o.onMiss(g, misses); } catch (e) { /* */ } }
      try { STORY.think(g.tip && (g.kind !== 'none' || misses < 2) ? g.tip : misses >= 2 ? `Like this: «${P(model, l)}»` : `Not quite… ${frame ? `«${frame}»` : ''}`, 6.5); } catch (e) { /* */ }
    }
  }

  // ------------------------------------------------------------ who talks: the keeper and the engineer go in with you. A rig the town (or a
  // chapter) has put on the tunnel pad for them speaks; else ours (VES.person, no host: they offer no Talk), moved beside you for each scene,
  // never on a spot errand's prompt (a person there would take it into a Talk they don't have)
  const LOOKS = {
    'v.keeper': { skin: '#dcb08a', hair: '#d8d4cc', hairdo: 'bald', stache: true, hair2: '#d0cbc2', hat: 'cap', hatColor: '#3d4a3a', dress: '#4d5b47', sleeve: '#4d5b47', prop: 'cane', h: 0.96 },
    'v.eng': { skin: '#efcaa6', hair: '#2a2228', hairdo: 'bun', glasses: true, dress: '#3f5a7a', vest: '#f2a63a', prop: 'book', h: 0.98 },
  };
  const OURS = {};
  const tunnelHere = () => !!(VES.inside && VES.cur === 'tunnel' && VES.BUILT && VES.BUILT.tunnel);
  function their(id) {
    try { if (typeof VESP !== 'undefined' && VESP && VESP.RIGS) for (const [k, Pp] of Object.entries(VESP.RIGS)) if (k.split('@')[0] === id && Pp.pad === 'tunnel' && Pp.g.visible !== false) return Pp; } catch (e) { /* */ }
    try { for (const Pp of Object.values(VES.PEOPLE || {})) if (Pp.host === id && Pp.pad === 'tunnel' && Pp.g.visible !== false) return Pp; } catch (e) { /* */ }
    return null;
  }
  function lookOf(id) { try { if (typeof VESP !== 'undefined' && VESP && VESP.LOOK && VESP.LOOK[id]) return VESP.lookOf ? VESP.lookOf(id) : VESP.LOOK[id]; } catch (e) { /* */ } return LOOKS[id]; }
  // pad coordinates beside you (k: −1 the keeper, a step behind on your left; +1 the engineer), on the towpath, off every errand's spot
  function besideYou(k) {
    const g = G(), Y = g.sim.you, p = VES.PADS.tunnel, lx = Y.x - p.x, lz = Y.z - p.z;
    let x = lx - 1.6 - (k > 0 ? 0.9 : 0), z = Math.max(-10.5, Math.min(0.8, lz + (k > 0 ? 1.1 : -1.2)));
    let errs = []; try { errs = VES._.errandsHere ? VES._.errandsHere('tunnel') : []; } catch (e) { errs = []; }
    for (const e of errs) if (Math.hypot(e.x - x, e.z - z) < 1.8) x -= 2.2;
    return { x, z, yaw: Math.atan2(lx - x, lz - z) };
  }
  function buddy(id, place) {
    const t = their(id); if (t) { if (OURS[id]) VES.show(OURS[id], false); return t; }
    if (!tunnelHere() || typeof FIN === 'undefined' || !FIN.person) return null;
    const at = besideYou(id === 'v.keeper' ? -1 : 1);
    let Pp = OURS[id];
    if (!Pp || !VES.PEOPLE[Pp.key]) Pp = OURS[id] = VES.person(id, 'tunnel', at, { key: 'vest.' + id.slice(2), look: lookOf(id), name: () => VES.hostName(id) });
    else if (place) { VES.place(Pp, at); VES.show(Pp, true); }
    return Pp;
  }
  // with you for a scene: both put beside you, facing you
  function gather() { for (const id of ['v.keeper', 'v.eng']) { const Pp = buddy(id, true); if (Pp) { try { const Y = G().sim.you; VES.faceTo(Pp, Y.x, Y.z); } catch (e) { /* */ } } } }
  // a line, whole in the language (EN on request, 🔊): who 'keeper' | 'eng' (their rig) | 'echo' | 'murk' (from where o.at says, world x z)
  async function line(who, k, tab = L, o = {}) {
    const l = lang(), x = tab[k]; if (!x || typeof STORY === 'undefined') return;
    const id = who === 'keeper' ? 'v.keeper' : who === 'eng' ? 'v.eng' : null, Pp = id ? buddy(id) : null;
    const Y = G().sim.you, at = o.at || { x: Y.x, z: Y.z };
    const a = Pp ? Pp.api : { name: P((W[who] || W.echo)[l], l), x: at.x, y: (at.y != null ? at.y : Y.y || VES.Y0 || 900) + 1.6, z: at.z };
    if (Pp) { try { VES.faceTo(Pp, Y.x, Y.z); } catch (e) { /* */ } }
    a.lines = { en: enM(x.en), [l]: fillM(x[l] || '', l) };
    if (o.speak) { try { CJK.say(x[l], l); } catch (e) { /* */ } }
    await STORY.sayInline(a, 'tl');
  }
  const think = (t, d = 4.5) => { try { STORY.think(t, d); } catch (e) { /* */ } };
  const notYet = () => line('keeper', 'notYet');
  // a puzzle's E: nothing else offers itself while it runs, and you stay put
  async function run(fn) {
    if (VES.busy) return false;
    VES.busy = true; VES.lock(true);
    try { return await fn(); } catch (e) { console.error('[vest]', e); return false; } finally { VES.lock(false); VES.busy = false; }
  }
  // a spot of the tunnel: pad coordinates, and world
  const spot = k => { const b = VES.BUILT && VES.BUILT.tunnel; return (b && b.spots && b.spots[k]) || null; };
  const spotW = k => { const s = spot(k), p = VES.PADS.tunnel; return s && p ? { x: p.x + s.x, z: p.z + s.z, y: p.y } : null; };
  // a little sparkle and a chime where something happened
  function fx(k, y = 1.4, cols = ['#fff3a0', '#ffd27a'], n = 18) { const w = spotW(k); if (!w) return; try { G().w3d.fx.sparkle(w.x, w.y + y, w.z, n, cols); } catch (e) { /* */ } }
  // the camera on a spot (pad coordinates: from a little way off the towpath, toward it)
  function look(k, dy = 1.2, back = 5.5, up = 2.6) { const s = spot(k); if (!s) return; try { VES.shot([s.x - back * 0.35, up, Math.min(s.z + back, 1.5)], [s.x, dy, s.z], 0.8); } catch (e) { /* */ } }

  // ------------------------------------------------------------ the puzzles
  const lit = n => done('lamps') || !!((T().lit || {})['lamp' + n]);
  async function levers() {
    if (!due('a')) return notYet();
    if (done('sluice')) return;
    gather(); look('levers');
    await line('eng', 'levIntro');
    const r = await ask(task('levers'), { icon: 'star' });
    if (!r) return;
    snd('gears'); fx('levers', 1.2, ['#f2c94c', '#4c7fd8', '#e2574c']);
    await wait(0.6);
    await line('eng', 'levDone');
    tset('sluice');
  }
  async function lamp(n) {
    if (!due('a')) return notYet();
    if (lit(n)) return;
    const m = T().met || (T().met = {});
    gather();
    if (!m.lamps) { m.lamps = 1; save(); await line('keeper', 'lampIntro'); }
    const it = task('lamp' + n), l = lang(), at = spotW('lamp' + n);
    look('lamp' + n, n === 1 ? 2.4 : n === 3 ? 0.4 : 1.4);
    snd('echo');
    await line('echo', it.echo, L, { at, speak: true });
    it.none = `Listen to the echo again: «${P(L[it.echo][l], l)}»`;
    const r = await ask(it, { icon: 'star', onMiss: g => { if (g.kind === 'none') { snd('echo'); try { CJK.say(L[it.echo][l], l); } catch (e) { /* */ } } } });
    if (!r) return;
    const s = T(); (s.lit = s.lit || {})['lamp' + n] = 1; save();
    snd('chime'); fx('lamp' + n, n === 1 ? 2.6 : n === 3 ? 0.5 : 1.6, ['#ffd27a', '#ff9a4a', '#fff3a0'], 22);
    glows();
    if ([1, 2, 3].every(lit)) { await wait(0.5); await line('keeper', 'lampsAll'); tset('lamps'); }
  }
  // the keeper's ring: its five tags on a card
  async function keysCard() {
    const tags = l => KEYTAGS[l].map(x => x[0]).join(' · ');
    try { await VES.card({ tag: { en: 'The keeper’s keys', zh: '[钥匙|yào shi]', ja: '[鍵|かぎ]' }, zh: tags('zh'), ja: tags('ja'), en: 'Five tags: ' + KEYTAGS.zh.map(x => x[1]).join(' · ') }); }
    catch (e) { console.error('[vest] keys', e); }
  }
  async function grille() {
    if (!due('a')) return notYet();
    if (done('grille')) return;
    if (!done('lamps')) return think('Too dark to find the keyhole. Light the gallery’s lanterns first.');
    if (blockers('grille').length) return think('The silt clumps are crowding the grille. Calm them first.');
    gather(); look('grille');
    await line('keeper', 'keysIntro');
    await keysCard();
    await line('keeper', 'keysHow');
    const r = await ask(task('grille'), { icon: 'star' });
    if (!r) return;
    snd('click'); await wait(0.25); snd('crack'); fx('grille', 1.0, ['#d8d4cc', '#fff3a0']);
    await line('keeper', 'keysDone');
    tset('grille');
  }
  async function boat() {
    if (!due('b')) return notYet();
    if (done('silt')) return;
    if (blockers('silt').length) return think('A silt clump is guarding the old boat. Calm it first.');
    const s = T();
    gather(); look('boat', 0.8);
    if (!s.sung) {
      await line('keeper', 'boatIntro');
      for (const v of ['song1', 'song2']) {
        await line('keeper', v, L, { speak: true });
        const r = await ask(task('song'), { icon: 'star', title: 'Sing the answer part!' });
        if (!r) return;
        snd('sing'); fx('boat', 0.6, ['#bff0ff', '#ffffff'], 16);
        await wait(0.4);
      }
      s.sung = 1; save();
      await line('keeper', 'boatRise');
    }
    const r = await bigClump();
    if (r && r.outcome === 'win') {
      snd('poof'); fx('boat', 0.4, ['#e8d6a8', '#fff3d0'], 24);
      gather(); await line('keeper', 'boatDone');
      tset('silt');
    } else think('The big clump sank back into the mound. Catch your breath, then try again at the old boat.', 5.5);
  }

  // ------------------------------------------------------------ the lanterns you've lit, until the build lights the gallery (tLamps): a
  // small paper lantern and its glow at each post you've lit (pad coordinates; lamp1 up high, lamp2 behind its pillar, lamp3 down low)
  const LAMP_Y = { 1: 2.7, 2: 1.7, 3: 0.55 };
  let lampG = null;
  function glows() {
    const b = VES.BUILT && VES.BUILT.tunnel; if (!b) return;
    if (!lampG || lampG.parent !== b.root) {
      lampG = new THREE.Group(); lampG.name = 'vest-lamps'; b.root.add(lampG);
      for (const n of [1, 2, 3]) {
        const s = b.spots['lamp' + n]; if (!s) continue;
        const g = new THREE.Group(); g.position.set(s.x + (n === 2 ? 0.0 : 0), (b.ground ? b.ground(s.x, s.z) : 0) + LAMP_Y[n], s.z - (n === 2 ? 0.7 : 0)); g.userData.n = n;
        const body = TK.part(TK.G.sphere, '#e8643a', [0, 0, 0], [0.22, 0.28, 0.22], { ink: 0.02, emissive: '#7a2a10' });
        const cap = TK.part(TK.G.cyl, '#2b2235', [0, 0.3, 0], [0.12, 0.06, 0.12], { ink: 0 });
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: '#ffb35a', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
        glow.scale.setScalar(2.4);
        g.add(body, cap, glow); lampG.add(g);
      }
    }
    const on = !done('lamps');
    for (const g of lampG.children) g.visible = on && lit(g.userData.n);
  }
  VES.onBuild(id => { if (id === 'tunnel') { lampG = null; try { glows(); } catch (e) { console.error('[vest] lamps', e); } } });

  // ------------------------------------------------------------ the battle's hooks (DIN's way, js/ch5/mer_noise.js hookBattle): the species
  // (battle/lang.js: the parser names them), the models, the meet lesson and its word, icons, lore, voices, the boss's song and plug-in
  const BIOME = 'ves_tunnel';       // (our own arena, below; a fight that names none gets the lake this far west)
  // ---- the fights' arena ('ves_tunnel', through stage.js's _.arenaBuilders, like ruins_time_battle.js's): the towpath under the hill
  // at night. Stone flags underfoot (grayed round the foes, as every arena's floor), the dark canal behind the fight with the lanterns'
  // light in it, the far wall in dressed stone with the river's old water mark and moss, warm lanterns on brackets, the vault's ribs going
  // up into the dark, silt drifting by the foes. Everyone stands at y 0.
  function stainMat(uni) {
    const m = new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: TK.grad });
    m.onBeforeCompile = sh => {
      sh.uniforms.uStain = uni.uStain; sh.uniforms.uStainC = uni.uStainC;
      sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float uStain; uniform vec2 uStainC; varying vec3 vWPos;\n' + sh.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\nfloat hk = uStain * (1.0 - smoothstep(1.5, 7.5, distance(vWPos.xz, uStainC))) * (0.8 + 0.2 * sin(vWPos.x * 1.7 + vWPos.z * 1.3));\n' +
        'vec3 hg = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))) * vec3(0.97, 0.92, 1.16) + vec3(0.07, 0.06, 0.1);\ndiffuseColor.rgb = mix(diffuseColor.rgb, hg, hk * 0.72);');
    };
    m.customProgramCacheKey = () => 'vest-floor';
    return m;
  }
  function buildArena() {
    const { merge, M4, toon, glowTex } = TK, Gm = TK.G, FN = 13, FF = 42, LX = [-9, 0, 9];
    const P = { fog: '#0f1319', hemiSky: '#a3b4d6', hemiGround: '#2c2b31', sun: '#d2dbff', hemiI: 0.62, sunI: 0.42 };
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(P.fog, FN, FF); scene.background = new THREE.Color(P.fog);
    const uni = { uTime: { value: 0 }, uStain: { value: 1 }, uStainC: { value: new THREE.Vector2(3, 0) } };
    scene.add(new THREE.HemisphereLight(P.hemiSky, P.hemiGround, P.hemiI));
    const sun = new THREE.DirectionalLight(P.sun, P.sunI);
    sun.position.set(2, 16, 8); sun.target.position.set(0, 0, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);
    let sd = 977; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const floor = [], pr = [], far = [];
    // the towpath's flags (staggered rows, a dark bed between them), its curb along the water, the bollards
    pr.push({ geo: Gm.box, m: M4(0, -0.2, 2.3, 44, 0.3, 13.6), color: '#2a292e' });
    for (let z = -4.2, r = 0; z < 9; z += 0.92, r++) for (let x = -21 + (r % 2) * 0.62; x < 21; x += 1.24) floor.push({ geo: Gm.box, m: M4(x, -0.05, z + 0.46, 1.18, 0.1, 0.86), color: ['#5a5860', '#514f57', '#605d65', '#56545b'][Math.floor(R() * 4)] });
    for (let x = -21; x < 21; x += 1.7) pr.push({ geo: Gm.box, m: M4(x + 0.85, 0.06, -4.42, 1.64, 0.3, 0.5), color: R() < 0.5 ? '#6c6872' : '#646069' });
    for (const x of [-12, -6.5, 6.5, 12]) pr.push({ geo: Gm.cyl, m: M4(x, 0.36, -4.4, 0.17, 0.62, 0.17), color: '#3b3a40' }, { geo: Gm.sphere, m: M4(x, 0.68, -4.4, 0.19, 0.1, 0.19), color: '#4a4950' });
    // the far wall: courses and staggered joints, the old water mark, its moss line, two dark culverts, mooring rings
    far.push({ geo: Gm.box, m: M4(0, 4.2, -10.9, 60, 10, 1), color: '#4b4851' });
    for (let y = 0.6, k = 0; y < 9; y += 0.78, k++) {
      far.push({ geo: Gm.box, m: M4(0, y, -10.38, 60, 0.05, 0.04), color: '#37353c' });
      for (let x = -29 + (k % 2) * 0.8; x < 29; x += 1.6) far.push({ geo: Gm.box, m: M4(x, y + 0.39, -10.38, 0.05, 0.74, 0.04), color: '#3c3a41' });
    }
    far.push({ geo: Gm.box, m: M4(0, 0.35, -10.36, 60, 1.9, 0.06), color: '#323b36' }, { geo: Gm.box, m: M4(0, 1.32, -10.35, 60, 0.12, 0.07), color: '#4d6347' });
    for (const x of [-15, 15]) far.push({ geo: Gm.cyl, m: M4(x, 0.4, -10.37, 1.3, 0.08, 1.3, 0, PI / 2), color: '#16181d' }, { geo: Gm.box, m: M4(x, -0.2, -10.37, 2.6, 1.2, 0.08), color: '#16181d' });
    for (const x of [-4.5, 4.5]) far.push({ geo: new THREE.TorusGeometry(0.2, 0.04, 6, 14), m: M4(x, 1.0, -10.3, 1, 1, 1), color: '#2c2a30' });
    // the vault's ribs: from the far wall's foot up over the fight, into the dark
    const ribG = new THREE.TorusGeometry(9.6, 0.34, 6, 40, PI * 0.62);
    for (const x of [-15, -5, 5, 15]) far.push({ geo: ribG, m: M4(x, -0.4, -0.7, 1, 1, 1, PI / 2), color: '#45424b' });
    // the lanterns on their brackets (paper, warm), their light on the wall, on the floor, in the water
    const lights = [];
    for (const x of LX) {
      pr.push({ geo: Gm.box, m: M4(x, 3.2, -10.0, 0.06, 0.06, 0.9), color: '#2c2a30' }, { geo: Gm.cyl, m: M4(x, 3.05, -9.55, 0.03, 0.3, 0.03), color: '#2c2a30' });
      const lan = new THREE.Mesh(Gm.sphere, toon('#ffd27a', { emissive: '#c8701e', rim: 0 })); lan.scale.set(0.26, 0.32, 0.26); lan.position.set(x, 2.7, -9.55); scene.add(lan);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffb35a', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
      gl.scale.setScalar(2.4); gl.position.copy(lan.position); scene.add(gl);
      const l = new THREE.PointLight('#ffb35a', 1.15, 15, 1.5); l.position.set(x, 2.5, -9.0); scene.add(l);
      lights.push({ l, gl, ph: R() * 6 });
    }
    const fl = new THREE.Mesh(merge(floor), stainMat(uni)); fl.receiveShadow = true; scene.add(fl);
    const props = new THREE.Mesh(merge(pr), toon('#ffffff', { vc: 1, rim: 0.15 })); props.castShadow = props.receiveShadow = true; scene.add(props);
    const farM = new THREE.Mesh(merge(far), toon('#ffffff', { vc: 1, rim: 0 })); farM.receiveShadow = true; scene.add(farM);
    // the canal: dark water in slow bands, the lanterns' light in streaks under them
    const wat = new THREE.Mesh(new THREE.PlaneGeometry(70, 6.6).rotateX(-PI / 2), new THREE.ShaderMaterial({
      uniforms: { uTime: uni.uTime, uFog: { value: new THREE.Color(P.fog) } },
      vertexShader: 'varying vec3 vW; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uTime; uniform vec3 uFog; varying vec3 vW; varying float vD;
        void main(){
          float s1 = sin(vW.x * 0.8 - uTime * 0.9 + sin(vW.z * 1.1) * 1.3), s2 = sin(vW.z * 1.7 + sin(vW.x * 0.35 + uTime * 0.4) * 1.5);
          vec3 col = mix(vec3(0.06, 0.11, 0.13), vec3(0.11, 0.19, 0.21), 0.5 + 0.3 * s1 + 0.2 * s2);
          float lan = 0.0;
          for (int i = 0; i < 3; i++) { float lx = -9.0 + float(i) * 9.0; lan += exp(-pow((vW.x - lx) * 0.7, 2.0)) * smoothstep(0.35, 0.95, 0.5 + 0.5 * sin(vW.z * 5.0 + uTime * 1.8 + vW.x * 0.6)); }
          col += vec3(1.0, 0.66, 0.28) * lan * 0.4;
          col = mix(col, uFog, smoothstep(${FN.toFixed(1)}, ${FF.toFixed(1)}, vD));
          gl_FragColor = vec4(col, 1.0);
        }` }));
    wat.position.set(0, -0.55, -7.55); scene.add(wat);
    // silt drifting low round the foes
    const motes = [];
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#b8a67e', transparent: true, opacity: 0, depthWrite: false }));
      s.scale.setScalar(0.22 + R() * 0.12); scene.add(s);
      const a = R() * PI * 2, d = 1.2 + R() * 3.4;
      motes.push({ s, ph: R() * PI * 2, sp: 0.3 + R() * 0.35, ox: Math.cos(a) * d, oz: Math.sin(a) * d * 0.8 - 0.6 });
    }
    function update(t, dt, stainC) {
      uni.uTime.value = t;
      for (const L of lights) { const f = 0.9 + 0.07 * Math.sin(t * 7.3 + L.ph) + 0.05 * Math.sin(t * 13.1 + L.ph * 2); L.l.intensity = 1.15 * f; L.gl.material.opacity = 0.8 * f; }
      for (const w of motes) {
        const k = ((t * w.sp * 0.2 + w.ph / (PI * 2)) % 1);
        w.s.position.set(stainC.x + w.ox + Math.sin(t * 0.7 + w.ph) * 0.4, 0.15 + k * 1.6, stainC.y + w.oz + Math.cos(t * 0.5 + w.ph) * 0.3);
        w.s.material.opacity = Math.sin(k * PI) * 0.3 * (0.4 + 0.6 * uni.uStain.value);
      }
    }
    return { scene, sun, uni, update, P };
  }
  function regArena() {
    const _ = BK(); if (!_) return false;
    _.arenaBuilders = _.arenaBuilders || {};
    if (!_.arenaBuilders[BIOME]) _.arenaBuilders[BIOME] = () => buildArena();
    return true;
  }
  const KINDS = ['ves_clump', 'ves_murk'];
  const SPECIES = {
    zh: { ves_clump: { w: '[泥团|ní tuán]', en: 'silt clump', g: 'm', cl: '个', cls: ['个', '团', '只'], alt: ['[泥球|ní qiú]'] }, ves_murk: { w: '[浑水|hún shuǐ]', en: 'murk', g: 'm', cl: '团', cls: ['团', '个'] } },
    ja: { ves_clump: { w: 'どろだま', en: 'silt clump', g: 'm', alt: ['[泥玉|どろだま]', '[泥団子|どろだんご]'] }, ves_murk: { w: '[濁|にご]り', en: 'murk', g: 'm' } },
  };
  const LORE = {
    ves_clump: { en: 'A silt clump: stirred-up mud bobbing in the dark water. It isn’t bad, just churned up. Calmed, it settles into clean sand.',
      zh: '[泥团|ní tuán] ： [被|bèi] [搅|jiǎo] [起来|qǐ lai] [的|de] [泥|ní] ， [在|zài] [黑|hēi] [水|shuǐ] [里|lǐ] [一|yī] [上|shàng] [一|yī] [下|xià] 。 [它|tā] [不|bù] [坏|huài] ， [只是|zhǐ shì] [乱|luàn] 。 [安静|ān jìng] [下来|xià lai] ， [就|jiù] [沉|chén] [成|chéng] [干净|gān jìng] [的|de] [沙子|shā zi] 。',
      ja: 'どろだま ： かき[回|まわ]された [泥|どろ] が 、 [暗|くら]い [水|みず] の [中|なか] で ぷかぷか [浮|う]いて いる 。 [悪|わる]い もの じゃ ない 。 [静|しず]か に なれば 、 きれい な [砂|すな] に [沈|しず]む 。' },
    ves_murk: { en: 'The Murk: silt the great carp stirred up in seven years of thrashing, full of the storm night’s echoes. It isn’t evil: it’s the river’s fear.',
      zh: '[浑水|hún shuǐ] ： [大鲤鱼|dà lǐ yú] [七|qī] [年|nián] [来|lái] [搅|jiǎo] [起|qǐ] [的|de] [泥|ní] ， [里面|lǐ miàn] [还有|hái yǒu] [那天|nà tiān] [晚上|wǎn shang] [的|de] [回音|huí yīn] 。 [它|tā] [不|bù] [是|shì] [坏|huài] [东西|dōng xi] ， [是|shì] [河|hé] [的|de] [害怕|hài pà] 。',
      ja: '[濁|にご]り ： [七年|しちねん] の あいだ 、 [大鯉|おおごい] が かき[回|まわ]した [泥|どろ] 。 あの [嵐|あらし] の [夜|よる] の こだま が [残|のこ]って いる 。 [悪|わる]い もの じゃ ない 。 [川|かわ] の [怖|こわ]さ だ 。' },
  };
  const SVG = {
    ves_clump: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M10 46 Q8 26 24 20 Q32 10 42 20 Q58 24 54 46 Q32 56 10 46 Z" fill="#3c4c4b" stroke="#2b2235" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="34" r="4" fill="#f4efe2"/><circle cx="40" cy="34" r="4" fill="#f4efe2"/><path d="M20 22 q3 -6 7 -2 M38 18 q4 -5 7 0" stroke="#5b706b" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
    ves_murk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#4a5c59" stroke="#2b2235" stroke-width="2.5" opacity="0.92"><circle cx="18" cy="38" r="13"/><circle cx="46" cy="36" r="14"/><circle cx="32" cy="22" r="14"/></g><path d="M18 40 Q32 30 46 40 Q32 48 18 40 Z" fill="#e8743a" stroke="#2b2235" stroke-width="2"/><path d="M46 40 l8 -6 l-2 12 Z" fill="#f2a04a" stroke="#2b2235" stroke-width="2"/><circle cx="24" cy="39" r="1.8" fill="#2b2235"/></svg>',
  };
  const VOICE = { ves_clump: { m: 46, vow: ['o', 'u', 'o'], len: 0.09, gap: 0.05 }, ves_murk: { m: 34, vow: ['o', 'u', 'a'], len: 0.22, gap: 0.08 } };
  let hooked = false;
  function hookBattle() {
    const _ = BK(); if (!_) return false;
    for (const lg of ['zh', 'ja']) {
      const Lg = _.LANGS && _.LANGS[lg]; if (!Lg || !Lg.species) continue;
      for (const [k, sp] of Object.entries(SPECIES[lg])) if (!Lg.species[k]) { Lg.species[k] = Object.assign({}, sp); delete Lg.I; delete Lg.CJ; }
    }
    regArena();
    if (hooked) return true;
    hooked = true;
    const M = _.M;
    if (M && !M.vestHooked) {
      M.vestHooked = true; const b0 = M.build, p0 = M.pose, br0 = M.brighten, k0 = M.kindOf;
      M.kindOf = k => (KINDS.includes(String(k || '')) ? String(k) : k0(k));
      M.build = o => (o && o.kind === 'ves_clump' ? clumpModel(o) : o && o.kind === 'ves_murk' ? murkModel(o) : b0(o));
      M.pose = (h, F, t, dt) => (h && h.kind === 'ves_clump' ? clumpPose(h, F, t, dt) : h && h.kind === 'ves_murk' ? murkPose(h, F, t, dt) : p0(h, F, t, dt));
      if (br0) M.brighten = (h, k) => (h && KINDS.includes(h.kind) ? undefined : br0(h, k));
    }
    // (its name is a word {mimo} learns like any creature's: the meet lesson the first time, and n.ves_clump in the language engine)
    if (_.NEW_KINDS && !_.NEW_KINDS.includes('ves_clump')) _.NEW_KINDS.push('ves_clump');
    if (typeof LEX !== 'undefined' && LEX.register && !LEX.item('n.ves_clump')) {
      const it = { id: 'n.ves_clump', kind: 'word', en: 'silt clump', g: { zh: 'm', ja: 'm' }, pl: {}, alt: { zh: SPECIES.zh.ves_clump.alt, ja: SPECIES.ja.ves_clump.alt }, icon: 'ves_clump', battle: true,
        zh: SPECIES.zh.ves_clump.w, ja: SPECIES.ja.ves_clump.w };
      LEX.register([it]); if (_.ITEMS && !_.ITEMS.some(x => x.id === it.id)) _.ITEMS.push(it);
    }
    if (typeof ICONS !== 'undefined' && ICONS.add && ICONS.H && ICONS.keys && !ICONS.keys.includes('ves_clump')) {
      const h = ICONS.H;
      ICONS.add('ves_clump', (c, p) => { h.shape(c, p, h.ell(0, 6, 28, 20), '#3c4c4b'); h.shape(c, p, h.ell(-12, -8, 9, 7), '#4a5c59'); h.shape(c, p, h.ell(10, -10, 10, 7), '#4a5c59'); if (p) { h.dot(c, -9, 6, 4, '#f4efe2'); h.dot(c, 9, 6, 4, '#f4efe2'); } });
    }
    if (_.RW && _.RW.KIND_EN) Object.assign(_.RW.KIND_EN, { ves_clump: 'silt clump', ves_murk: 'the Murk' });
    // (the clumps and the murk stole no words: nothing flies free)
    if (_.RW && _.RW.pick && !_.RW.pick._vest) { const pk0 = _.RW.pick; _.RW.pick = function (f) { return f && KINDS.includes(f.species) ? null : pk0.apply(this, arguments); }; _.RW.pick._vest = true; }
    if (_.RW && _.RW.LORE) for (const [k, T0] of Object.entries(LORE)) { const key = k === 'ves_murk' ? 'boss:' + k : k; if (!_.RW.LORE[key]) _.RW.LORE[key] = ['es', 'pt', 'de', 'zh', 'ja'].map(l => T0[l] || T0.en).concat([T0.en]); }
    if (_.UI && _.UI.ICON) {
      for (const k of KINDS) if (!_.UI.ICON[k]) _.UI.ICON[k] = SVG[k];
      const part0 = _.UI.ICON.part; if (part0 && !part0._vest) { _.UI.ICON.part = function (key) { return KINDS.includes(key) ? SVG[key] : part0.apply(this, arguments); }; _.UI.ICON.part._vest = true; }
    }
    // (in a clump fight, «KO!» is «it settles»; the murk's label is its calm, not its hearts)
    const U = _.UI;
    if (U && U.pop && !U.pop._vest) { const pop0 = U.pop; U.pop = function (pos, text, t, o) { if (clumping && text === 'KO!') text = settleWord(); return pop0.call(this, pos, text, t, o); }; U.pop._vest = true; }
    if (U && U.label && !U.label._vest) { const lb0 = U.label; U.label = function (f, html) { return lb0.call(this, f, f && f.species === 'ves_murk' ? murkLabel(f) : html); }; U.label._vest = true; }
    try { if (typeof BFX !== 'undefined' && BFX.VOICES) for (const k of KINDS) if (!BFX.VOICES[k]) BFX.VOICES[k] = VOICE[k]; } catch (e) { /* */ }
    try { if (typeof BOSS_MUSIC !== 'undefined' && BOSS_MUSIC.SONG && !BOSS_MUSIC.SONG.ves_murk) BOSS_MUSIC.SONG.ves_murk = 'ves_carp'; } catch (e) { /* */ }
    _.plugins = _.plugins || {}; if (!_.plugins.ves_murk) _.plugins.ves_murk = PMURK;
    return true;
  }
  const settleWord = () => P(W.settled[lang()] || W.settled.zh, lang()).replace(/\s*[。.]\s*$/, '') + '!';

  // ------------------------------------------------------------ the models: a clump (a dark bobbing blob of silt, two pale dots for eyes,
  // its color a tint in the mud so «the red one» can be told apart; a bit cute, not scary), and the murk (a whirl of silt round the carp)
  const MUD = '#3c4c4b';          // (river silt: VG1's clump's own color)
  const mudOf = c => { try { const m = new THREE.Color(MUD), k = BK() && BK().M && BK().M.COLORS[c]; if (k) m.lerp(new THREE.Color(k), 0.42); return '#' + m.getHexString(); } catch (e) { return MUD; } };
  const anchorsOf = (body, list) => { const a = {}; for (const [n, p] of list) { const o = new THREE.Object3D(); o.position.set(...p); body.add(o); a[n] = o; } return a; };
  function clumpMesh(col, k) {
    const g = new THREE.Group(), dark = '#' + new THREE.Color(col).multiplyScalar(0.8).getHexString();
    g.add(TK.part(TK.G.ico, col, [0, 0.42 * k, 0], [0.52 * k, 0.42 * k, 0.5 * k], { ink: 0.022 }));
    for (const [x, y, z, s] of [[-0.22, 0.78, -0.05, 0.2], [0.2, 0.74, 0.08, 0.17], [0.02, 0.86, -0.18, 0.15]]) g.add(TK.part(TK.G.ico1, dark, [x * k, y * k, z * k], [s * k, s * 0.8 * k, s * k], { ink: 0.016 }));
    for (const s of [-1, 1]) g.add(TK.part(TK.G.sphere, '#f4efe2', [s * 0.15 * k, 0.52 * k, 0.43 * k], [0.075 * k, 0.09 * k, 0.04 * k], { ink: 0, rim: 0 }));
    for (const s of [-1, 1]) g.add(TK.part(TK.G.sphere, dark, [s * 0.42 * k, 0.12 * k, 0.12 * k], [0.14 * k, 0.08 * k, 0.16 * k], { ink: 0.012 }));
    return g;
  }
  function clumpModel(o = {}) {
    const k = o.size === 'big' ? 1.55 : 1, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    body.add(clumpMesh(mudOf(o.color), k));
    const H = 0.95 * k;
    const anchors = anchorsOf(body, [['top', [0, H + 0.1, 0]], ['mid', [0, H * 0.5, 0.3 * k]], ['head', [0, H * 0.7, 0.2]], ['face', [0, H * 0.6, 0.45 * k]], ['feet', [0, 0.05, 0]]]);
    return { root, body, anchors, kind: 'ves_clump', scale: 1, radius: 0.55 * k, height: H, parts: [], labelH: H + 0.45, hover: 0, L: {} };
  }
  function clumpPose(h, F, t) {
    const sd = F.seed || 0;
    h.body.scale.set(F.sx || 1, F.sy || 1, F.sx || 1);
    h.body.position.y = 0.06 + Math.abs(Math.sin(t * 2.4 + sd)) * 0.12;
    h.body.rotation.z = Math.sin(t * 3.1 + sd) * 0.07 + (F.lean || 0) * 0.3;
  }
  // the great carp (VG1's VESB.carp when it's there; else a plain one): gold-red, long whiskers, a torn fin; it lies in the murk's middle
  function carpMesh() {
    // (VG1's: ≈4 m at s 1, its head toward +x: turned so it faces +z like ours, ≈2.2 m long)
    try { if (typeof VESB !== 'undefined' && VESB && VESB.carp) { const c = VESB.carp({ s: 0.55 }); if (c && c.root) { const g = new THREE.Group(); c.root.rotation.y = -PI / 2; g.add(c.root); g.userData.anim = (dt, t) => c.anim(dt, t); if (c.glow) g.userData.glow = k => c.glow(k); return g; } } } catch (e) { console.error('[vest] carp', e); }
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(TK.part(TK.G.sphere, '#e2683a', [0, 0, 0], [0.42, 0.42, 1.15], { ink: 0.02 }));
    body.add(TK.part(TK.G.sphere, '#f2b04a', [0, -0.12, 0.1], [0.34, 0.28, 0.95], { ink: 0 }));
    body.add(TK.part(TK.G.cone, '#d85a30', [0, 0.38, -0.1], [0.06, 0.5, 0.42], { ink: 0.012, rot: [0, 0, 0] }));
    for (const s of [-1, 1]) {
      body.add(TK.part(TK.G.sphere, '#f4efe2', [s * 0.26, 0.12, 0.88], [0.07, 0.07, 0.05], { ink: 0, rim: 0 }));
      body.add(TK.part(TK.G.sphere, '#2b2235', [s * 0.28, 0.12, 0.9], [0.035, 0.035, 0.03], { ink: 0, rim: 0 }));
      const w = TK.part(TK.G.cyl, '#f2c94c', [s * 0.24, -0.12, 1.25], [0.015, 0.7, 0.015], { ink: 0, rot: [PI / 2 - 0.5, 0, s * 0.5] }); body.add(w);
      body.add(TK.part(TK.G.sphere, s < 0 ? '#c94e2a' : '#e8843a', [s * 0.42, -0.18, 0.35], [0.05, 0.22, s < 0 ? 0.18 : 0.3], { ink: 0.01, rot: [0, 0, s * 0.6] }));      // (the left fin torn)
    }
    const tail = new THREE.Group(); tail.position.set(0, 0, -1.1); body.add(tail);
    tail.add(TK.part(TK.G.cone, '#f2a04a', [0, 0, -0.35], [0.06, 0.7, 0.55], { ink: 0.014, rot: [PI / 2, 0, 0] }));
    g.userData.body = body; g.userData.tail = tail;
    return g;
  }
  let FXM = null;          // (the murk fight's state: { f, phase, thin, thrash, … })
  const MURK_OP = 0.46;     // (the puffs' opacity before the murk thins)
  // (the murk lies out in the canal (PMURK.main), the arena's water 0.55 below the towpath: the carp in it, its back and fin above the
  // surface, the whirl low over the water; VG1's carp is ≈1 m tall at s 0.55, from 0.39 below its middle to its fin's tip 0.62 above)
  const CARP_Y = -0.45, WHIRL_Y = -0.5;
  function murkModel() {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const carp = carpMesh(); carp.position.set(0, CARP_Y, 0); carp.rotation.y = PI / 2 - 0.3; body.add(carp);
    const whirl = new THREE.Group(); whirl.position.y = WHIRL_Y; body.add(whirl);
    const blobs = [];
    // (many small, see-through puffs in a wide ring: the gold carp shows through them)
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * PI * 2, r = 1.75 + (i % 3) * 0.3, y = 0.45 + (i % 5) * 0.48;
      const m = new THREE.Mesh(TK.G.ico1, new THREE.MeshToonMaterial({ color: ['#71877f', '#5a6f6a', '#86978d'][i % 3], gradientMap: TK.grad, transparent: true, opacity: MURK_OP, depthWrite: false }));
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.scale.setScalar(0.3 + (i % 4) * 0.08); whirl.add(m); blobs.push({ m, a, r, y, s0: m.scale.x });
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK.glowTex, color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.setScalar(4.2); glow.position.y = CARP_Y + 0.3; body.add(glow);
    const anchors = anchorsOf(body, [['top', [0, 3.3 + WHIRL_Y, 0]], ['mid', [0, 1.5 + WHIRL_Y, 0.9]], ['head', [0, 2.1 + WHIRL_Y, 0.6]], ['face', [0, 1.6 + WHIRL_Y, 1.3]], ['feet', [0, WHIRL_Y, 0]]]);
    return { root, body, carp, whirl, blobs, glow, anchors, kind: 'ves_murk', scale: 1, radius: 1.9, height: 3.0, parts: [], labelH: 3.7 + WHIRL_Y, hover: 0, L: {} };
  }
  function murkPose(h, F, t, dt) {
    const thin = FXM ? FXM.thin : 0, thrash = FXM ? FXM.thrash : 0;
    h.whirl.rotation.y = t * (1.3 - thin * 0.9) + (thrash ? Math.sin(t * 9) * 0.2 : 0);
    for (const b of h.blobs) { const k = 1 - thin * 0.92; b.m.material.opacity = MURK_OP * k; b.m.scale.setScalar(b.s0 * (0.4 + 0.6 * k)); b.m.position.y = b.y + Math.sin(t * 1.7 + b.a) * 0.18 - thin * 0.6; b.m.visible = k > 0.03; }
    const c = h.carp, u = c.userData;
    c.position.y = CARP_Y + Math.sin(t * 1.1) * 0.08;
    c.rotation.y = PI / 2 - 0.3 + Math.sin(t * (0.7 + thrash * 3)) * (0.25 + thrash * 0.35);
    if (u.tail) u.tail.rotation.y = Math.sin(t * (3 + thrash * 6)) * 0.45;
    if (u.anim) { try { u.anim(dt || 0.016, t); } catch (e) { /* */ } }
    h.glow.material.opacity = Math.max(0, thin - 0.4) * 0.8;
  }

  // ------------------------------------------------------------ the clumps in the tunnel (pad coordinates). block: the puzzle they crowd
  // (they must be calmed first); room 'silt': gone with the silt chamber's calm. The rest settle once the murk's gone, or stay until calmed.
  const CLUMPS = {
    o1: { x: -41, z: -4, foes: [{ color: 'red' }] },
    o2: { x: -11, z: -2.5, foes: [{ color: 'blue' }, { color: 'yellow' }] },
    g1: { x: 3.5, z: -7.5, foes: [{ color: 'red' }, { color: 'green' }], block: 'grille' },
    g2: { x: 6.5, z: -2.5, foes: [{ color: 'yellow' }, { color: 'blue' }], block: 'grille' },
    s1: { x: 15.6, z: -4.2, foes: [{ color: 'green' }, { color: 'red' }], block: 'silt', room: 'silt' },
    o3: { x: 33.5, z: -6.5, foes: [{ color: 'white' }] },          // (past the mound: met on the way to the gate, once it's gone)
  };
  const BIG = [{ color: 'yellow', size: 'big', hp: 14 }, { color: 'red', hp: 5 }, { color: 'blue', hp: 5 }];
  let dueA = null;
  function shown(id) {
    const c = CLUMPS[id], cal = T().calmed || {};
    if (!c || cal[id] || done('carp')) return false;
    if (c.block && done(c.block)) return false;
    if (c.room === 'silt' && done('silt')) return false;
    return dueA !== null ? dueA : due('a');
  }
  const blockers = part => Object.keys(CLUMPS).filter(id => CLUMPS[id].block === part && shown(id));
  // the overworld clump: VG1's VESB.clump, or ours (same mud, a settle of its own: it slumps into a little sand mound)
  function owClump() {
    // (VG1's: its eyes toward +x, turned to face +z like ours; settle() sinks it into its little heap of sand)
    try { if (typeof VESB !== 'undefined' && VESB && VESB.clump) { const c = VESB.clump({ s: 1.1, seed: Math.floor(Math.random() * 50) }); if (c && c.root) { const root = new THREE.Group(); c.root.rotation.y = -PI / 2; root.add(c.root); return { root, anim: (dt, t) => c.anim(dt, t), settle: () => c.settle(), vg1: true }; } } } catch (e) { console.error('[vest] clump', e); }
    const root = new THREE.Group(), m = clumpMesh(MUD, 1.1); root.add(m);
    let st = -1;
    const sand = TK.part(TK.G.sphere, '#d8c49a', [0, 0.02, 0], [0.6, 0.12, 0.6], { ink: 0.01 }); sand.visible = false; root.add(sand);
    return {
      root,
      anim(dt, t) {
        if (st >= 0) { st = Math.min(1, st + dt * 1.2); m.scale.set(1 + st * 0.3, Math.max(0.05, 1 - st), 1 + st * 0.3); m.position.y = -st * 0.25; sand.visible = st > 0.5; sand.scale.set(0.6 * st, 0.12, 0.6 * st); return; }
        m.position.y = 0.05 + Math.abs(Math.sin(t * 2.4 + root.id)) * 0.14; m.rotation.z = Math.sin(t * 3 + root.id) * 0.08;
      },
      settle() { st = 0; },
    };
  }
  const INST = {};
  function inst(id, b) {
    let I = INST[id];
    if (I && I.b === b) return I;
    const c = CLUMPS[id], m = owClump();
    m.root.name = 'vest-clump-' + id; b.root.add(m.root);
    I = INST[id] = { id, b, m, x: c.x, z: c.z, settling: 0 };
    return I;
  }
  let fightCool = 0, clumping = false;
  VES.tick((dt, t, cur) => {
    if (cur !== 'tunnel' || !VES.inside) return;
    const b = VES.BUILT && VES.BUILT.tunnel, g = G(); if (!b || !g) return;
    fightCool = Math.max(0, fightCool - dt);
    dueA = due('a');
    try {
      const Y = g.sim.you, p = VES.PADS.tunnel, lx = Y.x - p.x, lz = Y.z - p.z;
      const calm = !VES.busy && !(typeof STORY !== 'undefined' && STORY.busy) && !g.sim.lock && !(g.state && g.state.teaching) && isCl(lang());
      for (const id of Object.keys(CLUMPS)) {
        const on = shown(id); let I = INST[id];
        if (I && I.b !== b) I = null;
        if (I && I.settling > 0) { I.settling -= dt; I.m.anim(dt, t); if (I.settling <= 0) I.settled = true; continue; }
        if (I && I.settled) continue;          // (its little heap of sand stays, till the pad is made again)
        if (!on) { if (I) I.m.root.visible = false; continue; }
        I = inst(id, b); I.m.root.visible = true;
        const c = CLUMPS[id], dx = lx - I.x, dz = lz - I.z, d = Math.hypot(dx, dz);
        if (calm && d < 6 && d > 0.9) { I.x += dx / d * dt * 1.7; I.z += dz / d * dt * 1.7; }
        else if (!calm || d >= 6) { I.x += (c.x - I.x) * Math.min(1, dt * 0.7); I.z += (c.z - I.z) * Math.min(1, dt * 0.7); }
        I.m.root.position.set(I.x, b.ground ? b.ground(I.x, I.z) : 0, I.z); I.m.root.rotation.y = Math.atan2(dx, dz);
        I.m.anim(dt, t);
        if (calm && d < 1.3 && !fightCool) { fightCool = 3; STORY.run(() => clumpFight(id)); }
      }
    } finally { dueA = null; }
  });
  // a fight with silt clumps (their hearts follow {mimo}'s strength, as the noise's do: a fight still takes a few sentences)
  async function fightFoes(specs, o = {}) {
    hookBattle();
    const g = G(); let pw = 1;
    try { const R = BK() && BK().RW; pw = Math.max(1, (R && R.mimo && R.mimo().power) || 1); } catch (e) { pw = 1; }
    const Y = g.sim.you;
    clumping = true;
    try { return await g.fight({ foes: specs.map(s => Object.assign({ kind: 'ves_clump', size: 'small' }, s, { hp: Math.round((s.hp || 6) * pw) })), place: { x: Y.x, z: Y.z, biome: BIOME } }); }
    finally { clumping = false; }
  }
  async function meetClumps() {
    const m = T().met || (T().met = {}); if (m.clumps) return;
    m.clumps = 1; save(); gather(); await line('keeper', 'clumpMeet');
  }
  // a clump on the towpath: won, it settles into sand for good; lost, you're back a few steps and it waits
  async function clumpFight(id) {
    const c = CLUMPS[id]; if (!c || VES.busy || !shown(id)) return null;
    VES.busy = true; VES.lock(true);
    let r = null;
    try {
      await meetClumps();
      r = await fightFoes(c.foes.map(f => Object.assign({ hp: 6 }, f)));
      const I = INST[id];
      if (r && r.outcome === 'win') {
        const s = T(); (s.calmed = s.calmed || {})[id] = 1; save();
        if (I) { I.settling = 1.4; try { I.m.settle(); } catch (e) { /* */ } try { const p = VES.PADS.tunnel; G().w3d.fx.puff(p.x + I.x, p.y + 0.2, p.z + I.z, 10, 0.3, '#d8c49a'); } catch (e) { /* */ } }
        snd('poof'); try { UI.toast(`${settleWord()} · It settled into clean sand.`); } catch (e) { /* */ }
      } else {
        // (back a few steps, away from it; it drifts home)
        try { const Y = G().sim.you, p = VES.PADS.tunnel, ix = I ? p.x + I.x : p.x + c.x, iz = I ? p.z + I.z : p.z + c.z, dx = Y.x - ix, dz = Y.z - iz, d = Math.hypot(dx, dz) || 1; Y.x += dx / d * 3; Y.z += dz / d * 3; if (I) { I.x = c.x; I.z = c.z; } } catch (e) { /* */ }
        think('The clumps bumped you back. Catch your breath, and try again.', 4.5);
      }
    } catch (e) { console.error('[vest] clump fight', e); }
    finally { VES.lock(false); VES.busy = false; fightCool = 3; }
    return r;
  }
  // the big one out of the mound (the boat song first)
  async function bigClump() { await meetClumps(); return fightFoes(BIG); }

  // ------------------------------------------------------------ the prompts on the tunnel pad
  VES.items('tunnel', () => {
    const b = VES.BUILT && VES.BUILT.tunnel; if (!b || !isCl(lang())) return [];
    const out = [], add = (k, label, fn) => { const s = b.spots[k]; if (s) out.push({ x: s.x, z: s.z, r: 2.0, label, run: () => run(fn) }); };
    if (!done('sluice')) add('levers', 'The levers', levers);
    if (!done('lamps')) for (const n of [1, 2, 3]) if (!lit(n)) add('lamp' + n, 'The lantern', () => lamp(n));
    if (!done('grille')) add('grille', 'The grille', grille);
    if (!done('silt')) add('boat', 'The old boat', boat);
    return out;
  });

  // ------------------------------------------------------------ the boss: the murk round the great carp (a plug-in on the battle's
  // machinery, marsh_time_boss.js's PGA way: setup · main · foePhase · floor · end). Nothing in it is hit: you talk. Ask it (why it's
  // angry, what happened, if it's scared), listen (the storm night's echoes in the silt: the keeper's four lines, the rain, the town; what
  // was said, and whose voice), calm it (comfort it; the keeper says sorry; the boat song's answer, all of you). A command bounces off
  // («Don't hit it!»); its splashes of silt are dodged (your hearts never go under one). It ends calm: the silt sinks, the carp shines.
  const PH_EN = { 1: 'Ask it', 2: 'Listen', 3: 'Calm it' };
  const esc = s => str(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cjHtml = (s, l = lang()) => { try { return isCl(l) && typeof CJK !== 'undefined' ? CJK.html(str(s), { lang: l }) : esc(s); } catch (e) { return esc(s); } };
  function murkLabel(f) {
    const l = lang(), sp = SPECIES[l] && SPECIES[l].ves_murk, F = FXM && FXM.f === f ? FXM : null, ph = F ? F.phase : 1;
    const name = sp ? cjHtml(sp.w, l) : 'The Murk', left = F ? Math.max(0, 1 - F.thin) : 1;
    return `<div class="bt-chips"><span class="bt-chip name">${name}</span></div><div class="bt-hpbar"><i style="width:${Math.round(100 * left)}%"></i><span>${['💬', '👂', '🎵'][ph - 1] || '💬'} ${PH_EN[ph] || ''}</span></div>`;
  }
  // a task in the battle's box, graded as yours (this file's grader), not as a command: → { kind 'answer', grade } · { kind 'miss', grade } ·
  // { kind 'peek' } («?»: show me) · a command (it bounces off). Esc throws the battle's FLEE.
  async function answerAsk(K, it, hint) {
    const _ = BK(), Pp = _ && _.P, l = lang();
    if (!Pp || !it) return K.askOrFlee('command');
    const parse0 = Pp.parse, cj = _.cj, idk0 = cj && cj.isIdk;
    Pp.parse = function (text, ctx) {
      if (idk0 && idk0.call(cj, text)) return { ok: true, kind: 'peek', raw: text, clauses: [], untaught: [], previewHtml: '' };
      const g = grade(it, text, l);
      if (g.ok) return { ok: true, kind: 'answer', raw: text, grade: g, clauses: [], untaught: [], previewHtml: '<b>Your answer</b>' };
      let r0 = null; try { r0 = parse0.call(this, text, ctx); } catch (e) { r0 = null; }
      if (r0 && r0.ok && r0.kind === 'command') return r0;
      return { ok: true, kind: 'miss', raw: text, grade: g, clauses: [], untaught: [], previewHtml: '' };
    };
    if (idk0) cj.isIdk = () => false;
    try {
      const pr = K.askOrFlee('command', { hint });
      // (the box says what this turn is: speak to it, the frame to fill)
      try { const e = _.UI.U.e; e.plabel.textContent = enM(it.en); e.input.placeholder = it.frame ? `«${P(it.frame, l)}»` : ''; } catch (e) { /* */ }
      return await pr;
    } finally { Pp.parse = parse0; if (idk0) cj.isIdk = idk0; }
  }
  // who speaks in the fight: the murk (the foe), and the keeper and the engineer behind you (their own figures, if FIN can draw them)
  function speakers(K) {
    const out = {}, AC = K.A;
    const spots = { keeper: [-5.0, -0.6], eng: [-4.4, -2.2] };
    for (const [k, [x, z]] of Object.entries(spots)) {
      const st = { kind: 'vest', x, y: 0, z, hx: x, hz: z, talk: 0, flash: 0, hidden: false };
      try {
        if (typeof FIN !== 'undefined' && FIN.person && K.ST && K.ST.prop) {
          const id = k === 'keeper' ? 'v.keeper' : 'v.eng', Pp = FIN.person(id, Object.assign({}, lookOf(id) || LOOKS[id]), null, { x, z, yaw: Math.atan2((AC.you ? AC.you.x : 0) + 6 - x, 0.2) });
          const top = new THREE.Object3D(); top.position.y = (Pp.api.top || 1.8) / (Pp.h || 1) + 0.12; Pp.g.add(top);
          K.ST.prop(Pp.g); st.h = { anchors: { top }, root: Pp.g }; st.rig = Pp;
          const ex = K.ST.S && K.ST.S.extra && K.ST.S.extra.find(e => e.obj === Pp.g);
          if (ex) ex.fn = () => { const talk = K.G.t < (st.talkUntil || 0); Pp.body.position.y = talk ? Math.abs(Math.sin(K.G.t * 9)) * 0.04 : 0; Pp.body.rotation.z = talk ? Math.sin(K.G.t * 5) * 0.03 : 0; };
        }
      } catch (e) { console.error('[vest] fight rigs', e); }
      out[k] = st;
    }
    return out;
  }
  // a line in the fight, whole in the language (EN on request): o.speak: out loud too (the echoes: CJK's voice, not the foe's)
  function bline(K, st, x, o = {}) {
    const l = lang(), t = x && (x[l] || x.zh); if (!t) return 0;
    const dur = o.dur || Math.min(7, 2.4 + P(t, l).length * 0.12);
    // (a beginner, before the weave's whole lines begin: every line is mixed, the English with the words they know in the language,
    // the keeper's and the engineer's too, sung or said out loud (the voice still says it whole); only the echoes you're asked about stay
    // as they were said. The user, 2026-12-28: no text all in the language for a beginner)
    let mx = null;
    if (!/\becho\b/.test(o.cls || '')) try { if (typeof STORY !== 'undefined' && STORY.mixHTML && typeof UI !== 'undefined' && UI.wholeStarted && !UI.wholeStarted(LEX.weave())) { const m = STORY.mixHTML(fillM(t, l), enM(x.en), { key: 'vest:' + x.en, whole: true }); if (m && !m.full && m.html) mx = m.html; } } catch (e) { mx = null; }
    if (mx) { K.say(st, mx, { cls: o.cls || (st.kind === 'vest' ? 'coach' : 'foe boss'), en: enM(x.en), dur, html: true }); if (o.speak) { try { CJK.say(t, l); } catch (e) { /* */ } } return dur; }
    // (o.html: drawn whole in the language without the voice, e.g. {mimo}'s part of the chorus: its own bubbles go through the weave)
    if (o.speak || o.html) { K.say(st, cjHtml(t, l), { cls: o.cls || 'foe boss', en: enM(x.en), dur, html: true }); if (o.speak) { try { CJK.say(t, l); } catch (e) { /* */ } } }
    else K.say(st, fillM(t, l), { cls: o.cls || (st.kind === 'vest' ? 'coach' : 'foe boss'), en: enM(x.en), dur });
    return dur;
  }
  // a tip from the keeper, in English (his words as written: not through the language's notation)
  const btip = (K, st, tip, dur = 4.8) => { try { K.say(st, esc(tip), { cls: 'coach', html: true, dur }); } catch (e) { /* */ } };
  // the murk's turn: a splash of silt at you or {mimo}, up high or down low, shouted first and dodged out loud (↑ / ↓ at the hit). Only
  // a splash: it never takes your last heart.
  async function splash(K) {
    const { G: BG, A: AC, ST } = K, f = FXM && FXM.f; if (!f || BG.hearts <= 1) return;
    const high = Math.random() < 0.5, tgt = Math.random() < 0.5 ? AC.mimo : AC.you, l = lang();
    const dw = BG.L && BG.L.dodgeWords ? BG.L.dodgeWords(BG.tier) : null, where = (dw && (high ? dw.high : dw.low)) || (high ? '↑' : '↓');
    const cry = P(B.roar[l] || B.roar.zh, l);
    ST.shot('action', f, tgt, { yaw: 0.04, up: 0.7 });
    K.say(f, `${cry} … ${where}`, { cls: 'foe shout boss', en: `${B.roar.en} ${high ? 'up high' : 'down low'}`, dur: K.readTime(cry + where) + 2.0 });
    K.emit('shout', { text: cry, high, foe: f, boss: true }); K.dodgeHint(true);
    await K.wait(K.readTime(cry + where) + 0.15);
    K.emit('windup', { foe: f, high, boss: true }); FXM.thrash = 1;
    const tp = K.timingWindow(BG.t + 0.8, high ? 'ArrowDown' : 'ArrowUp', () => ST.worldOf(tgt, 'mid'), { onPress: code => K.dodgeMove(tgt, code) });
    const blob = TK.part(TK.G.ico1, MUD, [0, 0, 0], [0.3, 0.24, 0.3], { ink: 0.02 }), a = ST.worldOf(f, 'face'), b = ST.worldOf(tgt, high ? 'top' : 'feet');
    ST.prop(blob); blob.position.copy(a);
    await K.along(0.8, u => { blob.position.lerpVectors(a, b, u * 1.06); blob.position.y += Math.sin(u * PI) * (high ? 0.45 : 0.12); blob.rotation.x += 0.2; });
    const g = await tp;
    try { const p = blob.position; ST.S.fx.puff(p.x, p.y, p.z, 8, 0.22, '#6f807a'); } catch (e) { /* */ }
    ST.dropProp(blob); FXM.thrash = 0;
    K.dodgeResult(f, tgt, g, 1, {});
    if (BG.hearts < 1) { BG.hearts = 1; K.UI.hearts(BG.hearts, BG.maxHearts, BG.name); }
    await K.wait(0.4);
  }
  // a command: it bounces off the murk before {mimo} even moves (a soft thud of silt, no harm), and the keeper stops you
  async function bounce(K) {
    const { ST } = K, f = FXM.f;
    try { ST.shake(0.1, 0.22); snd('land', 12); const p = ST.worldOf(f, 'mid'); ST.S.fx.puff(p.x, p.y, p.z, 10, 0.24, '#6f807a'); } catch (e) { /* */ }
    FXM.thrash = 1; await K.wait(0.6); FXM.thrash = 0;
    await K.wait(bline(K, FXM.who.keeper, B.noHit) * 0.8);
  }
  // one task, asked until it's said: a miss gets the keeper's tip (and, while it's afraid, a splash); «?» shows the whole sentence (two
  // letters down); a command bounces off. o: { none (the tip when nothing's right), onMiss(), splash (on a miss: true) } → the letter
  async function turn(K, id, o = {}) {
    const AC = K.A, l = lang(), it = task(id, l), S = FXM.who;
    if (o.none) it.none = o.none;
    const frame = P(it.frame, l);
    let misses = 0, peeked = false, hint = `«${frame}» · Stuck? ? shows the whole sentence.`;
    try { K.UI.rung(`${esc(enM(it.en))}: <b>«${esc(frame)}»</b>`); } catch (e) { /* */ }
    for (;;) {
      K.G.turn++; K.refreshLabels();
      const r = await answerAsk(K, it, hint);
      if (r && r.kind === 'answer') {
        const letter = down(r.grade.letter, misses + (peeked ? 2 : 0));
        FXM.letters.push(letter);
        try { K.UI.toast(`${letter} · ${r.grade.kind === 'short' ? r.grade.tip : peeked ? 'Right, with the example' : misses ? 'Right, on another try' : 'Just right!'}`, K.G.t, 2.4); } catch (e) { /* */ }
        try { if (CJK.mode && CJK.mode() === 'chars') CJK.used(r.raw, it.model, { lang: l }); } catch (e) { /* */ }
        K.say(AC.you, r.raw, { cls: 'you', dur: 2.2 }); snd(letter === 'S' ? 'chest' : 'review');
        await K.wait(1.3);
        try { K.UI.rung(null); } catch (e) { /* */ }
        return letter;
      }
      if (r && r.kind === 'peek') { peeked = true; hint = `Like this: «${P(it.model, l)}»`; continue; }
      if (r && r.kind === 'miss') {
        misses++; snd('wrong');
        const g = r.grade, tip = g.tip && (g.kind !== 'none' || misses < 2) ? g.tip : misses >= 2 ? `Like this: «${P(it.model, l)}»` : `Not quite… «${frame}»`;
        K.say(AC.you, r.raw, { cls: 'you', dur: 1.6 }); await K.wait(0.9);
        btip(K, S.keeper, tip); hint = tip;
        if (o.onMiss) { try { await o.onMiss(misses); } catch (e) { /* */ } }
        await K.wait(2.2);
        if (o.splash !== false) await splash(K);
        continue;
      }
      if (r && r.kind === 'command') await bounce(K);
      else if (r) { try { await K.perform(r); } catch (e) { if (e === K.FLEE) throw e; console.error('[vest] perform', e); } }
      if (o.splash !== false) await splash(K);
    }
  }
  const thinTo = (K, k, sec = 1.2) => { const t0 = FXM.thin; return K.along(sec, u => { FXM.thin = t0 + (k - t0) * u; }).then(() => K.refreshLabels()); };
  const hasSong = n => { try { return typeof Sound !== 'undefined' && !!Sound.songs && Sound.songs.includes(n); } catch (e) { return false; } };
  const PMURK = {
    setup(K) {
      const f = K.G.foes.find(x => x.species === 'ves_murk'); if (!f) { FXM = null; return; }
      FXM = { f, phase: 1, thin: 0, thrash: 0, letters: [], who: null };
      f.isBoss = true; f.noAuto = true;
    },
    floor: f => (f && f.species === 'ves_murk' ? 1 : 0),
    async main(K) {
      const { G: BG, A: AC, ST } = K; if (!FXM) return 'flee';
      const f = FXM.f, l = lang(), S = FXM.who = speakers(K);
      // (out in the canal behind the towpath, the carp in the water, like the ruins' moray in its sea; the canal is z −4.25 to −10.85,
      // and its blob shadow, drawn on the towpath's height, would hang over the water: never drawn)
      f.hz = Math.min(f.hz, -6.0); BG.winLine = null; f.x = f.hx; f.z = f.hz; f.hidden = false;
      try { if (f.shadow && f.shadow.material) { f.shadow.material = f.shadow.material.clone(); f.shadow.material.visible = false; } } catch (e) { /* */ }
      await K.intro({ foes: false });
      K.refreshLabels();
      ST.shot('focus', AC.mimo, f, { up: 1.2, dist: 11 });
      FXM.thrash = 1; snd('swoosh'); K.emit('boss', { foe: f });
      await K.wait(bline(K, f, B.roar) * 0.7); FXM.thrash = 0;
      await K.wait(bline(K, S.keeper, B.dont) * 0.85);
      // 1 · ask it: why it's angry, what happened, if it's scared (it answers in a whisper of silt: said out loud)
      for (const [id, ans] of [['a1', B.ans1], ['a2', B.ans2], ['a3', B.ans3]]) {
        await turn(K, id);
        ST.shot('focus', AC.you, f, { up: 1.0, dist: 9 });
        await K.wait(bline(K, f, ans, { speak: true }) * 0.9);
        await thinTo(K, FXM.thin + 0.12);
        if (id !== 'a3') await splash(K);
      }
      // 2 · listen: the storm night, still in the silt (the rain, the keeper's four shouts, the town), then what you heard
      FXM.phase = 2; K.refreshLabels(); snd('echo');
      ST.shot('focus', f, f, { up: 1.4, dist: 10 });
      await K.wait(bline(K, S.keeper, B.listen) * 0.9);
      for (const k of ['rain', 'echo1', 'echo2', 'town1', 'echo3', 'town2', 'echo4']) {
        FXM.thrash = k === 'echo3' ? 1 : 0;
        await K.wait(bline(K, f, B[k], { speak: true, cls: 'foe boss echo' }) * 0.8 + 0.4);
      }
      FXM.thrash = 0;
      const again = k => () => K.wait(bline(K, f, B[k], { speak: true, cls: 'foe boss echo' }) * 0.8);
      await turn(K, 'l1', { onMiss: again('echo1') }); await thinTo(K, FXM.thin + 0.08);
      await turn(K, 'l2', { onMiss: again('echo3') }); await thinTo(K, FXM.thin + 0.08);
      await K.wait(bline(K, S.keeper, B.heard) * 0.7);
      await turn(K, 'l3', { onMiss: again('echo4'), none: `Whose voice was it? The keeper went pale when he heard it: «${P(TASKS.l3[l].model, l)}»` });
      ST.shot('focus', AC.you, S.keeper, { up: 0.9, dist: 7 });
      await K.wait(bline(K, S.keeper, B.myVoice) * 0.9); await thinTo(K, FXM.thin + 0.1);
      // 3 · calm it: comfort it, the keeper's sorry, and the boat song's answer, all together
      FXM.phase = 3; K.refreshLabels();
      ST.shot('focus', AC.mimo, f, { up: 1.0, dist: 10 });
      await turn(K, 'c1', { splash: false });
      await thinTo(K, FXM.thin + 0.12);
      if (hasSong('ves_carp_calm')) { try { Sound.setSong('ves_carp_calm'); } catch (e) { /* */ } }
      ST.shot('focus', S.keeper, f, { up: 1.0, dist: 9 });
      await K.wait(bline(K, S.keeper, B.sorry, { speak: true, cls: 'coach' }) + 0.6);
      await K.wait(bline(K, S.eng, B.singNow) * 0.9);
      await K.wait(bline(K, S.keeper, L.songLast, { speak: true, cls: 'coach' }) * 0.9);
      await turn(K, 'song', { splash: false });
      // (everyone answers: you, {mimo}, the keeper and the engineer)
      snd('sing'); K.setMood(AC.mimo, 'happy', 3);
      for (const st of [AC.mimo, S.keeper, S.eng]) bline(K, st, L.songAnswer, { cls: st === AC.mimo ? 'mimo' : 'coach', dur: 3.2, html: true });
      ST.shot('wide');
      await thinTo(K, 1, 2.6);
      try { const u = f.h && f.h.carp && f.h.carp.userData; if (u && u.glow) u.glow(1); } catch (e) { /* */ }
      snd('chime'); try { const p = ST.worldOf(f, 'mid'); ST.S.fx.sparkle(p.x, p.y + 0.6, p.z, 26, ['#ffd27a', '#fff3a0']); } catch (e) { /* */ }
      await K.wait(bline(K, f, B.quiet, { speak: true }) + 0.3);
      f.calmed = true; f.hp = 0; f.alive = false;
      try { K.UI.labelRemove(f); } catch (e) { /* */ }
      return 'win';
    },
    async foePhase(K) { if (FXM && FXM.phase < 3) await splash(K); },
    async end(K, outcome) {
      if (outcome === 'flee') await K.fleeScene(); else if (outcome === 'lose' && K.loseScene) await K.loseScene();
      else if (outcome === 'win') await K.wait(0.8);
      try { for (const st of Object.values((FXM && FXM.who) || {})) if (st.h && st.h.root) K.ST.dropProp(st.h.root); } catch (e) { /* */ }
    },
  };

  // ------------------------------------------------------------ the scenes' moving parts: ANIMS run every frame on the tunnel pad; a scene
  // you can skip (Esc or a click: its waits end at once)
  const ANIMS = new Set();
  VES.tick((dt, t, cur) => { if (cur !== 'tunnel' || !ANIMS.size) return; for (const a of [...ANIMS]) { try { if (a(dt, t) === false) ANIMS.delete(a); } catch (e) { ANIMS.delete(a); console.error('[vest] anim', e); } } });
  async function skippable(fn) {
    let skip = false, wake = null;
    const go = () => { skip = true; if (wake) { const w = wake; wake = null; w(); } };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); go(); } };
    addEventListener('keydown', onKey, true); addEventListener('pointerdown', go, true);
    const sw = s => (skip ? Promise.resolve() : Promise.race([wait(s), new Promise(r => { wake = r; })]));
    try { await fn(sw, () => skip); } finally { removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', go, true); }
  }
  const padW = (x, y, z) => { const p = VES.PADS.tunnel; return { x: p.x + x, y: p.y + y, z: p.z + z }; };
  const waterY = b => (b && typeof b.water === 'number' ? b.water : b && b.placeholder ? 0.03 : -0.35);
  // the great carp, free: it swims off east into the cave lake behind the gate and dives (≈4 s; VG1's carp, else ours)
  async function carpFree() {
    const b = VES.BUILT && VES.BUILT.tunnel; if (!b) return;
    const s = spot('gate') || { x: 50, z: -4 }, wy = waterY(b);
    let c = null;
    try { if (typeof VESB !== 'undefined' && VESB && VESB.carp) { c = VESB.carp({ s: 0.6 }); if (c && c.glow) c.glow(1); } } catch (e) { c = null; }
    if (!c || !c.root) { const g = carpMesh(); g.rotation.y = PI / 2; c = { root: new THREE.Group(), anim: g.userData.anim || null }; c.root.add(g); }
    // (the build's murk clears first: its whirl and haze fade, the glint goes; the pad's next build has none)
    const pt = b.parts || {}, mats = [];
    if (pt.glint) pt.glint.visible = false;
    if (pt.murk && pt.murk.traverse) pt.murk.traverse(n => { if (n.material) for (const m of [].concat(n.material)) mats.push([m, m.opacity, m.transparent]); });
    let fade = pt.murk ? 0 : 1;
    // (it swims east through the gate's opening, leaps the jammed sluice (VG1's: its top 1.2 m over the water, x 60) and dives in the lake)
    const root = c.root, x0 = s.x + 1.5, x1 = Math.max(x0 + 8, 65.5); root.position.set(x0, wy, 7); b.root.add(root);
    let u = 0;
    const a = (dt, t) => {
      if (fade < 1) {
        fade = Math.min(1, fade + dt / 1.4);
        for (const [m, o0] of mats) { m.transparent = true; m.opacity = o0 * (1 - fade); }
        if (fade >= 1) { pt.murk.visible = false; for (const [m, o0, tr] of mats) { m.opacity = o0; m.transparent = tr; } }
      }
      if (!root.parent) return false;
      u = Math.min(1, u + dt / 4.6); if (c.anim) c.anim(dt, t);
      const x = x0 + u * (x1 - x0), j = Math.max(0, Math.min(1, (x - 57.4) / 5.2)), leap = Math.sin(j * PI);
      root.position.x = x; root.position.z = 7 - Math.sin(u * PI) * 1.4;
      root.position.y = wy + Math.sin(t * 1.6) * 0.05 + leap * 2.3 - Math.max(0, u - 0.86) * 6;
      root.rotation.y = -Math.cos(u * PI) * 0.16; root.rotation.z = j > 0 && j < 1 ? Math.cos(j * PI) * 0.55 : u > 0.86 ? -0.5 : 0;
      return u < 1 || fade < 1;
    };
    ANIMS.add(a);
    try { VES.shot([s.x - 4.5, 3.1, 1.4], [s.x + 8, 0.4, 6.5], 0.9); } catch (e) { /* */ }
    snd('chime');
    try { const w = padW(x0, wy + 0.4, 7); G().w3d.fx.sparkle(w.x, w.y, w.z, 24, ['#ffd27a', '#fff3a0']); } catch (e) { /* */ }
    gather(); await line('keeper', 'carpFree');
    await skippable(async (sw, skipped) => { while (ANIMS.has(a) && !skipped()) await sw(0.3); });
    ANIMS.delete(a); if (root.parent) root.parent.remove(root);
    if (fade < 1 && pt.murk) { pt.murk.visible = false; for (const [m, o0, tr] of mats) { m.opacity = o0; m.transparent = tr; } }
  }
  // the Dragon Gate (VES.beforeErrand 'tunnel.gate', main act 3's chapter 4): the boss. Won: the carp is free (VES.tunnelSet('carp')), it
  // swims off, and the chapter goes on (true). Lost or run from: back on the towpath, the errand still open (false).
  let bossing = false;
  async function boss() {
    if (done('carp')) return true;
    if (!due('b')) { await notYet(); return false; }
    if (!done('silt')) { think('The silt mound still blocks the way. The old boat first: the boat song.', 5); return false; }
    if (bossing) return false;
    bossing = true;
    const was = VES.songOverride; VES.songOverride = 'ves_carp';
    try {
      VES.lock(true);
      gather(); look('gate', 1.6, 7, 3.2);
      await line('keeper', 'gateSee'); await line('eng', 'gateAfraid');
      hookBattle();
      const g = G(), Y = g.sim.you;
      const r = await g.fight({ foes: [{ kind: 'ves_murk', color: 'white', size: 'big', hp: 30 }], place: { x: Y.x, z: Y.z, biome: BIOME }, boss: 'ves_murk' });
      // (the flag after the swim: it remakes the pad (no murk, the carp in the lake), and that waits for a quiet moment anyway)
      // (lead: won, the music calms with the carp: VG1's «The Carp, Calm», through the swim-off and the wheel)
      if (r && r.outcome === 'win') { VES.songOverride = 'ves_carp_calm'; try { await carpFree(); } finally { tset('carp'); } return true; }
      think('The murk churned up again. Catch your breath, then go back to the Dragon Gate.', 5.5);
      return false;
    } catch (e) { console.error('[vest] boss', e); return false; }
    finally { VES.songOverride = was; VES.lock(false); bossing = false; }
  }
  // the wheel (VES.beforeErrand 'tunnel.wheel', after the boss): the keeper and the engineer at its rim with you, «one, two, three… turn!»,
  // it grinds round, the gate lifts with a boom, the upper river rushes through. ≈10 s, skippable; the camera stays in the tunnel.
  // The build's wheel and gate move if it names them (b.wheel / b.gate, or parts named 'wheel' / 'gate'); on the placeholder, ours.
  let wheelOn = false;
  function wheelOf(b) {
    // (VG1's build: b.parts.wheel turns on x, b.parts.panel (the gate's sluice) rises to where the river-up build has it: y 1.05)
    const pt = b.parts || {}, named = n => (pt[n] && pt[n].isObject3D ? pt[n] : b[n] && b[n].isObject3D ? b[n] : b.root.getObjectByName(n)) || null;
    let wh = named('wheel'), gt = named('panel') || named('gate'), mine = null;
    const axis = wh && wh === pt.wheel ? 'x' : 'z', rise = gt && gt === pt.panel ? Math.max(0, 1.05 - gt.position.y) : 2.2;
    if (!wh && b.placeholder) {
      const w = spot('wheel') || { x: 56, z: -9 };
      mine = new THREE.Group(); mine.name = 'vest-wheel'; mine.position.set(w.x, 1.55, w.z - 1.9); b.root.add(mine);
      wh = new THREE.Group(); mine.add(wh);
      const iron = '#4a4f57';
      wh.add(TK.part(TK.G.cyl, '#6b4a2e', [0, 0, 0], [0.16, 0.5, 0.16], { ink: 0.01, rot: [PI / 2, 0, 0] }));
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; wh.add(TK.part(TK.G.box, iron, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [1.1, 0.09, 0.09], { ink: 0.008, rot: [0, 0, a] })); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; wh.add(TK.part(TK.G.box, iron, [Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0], [0.44, 0.13, 0.13], { ink: 0.01, rot: [0, 0, a + PI / 2] })); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + PI / 6; wh.add(TK.part(TK.G.cyl, '#8a6a44', [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.1], [0.06, 0.28, 0.06], { ink: 0.008, rot: [0, 0, a - PI / 2] })); }
    }
    return { wh, gt, mine, axis, rise };
  }
  async function wheel() {
    if (!done('carp')) { think('The murk is still churning in front of the gate.', 4.5); return false; }
    const b = VES.BUILT && VES.BUILT.tunnel; if (!b || wheelOn) return !!b;
    wheelOn = true;
    const was = VES.songOverride; VES.songOverride = 'ves_carp_calm';
    const w = spot('wheel') || { x: 56, z: -9 }, gs = spot('gate') || { x: 50, z: -4 }, { wh, gt, axis, rise } = wheelOf(b);
    let spin = 0, lift = 0, rush = -1;
    const gy0 = gt ? gt.position.y : 0, wy = waterY(b);
    const a = (dt, t) => {
      if (wh) wh.rotation[axis] -= dt * spin;
      if (gt) gt.position.y = gy0 + lift * rise;
      if (rush >= 0 && rush < 1) {
        rush = Math.min(1, rush + dt / 2.6);
        const x = 66 - rush * 62;
        try { if (Math.random() < 0.7) { const q = padW(x, wy + 0.15, 3 + Math.random() * 8); G().w3d.fx.puff(q.x, q.y, q.z, 3, 0.32, '#dff3ff'); } } catch (e) { /* */ }
      }
      return wheelOn;
    };
    ANIMS.add(a);
    try {
      VES.lock(true);
      for (const [id, dz] of [['v.keeper', -1.3], ['v.eng', 1.3]]) {
        const Pp = buddy(id, false);
        if (Pp && OURS[id] === Pp) { VES.place(Pp, { x: w.x - 0.4, z: w.z + dz, yaw: PI / 2 }); VES.show(Pp, true); }
        else if (Pp) { try { VES.faceTo(Pp, VES.PADS.tunnel.x + w.x, VES.PADS.tunnel.z + w.z - 2); } catch (e) { /* */ } }
      }
      VES.shot([w.x - 6.5, 3.3, Math.min(w.z + 8.5, 1.6)], [w.x + 1, 1.4, w.z - 1], 0.9);
      await line('keeper', 'wheelGo', L, { speak: true });
      await skippable(async sw => {
        snd('gears'); spin = 0.6; await sw(1.3);
        snd('gears'); spin = 1.1; await sw(1.3);
        snd('gong'); try { VES.shot([gs.x - 5, 3.6, 1.5], [gs.x + 9, 1.2, 6], 1.2); } catch (e) { /* */ }
        for (let i = 0; i < 20 && lift < 1; i++) { lift = Math.min(1, lift + 0.05); await sw(0.08); }
        snd('swoosh'); rush = 0; await sw(1.4);
        try { VES.shot([gs.x - 14, 3.0, 1.2], [gs.x - 2, 0.6, 7], 1.6); } catch (e) { /* */ }
        snd('swoosh'); await sw(2.4);
      });
      spin = 0; lift = 1; rush = 1;
      tset('opened');          // (lead: the river is up from here: VES.FLAGS.riverUp; the pads are made again once the chapter's panel is closed)
      await line('eng', 'wheelOpen');
      return true;
    } catch (e) { console.error('[vest] wheel', e); tset('opened'); return true; }
    finally { wheelOn = false; ANIMS.delete(a); VES.songOverride = was; VES.lock(false); }      // (our wheel on the placeholder stays, till the pad is made again)
  }

  // ------------------------------------------------------------ the checks: every zh / ja string valid notation (CJK.validate), English for
  // each line, no alcohol word; the boat song's lines quoted exactly from the ferryman's chapter 5 (when its line is loaded)
  const NO_ALC = { zh: /酒|干杯|喝醉|醉了/, ja: /ビール|酒|乾杯|酔/ };
  function check() {
    const out = [], v = (src, l, at) => {
      if (typeof src !== 'string' || !src.trim()) { out.push(`${at}.${l}: missing`); return; }
      const s2 = src.replace(/___/g, '…');
      let p = []; try { p = typeof CJK !== 'undefined' ? CJK.validate(s2, l) : []; } catch (e) { p = [String((e && e.message) || e)]; }
      if (p.length) out.push(`${at}.${l} «${src}»: ${p.join('; ')}`);
      if (NO_ALC[l].test(src.replace(/\|[^\]]*\]/g, ']'))) out.push(`${at}.${l}: an alcohol word`);
    };
    const frags = (x, l, at) => { for (const f of [].concat(x || [])) { if (Array.isArray(f)) frags(f, l, at); else if (f && typeof f === 'object') { if (f.has) frags(f.has, l, at + '.has'); if (f.any) frags(f.any, l, at + '.any'); } else v(f, l, at); } };
    for (const [name, tab] of [['W', W], ['L', L], ['B', B], ['LORE', LORE]]) for (const [k, x] of Object.entries(tab)) {
      if (!str(x.en).trim()) out.push(`${name}.${k}: no English`);
      for (const l of ['zh', 'ja']) v(x[l], l, `${name}.${k}`);
    }
    for (const l of ['zh', 'ja']) {
      for (const [k, sp] of Object.entries(SPECIES[l])) { v(sp.w, l, `SPECIES.${l}.${k}`); for (const a of sp.alt || []) v(a, l, `SPECIES.${l}.${k}.alt`); }
      KEYTAGS[l].forEach(([t, en], i) => { v(t, l, `KEYTAGS.${l}.${i}`); if (!en) out.push(`KEYTAGS.${l}.${i}: no English`); });
      KEYHIT[l].forEach((t, i) => v(t, l, `KEYHIT.${l}.${i}`));
      for (const [k, fs] of Object.entries(COL[l])) frags(fs, l, `COL.${l}.${k}`);
      for (const [id, t] of Object.entries(TASKS)) {
        const x = t[l]; if (!t.en) out.push(`TASKS.${id}: no English`); if (!x) { out.push(`TASKS.${id}.${l}: missing`); continue; }
        v(x.frame, l, `TASKS.${id}.frame`); v(x.model, l, `TASKS.${id}.model`);
        for (const key of ['want', 'no', 'need', 'full']) if (x[key]) frags(x[key], l, `TASKS.${id}.${key}`);
        if (t.echo && !(L[t.echo] || B[t.echo])) out.push(`TASKS.${id}: no echo ${t.echo}`);
        const g = grade(Object.assign({ id }, x), plain(x.model, l), l); if (!g.ok || g.letter !== 'S') out.push(`TASKS.${id}.${l}: its own model grades ${g.letter} (${g.kind})`);
      }
      // (the song: the ferry's own words)
      try {
        const ln = typeof QLINE !== 'undefined' && QLINE.line ? QLINE.line(l + '.vferry') : null;
        if (ln) { const all = JSON.stringify(ln); for (const k of ['song1', 'song2', 'songLast', 'songAnswer']) { const s = L[k][l].replace(/^♪ /, ''); if (!all.includes(s)) out.push(`L.${k}.${l}: not the ferry's words`); } }
      } catch (e) { out.push('song: ' + e.message); }
    }
    return out;
  }

  // ------------------------------------------------------------ the tests (VEST._.tests()): the answer tables in each form a learner types
  // (zh: characters, pinyin, pinyin without tones; ja: kanji and kana, kana only, rōmaji), the boss's three phases' tasks among them;
  // every task's own model is an S; the battle's hooks (the species in zh and ja, the models, the plug-in, the song); the flags that
  // open the way. [task, lang, source (CJK notation), want: 'S' | 'A' | a miss's kind ('no', 'need', 'none')]
  const CASES = [
    ['levers', 'zh', '[黄色|huáng sè] ， [蓝色|lán sè] ， [红色|hóng sè]', 'A'],
    ['levers', 'zh', '[首先|shǒu xiān] [拉|lā] [红色|hóng sè] [的|de] ， [然后|rán hòu] [拉|lā] [黄色|huáng sè] [的|de] ， [最后|zuì hòu] [拉|lā] [蓝色|lán sè] [的|de] 。', 'no'],
    ['levers', 'zh', '[首先|shǒu xiān] [蓝色|lán sè] ， [然后|rán hòu] [黄色|huáng sè] ， [最后|zuì hòu] [红色|hóng sè]', 'no'],
    ['levers', 'zh', '[黄色|huáng sè] [和|hé] [蓝色|lán sè]', 'need'],
    ['lamp1', 'zh', '[上面|shàng miàn]', 'A'], ['lamp1', 'zh', '[灯笼|dēng long] [在|zài] [下面|xià miàn] 。', 'no'], ['lamp1', 'zh', '[灯笼|dēng long] [在|zài] [后面|hòu miàn] 。', 'none'],
    ['lamp2', 'zh', '[在|zài] [柱子|zhù zi] [前面|qián miàn]', 'no'], ['lamp3', 'zh', '[下面|xià miàn]', 'A'],
    ['grille', 'zh', '[铁栅|tiě zhà] [的|de] [钥匙|yào shi] ， [往|wǎng] [左|zuǒ]', 'A'],
    ['grille', 'zh', '[仓库|cāng kù] [的|de] [钥匙|yào shi] 。 [把|bǎ] [钥匙|yào shi] [插|chā] [进去|jìn qu] ， [往|wǎng] [左|zuǒ] [转|zhuǎn] 。', 'no'],
    ['grille', 'zh', '[铁栅|tiě zhà] [的|de] [钥匙|yào shi] 。 [把|bǎ] [钥匙|yào shi] [插|chā] [进去|jìn qu] ， [往|wǎng] [右|yòu] [转|zhuǎn] 。', 'no'],
    ['grille', 'zh', '[铁栅|tiě zhà] [的|de] [钥匙|yào shi]', 'need'], ['grille', 'zh', '[往|wǎng] [左|zuǒ] [转|zhuǎn]', 'need'],
    ['song', 'zh', '[嘿|hēi] [哟|yō]', 'need'], ['song', 'zh', '[月亮|yuè liang] [弯弯|wān wān]', 'no'],
    ['a1', 'zh', '[为什么|wèi shén me] ？', 'A'], ['a1', 'zh', '[你|nǐ] [生气|shēng qì] [吗|ma] ？', 'need'],
    ['a2', 'zh', '[怎么|zěn me] [了|le] ？', 'A'], ['a2', 'zh', '[你好|nǐ hǎo]', 'need'], ['a3', 'zh', '[你|nǐ] [生气|shēng qì] [吗|ma]', 'need'],
    ['l1', 'zh', '[大门|dà mén]', 'none'], ['l2', 'zh', '[雨|yǔ]', 'no'], ['l3', 'zh', '[俞|Yú] [师傅|shī fu]', 'none'], ['c1', 'zh', '[没事|méi shì]', 'A'],
    ['levers', 'ja', 'まず [赤|あか] 、 [次|つぎ] に [黄色|きいろ] 、 [最後|さいご] に [青|あお]', 'no'], ['levers', 'ja', '[黄色|きいろ] 、 [青|あお] 、 [赤|あか]', 'A'],
    ['lamp1', 'ja', '[下|した] に あります', 'no'], ['lamp2', 'ja', '[柱|はしら] の [前|まえ]', 'no'], ['lamp3', 'ja', '[下|した]', 'A'],
    ['grille', 'ja', '[小屋|こや] の [鍵|かぎ] を [差|さ]し[込|こ]んで 、 [左|ひだり] に [回|まわ]して 。', 'no'],
    ['grille', 'ja', '[鉄格子|てつごうし] の [鍵|かぎ] を [差|さ]し[込|こ]んで 、 [右|みぎ] に [回|まわ]して 。', 'no'], ['grille', 'ja', '[鉄格子|てつごうし] の [鍵|かぎ]', 'need'],
    ['song', 'ja', 'ヨイサ', 'need'], ['song', 'ja', '[月|つき] が [出|で]たら', 'no'],
    ['a1', 'ja', 'なんで ？', 'A'], ['a3', 'ja', '[怒|おこ]って いる の ？', 'need'], ['l2', 'ja', '[雨|あめ]', 'no'], ['l3', 'ja', 'お[父|とう]さん', 'none'], ['c1', 'ja', '[大丈夫|だいじょうぶ] だ よ', 'A'],
  ];
  // the forms a source is typed in
  function forms(src, l) {
    const C = typeof CJK !== 'undefined' ? CJK : null; if (!C) return [];
    const out = [['chars', C.chars(src, { lang: l })], ['roman', C.roman(src, { lang: l })]];
    if (l === 'zh' && C.toneless) out.push(['toneless', C.toneless(C.roman(src, { lang: l }))]);
    if (l === 'ja') out.push(['kana', src.replace(/\[[^|\]]+\|([^\]]+)\]/g, '$1').replace(/ /g, '')]);
    return out;
  }
  function tests() {
    const out = { pass: 0, fail: 0, fails: [] }, ok = (c, m) => { if (c) out.pass++; else { out.fail++; out.fails.push(m); } };
    const ch = check(); ok(!ch.length, 'check(): ' + ch.slice(0, 5).join(' | '));
    const want = (g, w) => (w === 'S' || w === 'A' ? g.ok && g.letter === w : !g.ok && g.kind === w);
    const cases = CASES.concat(Object.keys(TASKS).flatMap(id => ['zh', 'ja'].map(l => [id, l, TASKS[id][l].model, 'S'])));
    for (const [id, l, src, w] of cases) for (const [fm, txt] of forms(src, l)) {
      const it = task(id, l); let g = null; try { g = grade(it, txt, l); } catch (e) { g = { ok: false, letter: 'ERR', kind: e.message }; }
      ok(want(g, w), `${l} ${id} (${fm}) «${txt}» → ${g.ok ? g.letter : g.kind}, want ${w}`);
    }
    // (a miss always says why: a tip, or the echo again)
    for (const [id, l, src, w] of CASES) if (w !== 'S' && w !== 'A') { const g = grade(task(id, l), plain(src, l), l); ok(!!g.tip || g.kind === 'none', `${l} ${id}: a miss with no tip`); }
    // the battle's hooks
    const _ = BK();
    if (_) {
      ok(hookBattle(), 'hookBattle()');
      for (const l of ['zh', 'ja']) { const sp = _.LANGS && _.LANGS[l] && _.LANGS[l].species; ok(!!(sp && sp.ves_clump && sp.ves_murk), `${l}: the clump and the murk in the battle's species`); ok(!!(sp && sp.ves_clump && sp.ves_clump.w === SPECIES[l].ves_clump.w), `${l}: the clump's name`); }
      for (const l of ['es', 'pt', 'de']) { const sp = _.LANGS && _.LANGS[l] && _.LANGS[l].species; ok(!(sp && sp.ves_clump), `${l}: no silt clump`); }
      ok(_.plugins && _.plugins.ves_murk === PMURK, 'the plug-in');
      ok(_.M && _.M.kindOf('ves_clump') === 'ves_clump' && _.M.kindOf('ves_murk') === 'ves_murk', 'M.kindOf');
      try { const h = _.M.build({ kind: 'ves_clump', color: 'red', size: 'small' }); ok(!!(h && h.root && h.anchors.top && h.anchors.face), 'a clump model'); } catch (e) { ok(false, 'a clump model: ' + e.message); }
      try { const h = _.M.build({ kind: 'ves_murk', color: 'white', size: 'big' }); ok(!!(h && h.carp && h.whirl && h.anchors.mid), 'the murk model'); murkPose(h, {}, 1, 0.016); ok(!isNaN(h.whirl.rotation.y), 'the murk poses'); } catch (e) { ok(false, 'the murk model: ' + e.message); }
      ok(!_.RW || !_.RW.pick || _.RW.pick({ species: 'ves_clump' }) === null, 'a clump frees no stolen word');
      ok(typeof BOSS_MUSIC === 'undefined' || BOSS_MUSIC.SONG.ves_murk === 'ves_carp', 'the boss song');
      ok(typeof LEX === 'undefined' || !!LEX.item('n.ves_clump'), 'LEX n.ves_clump');
      ok(murkLabel({ species: 'ves_murk' }).includes('bt-hpbar'), 'the murk label');
    }
    // the flags that open the way (state.ves put back after)
    const s = VES.S(), keep = JSON.stringify(s), dA = dueA;
    try {
      for (const k of Object.keys(s)) delete s[k];
      Object.assign(s, JSON.parse(keep), { testGates: true, testNot: ['riverUp', 'festival', 'keeperLamp'], tunnel: {}, testFlags: {} });
      dueA = true;
      ok(!done('sluice') && !done('lamps') && !done('grille') && !done('silt') && !done('carp'), 'fresh: nothing done');
      ok(blockers('grille').join() === 'g1,g2' && blockers('silt').join() === 's1', 'the clumps that block: ' + blockers('grille').join() + ' / ' + blockers('silt').join());
      s.tunnel.calmed = { g1: 1, g2: 1 }; ok(!blockers('grille').length && shown('o1'), 'calmed clumps stay gone');
      s.tunnel.silt = true; ok(!shown('s1') && shown('o3') && done('silt'), 'the silt chamber calm: its clump gone (o3, past the mound, waits)');
      s.tunnel.carp = true; ok(!shown('o1') && done('carp'), 'the murk gone: every clump settled');
      s.tunnel = {}; s.testFlags = { riverUp: true }; ok(['sluice', 'lamps', 'grille', 'silt', 'carp'].every(done) && due('a') && due('b'), 'the river up: all of it');
      ok(VES.flag('tSluice') === true, 'VES.flag(tSluice) with the river up');
    } catch (e) { ok(false, 'flags: ' + e.message); }
    finally { dueA = dA; for (const k of Object.keys(s)) delete s[k]; Object.assign(s, JSON.parse(keep)); }
    return out;
  }

  // ------------------------------------------------------------ at load: the errand hooks (VG0's), the battle's (once it's there)
  if (typeof VES.beforeErrand === 'function') {
    VES.beforeErrand('tunnel.gate', () => boss());
    VES.beforeErrand('tunnel.wheel', () => wheel());
  }
  try { if (BK()) hookBattle(); } catch (e) { console.error('[vest] battle hooks', e); }
  try { if (Array.isArray(VES.INITS)) VES.INITS.push(() => { try { hookBattle(); } catch (e) { console.error('[vest] battle hooks', e); } }); } catch (e) { /* */ }

  // @@END (the module's face)
  return { ask, grade, task, due, done, T, TASKS, L, B, W, check, clumpFight, boss, wheel, carpFree, hookBattle,
    _: { tests, CASES, CLUMPS, shown, blockers, PMURK, answerAsk, turn, levers, lamp, grille, boat, forms, get FXM() { return FXM; } } };
})();
