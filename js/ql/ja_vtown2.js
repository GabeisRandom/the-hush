'use strict';
// Vespera, main act 2 «Workshops and the water stage» (ja games only; DESIGN.md §21.35 wave 4, W-B2; the story bible is
// catchup/vespera_bible.md §10.6, the carp play §10.5). The data format is in js/qline.js's header; check it with QLINE._.check('ja').
// Mr. Kamei (亀井さん, 78), the old guide, and his granddaughter Chise (チセ, 10) take you to the half-shut craft street (職人通り),
// open the water stage with Tsuruta-san, guide art students along the workshops, live through the dress rehearsal and light a
// hundred carp lanterns. Adults are polite to you and you to them; Mr. Kamei and Sōsuke-san talk plainly (〜だよ, 〜だな), Tsuruta-san
// is grandly polite (a stage voice, わたくし), Yae-san gentle and plain (〜だよ, 〜ねえ), Chise plain with you. Nobody genders the player.
// The play: 『竜門の鯉』 («The Carp of the Dragon Gate»), the town's own; people call it 「鯉の滝登り」 after the legend (main act 1
// does), and chapter 2 says so. ⚑ Its missing ending is told here first (chapter 2, by Yae-san, from her late husband), and the
// player retells it to Tsuruta-san: the little carp doesn't fight the mud monster, it asks why it's angry, listens and calms it;
// the silt settles, the water clears, and the carp leaps the gate and becomes a dragon. Tsuruta-san never saw that scene: forty
// years ago he played the dragon and waited under the stage for his drum cue. The storm seven years ago soaked the script's last
// pages, the night the play stopped halfway.
// Chapter 1 «職人通り»: the evening after the big night. Miura-san's list (a hundred carp lanterns, a boat, a band, the play),
// Mr. Kamei was born on the craft street and was its famous little rascal; Chise takes you to Sōsuke-san's workshop
// (craft.lantern): «A hundred? On my own?» Back at the pier: you'll all make them little by little (〜ことにしました); dust piled
// up becomes a mountain; tomorrow Tsuruta-san opens the water stage.
QLINE.add({
  id: 'ja.vtown2', lang: 'ja', host: 'v.guide',
  title: '[職人|しょくにん] と [水上舞台|すいじょうぶたい]', en: 'Workshops and the water stage', seal: '職',
  cast: {
    shiina: { ja: '[椎名|しいな] [先生|せんせい]', en: 'Shiina-sensei' },
    keita: { ja: 'ケイタ', en: 'Keita' },
    mizuki: { ja: 'ミズキ', en: 'Mizuki' },
    kouki: { ja: 'コウキ', en: 'Kōki' },
    hikari: { ja: 'ヒカリ', en: 'Hikari' },
  },
  chapters: [
    {
      n: 1, gate: 'v.p2', title: '[職人|しょくにん] [通|どお]り', en: 'The craft street',
      words: [
        [1, 'によると', 'according to (三浦さんによると: according to Miura-san)', 3],
        [2, '[目標|もくひょう]', 'goal, target', 3],
        [3, 'まとめる', 'sum up, put together', 3],
        [4, 'いたずらっ[子|こ]', 'little rascal, mischievous child', 3],
        [5, 'あんまり', 'not very, not many (with a negative)', 3],
        [6, '[最|もっと]も', 'most (formal: 最も古い, the oldest)', 3],
        [7, 'ところが', 'but, as it turned out (something unexpected)', 3],
        [8, '[不器用|ぶきよう]', 'clumsy, awkward (with your hands, or with people)', 4],
        [9, '[少|すこ]しずつ', 'little by little', 3],
        [10, 'おやすみ', 'good night (casual)', 1],
      ],
      phrases: [
        // (k 1, 塵も積もれば山となる。, is gone: Miura-san's line teaches it first, ja.vhead ch4. Never reuse 1)
        { k: 6, t: '[口|くち] は [悪|わる]い けど 、 [心|こころ] は やさしい 。', en: 'A sharp tongue, but a kind heart.', note: 'Said of someone gruff who means well, like Sōsuke-san. 口が悪い: to have a sharp tongue.' },
      ],
      steps: [
        { who: 'v.guide', t: 'ゆうべ は にぎやか だった なあ ！ [一晩中|ひとばんじゅう] [桟橋|さんばし] に [立|た]って いた から 、 [腰|こし] が ちょっと [痛|いた]い よ 。 でも 、 いい [気分|きぶん] だ 。', en: 'Wasn’t last night lively! I stood on the pier all night, so my back’s a bit sore. But I feel good.' },
        { who: 'v.kid', t: 'おじいちゃん 、 [三浦|みうら] さん から リスト が [来|き]た よ 。 [三浦|みうら] さん に よる と 、 [竜門|りゅうもん] まつり に は 、 これ が [全部|ぜんぶ] [要|い]る って 。', en: '(whispering, holding out a sheet of paper) Grandpa, a list came from Miura-san. According to Miura-san, the Dragon Gate Festival needs all of this.' },
        { who: 'v.guide', t: 'どれどれ … [鯉|こい] ちょうちん [百個|ひゃっこ] 、 [舟|ふね] [一艘|いっそう] 、 バンド 、 それ に お[芝居|しばい] 。 [目標|もくひょう] は [百個|ひゃっこ] か … 。', en: 'Let me see… a hundred carp lanterns, one boat, a band, and the play. A hundred is the target, eh…' },
        { word: 2, en: 'goal, target' },
        { who: 'v.guide', t: '[案内人|あんないにん] なら 、 [短|みじか]く [言|い]えない と ね 。 [全部|ぜんぶ] で [何|なに] が [要|い]る ？ まとめて みて 。', en: 'A guide has to be able to put things in a nutshell. What do we need, all told? Sum it up for me.' },
        { say: { en: 'Sum up the list for Mr. Kamei: a hundred lanterns, a boat, a band and the play.', frame: '___ が [要|い]ります 。', model: 'ちょうちん [百個|ひゃっこ] と 、 [舟|ふね] と 、 バンド と 、 お[芝居|しばい] が [要|い]ります 。',
          want: [['ちょうちん', '[舟|ふね]'], ['ちょうちん', 'バンド'], ['ちょうちん', '[芝居|しばい]'], ['[提灯|ちょうちん]', '[舟|ふね]'], ['[提灯|ちょうちん]', 'バンド'], ['[提灯|ちょうちん]', '[芝居|しばい]']] } },
        { who: 'v.guide', t: '[昔|むかし] は 、 [職人|しょくにん] [通|どお]り で [全部|ぜんぶ] [作|つく]れた ん だ 。 おれ は あの [通|とお]り で [生|う]まれて ね 。 [子|こ]ども の ころ は 、 [有名|ゆうめい] な いたずらっ[子|こ] だった よ 。', en: 'In the old days, the craft street could make all of it. I was born on that street, you know. As a boy I was its most famous little rascal.' },
        { who: 'v.kid', t: '[今|いま] は 、 あんまり [人|ひと] が いない 。 お[店|みせ] も 、 ほとんど [閉|し]まって る 。', en: '(whispering) Now there aren’t many people there. Most of the shops are shut too.' },
        { listen: { t: '[今|いま] は 、 あんまり [人|ひと] が いない 。', en: 'Now there aren’t many people.',
          opts: ['These days there aren’t many people there.', 'These days it’s far too crowded.', 'These days nobody is allowed in.'], a: 0 } },
        { who: 'v.guide', t: 'ちょうちん は 、 [通|とお]り で [最|もっと]も [古|ふる]い [職人|しょくにん] 、 [宗助|そうすけ] さん に [頼|たの]もう と [思|おも]った 。 ところが 、 [手伝|てつだ]う [人|ひと] が [一人|ひとり] も いない ん だ 。', en: 'For the lanterns, I thought we’d ask Sōsuke-san, the oldest craftsman on the street. But it turns out he hasn’t got a single helper.' },
        { pick: { q: 'What’s the problem with the lanterns?', opts: ['Sōsuke-san has nobody to help him.', 'Sōsuke-san has stopped making lanterns.', 'There’s no paper left on the craft street.'], a: 0,
          why: '[手伝|てつだ]う [人|ひと] が [一人|ひとり] も いない: there isn’t a single person to help him (ところが: but, as it turns out).' } },
        { who: 'v.guide', t: 'おれ の [腰|こし] は 、 [今日|きょう] は [無理|むり] だ 。 チセ 、 [案内|あんない] して あげて くれ 。', en: 'My back won’t manage it today. Chise, you show the way.' },
        { who: 'v.kid', t: '[宗助|そうすけ] さん は ね 、 [手|て] は [器用|きよう] だけど 、 [人|ひと] に は [不器用|ぶきよう] な の 。 こわく ない よ 。', en: '(whispering, on the way) Sōsuke-san is clever with his hands, but clumsy with people. He’s not scary.' },
        { go: { spot: 'craft.lantern', label: 'Knock at the lantern workshop' }, label: 'The lantern workshop', why: 'Walk along the canal to the craft street with Chise, and knock at Sōsuke-san’s lantern workshop.' },
        { who: 'v.lantern', t: 'だれ だ ？ … [案内人|あんないにん] ？ [三浦|みうら] さん の リスト なら [見|み]た 。 [百個|ひゃっこ] ？ [一人|ひとり] で ？', en: 'Who’s there? …The guide? I’ve seen Miura-san’s list. A hundred? On my own?' },
        { who: 'v.lantern', t: 'ちょうちん は 、 [一|ひと]つ [作|つく]る のに も [手間|てま] が かかる 。 [竹|たけ] を [曲|ま]げて 、 [紙|かみ] を [貼|は]って 、 [色|いろ] を [塗|ぬ]って … それ を [百|ひゃく] だ ぞ 。', en: 'Even one lantern is a lot of work. You bend the bamboo, paste the paper, paint it… and that, a hundred times over.' },
        { say: { en: 'Tell Sōsuke-san he isn’t on his own: you’ll help.', frame: '___ 。', model: '[一人|ひとり] じゃ ありません 。 わたしたち が [手伝|てつだ]います ！',
          want: ['[手伝|てつだ]', 'てつだ'] } },
        { who: 'v.lantern', t: '[手伝|てつだ]う ？ … ふん 。 そんな こと を [言|い]われた の は 、 [何年|なんねん] ぶり だろう 。 [明日|あした] [来|こ]い 。 [少|すこ]しずつ [教|おし]えて やる 。 まず は 、 [机|つくえ] を [拭|ふ]く ところ から だ 。', en: 'Help? …Hmph. How many years since anyone said that to me. Come tomorrow. I’ll teach you, a little at a time. You start by wiping the tables.' },
        { who: 'v.kid', t: '[宗助|そうすけ] さん 、 お[茶|ちゃ] 、 [冷|さ]めて る よ 。 … [忙|いそが]しくて 、 [飲|の]む の を [忘|わす]れた ん だって 。', en: 'Sōsuke-san, your tea’s gone cold… (to you) He was so busy he forgot to drink it.' },
        { go: 'v.guide', label: 'Back to Mr. Kamei', why: 'Go back to Mr. Kamei at his pier and tell him what Sōsuke-san said.' },
        { who: 'v.guide', t: 'どう だった ？ [宗助|そうすけ] さん 、 [何|なん] て [言|い]って た ？', en: 'How did it go? What did Sōsuke-san say?' },
        { gram: 'koto_ni_suru', say: { en: 'Tell Mr. Kamei what you all decided: to make them together, little by little. Use 〜ことにしました.', frame: '___ こと に しました 。', model: 'みんな で [少|すこ]しずつ [作|つく]る こと に しました 。',
          want: [['こと に しました'], ['こと に した']] } },
        { who: 'v.guide', t: 'はっはっは 、 [宗助|そうすけ] さん らしい な 。 [昔|むかし] から 、 [口|くち] は [悪|わる]い けど 、 [心|こころ] は やさしい ん だ よ 。', en: 'Hahaha, that’s Sōsuke-san all over. Sharp tongue, kind heart: he’s always been like that.' },
        { who: 'v.guide', t: '[少|すこ]しずつ でも 、 みんな で やれば [百個|ひゃっこ] だって できる 。 [塵|ちり] も [積|つ]もれば [山|やま] と なる 、 だ 。', en: 'Little by little, if we all pitch in, even a hundred can be done. Even dust, piled up, becomes a mountain.' },
        { who: 'v.guide', t: 'それ から 、 お[芝居|しばい] だ 。 [明日|あした] の [夜|よる] 、 [鶴田|つるた] さん が [水上舞台|すいじょうぶたい] を [開|あ]ける 。 あなた も [来|き]て くれ 。 … おやすみ 。', en: 'And then there’s the play. Tomorrow night, Tsuruta-san is opening up the water stage. You come too. …Good night.' },
      ],
    },
    // ---------------------------------------------------------------- 2 «古い台本»: Tsuruta-san unlocks the dark water stage (Mr. Kamei
    // and Chise come along; the stage is a few steps from the pier). The play's real title, 『竜門の鯉』; never published, the only
    // copy, its author unknown; the four characters; the last pages soaked by the storm seven years ago and eaten by insects («So
    // close!»). Tsuruta-san played the dragon and always waited under the stage for his drum cue; the audience never saw the last
    // scene clearly either (smoke and drums), so everyone says the carp fought and won. Yae-san's late husband told the ending at
    // the teahouse every festival night: you go to her (v.tea; the teahouse is still shut, she comes to water the flowers), she
    // tells it (§10.5), and you tell it to Tsuruta-san on the stage (old.stage) with 〜ということです. The stage's lanterns come on for the
    // first time in seven years; the craft street's lines open after this chapter (v.craft).
    {
      n: 2, gate: 'v.p2', title: '[古|ふる]い [台本|だいほん]', en: 'The old script',
      words: [
        [11, 'そっと', 'gently, softly, quietly', 3],
        [12, 'ゴム', 'rubber; a rubber band', 3],
        [13, '[表紙|ひょうし]', '(book) cover', 4],
        [14, '[伝説|でんせつ]', 'legend', 4],
        [15, '[出版|しゅっぱん]する', 'publish', 4],
        [16, '[作者|さくしゃ]', 'author, writer (of a story or a play)', 4],
        [17, '[登場人物|とうじょうじんぶつ]', 'character (in a story or a play)', 4],
        [18, '[惜|お]しい', 'so close!, what a pity', 3],
        [19, 'パズル', 'puzzle, jigsaw', 3],
        [20, '[登場|とうじょう]する', 'appear, come on (in a story, on stage)', 4],
        [21, '[神話|しんわ]', 'myth', 4],
      ],
      phrases: [
        { k: 2, t: '[柔|じゅう] よく [剛|ごう] を [制|せい]す 。', en: 'Softness overcomes hardness.', note: 'The gentle way wins where force fails: patience against anger, a quiet word against a shout. An old saying (and the idea behind judo).' },
      ],
      steps: [
        { who: 'v.guide', t: 'さあ 、 [行|い]こう 。 [鶴田|つるた] さん が もう [舞台|ぶたい] で [待|ま]って る 。 ほら 、 あの [声|こえ] 、 [町|まち]じゅう に [聞|き]こえる だろう ？', en: 'Come on, let’s go. Tsuruta-san is already waiting on the stage. Listen: you can hear that voice all over town, can’t you?' },
        { who: 'v.stage', t: 'ようこそ 、 [皆|みな]さん ！ [七年|ななねん] ぶり に 、 この [鍵|かぎ] を [回|まわ]します ！ … [開|あ]きました ！ この お[芝居|しばい] は 、 [町|まち] の [人|ひと] たち が [自分|じぶん] たち で [演|えん]じる の です 。 [四十年|よんじゅうねん] [前|まえ] 、 わたくし は [竜|りゅう] を [演|えん]じました ！', en: '(a booming voice; he twirls his cane) Welcome, everyone! For the first time in seven years, I turn this key! …It’s open! This play is put on by the townspeople themselves. Forty years ago, I played the dragon!' },
        { say: { en: 'Ask Tsuruta-san, politely, which role he’ll play now.', frame: '[今|いま] は ___ か 。', model: '[今|いま] は [何|なん] の [役|やく] を [演|えん]じます か 。',
          want: ['[役|やく]', '[演|えん]じ'] } },
        { who: 'v.stage', t: '[今|いま] です か ？ わたくし も [年|とし] を とりました ので 、 [仙人|せんにん] の [役|やく] です ！ … さて 、 [台本|だいほん] を [見|み]ましょう 。 そっと 、 そっと 。 [古|ふる]い ゴム が [切|き]れそう です 。', en: 'Now? I’ve grown old, so I’ll play the immortal! …Now then, let’s look at the script. Gently, gently. The old rubber band looks ready to snap.' },
        { who: 'v.stage', t: '[表紙|ひょうし] を ご[覧|らん] ください 。 [題|だい] は 『 [竜門|りゅうもん] の [鯉|こい] 』 。 [皆|みな]さん は 「 [鯉|こい] の [滝登|たきのぼ]り 」 と [呼|よ]びます が 、 それ は [古|ふる]い [伝説|でんせつ] の [名前|なまえ] です 。', en: 'Kindly look at the cover. The title is “The Carp of the Dragon Gate”. Everyone calls it “The Carp Climbs the Falls”, but that’s the name of the old legend.' },
        { word: 13, en: '(book) cover' },
        { who: 'v.stage', t: 'この [台本|だいほん] は 、 [出版|しゅっぱん]された こと が ありません 。 [世界|せかい] に [一冊|いっさつ] だけ です 。 [作者|さくしゃ] も 、 だれ だ か [分|わ]かりません 。', en: 'This script has never been published: there’s only one copy in the world. Nobody even knows who the author was.' },
        { who: 'v.stage', t: '[登場人物|とうじょうじんぶつ] は [四人|よにん] 。 [元気|げんき] な [小|ちい]さな [鯉|こい] 、 [年|とし] を とった [仙人|せんにん] 、 [川|かわ] の [精|せい] 、 そして [泥|どろ] の [怪物|かいぶつ] 。 [怪物|かいぶつ] が [川|かわ] を ふさいで いる の です … 。', en: 'There are four characters: a lively little carp, an old immortal, the river’s spirit, and a mud monster. The monster is blocking the river…' },
        { who: 'v.stage', t: '[惜|お]しい ！ あと [少|すこ]し で [終|お]わり な のに 、 その [先|さき] が ない の です ！ [七年前|ななねんまえ] の [嵐|あらし] の [夜|よる] 、 [箱|はこ] に [水|みず] が [入|はい]って 、 [最後|さいご] の ページ が ぬれて しまいました 。 [虫|むし] に も [食|く]われて … 。', en: 'So close! It’s nearly the end, and then there’s nothing! Seven years ago, on the night of the storm, water got into the box and the last pages were soaked. And then the insects ate them…' },
        { pick: { q: 'What happened to the script’s last pages?', opts: ['The storm soaked them, and then insects ate them.', 'Tsuruta-san lost them on a ferry.', 'A visitor took them home as a souvenir.'], a: 0,
          why: '[箱|はこ] に [水|みず] が [入|はい]って … [虫|むし] に も [食|く]われて: water got into the box… and insects ate them too.' } },
        { who: 'v.kid', t: 'ぬれた ページ 、 パズル みたい 。 … [鶴田|つるた] さん 、 [竜|りゅう] を やった のに 、 [終|お]わり を [知|し]らない の ？', en: '(peering at the pages) The wet pages are like a jigsaw… Tsuruta-san, you played the dragon: don’t you know how it ends?' },
        { who: 'v.stage', t: 'はっはっは ！ [竜|りゅう] は 、 [最後|さいご] に [登場|とうじょう]する の です 。 わたくし は いつも [舞台|ぶたい] の [下|した] で 、 [太鼓|たいこ] の [合図|あいず] を [待|ま]って いました 。 [一度|いちど] も [見|み]た こと が ありません ！ [皆|みな]さん は 、 [鯉|こい] が [怪物|かいぶつ] と [戦|たたか]って [勝|か]った 、 と [言|い]います が ね 。', en: 'Hahaha! The dragon only appears at the very end. I was always under the stage, waiting for my drum cue: I never saw it once! Everyone says the carp fought the monster and won, mind you.' },
        { who: 'v.guide', t: 'おれ も [客席|きゃくせき] で [何十年|なんじゅうねん] も [見|み]た けど 、 よく [見|み]えなかった 。 [最後|さいご] の [場面|ばめん] は 、 [煙|けむり] が すごくて 、 [太鼓|たいこ] も うるさくて な 。 でも 、 [八重|やえ] さん なら [知|し]って る 。 だんなさん が [毎年|まいとし] 、 まつり の [夜|よる] に [茶屋|ちゃや] で この [話|はなし] を して いた ん だ 。', en: 'I watched it from the audience for decades too, and never saw it properly: in that last scene the smoke was thick and the drums were loud. But Yae-san will know. Every year on the festival night, her husband used to tell this story at the teahouse.' },
        { go: 'v.tea', label: 'Ask Yae-san for the ending', why: 'Yae-san’s late husband told the carp story at the teahouse every festival night. Go to the teahouse and ask her how it ends.' },
        { who: 'v.tea', t: 'あらあら 、 チセ ちゃん 。 それ に … [新|あたら]しい [案内人|あんないにん] さん だ ね 。 [茶屋|ちゃや] は もう [七年|ななねん] [閉|し]まって る けど 、 [毎日|まいにち] 、 [庭|にわ] の [花|はな] に [水|みず] を やり に [来|く]る ん だ よ 。 お[座|すわ]り 。', en: 'Oh my, little Chise. And… the new guide, isn’t it? The teahouse has been shut seven years now, but I come every day to water the flowers in the garden. Sit down.' },
        { say: { en: 'Ask Yae-san, politely, if she knows how the play ends.', frame: '___ か 。', model: 'この お[芝居|しばい] の [終|お]わり を [知|し]って います か 。',
          want: [['[終|お]わり', '[知|し]って'], ['[結末|けつまつ]', '[知|し]って'], ['[最後|さいご]', '[知|し]って'], ['[終|お]わり', 'ご[存|ぞん]じ']] } },
        { who: 'v.tea', t: '[知|し]って る よ 。 うち の [人|ひと] は 、 [神話|しんわ] や [昔話|むかしばなし] が [大好|だいす]き で ねえ 。 でも 、 いちばん [好|す]き だった の は 、 この [話|はなし] 。 … じゃあ 、 [話|はな]して あげよう ね 。', en: 'I do. My husband loved myths and old tales. But the one he loved best was this one. …Well then, I’ll tell it to you.' },
        { who: 'v.tea', t: '[小|ちい]さな [鯉|こい] は ね 、 [泥|どろ] の [怪物|かいぶつ] と [戦|たたか]わなかった ん だ よ 。 そば へ [泳|およ]いで いって 、 「 どうして そんなに [怒|おこ]って いる の ？ 」 って [聞|き]いた の 。 それ から 、 じっと [話|はなし] を [聞|き]いた ん だ よ 。', en: 'The little carp didn’t fight the mud monster. It swam up close and asked, “Why are you so angry?” And then it listened, quietly, to everything the monster said.' },
        { listen: { t: '[小|ちい]さな [鯉|こい] は 、 [怪物|かいぶつ] と [戦|たたか]わないで 、 じっと [話|はなし] を [聞|き]いた 。', en: 'The little carp didn’t fight the monster: it listened quietly.',
          opts: ['The carp didn’t fight: it listened quietly.', 'The carp fought the monster and won.', 'The carp swam away and hid.'], a: 0 } },
        { who: 'v.tea', t: '[怪物|かいぶつ] は [話|はな]して 、 [話|はな]して 、 [話|はな]し[終|お]わったら 、 もう [怒|おこ]って いなかった 。 [泥|どろ] は ゆっくり [沈|しず]んで 、 [川|かわ] の [水|みず] が [澄|す]んだ 。 [鯉|こい] は ぽーん と [跳|は]ねて 、 [竜門|りゅうもん] を こえて 、 [竜|りゅう] に なった ん だ よ 。', en: 'The monster talked and talked, and when it had finished, it wasn’t angry any more. The mud slowly settled, and the river ran clear. The carp gave a great leap, cleared the Dragon Gate, and became a dragon.' },
        { who: 'v.tea', t: 'うち の [人|ひと] は いつも [言|い]って た よ 。 けんか より 、 [聞|き]く ほう が [強|つよ]い って 。 [柔|じゅう] よく [剛|ごう] を [制|せい]す 、 だ ねえ 。', en: 'My husband always used to say: listening is stronger than fighting. Softness overcomes hardness, as they say.' },
        { go: { spot: 'old.stage', label: 'Tell Tsuruta-san the ending' }, label: 'Back to the water stage', why: 'Hurry back to the water stage and tell Tsuruta-san how the play ends, in your own words.' },
        { who: 'v.stage', t: 'いかが でした か ！ [八重|やえ] さん は [何|なん] と ？ [鯉|こい] は 、 どう やって [怪物|かいぶつ] に [勝|か]った の です ？', en: 'Well? What did Yae-san say? How did the carp defeat the monster?' },
        { gram: 'to_iu_koto', say: { en: 'Tell him what Yae-san said, with 〜ということです: according to her, the carp didn’t fight; it listened to the monster.', frame: '[八重|やえ] さん に よる と 、 ___ と いう こと です 。', model: '[八重|やえ] さん に よる と 、 [鯉|こい] は [戦|たたか]わないで 、 [怪物|かいぶつ] の [話|はなし] を [聞|き]いた と いう こと です 。',
          want: [['と いう こと']] } },
        { say: { en: 'Now tell him how it ends: the water clears, and the carp leaps over the Dragon Gate and becomes a dragon.', frame: 'それ から 、 ___ 。', model: 'それ から 、 [水|みず] が [澄|す]んで 、 [鯉|こい] は [竜門|りゅうもん] を こえて 、 [竜|りゅう] に なりました 。',
          want: [['[竜|りゅう] に な'], ['[竜門|りゅうもん]', 'こえ']] } },
        { who: 'v.stage', t: '… なんと ！ [四十年|よんじゅうねん] たって 、 この [竜|りゅう] は 、 やっと [自分|じぶん] の [生|う]まれ を [知|し]りました ！ [戦|たたか]い より 、 ずっと いい [結末|けつまつ] です 。 チセ さん 、 [明|あ]かり を ！', en: '(a long silence, then a booming laugh) Well I never! After forty years, this dragon finally knows where he came from! A far better ending than any battle. Chise, the lights!' },
        { who: 'v.kid', t: 'ついた ！ [舞台|ぶたい] の [明|あ]かり が ついた ！', en: '(not whispering at all) They’re on! The stage lights are on!' },
        { who: 'v.guide', t: '[七年|ななねん] ぶり だ … 。 [明日|あした] から 、 [職人|しょくにん] [通|どお]り の [人|ひと] たち に [会|あ]い に [行|い]って くれ 。 ちょうちん[屋|や] 、 [舟大工|ふなだいく] 、 [音楽家|おんがくか] … みんな 、 あなた を [待|ま]って る よ 。', en: 'Seven years… From tomorrow, go and meet the people of the craft street. The lantern maker, the boatwright, the musician… they’re all waiting for you.' },
      ],
    },
    // ---------------------------------------------------------------- 3 «見学ツアー» (after four of the craft street's chapters): a very
    // polite letter from the Meridiana Art University (twelve students, their luggage left at the inn); Tatsu-san ferries them to
    // the pier, and you and Chise show them the craft street. At the lantern workshop Sōsuke-san makes them paste paper («you learn
    // it by feel»), and you put it into words for Keita (〜ば〜ほど: the more you paste, the better you get); Keita (mystery novels,
    // his dad works at the court) and Mizuki (quiet, paints abstracts) argue old against new. At the boatyard (craft.boatyard) Nagisa-san waves away her «staff only»
    // sign; the half-built boat gets its name the day the water comes back; Mizuki asks if the play has a princess. Back at the
    // pier: what you love, you get good at.
    {
      n: 3, gate: 'v.t4', title: '[見学|けんがく] ツアー', en: 'The workshop tour',
      words: [
        [22, '[預|あず]ける', 'leave (with someone), check in (luggage)', 4],
        [23, '[推理小説|すいりしょうせつ]', 'mystery novel', 4],
        [24, '[探偵|たんてい]', 'detective', 4],
        [25, '[裁判所|さいばんしょ]', 'court (of law)', 4],
        [26, '[感覚|かんかく]', 'feel, sense (in your hands)', 4],
        [27, '[明確|めいかく]', 'clear, precise', 4],
        [28, '[記録|きろく]する', 'record, write down', 4],
        [29, '[抽象的|ちゅうしょうてき]', 'abstract', 4],
        [30, '[傾向|けいこう]', 'tendency, trend', 4],
        [31, '[定番|ていばん]', 'classic, standard (the usual choice)', 4],
      ],
      phrases: [
        { k: 3, t: '[好|す]き こそ [物|もの] の [上手|じょうず] なれ 。', en: 'What you love, you get good at.', note: 'Love for a thing is what makes you skilled at it. Said to cheer on someone (often a young person) who loves something more than they’re good at it, so far.' },
      ],
      steps: [
        { who: 'v.guide', t: 'メリディアナ から [手紙|てがみ] が [来|き]た 。 でも 、 [眼鏡|めがね] が また ない ん だ 。 チセ 、 [読|よ]んで くれ 。', en: 'A letter’s come from Meridiana. But my glasses have gone missing again. Chise, read it for me.' },
        { who: 'v.kid', t: '「 [亀井|かめい] [様|さま] 。 メリディアナ [美術|びじゅつ] [大学|だいがく] の [学生|がくせい] [十二人|じゅうににん] で 、 [職人|しょくにん] [通|どお]り を [見学|けんがく] したい と [思|おも]います 。 [荷物|にもつ] は [旅館|りょかん] に [預|あず]けて 、 [夜|よる] [七時|しちじ] に [伺|うかが]います 。 [椎名|しいな] 」', en: '(reading aloud, very carefully) “Dear Mr. Kamei. Twelve of us, students from the Meridiana Art University, would like to visit the craft street. We will leave our luggage at the inn and call on you at seven in the evening. Shiina”' },
        { listen: { t: '[学生|がくせい] [十二人|じゅうににん] で 、 [荷物|にもつ] は [旅館|りょかん] に [預|あず]けます 。', en: 'Twelve students, and they’ll leave their luggage at the inn.',
          opts: ['Twelve students are coming; they’ll leave their bags at the inn.', 'Two students are coming, and they still need a room.', 'Twelve teachers are coming to buy lanterns.'], a: 0 } },
        { who: 'v.guide', t: 'ずいぶん ていねい な [手紙|てがみ] だ な 。 [今夜|こんや] 、 [辰|たつ] さん の [舟|ふね] で [着|つ]く そう だ 。 [職人|しょくにん] [通|どお]り を [案内|あんない] して あげて くれ 。 おれ は [桟橋|さんばし] で [待|ま]って る よ 。', en: 'What a polite letter. They arrive tonight on Tatsu-san’s boat, I hear. Show them round the craft street, would you? I’ll wait here at the pier.' },
        { who: 'v.guide', t: 'どういう [順番|じゅんばん] で [回|まわ]る ？', en: 'In what order will you take them round?' },
        { say: { en: 'Tell him your route: first Sōsuke-san’s workshop, next the instrument shop, and last Nagisa-san’s boat.', frame: 'まず ___ 、 [次|つぎ] に ___ 、 [最後|さいご] に ___ 。', model: 'まず [宗助|そうすけ] さん の [工房|こうぼう] 、 [次|つぎ] に [楽器屋|がっきや] 、 [最後|さいご] に [渚|なぎさ] さん の [舟|ふね] を [見|み]せます 。',
          want: [['まず', '[最後|さいご]'], ['まず', '[次|つぎ]'], ['まず', 'それ から']] } },
        { who: 'shiina', t: 'こんばんは ！ あなた が [新|あたら]しい [案内人|あんないにん] さん です ね 。 この [子|こ] たち が [学生|がくせい] です 。 ミズキ さん 、 ケイタ くん 、 [写真|しゃしん] ばかり [撮|と]らない で 、 あいさつ して ！', en: '(stepping off Tatsu-san’s boat) Good evening! You must be the new guide. These are my students. Mizuki, Keita, stop taking photos and say hello!' },
        { who: 'keita', t: '[案内人|あんないにん] さん 、 よろしく ！ ぼく 、 [推理小説|すいりしょうせつ] が [大好|だいす]き で 、 [将来|しょうらい] は [探偵|たんてい] … じゃなくて 、 [探偵|たんてい] の [漫画|まんが] を [描|か]きたい ん です 。 [父|ちち] は [裁判所|さいばんしょ] で [働|はたら]いて いて 、 [法律|ほうりつ] を [勉強|べんきょう] しろ って [言|い]う ん です けど 。', en: 'Hi, guide! I love mystery novels: someday I want to be a detective… I mean, draw detective comics. My dad works at the court and keeps telling me to study law, though.' },
        { word: 25, en: 'court (of law)' },
        { who: 'v.lantern', t: '[習|なら]いたい ？ じゃあ 、 この [紙|かみ] を [貼|は]って みろ 。 [力|ちから] を [入|い]れすぎる な 。 [手|て] の [感覚|かんかく] で [覚|おぼ]える ん だ 。', en: '(at the lantern workshop; Hibiki’s shamisen drifts over from her shop) Want to learn? Then try pasting this paper. Don’t press too hard. You learn it by the feel in your hands.' },
        { who: 'keita', t: '[宗助|そうすけ] さん 、 コツ を [明確|めいかく] に [教|おし]えて ください ！ [全部|ぜんぶ] メモ して 、 [記録|きろく]します から ！', en: 'Sōsuke-san, tell us the knack, clearly! I’ll write it all down and keep a record!' },
        { who: 'v.lantern', t: '[言葉|ことば] で [言|い]える なら 、 [苦労|くろう] は しない 。 ほら 、 あの [子|こ] は 、 ずっと [黙|だま]って [見|み]て いる 。 それ で いい ん だ 。', en: 'If it could be put into words, it wouldn’t be hard. Look: that girl’s been watching in silence the whole time. That’s the way.' },
        { word: 26, en: 'feel, sense (in your hands)' },
        { who: 'keita', t: 'え 、 [見|み]て いる だけ で ？ それ じゃ 、 [全然|ぜんぜん] [明確|めいかく] じゃない です よ ！ [案内人|あんないにん] さん 、 どういう [意味|いみ] です か ？', en: 'What, just by watching? That’s not clear at all! Guide, what does he mean?' },
        { gram: 'hodo', say: { en: 'Put Sōsuke-san’s secret into words for Keita, with 〜ば〜ほど: the more you paste, the better you get.', frame: '___ ほど 、 ___ 。', model: '[貼|は]れば [貼|は]る ほど 、 [上手|じょうず] に なります 。',
          want: [['ほど']] } },
        { who: 'v.lantern', t: 'そう いう こと だ 。 まず [百枚|ひゃくまい] [貼|は]れ 。 [話|はなし] は それ から だ 。', en: 'That’s the long and short of it. Paste a hundred sheets first. Then we’ll talk.' },
        { who: 'mizuki', t: 'わたし は … [古|ふる]い ちょうちん が [好|す]き 。 でも 、 わたし の [絵|え] は [抽象的|ちゅうしょうてき] な の 。 [形|かたち] じゃなくて 、 [色|いろ] だけ 。', en: '(quietly) I… like the old lanterns. But my own paintings are abstract. Not shapes: just colors.' },
        { who: 'keita', t: '[最近|さいきん] の [若|わか]い [人|ひと] は 、 [古|ふる]い もの を [捨|す]てる [傾向|けいこう] が ある って 、 [先生|せんせい] は [言|い]う けど … ぼく は [新|あたら]しい ちょうちん も [見|み]たい ！ [探偵|たんてい] の [形|かたち] の と か ！', en: 'The teacher says young people these days tend to throw old things away… but I’d like to see new lanterns too! One shaped like a detective, say!' },
        { who: 'shiina', t: 'また [始|はじ]まった … 。 でも 、 [古|ふる]い もの も [新|あたら]しい もの も 、 ここ に は ある 。 わたしたち [美術|びじゅつ] の [学生|がくせい] に とって 、 ここ は [生|い]きた [教科書|きょうかしょ] です ね 。', en: 'Here we go again… But this place has both, the old and the new. For us art students, it’s a living textbook.' },
        { who: 'v.kid', t: '[渚|なぎさ] さん の [工房|こうぼう] は 、 [通|とお]り の いちばん [奥|おく] 。 [舟|ふね] を [見|み]せ に [行|い]こう ！', en: '(to you, a little less quietly than before) Nagisa-san’s workshop is at the very end of the street. Let’s go and show them the boat!' },
        { go: { spot: 'craft.boatyard', label: 'Show them the half-built boat' }, label: 'The boatyard', why: 'Lead the art students to the far end of the craft street, to Nagisa-san’s boatyard, and show them the half-built boat.' },
        { who: 'v.boat', t: '「 [関係者|かんけいしゃ] [以外|いがい] [立入|たちいり] [禁止|きんし] 」 ？ ああ 、 その [札|ふだ] は [気|き] に しない で ！ [今日|きょう] は みんな 、 うち の スタッフ です 。 どうぞ ！', en: '“Authorized personnel only”? Oh, never mind that sign! Today you’re all my staff. Come on in!' },
        { who: 'v.boat', t: '[見|み]て 、 この [舟|ふね] 。 [板|いた] を [一枚|いちまい] ずつ 、 [自分|じぶん] で [作|つく]って る ん です 。', en: 'Look at this boat. I’m building it myself, one plank at a time.' },
        { who: 'keita', t: 'ミズキ さん が 、 [舟|ふね] の [横|よこ] で [鯉|こい] を [描|か]いて る ！ [抽象的|ちゅうしょうてき] じゃない の 、 [初|はじ]めて [見|み]た 。 [鯉|こい] は やっぱり 、 [絵|え] の [定番|ていばん] だ なあ 。', en: 'Mizuki’s drawing a carp next to the boat! First time I’ve seen her draw something that isn’t abstract. Carp really are a classic subject, aren’t they?' },
        { say: { en: 'Tell Nagisa-san her boat is wonderful, and ask when it’ll be finished.', frame: '___ 。 いつ ___ か 。', model: 'すてき な [舟|ふね] です ね ！ いつ [完成|かんせい] します か 。',
          want: [['いつ', '[完成|かんせい]'], ['いつ', 'でき']] } },
        { who: 'v.boat', t: 'いつ か なあ 。 [川|かわ] の [水|みず] が [戻|もど]る [日|ひ] に 、 [浮|う]かべたい ね 。 [名前|なまえ] も 、 その [日|ひ] に [決|き]める つもり です 。', en: 'When, I wonder? I’d like to put her in the water the day the river comes back. I’ll choose her name that day too.' },
        { who: 'mizuki', t: '[案内人|あんないにん] さん … その お[芝居|しばい] に は 、 お[姫|ひめ]さま と か 、 [王子|おうじ]さま と か 、 [出|で]て きます か ？', en: '(looking up from her sketchbook) Guide… in that play of yours, is there a princess, or a prince?' },
        { say: { en: 'Answer Mizuki: no princess, no prince: just a little carp.', frame: '___ 。 ___ だけ です 。', model: 'お[姫|ひめ]さま も [王子|おうじ]さま も [出|で]て きません 。 [小|ちい]さな [鯉|こい] だけ です 。',
          want: [['[鯉|こい]', 'だけ'], ['[出|で]て きません'], ['[出|で]ません']] } },
        { who: 'mizuki', t: '[小|ちい]さな [鯉|こい] だけ ？ … わたし 、 その お[芝居|しばい] 、 [好|す]き 。', en: 'Just a little carp? …I like that play.' },
        { go: 'v.guide', label: 'Back to Mr. Kamei', why: 'Tatsu-san has ferried the students off to the inn. Go back to Mr. Kamei at his pier and tell him how the tour went.' },
        { who: 'v.guide', t: 'お[帰|かえ]り 。 [学生|がくせい] たち 、 みんな スケッチブック を [抱|かか]えて 、 にこにこ しながら [舟|ふね] に [乗|の]って いった よ 。', en: 'Welcome back. The students all went off on the boat hugging their sketchbooks, beaming.' },
        { who: 'v.kid', t: 'ミズキ さん 、 [舟|ふね] の [横|よこ] で [鯉|こい] を [描|か]いた ん だ よ 。 すごく [上手|じょうず] だった ！', en: 'Mizuki drew a carp next to the boat. It was really good!' },
        { who: 'v.guide', t: '[好|す]き こそ [物|もの] の [上手|じょうず] なれ 、 だ な 。 [宗助|そうすけ] さん の ちょうちん も 、 [渚|なぎさ] さん の [舟|ふね] も 、 みんな そう やって [生|う]まれた ん だ よ 。', en: 'What you love, you get good at, as they say. Sōsuke-san’s lanterns, Nagisa-san’s boat: they were all born that way.' },
      ],
    },
    // ---------------------------------------------------------------- 4 «通し稽古» (after ten of the craft street's chapters and
    // Tsuruta-san's read-through): the first full run on the lit water stage, Tsuruta-san directing, Hibiki's band playing; Chise is
    // the narrator, with a microphone and the script she wrote herself («I'm not scared at all»). A squeaky board (キィ) at the edge
    // gets a sign, Dr. Hamano sits in the front row with the first-aid box, the mic hits ninety decibels, and Hibiki has left her
    // big drum in her music room (craft.music): you fetch it and find Sōsuke-san asleep on the bench, counting lanterns. Back at the
    // stage (old.stage) Chise freezes; you get her to close her eyes, and she goes on. Right in the middle of the run (〜の最中に)
    // the carp float sticks in the shallow water under the stage: Nagisa-san and Tatsu-san push it free, and the show goes on.
    // «I was scared: I admit it. But I said it all!» Easier done than feared.
    {
      n: 4, gate: 'v.dress', title: '[通|とお]し[稽古|げいこ]', en: 'The dress rehearsal',
      words: [
        [32, '[迫|せま]る', 'draw near, be close (本番が迫る: the show is getting close)', 4],
        [33, 'わずか', 'only, just a few', 4],
        [34, 'キィ', 'squeak, creak (a board, a door)', 4],
        [35, '[救急|きゅうきゅう]', 'emergency (救急箱: a first-aid box)', 4],
        [36, 'デシベル', 'decibel', 4],
        [37, '[聞|き]き[返|かえ]す', 'ask again, ask someone to repeat', 4],
        [38, 'ぽつり', 'quietly, a word at a time', 4],
        [39, '[幸|さいわ]い', 'fortunately, luckily', 4],
        [40, '[認|みと]める', 'admit, own up to', 4],
      ],
      phrases: [
        { k: 4, t: '[案|あん]ずる より [産|う]む が [易|やす]し 。', en: 'Easier done than feared.', note: 'Literally «giving birth is easier than worrying about it»: the thing you dread is usually easier once you start. Said to cheer someone on, or after they’ve done it.' },
      ],
      steps: [
        { who: 'v.stage', t: 'さあ 、 [皆|みな]さん ！ [本番|ほんばん] が [迫|せま]って います 。 [残|のこ]り の [稽古|けいこ] も 、 もう わずか です ！ [今夜|こんや] は [初|はじ]めて の [通|とお]し[稽古|げいこ] 。 [最初|さいしょ] から [最後|さいご] まで 、 [止|と]めず に やります よ ！', en: 'Now then, everyone! Opening night is drawing near, and only a few rehearsals are left! Tonight is our first full run-through: from the very start to the very end, without stopping!' },
        { word: 32, en: 'draw near, be close' },
        { who: 'v.stage', t: 'それ から 、 [舞台|ぶたい] の [右|みぎ] の [端|はし] の [板|いた] は [踏|ふ]まない で ください 。 [踏|ふ]む と 、 キィ と [鳴|な]ります 。 [古|ふる]くて 、 [割|わ]れそう な の です 。 [札|ふだ] を [立|た]てて おきました 。', en: 'And please don’t step on the board at the right-hand edge of the stage. Step on it and it squeaks. It’s old and about to crack. I’ve put up a sign.' },
        { listen: { t: 'その [板|いた] を [踏|ふ]む と 、 キィ と [鳴|な]ります 。', en: 'If you step on that board, it squeaks.',
          opts: ['If you step on that board, it squeaks.', 'That board was painted today, so don’t touch it.', 'Stand on that board when you say your line.'], a: 0 } },
        { who: 'v.herb', t: '[救急箱|きゅうきゅうばこ] は ここ に あります 。 [役者|やくしゃ] さん が [転|ころ]んだら 、 すぐ [呼|よ]んで ください ね 。', en: '(Dr. Hamano, in the front row with a first-aid box on his knees) The first-aid box is right here. If an actor takes a fall, call me at once.' },
        { who: 'v.kid', t: 'あー 、 あー 。 [聞|き]こえます か ？ わたし 、 [全然|ぜんぜん] [怖|こわ]く ない よ 。 [台本|だいほん] も [自分|じぶん] で [書|か]いた し ！', en: '(Chise, the narrator, at the microphone) Testing, testing. Can you hear me? I’m not scared at all. I even wrote my script myself!' },
        { who: 'v.music', t: 'ちょっと ！ チセ ちゃん 、 マイク に [近|ちか]すぎ ！ [今|いま] の 、 [九十|きゅうじゅう] デシベル も あった よ 。 [耳|みみ] が [痛|いた]い ！', en: '(Hibiki, frowning at her little sound meter) Hey! Chise, you’re too close to the mic! That was ninety decibels. My ears hurt!' },
        { who: 'v.music', t: 'あっ … しまった ！ [大太鼓|おおだいこ] を [店|みせ] に [忘|わす]れて きた ！ [合図|あいず] の [太鼓|たいこ] が ない と 、 [竜|りゅう] が [出|で]られない よ ！', en: 'Oh… no! I left the big drum at my shop! Without the drum cue, the dragon can’t come on!' },
        { say: { en: 'Tell Hibiki you’ll go and fetch the drum.', frame: '[太鼓|たいこ] は ___ 。', model: '[太鼓|たいこ] は わたし が [取|と]って きます 。',
          want: [['[取|と]って き'], ['[持|も]って き'], ['[行|い]って き']] } },
        { go: { spot: 'craft.music', label: 'Fetch Hibiki’s big drum' }, label: 'The music room', why: 'Hibiki left her big drum in her music room on the craft street. Run and fetch it before the last scene.' },
        { who: 'mimo', t: 'あった ！ [大太鼓|おおだいこ] だ 。 … あれ ？ [店|みせ] の [前|まえ] の ベンチ で 、 [宗助|そうすけ] さん が [寝|ね]て る 。', en: 'There it is: the big drum! …Huh? Sōsuke-san’s asleep on the bench outside the shop.' },
        { who: 'v.lantern', t: 'むにゃ … [九十七|きゅうじゅうなな] … [九十八|きゅうじゅうはち] … ちょうちん が … あと [少|すこ]し …', en: '(talking in his sleep) Mm… ninety-seven… ninety-eight… lanterns… just a few more…' },
        { who: 'mimo', t: 'しーっ 。 そっと [運|はこ]ぼう 。 [起|お]こしたら かわいそう だ よ 。', en: 'Shh. Let’s carry it quietly. It’d be a shame to wake him.' },
        { go: { spot: 'old.stage', label: 'Bring the drum to the stage' }, label: 'Back to the water stage', why: 'Carry Hibiki’s big drum back to the water stage, quick: the last scene is coming up.' },
        { who: 'v.stage', t: 'おお 、 [間|ま] に [合|あ]いました ！ では 、 [語|かた]り[手|て] の チセ さん 、 どうぞ ！', en: 'Oh, just in time! Now then, our narrator, Chise: take it away!' },
        { who: 'mimo', t: 'チセ が マイク の [前|まえ] で [固|かた]まって る … 。 [声|こえ] が [小|ちい]さくて 、 [客席|きゃくせき] の みんな が 「 え ？ 」 と [聞|き]き[返|かえ]して いる 。 あ 、 チセ が あなた を [見|み]て る よ ！', en: '(whispering) Chise’s frozen in front of the mic… Her voice is so small that everyone in the seats keeps asking «what?». Oh, Chise’s looking at you!' },
        { say: { en: 'Help Chise: tell her to close her eyes and speak slowly; she doesn’t need to look at the script.', frame: 'チセ 、 ___ 。', model: 'チセ 、 [目|め] を [閉|と]じて 、 ゆっくり [話|はな]して 。 [台本|だいほん] は [見|み]なくて いい よ 。',
          want: [['[目|め]', '[閉|と]じ'], ['ゆっくり'], ['[台本|だいほん]', '[見|み]なくて'], ['[大丈夫|だいじょうぶ]']] } },
        { who: 'mimo', t: '[目|め] を [閉|と]じた とたん 、 チセ が ぽつり と [話|はな]し[始|はじ]めた … 。', en: 'The moment she closed her eyes, Chise began to speak, quietly, a word at a time…' },
        { who: 'v.kid', t: '… むかし 、 むかし 。 [小|ちい]さな [鯉|こい] が 、 [竜門|りゅうもん] を こえたい と [思|おも]いました 。', en: '(eyes shut, small at first, then steadier) …Long, long ago, a little carp wished to leap the Dragon Gate.' },
        { who: 'mimo', t: 'ちょっと [待|ま]って … [舞台|ぶたい] の [下|した] から [変|へん] な [音|おと] ！ ゴン ！ ゴン ！ … [鯉|こい] の [舟|ふね] が [止|と]まっちゃった ！', en: 'Wait a second… a weird noise from under the stage! Bonk! Bonk! …The carp float has stopped!' },
        { who: 'v.boat', t: '[下|した] を [見|み]て きました ！ [舟|ふね] の [底|そこ] が [泥|どろ] に はまって います 。 [水|みず] が [浅|あさ]すぎる ！ [辰|たつ] さん 、 [一緒|いっしょ] に [押|お]して ！', en: 'I went down to look! The bottom of the float is stuck in the mud. The water’s too shallow! Tatsu-san, push with me!' },
        { pick: { q: 'Why did the carp float stop?', opts: ['Its bottom got stuck in the mud: the water is too shallow.', 'A rope snapped under the stage.', 'Tsuruta-san stepped on the squeaky board.'], a: 0,
          why: '[舟|ふね] の [底|そこ] が [泥|どろ] に はまって います: the bottom of the float is stuck in the mud (水が浅すぎる: the water’s too shallow).' } },
        { who: 'v.ferry', t: 'いきます よ ！ いち 、 に の 、 さん ！ … [動|うご]きました ！ [出|で]ました ！', en: 'Here goes! One, two… three! …It’s moving! It’s out!' },
        { who: 'v.herb', t: '[幸|さいわ]い 、 だれ も けが を しません でした 。 [救急箱|きゅうきゅうばこ] の [出番|でばん] は 、 [今夜|こんや] は なし です ね 。', en: 'Fortunately, nobody got hurt. The first-aid box doesn’t get its cue tonight.' },
        { who: 'v.stage', t: 'はっはっは ！ [四十年|よんじゅうねん] [前|まえ] も 、 [同|おな]じ こと が ありました ！ さあ 、 [続|つづ]けましょう ！', en: 'Hahaha! The very same thing happened forty years ago! Come, let’s carry on!' },
        { who: 'v.guide', t: '[終|お]わった ！ みんな [一列|いちれつ] に [並|なら]んで 、 おじぎ を して いる 。 [客席|きゃくせき] の おれたち は 、 [大|おお]きな [拍手|はくしゅ] だ ！', en: '(at the end) It’s over! The whole cast is lined up in a row, bowing. Down in the seats, we clap like mad!' },
        { who: 'v.guide', t: 'ところで 、 さっき [舞台|ぶたい] の [下|した] で 、 [何|なに] が あった ん だ ？ [煙|けむり] で よく [見|み]えなかった よ 。', en: 'By the way, what happened under the stage just now? I couldn’t see much for the smoke.' },
        { gram: 'totan_saichuu', say: { en: 'Tell Mr. Kamei what happened, with 〜の最中に: right in the middle of the run-through, the carp float got stuck in the mud.', frame: '___ の [最中|さいちゅう] に 、 ___ 。', model: '[通|とお]し[稽古|げいこ] の [最中|さいちゅう] に 、 [鯉|こい] の [舟|ふね] が [泥|どろ] に はまりました 。',
          want: [['[最中|さいちゅう]'], ['とたん']] } },
        { who: 'v.boat', t: '[今夜|こんや] は [運|うん] が よかった です 。 [本番|ほんばん] で また はまらない よう に 、 [川|かわ] の [水|みず] が [戻|もど]って くれる と いい ん です けど 。', en: 'We were lucky tonight. I just hope the river comes back, so it doesn’t get stuck again on the night.' },
        { who: 'v.kid', t: 'おじいちゃん … わたし 、 [怖|こわ]く ない って [言|い]った けど 、 [本当|ほんとう] は すごく [怖|こわ]かった 。 [認|みと]める 。 でも 、 [最後|さいご] まで [言|い]えた よ ！', en: 'Grandpa… I said I wasn’t scared, but really I was super scared. I admit it. But I said it all, right to the end!' },
        { word: 40, en: 'admit, own up to' },
        { who: 'v.guide', t: 'はっはっは ！ [案|あん]ずる より [産|う]む が [易|やす]し 、 だ な 。 やって みたら 、 [思|おも]った より [簡単|かんたん] だった だろう ？ [今夜|こんや] は みんな 、 いい [役者|やくしゃ] だった よ 。', en: 'Hahaha! Easier done than feared, as they say. Once you did it, it was easier than you thought, wasn’t it? Tonight you were all fine actors.' },
      ],
    },
    // ---------------------------------------------------------------- 5 «百の鯉提灯» (after eighteen): the test night. The hundred carp
    // lanterns are done (Sōsuke-san hasn't slept in three days); Miura-san hands them out like a queen bee, one for every house,
    // equally, and the craft street is remarkably busier, and safer, than a month ago. At the drying racks (craft.rack) little Kōki
    // wants to be a hero who beats the mud monster, and Hikari (who plays the carp, ja.vstage's cast) puts him right: the carp's
    // strength is listening («that's like moral-ed class…»); Mayu says the Meridiana daily will put the lanterns on its front page.
    // Back at the pier: seven years of a long night, thanks to everyone (〜おかげで), the lighting, no night lasts forever, and by the
    // old rule the first lantern goes to the guide (keepsake 'carplantern'). At the very end the hill rumbles, louder, the water
    // drops a hand's width and an old pipe shows: «someone has to go and look» (part 3's hook, nothing more).
    {
      n: 5, gate: 'v.t18', title: '[百|ひゃく] の [鯉|こい] [提灯|ちょうちん]', en: 'A hundred carp lanterns',
      words: [
        [41, '[平等|びょうどう]', 'equal, equally (平等に: fairly, the same for all)', 4],
        [42, '[女王蜂|じょおうばち]', 'queen bee', 4],
        [43, '[著|いちじる]しい', 'remarkable, marked (著しく増える: increase remarkably)', 4],
        [44, '[治安|ちあん]', 'public safety (how safe the streets are)', 4],
        [45, '[勇者|ゆうしゃ]', 'hero (of a story or a game)', 4],
        [46, 'でっかい', 'huge, enormous (casual)', 4],
        [47, '[道徳|どうとく]', 'morals; moral education (a school subject)', 4],
        [48, '[日刊紙|にっかんし]', 'daily newspaper', 4],
        [49, '[管|かん]', 'pipe, tube (水道管: a water pipe)', 4],
      ],
      phrases: [
        { k: 5, t: '[明|あ]けない [夜|よる] は ない 。', en: 'No night lasts forever.', note: 'Every night ends in a morning: hard times pass. Said to someone (or to yourself) at the end of a long, dark stretch.' },
      ],
      steps: [
        { who: 'v.guide', t: 'できた ぞ ！ [百個|ひゃっこ] の [鯉|こい] [提灯|ちょうちん] 、 [全部|ぜんぶ] そろった 。 [宗助|そうすけ] さん は [三日|みっか] [寝|ね]て ない そう だ 。', en: 'They’re done! All hundred carp lanterns, every last one. Sōsuke-san hasn’t slept in three days, I hear.' },
        { who: 'v.head', t: 'はい 、 [皆|みな]さん ！ [提灯|ちょうちん] は [一軒|いっけん] に [一|ひと]つ ずつ 、 [平等|びょうどう] に [配|くば]ります 。 [順番|じゅんばん] に [並|なら]んで ください ！', en: '(Miura-san, with a clipboard) Right, everyone! One lantern per house, shared out equally. Please line up in order!' },
        { word: 41, en: 'equal, equally (平等に: fairly, the same for all)' },
        { who: 'mimo', t: '[三浦|みうら] さん 、 [女王蜂|じょおうばち] みたい 。 ほか の みんな は 、 [働|はたら]き[蜂|ばち] だ ね 。', en: '(whispering) Miura-san’s like a queen bee. And everyone else is a worker bee.' },
        { who: 'v.head', t: 'この [一|いっ]か[月|げつ] で 、 [職人|しょくにん] [通|どお]り の [人|ひと] は [著|いちじる]しく [増|ふ]えました 。 [夜|よる] も [明|あか]るく なって 、 [治安|ちあん] も よく なりました 。 [数字|すうじ] が [証明|しょうめい] して います ！', en: 'In one month, the number of people on the craft street has gone up remarkably. The nights are brighter, and the streets are safer too. The numbers prove it!' },
        { listen: { t: '[夜|よる] も [明|あか]るく なって 、 [治安|ちあん] も よく なりました 。', en: 'The nights are brighter, and the streets are safer too.',
          opts: ['The nights are brighter, and the streets are safer.', 'The nights are darker, so people stay at home.', 'The night market closes earlier now.'], a: 0 } },
        { who: 'v.head', t: '[案内人|あんないにん] さん 、 [残|のこ]り の [提灯|ちょうちん] は [干|ほ]し[場|ば] に あります 。 [運|はこ]ぶ の を [手伝|てつだ]って ください ！', en: 'Guide, the last of the lanterns are at the drying racks. Please help carry them!' },
        { go: { spot: 'craft.rack', label: 'Fetch the last lanterns' }, label: 'The drying racks', why: 'The last of the hundred carp lanterns are drying on the racks along the craft street. Go and help bring them to the canals.' },
        { who: 'kouki', t: 'ぼく は [勇者|ゆうしゃ] だ ！ この でっかい [剣|けん] で 、 [泥|どろ] の [怪物|かいぶつ] を やっつける ぞ ！', en: '(a little boy, waving a lantern pole like a sword) I’m a hero! I’ll beat the mud monster with this huge sword!' },
        { who: 'hikari', t: 'ちがう よ 、 コウキ くん 。 [小|ちい]さな [鯉|こい] は [戦|たたか]わない の 。 [鯉|こい] の [強|つよ]さ は 、 [相手|あいて] の [話|はなし] を [聞|き]く こと ！', en: '(Hikari, who plays the little carp) No, Kōki. The little carp doesn’t fight. The carp’s strength is listening to the other side!' },
        { word: 45, en: 'hero (of a story or a game)' },
        { who: 'kouki', t: 'えー 、 それ 、 [学校|がっこう] の [道徳|どうとく] の [時間|じかん] みたい … 。', en: 'Aww, that sounds like moral-ed class at school…' },
        { who: 'v.stream', t: 'みんな 、 [聞|き]いて ！ メリディアナ の [日刊紙|にっかんし] の [記者|きしゃ] さん が [来|き]て る ！ [明日|あした] の [一面|いちめん] は 、 うち の [鯉|こい] [提灯|ちょうちん] だって ！', en: '(Mayu, filming) Everyone, listen! A reporter from the Meridiana daily is here! Tomorrow’s front page is going to be our carp lanterns!' },
        { pick: { q: 'What will be on the Meridiana daily’s front page tomorrow?', opts: ['Vespera’s carp lanterns.', 'Tsuruta-san’s old dragon mask.', 'The new train timetable.'], a: 0,
          why: '[明日|あした] の [一面|いちめん] は 、 うち の [鯉|こい] [提灯|ちょうちん]: tomorrow’s front page is our carp lanterns (日刊紙: a daily newspaper).' } },
        { who: 'kouki', t: 'ぼく も [提灯|ちょうちん] を [掛|か]けたい ！ みんな [平等|びょうどう] でしょ ？', en: 'I want to hang a lantern too! Everyone’s equal, right?' },
        { say: { en: 'Tell Kōki yes: he can hang this one, but gently.', frame: 'いい よ 。 ___ 。', model: 'いい よ 。 この [提灯|ちょうちん] を そっと [掛|か]けて ね 。',
          want: [['[掛|か]け'], ['そっと']] } },
        { go: 'v.guide', label: 'Back to Mr. Kamei', why: 'The lanterns hang all along the canals. Go back to Mr. Kamei at his pier: it’s time to light them.' },
        { who: 'v.guide', t: '[来|き]た か 。 [見|み]て くれ 。 [百個|ひゃっこ] の [提灯|ちょうちん] が 、 [川|かわ] に ずらっと [並|なら]んで いる 。', en: 'There you are. Look: a hundred lanterns, lined up all along the river.' },
        { who: 'v.guide', t: 'この [七年|ななねん] 、 [川|かわ] の [水|みず] が [減|へ]って 、 [若|わか]い [人|ひと] が [出|で]て いった 。 [人|ひと] が いない から 、 [町|まち] は もっと [寂|さび]しく なった 。 [長|なが]い [夜|よる] だった よ 。 でも 、 [今|いま] は … 。', en: 'These seven years, the river dropped and the young people left. With nobody here, the town got lonelier still. It was a long night. But now…' },
        { gram: 'okage_sei', say: { en: 'Tell him, with 〜おかげで: it’s thanks to everyone that the street has come back to life.', frame: 'みんな の おかげ で 、 ___ 。', model: 'みんな の おかげ で 、 [通|とお]り が [生|い]き[返|かえ]りました 。',
          want: [['おかげ']] } },
        { who: 'v.head', t: 'では 、 [皆|みな]さん 、 [準備|じゅんび] は いい です か ？ [三|さん] 、 [二|に] 、 [一|いち] … [点灯|てんとう] ！', en: '(Miura-san, through a megaphone) Now then, everyone, ready? Three, two, one… lights!' },
        { who: 'mimo', t: 'わあ … [川|かわ] が [全部|ぜんぶ] 、 [光|ひかり] の [道|みち] に なった ！ [家|いえ] の [前|まえ] に も 、 [一|ひと]つ ずつ … 。', en: 'Wow… the whole river has turned into a road of light! And one at every house…' },
        { who: 'v.guide', t: '[明|あ]けない [夜|よる] は ない 、 か 。 … [古|ふる]い きまり で は 、 [最初|さいしょ] の [提灯|ちょうちん] は [案内人|あんないにん] に [渡|わた]す 。 これ は あなた の だ 。 お[腹|なか] に 「 [福|ふく] 」 の [字|じ] が ある 。', en: 'No night lasts forever, eh. …By the old rule, the first lantern goes to the guide. This one’s yours. It has 福, good fortune, on its belly.' },
        { say: { en: 'Thank Mr. Kamei, and tell him you’ll take good care of the lantern.', frame: '___ 。 [大切|たいせつ] に ___ 。', model: 'ありがとう ございます 、 [亀井|かめい] さん ！ [大切|たいせつ] に します 。',
          want: [['ありがとう', '[大切|たいせつ]'], ['ありがとう', '[大事|だいじ]']] } },
        { who: 'v.guide', t: '… ん ？ [今|いま] 、 [山|やま] が [鳴|な]った な 。 [前|まえ] より 、 ずっと [大|おお]きい 。', en: '…Hm? The hill just rumbled. Much louder than before.' },
        { who: 'mimo', t: '[見|み]て ！ [川|かわ] の [水|みず] が 、 [手|て] の [幅|はば] ぐらい [下|さ]がった ！ [水|みず] の [中|なか] から 、 [古|ふる]い [水道管|すいどうかん] が [見|み]えて きた よ … 。', en: 'Look! The river’s dropped about a hand’s width! An old water pipe is showing above the water…' },
        { who: 'v.guide', t: '[竜門|りゅうもん] で 、 [何|なに] か が [起|お]きて いる 。 … だれ か が [見|み]に [行|い]かない と な 。', en: 'Something is happening at the Dragon Gate. …Someone has to go and look.' },
        { who: 'mimo', t: '… [新|あたら]しい [冒険|ぼうけん] の [始|はじ]まり 、 か な 。', en: '…The start of a new adventure, maybe?' },
      ],
      keep: { ja: '[鯉|こい] [提灯|ちょうちん]', en: 'The first of the hundred carp lanterns lit on the test night: plump, red and gold, with 福 on its belly', icon: 'carplantern' },
    },
  ],
});
