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
// {ferry} {stream} are the hosts' English names in this game (QLINE.HOSTS[…].en); {app} is the streamer's app; {mimo} Mimo's name.
// Sign keys for the 3D boards (VESB's T.sign(key)): station · timetable · map · gate · ferry · bridge · stage · teahouse · shrine ·
// well · inn · market · notice · stall · lamp · desk · rules · kitchen. Stops (T.stop(pad)): station · old · market · inn.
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
  };
  // the pads, as the ferry's stops and the mini-map's tab (color: the tab's)
  const STOPS = {
    station: { en: 'Station', zh: '[车站|chē zhàn]', ja: '[駅|えき]', color: '#e0894a' },
    old: { en: 'Old Town', zh: '[古镇|gǔ zhèn]', ja: '[古町|ふるまち]', color: '#c4607e' },
    market: { en: 'Night Market', zh: '[夜市|yè shì]', ja: '[夜市|よいち]', color: '#e2b23e' },
    inn: { en: 'Evening Glow Inn', zh: '[晚霞客栈|Wǎn xiá kè zhàn]', ja: '[旅館|りょかん] ゆうばえ', color: '#a8643c' },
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
  };

  // ------------------------------------------------------------ the ferry (the ferryman: polite in ja, few words in both)
  T('ferry.where', 'Where to?', '[去|qù] [哪里|nǎ lǐ] ？', 'どちら まで ？');
  T('ferry.call', 'Off we go! Hold on tight.', '[开船|kāi chuán] [喽|lou] ！ [坐稳|zuò wěn] [了|le] 。', '[出|で]ます よ 。 しっかり [座|すわ]って いて ください 。');
  T('ferry.arr.station', 'The station. Mind your step.', '[车站|chē zhàn] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[駅|えき] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.arr.old', 'The old town. Mind your step.', '[古镇|gǔ zhèn] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[古町|ふるまち] です 。 [足元|あしもと] に [気|き] を つけて ください 。');
  T('ferry.arr.market', 'The night market. Mind your step.', '[夜市|yè shì] [到|dào] [了|le] 。 [小心|xiǎo xīn] [脚下|jiǎo xià] 。', '[夜市|よいち] です 。 [足元|あしもと] に [気|き] を つけて ください 。');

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
  const SHORT = { 'v.guide': 'guide', 'v.kid': 'kid', 'v.inn': 'inn', 'v.cook': 'cook', 'v.head': 'head', 'v.ferry': 'ferry', 'v.stream': 'stream' };
  const HELLO = {}, IDLE = {};
  for (const [id, k] of Object.entries(SHORT)) { HELLO[id] = 'hello.' + k; IDLE[id] = [1, 2, 3].map(n => `idle.${k}.${n}`); }

  // ------------------------------------------------------------ helpers
  const G = () => (typeof window !== 'undefined' && window.__g && window.__g.game) || null;
  const LANG = () => { const g = G(); return (g && g.state && g.state.lang) || 'zh'; };
  const enOf = (x, l) => (x && x.en && typeof x.en === 'object' ? (x.en[l] || x.en.zh || '') : (x && x.en) || '');
  const pick = (T0, l) => (T0 ? (T0[l] != null ? T0[l] : enOf(T0, l)) : '');
  // {guide}… → the host's English name in this game; {app}, {town}; {mimo}
  function q(s, l = LANG()) {
    return String(s || '').replace(/\{(guide|kid|inn|cook|head|ferry|stream|app|town|mimo)\}/g, (m, k) => {
      if (k === 'mimo') { const g = G(); return (g && g.state && g.state.mimoName) || 'Mimo'; }
      if (k === 'app') return enOf(NAMES.app, l);
      if (k === 'town') return 'Vespera';
      try { const H = QLINE.HOSTS['v.' + k]; return (H && H.en) || m; } catch (e) { return m; }
    });
  }
  const line = (k, l = LANG()) => { const x = L[k]; if (!x) return { t: '', en: '' }; return { t: x[l] != null ? x[l] : '', en: q(enOf(x, l), l) }; };
  const en = (k, l = LANG()) => q(enOf(L[k], l), l);
  const sign = (k, l = LANG()) => { const S = SIGNS[k]; return S ? pick(S.board || S, l) : ''; };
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
    return out;
  }
  return { L, NAMES, STOPS, SIGNS, RIDE, BACK, AGAIN, HELLO, IDLE, SHORT, pick, enOf, q, line, en, sign, stop, check };
})();
