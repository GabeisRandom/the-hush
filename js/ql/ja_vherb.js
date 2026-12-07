'use strict';
// Dr. Hamano's quest line (ja games only; DESIGN.md §21.35 wave 4, W-B2, Vespera part 2; the story bible is catchup/vespera_bible.md
// §10). The data format is in js/qline.js's header; check it with QLINE._.check('ja'). Dr. Hamano (浜野先生, host v.herb): about 40,
// back from ten years as an ER doctor at a big hospital in Meridiana to keep the town's small clinic open (浜野診療所 on the craft
// street: the reception counter and its bell, the waiting bench, the medicine cabinet, the white curtain). Calm, dry humor, polite,
// worries about everyone's sleep. Adults are polite with you and you with them. Nobody genders the player. His advice stays sensible
// and everyday (rest, ice, water, sleep, see a doctor when it doesn't get better), never scary.
// ⚑ Kept for the other lines, told the same way as zh.vherb: the sprain (ch2) is ja.vboat's chapter 2 seen the next evening, on the
// follow-up visit he promised. One rainy evening Nagisa-san slipped on the wet slipway with a plank and twisted her LEFT ankle (the
// plank went in the canal, she nearly did too): a sprain, nothing broken; rest three days, ice wrapped in a towel (never on the bare
// skin) fifteen minutes at a time, a bandage, the foot up, no bath or hot water for the first two days (her father's cure is a hot
// soak), an X-ray if it isn't better in a few days. The next evening he finds her working on a homemade crutch; his fix is sitting
// work for her hands: carving. She carves the little wooden carp (her chapter 5's keepsake, «Dr. Hamano's idea»). ⚑ Check-up day
// (ch5): he finally gets Mr. Kamei (v.guide) to have his back looked at.
// Cast: 小牧さん (Nurse Komaki, strict about the records), 梅津さん (Mrs. Umezu, who can't sleep since the town went quiet), アキラくん
// (Akira, 9, a fake cough), 深沢さん (Ms. Fukasawa, a photographer from Meridiana with hay fever), マサキくん (Masaki, a young
// stagehand who faints at a rehearsal).
// Chapter 1 «浜野診療所»: the waiting room, the exam room behind the white curtain, the records; his ten years in Meridiana's ER;
// you sit in. Mrs. Umezu can't sleep since the river dropped (the town is too quiet): 眠れないんです, stress, sleep is like a cat, three
// habits, no sleeping pills on your own. Errand: her glasses and her receipt, left behind, to the bench by the water (craft.bench),
// where she counts lanterns instead of sheep. Back: Akira's cough the night before a kanji test (病は気から), and a very bitter medicine
// that cures it before he takes it.
QLINE.add({
  id: 'ja.vherb', lang: 'ja', host: 'v.herb',
  title: '[浜野|はまの] [先生|せんせい] の [診療所|しんりょうじょ]', en: 'Dr. Hamano’s Clinic',
  cast: {
    komaki: { ja: '[小牧|こまき] さん', en: 'Nurse Komaki' },
    umezu: { ja: '[梅津|うめづ] さん', en: 'Mrs. Umezu' },
    akira: { ja: 'アキラ くん', en: 'Akira' },
    fukasawa: { ja: '[深沢|ふかさわ] さん', en: 'Ms. Fukasawa' },
    masaki: { ja: 'マサキ くん', en: 'Masaki' },
  },
  chapters: [
    {
      n: 1, gate: 'v.craft', title: '[浜野|はまの] [診療所|しんりょうじょ]', en: 'The Hamano Clinic',
      words: [
        [1, '[看護師|かんごし]', 'nurse', 3],
        [2, '[待合室|まちあいしつ]', 'waiting room', 4],
        [3, '[診察室|しんさつしつ]', 'exam room, consulting room', 4],
        [4, '[診|み]る', 'examine, see (a patient)', 4],
        [5, '[症状|しょうじょう]', 'symptom', 4],
        [6, '[体調|たいちょう]', '(physical) condition (体調はいかがですか: how are you feeling?)', 3],
        [7, 'ストレス', 'stress', 3],
        [8, '[領収書|りょうしゅうしょ]', 'receipt (formal)', 4],
        [9, 'わざわざ', 'go to the trouble of (わざわざ届けてくれた: came all this way to bring it)', 3],
        [10, '[咳|せき]', 'cough (咳が出る: have a cough)', 3],
        [11, '[怪|あや]しい', 'suspicious, fishy', 4],
      ],
      phrases: [
        { k: 1, t: '[病|やまい] は [気|き] から 。', en: 'Illness starts in the mind.', note: 'Worry can make you feel ill, and a cheerful mind helps you get better. Dr. Hamano, about a cough that only comes the night before a kanji test.' },
      ],
      steps: [
        { who: 'v.herb', t: 'こんばんは 。 [亀井|かめい] さん の [新|あたら]しい ガイド さん です ね 。 [医者|いしゃ] の [浜野|はまの] です 。 どうぞ 、 [中|なか] へ 。', en: 'Good evening. You’re Mr. Kamei’s new guide, aren’t you? I’m Hamano, the doctor. Please, come in.' },
        { who: 'komaki', t: '[看護師|かんごし] の [小牧|こまき] です 。 ここ が [待合室|まちあいしつ] 、 あの [白|しろ]い カーテン の [向|む]こう が [診察室|しんさつしつ] です 。 [先生|せんせい] は あそこ で [患者|かんじゃ] さん を [診|み]ます 。', en: 'I’m Komaki, the nurse. This is the waiting room, and behind that white curtain is the exam room. The doctor sees patients in there.' },
        { say: { en: 'Ask Dr. Hamano (politely) why he came back to Vespera.', frame: 'どうして ___ ？', model: 'どうして ベスペラ に [戻|もど]って きた ん です か ？',
          want: ['[戻|もど]って', '[帰|かえ]って', '[戻|もど]った', '[帰|かえ]った'] } },
        { who: 'v.herb', t: 'メリディアナ の [大|おお]きな [病院|びょういん] で 、 [十年|じゅうねん] 、 [救急|きゅうきゅう] の [医者|いしゃ] でした 。 [前|まえ] の [先生|せんせい] が [引退|いんたい] して 、 ここ が [閉|し]まる と [聞|き]いて … [戻|もど]って きました 。', en: 'I was an ER doctor at a big hospital in Meridiana for ten years. When I heard the old doctor here was retiring and this place would close… I came back.' },
        { who: 'v.herb', t: 'よかったら 、 [今日|きょう] は [見学|けんがく] して いって ください 。 [患者|かんじゃ] さん に [症状|しょうじょう] を [聞|き]いて 、 カルテ に [書|か]きます 。 [小牧|こまき] さん は カルテ に とても [厳|きび]しい から 、 [気|き] を つけて 。', en: 'If you like, sit in and watch today. We ask the patients about their symptoms and write them in the records. Nurse Komaki is very strict about the records, so watch out.' },
        { word: 5, en: 'symptom (what you ask a patient about)' },
        { who: 'umezu', t: '[先生|せんせい] 、 こんばんは 。 また [眠|ねむ]れなかった ん です よ 。', en: 'Good evening, Doctor. I couldn’t sleep again, you know.' },
        { who: 'v.herb', t: '[梅津|うめづ] さん 、 どうぞ 。 [体調|たいちょう] は いかが です か ？ どんな [症状|しょうじょう] です か ？', en: 'Mrs. Umezu, please, come in. How are you feeling? What are the symptoms?' },
        { who: 'umezu', t: '[夜|よる] 、 ぜんぜん [眠|ねむ]れない ん です 。 [朝|あさ] は [体|からだ] が [重|おも]くて … もう [三|さん]か[月|げつ] に なります 。', en: 'I can’t sleep at night at all. In the morning my body feels so heavy… it’s been three months now.' },
        { gram: 'n_desu', say: { en: 'Nurse Komaki is writing the record and asks you why Mrs. Umezu has come. Explain: the thing is, she can’t sleep at night (〜んです).', frame: '[梅津|うめづ] さん は 、 ___ 。', model: '[梅津|うめづ] さん は 、 [夜|よる] [眠|ねむ]れない ん です 。',
          want: ['[眠|ねむ]れない ん', '[眠|ねむ]れない の', '[寝|ね]られない ん', '[寝|ね]られない の'] } },
        { who: 'umezu', t: '[川|かわ] の [水|みず] が [減|へ]って から 、 [町|まち] が [静|しず]か すぎて … [船|ふね] の [音|おと] も 、 [水|みず] の [音|おと] も しない 。 [静|しず]か すぎる と 、 かえって [眠|ねむ]れない ん です よ 。', en: 'Ever since the river dropped, the town’s too quiet… no sound of boats, no sound of water. When it’s too quiet, I can’t sleep, of all things.' },
        { who: 'v.herb', t: 'なるほど 。 [体|からだ] より 、 [心|こころ] の ほう かも しれません 。 ストレス です ね 。 [夜|よる] 、 [川|かわ] の [音|おと] を [待|ま]って しまう ん でしょう 。', en: 'I see. It may be the mind more than the body. Stress. At night you end up lying there, waiting for the sound of the river.' },
        { who: 'v.herb', t: '[眠|ねむ]り は [猫|ねこ] と [同|おな]じ です 。 [追|お]いかける と 、 [逃|に]げます 。 [三|みっ]つ 、 お[願|ねが]い が あります 。 よく [聞|き]いて ください 。', en: 'Sleep is like a cat: chase it and it runs away. I have three requests for you. Please listen carefully.' },
        { listen: { t: '[毎日|まいにち] [同|おな]じ [時間|じかん] に [寝|ね]る 。 [午後|ごご] は [濃|こ]い お[茶|ちゃ] を [飲|の]まない 。 [昼間|ひるま] 、 [少|すこ]し [散歩|さんぽ] する 。', en: 'Go to bed at the same time every day. No strong tea in the afternoon. Take a little walk in the daytime.',
          opts: ['Same bedtime every day, no strong tea after noon, a walk in the daytime.', 'Strong tea before bed, and a long nap every afternoon.', 'Stay in bed all day until sleep comes.'], a: 0 } },
        { who: 'v.herb', t: 'それ から 、 [睡眠薬|すいみんやく] を [自分|じぶん] で [勝手|かって] に [飲|の]む の は だめ です よ 。 [一|いっ]か[月|げつ] たって も [眠|ねむ]れなければ 、 また [来|き]て ください 。', en: 'And no taking sleeping pills on your own, please. If you still can’t sleep in a month, come back and see me.' },
        { who: 'umezu', t: 'はい 、 はい 。 じゃあ 、 [川|かわ]べり の ベンチ で 、 [提灯|ちょうちん] を [数|かぞ]えて きます 。 [羊|ひつじ] は もう [効|き]かない から 、 [提灯|ちょうちん] で [試|ため]して みます 。', en: 'Yes, yes. Well then, I’ll go and count lanterns on the bench by the water. Sheep don’t work any more, so I’ll try lanterns.' },
        { who: 'komaki', t: 'あら 、 [梅津|うめづ] さん 、 [眼鏡|めがね] と [領収書|りょうしゅうしょ] を [忘|わす]れて います よ ！ … もう [行|い]っちゃった 。 すみません 、 [届|とど]けて もらえます か ？', en: 'Oh, Mrs. Umezu, you’ve forgotten your glasses and your receipt! …She’s already gone. Sorry, could you take them to her?' },
        { go: { spot: 'craft.bench', label: 'Mrs. Umezu, counting lanterns' }, label: 'Glasses for Mrs. Umezu', why: 'Mrs. Umezu left her glasses and her receipt at Dr. Hamano’s clinic. Take them to her on the bench by the water, under the drying lanterns.' },
        { who: 'umezu', t: 'まあ 、 わたし の [眼鏡|めがね] ！ わざわざ [届|とど]けて くれた の ？ ありがとう 。 [眼鏡|めがね] が ない と 、 [提灯|ちょうちん] が ぜんぶ [一|ひと]つ に [見|み]える の よ 。 [先生|せんせい] 、 [何|なん] て [言|い]って た かしら ？', en: 'Oh my, my glasses! You came all this way to bring them? Thank you. Without my glasses, all the lanterns look like one big one. Now, what was it the doctor said?' },
        { say: { en: 'Remind Mrs. Umezu of one of Dr. Hamano’s requests: please don’t drink strong tea in the afternoon.', frame: '[午後|ごご] は ___ 。', model: '[午後|ごご] は [濃|こ]い お[茶|ちゃ] を [飲|の]まないで ください 。',
          want: ['[飲|の]まないで', '[飲|の]まない', '[飲|の]んで は いけません', 'だめ'] } },
        { who: 'umezu', t: 'はい 、 [濃|こ]い お[茶|ちゃ] は [朝|あさ] だけ ね 。 … あら 、 さっき アキラ くん が 、 [咳|せき] を しながら [笑|わら]って 、 [診療所|しんりょうじょ] の ほう へ [走|はし]って いった わ よ 。', en: 'Right: strong tea only in the morning. …Oh, just now Akira ran off toward the clinic, coughing and laughing at the same time.' },
        { go: 'v.herb', label: 'Back to the clinic', why: 'Mrs. Umezu has her glasses. Go back to Dr. Hamano’s clinic: a coughing (and laughing) kid is on the way there.' },
        { who: 'akira', t: '[先生|せんせい] ！ ゴホッ 、 ゴホッ ！ [咳|せき] が [止|と]まらない ！ [明日|あした] 、 [学校|がっこう] 、 [休|やす]まなきゃ ！', en: 'Doctor! Cough, cough! My cough won’t stop! I’ll have to stay home from school tomorrow!' },
        { who: 'v.herb', t: 'では 、 [診|み]ましょう 。 … [熱|ねつ] は ない 。 [喉|のど] も [赤|あか]く ない 。 [胸|むね] の [音|おと] も きれい です 。 アキラ くん 、 [明日|あした] 、 [学校|がっこう] で [何|なに] が ある ん です か ？', en: 'Well then, let’s have a look. …No fever. The throat isn’t red. The chest sounds clear. Akira, what’s happening at school tomorrow?' },
        { who: 'akira', t: '… [漢字|かんじ] の テスト 。 ゴホッ … 。', en: '…A kanji test. Cough…' },
        { pick: { q: 'What’s really wrong with Akira?', opts: ['Nothing: the cough is fake, because of tomorrow’s kanji test.', 'A bad cold: he needs a week in bed.', 'Hay fever from the lanterns.'], a: 0,
          why: 'No fever, a normal throat, a clear chest… and a kanji test tomorrow.' } },
        { who: 'v.herb', t: 'その [咳|せき] 、 ちょっと [怪|あや]しい です ね 。 [病|やまい] は [気|き] から 。 テスト が [心配|しんぱい] で 、 [咳|せき] が [出|で]る [気|き] が する ん でしょう 。', en: 'That cough is a little suspicious. Illness starts in the mind. You’re worried about the test, so it feels like you’ve got a cough.' },
        { who: 'v.herb', t: 'よく [効|き]く [薬|くすり] が あります よ 。 … とても [苦|にが]い です けど 。 [飲|の]みます か ？', en: 'I have a medicine that works very well. …It’s very bitter, though. Will you take it?' },
        { who: 'akira', t: 'に 、 [苦|にが]い の は いや ！ … あれ ？ [咳|せき] 、 [止|と]まった ！', en: 'B-bitter? No way! …Huh? My cough’s stopped!' },
        { say: { en: 'Akira is at the door. Cheer him up (plain speech is fine with a kid): let’s practise kanji tonight.', frame: 'アキラ くん 、 ___ 。', model: 'アキラ くん 、 [今夜|こんや] は [漢字|かんじ] を [練習|れんしゅう] しよう 。',
          want: ['[練習|れんしゅう]', '[勉強|べんきょう]'] } },
        { who: 'akira', t: 'うん ！ [先生|せんせい] の [薬|くすり] より 、 [漢字|かんじ] の ほう が まし ！ さようなら ！', en: 'OK! Kanji’s better than the doctor’s medicine! Bye!' },
        { who: 'komaki', t: '[先生|せんせい] 、 [今日|きょう] の カルテ 、 まだ [三枚|さんまい] [残|のこ]って います 。 ちゃんと [書|か]いて ください ね 。', en: 'Doctor, there are still three of today’s records left. Please write them up properly.' },
        { who: 'v.herb', t: 'はい 、 はい 。 … [見学|けんがく] 、 お[疲|つか]れさま でした 。 [今夜|こんや] は [早|はや]く [寝|ね]て ください 。 この [町|まち] の [人|ひと] は 、 みんな [寝不足|ねぶそく] です から 。', en: 'Yes, yes. …Thank you for sitting in. Go to bed early tonight. Everyone in this town is short of sleep.' },
      ],
    },
    // ---------------------------------------------------------------- 2 «往診»: ⚑ the sprain, the next evening (gate 'v.sprain', so
    // ja.vboat ch2, the evening before, always comes first: he thanks you for fetching him and recaps the fall). He goes on the house call
    // he promised, with a crutch and ice (the wheelchair joke); you carry the crutch. She has made her own crutch from a bamboo pole and
    // is hopping about: 無理は禁物, resting is her job (〜ように言う). Less swollen, the toes move, an X-ray only if it's still swollen
    // in three days. A small cut from the plank, rinsed in the river: wash it with clean water, a plaster, change it daily. Her hands
    // itch, so his idea: sit and carve something small (怪我の功名); you suggest a carp. Non-slip strips on the slipway, and let go of
    // the plank if you slip. Back at the clinic, the record, and his ER story of a patient who tried to leave hospital the day after an
    // operation (her face, and Nurse Komaki says his too).
    {
      n: 2, gate: 'v.sprain', title: '[往診|おうしん]', en: 'The house call',
      words: [
        [12, '[怪我|けが]', 'injury, wound (怪我を する: get hurt)', 3],
        [13, '[治療|ちりょう]する', 'treat (an illness or injury); treatment', 4],
        [14, 'レントゲン', 'X-ray', 4],
        [15, '[車|くるま]いす', 'wheelchair', 4],
        [16, '[放|はな]す', 'let go (of), set free', 4],
        [17, '[感染|かんせん]する', 'get infected; infection', 4],
        [18, '[手術|しゅじゅつ]する', 'operate; have an operation', 4],
        [19, '[退院|たいいん]する', 'leave hospital', 3],
      ],
      phrases: [
        { k: 2, t: '[無理|むり] は [禁物|きんもつ] 。', en: 'Don’t overdo it.', note: 'Literally «overdoing it is a forbidden thing»: what doctors and nurses say to patients who won’t rest. Dr. Hamano, to Nagisa-san hopping about on her sprained ankle.' },
        { k: 3, t: '[怪我|けが] の [功名|こうみょう] 。', en: 'A blessing in disguise.', note: 'Literally «an injury’s great deed»: something good that comes out of a mistake or bad luck. Dr. Hamano, when three days of rest become three days to carve something small.' },
      ],
      steps: [
        { who: 'v.herb', t: 'いい ところ に [来|き]ました ね 。 [昨日|きのう] の [夜|よる] は 、 [呼|よ]び に [来|き]て くれて 、 [助|たす]かりました 。 これ から 、 [渚|なぎさ] さん の [工房|こうぼう] へ [往診|おうしん] に [行|い]きます 。', en: 'You’ve come at just the right time. Thank you for coming to fetch me last night: it was a great help. I’m off to Nagisa-san’s boatyard now, on a house call.' },
        { who: 'v.herb', t: '[雨|あめ] の [中|なか] 、 [板|いた] を [運|はこ]んで いて 、 [濡|ぬ]れた スロープ で [滑|すべ]って 、 [左|ひだり] の [足首|あしくび] を ひねった 。 [板|いた] は [川|かわ] に [落|お]ちて 、 [本人|ほんにん] も [落|お]ちる ところ でした 。 [大|おお]きな [怪我|けが] で なくて 、 よかった 。 [今晩|こんばん] また [診|み]に [来|く]る と [約束|やくそく] しました から ね 。', en: 'In the rain, carrying a plank, she slipped on the wet slipway and twisted her left ankle. The plank fell in the river, and she nearly went in after it. Lucky it wasn’t a worse injury. And I promised to come back and look at it this evening.' },
        { pick: { q: 'What happened to Nagisa-san last night?', opts: ['She slipped on the wet slipway with a plank and twisted her left ankle.', 'She dropped a hammer on her right foot.', 'She fell into the river and caught a cold.'], a: 0,
          why: '濡れたスロープで滑って、左の足首をひねった: she slipped on the wet slipway and twisted her left ankle. She only nearly went in the river.' } },
        { who: 'v.herb', t: '[車|くるま]いす も [持|も]って [行|い]きましょう か 。 … [冗談|じょうだん] です 。 [渚|なぎさ] さん なら 、 [車|くるま]いす に [乗|の]って でも [船|ふね] を [造|つく]ります から 。 [松葉杖|まつばづえ] を [持|も]って [行|い]きます 。 [運|はこ]んで もらえます か ？', en: 'Shall we take a wheelchair too? …Joking. Nagisa-san would build boats even from a wheelchair. I’ll take a crutch. Could you carry it?' },
        { who: 'v.herb', t: 'それ と 、 [氷|こおり] 。 タオル で [包|つつ]んで 、 [一回|いっかい] [十五分|じゅうごふん] 。 … [言|い]われた とおり に 、 [冷|ひ]やして いる でしょう か 。', en: 'And ice: wrapped in a towel, fifteen minutes at a time. …I wonder whether she’s been icing it as she was told.' },
        { go: { spot: 'craft.boatyard', label: 'Nagisa-san’s boatyard' }, label: 'A house call', why: 'Dr. Hamano is making a house call on Nagisa-san’s sprained ankle. Carry the crutch and go with him to her boatyard at the end of the craft street.' },
        { who: 'mimo', t: '[見|み]て ！ [渚|なぎさ] さん が [働|はたら]いて いる ！ [竹|たけ] の [棒|ぼう] に つかまって 、 [片足|かたあし] で ぴょん ぴょん …', en: 'Look! Nagisa-san’s working! Holding on to a bamboo pole and hopping along on one foot…' },
        { who: 'v.boat', t: 'あ 、 [浜野|はまの] [先生|せんせい] 、 [助|すけ]っ[人|と] さん ！ [見|み]て ください 、 [杖|つえ] を [自分|じぶん] で [作|つく]りました ！ [松葉杖|まつばづえ] ？ いりません 。 わたし は [船大工|ふなだいく] です から ！', en: 'Oh, Dr. Hamano, helper! Look, I made myself a crutch! A real one? No need. I’m a boatwright!' },
        { who: 'v.herb', t: '[渚|なぎさ] さん 、 まだ [腫|は]れて いる のに 、 [跳|と]び[回|まわ]って いる ん です か 。 [無理|むり] は [禁物|きんもつ] 。 [足|あし] は わたし が [治療|ちりょう]します 。 でも 、 [休|やす]む の は 、 [渚|なぎさ] さん の [仕事|しごと] です よ 。', en: 'Nagisa-san, it’s still swollen and you’re hopping all over the place? Don’t overdo it. I’ll treat the foot. But resting is your job.' },
        { gram: 'you_ni_iu', say: { en: 'Back Dr. Hamano up. Remind Nagisa-san: yesterday the doctor told her to rest for three days (〜ように言う).', frame: '[先生|せんせい] は 、 ___ 。', model: '[先生|せんせい] は 、 [三日|みっか] [休|やす]む よう に [言|い]いました よ 。',
          want: ['よう に [言|い]', ['よう に', '[言|い]って'], ['よう に', '[言|い]いました'], ['よう に', '[言|い]った']] } },
        { who: 'v.boat', t: 'わかりました 、 わかりました 、 [座|すわ]ります よ 。 [氷|こおり] ？ ちゃんと [冷|ひ]やしました ！ [一回|いっかい] だけ 。 [冷|つめ]た すぎて 。', en: 'All right, all right, I’m sitting. Ice? I did ice it! Once. It was way too cold.' },
        { who: 'v.herb', t: '[一回|いっかい] … 。 では 、 [見|み]せて ください 。 … うん 、 [昨日|きのう] より [腫|は]れ が [引|ひ]いて います 。 [指|ゆび] も [動|うご]く 。 [骨|ほね] は [大丈夫|だいじょうぶ] でしょう 。 でも 、 [三日|みっか] たって も [腫|は]れて いたら 、 レントゲン を [撮|と]りましょう 。', en: 'Once… Well, let me see. …Yes, the swelling’s gone down since yesterday. The toes move. The bone should be fine. But if it’s still swollen after three days, we’ll take an X-ray.' },
        { word: 14, en: 'X-ray (if it’s still swollen after three days)' },
        { who: 'v.herb', t: 'おや 、 その [手|て] は ？ [小|ちい]さな [傷|きず] が あります ね 。', en: 'Hm? What about that hand? There’s a small cut.' },
        { who: 'v.boat', t: 'これ ？ [昨日|きのう] [滑|すべ]った とき に 、 [板|いた] で [少|すこ]し [切|き]った だけ です 。 [川|かわ] の [水|みず] で [洗|あら]いました から 、 [大丈夫|だいじょうぶ] ！', en: 'This? When I slipped yesterday, I just cut it a little on the plank. I washed it in the river, so it’s fine!' },
        { who: 'v.herb', t: '[川|かわ] の [水|みず] で ？ [川|かわ] の [水|みず] に は [細菌|さいきん] が たくさん います 。 [傷|きず] が [感染|かんせん]する かも しれません 。 よく [聞|き]いて ください 。', en: 'In the river water? River water is full of germs: the cut could get infected. Listen carefully.' },
        { listen: { t: 'きれい な [水|みず] で [傷|きず] を よく [洗|あら]って 、 [絆創膏|ばんそうこう] を [貼|は]る 。 [一日|いちにち] [一回|いっかい] 、 [新|あたら]しい の に [替|か]える 。', en: 'Wash the cut well with clean water and put a plaster on it. Change it for a new one once a day.',
          opts: ['Wash it with clean water, put on a plaster, and change it once a day.', 'Rinse it in the river again and leave it open to the air.', 'Hold the ice straight on the cut for an hour.'], a: 0 } },
        { who: 'v.boat', t: '[大|おお]げさ です よ ！ この スロープ を [二十年|にじゅうねん] [歩|ある]いて 、 [怪我|けが] なんて [百回|ひゃっかい] は しました 。 [三日|みっか] も [何|なに] も しない なんて 、 [手|て] が むずむず します ！', en: 'You’re making such a fuss! Twenty years on this slipway, I’ve been hurt a hundred times. Three whole days doing nothing? My hands are itching!' },
        { who: 'v.herb', t: '[手|て] が [暇|ひま] なら 、 [手|て] に [小|ちい]さな [仕事|しごと] を あげましょう 。 [座|すわ]って 、 [小|ちい]さな もの を [彫|ほ]る 。 [足|あし] は [休|やす]んで 、 [手|て] は [働|はたら]く 。 [怪我|けが] の [功名|こうみょう] 。 いい もの が できる かも しれません よ 。', en: 'If your hands are idle, let’s give them a small job: sit down and carve something small. The foot rests, the hands work. A blessing in disguise: something good may come of it.' },
        { say: { en: 'Suggest something she could carve for the festival: a little wooden carp.', frame: '[小|ちい]さな ___ ？', model: '[小|ちい]さな [木|き] の [鯉|こい] は どう です か ？',
          want: ['[鯉|こい]'] } },
        { who: 'v.boat', t: '[木|き] の [鯉|こい] ？ … あはは 、 [悪|わる]く ない ！ お[祭|まつ]り の お[守|まも]り に ちょうど いい 。 [足|あし] は [休|やす]んで 、 [手|て] は [働|はたら]く 。 [先生|せんせい] 、 [頭|あたま] が いい です ね ！', en: 'A wooden carp? …Ha ha, not bad! Just right as a charm for the festival. The foot rests, the hands work. Doctor, that’s clever!' },
        { who: 'v.herb', t: 'それ から 、 [次|つぎ] の [怪我|けが] を [防|ふせ]ぎましょう 。 スロープ に [滑|すべ]り[止|ど]め を [付|つ]けて ください 。 それ に 、 [板|いた] を [持|も]って [滑|すべ]ったら 、 すぐ [板|いた] を [放|はな]す こと 。 [板|いた] は また [買|か]えます が 、 [足首|あしくび] は [買|か]えません から 。', en: 'And let’s prevent the next injury: put non-slip strips on the slipway. And if you slip carrying a plank, let go of the plank at once. You can always buy another plank, but not another ankle.' },
        { word: 16, en: 'let go of (the plank, if you slip)' },
        { who: 'v.boat', t: '… はい 、 はい 。 [三日|みっか] 、 [座|すわ]って [鯉|こい] を [彫|ほ]ります 。 でも 、 [四日目|よっかめ] の [朝|あさ] は 、 [誰|だれ] に も [止|と]められません よ ！', en: '…Yes, yes. Three days, sitting and carving carp. But on the morning of the fourth day, nobody can stop me!' },
        { go: 'v.herb', label: 'Back to the clinic', why: 'The house call is done. Walk back to Dr. Hamano’s clinic with him: Nurse Komaki will want the record.' },
        { who: 'komaki', t: 'お[帰|かえ]り なさい 。 [先生|せんせい] 、 [往診|おうしん] の カルテ を お[願|ねが]い します 。 [今|いま] すぐ 。', en: 'Welcome back. Doctor, the record for the house call, please. Right now.' },
        { who: 'v.herb', t: 'はい 、 はい 。 ガイド さん 、 [言|い]って ください 。 わたし が [書|か]きます 。 [今日|きょう] の [足首|あしくび] は どう でした か ？', en: 'Yes, yes. Guide, you tell me and I’ll write. How was the ankle today?' },
        { say: { en: 'Tell Dr. Hamano for the record: the ankle isn’t as swollen as yesterday.', frame: '[足首|あしくび] は 、 ___ 。', model: '[足首|あしくび] は 、 [昨日|きのう] ほど [腫|は]れて いません 。',
          want: [['ほど', '[腫|は]れ'], ['[腫|は]れ', '[引|ひ]い']] } },
        { who: 'v.herb', t: '[昨日|きのう] ほど [腫|は]れて いない 。 [骨折|こっせつ] で も ない 。 … [救急|きゅうきゅう] に いた ころ 、 [手術|しゅじゅつ]した [次|つぎ] の [日|ひ] に 「 [仕事|しごと] が ある ！ 」 と [言|い]って 、 [退院|たいいん]しよう と した [患者|かんじゃ] さん が いました 。 [渚|なぎさ] さん と [同|おな]じ [顔|かお] でした 。', en: 'Not as swollen as yesterday. Not a fracture. …Back in the ER, there was a patient who had an operation and, the very next day, tried to leave hospital, saying «I’ve got work!» The same face as Nagisa-san.' },
        { who: 'komaki', t: '[先生|せんせい] も [同|おな]じ [顔|かお] です よ 。 [昨日|きのう] も [夜中|よなか] まで カルテ を [書|か]いて いた でしょう 。 [今夜|こんや] は [早|はや]く [寝|ね]て ください 。', en: 'You have the same face too, Doctor. You were writing records till midnight again yesterday. Go to bed early tonight.' },
        { who: 'v.herb', t: '… [医者|いしゃ] も 、 [看護師|かんごし] さん に は [勝|か]てません ね 。', en: '…Even a doctor can’t win against a nurse.' },
      ],
    },
    // ---------------------------------------------------------------- 3 «花粉症 の 季節»: spring, and the waiting room is full of
    // sneezes. A cold is a virus (a fever, and it spreads); hay fever is an allergy (no fever, it doesn't spread). Mayu (v.stream)
    // phones mid-stream: her guest Ms. Fukasawa, a photographer from Meridiana, can't stop sneezing. Errand: a mask to Mayu's bench
    // (market.bench), and the question that matters: fever or no fever? None; sneezes, a runny nose, itchy eyes, every spring, and a
    // cracked lens on top (泣きっ面に蜂); the chat plays doctor. Back: her immune system is trying too hard; the river is a road for the
    // wind (〜と・〜ば); one anti-allergy pill a day (it can make you sleepy), a mask and glasses outside, wash your face when you get
    // home, don't rub your eyes, come back if it doesn't get better. The sneeze clip is a hit; you give the viewers a tip.
    {
      n: 3, gate: 'v.sprain', title: '[花粉症|かふんしょう] の [季節|きせつ]', en: 'Hay fever season',
      words: [
        [20, 'アレルギー', 'allergy', 3],
        [21, 'くしゃみ', 'sneeze (くしゃみが出る: sneeze)', 3],
        [22, '[花粉症|かふんしょう]', 'hay fever, pollen allergy', 4],
        [23, '[鼻水|はなみず]', 'runny nose (鼻水が止まらない: my nose won’t stop running)', 4],
        [24, 'かゆい', 'itchy', 3],
        [25, 'マスク', '(face) mask', 3],
        [26, 'ウイルス', 'virus', 4],
        [27, '[伝染|でんせん]', 'contagion, spreading (伝染する: be catching, spread to others)', 4],
        [28, '[免疫|めんえき]', 'immunity, the immune system', 4],
        [29, '[抗|こう]', 'anti- (抗アレルギー薬: an anti-allergy medicine)', 4],
      ],
      phrases: [
        { k: 4, t: '[泣|な]きっ[面|つら] に [蜂|はち] 。', en: 'When it rains, it pours.', note: 'Literally «a bee on a crying face»: one bad thing on top of another. Ms. Fukasawa: itchy eyes, a runny nose, and a cracked lens, all in one morning.' },
      ],
      steps: [
        { who: 'komaki', t: '[先生|せんせい] 、 [今朝|けさ] は [待合室|まちあいしつ] が くしゃみ で いっぱい です 。 はっくしょん 、 はっくしょん 、 って 。', en: 'Doctor, this morning the waiting room is full of sneezes. Achoo, achoo, all morning.' },
        { who: 'v.herb', t: '[春|はる] です から ね 。 [風邪|かぜ] か 、 [花粉症|かふんしょう] か 。 [風邪|かぜ] は ウイルス です 。 [熱|ねつ] が [出|で]る こと も あって 、 [人|ひと] に [伝染|でんせん] します 。 [花粉症|かふんしょう] は アレルギー です 。 [熱|ねつ] は [出|で]ません し 、 [伝染|でんせん] も しません 。', en: 'It’s spring. A cold, or hay fever? A cold is a virus: it can bring a fever, and it spreads to other people. Hay fever is an allergy: no fever, and it doesn’t spread.' },
        { pick: { q: 'Which one is hay fever?', opts: ['Sneezing, no fever, and it doesn’t spread to anyone.', 'A fever, and it spreads to the people around you.', 'A twisted ankle from a wet slipway.'], a: 0,
          why: '花粉症はアレルギー: 熱は出ません (no fever), 伝染もしません (it doesn’t spread). A cold is a virus, and it spreads.' } },
        { who: 'v.stream', t: 'もしもし 、 [先生|せんせい] ？ [今|いま] 、 [配信|はいしん] [中|ちゅう] な ん です けど 、 ゲスト の [深沢|ふかさわ] さん が 、 くしゃみ が [止|と]まらない ん です ！ メリディアナ の カメラマン さん です 。', en: 'Hello, Doctor? I’m live right now, and my guest, Ms. Fukasawa, can’t stop sneezing! She’s a photographer from Meridiana.' },
        { who: 'v.herb', t: '[熱|ねつ] は ？ … わからない 。 では 、 この マスク を [持|も]って [行|い]って 、 [症状|しょうじょう] を [聞|き]いて きて ください 。 [熱|ねつ] が ある か 、 ない か 。 それ が [大事|だいじ] です 。', en: 'A fever? …She doesn’t know. Then could you take her this mask and ask about her symptoms? Fever or no fever: that’s what matters.' },
        { go: { spot: 'market.bench', label: 'Mayu’s stream' }, label: 'A mask for Ms. Fukasawa', why: 'Mayu’s guest, the photographer Ms. Fukasawa, can’t stop sneezing on the live stream. Take her a mask from Dr. Hamano and ask about her symptoms: fever or no fever?' },
        { who: 'fukasawa', t: 'は … はっくしょん ！ … [失礼|しつれい] しました 。 [深沢|ふかさわ] です 。 メリディアナ から 、 [春|はる] の [川|かわ] を [撮|と]り に [来|き]た ん です が … はっくしょん ！', en: 'Ah… achoo! …Excuse me. I’m Fukasawa. I came from Meridiana to photograph the river in spring, but… achoo!' },
        { who: 'v.stream', t: 'コメント が すごい ！ 「 くしゃみ で [画面|がめん] が [揺|ゆ]れて る 」 「 お[大事|だいじ] に 」 … [深沢|ふかさわ] さん 、 マスク が [来|き]ました よ ！', en: 'The comments are going wild! «The screen shakes when she sneezes», «Get well soon»… Ms. Fukasawa, your mask is here!' },
        { say: { en: 'Give Ms. Fukasawa the mask, and ask her (politely) whether she has a fever.', frame: 'マスク です 。 ___ ？', model: 'マスク です 。 [熱|ねつ] は あります か ？',
          want: ['[熱|ねつ]'] } },
        { who: 'fukasawa', t: 'ありがとう ございます 。 [熱|ねつ] は ありません けど 、 くしゃみ と [鼻水|はなみず] が [止|と]まらなくて 、 [目|め] が かゆい ん です 。 [毎年|まいとし] 、 [春|はる] に なる と 、 こう な ん です 。', en: 'Thank you. No fever, but I can’t stop sneezing, my nose won’t stop running, and my eyes itch. Every year, when spring comes, it’s like this.' },
        { who: 'fukasawa', t: '[目|め] は かゆい し 、 [鼻水|はなみず] は [止|と]まらない し 、 [今朝|けさ] は レンズ まで [割|わ]って しまって … まさに [泣|な]きっ[面|つら] に [蜂|はち] 。', en: 'My eyes itch, my nose won’t stop running, and this morning I even cracked a lens… When it rains, it pours.' },
        { word: 24, en: 'itchy (her eyes)' },
        { who: 'v.stream', t: 'あ 、 コメント ！ 「 [花粉症|かふんしょう] だ ね 」 「 [抗|こう] アレルギー [薬|やく] を [飲|の]め 」 「 [免疫|めんえき] が [頑張|がんば]り すぎ 」 … みんな 、 お[医者|いしゃ] さん みたい ！', en: 'Oh, comments! «That’s hay fever», «Take an anti-allergy pill», «Her immune system’s trying too hard»… Everyone’s a doctor!' },
        { who: 'fukasawa', t: '[本物|ほんもの] の [先生|せんせい] に [診|み]て もらいたい です 。 … はっくしょん ！ [写真|しゃしん] は 、 また [後|あと] で 。', en: 'I’d like a real doctor to have a look at me. …Achoo! The photos will have to wait.' },
        { go: 'v.herb', label: 'Back to the clinic', why: 'Bring Ms. Fukasawa to Dr. Hamano’s clinic, with her symptoms: no fever, sneezing, a runny nose, itchy eyes, every spring.' },
        { who: 'v.herb', t: '[熱|ねつ] は ない 。 くしゃみ 、 [鼻水|はなみず] 、 [目|め] が かゆい 。 [毎年|まいとし] 、 [春|はる] に なる と 。 … [花粉症|かふんしょう] です ね 。 [体|からだ] の [免疫|めんえき] が 、 [花粉|かふん] を [敵|てき] だ と [思|おも]って 、 [頑張|がんば]り すぎて いる ん です 。', en: 'No fever. Sneezing, a runny nose, itchy eyes. Every year when spring comes. …It’s hay fever. Your immune system thinks pollen is an enemy, and it’s trying too hard.' },
        { who: 'fukasawa', t: 'メリディアナ より 、 ここ の ほう が ひどい ん です 。 どうして でしょう ？', en: 'It’s worse here than in Meridiana. I wonder why?' },
        { who: 'v.herb', t: '[川|かわ] は [風|かぜ] の [通|とお]り[道|みち] です 。 [風|かぜ] が [強|つよ]い と 、 [花粉|かふん] が たくさん [飛|と]びます 。 [一日中|いちにちじゅう] 、 [川|かわ] で [写真|しゃしん] を [撮|と]って いた ん でしょう ？ [花粉|かふん] の お[風呂|ふろ] に [入|はい]って いた よう な もの です 。', en: 'The river is a road for the wind. When the wind is strong, lots of pollen flies. You were taking photos by the river all day, weren’t you? That’s like sitting in a bath of pollen.' },
        { listen: { t: '[抗|こう] アレルギー [薬|やく] を [一日|いちにち] [一錠|いちじょう] 。 [少|すこ]し [眠|ねむ]く なる こと が あります 。 [外|そと] で は マスク と [眼鏡|めがね] 。 [帰|かえ]ったら 、 [顔|かお] を [洗|あら]う 。', en: 'An anti-allergy pill, one a day. It can make you a little sleepy. Outside, a mask and glasses. When you get home, wash your face.',
          opts: ['One pill a day (it can make you sleepy), a mask and glasses outside, and wash your face when you get home.', 'Three pills at once, then photos by the river all day.', 'No medicine: just rub your eyes whenever they itch.'], a: 0 } },
        { who: 'v.herb', t: 'それ から 、 [目|め] が かゆくて も 、 こすらないで ください 。 よく ならなければ 、 また [来|き]て ください 。', en: 'And even if your eyes itch, please don’t rub them. If it doesn’t get better, come back and see me.' },
        { gram: 'to_ba', say: { en: 'Ms. Fukasawa wants to shoot the river again this afternoon. Encourage her: if she wears a mask and glasses, she’ll be fine (〜ば or 〜と).', frame: 'マスク と [眼鏡|めがね] を ___ 。', model: 'マスク と [眼鏡|めがね] を すれば 、 [大丈夫|だいじょうぶ] です よ 。',
          want: ['すれば', 'かければ', 'つければ', 'する と', 'かける と', 'つける と'] } },
        { who: 'fukasawa', t: 'はい ！ … [先生|せんせい] 、 [一枚|いちまい] 、 [撮|と]らせて ください 。 [白衣|はくい] と マスク と [薬|くすり] の [棚|たな] 。 いい [写真|しゃしん] に なります 。', en: 'Yes! …Doctor, let me take one picture. The white coat, the mask, the medicine cabinet. It’ll make a good photo.' },
        { who: 'v.stream', t: 'もしもし 、 [先生|せんせい] ！ さっき の くしゃみ の [動画|どうが] 、 すごい [人気|にんき] です ！ 「 [花粉症|かふんしょう] の [仲間|なかま] 、 [集|あつ]まれ 」 って 、 コメント が [千件|せんけん] ！ [一言|ひとこと] 、 お[願|ねが]い します ！', en: 'Hello, Doctor! The sneeze video from earlier is a huge hit! «Hay-fever friends, unite!» A thousand comments! Just a word for the viewers, please!' },
        { say: { en: 'Dr. Hamano hands you the phone. Give Mayu’s viewers one of his tips (politely): a mask outside, glasses, wash your face when you get home…', frame: 'みなさん 、 ___ 。', model: 'みなさん 、 [外|そと] で は マスク を して ください 。',
          want: ['マスク', '[眼鏡|めがね]', ['[顔|かお]', '[洗|あら]'], 'こすらない'] } },
        { who: 'v.herb', t: '… [待合室|まちあいしつ] が 、 また くしゃみ で いっぱい に なりそう です ね 。 [小牧|こまき] さん 、 マスク を [百枚|ひゃくまい] 、 [注文|ちゅうもん] して ください 。', en: '…Looks like the waiting room will fill up with sneezes again. Nurse Komaki, please order a hundred masks.' },
        { who: 'komaki', t: 'もう [注文|ちゅうもん] しました 。 [二百枚|にひゃくまい] 。', en: 'Already ordered. Two hundred.' },
      ],
    },
    // ---------------------------------------------------------------- 4 «夜 の 呼び出し»: nine at night, Mr. Tsuruta (v.stage) runs in:
    // Masaki, a young stagehand, collapsed at rehearsal (an ordinary evening rehearsal of the carp play, so gate 'v.cast': after
    // Tsuruta-san's read-through has its cast). He's
    // awake and talking but sluggish, so no ambulance yet (call one at once if he gets worse), and no vote on it either. Errand: the old
    // stage (old.stage). Lie down, legs up, stay as you are (〜まま); nothing but coffee since morning, no water, no lunch, and on top
    // of that the hot lights; small sips of water, then something to eat. Tsuruta-san calls an emergency meeting on «whose fault», and
    // everyone talks at once; you get the doctor the floor: nobody's fault, a break and water every thirty minutes, meals, sleep, a
    // regular life (motion carried). Masaki recovers and goes home. Back: the record; 転ばぬ先の杖 (water and a first-aid kit in the
    // wings), and Nurse Komaki points out that it's ten at night.
    {
      n: 4, gate: 'v.cast', title: '[夜|よる] の [呼|よ]び[出|だ]し', en: 'The night call',
      words: [
        [30, '[救急車|きゅうきゅうしゃ]', 'ambulance', 3],
        [31, '[医師|いし]', 'doctor, physician (formal, written)', 4],
        [32, 'だるい', 'sluggish, heavy (from tiredness)', 4],
        [33, '[回復|かいふく]する', 'recover; recovery', 4],
        [34, '[規則|きそく][正|ただ]しい', 'regular, orderly (a life, hours)', 4],
        [35, '[専|もっぱ]ら', 'mainly, nothing but', 4],
        [36, '[発言|はつげん]する', 'speak up, say (in a meeting); a remark', 4],
        [37, 'そのうえ', 'besides, on top of that', 4],
      ],
      phrases: [
        { k: 5, t: '[転|ころ]ばぬ [先|さき] の [杖|つえ] 。', en: 'Better safe than sorry.', note: 'Literally «a walking stick before you fall»: get ready before trouble comes. Dr. Hamano, sending water and a first-aid kit to wait in the theater’s wings.' },
      ],
      steps: [
        { who: 'v.stage', t: '[浜野|はまの] [先生|せんせい] ！ [夜分|やぶん] に [失礼|しつれい] します ！ [稽古|けいこ] [中|ちゅう] に 、 [裏方|うらかた] の マサキ くん が [倒|たお]れました ！', en: 'Dr. Hamano! Forgive the late hour! During rehearsal, Masaki, one of our stagehands, collapsed!' },
        { who: 'v.herb', t: '[落|お]ち[着|つ]いて ください 。 マサキ くん は 、 [今|いま] 、 [目|め] を [開|あ]けて います か ？ [話|はな]せます か ？', en: 'Please stay calm. Is Masaki awake now? Can he talk?' },
        { who: 'v.stage', t: 'はい 、 すぐ [目|め] を [開|あ]けて 、 「 だるい 、 だるい 」 と [言|い]って います 。 [救急車|きゅうきゅうしゃ] を [呼|よ]ぶ べき か どう か 、 [劇団|げきだん] で [採決|さいけつ] を [取|と]ろう と [思|おも]いまして …', en: 'Yes, he opened his eyes at once and keeps saying «I feel so heavy, so heavy». I was about to put it to the company’s vote whether to call an ambulance…' },
        { pick: { q: 'How is Masaki now?', opts: ['Awake and talking, but he feels heavy and sluggish.', 'Still out cold on the floor.', 'Already back at work on the lights.'], a: 0,
          why: 'すぐ目を開けて、「だるい、だるい」と言っています: he opened his eyes at once and keeps saying he feels heavy.' } },
        { who: 'v.herb', t: '[採決|さいけつ] は いりません 。 よく [聞|き]いて ください 。', en: 'No vote needed. Listen carefully.' },
        { listen: { t: '[目|め] を [開|あ]けて [話|はな]せる なら 、 [救急車|きゅうきゅうしゃ] は まだ いりません 。 ただ 、 [悪|わる]く なったら 、 すぐ [呼|よ]びます 。', en: 'If he’s awake and can talk, he doesn’t need an ambulance yet. But if he gets worse, we call one right away.',
          opts: ['Awake and talking: no ambulance yet, but call one at once if he gets worse.', 'Call an ambulance only after a vote.', 'Never call an ambulance at night.'], a: 0 } },
        { who: 'v.herb', t: 'では 、 [行|い]きましょう 。 [鞄|かばん] を [持|も]って もらえます か ？', en: 'Then let’s go. Could you carry my bag?' },
        { go: { spot: 'old.stage', label: 'The old stage' }, label: 'The night call', why: 'Masaki, a young stagehand, collapsed at rehearsal on the old stage. Hurry there with Dr. Hamano and his bag.' },
        { who: 'mimo', t: '[古|ふる]い [舞台|ぶたい] の [袖|そで] 。 [熱|あつ]い ライト の [下|した] で 、 マサキ くん が [床|ゆか] に [座|すわ]り[込|こ]んで いる 。 [顔|かお] が [真|ま]っ[白|しろ] だ 。', en: 'The wings of the old stage. Under the hot lights, Masaki is slumped on the floor. His face is white as paper.' },
        { who: 'masaki', t: 'あ … [先生|せんせい] 。 すみません 。 [急|きゅう] に [目|め] の [前|まえ] が [暗|くら]く なって … もう [平気|へいき] です 。 [立|た]てます 。', en: 'Oh… Doctor. Sorry. Everything suddenly went dark… I’m fine now. I can stand.' },
        { who: 'v.herb', t: '[立|た]たないで 。 [床|ゆか] に [横|よこ] に なって 、 [足|あし] を [少|すこ]し [高|たか]く 。 … ほら 、 また [起|お]きよう と して いる 。', en: 'Don’t stand. Lie down on the floor, legs up a little. …Look, he’s trying to get up again.' },
        { gram: 'mama', say: { en: 'Masaki keeps trying to get up to fix a light. Tell him: please stay lying down, just as you are (〜まま).', frame: 'マサキ くん 、 ___ 。', model: 'マサキ くん 、 その まま [横|よこ] に なって いて ください 。',
          want: [['まま', '[横|よこ]'], ['まま', '[寝|ね]'], ['まま', 'いて']] } },
        { who: 'masaki', t: 'は 、 はい 。 [照明|しょうめい] が まだ [半分|はんぶん] … いえ 、 [寝|ね]て います 。', en: 'Y-yes. The lights are only half done… No, I’m lying down.' },
        { who: 'v.herb', t: '[今日|きょう] 、 [何|なに] を [食|た]べました か ？ [水|みず] は ？', en: 'What did you eat today? And water?' },
        { who: 'masaki', t: '[朝|あさ] から 、 [専|もっぱ]ら コーヒー です 。 [昼|ひる] ご[飯|はん] は … [忙|いそが]しくて 、 [忘|わす]れました 。', en: 'Since morning, nothing but coffee. Lunch… I was busy, I forgot.' },
        { word: 35, en: 'mainly, nothing but (coffee, all day)' },
        { who: 'v.herb', t: '[水|みず] も [食事|しょくじ] も [足|た]りない 。 そのうえ 、 この ライト の [熱|あつ]さ 。 [倒|たお]れる はず です 。 [水|みず] を [少|すこ]し ずつ 、 ゆっくり [飲|の]んで ください 。 [落|お]ち[着|つ]いたら 、 [何|なに] か [食|た]べましょう 。', en: 'Not enough water, not enough food. And on top of that, the heat of these lights. No wonder you fainted. Drink a little water at a time, slowly. Once you feel steady, let’s get you something to eat.' },
        { who: 'v.stage', t: '[諸君|しょくん] ！ [緊急|きんきゅう] [会議|かいぎ] を [開|ひら]きます ！ [議題|ぎだい] は 「 [誰|だれ] の [責任|せきにん] か 」 ！ [発言|はつげん]したい [人|ひと] は 、 [手|て] を [挙|あ]げて ください ！', en: 'Everyone! I’m calling an emergency meeting! The agenda: «whose fault is this?» Anyone who wishes to speak, raise your hand!' },
        { who: 'mimo', t: '[全員|ぜんいん] が [手|て] を [挙|あ]げて 、 [全員|ぜんいん] が [同時|どうじ] に [話|はな]し[始|はじ]めた 。 [誰|だれ] の [声|こえ] も [聞|き]こえない 。', en: 'Everyone raised their hand, and everyone started talking at once. Nobody can hear anybody.' },
        { say: { en: 'Get Dr. Hamano the floor: ask everyone (politely) to listen to the doctor.', frame: 'みなさん 、 ___ 。', model: 'みなさん 、 [先生|せんせい] の [話|はなし] を [聞|き]いて ください 。',
          want: ['[聞|き]いて', ['[静|しず]か', 'ください']] } },
        { who: 'v.herb', t: 'ありがとう ございます 。 では 、 [医師|いし] と して 、 [一言|ひとこと] 。 [誰|だれ] の [責任|せきにん] で も ありません 。 みんな の [問題|もんだい] です 。 [三十分|さんじゅっぷん] に [一回|いっかい] 、 [休憩|きゅうけい] と [水|みず] 。 ご[飯|はん] は ちゃんと [食|た]べる 。 [夜|よる] は [寝|ね]る 。 [規則|きそく][正|ただ]しい [生活|せいかつ] です 。', en: 'Thank you. Then, a word as a physician. It’s nobody’s fault. It’s everyone’s problem. A break and some water every thirty minutes. Eat your meals properly. Sleep at night. A regular life, that’s all.' },
        { who: 'v.stage', t: '… [異議|いぎ] なし ！ [可決|かけつ] ！ [本日|ほんじつ] より 、 [三十分|さんじゅっぷん] ごと に 「 [水|みず] の [時間|じかん] 」 を [設|もう]けます ！', en: '…No objections! Motion carried! From today, every thirty minutes there will be a «water break»!' },
        { who: 'v.herb', t: 'マサキ くん 、 [顔色|かおいろ] が [戻|もど]って きました ね 。 [少|すこ]し ずつ [回復|かいふく]して います 。 ただ 、 [今夜|こんや] は [帰|かえ]って [寝|ね]る こと 。', en: 'Masaki, your colour’s coming back. You’re recovering little by little. But tonight, you go home and sleep.' },
        { word: 33, en: 'recover (Masaki, little by little)' },
        { who: 'masaki', t: 'はい 。 … [先生|せんせい] 、 ありがとう ございました 。 [明日|あした] は 、 おにぎり を [持|も]って [来|き]ます 。', en: 'Yes. …Thank you, Doctor. Tomorrow I’ll bring rice balls.' },
        { go: 'v.herb', label: 'Back to the clinic', why: 'Masaki is recovering and on his way home. Walk back to the clinic with Dr. Hamano: tonight’s record still has to be written.' },
        { who: 'komaki', t: 'お[帰|かえ]り なさい 。 [電話|でんわ] で [聞|き]きました 。 カルテ を お[願|ねが]い します 。 マサキ くん は 、 どうして [倒|たお]れた ん です か ？', en: 'Welcome back. I heard on the phone. The record, please. Why did Masaki faint?' },
        { say: { en: 'Tell Nurse Komaki for the record why Masaki fainted: nothing but coffee since morning, no water, no lunch.', frame: '___ から です 。', model: '[朝|あさ] から [専|もっぱ]ら コーヒー だった から です 。',
          want: ['コーヒー', ['[水|みず]', 'ない'], ['[水|みず]', 'なかった'], ['[食|た]べ', 'ない'], ['[食|た]べ', 'なかった']] } },
        { who: 'v.herb', t: '[転|ころ]ばぬ [先|さき] の [杖|つえ] 。 [明日|あした] 、 [劇団|げきだん] に [水|みず] と [救急箱|きゅうきゅうばこ] を [届|とど]けましょう 。 [舞台|ぶたい] の [袖|そで] に [置|お]いて おけば 、 [安心|あんしん] です 。', en: 'Better safe than sorry. Tomorrow, let’s take water and a first-aid kit to the theater. If they’re kept in the wings, everyone can rest easy.' },
        { who: 'komaki', t: 'それ から 、 [先生|せんせい] も です よ 。 [規則|きそく][正|ただ]しい [生活|せいかつ] 。 [今|いま] 、 [夜|よる] の [十時|じゅうじ] です 。', en: 'And that goes for you too, Doctor. A regular life. It’s ten at night.' },
        { who: 'v.herb', t: '… [医師|いし] と して 、 [反論|はんろん] できません 。', en: '…As a physician, I can’t argue with that.' },
      ],
    },
    // ---------------------------------------------------------------- 5 «健診 の 日»: ⚑ check-up day. Long ago the town was poor and
    // the old doctor examined everyone for free once a year; Dr. Hamano brings the day back, with the ramp Nagisa-san built at the door
    // (wheelchairs, a disability in the legs). You run the reception desk. Mrs. Umezu sleeps now (the walks) and has lost two kilos, but
    // no crash diets; her flu shot is over faster than counting one lantern. Mr. Kamei (v.guide) isn't on the list: fifty years of
    // rowing, a sore back, never once shown to a doctor. Errand: fetch him; he's sure they'll say «operation», and his back is an old
    // boat at the end of its life span; it's only a check-up, and the old doctor was his childhood friend. Back: muscles, not bones;
    // stretches every morning, never lift a boat alone (年寄りの冷や水, he laughs at himself), an X-ray if the pain goes on. Nurse
    // Komaki's contract: a check-up every year; his condition: the doctor too (医者の不養生: ten years in the ER without one); both
    // decide to (〜ことにする). Forty-two people. Keepsake: a little first-aid kit for a guide's bag ('herbpouch'). You tell him to go
    // to bed early: «…Probably.»
    {
      n: 5, gate: 'v.cast', title: '[健診|けんしん] の [日|ひ]', en: 'Check-up day',
      words: [
        [38, '[健診|けんしん]', 'health check-up', 4],
        [39, '[診察|しんさつ]する', 'examine (a patient); a medical exam', 4],
        [40, '[注射|ちゅうしゃ]', 'injection, shot', 4],
        [41, '[寿命|じゅみょう]', 'life span (of a person, or a thing)', 4],
        [42, '[障害|しょうがい]', 'disability; obstacle', 4],
        [43, '[痩|や]せる', 'lose weight, get thin', 3],
        [44, 'ダイエット', 'diet (to lose weight)', 3],
        [45, '[貧|まず]しい', 'poor', 3],
        [46, '[契約書|けいやくしょ]', 'contract (the document)', 4],
      ],
      phrases: [
        { k: 6, t: '[年寄|としよ]り の [冷|ひ]や[水|みず] 。', en: 'An old person overdoing it.', note: 'Literally «an old person’s cold water»: someone doing something too hard for their age. Mr. Kamei, laughing at himself for lifting a boat alone. Say it about yourself, never to an older person.' },
        { k: 7, t: '[医者|いしゃ] の [不養生|ふようじょう] 。', en: 'The doctor who doesn’t take his own advice.', note: 'Literally «a doctor’s neglect of his own health»: someone who tells others what to do and doesn’t do it himself. Nurse Komaki, about Dr. Hamano: ten years in the ER without a single check-up.' },
      ],
      keep: { ja: '[小|ちい]さな [救急箱|きゅうきゅうばこ]', en: 'Dr. Hamano’s little first-aid kit, for a guide’s bag: plasters, a bandage, an ice bag', icon: 'herbpouch' },
      steps: [
        { who: 'mimo', t: '[日曜|にちよう] の [朝|あさ] 。 [浜野|はまの] [診療所|しんりょうじょ] の [前|まえ] に 、 [長|なが]い [列|れつ] が できて いる 。 [看板|かんばん] に は 「 [無料|むりょう] [健診|けんしん] 」 。', en: 'Sunday morning. A long queue has formed outside the Hamano Clinic. The sign says «Free check-ups».' },
        { who: 'v.herb', t: '[今日|きょう] は [町|まち] の [健診|けんしん] の [日|ひ] です 。 [昔|むかし] 、 この [町|まち] は [貧|まず]しくて 、 [病院|びょういん] に [行|い]けない [人|ひと] が [多|おお]かった 。 だから [前|まえ] の [先生|せんせい] は 、 [毎年|まいとし] 、 [無料|むりょう] で みんな を [診察|しんさつ]して いた ん です 。 その [日|ひ] を 、 [今年|ことし] から [復活|ふっかつ] させます 。', en: 'Today is the town’s check-up day. Long ago this town was poor, and many people couldn’t go to a hospital. So every year, the old doctor examined everyone for free. From this year, I’m bringing that day back.' },
        { who: 'komaki', t: 'ガイド さん は [受付|うけつけ] を お[願|ねが]い します 。 [名前|なまえ] を [聞|き]いて 、 [番号|ばんごう] の [札|ふだ] を [渡|わた]して ください 。 [入口|いりぐち] の スロープ は 、 [渚|なぎさ] さん が [作|つく]って くれました 。 [車|くるま]いす の [人|ひと] も 、 [足|あし] に [障害|しょうがい] の ある [人|ひと] も 、 これ で [入|はい]れます 。', en: 'Guide, please take the reception desk. Ask their names and hand out the number tags. Nagisa-san built the ramp at the entrance: now people in wheelchairs, and people with a disability in their legs, can get in too.' },
        { say: { en: 'The first person in the queue steps up to your desk. Greet them and ask (politely) for their name.', frame: 'おはよう ございます 。 ___ 。', model: 'おはよう ございます 。 お[名前|なまえ] を お[願|ねが]い します 。',
          want: ['[名前|なまえ]'] } },
        { who: 'umezu', t: '[先生|せんせい] 、 [聞|き]いて ください ！ [毎日|まいにち] [散歩|さんぽ] したら 、 よく [眠|ねむ]れる よう に なって 、 [二|に] キロ も [痩|や]せた ん です よ 。 もっと [痩|や]せたい から 、 ダイエット も [始|はじ]めよう か と [思|おも]って 。', en: 'Doctor, listen! Since I started walking every day, I sleep well, and I’ve lost two whole kilos. I want to lose more, so I’m thinking of starting a diet too.' },
        { who: 'v.herb', t: 'よかった 。 [散歩|さんぽ] は [続|つづ]けて ください 。 ただ 、 [無理|むり] な ダイエット は だめ です よ 。 ご[飯|はん] は [抜|ぬ]かないで 、 [野菜|やさい] を [少|すこ]し [多|おお]め に 。 [梅津|うめづ] さん は 、 [今|いま] の まま で [十分|じゅうぶん] です 。', en: 'Wonderful. Keep up the walks. But no crash diets, please. Don’t skip meals; a few more vegetables. You’re fine just as you are, Mrs. Umezu.' },
        { pick: { q: 'What does Dr. Hamano tell Mrs. Umezu?', opts: ['Keep walking, no crash diets, and don’t skip meals.', 'Stop walking and eat only once a day.', 'Start a strict diet tomorrow.'], a: 0,
          why: '無理なダイエットはだめ: no crash diets. ご飯は抜かないで: don’t skip meals. 散歩は続けて: keep walking.' } },
        { who: 'komaki', t: '[梅津|うめづ] さん 、 インフルエンザ の [予防|よぼう] [注射|ちゅうしゃ] も どうぞ 。 … はい 、 チクッ と します よ 。', en: 'Mrs. Umezu, have your flu shot too. …There, a little prick.' },
        { who: 'umezu', t: 'あら 、 もう [終|お]わり ？ [提灯|ちょうちん] を [一|ひと]つ [数|かぞ]える より [速|はや]かった わ 。', en: 'Oh my, finished already? That was quicker than counting one lantern.' },
        { who: 'v.herb', t: '[小牧|こまき] さん 、 [亀井|かめい] さん は ？ … [名簿|めいぼ] に ない 。 やっぱり 。 [五十年|ごじゅうねん] [舟|ふね] を [漕|こ]いで きた [腰|こし] が [痛|いた]い のに 、 [一度|いちど] も [診|み]せて くれない ん です 。 ガイド さん 、 [連|つ]れて [来|き]て もらえます か ？', en: 'Nurse Komaki, what about Mr. Kamei? …Not on the list. I thought so. Fifty years of rowing, a sore back, and he has never once let me look at it. Guide, could you bring him here?' },
        { go: 'v.guide', label: 'Fetch Mr. Kamei', why: 'Mr. Kamei, the old guide, isn’t on the check-up list: fifty years of rowing, a sore back, and he has never once let a doctor look at it. Go and bring him to Dr. Hamano’s clinic.' },
        { who: 'v.guide', t: '[健診|けんしん] ？ おれ は いい よ 。 [腰|こし] は [年|とし] の せい だ 。 [医者|いしゃ] に [見|み]せたら 、 すぐ 「 [手術|しゅじゅつ] 」 と [言|い]われる に [決|き]まって る 。', en: 'A check-up? I’m fine. The back’s just age. Show it to a doctor and he’ll say «operation» straight away, you can bet on it.' },
        { who: 'v.guide', t: 'それ に 、 この [腰|こし] は [古|ふる]い [舟|ふね] と [同|おな]じ だ 。 そろそろ [寿命|じゅみょう] だろう 。 はっはっは 。', en: 'Besides, this back is like an old boat. It’s near the end of its life span. Ha ha ha.' },
        { say: { en: 'Persuade Mr. Kamei: today it’s only a check-up, and nobody is going to operate.', frame: '[今日|きょう] は ___ 。', model: '[今日|きょう] は [健診|けんしん] だけ です よ 。 [手術|しゅじゅつ] は しません 。',
          want: [['[健診|けんしん]', 'だけ'], ['[手術|しゅじゅつ]', 'しません'], ['[手術|しゅじゅつ]', 'しない']] } },
        { who: 'v.guide', t: '… [健診|けんしん] だけ 、 か 。 [前|まえ] の [先生|せんせい] と は 、 [子|こ]ども の ころ から の [友|とも]だち で な 。 あいつ の [健診|けんしん] に は 、 [毎年|まいとし] [行|い]って いた ん だ 。 … [古|ふる]い [舟|ふね] も 、 [手入|てい]れ を すれば まだ [浮|う]く 。 よし 、 [行|い]こう 。', en: '…Just a check-up, huh. The old doctor and I were friends since we were kids. I went to his check-up every year. …Even an old boat still floats if you look after it. All right, let’s go.' },
        { go: 'v.herb', label: 'Back to the clinic', why: 'Mr. Kamei has agreed to a check-up. Walk him back to Dr. Hamano’s clinic.' },
        { who: 'v.herb', t: '[亀井|かめい] さん 、 よく [来|き]て くださいました 。 では 、 [診察|しんさつ]します 。 … ここ は [痛|いた]い です か ？ [前|まえ] に [曲|ま]げて ください 。 … はい 、 けっこう です 。', en: 'Mr. Kamei, thank you for coming. Now, let me examine you. …Does it hurt here? Bend forward, please. …Good, that’s fine.' },
        { who: 'v.herb', t: '[骨|ほね] で は なくて 、 [筋肉|きんにく] です ね 。 [手術|しゅじゅつ] は いりません 。 よく [聞|き]いて ください 。', en: 'It’s not the bones, it’s the muscles. No operation needed. Listen carefully.' },
        { listen: { t: '[毎朝|まいあさ] 、 ゆっくり ストレッチ を する 。 [舟|ふね] は [一人|ひとり] で [持|も]ち[上|あ]げない 。 [痛|いた]み が [続|つづ]いたら 、 レントゲン を [撮|と]る 。', en: 'Gentle stretches every morning. Never lift a boat on your own. If the pain goes on, we take an X-ray.',
          opts: ['Gentle stretches every morning, never lift a boat alone, and an X-ray if the pain goes on.', 'An operation next week, and no walking at all.', 'Lift a boat alone every day to make the back stronger.'], a: 0 } },
        { who: 'v.guide', t: '[舟|ふね] を [一人|ひとり] で … 。 [先週|せんしゅう] 、 やった な 。 [年寄|としよ]り の [冷|ひ]や[水|みず] 。 はっはっは 。', en: 'Lifting a boat alone… I did that last week. An old man overdoing it. Ha ha ha.' },
        { who: 'komaki', t: '[笑|わら]い[事|ごと] じゃ ありません 。 では 、 [契約書|けいやくしょ] です 。 「 [亀井|かめい] さん は 、 [毎年|まいとし] 、 [健診|けんしん] を [受|う]ける 」 。 ここ に サイン を お[願|ねが]い します 。', en: 'It’s no laughing matter. Now, a contract. «Mr. Kamei will have a check-up every year.» Your signature here, please.' },
        { word: 46, en: 'contract (Nurse Komaki’s, for Mr. Kamei)' },
        { who: 'v.guide', t: '[契約書|けいやくしょ] まで ある の か 。 … よし 、 サイン する 。 ただし 、 [条件|じょうけん] が ある 。 [先生|せんせい] も 、 [毎年|まいとし] 、 [自分|じぶん] の [健診|けんしん] を [受|う]ける こと 。', en: 'There’s even a contract? …All right, I’ll sign. On one condition: you get your own check-up every year too, Doctor.' },
        { who: 'komaki', t: '[医者|いしゃ] の [不養生|ふようじょう] 。 [先生|せんせい] の こと です よ 。 [救急|きゅうきゅう] に いた [十年|じゅうねん] 、 [一度|いちど] も [健診|けんしん] を [受|う]けて いない そう です ね 。', en: 'The doctor who doesn’t take his own advice: that’s you, Doctor. I hear you didn’t have a single check-up in ten years in the ER.' },
        { gram: 'koto_ni_suru', say: { en: 'Both of them sign. Read the decision out for the record: the two of them have decided to have a check-up every year (〜ことにする).', frame: '[二人|ふたり] は 、 ___ 。', model: '[二人|ふたり] は 、 [毎年|まいとし] [健診|けんしん] を [受|う]ける こと に しました 。',
          want: ['こと に し', 'こと に する'] } },
        { who: 'v.herb', t: '… [負|ま]けました 。 サイン します 。', en: '…I give up. I’ll sign.' },
        { who: 'mimo', t: '[夕方|ゆうがた] 。 [最後|さいご] の [札|ふだ] は [四十二番|よんじゅうにばん] 。 [今日|きょう] 、 [四十二人|よんじゅうににん] が [健診|けんしん] を [受|う]けた 。', en: 'Evening. The last number tag is forty-two. Forty-two people had a check-up today.' },
        { who: 'v.herb', t: '[来年|らいねん] も 、 [再来年|さらいねん] も 、 この [日|ひ] を [続|つづ]けます 。 ガイド さん 、 これ を どうぞ 。 [小|ちい]さな [救急箱|きゅうきゅうばこ] です 。 [絆創膏|ばんそうこう] と [包帯|ほうたい] と 、 [氷|こおり] の [袋|ふくろ] 。 [町|まち] を [案内|あんない] する [人|ひと] に は 、 [役|やく] に [立|た]つ でしょう 。', en: 'Next year, and the year after, we’ll keep this day going. Guide, this is for you: a little first-aid kit. Plasters, a bandage, and an ice bag. Useful for someone who shows people round the town.' },
        { say: { en: 'Give Dr. Hamano a taste of his own medicine (politely): tonight, he should go to bed early too.', frame: '[先生|せんせい] も 、 ___ 。', model: '[先生|せんせい] も 、 [今夜|こんや] は [早|はや]く [寝|ね]て ください 。',
          want: [['[早|はや]く', '[寝|ね]'], '[休|やす]んで'] } },
        { who: 'v.herb', t: '… はい 。 [今夜|こんや] は [早|はや]く [寝|ね]ます 。 … たぶん 。', en: '…Yes. Tonight I’ll go to bed early. …Probably.' },
        { who: 'komaki', t: '「 たぶん 」 も 、 カルテ に [書|か]いて おきます ね 。', en: 'I’ll write «probably» in the record too.' },
      ],
    },
  ],
});
