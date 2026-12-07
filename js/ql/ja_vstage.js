'use strict';
// Tsuruta-san's quest line (ja games only; DESIGN.md §21.35 wave 4, W-B2, Vespera part 2; the story bible is
// catchup/vespera_bible.md §10.7, the carp play §10.5). The data format is in js/qline.js's header; check it with QLINE._.check('ja').
// Tsuruta-san (鶴田さん, host v.stage): about 72, an old actor who played the dragon in the carp play forty years ago and now plays
// the immortal; theatrical, a booming voice, a cane he twirls; keeps the water stage's keys. He is grandly polite (a stage voice,
// わたくし, 〜でございます, 〜ですぞ), and you are polite with him. Nobody genders the player.
// ⚑ Kept for the other lines: the play's cast is Hikari (ヒカリ, 12) the little carp, Mr. Daimon (大門さん, the fishmonger, a voice
// like thunder) the mud monster, Yuriko-san (百合子さん, a care worker at the welfare center) the river spirit, Tsuruta-san the
// immortal, and from chapter 5 Haruto (ハルト, 15, shy, strong) the dragon; Chise narrates from the dress rehearsal on (main act 2).
// Fujino-san (v.inn) mends the costumes; Sōsuke-san repairs the old dragon mask (ch4); the read-through completes the cast (ch5),
// so the dress rehearsal can happen. Never the play's missing ending here: main act 2's chapter 2 owns it.
// Cast: ハルト, ヒカリ, 大門さん, 百合子さん, and on the ghost night コトネ (Kotone, 8) and コウキ (Kōki, 6, from main act 2's chapter 5).
// Chapter 1 «楽屋»: backstage, shut for seven years, the wiring older than him (don't touch it), the switch, a flashlight just in
// case, mothballs; the four roles' costumes (the carp, the immortal, the river spirit, the mud monster); something squeaks in the
// monster's costume (〜に違いない); twelve costumes in stock, three glass jewels off the spirit's crown, folded neatly into a sturdy
// chest. Errand: Fujino-san at the inn (v.inn) mends them. Back: shy Haruto slips off after carrying every box; the troupe is short
// of actors: auditions tomorrow. The best is yet to come.
QLINE.add({
  id: 'ja.vstage', lang: 'ja', host: 'v.stage',
  title: '[鶴田|つるた] さん の [一座|いちざ]', en: 'Tsuruta-san’s Troupe', seal: '舞',
  cast: {
    haruto: { ja: 'ハルト', en: 'Haruto' },
    hikari: { ja: 'ヒカリ', en: 'Hikari' },
    daimon: { ja: '[大門|だいもん] さん', en: 'Mr. Daimon' },
    yuriko: { ja: '[百合子|ゆりこ] さん', en: 'Yuriko-san' },
    kotone: { ja: 'コトネ', en: 'Kotone' },
    kouki: { ja: 'コウキ', en: 'Kōki' },
  },
  chapters: [
    {
      n: 1, gate: 'v.craft', title: '[楽屋|がくや]', en: 'Backstage',
      words: [
        [1, '[触|ふ]れる', 'touch', 3],
        [2, 'スイッチ', 'switch', 3],
        [3, '[一応|いちおう]', 'just in case; more or less', 3],
        [4, 'いくつ', 'how many', 1],
        [5, '[在庫|ざいこ]', 'stock (in a shop, a storeroom)', 4],
        [6, 'それに', 'besides, what’s more', 3],
        [7, 'きちんと', 'neatly, properly', 3],
        [8, '[頑丈|がんじょう]', 'sturdy, solid', 4],
        [9, '[乏|とぼ]しい', 'short of, scarce (役者に乏しい: short of actors)', 4],
      ],
      phrases: [
        { k: 1, t: 'お[楽|たの]しみ は これ から 。', en: 'The best is yet to come.', note: 'Literally «the fun starts from here»: said when things are only getting started, often with a wink.' },
      ],
      steps: [
        { who: 'v.stage', t: 'ようこそ 、 わたくし の [王国|おうこく] へ ！ [舞台|ぶたい] の [裏|うら] が 、 [楽屋|がくや] で ございます 。 [扉|とびら] に は 「 [出演者|しゅつえんしゃ] [以外|いがい] [入|はい]る べからず 」 。 しかし 、 あなた は [特別|とくべつ] です ！', en: '(twirling his cane) Welcome to my kingdom! Behind the stage lies the backstage. The door says “Performers only”. But you are a special case!' },
        { who: 'v.stage', t: '[七年|ななねん] 、 だれ も [入|はい]って いません 。 [電気|でんき] の [線|せん] は わたくし より [古|ふる]い ので 、 [触|ふ]れない で ください 。 スイッチ は … これ です ！', en: 'Nobody has set foot in here for seven years. The wiring is older than I am, so kindly don’t touch it. The switch is… this one!' },
        { who: 'mimo', t: 'パチッ … [明|あか]るく なった ！ … ハックション ！ [何|なに] 、 この におい ？ [防虫剤|ぼうちゅうざい] だらけ だ ！', en: 'Click… there’s light! …Achoo! What’s that smell? It’s mothballs everywhere!' },
        { word: 1, en: 'touch' },
        { who: 'v.stage', t: '[一応|いちおう] 、 [懐中電灯|かいちゅうでんとう] も [持|も]って きました 。 さあ 、 [衣装|いしょう] を ご[覧|らん] ください 。', en: 'I brought a flashlight too, just in case. Now then: behold the costumes.' },
        { who: 'v.stage', t: '[赤|あか] と [金|きん] は [小|ちい]さな [鯉|こい] 、 [白|しろ]い ひげ は [仙人|せんにん] 、 [青|あお]い [薄衣|うすぎぬ] は [川|かわ] の [精|せい] 。 そして 、 この [大|おお]きくて [汚|きたな]い の が … [泥|どろ] の [怪物|かいぶつ] です 。', en: 'Red and gold is the little carp; the white beard, the immortal; the blue gauze, the river spirit. And this big, dirty one… is the mud monster.' },
        { pick: { q: 'Which costume belongs to the river spirit?', opts: ['The blue gauze one.', 'The red and gold one.', 'The big, dirty one.'], a: 0,
          why: '[青|あお]い [薄衣|うすぎぬ] は [川|かわ] の [精|せい]: the blue gauze one is the river spirit.' } },
        { who: 'mimo', t: 'ぎゃっ ！ [怪物|かいぶつ] の [衣装|いしょう] が [動|うご]いた ！ [中|なか] に 、 [何|なに] か いる ！', en: 'Eek! The monster’s costume moved! There’s something inside!' },
        { who: 'v.stage', t: 'ほう … [小|ちい]さな しっぽ が [見|み]えます な 。 [灰色|はいいろ] で 、 チュー と [鳴|な]きました 。', en: '(peering, his cane at the ready) Hmm… I see a little tail. Grey. And it went “squeak”.' },
        { gram: 'ni_chigainai', say: { en: 'Tell Mimo what it must be, with 〜に違いない: it must be a mouse!', frame: '___ に [違|ちが]いない よ 。', model: 'それ は ネズミ に [違|ちが]いない よ 。',
          want: [['に [違|ちが]いない'], ['に ちがいない']] } },
        { who: 'v.stage', t: 'ネズミ くん 、 あなた も [役者|やくしゃ] に なりたい ？ … [逃|に]げました 。 では 、 お[仕事|しごと] です 。 [衣装|いしょう] の [在庫|ざいこ] が いくつ ある か 、 [数|かぞ]えて ください 。', en: 'Little mouse, do you too wish to be an actor? …It has fled. Now then, to work. Kindly count how many costumes we have in stock.' },
        { say: { en: 'You count them. Tell Tsuruta-san there are twelve costumes in stock.', frame: '[在庫|ざいこ] は ___ です 。', model: '[在庫|ざいこ] は [十二着|じゅうにちゃく] です 。',
          want: [['[十二|じゅうに]'], ['12']] } },
        { who: 'v.stage', t: '[十二着|じゅうにちゃく] ！ それに 、 [川|かわ] の [精|せい] の [冠|かんむり] は 、 ガラス の [宝石|ほうせき] が [三|みっ]つ [取|と]れて います 。 [全部|ぜんぶ] きちんと たたんで 、 この [頑丈|がんじょう] な [箱|はこ] に [入|い]れましょう 。', en: 'Twelve! What’s more, the river spirit’s crown has lost three of its glass jewels. Let us fold everything neatly and put it in this sturdy chest.' },
        { who: 'v.stage', t: 'しかし 、 どれ も [洗|あら]って 、 [縫|ぬ]わなければ なりません 。 [旅館|りょかん] の [藤乃|ふじの] さん は 、 お[裁縫|さいほう] の [名人|めいじん] です 。 [届|とど]けて くださいます か ？', en: 'However, every one of them must be washed and mended. Fujino-san at the inn is a master with a needle. Would you be so kind as to take them to her?' },
        { go: 'v.inn', label: 'Costumes for Fujino-san', why: 'Carry the play’s old costumes to Fujino-san at the inn: she’ll wash and mend them.' },
        { who: 'v.inn', t: 'まあ 、 こんな に たくさん ！ [大丈夫|だいじょうぶ] です よ 。 [稽古|けいこ] が [始|はじ]まる [前|まえ] に 、 きちんと [直|なお]して おきます 。', en: 'My, so many! Don’t worry. I’ll have them properly mended before rehearsals start.' },
        { listen: { t: '[稽古|けいこ] が [始|はじ]まる [前|まえ] に 、 きちんと [直|なお]して おきます 。', en: 'I’ll have them properly mended before rehearsals start.',
          opts: ['She’ll mend them properly before rehearsals begin.', 'She’ll mend them after the festival.', 'She can’t mend them at all.'], a: 0 } },
        { say: { en: 'Tell Fujino-san the blue one is the river spirit’s, and its crown is missing three jewels.', frame: '[青|あお]い の は ___ 。', model: '[青|あお]い の は [川|かわ] の [精|せい] の [衣装|いしょう] です 。 [冠|かんむり] の [宝石|ほうせき] が [三|みっ]つ ありません 。',
          want: [['[川|かわ] の [精|せい]', '[宝石|ほうせき]'], ['[冠|かんむり]', '[宝石|ほうせき]'], ['[川|かわ] の [精|せい]', '[冠|かんむり]']] } },
        { who: 'v.inn', t: '[宝石|ほうせき] が [三|みっ]つ ？ [古|ふる]い ボタン が あります よ 。 ぴかぴか で 、 [宝石|ほうせき] と [変|か]わりません ！', en: 'Three jewels? I have some old buttons. Nice and shiny: as good as jewels!' },
        { go: 'v.stage', label: 'Back to Tsuruta-san', why: 'The costumes are in good hands. Go back to Tsuruta-san on the water stage.' },
        { who: 'v.stage', t: 'ご[苦労|くろう] さま ！ [衣装|いしょう] は ある 。 [舞台|ぶたい] の [明|あ]かり も ある 。 しかし 、 わが [一座|いちざ] は [役者|やくしゃ] に [乏|とぼ]しい ！', en: 'Thank you for your trouble! We have costumes. We have stage lights. But our troupe is short of the one thing that matters: actors!' },
        { who: 'haruto', t: '[鶴田|つるた] さん … [箱|はこ] 、 [全部|ぜんぶ] [運|はこ]びました 。 … [失礼|しつれい] します 。', en: '(a tall, shy boy who has carried boxes all afternoon without a word) Tsuruta-san… I’ve carried all the boxes. …Excuse me.' },
        { who: 'v.stage', t: 'ハルト くん 、 お[待|ま]ち なさい ！ … ああ 、 [行|い]って しまった 。 [口数|くちかず] は [少|すく]ない が 、 [力|ちから] の ある [子|こ] です 。', en: 'Haruto, do wait! …Ah, he’s gone. He says little, that boy, but he’s strong.' },
        { say: { en: 'Ask Tsuruta-san, politely, how he’ll find actors.', frame: '___ か 。', model: 'どう やって [役者|やくしゃ] を [探|さが]します か 。',
          want: [['どう', '[役者|やくしゃ]'], ['どう', '[探|さが]']] } },
        { who: 'v.stage', t: '[明日|あした] 、 オーディション です ！ [町|まち] の だれ でも [来|き]て よろしい 。 お[楽|たの]しみ は 、 これ から です ぞ ！', en: 'Tomorrow: auditions! Anyone in town may come. The best is yet to come!' },
      ],
    },
    // ---------------------------------------------------------------- 2 «オーディション»: the audition notice («Any age. No pay. Tea
    // provided»). Errand: Miura-san (v.head) sends it round on the neighborhood board (回覧板), house to house, by her team. Back at the
    // stage, one at a time: Mr. Daimon roars the mud monster but smiles (not enough anger, from an actor's point of view), Yuriko-san
    // the ordinary care worker is too cold as the river spirit until she smiles, and small Hikari's carp carries across the river
    // (〜わりに). Everyone passes. Only the dragon needs a special ability, and Haruto watches from behind a pillar. Small but mighty.
    {
      n: 2, gate: 'v.craft', title: 'オーディション', en: 'Auditions',
      words: [
        [10, '[回覧板|かいらんばん]', 'the neighborhood board (a notice passed from house to house)', 4],
        [11, '[件|けん]', 'matter (〜の件: about…)', 4],
        [12, '[部下|ぶか]', 'the people under you, your team', 4],
        [13, 'だって', 'well, because… (casual: giving your reason)', 3],
        [14, '[観点|かんてん]', 'point of view', 4],
        [15, '[怒|いか]り', 'anger', 4],
        [16, '[平凡|へいぼん]', 'ordinary, nothing special', 4],
        [17, '[思|おも]い[切|き]って', 'boldly, taking the plunge', 4],
        [18, '[受|う]かる', 'pass (a test, an audition)', 4],
        [19, '[能力|のうりょく]', 'ability', 4],
      ],
      phrases: [
        { k: 2, t: '[山椒|さんしょう] は [小粒|こつぶ] で も ぴりりと [辛|から]い 。', en: 'Small, but mighty.', note: 'Literally «the sansho pepper is a tiny grain, but it’s fiery»: said of someone small (or young) who is sharp and brave.' },
      ],
      steps: [
        { who: 'v.stage', t: 'お[知|し]らせ を [書|か]きました ！ [読|よ]んで みて ください 。', en: '(proudly unrolling a sheet of paper, the ink still wet) I have written a notice! Read it out, if you would.' },
        { who: 'mimo', t: '「 [役者|やくしゃ] [募集|ぼしゅう] 。 [年齢|ねんれい] [不問|ふもん] 。 お[給料|きゅうりょう] なし 。 お[茶|ちゃ] あり 。 」 … お[給料|きゅうりょう] 、 なし ？', en: '(reading) “Actors wanted. Any age. No pay. Tea provided.” …No pay?' },
        { who: 'v.stage', t: 'はっはっは ！ [芸術|げいじゅつ] の ため です ！ [三浦|みうら] さん に [頼|たの]んで 、 [回覧板|かいらんばん] で [町|まち]じゅう に [回|まわ]して もらいましょう 。', en: 'Hahaha! It is all for art! Let us ask Miura-san to send it all round town on the neighborhood board.' },
        { pick: { q: 'What pay does Tsuruta-san’s notice offer?', opts: ['None, but there’s tea.', 'A thousand yen a night.', 'A free costume.'], a: 0,
          why: 'お[給料|きゅうりょう] なし 。 お[茶|ちゃ] あり: no pay; tea provided.' } },
        { go: 'v.head', label: 'The audition notice', why: 'Take Tsuruta-san’s audition notice to Miura-san at the night market, and ask her to send it round on the neighborhood board.' },
        { who: 'v.head', t: 'あら 、 ガイド さん 。 [今日|きょう] は [何|なん] の [件|けん] です か ？', en: 'Oh, it’s the guide. What brings you here today?' },
        { say: { en: 'Show her the notice, and ask her, politely, to send it round on the neighborhood board.', frame: 'この お[知|し]らせ を ___ 。', model: 'この お[知|し]らせ を [回覧板|かいらんばん] で [回|まわ]して ください 。',
          want: [['[回覧板|かいらんばん]'], ['[回|まわ]して']] } },
        { who: 'v.head', t: 'オーディション の [件|けん] です ね 。 いい です よ 。 [部下|ぶか] … じゃなくて 、 [夜市|よいち] の [若|わか]い [人|ひと] たち に 、 [一軒|いっけん] ずつ [回|まわ]させます 。 [順番|じゅんばん] どおり に ！', en: 'About the auditions, then. Certainly. I’ll have my staff… I mean, the night market’s young people, take it round, house by house. In proper order!' },
        { go: 'v.stage', label: 'The auditions', why: 'The notice is going round. Hurry back to the water stage: the auditions are starting.' },
        { who: 'v.stage', t: 'おお 、 こんな に [集|あつ]まった ！ [皆|みな]さん 、 [一人|ひとり] ずつ 、 [舞台|ぶたい] へ どうぞ ！', en: 'Oh, look how many have come! Everyone, one at a time, onto the stage, please!' },
        { who: 'daimon', t: 'おれ が [泥|どろ] の [怪物|かいぶつ] を やる ！ ガオー ！ どう だ 、 [声|こえ] だけ は でかい ぞ ！ だって 、 [毎朝|まいあさ] [魚|さかな] を [売|う]って る から な ！', en: '(Mr. Daimon, the fishmonger, rolling up his sleeves) I’ll be the mud monster! RAAAH! How’s that? If nothing else, I’ve got the voice! Well, I sell fish every morning, don’t I!' },
        { who: 'v.stage', t: 'すばらしい ！ ただ 、 [役者|やくしゃ] の [観点|かんてん] から [言|い]う と … [怒|いか]り が [足|た]りません 。 [笑|わら]って います よ ！', en: 'Splendid! Only, from an actor’s point of view… there isn’t enough anger. You’re smiling!' },
        { word: 15, en: 'anger' },
        { say: { en: 'Help Mr. Daimon: ask him to make an angrier face and roar once more.', frame: '[大門|だいもん] さん 、 ___ 。', model: '[大門|だいもん] さん 、 もっと [怒|おこ]った [顔|かお] で 、 もう [一度|いちど] ほえて ください 。',
          want: [['[怒|おこ]'], ['おこっ'], ['[怒|いか]り'], ['もう [一度|いちど]']] } },
        { who: 'yuriko', t: 'わたし は [平凡|へいぼん] な [介護士|かいごし] です けど … [川|かわ] の [精|せい] を やって みたくて 。 「 [小|ちい]さな [鯉|こい] よ 、 よく [来|き]ました 。 」', en: '(Yuriko-san, a care worker, still in her work apron) I’m just an ordinary care worker, but… I wanted to try the river spirit. “Little carp. You have come.”' },
        { who: 'v.stage', t: 'ふむ … [少|すこ]し [冷|つめ]たい 。 [川|かわ] の [精|せい] は [優|やさ]しい の です 。 もう [一度|いちど] 、 [笑顔|えがお] で ！', en: 'Hmm… a touch cold. The river spirit is kind. Once more, with a smile!' },
        { word: 16, en: 'ordinary, nothing special' },
        { who: 'yuriko', t: '「 [小|ちい]さな [鯉|こい] よ 、 よく [来|き]ました ね ！ 」 … どう でしょう ？', en: '(warmly this time, arms open wide) “Little carp, how glad I am you came!” …How was that?' },
        { who: 'hikari', t: 'ヒカリ 、 [十二歳|じゅうにさい] です ！ [背|せ] は [低|ひく]い けど 、 [思|おも]い[切|き]って [来|き]ました ！ 「 わたし は 、 [竜門|りゅうもん] を こえる ！ 」', en: '(a small girl, chin up) I’m Hikari, twelve! I’m short, but I took the plunge and came! “I will leap the Dragon Gate!”' },
        { who: 'mimo', t: 'すごい ！ [声|こえ] が [川|かわ] の [向|む]こう まで [届|とど]いた ！', en: 'Wow! Her voice carried right across the river!' },
        { gram: 'wari_ni', say: { en: 'Tell Tsuruta-san what you think of Hikari, with 〜わりに: for someone so small, her voice is big.', frame: '___ わり に 、 ___ 。', model: 'ヒカリ ちゃん は [小|ちい]さい わり に 、 [声|こえ] が [大|おお]きい です ね 。',
          want: [['わり に'], ['に して は']] } },
        { who: 'v.stage', t: 'よろしい ！ [結果|けっか] を [発表|はっぴょう] します ！ [大門|だいもん] さん は [泥|どろ] の [怪物|かいぶつ] 、 [百合子|ゆりこ] さん は [川|かわ] の [精|せい] 、 ヒカリ さん は [小|ちい]さな [鯉|こい] ！ [皆|みな]さん 、 [受|う]かりました ！', en: '(banging his cane like a judge’s gavel) Very well! The results! Mr. Daimon is the mud monster, Yuriko-san the river spirit, Hikari the little carp! You have all passed!' },
        { listen: { t: '[大門|だいもん] さん は [泥|どろ] の [怪物|かいぶつ] 、 [百合子|ゆりこ] さん は [川|かわ] の [精|せい] 。', en: 'Mr. Daimon is the mud monster; Yuriko-san is the river spirit.',
          opts: ['Mr. Daimon is the mud monster; Yuriko-san is the river spirit.', 'Mr. Daimon is the river spirit; Yuriko-san is the mud monster.', 'Yuriko-san is the little carp; Mr. Daimon is the dragon.'], a: 0 } },
        { who: 'v.stage', t: 'ただ 、 [竜|りゅう] の [役|やく] が まだ です 。 わたくし は もう [年|とし] です から 、 [若|わか]い [人|ひと] に やって ほしい 。 [竜|りゅう] に は 、 [特別|とくべつ] な [能力|のうりょく] が [要|い]ります … 。', en: 'But the dragon’s role is still open. I am too old now; I want someone young to play it. The dragon needs a very special ability…' },
        { who: 'mimo', t: '[見|み]て 、 [柱|はしら] の [陰|かげ] … ハルト くん だ ！ ずっと [見|み]て た ん だ 。', en: 'Look, behind the pillar… it’s Haruto! He’s been watching the whole time.' },
        { who: 'v.stage', t: 'はっはっは 。 [山椒|さんしょう] は [小粒|こつぶ] で も ぴりりと [辛|から]い 。 ヒカリ さん が [見|み]せて くれました 。 わが [竜|りゅう] も 、 きっと [来|き]ます ぞ 。', en: 'Hahaha. Small, but mighty, as they say: Hikari has shown us that. Our dragon will come too, mark my words.' },
      ],
    },
    // ---------------------------------------------------------------- 3 «お化け騒ぎ»: Kotone and Kōki run in: the stage is haunted.
    // Every night at ten, a hyuuu… hyuuu…, and a white shadow on one leg, its neck stretched straight. The rumor swirls round town in
    // whispers and swells (a three-meter monster by now); Kōki blames himself (he played on the stage at night) and you comfort him.
    // There are no ghosts, says Tsuruta-san, but the truth must be found: a night watch, lights out, tea from the kettle. A cat's
    // meow makes everyone jump, and Tsuruta-san pretends he isn't scared (〜ふりをする). The white shadow is an egret with a fish, and
    // it makes off with Mimo's dried sardines. The hyuuu comes from the craft street (craft.music): Hibiki, practicing a clay flute
    // for the mud monster's scene (quiet nights; the shop by day). Back on the stage you tell him the truth. 幽霊の正体見たり枯れ尾花.
    {
      n: 3, gate: 'v.craft', title: 'お[化|ば]け [騒|さわ]ぎ', en: 'The ghost scare',
      words: [
        [20, 'ひそひそ', 'in whispers', 4],
        [21, '[渦巻|うずま]く', 'swirl, whirl (a rumor, a current)', 4],
        [22, '[沸|わ]く', 'boil (water); buzz with excitement (a crowd)', 4],
        [23, '[真実|しんじつ]', 'the truth', 4],
        [24, '[責|せ]める', 'blame', 4],
        [25, '[慰|なぐさ]める', 'comfort, console', 4],
        [26, 'ついでに', 'while you’re at it, on the way', 4],
        [27, '[膨|ふく]らむ', 'swell, puff up (a rumor, a balloon)', 4],
        [28, 'ニャーオ', 'meow', 4],
        [29, 'くださいませ', 'please (very polite: 〜くださいませ)', 4],
        [30, 'ソーリー', 'sorry (casual, borrowed from English)', 4],
      ],
      phrases: [
        { k: 3, t: '[幽霊|ゆうれい] の [正体|しょうたい] [見|み]たり [枯|か]れ[尾花|おばな] 。', en: 'The ghost, seen plainly, was dry pampas grass.', note: 'Literally «I saw the ghost’s true form: withered pampas grass»: what we fear in the dark usually turns out to be something ordinary.' },
      ],
      steps: [
        { who: 'kotone', t: '[鶴田|つるた] さん ！ [大変|たいへん] ！ [舞台|ぶたい] に お[化|ば]け が [出|で]る の ！', en: '(a little girl, out of breath) Tsuruta-san! It’s terrible! There’s a ghost on the stage!' },
        { who: 'kouki', t: '[毎晩|まいばん] 、 ひゅう … ひゅう … って [音|おと] が する ん だ 。 それに 、 [白|しろ]い [影|かげ] が [一本足|いっぽんあし] で [立|た]って 、 [首|くび] を まっすぐ [伸|の]ばして る ！', en: '(a small boy, peeping out from behind her) Every night there’s this sound: hyuuu… hyuuu… And a white shadow, standing on one leg, with its neck stretched up straight!' },
        { who: 'kotone', t: '[町|まち] の [人|ひと] も みんな 、 ひそひそ [話|はな]して る よ 。 うわさ が [町|まち]じゅう に [渦巻|うずま]いて る の 。', en: 'Everyone in town is whispering about it too. The rumor is swirling all over town.' },
        { who: 'kouki', t: 'さっき は 「 [白|しろ]い [影|かげ] 」 だった のに 、 [今|いま] は 「 [三|さん] メートル の [化|ば]け[物|もの] 」 に なって る 。 うわさ が どんどん [膨|ふく]らんで る ！', en: 'Earlier it was “a white shadow”; now it’s “a three-meter monster”. The rumor keeps swelling bigger and bigger!' },
        { word: 27, en: 'swell, puff up' },
        { who: 'v.stage', t: 'お[静|しず]か に 。 お[化|ば]け など 、 この [世|よ] に は いません 。 [大切|たいせつ] な の は [真実|しんじつ] です 。 [何時|なんじ] に 、 どこ で [見|み]た の です か ？', en: 'Quiet, now. There is no such thing as a ghost in this world. What matters is the truth. At what time, and where, did you see it?' },
        { who: 'kotone', t: '[書|か]いて きた よ ！ 「 [毎晩|まいばん] [十時|じゅうじ] 、 [舞台|ぶたい] の [横|よこ] に お[化|ば]け が [出|で]る 。 」', en: 'We wrote it down! “Every night at ten, the ghost appears beside the stage.”' },
        { pick: { q: 'When do the children say the ghost appears?', opts: ['Every night at ten.', 'Every morning at dawn.', 'Only when it rains.'], a: 0,
          why: '[毎晩|まいばん] [十時|じゅうじ] 、 [舞台|ぶたい] の [横|よこ] に お[化|ば]け が [出|で]る: every night at ten, the ghost appears beside the stage.' } },
        { who: 'kouki', t: '… ぼく の せい かも 。 [夜|よる] 、 [内緒|ないしょ] で [舞台|ぶたい] で [遊|あそ]んだ から 、 お[化|ば]け が [怒|おこ]った ん だ … 。', en: '(his lip trembling) …Maybe it’s my fault. I played on the stage at night, in secret, so the ghost got angry…' },
        { who: 'mimo', t: 'コウキ くん 、 [自分|じぶん] を [責|せ]めないで 。 だれ も [悪|わる]く ない よ 。', en: 'Kōki, don’t blame yourself. Nobody did anything wrong.' },
        { say: { en: 'Comfort Kōki: tell him gently it isn’t his fault, and that you’ll find out the truth together.', frame: 'コウキ くん 、 ___ 。', model: 'コウキ くん の せい じゃ ない よ 。 いっしょ に [真実|しんじつ] を [確|たし]かめよう 。',
          want: [['せい じゃ ない'], ['せい で は ない'], ['[悪|わる]く ない'], ['[真実|しんじつ]']] } },
        { who: 'v.stage', t: 'よく [慰|なぐさ]めて くれました 。 … さて 。 お[化|ば]け は いない 。 しかし [万|まん]が[一|いち] … ごほん 。 [今夜|こんや] 、 わたくし たち で [見張|みは]り を します ！', en: 'Thank you for comforting him so kindly. …Now then. There are no ghosts. But on the off chance… ahem. Tonight, we shall keep watch!' },
        { word: 25, en: 'comfort, console' },
        { who: 'mimo', t: '[夜|よる] の [十時|じゅうじ] 。 [川|かわ] の [風|かぜ] が [冷|つめ]たい … 。 [鶴田|つるた] さん は 、 お[化|ば]け が [出|で]やすい よう に 、 [明|あ]かり を [全部|ぜんぶ] [消|け]した 。', en: '(whispering) Ten at night. The wind off the river is cold… Tsuruta-san has put out every light, so the ghost will find it easy to come out.' },
        { who: 'v.stage', t: 'やかん の お[湯|ゆ] が [沸|わ]きました 。 [温|あたた]かい お[茶|ちゃ] です 。 どうぞ 、 [召|め]し[上|あ]がって くださいませ 。', en: '(pouring from a little kettle on a camp stove) The kettle has boiled. Hot tea. Please, do help yourselves.' },
        { who: 'mimo', t: '「 ニャーオ … 」 … ひゃっ ！ [今|いま] の [声|こえ] 、 なに ？ ！', en: '“Meeeow…” …Eek! What was that?!' },
        { who: 'v.stage', t: 'な 、 なんだ 、 ただ の [猫|ねこ] です 。 わたくし は ちっとも [怖|こわ]く ありません ぞ 。', en: '(his cane rattling against the boards) W-why, it is merely a cat. I am not the least bit frightened.' },
        { gram: 'furi', say: { en: 'His cane is shaking. Whisper to Mimo, with 〜ふりをする: Tsuruta-san is only pretending he isn’t scared.', frame: '[鶴田|つるた] さん 、 ___ ふり を して る ね 。', model: '[鶴田|つるた] さん 、 [怖|こわ]く ない ふり を して る ね 。',
          want: [['ふり を し'], ['ふり し']] } },
        { who: 'mimo', t: 'しっ ！ [見|み]て 、 [草花|くさばな] の [間|あいだ] に … [白|しろ]い [影|かげ] ！ [一本足|いっぽんあし] で [立|た]って る ！', en: 'Shh! Look, among the flowers… a white shadow! Standing on one leg!' },
        { who: 'v.stage', t: 'お 、 [落|お]ち[着|つ]いて ！ あれ は … [白鷺|しらさぎ] です ！ [口|くち] に [魚|さかな] を くわえて います 。 [川|かわ] で は よく [見|み]かける [鳥|とり] です よ 。', en: 'C-calm yourselves! That is… an egret! With a fish in its beak. A bird you see all the time on the river.' },
        { who: 'mimo', t: 'あっ ！ [煮干|にぼ]し が ！ … [持|も]って いかれちゃった 。', en: 'Ah! My dried sardines! …It flew off with them.' },
        { who: 'v.stage', t: 'しかし 、 [白鷺|しらさぎ] は ひゅう ひゅう と は [鳴|な]きません 。 お[聞|き]きなさい 、 [音|おと] は [職人|しょくにん] [通|どお]り の [方|ほう] から です 。 [様子|ようす] を [見|み]て きて くださいませ 。 わたくし は ここ を [守|まも]ります ！', en: 'But egrets do not go hyuuu. Listen: the sound comes from the craft street. Go and see, if you would. I shall guard this spot!' },
        { go: { spot: 'craft.music', label: 'Find the ghost' }, label: 'The music room', why: 'The hyuuu is coming from the craft street. Follow the sound to Hibiki’s music room and find the “ghost”.' },
        { who: 'v.music', t: 'あ 、 すみません ！ ソーリー ！ [驚|おどろ]かせちゃいました ？ [土笛|つちぶえ] の [練習|れんしゅう] を して いた ん です 。 [泥|どろ] の [怪物|かいぶつ] の [場面|ばめん] の [音楽|おんがく] です 。 この [楽器|がっき] 、 ひゅう … って [鳴|な]る ん です よ 。', en: '(Hibiki, a little clay flute in hand) Oh, I’m so sorry! Soooorry! Did I scare you? I was practicing the clay flute: music for the mud monster’s scene. This instrument just goes hyuuu…' },
        { who: 'v.music', t: '[夜|よる] は [静|しず]か な ので 、 [練習|れんしゅう] に ちょうど いい ん です 。 [昼|ひる] は [店番|みせばん] が あります し 。 ついでに 、 [新|あたら]しい [曲|きょく] も [聞|き]いて いきます か ？', en: 'Nights are quiet, just right for practice. And in the daytime I mind the shop. While you’re here, want to hear the new tune too?' },
        { listen: { t: '[夜|よる] は [静|しず]か な ので 、 [練習|れんしゅう] に ちょうど いい ん です 。 [昼|ひる] は [店番|みせばん] が あります 。', en: 'Nights are quiet, just right for practice. In the daytime I mind the shop.',
          opts: ['Hibiki practices at night: it’s quiet, and the shop needs minding by day.', 'Hibiki practices at night because the neighbors asked.', 'Hibiki only practices on weekends.'], a: 0 } },
        { go: { spot: 'old.stage', label: 'Tell Tsuruta-san' }, label: 'Back to the water stage', why: 'Hurry back to the water stage and tell Tsuruta-san who the ghost really is.' },
        { who: 'v.stage', t: 'ど 、 どう でした ？ お[化|ば]け は ？ わたくし は … ちっとも [怖|こわ]く ありません でした ぞ ！', en: '(gripping his cane with both hands) W-well? The ghost? I… was not the least bit frightened!' },
        { say: { en: 'Tell Tsuruta-san the truth: the “ghost” was Hibiki, practicing the clay flute.', frame: 'お[化|ば]け の [正体|しょうたい] は ___ 。', model: 'お[化|ば]け の [正体|しょうたい] は 、 [響|ひびき] さん の [土笛|つちぶえ] でした 。',
          want: [['[響|ひびき]'], ['[土笛|つちぶえ]'], ['[笛|ふえ]']] } },
        { who: 'v.stage', t: 'はっはっは ！ やはり ！ [幽霊|ゆうれい] の [正体|しょうたい] [見|み]たり [枯|か]れ[尾花|おばな] 。 [怖|こわ]い と [思|おも]う と 、 [何|なん]でも お[化|ば]け に [見|み]える もの です 。 [明日|あした] 、 コトネ さん と コウキ さん に [教|おし]えましょう 。 わが [舞台|ぶたい] の お[化|ば]け は 、 [音楽家|おんがくか] でした ！', en: 'Hahaha! Just as I thought! The ghost, seen plainly, was dry pampas grass. When you are afraid, anything looks like a ghost. Tomorrow we shall tell Kotone and Kōki: the ghost of our stage is a musician!' },
      ],
    },
    // ---------------------------------------------------------------- 4 «舞台の仕掛け»: the old stage tricks. Smoke (once dry ice and hot
    // water in a big tank; real fire for the dragon would break the fire code today, so now a machine with a switch), the trapdoor the
    // dragon leaps up through (forty years ago he waited under it for the drum), a loose hinge that gave him a sprain last year (too
    // stubborn for a doctor) and that you fix, then the troupe's treasure: the storeroom key under the planter, the old dragon mask,
    // its paper torn and one eye gone, 永 «forever» written inside. His wish: to see the dragon leap once more. ⚑ Errand: Sōsuke-san's
    // lantern workshop (v.lantern): he made the mask forty years ago; paper can't be hurried; the stubborn old man has a kind heart
    // (his first customer); he gives you the old paper eye «for Tsuruta». Back: the story with 〜たところ; 腐っても鯛.
    {
      n: 4, gate: 'v.craft', title: '[舞台|ぶたい] の [仕掛|しか]け', en: 'Stage tricks',
      words: [
        [31, 'タンク', 'tank', 4],
        [32, '[効果|こうか]', 'effect (舞台効果: stage effects)', 4],
        [33, '[違反|いはん]する', 'break (a rule), violate', 4],
        [34, '[捻挫|ねんざ]', 'a sprain (捻挫する: sprain)', 4],
        [35, '[片目|かため]', 'one eye', 4],
        [36, '[頑固|がんこ]', 'stubborn', 4],
        [37, '[叶|かな]う', 'come true (a wish)', 4],
        [38, '[思|おも]いやり', 'consideration, kindness', 4],
        [39, 'プランター', 'planter (a flower box)', 4],
      ],
      phrases: [
        { k: 4, t: '[腐|くさ]って も [鯛|たい] 。', en: 'An old sea bream is still a sea bream.', note: 'Literally «even gone bad, it’s still a sea bream» (the finest fish): something, or someone, truly fine keeps its worth, even old and worn.' },
      ],
      steps: [
        { who: 'v.stage', t: 'ようこそ 、 [舞台|ぶたい] の [裏側|うらがわ] へ ！ [今日|きょう] は 、 わが [一座|いちざ] の [仕掛|しか]け を お[見|み]せ しましょう 。 まず は 、 [煙|けむり] の [機械|きかい] です 。', en: 'Welcome, behind the scenes! Today I shall show you our troupe’s stage tricks. First, the smoke machine.' },
        { who: 'v.stage', t: '[昔|むかし] は [大|おお]きな タンク に ドライアイス と お[湯|ゆ] を [入|い]れて 、 [煙|けむり] を [作|つく]って いました 。 [舞台|ぶたい] [効果|こうか] は [抜群|ばつぐん] でした ぞ ！', en: 'In the old days we put dry ice and hot water in a big tank to make the smoke. The stage effect was simply tremendous!' },
        { pick: { q: 'How did the troupe make smoke in the old days?', opts: ['Dry ice and hot water in a big tank.', 'Burning wet leaves under the stage.', 'A machine with a switch.'], a: 0,
          why: '[大|おお]きな タンク に ドライアイス と お[湯|ゆ] を [入|い]れて: dry ice and hot water in a big tank. (The machine with a switch is today’s.)' } },
        { who: 'mimo', t: '[竜|りゅう] が [出|で]る とき 、 [本物|ほんもの] の [火|ひ] も [使|つか]った の ？', en: 'When the dragon came out, did you use real fire too?' },
        { who: 'v.stage', t: '[昔|むかし] は ね 。 しかし [今|いま] それ を やったら 、 [消防|しょうぼう] の [規則|きそく] に [違反|いはん]します 。 [危|あぶ]ない です から な 。 [今|いま] は スイッチ [一|ひと]つ で 、 [安全|あんぜん] な [煙|けむり] が [出|で]ます 。', en: 'In the old days, yes. But do that today and you would break the fire code. It is dangerous, after all. Now one switch gives you safe smoke.' },
        { who: 'v.stage', t: 'そして これ が [自慢|じまん] の [仕掛|しか]け 。 [舞台|ぶたい] の [真|ま]ん[中|なか] の 、 [秘密|ひみつ] の 「 [穴|あな] 」 です 。 [竜|りゅう] は ここ から [飛|と]び[出|だ]す の です 。 [四十年|よんじゅうねん] [前|まえ] 、 わたくし は この [下|した] で 、 [太鼓|たいこ] の [合図|あいず] を [待|ま]って いました 。', en: '(lifting a square of floorboard) And this is my pride and joy: the secret “hole” in the middle of the stage. The dragon leaps out from here. Forty years ago, I waited down below for the drum to give the signal.' },
        { who: 'v.stage', t: 'ただ 、 ふた の [金具|かなぐ] が ゆるくて … [去年|きょねん] 、 ここ で [足|あし] を [捻挫|ねんざ] しました 。 [医者|いしゃ] ？ [行|い]きません でした 。 わたくし は [頑固|がんこ] です から な 。 はっはっは ！', en: 'Only, the lid’s hinge is loose… Last year I sprained my ankle right here. The doctor? I did not go. I am a stubborn man, you see. Hahaha!' },
        { who: 'mimo', t: '[頑固|がんこ] すぎる よ ！ また だれ か が けが を する 。', en: 'That’s far too stubborn! Someone else will get hurt.' },
        { say: { en: 'Tell Tsuruta-san you’ll fix the hinge, so that nobody gets hurt.', frame: '___ よう に 、 ___ 。', model: 'だれ も けが を しない よう に 、 [金具|かなぐ] を [直|なお]します 。',
          want: [['[直|なお]'], ['なおし'], ['[修理|しゅうり]']] } },
        { who: 'mimo', t: 'トン 、 トン 、 トン … はい 、 [直|なお]った ！', en: 'Tap, tap, tap… There, it’s fixed!' },
        { who: 'v.stage', t: 'おお 、 かたじけない ！ これ で もう [安心|あんしん] です 。 では 、 [一座|いちざ] の [宝|たから] を お[見|み]せ しましょう 。 [物置|ものおき] の [鍵|かぎ] は … [入口|いりぐち] の プランター の [下|した] です 。', en: 'Oh, I am much obliged! Now we can rest easy. And now, let me show you the troupe’s treasure. The storeroom key is… under the planter by the entrance.' },
        { who: 'v.stage', t: 'これ が … [竜|りゅう] の [面|めん] です 。 ああ … [紙|かみ] が [破|やぶ]れて 、 [片目|かため] が ありません 。 [裏|うら] に は 、 「 [永|えい] 」 の [一字|いちじ] 。 「 [永遠|えいえん] 」 の [永|えい] です 。', en: '(unwrapping a cloth bundle, very slowly) This… is the dragon mask. Ah… the paper is torn, and one eye is gone. Inside, a single character: 永, as in “forever”.' },
        { word: 35, en: 'one eye' },
        { who: 'v.stage', t: 'この [竜|りゅう] が 、 もう [一度|いちど] [舞台|ぶたい] で [跳|と]ぶ … それ が わたくし の [夢|ゆめ] です 。 [叶|かな]う でしょう か 。', en: 'To see this dragon leap on the stage one more time… that is my dream. Will it come true, I wonder?' },
        { who: 'mimo', t: '[叶|かな]う よ ！ [宗助|そうすけ] さん なら 、 きっと [直|なお]せる ！', en: 'It will! Sōsuke-san can fix it, for sure!' },
        { word: 37, en: 'come true (a wish)' },
        { go: 'v.lantern', label: 'Mend the dragon mask', why: 'Take the old dragon mask to Sōsuke-san’s lantern workshop: its paper is torn, and an eye is missing.' },
        { who: 'v.lantern', t: 'これ は … わし が [四十年|よんじゅうねん] [前|まえ] に [作|つく]った [面|めん] だ 。 あの [頑固|がんこ] じいさん 、 まだ [持|も]って た の か 。', en: '(turning the mask over in his big hands) This is… the mask I made forty years ago. So that stubborn old man still has it.' },
        { who: 'v.lantern', t: 'ただ 、 [紙|かみ] は [急|いそ]がせちゃ いかん 。 [一枚|いちまい] [貼|は]って 、 [乾|かわ]く の を [待|ま]つ 。 また [一枚|いちまい] 。 [職人|しょくにん] の [仕事|しごと] に 、 [近道|ちかみち] は ない 。', en: 'But you can’t hurry paper. Paste one sheet, wait for it to dry. Then another. In a craftsman’s work, there are no shortcuts.' },
        { listen: { t: '[一枚|いちまい] [貼|は]って 、 [乾|かわ]く の を [待|ま]つ 。 また [一枚|いちまい] 。', en: 'Paste one sheet, wait for it to dry. Then another.',
          opts: ['Paste a sheet, wait for it to dry, then the next.', 'Paste all the sheets at once, then dry them by the fire.', 'Paint the paper first, then paste it.'], a: 0 } },
        { who: 'v.lantern', t: '[鶴田|つるた] は [頑固|がんこ] だ が 、 [思|おも]いやり の ある [男|おとこ] だ 。 わし が [店|みせ] を [始|はじ]めた とき 、 [最初|さいしょ] の [客|きゃく] に なって くれた 。', en: 'Tsuruta is stubborn, but he’s a man with a kind heart. When I opened this shop, he was my very first customer.' },
        { who: 'mimo', t: '[一時間|いちじかん] [後|ご] … [竜|りゅう] の [目|め] が 、 また [光|ひか]って る ！', en: 'An hour later… the dragon’s eyes are shining again!' },
        { who: 'v.lantern', t: 'ほれ 。 [紙|かみ] を [全部|ぜんぶ] [貼|は]り[替|か]えて 、 [目|め] も [両方|りょうほう] [描|か]き[直|なお]した 。 これ は [残|のこ]って いた [古|ふる]い [方|ほう] の [目|め] だ 。 [四十年|よんじゅうねん] [前|まえ] に わし が [描|か]いた やつ だ 。 [鶴田|つるた] に [渡|わた]して くれ 。 よろしく な 。', en: '(handing back the mask, then a small paper disc) There. I re-papered the whole thing and painted both eyes anew. This is the old eye that was left: the one I painted forty years ago. Give it to Tsuruta. And give him my regards.' },
        { go: 'v.stage', label: 'Bring back the mask', why: 'The dragon mask is mended. Carry it, and the old paper eye, back to Tsuruta-san on the water stage.' },
        { who: 'v.stage', t: 'おお … わが [竜|りゅう] が [戻|もど]って きた ！ … そして この [古|ふる]い [目|め] は … [四十年|よんじゅうねん] [前|まえ] の 、 あの [目|め] です ！ いったい 、 どう した の です か ？', en: 'Oh… my dragon has come back! …And this old eye is… the very one from forty years ago! However did it all happen?' },
        { gram: 'ta_tokoro', say: { en: 'Tell him what happened, with 〜たところ: when you showed the mask to Sōsuke-san, he mended it for you.', frame: '[宗助|そうすけ] さん に ___ ところ 、 ___ 。', model: '[宗助|そうすけ] さん に [面|めん] を [見|み]せた ところ 、 [直|なお]して くれました 。',
          want: [['た ところ'], ['だ ところ']] } },
        { who: 'v.stage', t: 'あの [宗助|そうすけ] が … 。 では 、 [久|ひさ]しぶり に 。 ガオオオ ！', en: '(his voice catching) Sōsuke did that… Well then. For the first time in years… (he lifts the mask and roars) GRAOOOO!' },
        { who: 'mimo', t: 'すごい ！ [声|こえ] が [川|かわ] まで [響|ひび]いた ！ [全然|ぜんぜん] [年|とし] じゃ ない ！', en: 'Amazing! The roar rang out all the way to the river! You’re not old at all!' },
        { who: 'v.stage', t: 'はっはっは 。 [腐|くさ]って も [鯛|たい] 、 です な 。 さあ 、 [次|つぎ] は [台本|だいほん] の [読|よ]み[合|あ]わせ です ぞ ！', en: 'Hahaha. An old sea bream is still a sea bream, as they say. Now, next comes the script read-through!' },
      ],
    },
    // ---------------------------------------------------------------- 5 «読み合わせ»: ⚑ the read-through. The troupe's new notice («the
    // Vespera Troupe is born; the play will be performed on festival day»); Hikari has read the script three times (every quiz
    // question right), Mr. Daimon apologizes (only half read: prices are up, the fish shop is busy) and wants his lines cut (he's
    // allowed one), Yuriko-san works in social care, night shifts too. Round the table, a line each, and the last scene's dragon lines
    // go unread: Haruto, behind his pillar all along (Tsuruta-san noticed long ago), «can't even talk in front of people; or perhaps
    // someone else…». Fear can be got past; every time you came, he was helping (〜たびに); he roars his first line: ⚑ the dragon's
    // role is his, the troupe is complete. Mayu helps with the town paper's feature and needs the old records. Errand: Yae-san
    // (v.tea) keeps them: the troupe forty years ago, young Tsuruta in the dragon mask. Back: the keepsake, the mask's old paper eye
    // ('dragonmask'). 一致団結.
    {
      n: 5, gate: 'v.craft', title: '[読|よ]み[合|あ]わせ', en: 'The read-through',
      words: [
        [40, '[読|よ]み[終|お]える', 'finish reading', 4],
        [41, '[福祉|ふくし]', 'welfare, social care', 4],
        [42, '[一般的|いっぱんてき]に', 'generally, as a rule', 4],
        [43, '[申|もう]し[訳|わけ]', 'excuse (申し訳ない: I’m so sorry)', 4],
        [44, '[物価|ぶっか]', 'prices (the cost of living)', 4],
        [45, '[全問|ぜんもん]', 'all the questions', 4],
        [46, 'とっくに', 'long ago, ages ago', 4],
        [47, 'あるいは', 'or, or perhaps', 4],
      ],
      phrases: [
        { k: 5, t: '[一致団結|いっちだんけつ] 。', en: 'All together, as one.', note: 'Literally «agreement and unity»: everyone pulling together toward one goal; said of a team, a class, a whole town.' },
      ],
      steps: [
        { who: 'v.stage', t: '[今日|きょう] は [大切|たいせつ] な [日|ひ] です ！ わが [一座|いちざ] の 、 [初|はじ]めて の [読|よ]み[合|あ]わせ 。 [一生|いっしょう] [芝居|しばい] を やって きました が 、 いまだ に [緊張|きんちょう] します ぞ ！', en: 'Today is a big day! Our troupe’s very first read-through. I have done plays my whole life, and I still get nervous!' },
        { who: 'v.stage', t: '[新|あたら]しい お[知|し]らせ も [書|か]きました 。 「 ベスペラ [一座|いちざ] 、 ここ に [誕生|たんじょう] 。 [芝居|しばい] は お[祭|まつ]り の [日|ひ] に [上演|じょうえん] します 。 」', en: 'And I have written a new notice: “The Vespera Troupe is born. The play will be performed on festival day.”' },
        { who: 'hikari', t: '[鶴田|つるた] さん ！ [台本|だいほん] 、 もう [三回|さんかい] [読|よ]み[終|お]えました ！ お[母|かあ]さん が [台詞|せりふ] クイズ を [出|だ]して くれて 、 [全問|ぜんもん] [正解|せいかい] でした ！', en: 'Tsuruta-san! I’ve finished reading the script three times already! My mom quizzed me on my lines, and I got every single question right!' },
        { word: 40, en: 'finish reading' },
        { who: 'daimon', t: '[申|もう]し[訳|わけ] ない ！ おれ は まだ [半分|はんぶん] しか [読|よ]んで ない 。 [最近|さいきん] は [物価|ぶっか] が [高|たか]くて 、 [魚|さかな] も [高|たか]い 。 [店|みせ] が [大変|たいへん] な ん だ よ 。', en: '(Mr. Daimon, scratching his head) I’m so sorry! I’ve only read half. Prices are high these days, fish included. The shop’s been tough going.' },
        { who: 'daimon', t: 'それに 、 おれ の [台詞|せりふ] 、 [多|おお]すぎる よ 。 [少|すこ]し [削|けず]って くれ ない か ？', en: 'And I’ve got too many lines. Couldn’t you cut a few?' },
        { who: 'v.stage', t: 'なりません ！ [一言|ひとこと] たりとも [削|けず]りません ！ … まあ 、 [一行|いちぎょう] だけ なら 。', en: 'Out of the question! Not one word gets cut! …Oh, very well: one line.' },
        { pick: { q: 'How many of Mr. Daimon’s lines does Tsuruta-san let him cut?', opts: ['One.', 'None at all.', 'Half of them.'], a: 0,
          why: 'まあ 、 [一行|いちぎょう] だけ なら: oh, very well, just one line.' } },
        { who: 'yuriko', t: 'わたし は [福祉|ふくし] の [仕事|しごと] で 、 [夜勤|やきん] も ある ん です 。 [稽古|けいこ] に [遅|おく]れる [日|ひ] も ある かも しれません けど 、 [台詞|せりふ] は ちゃんと [覚|おぼ]えます 。', en: '(Yuriko-san, still in her work apron) I work in social care, and I do night shifts too. Some days I might be late to rehearsal, but I’ll learn my lines properly.' },
        { who: 'v.stage', t: 'もちろん です 。 さて 、 [一般的|いっぱんてき]に 、 [読|よ]み[合|あ]わせ は [机|つくえ] を [囲|かこ]んで 、 [一人|ひとり] [一行|いちぎょう] ずつ [読|よ]みます 。 では 、 [始|はじ]め ！', en: 'Of course. Now, as a rule, a read-through goes like this: round the table, one line each. Begin!' },
        { who: 'mimo', t: 'ヒカリ ちゃん が [小|ちい]さな [鯉|こい] 、 [百合子|ゆりこ] さん が [川|かわ] の [精|せい] 、 [大門|だいもん] さん が [泥|どろ] の [怪物|かいぶつ] … [最後|さいご] の [場面|ばめん] まで [来|き]た けど 、 [竜|りゅう] の [台詞|せりふ] を [読|よ]む [人|ひと] が いない 。', en: 'Hikari reads the little carp, Yuriko-san the river spirit, Mr. Daimon the mud monster… They reach the last scene, but there’s nobody to read the dragon’s lines.' },
        { who: 'v.stage', t: '[台本|だいほん] の [最後|さいご] は 、 ガイド さん が [取|と]り[戻|もど]して くれました 。 しかし [竜|りゅう] は … ハルト くん 、 [出|で]て きなさい 。 とっくに [気|き]づいて います よ 。 ずっと [柱|はしら] の [陰|かげ] で [聞|き]いて いた でしょう ？', en: 'The end of the script, our guide brought back for us. But the dragon… Haruto, come out. I noticed long ago. You’ve been listening behind that pillar all along, haven’t you?' },
        { word: 46, en: 'long ago, ages ago' },
        { who: 'haruto', t: 'ぼく … [無理|むり] です 。 [人|ひと] の [前|まえ] で は 、 [話|はな]す こと も できない ん です 。 あるいは … [竜|りゅう] の [役|やく] は 、 ほか の [人|ひと] の ほう が … 。', en: 'I… I can’t. I can’t even talk in front of people. Or perhaps… someone else would be better for the dragon…' },
        { who: 'v.stage', t: '[竜|りゅう] は 、 [多|おお]く を [語|かた]りません 。 [君|きみ] は [背|せ] が [高|たか]くて 、 [力|ちから] も ある 。 [怖|こわ]さ は 、 [乗|の]り[越|こ]えられる もの です 。', en: 'The dragon does not say much. You are tall, and strong. Fear is something one can get past.' },
        { gram: 'tabi_ni', say: { en: 'Encourage Haruto with 〜たびに: every time you came to the stage, he was there helping. He’s one of the troupe already.', frame: '___ たび に 、 ハルト くん は ___ 。', model: '[舞台|ぶたい] に [来|く]る たび に 、 ハルト くん は [手伝|てつだ]って くれた よ 。 もう [一座|いちざ] の [仲間|なかま] だ よ 。',
          want: [['たび に']] } },
        { who: 'haruto', t: '… はい 。 やって みます 。 「 われ こそ は 、 [竜|りゅう] なり ！ 」 … [言|い]えた ！', en: '…Okay. I’ll try. “Behold: I am the dragon!” …I said it!' },
        { who: 'v.stage', t: 'よろしい ！ [竜|りゅう] の [役|やく] は 、 ハルト くん に [任|まか]せます ！ [今日|きょう] から 、 わが [一座|いちざ] は [全員|ぜんいん] そろいました ！', en: 'Bravo! The dragon’s role is yours, Haruto! From today, our troupe is complete!' },
        { listen: { t: '[竜|りゅう] の [役|やく] は 、 ハルト くん に [任|まか]せます 。', en: 'The dragon’s role is yours, Haruto.',
          opts: ['Tsuruta-san gives Haruto the dragon’s role.', 'Tsuruta-san keeps the dragon’s role for himself.', 'Tsuruta-san gives the dragon’s role to Hikari.'], a: 0 } },
        { who: 'v.stream', t: '[鶴田|つるた] さん ！ [町|まち] の [新聞|しんぶん] が 、 [一座|いちざ] の [特集|とくしゅう] を [組|く]む ん です って ！ わたし も インタビュー を [手伝|てつだ]う こと に なりました ！', en: '(Mayu bursts in, phone up) Tsuruta-san! The town paper is doing a feature on the troupe! And I’m going to help with the interview!' },
        { who: 'v.stream', t: '[一座|いちざ] の [昔|むかし] の [記録|きろく] を [調|しら]べたい ん です 。 [古|ふる]い [写真|しゃしん] って あります か ？', en: 'I’d like to look into the troupe’s old records. Are there any old photos?' },
        { who: 'v.stage', t: '[記録|きろく] ？ [全部|ぜんぶ] 、 [八重|やえ] さん の ところ です 。 [亡|な]くなった ご[主人|しゅじん] が 、 [管理|かんり] して いました 。 [茶屋|ちゃや] で [聞|き]いて ごらんなさい 。', en: 'The records? They are all at Yae-san’s. Her late husband looked after them. Go and ask at the teahouse.' },
        { go: 'v.tea', label: 'The troupe’s old records', why: 'Yae-san’s late husband kept the troupe’s records. Go to the teahouse and ask her for them, for Mayu’s interview.' },
        { who: 'v.tea', t: '[記録|きろく] なら 、 この [箱|はこ] の [中|なか] だ よ 。 ほら 、 この [写真|しゃしん] 。 [四十年|よんじゅうねん] [前|まえ] の [一座|いちざ] だ よ 。 [竜|りゅう] の [面|めん] を かぶった [若者|わかもの] … あれ が [鶴田|つるた] さん だ よ 。 [若|わか]かった ねえ 。', en: '(Yae-san lifts the lid of an old tin box) The records? They’re all in this box. Look, this photo: the troupe, forty years ago. The young fellow in the dragon mask… that’s Tsuruta-san. So young, wasn’t he.' },
        { say: { en: 'Ask Yae-san politely if you may borrow the photo.', frame: 'この [写真|しゃしん] を ___ ？', model: 'この [写真|しゃしん] を お[借|か]り して も いい です か ？',
          want: [['[借|か]り'], ['[貸|か]して']] } },
        { who: 'v.tea', t: '[持|も]って お[行|い]き 。 うち の [人|ひと] も 、 [一座|いちざ] が また できた と [知|し]ったら 、 どんな に [喜|よろこ]んだ だろう ねえ 。', en: 'Take it along. If my husband knew the troupe was together again, oh, how happy he’d be.' },
        { go: 'v.stage', label: 'The photo for Tsuruta-san', why: 'Take the old troupe photo back to Tsuruta-san on the water stage.' },
        { who: 'v.stage', t: 'この [写真|しゃしん] … はっはっは 、 この ころ は まだ [髪|かみ] が ありました な ！ … さあ 、 これ を あなた に 。 [竜|りゅう] の [面|めん] の 、 [古|ふる]い [紙|かみ] の [目|め] です 。 [四十年|よんじゅうねん] [前|まえ] に [宗助|そうすけ] が [描|か]いた もの 。 あなた が いなければ 、 [今日|きょう] の [一座|いちざ] は ありません でした 。', en: 'This photo… hahaha, back then I still had hair! …Now, this is for you: the dragon mask’s old paper eye, painted by Sōsuke forty years ago. Without you, there would be no troupe today.' },
        { say: { en: 'Thank Tsuruta-san politely, and tell him you’ll treasure it.', frame: 'ありがとう ございます 。 ___ 。', model: 'ありがとう ございます 。 [大切|たいせつ] に します 。',
          want: [['[大切|たいせつ]'], ['ありがとう']] } },
        { who: 'v.stage', t: 'さあ 、 [皆|みな]さん ！ [一致団結|いっちだんけつ] ！ わが [一座|いちざ] に 、 できない [芝居|しばい] は ありません ぞ ！', en: 'Now, everyone! All together, as one! There is no play our troupe cannot put on!' },
      ],
      keep: { ja: '[竜|りゅう] の [面|めん] の [紙|かみ] の [目|め]', en: 'The dragon mask’s old paper eye, painted by Sōsuke-san forty years ago: Tsuruta-san’s thanks', icon: 'dragonmask' },
    },
  ],
});
