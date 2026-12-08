'use strict';
// Vespera (wave 4, W-B1; catchup/vespera_bible.md): the town engine's own words, in zh and ja (CJK.md's notation) with English. The
// quest lines' text lives in js/ql/*_v*.js; this is the town's: its names, the stops, the signs, the hosts' first words and idle
// lines, the ferry, Alba's ticket window and the evening train. zh / ja games only (es / pt / de never get here).
//   VESTXT.NAMES[k] / STOPS[pad] / SIGNS[key] = { en, zh, ja }      (a sign may have board: { … }, the short text on a 3D board)
//   VESTXT.L[key] = { en, zh, ja }                                   a line; VESTXT.line(key, lang) → { t (the language), en }
//   VESTXT.HELLO[hostId] → a line key (their first words) · IDLE[hostId] → [line keys] (small talk, round and round)
//   VESTXT.sign(key, lang) / stop(pad, lang) → the notation (VES's T.sign / T.stop make it plain for the builds)
//   VESTXT.check() → [problems] (CJK.validate on every zh / ja string, each key in both languages, no alcohol words)
// English: a line's en may be { zh, ja } when the English differs by game (the cook's snack). {guide} {kid} {inn} {cook} {head}
// {ferry} {stream} {lantern} {boat} {stage} {music} {tea} {herb} are the hosts' English names in this game (QLINE.HOSTS[…].en); {app}
// is the streamer's app; {mimo} Mimo's name.
// Sign keys for the 3D boards (VESB's T.sign(key)): station · timetable · map · gate · ferry · bridge · stage · teahouse · shrine ·
// well · inn · market · notice · stall · lamp · desk · rules · kitchen. Stops (T.stop(pad)): station · old · market · inn.
// Part 2 (W-B2, the bible's §10): the craft street's boards craft (its gate) · lantern · music · herb (zh the herb shop, ja the clinic) ·
// boatyard · ferry; the teahouse's tea (its own board) · menu; the old town's closed (the craft street's lane, until part 2 opens) ·
// poster (the carp play's, once the water stage is lit). Stops: craft · tea. A sign's card can change with the story (VES reads the
// variant when its flag is on): teahouse.open (teaOpen: the teahouse keeper's chapter 1) · stage.lit (stageLit) · ferry.p2 · map.p2 (p2).
// Part 3 (W-B3, the bible's §11; the helpers' contract): sign keys for the hill hill (the signpost: the Back Hill, zh 后山, ja 裏山) · hut
// (the keeper's) · gauge (the water gauge's marks) · irondoor (DANGER, keep out) · team (the boat shed's dragon boat poster) · lookout;
// the tunnel's room plaques tdoor · tsluice · tgallery · tsilt · tgate; the old town's hall (the town hall) · hallboard (its notice board)
// · lanterngate (the gate of lanterns, with the festival) · banner · programme (the festival's; the market may show them too). Stops:
// hill (the ferry's fifth, from riverUp) · tunnel. The cards that change: irondoor.open (tunnelOpen) / irondoor.up (riverUp) ·
// gauge.up · hallboard.up · ferry.p3 (riverUp) · map.p3 (p3) · team.fest (festival).
//   VESTXT.idleNow(hostId, flag) → their idle lines for the story so far (IDLE_STATE: the river up, the festival, the keeper's lamp)
//   VESTXT.CROWD.river / fest / after → the town's extras' line keys; CROWD_WHO[key] → 'folk' | 'visitor' (NAMES.folk / NAMES.visitor)
const VESTXT = (() => {
  const L = {};
  const T = (k, en, zh, ja) => { L[k] = { en, zh, ja }; };

  // ------------------------------------------------------------ names
  const NAMES = {
    town: { en: 'Vespera', zh: '[晚霞镇|Wǎn xiá zhèn]', ja: 'ベスペラ' },
    alba: { en: 'Alba', zh: '[阿尔巴|Ā ěr bā]', ja: 'アルバ' },
    city: { en: 'Meridiana', zh: '[正午城|Zhèng wǔ chéng]', ja: 'メリディアナ' },
    gate: { en: 'the Dragon Gate', zh: '[龙门|Lóng mén]', ja: '[竜門|りゅうもん]' },
    stage: { en: 'the water stage', zh: '[水上戏台|shuǐ shàng xì tái]', ja: '[水上舞台|すいじょうぶたい]' },
    app: { en: { zh: 'Qiaoqiao', ja: 'MiteMite' }, zh: '「 [瞧瞧|Qiáo qiao] 」', ja: '「 ミテミテ 」' },
    pier: { en: 'pier', zh: '[码头|mǎ tóu]', ja: '[桟橋|さんばし]' },
    speaker: { en: 'Announcement', zh: '[广播|guǎng bō]', ja: 'アナウンス' },
    // part 2 (W-B2): the craft street, the teahouse, the town's own carp play (never the 1958 cartoon's title)
    craft: { en: 'the craft street', zh: '[手艺街|shǒu yì jiē]', ja: '[職人|しょくにん] [通|どお]り' },
    teahouse: { en: 'the teahouse', zh: '[茶馆|chá guǎn]', ja: '[茶屋|ちゃや]' },
    play: { en: '«The Carp of the Dragon Gate»', zh: '《 [龙门|Lóng mén] [的|de] [鲤鱼|lǐ yú] 》', ja: '『 [竜門|りゅうもん] の [鯉|こい] 』' },
    // part 3 (W-B3; CJK.md's part 3 rows): the hill and its path, the old water tunnel, the town hall, the gate of lanterns, the festival,
    // the great carp, the murk, the silt clumps, the Noon Paper; the town's extras (a townsperson, a visitor)
    hill: { en: 'the Back Hill', zh: '[后山|hòu shān]', ja: '[裏山|うらやま]' },
    path: { en: 'the path upriver', zh: '[河边|hé biān] [小路|xiǎo lù]', ja: '[川沿|かわぞ]い の [小道|こみち]' },
    tunnel: { en: 'the old water tunnel', zh: '[老水道|lǎo shuǐ dào]', ja: '[古|ふる]い [水路|すいろ]' },
    hall: { en: 'the town hall', zh: '[镇政府|zhèn zhèng fǔ]', ja: '[町役場|まちやくば]' },
    lanterngate: { en: 'the gate of lanterns', zh: '[灯门|dēng mén]', ja: '[提灯|ちょうちん] の [門|もん]' },
    festival: { en: 'the Dragon Gate Festival', zh: '[龙门节|Lóng mén jié]', ja: '[竜門|りゅうもん] まつり' },
    carp: { en: 'the great carp', zh: '[大鲤鱼|dà lǐ yú]', ja: '[大鯉|おおごい]' },
    murk: { en: 'the murk', zh: '[浑水|hún shuǐ]', ja: '[濁|にご]り' },
    clump: { en: 'a silt clump', zh: '[泥团|ní tuán]', ja: 'どろだま' },
    paper: { en: 'the Noon Paper', zh: '《 [正午报|Zhèng wǔ bào] 》', ja: '[正午新聞|しょうごしんぶん]' },
    folk: { en: 'A townsperson', zh: '[街坊|jiē fang]', ja: '[町|まち] の [人|ひと]' },
    visitor: { en: 'A visitor', zh: '[游客|yóu kè]', ja: '[観光客|かんこうきゃく]' },
  };
  // the pads, as the ferry's stops and the mini-map's tab (color: the tab's)
  const STOPS = {
    station: { en: 'Station', zh: '[车站|chē zhàn]', ja: '[駅|えき]', color: '#e0894a' },
    old: { en: 'Old Town', zh: '[古镇|gǔ zhèn]', ja: '[古町|ふるまち]', color: '#c4607e' },
    market: { en: 'Night Market', zh: '[夜市|yè shì]', ja: '[夜市|よいち]', color: '#e2b23e' },
    inn: { en: 'Evening Glow Inn', zh: '[晚霞客栈|Wǎn xiá kè zhàn]', ja: '[旅館|りょかん] ゆうばえ', color: '#a8643c' },
    // part 2: the craft street (the ferry's fourth stop) and the teahouse (indoors, through the old town's teahouse door)
    craft: { en: 'Craft Street', zh: '[手艺街|shǒu yì jiē]', ja: '[職人|しょくにん] [通|どお]り', color: '#6f9a64' },
    tea: { en: 'Teahouse', zh: '[茶馆|chá guǎn]', ja: '[茶屋|ちゃや]', color: '#8f8a4e' },
    // part 3: the hill (on foot from the old town; the ferry's fifth stop once the river is up) and the tunnel (behind the iron door)
    hill: { en: 'Back Hill', zh: '[后山|hòu shān]', ja: '[裏山|うらやま]', color: '#5f86a8' },
    tunnel: { en: 'Old Water Tunnel', zh: '[老水道|lǎo shuǐ dào]', ja: '[古|ふる]い [水路|すいろ]', color: '#4f6670' },
  };

  // ------------------------------------------------------------ the signs: a card to read (E «Read»); board: what a 3D board shows
  const SIGNS = {
    station: { en: 'Vespera Station · End of the line · Welcome!', zh: '[晚霞镇|Wǎn xiá zhèn] [站|zhàn] · [终点站|zhōng diǎn zhàn] · [欢迎|huān yíng] [光临|guāng lín] ！', ja: 'ベスペラ [駅|えき] · [終点|しゅうてん] · ようこそ ！',
      board: { en: 'Vespera Station', zh: '[晚霞镇|Wǎn xiá zhèn] [站|zhàn]', ja: 'ベスペラ [駅|えき]' } },
    timetable: { en: 'Trains to Alba: every evening, after sunset · For Meridiana, change at Alba', zh: '[开往|kāi wǎng] [阿尔巴|Ā ěr bā] [的|de] [火车|huǒ chē] ： [每天|měi tiān] [日落|rì luò] [以后|yǐ hòu] · [去|qù] [正午城|Zhèng wǔ chéng] [请|qǐng] [在|zài] [阿尔巴|Ā ěr bā] [换乘|huàn chéng]', ja: 'アルバ [行|ゆ]き ： [毎晩|まいばん] 、 [日暮|ひぐ]れ の [後|あと] · メリディアナ へ は アルバ で [乗|の]り[換|か]え',
      board: { en: 'To Alba · every evening', zh: '[开往|kāi wǎng] [阿尔巴|Ā ěr bā]', ja: 'アルバ [行|ゆ]き' } },
    map: { en: 'Vespera · Town map: the Station · the Old Town · the Night Market · the Evening Glow Inn · the ferry piers', zh: '[晚霞镇|Wǎn xiá zhèn] [导游图|dǎo yóu tú] ： [车站|chē zhàn] · [古镇|gǔ zhèn] · [夜市|yè shì] · [晚霞客栈|Wǎn xiá kè zhàn] · [渡船|dù chuán] [码头|mǎ tóu]', ja: 'ベスペラ [案内図|あんないず] ： [駅|えき] · [古町|ふるまち] · [夜市|よいち] · [旅館|りょかん] ゆうばえ · [渡|わた]し[舟|ぶね] [乗|の]り[場|ば]',
      board: { en: 'Town map', zh: '[导游图|dǎo yóu tú]', ja: '[案内図|あんないず]' } },
    gate: { en: 'Welcome to Vespera · The old town, this way', zh: '[欢迎|huān yíng] [来到|lái dào] [晚霞镇|Wǎn xiá zhèn] · [古镇|gǔ zhèn] [由此|yóu cǐ] [进|jìn]', ja: 'ようこそ ベスペラ へ · [古町|ふるまち] は こちら',
      board: { en: 'Welcome to Vespera', zh: '[晚霞镇|Wǎn xiá zhèn]', ja: 'ようこそ ベスペラ へ' } },
    ferry: { en: 'Ferry · the Station · the Old Town · the Night Market · Ring the bell for the boat', zh: '[渡船|dù chuán] · [车站|chē zhàn] · [古镇|gǔ zhèn] · [夜市|yè shì] · [请|qǐng] [摇|yáo] [铃|líng] [叫|jiào] [船|chuán]', ja: '[渡|わた]し[舟|ぶね] · [駅|えき] · [古町|ふるまち] · [夜市|よいち] · [鈴|すず] を [鳴|な]らして ください',
      board: { en: 'Ferry', zh: '[渡船|dù chuán]', ja: '[渡|わた]し[舟|ぶね]' } },
    bridge: { en: 'The old stone bridge · The oldest in town · Please mind the steps', zh: '[古|gǔ] [石桥|shí qiáo] · [镇上|zhèn shang] [最|zuì] [老|lǎo] [的|de] [桥|qiáo] · [上下|shàng xià] [台阶|tái jiē] [请|qǐng] [小心|xiǎo xīn]', ja: '[古|ふる]い [石橋|いしばし] · [町|まち] で いちばん [古|ふる]い [橋|はし] · [階段|かいだん] に [気|き] を つけて ください',
      board: { en: 'The old stone bridge', zh: '[古|gǔ] [石桥|shí qiáo]', ja: '[石橋|いしばし]' } },
    stage: { en: 'The Water Stage · No shows until further notice', zh: '[水上戏台|shuǐ shàng xì tái] · [暂停|zàn tíng] [演出|yǎn chū]', ja: '[水上舞台|すいじょうぶたい] · [当分|とうぶん] の [間|あいだ] [休演|きゅうえん]',
      board: { en: 'The Water Stage', zh: '[水上戏台|shuǐ shàng xì tái]', ja: '[水上舞台|すいじょうぶたい]' } },
    teahouse: { en: 'Teahouse · Closed for now', zh: '[茶馆|chá guǎn] · [暂停|zàn tíng] [营业|yíng yè]', ja: '[茶屋|ちゃや] · [休業中|きゅうぎょうちゅう]',
      board: { en: 'Teahouse', zh: '[茶馆|chá guǎn]', ja: '[茶屋|ちゃや]' } },
    shrine: { en: 'The river god’s little shrine · Please keep quiet', zh: '[河神|hé shén] [小庙|xiǎo miào] · [请|qǐng] [保持|bǎo chí] [安静|ān jìng]', ja: '[水神|すいじん] さま の [祠|ほこら] · お[静|しず]か に',
      board: { en: 'River shrine', zh: '[河神|hé shén] [小庙|xiǎo miào]', ja: '[水神|すいじん] さま' } },
    well: { en: 'The old well · For watering the flowers', zh: '[古井|gǔ jǐng] · [井水|jǐng shuǐ] [只|zhǐ] [用来|yòng lái] [浇花|jiāo huā]', ja: '[古井戸|ふるいど] · [花|はな] の [水|みず]やり[用|よう] です',
      board: { en: 'The old well', zh: '[古井|gǔ jǐng]', ja: '[古井戸|ふるいど]' } },
    inn: { en: 'The Evening Glow Inn · Rooms free · Please come in', zh: '[晚霞客栈|Wǎn xiá kè zhàn] · [有|yǒu] [空房|kòng fáng] · [欢迎|huān yíng] [入住|rù zhù]', ja: '[旅館|りょかん] ゆうばえ · [空室|くうしつ] あり · どうぞ お[入|はい]り ください',
      board: { en: 'Evening Glow Inn', zh: '[晚霞客栈|Wǎn xiá kè zhàn]', ja: '[旅館|りょかん] ゆうばえ' } },
    market: { en: 'Night Market · Opens at dusk', zh: '[夜市|yè shì] · [天黑|tiān hēi] [开市|kāi shì]', ja: '[夜市|よいち] · [日暮|ひぐ]れ から',
      board: { en: 'Night Market', zh: '[夜市|yè shì]', ja: '[夜市|よいち]' } },
    notice: { en: 'From the Night Market Committee: stalls open at dusk and close at eleven. Please take your rubbish home. Free stall spaces: ask the committee.', zh: '[夜市|yè shì] [管委会|guǎn wěi huì] [通知|tōng zhī] ： [摊位|tān wèi] [傍晚|bàng wǎn] [开|kāi] ， [十一|shí yī] [点|diǎn] [收|shōu] 。 [垃圾|lā jī] [请|qǐng] [带走|dài zǒu] 。 [还有|hái yǒu] [空|kòng] [摊位|tān wèi] ， [请|qǐng] [问|wèn] [管委会|guǎn wěi huì] 。', ja: '[夜市|よいち] [委員会|いいんかい] より ： [屋台|やたい] は [日暮|ひぐ]れ から [十一時|じゅういちじ] まで 。 ゴミ は [持|も]ち[帰|かえ]って ください 。 [空|あ]き [屋台|やたい] あり 、 [委員会|いいんかい] まで 。',
      board: { en: 'Notices', zh: '[通知|tōng zhī]', ja: 'お[知|し]らせ' } },
    stall: { en: { zh: 'A-Fu’s Jianbing · Made fresh', ja: 'Kōta’s Takoyaki · Fresh off the griddle' }, zh: '[阿福|Ā fú] [煎饼|jiān bing] · [现做|xiàn zuò] [现卖|xiàn mài]', ja: '[幸太|こうた] の たこ[焼|や]き · [焼|や]きたて',
      board: { en: { zh: 'A-Fu’s Jianbing', ja: 'Kōta’s Takoyaki' }, zh: '[阿福|Ā fú] [煎饼|jiān bing]', ja: 'たこ[焼|や]き' } },
    lamp: { en: 'The big lantern · Lit every night since the market began', zh: '[大|dà] [灯笼|dēng long] · [夜市|yè shì] [开张|kāi zhāng] [以来|yǐ lái] [每晚|měi wǎn] [都|dōu] [亮|liàng]', ja: '[大|おお]きな [提灯|ちょうちん] · [夜市|よいち] が できて から 、 [毎晩|まいばん] [灯|とも]って います',
      board: { en: 'The big lantern', zh: '[大|dà] [灯笼|dēng long]', ja: '[大提灯|おおぢょうちん]' } },
    desk: { en: 'Front desk · Please ring the bell', zh: '[前台|qián tái] · [请|qǐng] [按|àn] [铃|líng]', ja: 'フロント · [呼|よ]び[鈴|りん] を [鳴|な]らして ください',
      board: { en: 'Front desk', zh: '[前台|qián tái]', ja: 'フロント' } },
    rules: { en: 'Inn rules: please be quiet after ten · Shoes off in the rooms · Breakfast at seven', zh: '[住店|zhù diàn] [须知|xū zhī] ： [晚上|wǎn shang] [十|shí] [点|diǎn] [以后|yǐ hòu] [请|qǐng] [保持|bǎo chí] [安静|ān jìng] · [房间|fáng jiān] [里|lǐ] [请|qǐng] [脱鞋|tuō xié] · [早饭|zǎo fàn] [七|qī] [点|diǎn]', ja: 'お[客|きゃく]さま へ ： [夜|よる] [十時|じゅうじ] から は お[静|しず]か に · お[部屋|へや] で は [靴|くつ] を ぬいで ください · [朝|あさ]ごはん は [七時|しちじ]',
      board: { en: 'Inn rules', zh: '[住店|zhù diàn] [须知|xū zhī]', ja: 'お[客|きゃく]さま へ' } },
    kitchen: { en: 'Kitchen · Staff only', zh: '[厨房|chú fáng] · [闲人|xián rén] [免进|miǎn jìn]', ja: '[厨房|ちゅうぼう] · [関係者|かんけいしゃ] [以外|いがい] [立入禁止|たちいりきんし]',
      board: { en: 'Kitchen', zh: '[厨房|chú fáng]', ja: '[厨房|ちゅうぼう]' } },
    // ---------------------------------------------------------- part 2 (W-B2): the craft street's workshops (zh the herb shop, ja the
    // clinic, like the cook's stall), the teahouse inside, and the old town's new notices
    craft: { en: { zh: 'Craft Street · Lanterns · Instruments · Herbs · Boats', ja: 'Craft Street · Lanterns · Instruments · The clinic · Boats' },
      zh: '[手艺街|shǒu yì jiē] · [灯笼|dēng long] · [乐器|yuè qì] · [草药|cǎo yào] · [木船|mù chuán]', ja: '[職人|しょくにん] [通|どお]り · [提灯|ちょうちん] · [楽器|がっき] · [診療所|しんりょうじょ] · [舟|ふね]',
      board: { en: 'Craft Street', zh: '[手艺街|shǒu yì jiē]', ja: '[職人|しょくにん] [通|どお]り' } },
    lantern: { en: { zh: 'Bian’s Lanterns · Made by hand · Orders welcome', ja: 'Sōsuke Lanterns · Made by hand · Orders taken' },
      zh: '[卞|Biàn] [记|jì] [灯笼|dēng long] · [手工|shǒu gōng] [制作|zhì zuò] · [欢迎|huān yíng] [订做|dìng zuò]', ja: '[提灯|ちょうちん] [宗助|そうすけ] · [手作|てづく]り · ご[注文|ちゅうもん] [承|うけたまわ]ります',
      board: { en: { zh: 'Bian’s Lanterns', ja: 'Sōsuke Lanterns' }, zh: '[卞|Biàn] [记|jì] [灯笼|dēng long]', ja: '[提灯|ちょうちん] [宗助|そうすけ]' } },
    music: { en: { zh: 'Music shop · Instruments mended · Pipa lessons', ja: 'Music shop · Instruments mended · Shamisen lessons' },
      zh: '[琴行|qín háng] · [修理|xiū lǐ] [乐器|yuè qì] · [琵琶|pí pa] [教学|jiào xué]', ja: '[楽器店|がっきてん] · [楽器|がっき] の [修理|しゅうり] · [三味線|しゃみせん] [教室|きょうしつ]',
      board: { en: 'Music shop', zh: '[琴行|qín háng]', ja: '[楽器店|がっきてん]' } },
    herb: { en: { zh: 'Wen’s Herb Shop · Chinese herbs · The doctor is in', ja: 'Hamano Clinic · General medicine · Open in the evenings too' },
      zh: '[闻|Wén] [氏|shì] [药铺|yào pù] · [中草药|zhōng cǎo yào] · [大夫|dài fu] [坐堂|zuò táng]', ja: '[浜野|はまの] [診療所|しんりょうじょ] · [内科|ないか] · [夜|よる] も [診察|しんさつ] して います',
      board: { en: { zh: 'Wen’s Herb Shop', ja: 'Hamano Clinic' }, zh: '[闻|Wén] [氏|shì] [药铺|yào pù]', ja: '[浜野|はまの] [診療所|しんりょうじょ]' } },
    boatyard: { en: { zh: 'Cen Family Boatyard · Wooden boats built · Repairs too', ja: 'Nagisa Boatworks · Wooden boats built · Repairs too' },
      zh: '[岑|Cén] [家|jiā] [船厂|chuán chǎng] · [造|zào] [木船|mù chuán] · [也|yě] [修|xiū] [船|chuán]', ja: '[渚|なぎさ] [造船|ぞうせん] · [木|き] の [舟|ふね] を [造|つく]ります · [修理|しゅうり] も どうぞ',
      board: { en: { zh: 'Cen Family Boatyard', ja: 'Nagisa Boatworks' }, zh: '[岑|Cén] [家|jiā] [船厂|chuán chǎng]', ja: '[渚|なぎさ] [造船|ぞうせん]' } },
    tea: { en: { zh: 'Teahouse · A pot of tea, a story', ja: 'Teahouse · Tea and stories' },
      zh: '[茶馆|chá guǎn] · [一|yī] [壶|hú] [茶|chá] ， [一个|yī gè] [故事|gù shi]', ja: '[茶屋|ちゃや] · お[茶|ちゃ] と お[話|はなし]',
      board: { en: 'Teahouse', zh: '[茶馆|chá guǎn]', ja: '[茶屋|ちゃや]' } },
    menu: { en: { zh: 'Teas: Longjing · Pu’er · chrysanthemum · jasmine. Sweets: mung bean cakes · osmanthus cakes · sunflower seeds', ja: 'Teas: sencha · hōjicha · matcha. Sweets: dango · yōkan · monaka' },
      zh: '[茶单|chá dān] ： [龙井|Lóng jǐng] · [普洱|Pǔ ěr] · [菊花茶|jú huā chá] · [茉莉花茶|mò lì huā chá] 。 [点心|diǎn xin] ： [绿豆糕|lǜ dòu gāo] · [桂花糕|guì huā gāo] · [瓜子|guā zǐ]',
      ja: 'お[品書|しなが]き ： [煎茶|せんちゃ] · ほうじ[茶|ちゃ] · [抹茶|まっちゃ] 。 [甘味|かんみ] ： [団子|だんご] · [羊羹|ようかん] · [最中|もなか]',
      board: { en: 'Menu', zh: '[茶单|chá dān]', ja: 'お[品書|しなが]き' } },
    // (the old town, part 1: the lane to the craft street is shut for the evening; part 2: the carp play's poster once the stage is lit)
    closed: { en: 'Craft Street · Closed this evening · Please come again another day',
      zh: '[手艺街|shǒu yì jiē] · [今晚|jīn wǎn] [不|bù] [营业|yíng yè] · [请|qǐng] [改天|gǎi tiān] [再|zài] [来|lái]', ja: '[職人|しょくにん] [通|どお]り · [今晩|こんばん] は お[休|やす]み です · また お[越|こ]し ください',
      board: { en: 'Closed this evening', zh: '[今晚|jīn wǎn] [不|bù] [营业|yíng yè]', ja: '[今晩|こんばん] は お[休|やす]み' } },
    poster: { en: '«The Carp of the Dragon Gate» · On the water stage · Rehearsals every evening · See you at the Dragon Gate Festival!',
      zh: '《 [龙门|Lóng mén] [的|de] [鲤鱼|lǐ yú] 》 · [水上戏台|shuǐ shàng xì tái] · [每晚|měi wǎn] [排练|pái liàn] · [龙门节|Lóng mén jié] [见|jiàn] ！',
      ja: '『 [竜門|りゅうもん] の [鯉|こい] 』 · [水上舞台|すいじょうぶたい] · [毎晩|まいばん] [稽古中|けいこちゅう] · [竜門|りゅうもん] まつり で お[会|あ]い しましょう ！',
      board: { en: '«The Carp of the Dragon Gate»', zh: '《 [龙门|Lóng mén] [的|de] [鲤鱼|lǐ yú] 》', ja: '『 [竜門|りゅうもん] の [鯉|こい] 』' } },
    // (the cards that change with the story: VES reads key.variant while its flag is on)
    'teahouse.open': { en: 'Teahouse · Open again · Tea and stories', zh: '[茶馆|chá guǎn] · [重新|chóng xīn] [开张|kāi zhāng] · [喝茶|hē chá] [听|tīng] [故事|gù shi]', ja: '[茶屋|ちゃや] · [営業|えいぎょう] [再開|さいかい] · お[茶|ちゃ] と お[話|はなし]',
      board: { en: 'Teahouse', zh: '[茶馆|chá guǎn]', ja: '[茶屋|ちゃや]' } },
    'stage.lit': { en: 'The Water Stage · Rehearsing: «The Carp of the Dragon Gate»', zh: '[水上戏台|shuǐ shàng xì tái] · [排练|pái liàn] [中|zhōng] ： 《 [龙门|Lóng mén] [的|de] [鲤鱼|lǐ yú] 》',
      ja: '[水上舞台|すいじょうぶたい] · [稽古中|けいこちゅう] ： 『 [竜門|りゅうもん] の [鯉|こい] 』', board: { en: 'The Water Stage', zh: '[水上戏台|shuǐ shàng xì tái]', ja: '[水上舞台|すいじょうぶたい]' } },
    'ferry.p2': { en: 'Ferry · the Station · the Old Town · the Night Market · Craft Street · Ring the bell for the boat',
      zh: '[渡船|dù chuán] · [车站|chē zhàn] · [古镇|gǔ zhèn] · [夜市|yè shì] · [手艺街|shǒu yì jiē] · [请|qǐng] [摇|yáo] [铃|líng] [叫|jiào] [船|chuán]',
      ja: '[渡|わた]し[舟|ぶね] · [駅|えき] · [古町|ふるまち] · [夜市|よいち] · [職人|しょくにん] [通|どお]り · [鈴|すず] を [鳴|な]らして ください', board: { en: 'Ferry', zh: '[渡船|dù chuán]', ja: '[渡|わた]し[舟|ぶね]' } },
    'map.p2': { en: 'Vespera · Town map: the Station · the Old Town · the Night Market · the Evening Glow Inn · Craft Street · the Teahouse · the ferry piers',
      zh: '[晚霞镇|Wǎn xiá zhèn] [导游图|dǎo yóu tú] ： [车站|chē zhàn] · [古镇|gǔ zhèn] · [夜市|yè shì] · [晚霞客栈|Wǎn xiá kè zhàn] · [手艺街|shǒu yì jiē] · [茶馆|chá guǎn] · [渡船|dù chuán] [码头|mǎ tóu]',
      ja: 'ベスペラ [案内図|あんないず] ： [駅|えき] · [古町|ふるまち] · [夜市|よいち] · [旅館|りょかん] ゆうばえ · [職人|しょくにん] [通|どお]り · [茶屋|ちゃや] · [渡|わた]し[舟|ぶね] [乗|の]り[場|ば]',
      board: { en: 'Town map', zh: '[导游图|dǎo yóu tú]', ja: '[案内図|あんないず]' } },
    // ---------------------------------------------------------- part 3 (W-B3): the hill (the keeper writes his signs gruffly; the town's
    // are polite), the tunnel's old room plaques, the town hall, the festival
    hill: { en: 'The Back Hill · Up: the lookout · Ahead: the old water tunnel · Down: the old town',
      zh: '[后山|hòu shān] · [上|shàng] ： [观景台|guān jǐng tái] · [前面|qián mian] ： [老水道|lǎo shuǐ dào] · [下|xià] ： [古镇|gǔ zhèn]',
      ja: '[裏山|うらやま] · [上|うえ] ： [展望台|てんぼうだい] · この [先|さき] ： [古|ふる]い [水路|すいろ] · [下|した] ： [古町|ふるまち]',
      board: { en: 'Back Hill', zh: '[后山|hòu shān]', ja: '[裏山|うらやま]' } },
    hut: { en: 'The gatekeeper’s hut · No business, no knocking', zh: '[守门人|shǒu mén rén] [小屋|xiǎo wū] · [没|méi] [事|shì] [别|bié] [敲门|qiāo mén]',
      ja: '[門番|もんばん] の [小屋|こや] · [用|よう] の ない [方|かた] は ノック ご[遠慮|えんりょ] ください',
      board: { en: 'Gatekeeper', zh: '[守门人|shǒu mén rén]', ja: '[門番|もんばん]' } },
    gauge: { en: 'Water gauge · In centimeters · Red line, 250: danger · Blue line, 150: normal · Read it at dawn and at dusk · Chalked underneath: «lower again»',
      zh: '[水尺|shuǐ chǐ] · [单位|dān wèi] ： [厘米|lí mǐ] · [红线|hóng xiàn] 250 ： [危险|wēi xiǎn] · [蓝线|lán xiàn] 150 ： [正常|zhèng cháng] · [早晚|zǎo wǎn] [各|gè] [看|kàn] [一次|yī cì] · [下面|xià mian] [有|yǒu] [粉笔|fěn bǐ] [字|zì] ： “ [又|yòu] [低|dī] [了|le] ”',
      ja: '[水位計|すいいけい] · [単位|たんい] は センチ · [赤|あか]い [線|せん] 250 ： [危険|きけん] · [青|あお]い [線|せん] 150 ： [平常|へいじょう] · [朝夕|あさゆう] に [確認|かくにん] する こと · [下|した] に チョーク で 「 また [下|さ]がった 」',
      board: { en: 'Water gauge', zh: '[水尺|shuǐ chǐ]', ja: '[水位計|すいいけい]' } },
    irondoor: { en: 'DANGER! Keep out · The old water tunnel · The gatekeeper holds the keys',
      zh: '[危险|wēi xiǎn] ！ [禁止|jìn zhǐ] [入内|rù nèi] · [老水道|lǎo shuǐ dào] · [钥匙|yào shi] [在|zài] [守门人|shǒu mén rén] [那里|nà lǐ]',
      ja: '[危険|きけん] ！ [立入禁止|たちいりきんし] · [古|ふる]い [水路|すいろ] · [鍵|かぎ] は [門番|もんばん] が [管理|かんり] して います',
      board: { en: 'DANGER · Keep out', zh: '[危险|wēi xiǎn] · [禁止|jìn zhǐ] [入内|rù nèi]', ja: '[危険|きけん] · [立入禁止|たちいりきんし]' } },
    team: { en: 'Dragon boat team: we need you! Twenty paddlers, a drummer, a steerer · Never paddled? No problem! · Ask {dragon} at the boat shed',
      zh: '[龙舟队|lóng zhōu duì] [招|zhāo] [人|rén] ！ [要|yào] [二十|èr shí] [个|gè] [划手|huá shǒu] 、 [一个|yī gè] [鼓手|gǔ shǒu] 、 [一个|yī gè] [舵手|duò shǒu] · [没|méi] [划|huá] [过|guo] [也|yě] [没|méi] [关系|guān xi] ！ · [请|qǐng] [到|dào] [船棚|chuán péng] [找|zhǎo] [阿武|Ā wǔ]',
      ja: 'ドラゴンボート チーム [募集|ぼしゅう] ！ [漕|こ]ぎ[手|て] [二十人|にじゅうにん] 、 [太鼓|たいこ] [一人|ひとり] 、 [舵取|かじと]り [一人|ひとり] · [初心者|しょしんしゃ] [大歓迎|だいかんげい] ！ · [艇庫|ていこ] の [海斗|かいと] まで',
      board: { en: 'Dragon boat team', zh: '[龙舟队|lóng zhōu duì]', ja: 'ドラゴンボート' } },
    lookout: { en: 'The lookout · From here you can see all of Vespera · Please stay behind the railing',
      zh: '[观景台|guān jǐng tái] · [在|zài] [这里|zhè lǐ] [能|néng] [看到|kàn dào] [整个|zhěng gè] [晚霞镇|Wǎn xiá zhèn] · [请|qǐng] [不要|bù yào] [翻|fān] [栏杆|lán gān]',
      ja: '[展望台|てんぼうだい] · ここ から ベスペラ が [一望|いちぼう] できます · [柵|さく] を [越|こ]えない で ください',
      board: { en: 'Lookout', zh: '[观景台|guān jǐng tái]', ja: '[展望台|てんぼうだい]' } },
    // (the tunnel's five rooms: an old plaque at each door)
    tdoor: { en: 'The old water tunnel · Cut four hundred years ago · Mind your head', zh: '[老水道|lǎo shuǐ dào] · [四百|sì bǎi] [年|nián] [前|qián] [开凿|kāi záo] · [小心|xiǎo xīn] [碰头|pèng tóu]',
      ja: '[古|ふる]い [水路|すいろ] · [四百年前|よんひゃくねんまえ] に [掘|ほ]られた · [頭上|ずじょう] [注意|ちゅうい]',
      board: { en: 'Entrance', zh: '[入口|rù kǒu]', ja: '[入|い]り[口|ぐち]' } },
    tsluice: { en: 'The sluice hall · The levers: in the right order only', zh: '[闸室|zhá shì] · [拉杆|lā gān] [要|yào] [按|àn] [顺序|shùn xù] [拉|lā]',
      ja: '[水門|すいもん] の [間|ま] · レバー は [順番|じゅんばん] [通|どお]り に',
      board: { en: 'Sluice hall', zh: '[闸室|zhá shì]', ja: '[水門|すいもん] の [間|ま]' } },
    tgallery: { en: 'The echo gallery · Speak softly: the walls answer', zh: '[回音廊|huí yīn láng] · [小声|xiǎo shēng] [说话|shuō huà] ， [墙|qiáng] [会|huì] [回答|huí dá]',
      ja: 'こだま の [回廊|かいろう] · [小|ちい]さな [声|こえ] で 。 [壁|かべ] が [答|こた]えます',
      board: { en: 'Echo gallery', zh: '[回音廊|huí yīn láng]', ja: 'こだま の [回廊|かいろう]' } },
    tsilt: { en: 'The silt chamber · Watch your step', zh: '[泥室|ní shì] · [小心|xiǎo xīn] [脚下|jiǎo xià]', ja: '[泥|どろ] の [間|ま] · [足元|あしもと] [注意|ちゅうい]',
      board: { en: 'Silt chamber', zh: '[泥室|ní shì]', ja: '[泥|どろ] の [間|ま]' } },
    tgate: { en: 'The Dragon Gate · From here the water flows to Vespera', zh: '[龙门|Lóng mén] · [水|shuǐ] [从|cóng] [这里|zhè lǐ] [流|liú] [向|xiàng] [晚霞镇|Wǎn xiá zhèn]',
      ja: '[竜門|りゅうもん] · ここ から [水|みず] が ベスペラ へ [流|なが]れる',
      board: { en: 'The Dragon Gate', zh: '[龙门|Lóng mén]', ja: '[竜門|りゅうもん]' } },
    // (the old town: the town hall and its notice board from p3; the festival's gate of lanterns, banners and programme)
    hall: { en: 'Vespera Town Hall · Open nine to five · Closed on Sundays', zh: '[晚霞镇|Wǎn xiá zhèn] [镇政府|zhèn zhèng fǔ] · [办公|bàn gōng] [时间|shí jiān] ： [九|jiǔ] [点|diǎn] [到|dào] [五|wǔ] [点|diǎn] · [周日|zhōu rì] [休息|xiū xi]',
      ja: 'ベスペラ [町役場|まちやくば] · [受付|うけつけ] ： [九時|くじ] から [五時|ごじ] まで · [日曜|にちよう] [休|やす]み',
      board: { en: 'Town Hall', zh: '[镇政府|zhèn zhèng fǔ]', ja: '[町役場|まちやくば]' } },
    hallboard: { en: 'From the town hall: 1. Nobody enters the old water tunnel without a permit. 2. Please don’t throw rubbish in the river. 3. Volunteers wanted for the Dragon Gate Festival: sign up at the front desk.',
      zh: '[镇政府|zhèn zhèng fǔ] [通知|tōng zhī] ： [一|yī] 、 [没有|méi yǒu] [许可|xǔ kě] ， [不能|bù néng] [进入|jìn rù] [老水道|lǎo shuǐ dào] 。 [二|èr] 、 [请|qǐng] [不要|bù yào] [往|wǎng] [河里|hé lǐ] [扔|rēng] [垃圾|lā jī] 。 [三|sān] 、 [龙门节|Lóng mén jié] [需要|xū yào] [志愿者|zhì yuàn zhě] ， [请|qǐng] [到|dào] [前台|qián tái] [报名|bào míng] 。',
      ja: '[町役場|まちやくば] より お[知|し]らせ ： [一|いち] 、 [許可|きょか] の ない [人|ひと] は [古|ふる]い [水路|すいろ] に [入|はい]れません 。 [二|に] 、 [川|かわ] に ゴミ を [捨|す]てない で ください 。 [三|さん] 、 [竜門|りゅうもん] まつり の ボランティア を [募集|ぼしゅう] して います 。 [受付|うけつけ] まで 。',
      board: { en: 'Town hall notices', zh: '[镇政府|zhèn zhèng fǔ] [通知|tōng zhī]', ja: '[町役場|まちやくば] より' } },
    lanterngate: { en: 'The gate of lanterns · A hundred carp lanterns · Made on the craft street', zh: '[灯门|dēng mén] · [一百|yī bǎi] [盏|zhǎn] [鲤鱼灯|lǐ yú dēng] · [手艺街|shǒu yì jiē] [做|zuò] [的|de]',
      ja: '[提灯|ちょうちん] の [門|もん] · [百|ひゃく] の [鯉|こい] [提灯|ちょうちん] · [職人|しょくにん] [通|どお]り の [手作|てづく]り',
      board: { en: 'The gate of lanterns', zh: '[灯门|dēng mén]', ja: '[提灯|ちょうちん] の [門|もん]' } },
    banner: { en: 'The Dragon Gate Festival · Welcome, everyone!', zh: '[龙门节|Lóng mén jié] · [欢迎|huān yíng] [大家|dà jiā] ！', ja: '[竜門|りゅうもん] まつり · ようこそ ！',
      board: { en: 'Dragon Gate Festival', zh: '[龙门节|Lóng mén jié]', ja: '[竜門|りゅうもん] まつり' } },
    programme: { en: 'The Dragon Gate Festival · Programme · Night 1: at dusk, the carp lantern parade along the river · then the mayor’s opening speech · last, on the water stage: «The Carp of the Dragon Gate» · Day 2: the dragon boat race · Tea, sweets and street food all evening',
      zh: '[龙门节|Lóng mén jié] [节目单|jié mù dān] · [第一|dì yī] [晚|wǎn] ： [傍晚|bàng wǎn] [鲤鱼灯|lǐ yú dēng] [游行|yóu xíng] · [然后|rán hòu] [镇长|zhèn zhǎng] [开幕|kāi mù] [致辞|zhì cí] · [最后|zuì hòu] [在|zài] [水上戏台|shuǐ shàng xì tái] ： 《 [龙门|Lóng mén] [的|de] [鲤鱼|lǐ yú] 》 · [第二|dì èr] [天|tiān] ： [龙舟|lóng zhōu] [比赛|bǐ sài] · [整晚|zhěng wǎn] [都|dōu] [有|yǒu] [茶|chá] 、 [点心|diǎn xin] [和|hé] [小吃|xiǎo chī]',
      ja: '[竜門|りゅうもん] まつり プログラム · [一日目|いちにちめ] の [夜|よる] ： [日暮|ひぐ]れ に [鯉|こい] [提灯|ちょうちん] の パレード · [次|つぎ] に [町長|ちょうちょう] の [開会|かいかい] の あいさつ · [最後|さいご] に [水上舞台|すいじょうぶたい] で 『 [竜門|りゅうもん] の [鯉|こい] 』 · [二日目|ふつかめ] ： ドラゴンボート レース · お[茶|ちゃ] 、 [甘味|かんみ] 、 [屋台|やたい] も あります',
      board: { en: 'Programme', zh: '[节目单|jié mù dān]', ja: 'プログラム' } },
    // (the cards that change in part 3)
    'irondoor.open': { en: 'DANGER! Keep out · Below it, a fresh note: «Inspection under way. Only with the gatekeeper. Helmets on!»',
      zh: '[危险|wēi xiǎn] ！ [禁止|jìn zhǐ] [入内|rù nèi] · [下面|xià mian] [贴|tiē] [着|zhe] [一张|yī zhāng] [新|xīn] [纸条|zhǐ tiáo] ： “ [检查|jiǎn chá] [中|zhōng] 。 [必须|bì xū] [跟|gēn] [守门人|shǒu mén rén] [一起|yī qǐ] [进|jìn] 。 [请|qǐng] [戴|dài] [安全帽|ān quán mào] ！ ”',
      ja: '[危険|きけん] ！ [立入禁止|たちいりきんし] · その [下|した] に [新|あたら]しい [貼|は]り[紙|がみ] ： 「 [点検中|てんけんちゅう] 。 [門番|もんばん] と [一緒|いっしょ] に [入|はい]る こと 。 ヘルメット を かぶる こと ！ 」',
      board: { en: 'DANGER · Keep out', zh: '[危险|wēi xiǎn] · [禁止|jìn zhǐ] [入内|rù nèi]', ja: '[危険|きけん] · [立入禁止|たちいりきんし]' } },
    'irondoor.up': { en: 'The old water tunnel · Open again · Visits at dusk, with the gatekeeper',
      zh: '[老水道|lǎo shuǐ dào] · [重新|chóng xīn] [开放|kāi fàng] · [傍晚|bàng wǎn] [可以|kě yǐ] [跟|gēn] [守门人|shǒu mén rén] [进去|jìn qu] [参观|cān guān]',
      ja: '[古|ふる]い [水路|すいろ] · [見学|けんがく] [再開|さいかい] · [夕方|ゆうがた] 、 [門番|もんばん] と [一緒|いっしょ] に どうぞ',
      board: { en: 'The old water tunnel', zh: '[老水道|lǎo shuǐ dào]', ja: '[古|ふる]い [水路|すいろ]' } },
    'gauge.up': { en: 'Water gauge · In centimeters · Red line, 250: danger · Blue line, 150: normal · Read it at dawn and at dusk · Chalked underneath: «normal again!»',
      zh: '[水尺|shuǐ chǐ] · [单位|dān wèi] ： [厘米|lí mǐ] · [红线|hóng xiàn] 250 ： [危险|wēi xiǎn] · [蓝线|lán xiàn] 150 ： [正常|zhèng cháng] · [早晚|zǎo wǎn] [各|gè] [看|kàn] [一次|yī cì] · [下面|xià mian] [有|yǒu] [粉笔|fěn bǐ] [字|zì] ： “ [正常|zhèng cháng] [了|le] ！ ”',
      ja: '[水位計|すいいけい] · [単位|たんい] は センチ · [赤|あか]い [線|せん] 250 ： [危険|きけん] · [青|あお]い [線|せん] 150 ： [平常|へいじょう] · [朝夕|あさゆう] に [確認|かくにん] する こと · [下|した] に チョーク で 「 [平常|へいじょう] に [戻|もど]った ！ 」',
      board: { en: 'Water gauge', zh: '[水尺|shuǐ chǐ]', ja: '[水位計|すいいけい]' } },
    'hallboard.up': { en: 'From the town hall: 1. The river is back! The ferry stops at the Back Hill again. 2. Please don’t throw rubbish in the river. 3. Volunteers wanted for the Dragon Gate Festival: sign up at the front desk.',
      zh: '[镇政府|zhèn zhèng fǔ] [通知|tōng zhī] ： [一|yī] 、 [河水|hé shuǐ] [回来|huí lai] [了|le] ！ [渡船|dù chuán] [又|yòu] [到|dào] [后山|hòu shān] [了|le] 。 [二|èr] 、 [请|qǐng] [不要|bù yào] [往|wǎng] [河里|hé lǐ] [扔|rēng] [垃圾|lā jī] 。 [三|sān] 、 [龙门节|Lóng mén jié] [需要|xū yào] [志愿者|zhì yuàn zhě] ， [请|qǐng] [到|dào] [前台|qián tái] [报名|bào míng] 。',
      ja: '[町役場|まちやくば] より お[知|し]らせ ： [一|いち] 、 [川|かわ] の [水|みず] が [戻|もど]りました ！ [渡|わた]し[舟|ぶね] が また [裏山|うらやま] に [止|と]まります 。 [二|に] 、 [川|かわ] に ゴミ を [捨|す]てない で ください 。 [三|さん] 、 [竜門|りゅうもん] まつり の ボランティア を [募集|ぼしゅう] して います 。 [受付|うけつけ] まで 。',
      board: { en: 'Town hall notices', zh: '[镇政府|zhèn zhèng fǔ] [通知|tōng zhī]', ja: '[町役場|まちやくば] より' } },
    'team.fest': { en: 'The Dragon Gate Festival, day 2: the dragon boat race! Vespera against Meridiana · Come and cheer!',
      zh: '[龙门节|Lóng mén jié] [第二|dì èr] [天|tiān] ： [龙舟|lóng zhōu] [比赛|bǐ sài] ！ [晚霞镇|Wǎn xiá zhèn] [对|duì] [正午城|Zhèng wǔ chéng] · [欢迎|huān yíng] [来|lái] [加油|jiā yóu] ！',
      ja: '[竜門|りゅうもん] まつり [二日目|ふつかめ] ： ドラゴンボート レース ！ ベスペラ [対|たい] メリディアナ · [応援|おうえん] [待|ま]って います ！',
      board: { en: 'Dragon boat race', zh: '[龙舟|lóng zhōu] [比赛|bǐ sài]', ja: 'ドラゴンボート レース' } },
    'ferry.p3': { en: 'Ferry · the Station · the Old Town · the Night Market · Craft Street · the Back Hill · Ring the bell for the boat',
      zh: '[渡船|dù chuán] · [车站|chē zhàn] · [古镇|gǔ zhèn] · [夜市|yè shì] · [手艺街|shǒu yì jiē] · [后山|hòu shān] · [请|qǐng] [摇|yáo] [铃|líng] [叫|jiào] [船|chuán]',
      ja: '[渡|わた]し[舟|ぶね] · [駅|えき] · [古町|ふるまち] · [夜市|よいち] · [職人|しょくにん] [通|どお]り · [裏山|うらやま] · [鈴|すず] を [鳴|な]らして ください', board: { en: 'Ferry', zh: '[渡船|dù chuán]', ja: '[渡|わた]し[舟|ぶね]' } },
    'map.p3': { en: 'Vespera · Town map: the Station · the Old Town · the Town Hall · the Night Market · the Evening Glow Inn · Craft Street · the Teahouse · the Back Hill (the path upriver) · the ferry piers',
      zh: '[晚霞镇|Wǎn xiá zhèn] [导游图|dǎo yóu tú] ： [车站|chē zhàn] · [古镇|gǔ zhèn] · [镇政府|zhèn zhèng fǔ] · [夜市|yè shì] · [晚霞客栈|Wǎn xiá kè zhàn] · [手艺街|shǒu yì jiē] · [茶馆|chá guǎn] · [后山|hòu shān] （ [河边|hé biān] [小路|xiǎo lù] ） · [渡船|dù chuán] [码头|mǎ tóu]',
      ja: 'ベスペラ [案内図|あんないず] ： [駅|えき] · [古町|ふるまち] · [町役場|まちやくば] · [夜市|よいち] · [旅館|りょかん] ゆうばえ · [職人|しょくにん] [通|どお]り · [茶屋|ちゃや] · [裏山|うらやま] （ [川沿|かわぞ]い の [小道|こみち] ） · [渡|わた]し[舟|ぶね] [乗|の]り[場|ば]',
      board: { en: 'Town map', zh: '[导游图|dǎo yóu tú]', ja: '[案内図|あんないず]' } },
  };
  // a sign's card while the story has moved on (VES.readSign): [flag, the variant's key] (the first whose flag is on)
  const SIGN_STATE = { teahouse: [['teaOpen', 'teahouse.open']], stage: [['stageLit', 'stage.lit']], ferry: [['riverUp', 'ferry.p3'], ['p2', 'ferry.p2']],
    map: [['p3', 'map.p3'], ['p2', 'map.p2']], irondoor: [['riverUp', 'irondoor.up'], ['tunnelOpen', 'irondoor.open']], gauge: [['riverUp', 'gauge.up']],
    hallboard: [['riverUp', 'hallboard.up']], team: [['festival', 'team.fest']] };

  // ------------------------------------------------------------ the ferry (the ferryman: polite in ja, few words in both)
  T('ferry.where', 'Where to?', '[去|qù] [哪里|nǎ lǐ] ？', 'どちら まで ？');
  T('ferry.call', 'Off we go! Hold on tight.', '[开船|kāi chuán] [喽|lou] ！ [坐稳|zuò wěn] [了|le] 。', '[出|で]ます よ 。 しっかり [座|すわ]って いて ください 。');
  T('ferry.arr.station', 'The station. Mind your step.', '[车站|chē zhàn] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[駅|えき] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.arr.old', 'The old town. Mind your step.', '[古镇|gǔ zhèn] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[古町|ふるまち] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.arr.market', 'The night market. Mind your step.', '[夜市|yè shì] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[夜市|よいち] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.arr.craft', 'The craft street. Mind your step.', '[手艺街|shǒu yì jiē] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[職人|しょくにん] [通|どお]り です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  // (part 1: the teahouse is shut; your own thought, English)
  T('tea.shut', 'Locked. Through the lattice: dusty tables, chairs upside down.');
  // part 3: the ferry's fifth stop (the hill's pier, once the river is up; before that it scrapes the bottom) and the iron door (the
  // keeper turns you away until main act 3's chapter 2; with nobody there, your own thought)
  T('ferry.arr.hill', 'The Back Hill. Mind your step.', '[后山|hòu shān] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[裏山|うらやま] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.low', 'Up to the Back Hill? The water’s too shallow up there. The boat can’t make it.', '[去|qù] [后山|hòu shān] ？ [那边|nà biān] [水|shuǐ] [太|tài] [浅|qiǎn] ， [船|chuán] [过不去|guò bu qù] 。',
    '[裏山|うらやま] です か ？ あちら は [水|みず] が [浅|あさ]すぎて 、 [舟|ふね] が [行|い]けません 。');
  T('ferry.low.sub', 'the river’s too low up there');
  T('ferry.dry', 'An empty pier above a strip of mud. No boat could get up here on this river.');
  T('door.no', 'Not this door. Nobody goes in.', '[这|zhè] [扇|shàn] [门|mén] [不行|bù xíng] 。 [谁|shéi] [也|yě] [不|bù] [许|xǔ] [进|jìn] 。', 'この [扉|とびら] は だめ だ 。 [誰|だれ] も [入|はい]れない 。');
  T('door.shut', 'Locked. A heavy iron door, cold to the touch. Somewhere behind it, water.');

  // ------------------------------------------------------------ Alba's ticket window (Meridiana's clerk; polite both ways)
  T('tix.where', 'Good evening! Where would you like to go?', '[您|nín] [好|hǎo] ！ [您|nín] [要|yào] [去|qù] [哪里|nǎ lǐ] ？', 'いらっしゃいませ 。 どちら まで です か ？');
  T('tix.optMer', 'To Meridiana.', '[去|qù] [正午城|Zhèng wǔ chéng] 。', 'メリディアナ まで 。');
  T('tix.optVes', 'To Vespera.', '[去|qù] [晚霞镇|Wǎn xiá zhèn] 。', 'ベスペラ まで 。');
  T('tix.ves1', 'Vespera? There’s a train every evening, up along the river. Would you like a ticket?', '[晚霞镇|Wǎn xiá zhèn] ？ [每天|měi tiān] [傍晚|bàng wǎn] [都|dōu] [有|yǒu] [火车|huǒ chē] [沿着|yán zhe] [河|hé] [去|qù] 。 [您|nín] [要|yào] [票|piào] [吗|ma] ？', 'ベスペラ です か 。 [毎晩|まいばん] 、 [川沿|かわぞ]い に [列車|れっしゃ] が [出|で]て います よ 。 [切符|きっぷ] は いかが です か ？');
  T('tix.ok', 'One ticket to Vespera, please.', '[请|qǐng] [给|gěi] [我|wǒ] [一|yī] [张|zhāng] [去|qù] [晚霞镇|Wǎn xiá zhèn] [的|de] [票|piào] 。', 'ベスペラ まで 、 [一枚|いちまい] お[願|ねが]い します 。');
  T('tix.rude', 'Ticket. Quick.', '[票|piào] 。 [快|kuài] [点|diǎn] 。', '[切符|きっぷ] 。 [早|はや]く 。');
  T('tix.far', 'Is it far?', '[远|yuǎn] [吗|ma] ？', '[遠|とお]い です か ？');
  T('tix.rude.r', 'Oh my, there’s no rush. The train waits for its passengers.', '[哎呀|āi yā] ， [别|bié] [急|jí] 。 [火车|huǒ chē] [会|huì] [等|děng] [客人|kè rén] [的|de] 。', 'まあまあ 、 [急|いそ]がなくて も [大丈夫|だいじょうぶ] です よ 。 [列車|れっしゃ] は お[客|きゃく]さん を [待|ま]ちます から 。');
  T('tix.far.r', 'Not far. About an hour along the river; you’ll be there by dusk.', '[不|bù] [远|yuǎn] 。 [沿着|yán zhe] [河|hé] [一个|yī gè] [小时|xiǎo shí] [左右|zuǒ yòu] ， [天黑|tiān hēi] [前|qián] [就|jiù] [到|dào] 。', '[遠|とお]く ない です よ 。 [川沿|かわぞ]い に [一時間|いちじかん] ぐらい 、 [日暮|ひぐ]れ に は [着|つ]きます 。');
  T('tix.ves2', 'Here you are. It’s a pass: the town of Vespera pays the fare for its visitors.', '[好|hǎo] [的|de] ， [给|gěi] [您|nín] 。 [这|zhè] [是|shì] [通票|tōng piào] ， [晚霞镇|Wǎn xiá zhèn] [请|qǐng] [客人|kè rén] [免费|miǎn fèi] [坐|zuò] [车|chē] 。', 'はい 、 どうぞ 。 ベスペラ の [町|まち] から の ご[招待|しょうたい] で 、 [無料|むりょう] の [乗車券|じょうしゃけん] です よ 。');
  T('tix.ves3', 'The train will be in soon. Have a good trip!', '[火车|huǒ chē] [马上|mǎ shàng] [就|jiù] [来|lái] 。 [一路|yī lù] [顺风|shùn fēng] ！', '[列車|れっしゃ] は すぐ [来|き]ます 。 いって らっしゃい ！');
  T('tix.pass', 'Your pass works every evening. Have a good trip!', '[您|nín] [的|de] [通票|tōng piào] [每天|měi tiān] [都|dōu] [能|néng] [用|yòng] 。 [一路|yī lù] [顺风|shùn fēng] ！', 'その [乗車券|じょうしゃけん] は [毎日|まいにち] [使|つか]えます よ 。 いって らっしゃい ！');
  // (your own thoughts and tips: English, with the word in the game's language)
  T('tix.tip', { zh: 'A ticket window likes a «please»: 请 (qǐng).', ja: 'A ticket window likes a «please»: お願いします (onegai shimasu).' });
  T('tix.got', 'A pass to Vespera. The evening train’s coming in.');
  T('board.no', 'I’d need a ticket first. The window’s right there.');

  // ------------------------------------------------------------ the evening train: the announcement (listening), its question, the captions
  T('ride.ann', 'Dear passengers, the next stop is the end of the line: Vespera. Please take all your luggage with you. The ferry is to the right of the platform.',
    '[各位|gè wèi] [旅客|lǚ kè] ， [前方|qián fāng] [到站|dào zhàn] [是|shì] [终点站|zhōng diǎn zhàn] [晚霞镇|Wǎn xiá zhèn] 。 [下车|xià chē] [的|de] [时候|shí hou] ， [请|qǐng] [带好|dài hǎo] [您|nín] [的|de] [行李|xíng li] 。 [渡船|dù chuán] [在|zài] [站台|zhàn tái] [右边|yòu bian] 。',
    'まもなく 、 [終点|しゅうてん] ベスペラ です 。 お[忘|わす]れ[物|もの] の ない よう 、 ご[注意|ちゅうい] ください 。 [渡|わた]し[舟|ぶね] の [乗|の]り[場|ば] は ホーム の [右側|みぎがわ] です 。');
  T('ride.q', 'Where’s the ferry?', '[渡船|dù chuán] [在|zài] [哪里|nǎ lǐ] ？', '[渡|わた]し[舟|ぶね] の [乗|の]り[場|ば] は どこ です か ？');
  T('ride.qR', 'To the right of the platform.', '[站台|zhàn tái] [右边|yòu bian] 。', 'ホーム の [右側|みぎがわ] 。');
  T('ride.qL', 'To the left of the platform.', '[站台|zhàn tái] [左边|zuǒ bian] 。', 'ホーム の [左側|ひだりがわ] 。');
  T('ride.qB', 'Behind the station.', '[车站|chē zhàn] [后面|hòu mian] 。', '[駅|えき] の [裏|うら] 。');
  T('ride.ok', 'To the right of the platform: you caught it.');
  T('ride.no', { zh: 'It was the right of the platform: 右边 (yòu bian).', ja: 'It was the right of the platform: 右側 (migigawa).' });
  const RIDE = ['The evening train, up the branch line from Alba.', 'Below the tracks, the river turns orange.', '{mimo} dozes in the basket, rocked by the rails.',
    'On the far bank, lanterns come on one by one.', 'Vespera. The end of the line.'];
  const BACK = { alba: ['Back down the line.', 'Alba, the valley, the duck pond.'], city: ['Back down the line, through Alba…', '…and on to Meridiana.'] };
  const AGAIN = ['The evening train again, up along the river.', 'Vespera, at dusk.'];        // (the rides after the first: the short beat)

  // ------------------------------------------------------------ the arrival (until the guide's own chapter 1 is written: zh / ja .vtown1)
  T('arr.1', 'Well, well! A visitor, really! Welcome to Vespera.', '[哎呀|āi yā] ， [真|zhēn] [有|yǒu] [客人|kè rén] [来|lái] [了|le] ！ [欢迎|huān yíng] [来到|lái dào] [晚霞镇|Wǎn xiá zhèn] 。', 'おお 、 [本当|ほんとう] に お[客|きゃく]さん が [来|き]た ！ ベスペラ へ ようこそ 。');
  T('arr.2', 'I meet the evening train every day, in case someone comes. Come on, into the boat!', '[我|wǒ] [每天|měi tiān] [傍晚|bàng wǎn] [都|dōu] [来|lái] [接|jiē] [火车|huǒ chē] ， [万一|wàn yī] [有|yǒu] [人|rén] [来|lái] [呢|ne] 。 [来|lái] ， [上船|shàng chuán] [吧|ba] ！', '[毎日|まいにち] 、 [夕方|ゆうがた] の [列車|れっしゃ] を [迎|むか]え に [来|く]る ん だ よ 。 [誰|だれ] か [来|く]る かも しれない から な 。 さあ 、 [舟|ふね] に [乗|の]って 。');
  T('row.1', 'Hear that? The bottom scraping the mud. The river’s been low for seven years.', '[听见|tīng jiàn] [了|le] [吗|ma] ？ [船|chuán] [底|dǐ] [在|zài] [刮|guā] [泥|ní] 。 [河水|hé shuǐ] [低|dī] [了|le] [七|qī] [年|nián] [了|le] 。', '[聞|き]こえる かい ？ [舟|ふね] の [底|そこ] が [泥|どろ] を こする [音|おと] だ 。 [七年|ななねん] 、 [川|かわ] が [低|ひく]い まま な ん だ 。');
  T('arr.3', 'Here we are: the old town. The inn’s just there; {inn} will give you a room.', '[到|dào] [了|le] ， [这|zhè] [就是|jiù shì] [古镇|gǔ zhèn] 。 [客栈|kè zhàn] [就|jiù] [在|zài] [那边|nà biān] ， [简|Jiǎn] [阿姨|ā yí] [会|huì] [给|gěi] [你|nǐ] [房间|fáng jiān] 。', 'ほら 、 [着|つ]いた よ 。 ここ が [古町|ふるまち] だ 。 [宿|やど] は すぐ そこ 、 [藤乃|ふじの] さん が [部屋|へや] を [用意|ようい] して くれる よ 。');
  T('arr.4', 'Come to the pier at dusk tomorrow. I’ll show you around.', '[明天|míng tiān] [傍晚|bàng wǎn] [来|lái] [码头|mǎ tóu] [找|zhǎo] [我|wǒ] ， [我|wǒ] [带|dài] [你|nǐ] [转转|zhuàn zhuan] 。', '[明日|あした] の [夕方|ゆうがた] 、 [桟橋|さんばし] に おいで 。 [町|まち] を [案内|あんない] する よ 。');

  // ------------------------------------------------------------ the hosts: their first words (a Talk's first time) and their idle lines
  // (register, the bible's: zh the kid and the streamer say 你; ja adults are polite to you, the guide plain, チセ plain, マユ slips)
  T('hello.guide', 'Oh, it’s you. The breeze on the pier is the best in town, isn’t it?', '[哦|ò] ， [是|shì] [你|nǐ] [啊|a] 。 [码头|mǎ tóu] [上|shang] [的|de] [风|fēng] [最|zuì] [舒服|shū fu] [了|le] 。', 'おう 、 [君|きみ] か 。 [桟橋|さんばし] の [風|かぜ] は [気持|きも]ち いい だろう 。');
  T('hello.kid', 'Hi… I’m {kid}. This willow is even older than Grandpa.', '…… [你好|nǐ hǎo] 。 [我|wǒ] [叫|jiào] [小鱼|Xiǎo yú] 。 [这|zhè] [棵|kē] [柳树|liǔ shù] [比|bǐ] [爷爷|yé ye] [还|hái] [老|lǎo] 。', '…… こんにちは 。 チセ 。 この [柳|やなぎ] ね 、 おじいちゃん より [古|ふる]い ん だ よ 。');
  T('hello.inn', 'Welcome! I run this inn. Just call me {inn}.', '[欢迎|huān yíng] [光临|guāng lín] ！ [我|wǒ] [是|shì] [这里|zhè lǐ] [的|de] [老板娘|lǎo bǎn niáng] ， [叫|jiào] [我|wǒ] [简|Jiǎn] [阿姨|ā yí] [就|jiù] [行|xíng] 。', 'いらっしゃいませ 。 [女将|おかみ] の [藤乃|ふじの] です 。 ゆっくり して いって ください ね 。');
  T('hello.cook', { zh: 'Come, come! Jianbing fresh off the griddle. Smells good, right?', ja: 'Welcome! Takoyaki fresh off the griddle. Smells good, right?' }, '[来|lái] [来|lái] [来|lái] ！ [刚|gāng] [出锅|chū guō] [的|de] [煎饼|jiān bing] ， [香|xiāng] [不|bù] [香|xiāng] ？', 'いらっしゃい ！ [焼|や]きたて の たこ[焼|や]き 、 いい [匂|にお]い でしょう ？');
  T('hello.head', 'Good evening. I’m {head}; I look after the night market. Come to me if you need anything.', '[你好|nǐ hǎo] 。 [我|wǒ] [姓|xìng] [骆|Luò] ， [管|guǎn] [夜市|yè shì] [的|de] 。 [有|yǒu] [事|shì] [找|zhǎo] [我|wǒ] 。', 'こんばんは 。 [夜市|よいち] の [委員長|いいんちょう] の [三浦|みうら] です 。 [何|なに] か あれば どうぞ 。');
  T('hello.ferry', 'Hey there. Need a boat?', '[喂|wèi] 。 [坐|zuò] [船|chuán] [吗|ma] ？', 'どうも 。 [舟|ふね] 、 [乗|の]ります か ？');
  T('hello.stream', 'Whoa, a new face! I’m {stream}, I stream on «{app}». Say hi to everyone!', '[哇|wā] ， [新|xīn] [面孔|miàn kǒng] ！ [我|wǒ] [是|shì] [星星|Xīng xing] ， [在|zài] 「 [瞧瞧|Qiáo qiao] 」 [上|shang] [直播|zhí bō] 。 [跟|gēn] [大家|dà jiā] [打|dǎ] [个|ge] [招呼|zhāo hu] [吧|ba] ！', 'わあ 、 [新|あたら]しい [顔|かお] ！ マユ です 。 「 ミテミテ 」 で [配信|はいしん] して ます 。 みんな に あいさつ して ください ！');

  T('idle.guide.1', 'That big stone bridge is an old friend of mine. Older than me, even!', '[那|nà] [座|zuò] [大|dà] [石桥|shí qiáo] [是|shì] [我|wǒ] [的|de] [老|lǎo] [朋友|péng you] 。 [它|tā] [比|bǐ] [我|wǒ] [还|hái] [老|lǎo] ！', 'あの [大|おお]きな [石橋|いしばし] は わし の [古|ふる]い [友達|ともだち] だ 。 わし より [年上|としうえ] だ よ 。');
  T('idle.guide.2', 'The river’s so low the boat keeps scraping the mud.', '[河水|hé shuǐ] [太|tài] [低|dī] [了|le] ， [船|chuán] [底|dǐ] [老是|lǎo shì] [碰到|pèng dào] [泥|ní] 。', '[川|かわ] の [水|みず] が [低|ひく]くて な 、 [舟|ふね] の [底|そこ] が すぐ [泥|どろ] に つく ん だ 。');
  T('idle.guide.3', 'Fifty years at the oar. My back’s had enough now.', '[我|wǒ] [划|huá] [了|le] [五十|wǔ shí] [年|nián] [船|chuán] 。 [现在|xiàn zài] [腰|yāo] [不|bù] [行|xíng] [了|le] 。', '[五十年|ごじゅうねん] 、 [舟|ふね] を こいで きた 。 [今|いま] は [腰|こし] が もう だめ だ な 。');
  T('idle.kid.1', 'My notebook has every bridge’s story in it.', '[我|wǒ] [的|de] [本子|běn zi] [里|lǐ] [写|xiě] [着|zhe] [每|měi] [座|zuò] [桥|qiáo] [的|de] [故事|gù shi] 。', 'わたし の ノート に は 、 [橋|はし] の お[話|はなし] が [全部|ぜんぶ] [書|か]いて ある の 。');
  T('idle.kid.2', 'There’s a frog by the well. I call it General.', '[井|jǐng] [边|biān] [有|yǒu] [一|yī] [只|zhī] [青蛙|qīng wā] ， [我|wǒ] [叫|jiào] [它|tā] [将军|jiāng jūn] 。', '[井戸|いど] の そば に カエル が いる の 。 [名前|なまえ] は ショーグン 。');
  T('idle.kid.3', 'When I grow up I want to be a guide, like Grandpa.', '[我|wǒ] [以后|yǐ hòu] [也|yě] [想|xiǎng] [当|dāng] [导游|dǎo yóu] ， [像|xiàng] [爷爷|yé ye] [一样|yī yàng] 。', 'わたし も 、 おじいちゃん みたい な ガイド に なりたい 。');
  T('idle.inn.1', 'My grandmother opened this inn. The stairs still creak just the same.', '[客栈|kè zhàn] [是|shì] [我|wǒ] [奶奶|nǎi nai] [开|kāi] [的|de] 。 [楼梯|lóu tī] [还是|hái shi] [那么|nà me] [响|xiǎng] 。', 'この [宿|やど] は [祖母|そぼ] が [始|はじ]めた ん です 。 [階段|かいだん] は [今|いま] も ギシギシ [鳴|な]ります けど 。');
  T('idle.inn.2', 'Towels folded, sheets aired. All we need now is guests.', '[毛巾|máo jīn] [叠|dié] [好|hǎo] [了|le] ， [床单|chuáng dān] [也|yě] [晒|shài] [好|hǎo] [了|le] 。 [就|jiù] [差|chà] [客人|kè rén] [了|le] 。', 'タオル も たたんだ し 、 シーツ も [干|ほ]しました 。 あと は お[客|きゃく]さん だけ です ね 。');
  T('idle.inn.3', 'The little pond in the courtyard is prettiest at night.', '[院子|yuàn zi] [里|lǐ] [的|de] [小|xiǎo] [池塘|chí táng] [晚上|wǎn shang] [最|zuì] [好看|hǎo kàn] 。', '[中庭|なかにわ] の [池|いけ] は 、 [夜|よる] が いちばん きれい です よ 。');
  T('idle.cook.1', 'This stall was my dad’s.', '[这个|zhè ge] [摊子|tān zi] [是|shì] [我|wǒ] [爸|bà] [留|liú] [下来|xià lai] [的|de] 。', 'この [屋台|やたい] は 、 [父|ちち] が [残|のこ]して くれた ん です 。');
  T('idle.cook.2', 'Extra scallions? Sure, no extra charge!', '[多|duō] [放|fàng] [点|diǎn] [葱|cōng] ？ [没|méi] [问题|wèn tí] ， [不|bù] [加|jiā] [钱|qián] ！', 'ネギ [多|おお]め ？ いい です よ 、 サービス です ！');
  T('idle.cook.3', 'I’m hopeless with sums, but at cooking I’m number one.', '[算账|suàn zhàng] [我|wǒ] [不|bù] [太|tài] [行|xíng] ， [做饭|zuò fàn] [我|wǒ] [可是|kě shì] [第一|dì yī] 。', 'お[金|かね] の [計算|けいさん] は [苦手|にがて] です けど 、 [料理|りょうり] なら [負|ま]けません よ 。');
  T('idle.head.1', 'Stalls close at eleven. Rules are rules.', '[摊位|tān wèi] [十一|shí yī] [点|diǎn] [收|shōu] 。 [规定|guī dìng] [就是|jiù shì] [规定|guī dìng] 。', '[屋台|やたい] は [十一時|じゅういちじ] まで 。 [決|き]まり は [決|き]まり です 。');
  T('idle.head.2', 'Seven years ago, this whole street was stalls.', '[七|qī] [年|nián] [前|qián] ， [这|zhè] [条|tiáo] [街|jiē] [上|shang] [全|quán] [是|shì] [摊位|tān wèi] 。', '[七年前|ななねんまえ] は 、 この [通|とお]り が [屋台|やたい] で いっぱい でした 。');
  T('idle.head.3', 'Please take your rubbish home. …Oh, you’re not a stall keeper. Sorry.', '[垃圾|lā jī] [请|qǐng] [带走|dài zǒu] 。 …… [啊|a] ， [你|nǐ] [不|bù] [是|shì] [摊主|tān zhǔ] 。 [不好意思|bù hǎo yì si] 。', 'ゴミ は [持|も]ち[帰|かえ]って ください 。 …… あ 、 お[店|みせ] の [方|かた] じゃ なかった です ね 。 すみません 。');
  T('idle.ferry.1', 'The water’s shallow. We go slow.', '[水|shuǐ] [浅|qiǎn] 。 [慢慢|màn màn] [划|huá] 。', '[水|みず] が [浅|あさ]い 。 ゆっくり [行|い]きます 。');
  T('idle.ferry.2', 'Rain tomorrow. Look at those clouds.', '[明天|míng tiān] [有|yǒu] [雨|yǔ] 。 [看|kàn] [那边|nà biān] [的|de] [云|yún] 。', '[明日|あした] は [雨|あめ] です ね 。 あの [雲|くも] を [見|み]て ください 。');
  T('idle.ferry.3', 'The herons are back. A good sign.', '[白鹭|bái lù] [回来|huí lai] [了|le] 。 [好|hǎo] [兆头|zhào tou] 。', 'サギ が [戻|もど]って きました 。 いい [兆|きざ]し です 。');
  T('idle.stream.1', 'Everyone, look at this lantern! …Oh, want to say hi too?', '[大家|dà jiā] [看|kàn] [这个|zhè ge] [灯笼|dēng long] ！ …… [啊|a] ， [你|nǐ] [也|yě] [来|lái] [打|dǎ] [个|ge] [招呼|zhāo hu] ？', 'みんな 、 この [提灯|ちょうちん] [見|み]て ！ …… あ 、 [一緒|いっしょ] に あいさつ します ？');
  T('idle.stream.2', 'Thirty people watching today. Not bad, right?', '[今天|jīn tiān] [有|yǒu] [三十|sān shí] [个|gè] [人|rén] [在|zài] [看|kàn] 。 [不错|bù cuò] [吧|ba] ？', '[今日|きょう] は [三十人|さんじゅうにん] が [見|み]て くれて ます 。 すごく ない ？');
  T('idle.stream.3', 'My phone’s nearly dead! Do you have a charger?', '[我|wǒ] [的|de] [手机|shǒu jī] [快|kuài] [没电|méi diàn] [了|le] ！ [你|nǐ] [有|yǒu] [充电器|chōng diàn qì] [吗|ma] ？', 'スマホ の [充電|じゅうでん] が もう ない ！ [充電器|じゅうでんき] 、 [持|も]って ます ？');
  // ------------------------------------------------------------ part 2's people (W-B2, the bible's §10.4): first words and idle lines.
  // (register: zh Sister Cen and A-Qin say 你 from the start, the others too (you say 您 to them); ja adults polite to you, Sōsuke plain
  // like the guide, Tsuruta grandly polite, Hibiki polite slipping into plain, Yae gentle and plain)
  T('hello.lantern', 'Careful, the paper’s still wet. …So you’re the new guide? Come in, then.', '[小心|xiǎo xīn] ， [纸|zhǐ] [还|hái] [没|méi] [干|gān] 。 …… [你|nǐ] [就是|jiù shì] [新|xīn] [导游|dǎo yóu] ？ [进来|jìn lai] [吧|ba] 。', '[気|き] を つけて な 、 [紙|かみ] が まだ [乾|かわ]いて ない ん だ 。 …… [君|きみ] が [新|あたら]しい [案内人|あんないにん] か 。 まあ 、 [入|はい]り な 。');
  T('hello.boat', { zh: 'Ha ha, company! Just call me Sister Cen. Hold this plank for me? …Kidding!', ja: 'Ha ha, a visitor! I’m Nagisa. Could you hold this plank for a second? …Just kidding!' }, '[哈哈|hā hā] ， [来|lái] [人|rén] [了|le] ！ [叫|jiào] [我|wǒ] [岑|Cén] [姐|jiě] [就|jiù] [行|xíng] 。 [帮|bāng] [我|wǒ] [扶|fú] [一下|yī xià] [这|zhè] [块|kuài] [木板|mù bǎn] ？ …… [开玩笑|kāi wán xiào] [的|de] ！', 'あはは 、 お[客|きゃく]さん だ ！ [渚|なぎさ] です 。 この [板|いた] 、 ちょっと [持|も]って もらえます ？ …… [冗談|じょうだん] です よ ！');
  T('hello.stage', 'Ah! An audience, at last! …Of one. It will do, it will do!', '[啊|ā] ！ [终于|zhōng yú] [有|yǒu] [观众|guān zhòng] [了|le] ！ …… [一|yī] [位|wèi] 。 [够|gòu] [了|le] ， [够|gòu] [了|le] ！', 'おお ！ ついに [観客|かんきゃく] が ！ …… お[一人|ひとり] です か 。 [結構|けっこう] 、 [結構|けっこう] ！');
  T('hello.music', 'Oh, hi! Sorry, I was in the middle of a song. I’m {music}.', '[哦|ò] ， [嗨|hāi] ！ [不好意思|bù hǎo yì si] ， [我|wǒ] [刚才|gāng cái] [在|zài] [写|xiě] [歌|gē] 。 [我|wǒ] [是|shì] [阿琴|Ā qín] 。', 'あ 、 こんにちは ！ すみません 、 [曲|きょく] を [作|つく]って いて 。 [響|ひびき] です 。');
  T('hello.tea', 'Come in, come in, sit yourself down. The water’s nearly boiling. You’re the new guide everyone’s talking about, aren’t you?', '[来|lái] ， [进来|jìn lai] [坐|zuò] 。 [水|shuǐ] [快|kuài] [开|kāi] [了|le] 。 [你|nǐ] [就是|jiù shì] [大家|dà jiā] [说|shuō] [的|de] [那个|nà ge] [新|xīn] [导游|dǎo yóu] [吧|ba] ？', 'いらっしゃい 。 さあ 、 お[座|すわ]り 。 お[湯|ゆ] が もう すぐ [沸|わ]く よ 。 あなた が [噂|うわさ] の [新|あたら]しい [案内人|あんないにん] さん だ ねえ 。');
  T('hello.herb', 'You look a little tired. Sleeping well? …Sorry, a doctor’s habit. I’m {herb}.', '[你|nǐ] [看起来|kàn qǐ lai] [有点|yǒu diǎn] [累|lèi] 。 [睡|shuì] [得|de] [好|hǎo] [吗|ma] ？ …… [抱歉|bào qiàn] ， [职业病|zhí yè bìng] 。 [我|wǒ] [姓|xìng] [闻|Wén] 。', '[少|すこ]し お[疲|つか]れ の よう です ね 。 よく [眠|ねむ]れて います か ？ …… [失礼|しつれい] 、 [職業病|しょくぎょうびょう] です 。 [浜野|はまの] です 。');

  T('idle.lantern.1', 'A lantern is bamboo, paper and patience. Mostly patience.', '[灯笼|dēng long] [就是|jiù shì] [竹子|zhú zi] 、 [纸|zhǐ] [和|hé] [耐心|nài xīn] 。 [最|zuì] [要紧|yào jǐn] [的|de] [是|shì] [耐心|nài xīn] 。', '[提灯|ちょうちん] は [竹|たけ] と [紙|かみ] と [根気|こんき] だ 。 [一番|いちばん] [大事|だいじ] な の は [根気|こんき] だ よ 。');
  T('idle.lantern.2', 'Don’t touch the frames. …Oh, fine, that one. Gently.', '[别|bié] [碰|pèng] [架子|jià zi] 。 …… [好|hǎo] [吧|ba] ， [那个|nà ge] [可以|kě yǐ] 。 [轻|qīng] [一点|yī diǎn] 。', '[骨組|ほねぐ]み に は [触|さわ]らない で くれ 。 …… まあ 、 それ なら いい 。 そっと な 。');
  T('idle.lantern.3', 'My eyes aren’t what they were. My hands still remember.', '[眼睛|yǎn jing] [不如|bù rú] [从前|cóng qián] [了|le] ， [可|kě] [手|shǒu] [还|hái] [记得|jì de] 。', '[目|め] は もう [昔|むかし] ほど じゃ ない が 、 [手|て] が [覚|おぼ]えて いる 。');
  T('idle.boat.1', 'Wood talks, if you listen. This plank says it’s tired.', '[木头|mù tou] [会|huì] [说话|shuō huà] ， [你|nǐ] [得|děi] [会|huì] [听|tīng] 。 [这|zhè] [块|kuài] [说|shuō] [它|tā] [累|lèi] [了|le] 。', '[木|き] は [話|はな]す ん です よ 、 [聞|き]けば ね 。 この [板|いた] は 「 [疲|つか]れた 」 って 。');
  T('idle.boat.2', { zh: 'Rest? Boats don’t grow by themselves!', ja: 'Rest? Boats don’t build themselves!' }, '[休息|xiū xi] ？ [船|chuán] [可|kě] [不会|bù huì] [自己|zì jǐ] [长|zhǎng] [出来|chū lai] ！', '[休|やす]む ？ [舟|ふね] は [勝手|かって] に できません よ ！');
  T('idle.boat.3', 'This slipway’s older than me. Every boat in town went into the water right here.', '[这|zhè] [条|tiáo] [滑道|huá dào] [比|bǐ] [我|wǒ] [还|hái] [老|lǎo] 。 [镇上|zhèn shang] [的|de] [船|chuán] [都|dōu] [是|shì] [从|cóng] [这里|zhè lǐ] [下水|xià shuǐ] [的|de] 。', 'この [船台|せんだい] は わたし より [年上|としうえ] です 。 [町|まち] の [舟|ふね] は みんな ここ から [水|みず] に [出|で]た ん です よ 。');
  T('idle.stage.1', 'Forty years ago, I was the dragon. The whole river cheered!', '[四十|sì shí] [年|nián] [前|qián] ， [我|wǒ] [演|yǎn] [的|de] [是|shì] [龙|lóng] 。 [整|zhěng] [条|tiáo] [河|hé] [都|dōu] [在|zài] [欢呼|huān hū] ！', '[四十年前|よんじゅうねんまえ] 、 わたくし は [竜|りゅう] を [演|えん]じた の です 。 [川|かわ] じゅう が [沸|わ]きました よ ！');
  T('idle.stage.2', 'These keys? The water stage’s. They never leave my side.', '[这|zhè] [串|chuàn] [钥匙|yào shi] ？ [水上戏台|shuǐ shàng xì tái] [的|de] 。 [我|wǒ] [从来|cóng lái] [不|bù] [离|lí] [身|shēn] 。', 'この [鍵|かぎ] です か ？ [水上舞台|すいじょうぶたい] の [鍵|かぎ] です 。 [肌身|はだみ] [離|はな]さず [持|も]って おります 。');
  T('idle.stage.3', 'From the belly! A voice comes from the belly, never the throat!', '[声音|shēng yīn] [要|yào] [从|cóng] [肚子|dù zi] [里|lǐ] [出来|chū lai] ， [不是|bù shì] [从|cóng] [嗓子|sǎng zi] [里|lǐ] ！', '[声|こえ] は お[腹|なか] から ！ [喉|のど] から では ありません よ ！');
  T('idle.music.1', 'Old strings, new beats. Why choose?', '[老|lǎo] [琴弦|qín xián] ， [新|xīn] [节奏|jié zòu] 。 [干吗|gàn má] [只|zhǐ] [选|xuǎn] [一个|yī gè] ？', '[古|ふる]い [弦|げん] に 、 [新|あたら]しい ビート 。 どっち か なんて [選|えら]べない よ 。');
  T('idle.music.2', 'My grandpa fixed every instrument in town, right here in this shop.', '[我|wǒ] [爷爷|yé ye] [在|zài] [这|zhè] [家|jiā] [店|diàn] [里|lǐ] ， [修|xiū] [过|guo] [镇上|zhèn shang] [所有|suǒ yǒu] [的|de] [乐器|yuè qì] 。', 'おじいちゃん は この [店|みせ] で 、 [町|まち] じゅう の [楽器|がっき] を [直|なお]して た ん だ 。');
  T('idle.music.3', 'Headphones on, world off. …Huh? Did you say something?', '[戴|dài] [上|shang] [耳机|ěr jī] ， [世界|shì jiè] [就|jiù] [安静|ān jìng] [了|le] 。 …… [啊|á] ？ [你|nǐ] [刚才|gāng cái] [说|shuō] [什么|shén me] [了|le] ？', 'ヘッドホン を つけたら 、 [世界|せかい] は [静|しず]か 。 …… え 、 [何|なに] か [言|い]った ？');
  T('idle.tea.1', 'Tea first, stories after. That’s the rule of this house.', '[先|xiān] [喝茶|hē chá] ， [再|zài] [讲|jiǎng] [故事|gù shi] 。 [这|zhè] [是|shì] [我们|wǒ men] [茶馆|chá guǎn] [的|de] [规矩|guī ju] 。', 'まず お[茶|ちゃ] 、 お[話|はなし] は その [後|あと] 。 それ が うち の [決|き]まり だ よ 。');
  T('idle.tea.2', 'My husband made the best tea in Vespera. I’m only second best.', '[我|wǒ] [老伴|lǎo bàn] [泡|pào] [的|de] [茶|chá] ， [是|shì] [镇上|zhèn shang] [最|zuì] [好|hǎo] [的|de] 。 [我|wǒ] [嘛|ma] ， [只|zhǐ] [能|néng] [排|pái] [第二|dì èr] 。', 'うち の [人|ひと] の いれた お[茶|ちゃ] は 、 [町|まち] で いちばん だった よ 。 わたし は [二番目|にばんめ] だ ねえ 。');
  T('idle.tea.3', { zh: 'Clack! …That’s how a story starts. Now, everyone, listen.', ja: 'When I tell paper-theater stories, the kids always sit right at the front, you know.' }, '「 [啪|pā] ！ 」 …… [故事|gù shi] [就是|jiù shì] [这样|zhè yàng] [开始|kāi shǐ] [的|de] 。 [大家|dà jiā] [听|tīng] [好|hǎo] [了|le] 。', '[紙芝居|かみしばい] の とき は ね 、 [子|こ]ども たち が いちばん [前|まえ] に [座|すわ]る ん だ よ 。');
  T('idle.herb.1', { zh: 'Smell that? Mugwort, mint, a pinch of cinnamon. My grandfather’s drawers.', ja: 'The waiting room’s empty again today. Proof the town’s healthy, I suppose.' }, '[闻到|wén dào] [了|le] [吗|ma] ？ [艾草|ài cǎo] 、 [薄荷|bò he] 、 [一点|yī diǎn] [桂皮|guì pí] 。 [我|wǒ] [爷爷|yé ye] [的|de] [药柜|yào guì] 。', '[待合室|まちあいしつ] は [今日|きょう] も [空|から]っぽ です 。 [町|まち] が [元気|げんき] な [証拠|しょうこ] です ね 。');
  T('idle.herb.2', 'Seven hours of sleep. Doctor’s orders. …I get five.', '[每天|měi tiān] [要|yào] [睡|shuì] [七|qī] [个|gè] [小时|xiǎo shí] ， [这|zhè] [是|shì] [医嘱|yī zhǔ] 。 …… [我|wǒ] [自己|zì jǐ] [只|zhǐ] [睡|shuì] [五|wǔ] [个|gè] 。', '[睡眠|すいみん] は [七時間|ななじかん] 。 [医者|いしゃ] の [言|い]う こと です 。 …… わたし は [五時間|ごじかん] です けど 。');
  T('idle.herb.3', 'Drink some water. Everyone forgets to drink water.', '[多|duō] [喝|hē] [水|shuǐ] 。 [大家|dà jiā] [都|dōu] [忘|wàng] [了|le] [喝|hē] [水|shuǐ] 。', 'お[水|みず] を [飲|の]んで ください ね 。 みんな [忘|わす]れる ん です よ 。');
  // ------------------------------------------------------------ part 3's people (W-B3, the bible's §11.4): first words and idle lines.
  // (register: zh you say 您 to Old Zhuang and Mayor Yan; Ji, Bai and Ling switch to 你 early, so their first words don't say «you»;
  // A-Wu says 你 from the start. ja: Ishimaru-san plain and gruff like the guide, the mayor formally polite, Kaito polite slipping into
  // plain. A first Talk may come before or after main act 3's chapters, so the hellos don't tell the story)
  T('hello.keeper', { zh: '…Another one. Zhuang’s the name; I keep the gate. Don’t touch the keys.', ja: '…Another one, eh. Ishimaru. I keep the gate. Don’t touch the keys.' },
    '…… [又|yòu] [来|lái] [一个|yī gè] 。 [我|wǒ] [姓|xìng] [庄|Zhuāng] ， [看|kān] [闸门|zhá mén] [的|de] 。 [钥匙|yào shi] [别|bié] [碰|pèng] 。',
    '…… また [一人|ひとり] [来|き]た か 。 [石丸|いしまる] だ 。 [水門|すいもん] の [番|ばん] を して いる 。 [鍵|かぎ] に は [触|さわ]る な よ 。');
  T('hello.eng', { zh: 'Hi! I’m Ji, an engineer with Meridiana’s water bureau. Careful, don’t trip over my tape measure.', ja: 'I’m Nishina, an engineer with Meridiana’s water bureau. Oh, mind my tape measure, please.' },
    '[你好|nǐ hǎo] ！ [我|wǒ] [姓|xìng] [季|Jì] ， [是|shì] [正午城|Zhèng wǔ chéng] [水务局|shuǐ wù jú] [的|de] [工程师|gōng chéng shī] 。 [小心|xiǎo xīn] ， [别|bié] [绊|bàn] [到|dào] [我|wǒ] [的|de] [卷尺|juǎn chǐ] 。',
    '[仁科|にしな] です 。 メリディアナ [水道局|すいどうきょく] の [技師|ぎし] です 。 あ 、 メジャー に [気|き] を つけて ください 。');
  T('hello.mayor', { zh: 'Welcome to the town hall. I’m the mayor; Yan is the name. Please sign here first. Rules, you know.', ja: 'Welcome to the town hall. I am Ōkawa, the mayor. First, if you would kindly sign the visitors’ book. Rules, you understand.' },
    '[欢迎|huān yíng] [来到|lái dào] [镇政府|zhèn zhèng fǔ] 。 [我|wǒ] [是|shì] [镇长|zhèn zhǎng] ， [姓|xìng] [晏|Yàn] 。 [请|qǐng] [先|xiān] [在|zài] [这里|zhè lǐ] [签|qiān] [个|ge] [名|míng] 。 [规矩|guī ju] [嘛|ma] 。',
    '[町役場|まちやくば] へ ようこそ 。 [町長|ちょうちょう] の [大川|おおかわ] で ございます 。 まず は こちら に ご[記帳|きちょう] を お[願|ねが]い いたします 。 [決|き]まり です ので 。');
  T('hello.reporter', { zh: 'Hello! Bai, a reporter with the Noon Paper. You must be the new guide? One second, let me write that down.', ja: 'Hello! Kanzaki, a reporter with the Noon Paper. You’re the new guide, aren’t you? Let me just make a note.' },
    '[您好|nín hǎo] ！ 《 [正午报|Zhèng wǔ bào] 》 [记者|jì zhě] ， [我|wǒ] [姓|xìng] [柏|Bǎi] 。 [您|nín] [就是|jiù shì] [新|xīn] [来|lái] [的|de] [导游|dǎo yóu] [吧|ba] ？ [等|děng] [一下|yī xià] ， [我|wǒ] [记|jì] [一下|yī xià] 。',
    'こんにちは ！ [正午新聞|しょうごしんぶん] の [記者|きしゃ] 、 [神崎|かんざき] です 。 あなた が [新|あたら]しい ガイド さん です ね ？ ちょっと メモ させて ください 。');
  T('hello.fisher', { zh: 'Ha ha, a new face! I’m Ling: just call me Big Sister Ling. I’ve fished this river since I was little.', ja: 'Ahaha, a face I haven’t seen before! I’m Isobe. I’ve fished this river since I was little.' },
    '[哈哈|hā hā] ， [新|xīn] [面孔|miàn kǒng] ！ [我|wǒ] [姓|xìng] [凌|Líng] ， [叫|jiào] [我|wǒ] [凌|Líng] [大姐|dà jiě] [就|jiù] [行|xíng] 。 [我|wǒ] [从|cóng] [小|xiǎo] [就|jiù] [在|zài] [这|zhè] [条|tiáo] [河|hé] [上|shang] [打鱼|dǎ yú] 。',
    'あっはっは 、 [見|み]ない [顔|かお] です ね ！ [磯部|いそべ] です 。 [子|こ]ども の ころ から 、 この [川|かわ] で [漁|りょう] を して います 。');
  T('hello.dragon', { zh: 'Hey! I’m A-Wu, captain of the dragon boat team! Ever paddled a dragon boat? No? No problem: I’ll teach you!', ja: 'Hi! I’m Kaito, captain of the dragon boat team! Ever paddled a dragon boat? No? That’s fine, I’ll teach you!' },
    '[嘿|hēi] ！ [我|wǒ] [叫|jiào] [阿武|Ā wǔ] ， [龙舟队|lóng zhōu duì] [的|de] [队长|duì zhǎng] ！ [你|nǐ] [划|huá] [过|guo] [龙舟|lóng zhōu] [吗|ma] ？ [没|méi] [划|huá] [过|guo] ？ [没|méi] [关系|guān xi] ， [我|wǒ] [教|jiāo] [你|nǐ] ！',
    'こんにちは ！ ドラゴンボート チーム の キャプテン 、 [海斗|かいと] です ！ ドラゴンボート 、 [漕|こ]いだ こと あります か ？ ない ？ [大丈夫|だいじょうぶ] 、 [教|おし]えます よ ！');

  T('idle.keeper.1', 'Once at dawn, once at dusk, I go and read the gauge. Never forgotten once.', '[早上|zǎo shang] [一次|yī cì] ， [傍晚|bàng wǎn] [一次|yī cì] ， [我|wǒ] [去|qù] [看|kàn] [水尺|shuǐ chǐ] 。 [从来|cóng lái] [没|méi] [忘|wàng] [过|guo] 。',
    '[朝|あさ] に [一度|いちど] 、 [夕方|ゆうがた] に [一度|いちど] 、 [水位計|すいいけい] を [見|み]に [行|い]く 。 [忘|わす]れた こと は [一度|いちど] も ない 。');
  T('idle.keeper.2', 'That old guide of yours still calls me by my nickname from when we were boys. Don’t you start.', '[你们|nǐ men] [那个|nà ge] [老|lǎo] [导游|dǎo yóu] [还|hái] [叫|jiào] [我|wǒ] [小时候|xiǎo shí hou] [的|de] [外号|wài hào] 。 [你|nǐ] [可|kě] [别|bié] [学|xué] [他|tā] 。',
    'あの [案内人|あんないにん] は 、 まだ [子|こ]ども の ころ の あだ[名|な] で [呼|よ]ぶ ん だ 。 まね する な よ 。');
  T('idle.keeper.3', 'Ghosts, monsters, dragons… people will say anything about that tunnel. The carp, though: don’t laugh about the carp.', '[鬼|guǐ] 、 [怪物|guài wu] 、 [龙|lóng] …… [大家|dà jiā] [什么|shén me] [都|dōu] [敢|gǎn] [说|shuō] 。 [可|kě] [那|nà] [条|tiáo] [鲤鱼|lǐ yú] ， [你|nǐ] [别|bié] [笑|xiào] 。',
    '[幽霊|ゆうれい] だ の 、 [怪物|かいぶつ] だ の 、 [竜|りゅう] だ の …… [好|す]き [勝手|かって] に [言|い]う 。 だが [鯉|こい] の こと は [笑|わら]う な 。');
  T('idle.eng.1', 'Flow, water level, silt depth… Numbers don’t lie.', '[流量|liú liàng] 、 [水位|shuǐ wèi] 、 [泥沙|ní shā] [厚度|hòu dù] …… [数据|shù jù] [不会|bù huì] [说谎|shuō huǎng] 。',
    '[流量|りゅうりょう] 、 [水位|すいい] 、 [泥|どろ] の [厚|あつ]さ …… [数字|すうじ] は うそ を つきません 。');
  T('idle.eng.2', { zh: 'I measured the arch three times: 4.2 meters. Master Zhuang said “about four”. …He’s right. Annoying.', ja: 'I measured the arch three times: 4.2 meters. Ishimaru-san said “about four”. …He’s right. Annoying.' },
    '[拱门|gǒng mén] [我|wǒ] [量|liáng] [了|le] [三|sān] [次|cì] ： 4.2 [米|mǐ] 。 [庄|Zhuāng] [师傅|shī fu] [说|shuō] “ [大概|dà gài] [四|sì] [米|mǐ] ” 。 …… [他|tā] [说|shuō] [得|de] [对|duì] 。 [真|zhēn] [气|qì] [人|rén] 。',
    'アーチ を [三回|さんかい] [測|はか]りました 。 4.2 メートル 。 [石丸|いしまる] さん は 「 だいたい [四|よん] メートル 」 。 …… [合|あ]って います 。 くやしい 。');
  T('idle.eng.3', 'Always wear a helmet. That’s rule number one. There is no rule number two.', '[安全帽|ān quán mào] [一定|yī dìng] [要|yào] [戴|dài] 。 [这|zhè] [是|shì] [第一|dì yī] [条|tiáo] [规定|guī dìng] 。 [没有|méi yǒu] [第二|dì èr] [条|tiáo] 。',
    'ヘルメット は [必|かなら]ず かぶる こと 。 [規則|きそく] その [一|いち] です 。 その [二|に] は ありません 。');
  T('idle.mayor.1', 'First the form, then the stamp. Do it right, and you only do it once.', '[先|xiān] [填表|tián biǎo] ， [再|zài] [盖章|gài zhāng] 。 [做|zuò] [对|duì] [了|le] ， [就|jiù] [不用|bù yòng] [做|zuò] [第二|dì èr] [次|cì] 。',
    'まず [書類|しょるい] 、 それから [判子|はんこ] 。 きちんと やれば 、 [一度|いちど] で [済|す]む の です 。');
  T('idle.mayor.2', 'When I was a boy, {tea}’s scary stories made me cry. Please keep that to yourself.', '[我|wǒ] [小时候|xiǎo shí hou] ， [听|tīng] [戚|Qī] [阿婆|ā pó] [讲|jiǎng] [吓人|xià rén] [的|de] [故事|gù shi] ， [吓|xià] [得|de] [直|zhí] [哭|kū] 。 [这|zhè] [事|shì] [可|kě] [别|bié] [说|shuō] [出去|chū qu] 。',
    '[子|こ]ども の ころ 、 [八重|やえ] さん の こわい [話|はなし] で [泣|な]いた もの です 。 これ は どうか ご[内密|ないみつ] に 。');
  T('idle.mayor.3', 'Safety first, the festival second. …No: both first. Is that allowed?', '[安全|ān quán] [第一|dì yī] ， [节日|jié rì] [第二|dì èr] 。 …… [不|bù] ， [两个|liǎng gè] [都|dōu] [第一|dì yī] 。 [这样|zhè yàng] [可以|kě yǐ] [吗|ma] ？',
    '[安全|あんぜん] が [第一|だいいち] 、 まつり は [第二|だいに] 。 …… いえ 、 [両方|りょうほう] [第一|だいいち] 。 それ で よろしい でしょう か ？');
  T('idle.reporter.1', 'A fact needs two sources. A rumor needs one loud voice.', '[事实|shì shí] [要|yào] [两|liǎng] [个|gè] [来源|lái yuán] 。 [谣言|yáo yán] [只|zhǐ] [要|yào] [一个|yī gè] [大嗓门|dà sǎng mén] 。',
    '[事実|じじつ] に は [情報源|じょうほうげん] が [二|ふた]つ [要|い]ります 。 うわさ に は [声|こえ] の [大|おお]きい [人|ひと] が [一人|ひとり] いれば [十分|じゅうぶん] 。');
  T('idle.reporter.2', 'The light on this bridge at dusk… One good photo, and my editor will stop complaining.', '[傍晚|bàng wǎn] [桥|qiáo] [上|shang] [的|de] [光|guāng] [真|zhēn] [好|hǎo] 。 [拍|pāi] [一|yī] [张|zhāng] [好|hǎo] [照片|zhào piàn] ， [主编|zhǔ biān] [就|jiù] [不|bù] [会|huì] [再|zài] [抱怨|bào yuàn] [了|le] 。',
    '[夕方|ゆうがた] の [橋|はし] の [光|ひかり] 、 いい です ね 。 いい [写真|しゃしん] が [一枚|いちまい] [撮|と]れれば 、 [編集長|へんしゅうちょう] も [文句|もんく] を [言|い]わなく なります 。');
  T('idle.reporter.3', 'A monster in the tunnel? Maybe. I’ll believe it when I have a photo.', '[隧道|suì dào] [里|lǐ] [有|yǒu] [怪物|guài wu] ？ [也许|yě xǔ] 。 [有|yǒu] [照片|zhào piàn] [我|wǒ] [才|cái] [信|xìn] 。',
    '[水路|すいろ] に [怪物|かいぶつ] ？ かも しれません 。 [写真|しゃしん] が あれば [信|しん]じます 。');
  T('idle.fisher.1', 'My nets come up empty these days. Mud, weeds and one old boot.', '[最近|zuì jìn] [网|wǎng] [拉|lā] [上来|shàng lai] [都|dōu] [是|shì] [空|kōng] [的|de] 。 [只有|zhǐ yǒu] [泥|ní] 、 [水草|shuǐ cǎo] [和|hé] [一|yī] [只|zhī] [旧|jiù] [鞋|xié] 。',
    'このごろ は [網|あみ] を [上|あ]げて も [空|から]っぽ です 。 [泥|どろ] と [水草|みずくさ] と 、 [古|ふる]い [長靴|ながぐつ] が [片方|かたほう] だけ 。');
  T('idle.fisher.2', 'Some evenings there’s a shadow under the arch. Big. Bigger than my boat. …Catch it? Never.', '[有时候|yǒu shí hou] [傍晚|bàng wǎn] ， [拱门|gǒng mén] [下面|xià mian] [有|yǒu] [一个|yī gè] [大|dà] [影子|yǐng zi] 。 [比|bǐ] [我|wǒ] [的|de] [船|chuán] [还|hái] [大|dà] 。 …… [抓|zhuā] [它|tā] ？ [我|wǒ] [才|cái] [不|bù] [抓|zhuā] 。',
    '[夕方|ゆうがた] に 、 アーチ の [下|した] に [大|おお]きな [影|かげ] が [見|み]える こと が あります 。 わたし の [舟|ふね] より [大|おお]きい 。 …… [捕|と]る ？ まさか 、 [捕|と]りません よ 。');
  T('idle.fisher.3', 'Sun, wind, river: that’s all a fisher needs. Oh, and fish. Fish would help.', '[太阳|tài yáng] 、 [风|fēng] 、 [河|hé] ， [打鱼|dǎ yú] [的|de] [人|rén] [就|jiù] [要|yào] [这些|zhè xiē] 。 [哦|ò] ， [还|hái] [要|yào] [鱼|yú] 。 [有|yǒu] [鱼|yú] [更|gèng] [好|hǎo] 。',
    '[太陽|たいよう] と [風|かぜ] と [川|かわ] 。 [漁師|りょうし] に は それ で [十分|じゅうぶん] 。 あ 、 [魚|さかな] も 。 [魚|さかな] が いれば もっと いい ！');
  T('idle.dragon.1', 'Twenty paddlers, a drummer, a steerer. We have five. Five!', '[二十|èr shí] [个|gè] [划手|huá shǒu] 、 [一个|yī gè] [鼓手|gǔ shǒu] 、 [一个|yī gè] [舵手|duò shǒu] 。 [我们|wǒ men] [只有|zhǐ yǒu] [五|wǔ] [个|gè] [人|rén] 。 [五|wǔ] [个|gè] ！',
    '[漕|こ]ぎ[手|て] [二十人|にじゅうにん] 、 [太鼓|たいこ] [一人|ひとり] 、 [舵取|かじと]り [一人|ひとり] 。 うち は [五人|ごにん] 。 [五人|ごにん] です よ ！');
  T('idle.dragon.2', 'Warm-up first! Ten push-ups! …OK, five. …Forget it: you watch, I’ll do them.', '[先|xiān] [热身|rè shēn] ！ [十|shí] [个|gè] [俯卧撑|fǔ wò chēng] ！ …… [好|hǎo] [吧|ba] ， [五|wǔ] [个|gè] 。 …… [算了|suàn le] ， [你|nǐ] [看|kàn] [着|zhe] ， [我|wǒ] [来|lái] 。',
    'まず は ウォームアップ ！ [腕立|うでた]て [十回|じゅっかい] ！ …… じゃあ [五回|ごかい] 。 …… いい や 、 [見|み]てて 、 おれ が やる ！');
  T('idle.dragon.3', { zh: 'At the martial arts hall I teach the little kids. They’ve got more strength than my whole team!', ja: 'I teach the kids at the dojo. They’ve got more energy than my whole team!' },
    '[我|wǒ] [在|zài] [武馆|wǔ guǎn] [教|jiāo] [小朋友|xiǎo péng you] 。 [他们|tā men] [比|bǐ] [我|wǒ] [的|de] [队员|duì yuán] [还|hái] [有|yǒu] [劲|jìn] ！',
    '[道場|どうじょう] で [子|こ]ども たち に [教|おし]えて ます 。 うち の チーム より [元気|げんき] です よ ！');
  // (idle lines for the story so far: the river up (r), the festival (f), the keeper's lantern lit again: IDLE_STATE below)
  T('idle.keeper.r1', 'Blue line again. Seven years I waited to write that in the logbook.', '[水|shuǐ] [又|yòu] [到|dào] [蓝线|lán xiàn] [了|le] 。 [这|zhè] [句|jù] [话|huà] [写|xiě] [进|jìn] [日志|rì zhì] ， [我|wǒ] [等|děng] [了|le] [七|qī] [年|nián] 。',
    '[水|みず] が [青|あお]い [線|せん] まで [戻|もど]った 。 [日誌|にっし] に そう [書|か]く の を 、 [七年|ななねん] [待|ま]った 。');
  T('idle.keeper.r2', 'The tunnel’s quiet now. Even the echoes sound pleased.', '[隧道|suì dào] [里|lǐ] [安静|ān jìng] [了|le] 。 [连|lián] [回音|huí yīn] [都|dōu] [好像|hǎo xiàng] [挺|tǐng] [高兴|gāo xìng] 。',
    '[水路|すいろ] は [静|しず]か に なった 。 こだま まで [機嫌|きげん] が いい 。');
  T('idle.keeper.f1', 'A festival. Too many people. …The lanterns are pretty, though.', '[过节|guò jié] 。 [人|rén] [太|tài] [多|duō] [了|le] 。 …… [不过|bù guò] ， [灯笼|dēng long] [挺|tǐng] [好看|hǎo kàn] [的|de] 。',
    'まつり か 。 [人|ひと] が [多|おお]すぎる 。 …… まあ 、 [提灯|ちょうちん] は きれい だ な 。');
  T('idle.keeper.lamp', 'Yes, the lantern’s lit. Don’t make a fuss.', '[对|duì] ， [灯|dēng] [点|diǎn] [上|shàng] [了|le] 。 [别|bié] [大惊小怪|dà jīng xiǎo guài] 。', 'ああ 、 [灯|ひ] は [点|つ]けた 。 [騒|さわ]ぐ な 。');
  T('idle.eng.r1', 'Back to 150 centimeters at the gauge. My report will be very boring. Excellent.', '[水位|shuǐ wèi] [回到|huí dào] 150 [厘米|lí mǐ] [了|le] 。 [我|wǒ] [的|de] [报告|bào gào] [会|huì] [很|hěn] [无聊|wú liáo] 。 [太好了|tài hǎo le] 。',
    '[水位|すいい] は 150 センチ に [戻|もど]りました 。 [報告書|ほうこくしょ] は [退屈|たいくつ] に なります 。 [最高|さいこう] です 。');
  T('idle.eng.r2', 'My bureau wants me back in Meridiana. I said I still have measurements to take. …The festival counts as a measurement.', '[水务局|shuǐ wù jú] [让|ràng] [我|wǒ] [回|huí] [正午城|Zhèng wǔ chéng] 。 [我|wǒ] [说|shuō] [还|hái] [要|yào] [测|cè] [几|jǐ] [个|gè] [数据|shù jù] 。 …… [龙门节|Lóng mén jié] [也|yě] [算|suàn] [数据|shù jù] 。',
    '[水道局|すいどうきょく] から 「 [戻|もど]れ 」 と [言|い]われました 。 まだ [測定|そくてい] が ある 、 と [答|こた]えました 。 …… まつり も [測定|そくてい] です 。');
  T('idle.eng.f1', 'Four hundred people on the bridge. I counted. It can take six hundred. I checked.', '[桥|qiáo] [上|shang] [有|yǒu] [四百|sì bǎi] [人|rén] 。 [我|wǒ] [数|shǔ] [过|guo] 。 [这|zhè] [座|zuò] [桥|qiáo] [能|néng] [承受|chéng shòu] [六百|liù bǎi] [人|rén] 。 [我|wǒ] [查|chá] [过|guo] 。',
    '[橋|はし] の [上|うえ] に [四百人|よんひゃくにん] 。 [数|かぞ]えました 。 この [橋|はし] は [六百人|ろっぴゃくにん] まで [大丈夫|だいじょうぶ] 。 [調|しら]べました 。');
  T('idle.mayor.r1', 'The river is up! I have already prepared the form for the celebration. …Yes, there is a form for that.', '[河水|hé shuǐ] [涨|zhǎng] [回来|huí lai] [了|le] ！ [庆祝|qìng zhù] [的|de] [表格|biǎo gé] [我|wǒ] [已经|yǐ jīng] [准备|zhǔn bèi] [好|hǎo] [了|le] 。 …… [对|duì] ， [庆祝|qìng zhù] [也|yě] [有|yǒu] [表格|biǎo gé] 。',
    '[川|かわ] の [水|みず] が [戻|もど]りました ！ お[祝|いわ]い の [書類|しょるい] は もう [用意|ようい] して あります 。 …… ええ 、 お[祝|いわ]い に も [書類|しょるい] が ある の です 。');
  T('idle.mayor.f1', 'Thirty years at this town hall, and I have never seen so many people here.', '[我|wǒ] [在|zài] [镇政府|zhèn zhèng fǔ] [工作|gōng zuò] [了|le] [三十|sān shí] [年|nián] ， [从来|cóng lái] [没|méi] [见过|jiàn guo] [这么|zhè me] [多|duō] [人|rén] 。',
    '[町役場|まちやくば] に [勤|つと]めて [三十年|さんじゅうねん] 、 こんな に [人|ひと] が [集|あつ]まった の は [初|はじ]めて です 。');
  T('idle.reporter.r1', 'Headline: «The river returns». Too simple? Simple is good.', '[标题|biāo tí] ： 《 [河水|hé shuǐ] [回来|huí lai] [了|le] 》 。 [太|tài] [简单|jiǎn dān] ？ [简单|jiǎn dān] [才|cái] [好|hǎo] 。',
    '[見出|みだ]し は 「 [川|かわ] が [帰|かえ]って きた 」 。 [簡単|かんたん] すぎる ？ [簡単|かんたん] が いちばん です 。');
  T('idle.reporter.f1', 'Three hundred photos already. My camera is tired. I’m not.', '[已经|yǐ jīng] [拍|pāi] [了|le] [三百|sān bǎi] [张|zhāng] 。 [相机|xiàng jī] [累|lèi] [了|le] ， [我|wǒ] [还|hái] [不|bù] [累|lèi] 。',
    'もう [三百枚|さんびゃくまい] [撮|と]りました 。 カメラ は [疲|つか]れて も 、 わたし は [平気|へいき] です 。');
  T('idle.fisher.r1', 'Full nets! Full nets! Ha ha ha, my arms are about to drop off!', '[网|wǎng] [满|mǎn] [了|le] ！ [网|wǎng] [满|mǎn] [了|le] ！ [哈哈哈|hā hā hā] ， [我|wǒ] [的|de] [胳膊|gē bo] [都|dōu] [快|kuài] [累|lèi] [断|duàn] [了|le] ！',
    '[網|あみ] が いっぱい ！ いっぱい です よ ！ あっはっは 、 [腕|うで] が [抜|ぬ]けそう ！');
  T('idle.fisher.r2', 'The shadow under the arch is gone. I miss it a little. Silly, isn’t it?', '[拱门|gǒng mén] [下|xià] [的|de] [影子|yǐng zi] [不见|bù jiàn] [了|le] 。 [我|wǒ] [还|hái] [有|yǒu] [点|diǎn] [想|xiǎng] [它|tā] 。 [傻|shǎ] [吧|ba] ？',
    'アーチ の [下|した] の [影|かげ] 、 もう [見|み]えません 。 ちょっと さびしい 。 おかしい でしょう ？');
  T('idle.fisher.f1', { zh: 'Grilled fish! Two skewers for the guide, on the house!', ja: 'Grilled fish! Two for the guide, on the house!' }, '[烤鱼|kǎo yú] ！ [给|gěi] [导游|dǎo yóu] [两|liǎng] [串|chuàn] ， [不|bù] [要|yào] [钱|qián] ！',
    '[焼|や]き[魚|ざかな] ！ ガイド さん に は [二本|にほん] 、 お[代|だい] は いりません よ ！');
  T('idle.dragon.r1', 'The river’s deep again! Today we paddle! Tomorrow we paddle! Every day, we paddle!', '[河|hé] [水|shuǐ] [又|yòu] [深|shēn] [了|le] ！ [今天|jīn tiān] [划|huá] ！ [明天|míng tiān] [划|huá] ！ [天天|tiān tiān] [划|huá] ！',
    '[川|かわ] が [深|ふか]く なった ！ [今日|きょう] も [漕|こ]ぐ ！ [明日|あした] も [漕|こ]ぐ ！ [毎日|まいにち] [漕|こ]ぐ ぞ ！');
  T('idle.dragon.f1', 'Hear the drums? That’s our rhythm!', '[听到|tīng dào] [鼓声|gǔ shēng] [了|le] [吗|ma] ？ [那|nà] [是|shì] [我们|wǒ men] [的|de] [节奏|jié zòu] ！', '[太鼓|たいこ] 、 [聞|き]こえます ？ あれ が おれたち の リズム です ！');
  // (parts 1 and 2's people, once the river is up and with the festival: the guide's and the ferryman's low-river lines go stale)
  T('idle.guide.r1', 'Listen: no more scraping. The boat floats like it’s young again.', '[你|nǐ] [听|tīng] ， [船|chuán] [底|dǐ] [不|bù] [刮|guā] [泥|ní] [了|le] 。 [船|chuán] [好像|hǎo xiàng] [又|yòu] [年轻|nián qīng] [了|le] 。',
    '[聞|き]いて ごらん 。 もう [舟|ふね] の [底|そこ] が [泥|どろ] を こすらない 。 [舟|ふね] まで [若返|わかがえ]った みたい だ 。');
  T('idle.guide.f1', 'Look at all these people! Seven years, and the town is full again.', '[你|nǐ] [看|kàn] ， [这么|zhè me] [多|duō] [人|rén] ！ [七|qī] [年|nián] [了|le] ， [镇上|zhèn shang] [又|yòu] [热闹|rè nao] [起来|qǐ lai] [了|le] 。',
    '[見|み]て ごらん 、 この [人|ひと] の [多|おお]さ ！ [七年|ななねん] ぶり に 、 [町|まち] が にぎやか に なった な 。');
  T('idle.ferry.r1', 'Deep water again. We go fast now.', '[水|shuǐ] [深|shēn] [了|le] 。 [现在|xiàn zài] [划|huá] [得|de] [快|kuài] 。', '[水|みず] が [深|ふか]く なりました 。 [今|いま] は [速|はや]く [行|い]けます 。');
  T('idle.ferry.r2', 'I can stop at the Back Hill pier again.', '[后山|hòu shān] [的|de] [码头|mǎ tóu] [又|yòu] [能|néng] [停|tíng] [了|le] 。', '[裏山|うらやま] の [桟橋|さんばし] に も また [着|つ]けられます 。');
  T('idle.ferry.f1', 'Busy night. Everyone wants a boat.', '[今晚|jīn wǎn] [忙|máng] 。 [人人|rén rén] [都|dōu] [要|yào] [坐|zuò] [船|chuán] 。', '[今夜|こんや] は [忙|いそが]しい です 。 みんな [舟|ふね] に [乗|の]りたがって います 。');
  T('idle.kid.f1', 'So many lanterns! I counted them: exactly a hundred.', '[好|hǎo] [多|duō] [灯笼|dēng long] ！ [我|wǒ] [数|shǔ] [过|guo] [了|le] ， [正好|zhèng hǎo] [一百|yī bǎi] [盏|zhǎn] 。', '[提灯|ちょうちん] が いっぱい ！ [数|かぞ]えた よ 。 ちょうど [百|ひゃく] ！');
  T('idle.inn.f1', 'Every room is taken! I borrowed quilts from the neighbors.', '[客房|kè fáng] [全|quán] [满|mǎn] [了|le] ！ [被子|bèi zi] [都|dōu] [是|shì] [跟|gēn] [邻居|lín jū] [借|jiè] [的|de] 。',
    'お[部屋|へや] が [全部|ぜんぶ] [埋|う]まりました ！ お[布団|ふとん] は ご[近所|きんじょ] から [借|か]りました よ 。');
  T('idle.cook.f1', 'A festival! I’ve never sold so much in my life!', '[过节|guò jié] [啦|la] ！ [我|wǒ] [这辈子|zhè bèi zi] [没|méi] [卖|mài] [过|guo] [这么|zhè me] [多|duō] ！', 'お[祭|まつ]り だ ！ こんな に [売|う]れた の 、 [生|う]まれて [初|はじ]めて です よ ！');
  T('idle.head.f1', 'For the festival, stalls may stay open until midnight. Just this once.', '[过节|guò jié] [的|de] [时候|shí hou] ， [摊位|tān wèi] [可以|kě yǐ] [开|kāi] [到|dào] [十二|shí èr] [点|diǎn] 。 [就|jiù] [这|zhè] [一次|yī cì] 。',
    'お[祭|まつ]り の [間|あいだ] は 、 [屋台|やたい] は [十二時|じゅうにじ] まで 。 [今回|こんかい] だけ です よ 。');
  T('idle.stream.f1', 'A thousand people watching the festival with me! A thousand!', '[一千|yī qiān] [个|gè] [人|rén] [跟|gēn] [我|wǒ] [一起|yī qǐ] [看|kàn] [龙门节|Lóng mén jié] ！ [一千|yī qiān] ！', '[千人|せんにん] が [一緒|いっしょ] に [竜門|りゅうもん] まつり を [見|み]てる ！ [千人|せんにん] ！');
  // ------------------------------------------------------------ the town's extras (VESP's crowds): townsfolk once the river is up, the
  // festival crowd (townsfolk and visitors), and after the festival's night (main act 3's chapter 5)
  T('crowd.r1', 'The boats float again! I just came out to watch the water.', '[船|chuán] [又|yòu] [浮|fú] [起来|qǐ lai] [了|le] ！ [我|wǒ] [就是|jiù shì] [出来|chū lai] [看|kàn] [水|shuǐ] [的|de] 。', '[舟|ふね] が また [浮|う]いてる ！ [水|みず] を [見|み]に [来|き]た だけ です 。');
  T('crowd.r2', 'Seven years of mud, and look at it now: clear as tea.', '[七|qī] [年|nián] [的|de] [泥|ní] ， [你|nǐ] [看|kàn] [现在|xiàn zài] ， [水|shuǐ] [清|qīng] [得|de] [像|xiàng] [茶|chá] 。', '[七年|ななねん] も [泥|どろ] だった のに 、 [見|み]て 。 お[茶|ちゃ] みたい に [澄|す]んでる 。');
  T('crowd.r3', 'They say the new guide went into the tunnel. Was that you? Thank you!', '[听说|tīng shuō] [新|xīn] [导游|dǎo yóu] [进|jìn] [了|le] [隧道|suì dào] 。 [是|shì] [你|nǐ] [吗|ma] ？ [谢谢|xiè xie] [你|nǐ] ！',
    '[新|あたら]しい ガイド さん が [水路|すいろ] に [入|はい]った って [聞|き]きました 。 あなた です か ？ ありがとう ！');
  T('crowd.r4', 'My grandson has never seen the canals full. He keeps running along them.', '[我|wǒ] [孙子|sūn zi] [从来|cóng lái] [没|méi] [见过|jiàn guo] [河|hé] [里|lǐ] [有|yǒu] [这么|zhè me] [多|duō] [水|shuǐ] 。 [他|tā] [一直|yī zhí] [沿着|yán zhe] [河|hé] [跑|pǎo] 。',
    '[孫|まご] は 、 [水|みず] が いっぱい の [川|かわ] を [初|はじ]めて [見|み]た ん です 。 ずっと [川沿|かわぞ]い を [走|はし]って います 。');
  T('crowd.f1', 'We came all the way from Meridiana for the festival! Which way to the water stage?', '[我们|wǒ men] [从|cóng] [正午城|Zhèng wǔ chéng] [专门|zhuān mén] [来|lái] [看|kàn] [龙门节|Lóng mén jié] ！ [水上戏台|shuǐ shàng xì tái] [怎么|zěn me] [走|zǒu] ？',
    'メリディアナ から [竜門|りゅうもん] まつり を [見|み]に [来|き]ました ！ [水上舞台|すいじょうぶたい] は どっち です か ？');
  T('crowd.f2', 'These lanterns! Every one is different. Look at this carp’s eyes!', '[这些|zhè xiē] [灯笼|dēng long] ！ [每|měi] [一|yī] [盏|zhǎn] [都|dōu] [不|bù] [一样|yī yàng] 。 [你|nǐ] [看|kàn] [这|zhè] [条|tiáo] [鲤鱼|lǐ yú] [的|de] [眼睛|yǎn jing] ！',
    'この [提灯|ちょうちん] ！ [一|ひと]つ [一|ひと]つ [違|ちが]う ん です ね 。 この [鯉|こい] の [目|め] 、 [見|み]て ！');
  T('crowd.f3', { zh: 'Osmanthus cakes first, then a cup of tea, then the play. That’s my plan.', ja: 'Dango first, then tea, then the play. That’s my plan.' },
    '[先|xiān] [吃|chī] [桂花糕|guì huā gāo] ， [再|zài] [喝|hē] [杯|bēi] [茶|chá] ， [然后|rán hòu] [看|kàn] [戏|xì] 。 [这|zhè] [是|shì] [我|wǒ] [的|de] [计划|jì huà] 。',
    'まず お[団子|だんご] 、 それから お[茶|ちゃ] 、 それから お[芝居|しばい] 。 それ が わたし の [計画|けいかく] です 。');
  T('crowd.f4', 'Are you the town’s guide? The festival is wonderful! Thank you for having us.', '[您|nín] [是|shì] [这里|zhè lǐ] [的|de] [导游|dǎo yóu] [吗|ma] ？ [龙门节|Lóng mén jié] [太|tài] [棒|bàng] [了|le] ！ [谢谢|xiè xie] [你们|nǐ men] ！',
    'この [町|まち] の ガイド さん です か ？ [竜門|りゅうもん] まつり 、 すばらしい です ！ ありがとう ございます ！');
  T('crowd.f5', 'I haven’t seen the old town this lively since I was young.', '[古镇|gǔ zhèn] [好|hǎo] [久|jiǔ] [没|méi] [这么|zhè me] [热闹|rè nao] [了|le] 。 [像|xiàng] [我|wǒ] [年轻|nián qīng] [的|de] [时候|shí hou] [一样|yī yàng] 。',
    '[古町|ふるまち] が こんな に にぎやか な の は 、 [若|わか]い ころ [以来|いらい] です 。');
  T('crowd.a1', 'I saw it with my own eyes: the carp became a dragon! My friends in Meridiana don’t believe me.', '[我|wǒ] [亲眼|qīn yǎn] [看见|kàn jiàn] [了|le] ： [鲤鱼|lǐ yú] [变成|biàn chéng] [了|le] [龙|lóng] ！ [正午城|Zhèng wǔ chéng] [的|de] [朋友|péng you] [都|dōu] [不|bù] [信|xìn] 。',
    'この [目|め] で [見|み]ました よ 。 [鯉|こい] が [竜|りゅう] に なった ん です ！ メリディアナ の [友達|ともだち] は [信|しん]じて くれません けど 。');
  T('crowd.a2', 'The lanterns are staying up. The mayor says it’s official. There’s a form.', '[灯笼|dēng long] [不|bù] [摘|zhāi] [了|le] 。 [镇长|zhèn zhǎng] [说|shuō] [这|zhè] [是|shì] [正式|zhèng shì] [的|de] ， [还|hái] [有|yǒu] [表格|biǎo gé] [呢|ne] 。',
    '[提灯|ちょうちん] は ずっと [飾|かざ]って おく そう です 。 [町長|ちょうちょう] が [正式|せいしき] に [決|き]めた ん です って 。 [書類|しょるい] も ある そう です よ 。');
  T('crowd.a3', 'Our town’s guide! Everyone, look, it’s our guide!', '[是|shì] [我们|wǒ men] [镇|zhèn] [的|de] [导游|dǎo yóu] ！ [大家|dà jiā] [快|kuài] [看|kàn] ！', 'あ 、 [町|まち] の ガイド さん だ ！ みんな 、 [見|み]て ！');
  // which pool, and who says it (a visitor or a townsperson)
  const CROWD = { river: ['crowd.r1', 'crowd.r2', 'crowd.r3', 'crowd.r4'], fest: ['crowd.f1', 'crowd.f2', 'crowd.f3', 'crowd.f4', 'crowd.f5'], after: ['crowd.a1', 'crowd.a2', 'crowd.a3'] };
  const CROWD_WHO = { 'crowd.f1': 'visitor', 'crowd.f2': 'visitor', 'crowd.f3': 'visitor', 'crowd.f4': 'visitor', 'crowd.a1': 'visitor' };
  const SHORT = { 'v.guide': 'guide', 'v.kid': 'kid', 'v.inn': 'inn', 'v.cook': 'cook', 'v.head': 'head', 'v.ferry': 'ferry', 'v.stream': 'stream',
    'v.lantern': 'lantern', 'v.boat': 'boat', 'v.stage': 'stage', 'v.music': 'music', 'v.tea': 'tea', 'v.herb': 'herb',
    'v.keeper': 'keeper', 'v.eng': 'eng', 'v.mayor': 'mayor', 'v.reporter': 'reporter', 'v.fisher': 'fisher', 'v.dragon': 'dragon' };
  const HELLO = {}, IDLE = {};
  for (const [id, k] of Object.entries(SHORT)) { HELLO[id] = 'hello.' + k; IDLE[id] = [1, 2, 3].map(n => `idle.${k}.${n}`); }
  // idle lines for the story so far (VES's flags): [flag, [line keys]], the first whose flag is on; none on: IDLE (the river still low).
  // The new line comes first: each state counts its own chats (VESP's idle, by idleState), so the town's first word after the news is it
  const IDLE_STATE = {
    'v.guide': [['festival', ['idle.guide.f1', 'idle.guide.r1', 'idle.guide.1']], ['riverUp', ['idle.guide.r1', 'idle.guide.1', 'idle.guide.3']]],
    'v.ferry': [['festival', ['idle.ferry.f1', 'idle.ferry.r1', 'idle.ferry.r2']], ['riverUp', ['idle.ferry.r1', 'idle.ferry.r2', 'idle.ferry.3']]],
    'v.kid': [['festival', ['idle.kid.f1', 'idle.kid.1', 'idle.kid.2']]],
    'v.inn': [['festival', ['idle.inn.f1', 'idle.inn.1', 'idle.inn.3']]],
    'v.cook': [['festival', ['idle.cook.f1', 'idle.cook.1', 'idle.cook.2']]],
    'v.head': [['festival', ['idle.head.f1', 'idle.head.1', 'idle.head.3']]],
    'v.stream': [['festival', ['idle.stream.f1', 'idle.stream.1', 'idle.stream.3']]],
    'v.keeper': [['keeperLamp', ['idle.keeper.lamp', 'idle.keeper.r1', 'idle.keeper.2']], ['festival', ['idle.keeper.f1', 'idle.keeper.r1', 'idle.keeper.2']],
      ['riverUp', ['idle.keeper.r1', 'idle.keeper.r2', 'idle.keeper.2']]],
    'v.eng': [['festival', ['idle.eng.f1', 'idle.eng.r2', 'idle.eng.3']], ['riverUp', ['idle.eng.r1', 'idle.eng.r2', 'idle.eng.3']]],
    'v.mayor': [['festival', ['idle.mayor.f1', 'idle.mayor.1', 'idle.mayor.2']], ['riverUp', ['idle.mayor.r1', 'idle.mayor.1', 'idle.mayor.2']]],
    'v.reporter': [['festival', ['idle.reporter.f1', 'idle.reporter.1', 'idle.reporter.2']], ['riverUp', ['idle.reporter.r1', 'idle.reporter.1', 'idle.reporter.2']]],
    'v.fisher': [['festival', ['idle.fisher.f1', 'idle.fisher.r1', 'idle.fisher.3']], ['riverUp', ['idle.fisher.r1', 'idle.fisher.r2', 'idle.fisher.3']]],
    'v.dragon': [['festival', ['idle.dragon.f1', 'idle.dragon.r1', 'idle.dragon.3']], ['riverUp', ['idle.dragon.r1', 'idle.dragon.2', 'idle.dragon.3']]],
  };
  const idleState = (id, flag) => { for (const [f] of IDLE_STATE[id] || []) { try { if (flag && flag(f)) return f; } catch (e) { /* */ } } return ''; };
  const idleNow = (id, flag) => { const f = idleState(id, flag), e = f && (IDLE_STATE[id] || []).find(x => x[0] === f); return e ? e[1] : (IDLE[id] || []); };

  // ------------------------------------------------------------ helpers
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const LANG = () => { const g = G(); return (g && g.state && g.state.lang) || 'zh'; };
  const enOf = (x, l) => (x && x.en && typeof x.en === 'object' ? (x.en[l] || x.en.zh || '') : (x && x.en) || '');
  const pick = (T0, l) => (T0 ? (T0[l] != null ? T0[l] : enOf(T0, l)) : '');
  // {guide}… → the host's English name in this game (part 3's too: {keeper} {eng} {mayor} {reporter} {fisher} {dragon}); {app}, {town}; {mimo}
  function q(s, l = LANG()) {
    return String(s || '').replace(/\{(guide|kid|inn|cook|head|ferry|stream|lantern|boat|stage|music|tea|herb|keeper|eng|mayor|reporter|fisher|dragon|app|town|mimo)\}/g, (m, k) => {
      if (k === 'mimo') { const g = G(); return (g && g.state && g.state.mimoName) || 'Mimo'; }
      if (k === 'app') return enOf(NAMES.app, l);
      if (k === 'town') return 'Vespera';
      try { const H = QLINE.HOSTS['v.' + k]; return (H && H.en) || m; } catch (e) { return m; }
    });
  }
  const line = (k, l = LANG()) => { const x = L[k]; if (!x) return { t: '', en: '' }; return { t: x[l] != null ? x[l] : '', en: q(enOf(x, l), l) }; };
  const en = (k, l = LANG()) => q(enOf(L[k], l), l);
  const sign = (k, l = LANG()) => { const S = SIGNS[k]; return S ? pick(S.board || S, l) : ''; };
  // the sign's card for the story so far: flag(name) → on / off (VES's flags) → the key to read
  const signNow = (k, flag) => { for (const [f, k2] of SIGN_STATE[k] || []) { try { if (SIGNS[k2] && flag && flag(f)) return k2; } catch (e) { /* */ } } return k; };
  const stop = (k, l = LANG()) => pick(STOPS[k], l);
  // every zh / ja string: valid notation, present in both languages (English-only lines excepted), English beside it, no alcohol
  const NO_ALC = { zh: /酒|干杯|喝醉|醉了/, ja: /ビール|酒|乾杯|酔/ };
  function check() {
    const out = [], v = (src, l, at) => {
      if (typeof src !== 'string' || !src.trim()) { out.push(`${at}.${l}: missing`); return; }
      let p = []; try { p = typeof CJK !== 'undefined' ? CJK.validate(src, l) : []; } catch (e) { p = [String(e && e.message || e)]; }
      if (p.length) out.push(`${at}.${l} «${src}»: ${p.join('; ')}`);
      if (NO_ALC[l].test(src.replace(/\|[^\]]*\]/g, ']'))) out.push(`${at}.${l}: an alcohol word`);
    };
    const each = (tab, name) => { for (const [k, x] of Object.entries(tab)) { for (const l of ['zh', 'ja']) { v(x[l], l, `${name}.${k}`); if (x.board) v(x.board[l], l, `${name}.${k}.board`); } if (!enOf(x, 'zh') || !enOf(x, 'ja')) out.push(`${name}.${k}: no English`); } };
    each(NAMES, 'NAMES'); each(STOPS, 'STOPS'); each(SIGNS, 'SIGNS');
    for (const [k, x] of Object.entries(L)) {
      if (!enOf(x, 'zh') || !enOf(x, 'ja')) out.push(`L.${k}: no English`);
      if (x.zh === undefined && x.ja === undefined) continue;          // (your own thoughts and tips: English only)
      for (const l of ['zh', 'ja']) v(x[l], l, `L.${k}`);
    }
    for (const id of Object.keys(SHORT)) for (const k of [HELLO[id], ...IDLE[id]]) if (!L[k]) out.push(`${id}: no line ${k}`);
    for (const [k, vs] of Object.entries(SIGN_STATE)) { if (!SIGNS[k]) out.push(`SIGN_STATE.${k}: no sign`); for (const [, k2] of vs) if (!SIGNS[k2]) out.push(`SIGN_STATE.${k}: no sign ${k2}`); }
    // (part 3: the idle sets for the story so far, the crowds' pools; a line spoken aloud needs both languages)
    for (const [id, sets] of Object.entries(IDLE_STATE)) { if (!SHORT[id]) out.push(`IDLE_STATE.${id}: not a host`); for (const [, ks] of sets) for (const k of ks) if (!L[k] || L[k].zh === undefined) out.push(`IDLE_STATE.${id}: no line ${k}`); }
    for (const [pool, ks] of Object.entries(CROWD)) for (const k of ks) if (!L[k] || L[k].zh === undefined) out.push(`CROWD.${pool}: no line ${k}`);
    for (const [k, w] of Object.entries(CROWD_WHO)) if (!NAMES[w] || !L[k]) out.push(`CROWD_WHO.${k}: ${w}?`);
    // (a { slot } in English that names nobody would show raw)
    for (const [k, x] of Object.entries(L)) for (const l of ['zh', 'ja']) { const e = q(enOf(x, l), l); if (/\{[a-z]+\}/.test(e.replace(/\{mimo\}/g, ''))) out.push(`L.${k}: «${e}» has a slot left`); }
    for (const [k, x] of Object.entries(SIGNS)) for (const l of ['zh', 'ja']) { const e = q(enOf(x, l), l); if (/\{[a-z]+\}/.test(e.replace(/\{mimo\}/g, ''))) out.push(`SIGNS.${k}: «${e}» has a slot left`); }
    return out;
  }
  return { L, NAMES, STOPS, SIGNS, SIGN_STATE, RIDE, BACK, AGAIN, HELLO, IDLE, IDLE_STATE, SHORT, CROWD, CROWD_WHO, pick, enOf, q, line, en, sign, signNow, stop, idleNow, idleState, check };
})();
