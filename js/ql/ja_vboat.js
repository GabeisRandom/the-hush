'use strict';
// Nagisa-san's quest line (ja games only; DESIGN.md §21.35 wave 4, W-B2, Vespera part 2; the story bible is catchup/vespera_bible.md
// §10). The data format is in js/qline.js's header; check it with QLINE._.check('ja'). Nagisa (渚さん, host v.boat): about 40, the
// boatwright (船大工) at the far end of the craft street (職人通り): strong, blunt, laughs loudly, never rests; rolled-up sleeves, a
// headscarf, a pencil behind her ear. She is polite with you (です / ます, but short and blunt), and calls you 助っ人さん (helper).
// Nobody genders the player.
// Kept for the other lines (⚑), told the same way as zh.vboat: her father came to Vespera young, for work (出稼ぎ, from a mountain
// village), and built boats here for forty years; when the river dropped seven years ago he went back to his village, and phones
// her to fuss (ch3). ⚑ The sprain (ch2; ja.vherb ch2, gate 'v.sprain', is his follow-up visit the next evening): one rainy evening (the forecast said rain) she carries a
// plank down the wet slipway, slips and twists her LEFT ankle; the plank goes in the canal and she nearly goes in after it. You fetch
// Dr. Hamano (v.herb): swollen, a sprain, nothing broken (she can move her toes); rest three days, ice wrapped in a towel (never on
// the bare skin) fifteen minutes at a time, a bandage, the foot up, and no hot bath for the first two days (her father's cure is a
// hot soak). If it isn't better in a few days, an X-ray. She hates resting; he'll come back the next evening. ⚑ She builds the carp
// float that carries the little carp onto the water stage (ch4) and launches it (ch5). Keepsake: a little wooden carp she carved
// while her ankle rested ('woodcarp').
// Cast: 樫村さん (Mr. Kashimura, the timber boat), 渚さん の お父さん (her father, on the phone).
// Chapter 1 «船大工 の 工房»: the half-built boat nobody ordered («for the river, for the day the water comes back»), her father's
// motto over the door (油断大敵), lifting with the knees, not the back (〜ないで), twenty cedar boards at the craft street's pier
// (craft.pier), prices up and the usual account, an egret that's best friends with her plastic owl, and your first splinter.
QLINE.add({
  id: 'ja.vboat', lang: 'ja', host: 'v.boat',
  title: '[渚|なぎさ] さん の [船|ふね] [工房|こうぼう]', en: 'Nagisa-san’s Boatyard',
  cast: {
    kashimura: { ja: '[樫村|かしむら] さん', en: 'Mr. Kashimura' },
    dad: { ja: '[渚|なぎさ] さん の お[父|とう]さん', en: 'Nagisa-san’s father' },
  },
  chapters: [
    {
      n: 1, gate: 'v.craft', title: '[船大工|ふなだいく] の [工房|こうぼう]', en: 'The boatyard',
      words: [
        [1, '[腕|うで]', 'arm; skill (腕がいい: skilled)', 3],
        [2, 'まるで', 'just like (まるで魚みたい: just like a fish)', 3],
        [3, 'ちゃんと', 'properly', 3],
        [4, 'さて', 'right then, now (changing the subject)', 3],
        [5, '[移|うつ]す', 'move (something somewhere)', 3],
        [6, '[膝|ひざ]', 'knee', 3],
        [7, 'けっこう', 'quite, fairly', 3],
        [8, 'どれ', 'which one (どれも: every one)', 1],
        [9, '[値上|ねあ]がり', 'price rise (値上がりする: go up in price)', 4],
        [10, '[口座|こうざ]', '(bank) account', 4],
      ],
      phrases: [
        { k: 1, t: '[油断大敵|ゆだんたいてき] 。', en: 'Carelessness is the greatest enemy.', note: 'Letting your guard down is the worst danger there is. Nagisa-san’s father painted it over the boatyard’s door.' },
      ],
      steps: [
        { who: 'v.boat', t: 'ちょっと ！ スロープ に [立|た]たないで ！ [木材|もくざい] が [危|あぶ]ない です よ ！ … あはは 、 あなた が [亀井|かめい] さん の [新|あたら]しい ガイド さん ？ [渚|なぎさ] です 。', en: 'Hey! Don’t stand on the slipway! Mind the timber! …Ahaha, so you’re Mr. Kamei’s new guide? I’m Nagisa.' },
        { who: 'v.boat', t: '[腕|うで] が [二本|にほん] あって 、 [腰|こし] も [大丈夫|だいじょうぶ] ？ よし 、 [今日|きょう] から あなた は わたし の [助|すけ]っ[人|と] さん です ！', en: 'Two arms, and your back’s all right? Good: from today, you’re my helper!' },
        { who: 'v.boat', t: '[見|み]て 、 これ が わたし の [船|ふね] です 。 [船底|ふなぞこ] は できて います 。 [横|よこ] の [板|いた] は まだ です 。 この [形|かたち] 、 まるで [魚|さかな] みたい でしょう ？', en: 'Look: this is my boat. The bottom’s done; the side planks aren’t on yet. This shape: just like a fish, isn’t it?' },
        { say: { en: 'Ask Nagisa-san (politely) who she’s building the boat for.', frame: 'この [船|ふね] は ___ ？', model: 'この [船|ふね] は [誰|だれ] の ため に [作|つく]って いる ん です か ？',
          want: ['[誰|だれ]', 'どなた'] } },
        { who: 'v.boat', t: '[誰|だれ] の ため ？ [注文|ちゅうもん] は ありません 。 [七年|ななねん] [前|まえ] に [川|かわ] の [水|みず] が [減|へ]って から 、 [新|あたら]しい [船|ふね] を [頼|たの]む [人|ひと] は いない ん です 。 これ は [川|かわ] の ため 。 [水|みず] が [戻|もど]る [日|ひ] の ため です 。', en: 'Who for? Nobody ordered it. Since the river dropped seven years ago, nobody asks for a new boat. This one’s for the river: for the day the water comes back.' },
        { who: 'v.boat', t: 'あはは 、 [船大工|ふなだいく] が [詩人|しじん] みたい な こと [言|い]って ！ [父|ちち] は ここ で [四十年|よんじゅうねん] 、 [船|ふね] を [作|つく]りました 。 [入口|いりぐち] の [上|うえ] の [字|じ] 、 [父|ちち] が [書|か]いた ん です 。 「 [油断大敵|ゆだんたいてき] 」 。', en: 'Ahaha, a boatbuilder talking like a poet! My father built boats here for forty years. The words over the door, he wrote them: “Carelessness is the greatest enemy.”' },
        { pick: { q: 'Her father’s motto over the door: 「[油断大敵|ゆだんたいてき]」. What does it tell you?', opts: ['Never get careless: carelessness is your worst enemy.', 'Work fast and never stop.', 'A good boat needs no looking after.'], a: 0,
          why: '油断: carelessness, letting your guard down. 大敵: a great enemy. Stay careful.' } },
        { who: 'v.boat', t: 'そう 、 [何|なに] を する とき も 、 ちゃんと [気|き] を つけて 。 [木|き] を ちゃんと [見|み]ない と [船|ふね] が [水漏|みずも]れ します 。 [自分|じぶん] を ちゃんと [見|み]ない と 、 [浜野|はまの] [先生|せんせい] の ところ [行|い]き です ！', en: 'Right: whatever you do, take proper care. Don’t look properly at the wood, and the boat leaks. Don’t look properly after yourself, and it’s off to Dr. Hamano!' },
        { who: 'v.boat', t: 'さて 、 [今日|きょう] は [新|あたら]しい [板|いた] が [届|とど]きます 。 [樫村|かしむら] さん の [船|ふね] が 、 [職人|しょくにん] [通|どお]り の [船着|ふなつ]き[場|ば] に [来|き]ます 。 [板|いた] を ここ に [移|うつ]して ください 。', en: 'Right then: new planks arrive today. Mr. Kashimura’s boat is coming to the craft street’s pier. Please move the planks over here.' },
        { who: 'v.boat', t: 'でも [先|さき] に [聞|き]いて 。 [重|おも]い もの を [持|も]つ とき は 、 [腰|こし] を [使|つか]わないで 、 [膝|ひざ] を [使|つか]います 。 まず しゃがんで 、 [背中|せなか] は まっすぐ 、 [荷物|にもつ] は [体|からだ] の [近|ちか]く 。 それ から [足|あし] で [立|た]つ ！', en: 'But listen first. When you lift something heavy, you don’t use your back: you use your knees. First squat down, back straight, the load close to your body. Then stand up with your legs!' },
        { gram: 'naide', say: { en: 'Say her rule back to Nagisa-san: heavy things, you lift with your knees, without using your back.', frame: '[重|おも]い もの は 、 ___ 。', model: '[重|おも]い もの は 、 [腰|こし] を [使|つか]わないで 、 [膝|ひざ] で [持|も]ち[上|あ]げます 。',
          want: [['[使|つか]わないで', '[膝|ひざ]'], ['[使|つか]わずに', '[膝|ひざ]']], no: [{ has: ['[膝|ひざ] を [使|つか]わないで'], tip: 'The other way round: 腰を使わないで、膝で. The knees do the lifting, never the back.' }] } },
        { who: 'v.boat', t: 'そう ！ そう やって [持|も]てば 、 [八十|はちじゅう] に なって も [腰|こし] は [痛|いた]く なりません 。 さあ 、 [行|い]って らっしゃい ！ [板|いた] は [自分|じぶん] で [歩|ある]いて きません よ 。', en: 'That’s it! Lift like that, and your back won’t hurt even when you’re eighty. Off you go! The planks won’t walk here by themselves.' },
        { go: { spot: 'craft.pier', label: 'Mr. Kashimura’s timber boat' }, label: 'Planks for Nagisa-san', why: 'Nagisa-san’s new planks have come by boat. Meet Mr. Kashimura at the craft street’s pier, sign for them, and move them to the boatyard (knees, not back!).' },
        { who: 'kashimura', t: '[渚|なぎさ] さん の [助|すけ]っ[人|と] ？ はい 、 ここ の [板|いた] は どれ も [渚|なぎさ] さん の です 。 [川|かわ] が [浅|あさ]くて 、 ここ まで [来|く]る の も けっこう [大変|たいへん] でした よ 。', en: 'Nagisa-san’s helper? Right, every one of these planks is hers. The river’s so shallow that getting here was quite a job.' },
        { say: { en: 'Ask Mr. Kashimura (politely) which ones are the long boards.', frame: '[長|なが]い [板|いた] は ___ ？', model: '[長|なが]い [板|いた] は どれ です か ？',
          want: ['どれ'] } },
        { listen: { t: '[杉|すぎ] の [板|いた] 、 [全部|ぜんぶ] で [二十枚|にじゅうまい] 。 [長|なが]い の が [十二枚|じゅうにまい] 、 [短|みじか]い の が [八枚|はちまい] です 。', en: 'Cedar boards, twenty in all: twelve long ones and eight short ones.',
          opts: ['20 boards: 12 long and 8 short', '12 boards: 2 long and 10 short', '28 boards, all of them long'], a: 0 } },
        { who: 'kashimura', t: 'それ から 、 [最近|さいきん] [木材|もくざい] が けっこう [値上|ねあ]がり して いて ね … [代金|だいきん] は いつも の [口座|こうざ] に [振|ふ]り[込|こ]んで くださいって 、 [渚|なぎさ] さん に [伝|つた]えて 。 はい 、 ここ に サイン を 。', en: 'And timber’s gone up quite a bit lately… Tell Nagisa-san to pay into the usual account, would you. Right, sign here.' },
        { word: 10, en: '(bank) account (where the money for the planks goes)' },
        { who: 'kashimura', t: 'あ 、 また あの [白鷺|しらさぎ] ！ [毎日|まいにち] [板|いた] の [上|うえ] に [立|た]って いる ん です 。 [渚|なぎさ] さん が [鳥|とり] よけ に プラスチック の フクロウ を [置|お]いた けど … [今|いま] は [白鷺|しらさぎ] と フクロウ 、 [仲良|なかよ]し です よ 。', en: 'Oh, that egret again! It stands on the planks every day. Nagisa-san put out a plastic owl to scare off birds, but… now the egret and the owl are best friends.' },
        { go: 'v.boat', label: 'Carry the planks to Nagisa-san', why: 'Carry the planks back to Nagisa-san’s boatyard at the end of the craft street. Knees, not back!' },
        { who: 'v.boat', t: 'お[帰|かえ]り なさい ！ [二十枚|にじゅうまい] 、 [一枚|いちまい] も [足|た]りなく ない 。 どう やって [運|はこ]びました ？ [腰|こし] は [大丈夫|だいじょうぶ] ？', en: 'Welcome back! Twenty boards, not one missing. How did you carry them? How’s your back?' },
        { say: { en: 'Tell Nagisa-san how you did it: you squatted down and lifted with your knees.', frame: '___ 。', model: 'しゃがんで 、 [膝|ひざ] を [使|つか]って [持|も]ち[上|あ]げました 。',
          want: ['[膝|ひざ]'] } },
        { who: 'v.boat', t: 'よし ！ … あれ 、 その [指|ゆび] 、 どう した ん です か ？ [見|み]せて 。 … とげ が [刺|さ]さって 、 [血|ち] が [少|すこ]し [出|で]て います ね 。 [動|うご]かないで 。 … はい 、 [抜|ぬ]けた ！ きれい な [水|みず] で [洗|あら]って 。', en: 'Good! …Hey, what happened to your finger? Let me see. …A splinter’s gone in, and it’s bleeding a little. Hold still. …There, it’s out! Wash it in clean water.' },
        { who: 'v.boat', t: 'あはは 、 [工房|こうぼう] で [初|はじ]めて の [血|ち] ！ これ で あなた も [船大工|ふなだいく] の [仲間|なかま] です 。 … あ 、 また あの [白鷺|しらさぎ] ！ わたし の [船|ふね] に [乗|の]って る ！ その [竹|たけ] の [竿|さお] 、 [取|と]って ！', en: 'Ahaha, your first blood at the workshop! Now you’re one of us boatbuilders. …Oh, that egret again! It’s standing on my boat! Hand me that bamboo pole!' },
        { who: 'v.boat', t: 'しっ ！ しっ ！ … あーあ 、 また フクロウ の [隣|となり] に [行|い]っちゃった 。 あはは は ！ もう いい です 。 [明日|あした] は [横|よこ] の [板|いた] を [付|つ]けます 。 [持|も]つ とき は [膝|ひざ] 、 [何|なん] でも ちゃんと 。 [油断大敵|ゆだんたいてき] ！', en: 'Shoo! Shoo! …Oh no, it’s gone and stood next to the owl again. Ahahaha! Never mind. Tomorrow we put the side planks on. Lift with your knees, do everything properly. Carelessness is the greatest enemy!' },
      ],
    },
    // ---------------------------------------------------------------- 2 «ねんざ»: ⚑ the sprain (the same evening as ja.vherb ch2's
    // «yesterday»). The forecast said rain, the sides are three planks short, and she works on in the rain. She slips on the wet
    // slipway, the plank goes in the canal, and she nearly goes in after it. Her left ankle (〜てしまう); her father's cure is an hour's
    // hot soak. You run for Dr. Hamano (v.herb) and bring him back: «どう なさいました？», a dull ache, a sprain, not broken; rest three
    // days (her duty), ice in a towel never on the bare skin, fifteen minutes at a time, a bandage, the foot up, no hot water for two
    // days, an X-ray if it isn't better. Even monkeys fall from trees. You comfort her, and she makes you her feet.
    {
      n: 2, gate: 'v.craft', title: 'ねんざ', en: 'The sprain',
      words: [
        [11, '[余計|よけい]', 'needless, extra (余計な心配: needless worry)', 4],
        [12, '[心臓|しんぞう]', 'heart (the organ)', 4],
        [13, 'くださいます', 'kindly does (for me, us): 来てくださいます, comes for us', 3],
        [14, 'なさる', 'do (honorific): どうなさいました? What seems to be the matter?', 4],
        [15, '[呼吸|こきゅう]する', 'breathe', 4],
        [16, '[鈍|にぶ]い', 'dull (鈍い痛み: a dull ache)', 4],
        [17, '[皮膚|ひふ]', 'skin', 4],
        [18, '[一旦|いったん]', 'for now (一旦やめる: stop for now)', 3],
        [19, '[義務|ぎむ]', 'duty', 4],
      ],
      phrases: [
        { k: 2, t: '[猿|さる] も [木|き] から [落|お]ちる 。', en: 'Even monkeys fall from trees.', note: 'Even an expert slips sometimes. Said kindly, when someone very good at a thing makes a mistake (Dr. Hamano, about Nagisa-san’s twenty years on that slipway).' },
      ],
      steps: [
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [来|き]た ！ [天気|てんき] [予報|よほう] で は 、 [今夜|こんや] は [雨|あめ] です って 。 [降|ふ]る なら [降|ふ]れ ！ [横|よこ] の [板|いた] が まだ [三枚|さんまい] [足|た]りない 。 [今日中|きょうじゅう] に [付|つ]けます よ 。', en: 'Helper, you’re here! The weather forecast says rain tonight. Let it rain! The sides are still three planks short. They’re going on today.' },
        { who: 'mimo', t: 'もう [降|ふ]って きた … [渚|なぎさ] さん 、 [雨|あめ] の [中|なか] で [板|いた] を [運|はこ]んで る 。 スロープ が [濡|ぬ]れて 、 つるつる だ よ 。', en: 'It’s started already… Nagisa-san is carrying planks out in the rain. The slipway’s wet and slippery.' },
        { say: { en: 'Call out to Nagisa-san: be careful, the slipway is slippery in the rain!', frame: '[渚|なぎさ] さん 、 ___ ！', model: '[渚|なぎさ] さん 、 [気|き] を つけて ください 、 スロープ が [滑|すべ]ります よ ！',
          want: ['[気|き] を つけて', '[危|あぶ]ない', '[滑|すべ]ります', '[滑|すべ]る', 'ゆっくり'] } },
        { who: 'v.boat', t: '[大丈夫|だいじょうぶ] 、 [大丈夫|だいじょうぶ] 。 この スロープ は [二十年|にじゅうねん] [歩|ある]いて います から 。 [余計|よけい] な [心配|しんぱい] は いりません … きゃっ ！', en: 'It’s fine, it’s fine. I’ve walked this slipway for twenty years. No need for needless worry… Aah!' },
        { who: 'mimo', t: '[滑|すべ]った ！ [板|いた] が [川|かわ] に [落|お]ちて 、 [渚|なぎさ] さん も [落|お]ちる ところ だった ！ [心臓|しんぞう] が [止|と]まる か と [思|おも]った …', en: 'She slipped! The plank fell in the canal, and Nagisa-san nearly went in after it! I thought my heart would stop…' },
        { who: 'v.boat', t: '[平気|へいき] 、 [平気|へいき] ！ ぜんぜん [痛|いた]く ない です 。 … いたた … [左|ひだり] の [足首|あしくび] 、 ちょっと ひねって しまいました 。 [立|た]てば [治|なお]ります … いたっ ！', en: 'I’m fine, I’m fine! Doesn’t hurt one bit. …Ow, ow… I’ve gone and twisted my left ankle a little. I’ll stand up and it’ll be fine… Ouch!' },
        { say: { en: 'Stop her: tell Nagisa-san not to stand up. She should sit down and keep still.', frame: '___ ！', model: '[立|た]たないで ください ！ [座|すわ]って 、 [動|うご]かないで ください 。',
          want: ['[立|た]たないで', '[座|すわ]って', '[動|うご]かないで'] } },
        { who: 'v.boat', t: 'はい 、 はい 。 [座|すわ]ります 。 [正直|しょうじき] に [言|い]う と … ちょっと [痛|いた]い です 。 でも 、 [父|ちち] の やり[方|かた] が あります 。 [熱|あつ]い お[湯|ゆ] に [一時間|いちじかん] [足|あし] を つける ！ ちょっと [待|ま]って 、 お[湯|ゆ] を [沸|わ]かして きます …', en: 'Yes, yes. I’m sitting. To be honest… it does hurt a bit. But my father has a cure: soak the foot in hot water for an hour! Hang on, I’ll go and boil some water…' },
        { say: { en: 'Stop her again! You’re not sure hot water is right: she stays sitting, and you’ll go and get Dr. Hamano.', frame: '[座|すわ]って いて ください 。 ___ 。', model: '[座|すわ]って いて ください 。 [浜野|はまの] [先生|せんせい] を [呼|よ]んで きます 。',
          want: [['[先生|せんせい]', '[呼|よ]ん'], ['[先生|せんせい]', '[連|つ]れて'], ['[医者|いしゃ]', '[呼|よ]ん'], ['[医者|いしゃ]', '[連|つ]れて']] } },
        { who: 'v.boat', t: '[先生|せんせい] ？ こんな こと で ？ … まあ 、 [浜野|はまの] [先生|せんせい] は いつ でも [来|き]て くださいます けど 。 わかりました 、 [行|い]って ください 。 [逃|に]げません から 。', en: 'The doctor? For something like this? …Well, Dr. Hamano always comes when you need him. All right, go. I won’t run off.' },
        { go: 'v.herb', label: 'Fetch Dr. Hamano', why: 'Nagisa-san slipped on the wet slipway and twisted her left ankle. Run to Dr. Hamano’s clinic on the craft street and bring him to the boatyard.' },
        { who: 'v.herb', t: 'こんばんは 。 どう なさいました ？ … [落|お]ち[着|つ]いて 、 ゆっくり [呼吸|こきゅう]して ください 。 [誰|だれ] が 、 どう しました ？', en: 'Good evening. What seems to be the matter? …Calm down, and breathe slowly. Who is it, and what happened?' },
        { gram: 'te_shimau', say: { en: 'Tell Dr. Hamano what happened: Nagisa-san slipped on the slipway and (sadly) twisted her ankle (〜てしまう).', frame: '[渚|なぎさ] さん が スロープ で [滑|すべ]って 、 ___ 。', model: '[渚|なぎさ] さん が スロープ で [滑|すべ]って 、 [足首|あしくび] を ひねって しまいました 。',
          want: ['しまいました', 'しまった', 'ひねっちゃった', 'ひねっちゃいました'], no: [{ has: ['ひねりました'], tip: 'Say it with 〜てしまう: ひねってしまいました (it happened, and it’s a pity).' }] } },
        { who: 'v.herb', t: 'スロープ で ？ [雨|あめ] の [中|なか] で ？ … やっぱり 。 [足首|あしくび] です ね 。 [氷|こおり] と [包帯|ほうたい] を [持|も]って [行|い]きましょう 。', en: 'On the slipway? In the rain? …I thought as much. The ankle, then. I’ll bring ice and a bandage. Let’s go.' },
        { word: 15, en: 'breathe (slowly, to calm down)' },
        { go: 'v.boat', label: 'Back to the boatyard with Dr. Hamano', why: 'Bring Dr. Hamano to Nagisa-san at the boatyard. She promised not to run off.' },
        { who: 'v.herb', t: '[渚|なぎさ] さん 、 [片足|かたあし] で [跳|と]んで [仕事|しごと] です か ？ [座|すわ]って 、 [足|あし] を [見|み]せて ください 。 … ここ は [痛|いた]い ？ [指|ゆび] を [動|うご]かして 。 … [痛|いた]み は [鋭|するど]い です か 、 [鈍|にぶ]い です か ？', en: 'Nagisa-san, hopping about on one foot, working? Sit down and show me the foot. …Does it hurt here? Wiggle your toes. …Is the pain sharp, or dull?' },
        { who: 'v.boat', t: '[鈍|にぶ]い [痛|いた]み です 。 ほら 、 [大|たい]した こと ない でしょう ？ わたし は まだ [若|わか]い し 、 [明日|あした] に は [治|なお]ります 。 [父|ちち] の やり[方|かた] で 、 [熱|あつ]い お[湯|ゆ] に …', en: 'A dull ache. See, it’s nothing much, right? I’m still young: it’ll be better by tomorrow. My father’s way, a good hot soak…' },
        { who: 'v.herb', t: '[腫|は]れて います が 、 [骨|ほね] は [大丈夫|だいじょうぶ] でしょう 。 ねんざ です 。 [最初|さいしょ] の [二日|ふつか] は 、 お[風呂|ふろ] も [熱|あつ]い お[湯|ゆ] も だめ 。 [氷|こおり] は [皮膚|ひふ] に [直接|ちょくせつ] [当|あ]てないで 、 タオル で [包|つつ]んで 、 [一回|いっかい] [十五分|じゅうごふん] 。 [包帯|ほうたい] を [巻|ま]いて 、 [足|あし] は [高|たか]く 。', en: 'It’s swollen, but the bone should be fine: it’s a sprain. For the first two days, no bath and no hot water. Don’t put the ice straight on the skin: wrap it in a towel, fifteen minutes at a time. A bandage, and the foot up high.' },
        { listen: { t: '[三日|みっか] [休|やす]んで 、 [氷|こおり] で [冷|ひ]やして 、 [包帯|ほうたい] を [巻|ま]いて 、 [足|あし] は [高|たか]く 。 [最初|さいしょ] の [二日|ふつか] は 、 [熱|あつ]い お[湯|ゆ] は だめ です 。', en: 'Rest three days, cool it with ice, a bandage, the foot up. No hot water for the first two days.',
          opts: ['Rest 3 days, ice, a bandage, foot up; no hot water at first.', 'A hot soak tonight, then back to work tomorrow.', 'Walk on it for 3 days to keep it moving.'], a: 0 } },
        { who: 'v.boat', t: '[三日|みっか] ？ [無理|むり] です ！ [竜門|りゅうもん] まつり が もう すぐ な ん です よ ！ [休|やす]む の は 、 [働|はたら]く より [疲|つか]れます ！', en: 'Three days? Impossible! The Dragon Gate Festival is nearly here! Resting is more tiring than working!' },
        { who: 'v.herb', t: '[猿|さる] も [木|き] から [落|お]ちる 。 [名人|めいじん] でも [滑|すべ]ります 。 [一旦|いったん] 、 [仕事|しごと] は やめましょう 。 [三日|みっか] [休|やす]む の は 、 あなた の [義務|ぎむ] です 。 [数日|すうじつ] で よく ならなければ 、 レントゲン を [撮|と]ります 。 [明日|あした] の [夜|よる] 、 また [見|み]に [来|き]ます 。 [今夜|こんや] は [早|はや]く [寝|ね]て ください ね 。', en: 'Even monkeys fall from trees: even an expert slips. Stop work for now. Resting three days is your duty. If it isn’t better in a few days, we’ll take an X-ray. I’ll come back tomorrow evening to look at it. And go to bed early tonight.' },
        { who: 'mimo', t: '[渚|なぎさ] さん の [顔|かお] 、 [雨|あめ] の [空|そら] より [暗|くら]い … [助|すけ]っ[人|と] さん 、 [慰|なぐさ]めて あげて 。', en: 'Nagisa-san’s face is darker than the rainy sky… Helper, go on, comfort her a bit.' },
        { say: { en: 'Comfort Nagisa-san: it’s only three days, and you’ll do the carrying for her.', frame: 'たった ___ 。', model: 'たった [三日|みっか] です よ 。 [運|はこ]ぶ の は わたし が やります 。',
          want: [['[三日|みっか]', 'わたし が'], ['[三日|みっか]', '[運|はこ]'], ['[三日|みっか]', '[手伝|てつだ]']] } },
        { who: 'v.boat', t: 'ふん 、 [慰|なぐさ]める の が [上手|じょうず] です ね 。 わかりました 、 [三日|みっか] 。 [足|あし] より 、 [船|ふね] が [心配|しんぱい] な ん です 。 [助|すけ]っ[人|と] さん 、 [今日|きょう] から あなた が わたし の [足|あし] です ！', en: 'Hmph, you’re good at comforting people. Fine: three days. It’s not my foot I’m worried about, it’s my boat. Helper, from today, you’re my feet!' },
        { who: 'mimo', t: 'こうして [渚|なぎさ] さん は [木|き] の [箱|はこ] に [座|すわ]って 、 [左足|ひだりあし] を [高|たか]く [上|あ]げて 、 あなた に [指示|しじ] を [出|だ]し [始|はじ]めた 。 [自分|じぶん] で やる より [疲|つか]れる … でも 、 けっこう [楽|たの]しい ！', en: 'And so Nagisa-san sat on a crate, her left foot up high, and started telling you what to do. It’s more tiring than doing it yourself… but it’s quite fun!' },
        { who: 'v.boat', t: '[左|ひだり] の [板|いた] ！ ちがう 、 もっと [左|ひだり] ！ … あはは は 、 こういう [休|やす]み [方|かた] も 、 [悪|わる]く ない です ね ！', en: 'The plank on the left! No, further left! …Ahahaha, resting like this isn’t so bad after all!' },
      ],
    },
    // ---------------------------------------------------------------- 3 «かんな»: a few days on, her ankle is fine and she works as
    // normal, but nothing heavy, so you learn the plane: sharpen the blade first (段取り八分), posture (feet apart, back straight, chest
    // out, neck straight, the whole body pushes, なぜなら…), shavings everywhere, sweat, sore muscles, sanding dust (a mask for Mimo).
    // Her father phones to fuss. ⚑ He came to Vespera at seventeen from a mountain village to work (出稼ぎ), on the one train a day: no
    // degree, no school, but good hands, forty years of boats; strict with her, and he'd scold with three nails between his lips.
    // Errand: Tatsu-san (v.ferry) lends the oar her father made thirty years ago (it hung on his veranda); he couldn't swim when he
    // came (〜ようになる). Back: measuring the oar, the pencil in her mouth like her father, the egret on the oar, a throat sweet and a
    // pickled-plum rice ball, sore muscles.
    {
      n: 3, gate: 'v.craft', title: 'かんな', en: 'The plane',
      words: [
        [20, 'なぜなら', 'because (なぜなら…からです)', 3],
        [21, '[筋肉|きんにく]', 'muscle', 4],
        [22, '[汗|あせ]', 'sweat (汗が出る: break a sweat)', 3],
        [23, '[喉|のど]', 'throat', 3],
        [24, '[肺|はい]', 'lung', 4],
        [25, '[学位|がくい]', '(university) degree', 4],
        [26, 'スクール', 'school (a loanword: a driving school, a swimming school…)', 3],
        [27, '[厳|きび]しい', 'strict', 3],
        [28, '[唇|くちびる]', 'lips', 4],
        [29, '[眉|まゆ]', 'eyebrow', 4],
        [30, '[具|ぐ]', 'filling (おにぎりの具: what’s inside a rice ball)', 3],
      ],
      phrases: [
        { k: 3, t: '[段取|だんど]り [八分|はちぶ] 、 [仕事|しごと] [二分|にぶ] 。', en: 'Preparation is eight tenths of the job; the work is two.', note: 'A craftsman’s saying: get your tools and your plan ready, and the job almost does itself. Nagisa-san’s father said it before every job.' },
      ],
      steps: [
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 おはよう ！ [見|み]て 、 [足|あし] は もう [治|なお]りました ！ [浜野|はまの] [先生|せんせい] が 、 [普通|ふつう] に [仕事|しごと] して いい って 。 ただ 、 [重|おも]い もの は まだ だめ 。 だから [今日|きょう] は 、 あなた が かんな を かけます ！', en: 'Morning, helper! Look: my foot’s healed! Dr. Hamano says I can work as normal, just nothing heavy yet. So today, you’re the one planing!' },
        { who: 'v.boat', t: 'これ は [父|ちち] の かんな です 。 でも 、 [慌|あわ]てないで 。 まず [刃|は] を [研|と]ぎます 。 [段取|だんど]り [八分|はちぶ] 、 [仕事|しごと] [二分|にぶ] 。 [父|ちち] の [口癖|くちぐせ] です 。', en: 'This is my father’s plane. But don’t rush. First we sharpen the blade. Preparation is eight tenths of the job, the work just two. My father always said that.' },
        { who: 'v.boat', t: 'よく [見|み]て 。 [足|あし] を [開|ひら]いて 、 [背中|せなか] は まっすぐ 、 [胸|むね] を [張|は]って 、 [首|くび] は [曲|ま]げない 。 [腕|うで] だけ で [押|お]す ん じゃ なくて 、 [体|からだ] [全体|ぜんたい] で [押|お]す 。 なぜなら 、 [腕|うで] だけ だ と すぐ [疲|つか]れる から です 。', en: 'Watch carefully. Feet apart, back straight, chest out, neck not bent. You don’t push with just your arms: you push with your whole body. Because with just your arms, you tire right away.' },
        { pick: { q: 'Which posture does Nagisa-san want for planing?', opts: ['[背中|せなか] は まっすぐ 、 [胸|むね] を [張|は]って 、 [体|からだ] [全体|ぜんたい] で [押|お]す 。', '[背中|せなか] を [丸|まる]めて 、 [首|くび] を [曲|ま]げて [押|お]す 。', '[足|あし] を そろえて 、 [腕|うで] だけ で [押|お]す 。'], a: 0,
          why: '背中はまっすぐ、胸を張って、体全体で: back straight, chest out, and the whole body pushes, not just the arms.' } },
        { who: 'v.boat', t: 'そう ！ [押|お]して … いい です ね ！ ほら 、 かんな くず が いっぱい 。 かんな は [腕|うで] と [背中|せなか] と [足|あし] の [筋肉|きんにく] を [使|つか]います 。 [汗|あせ] が [出|で]て きた でしょう ？ [明日|あした] は [体中|からだじゅう] が [痛|いた]く なります よ 、 あはは ！', en: 'That’s it! Push… good! Look, shavings everywhere. Planing uses the muscles of your arms, your back and your legs. You’ve worked up a sweat, haven’t you? Tomorrow you’ll ache all over, ahaha!' },
        { who: 'v.boat', t: 'かんな の [後|あと] は 、 [紙|かみ] やすり です 。 やすり を かける と [木|き] の [粉|こな] が [飛|と]んで 、 [喉|のど] や [肺|はい] に [入|はい]ります 。 [体|からだ] に [悪|わる]い です よ 。', en: 'After the plane comes the sandpaper. Sanding sends wood dust flying, and it gets into your throat and lungs. That’s bad for you.' },
        { who: 'mimo', t: 'ゴホッ ！ ゴホゴホ ！ [喉|のど] が … [粉|こな] だらけ …', en: 'Kaff! Kaff kaff! My throat… it’s all dust…' },
        { say: { en: 'Mimo is coughing in the dust. Tell it to put on a mask, quick: the dust is bad for the lungs.', frame: '[早|はや]く ___ ！', model: '[早|はや]く マスク を して ！ [粉|こな] は [肺|はい] に [悪|わる]い よ 。',
          want: ['マスク', '[肺|はい]'] } },
        { who: 'v.boat', t: 'あはは 、 はい 、 [小|ちい]さい マスク 。 … あ 、 [電話|でんわ] 。 [父|ちち] です 。 もしもし 、 お[父|とう]さん ？ [足|あし] は もう [治|なお]った って ！ … ううん 、 [重|おも]い もの は [持|も]って ない 。 [助|すけ]っ[人|と] さん が やって る の 。', en: 'Ahaha, here, a little mask. …Oh, the phone. It’s my father. Hello, Dad? I told you, the foot’s healed! …No, I’m not lifting anything heavy. The helper’s doing it.' },
        { who: 'dad', t: '[助|すけ]っ[人|と] さん に [代|か]わって ！ … もしもし 、 [助|すけ]っ[人|と] さん ？ かんな を かける とき は 、 [首|くび] を [曲|ま]げない ！ それ から 、 [娘|むすめ] が [働|はたら]き すぎない よう に 、 [見|み]て いて ください ね ！', en: 'Put the helper on! …Hello, helper? When you plane, don’t bend your neck! And keep an eye on my daughter for me, so she doesn’t overdo it!' },
        { say: { en: 'Reassure her father (politely): don’t worry, you’re keeping an eye on her.', frame: '___ 。', model: '[心配|しんぱい] しないで ください 。 ちゃんと [見|み]て います 。',
          want: ['[心配|しんぱい]', '[安心|あんしん]', '[見|み]て います', '[見|み]て いますから', '[大丈夫|だいじょうぶ]'] } },
        { who: 'v.boat', t: '[父|ちち] は いつも こう です 。 [十七|じゅうなな] の とき 、 [山|やま] の [村|むら] から [出稼|でかせ]ぎ に [来|き]た ん です 。 その ころ 、 ベスペラ に [来|く]る [電車|でんしゃ] は [一日|いちにち] [一本|いっぽん] だけ 。 それ に [乗|の]って [来|き]ました 。', en: 'Dad’s always like this. At seventeen he came down from a mountain village to find work. Back then only one train a day came to Vespera, and he came on it.' },
        { who: 'v.boat', t: '[学位|がくい] も ない 、 [船大工|ふなだいく] の スクール も ない 。 でも [腕|うで] は よかった 。 [四十年|よんじゅうねん] 、 ここ で [船|ふね] を [作|つく]りました 。 わたし に は [厳|きび]しくて 、 かんな の [持|も]ち[方|かた] が [悪|わる]い と 、 [船|ふね] に [触|さわ]らせて くれません でした 。 [自分|じぶん] は [唇|くちびる] に [釘|くぎ] を [三本|さんぼん] くわえた まま 、 [怒|おこ]る ん です よ ！', en: 'No degree, no boatbuilding school. But his hands were good. Forty years he built boats here. He was strict with me: hold the plane wrong, and he wouldn’t let you touch the boat. And him? He’d tell you off with three nails between his lips!' },
        { who: 'v.boat', t: 'そう だ 、 [新|あたら]しい [船|ふね] に は [櫂|かい] が [二本|にほん] [要|い]ります 。 [父|ちち] が [作|つく]った [一番|いちばん] いい [櫂|かい] が 、 [辰|たつ] さん の ところ に ある ん です 。 [借|か]りて きて ください 。 それ を [見|み]て 、 [同|おな]じ もの を [作|つく]ります 。', en: 'Oh, right: the new boat needs two oars. The best oar my father ever made is at Tatsu-san’s. Please go and borrow it. I’ll copy it.' },
        { go: 'v.ferry', label: 'Borrow her father’s oar', why: 'Nagisa-san wants to copy the oar her father made thirty years ago. Tatsu-san has it: ask him to lend it to you.' },
        { who: 'v.ferry', t: 'あの [櫂|かい] です か 。 うち の [縁側|えんがわ] に 、 [三十年|さんじゅうねん] [掛|か]けて あります 。 もったいなくて 、 [使|つか]えません 。 [待|ま]って いて ください 。', en: 'That oar, is it. It’s hung on my veranda for thirty years. Too precious to use. Wait here.' },
        { who: 'mimo', t: '[辰|たつ] さん が [長|なが]い [古|ふる]い [櫂|かい] を [持|も]って きた 。 [木|き] は [濃|こ]い [赤|あか] [色|いろ] に なって 、 [触|さわ]る と つるつる だ 。', en: 'Tatsu-san comes back with a long old oar. The wood has turned a deep red, and it’s smooth as silk to the touch.' },
        { who: 'v.ferry', t: '[渚|なぎさ] さん の お[父|とう]さん は 、 [来|き]た とき 、 [泳|およ]げません でした 。 [舟|ふね] も [漕|こ]げません でした 。', en: 'When Nagisa-san’s father came, he couldn’t swim. He couldn’t row a boat either.' },
        { gram: 'you_ni_naru', say: { en: 'Answer Tatsu-san with what Nagisa-san told you: but here he came to build boats, for forty years (〜ようになる).', frame: 'でも 、 ___ 。', model: 'でも 、 ここ で [船|ふね] を [作|つく]れる よう に なりました ね 。',
          want: ['よう に なりました', 'よう に なった'] } },
        { who: 'v.ferry', t: 'ええ 。 [泳|およ]げる よう に も なりました 。 [四十|よんじゅう] を [過|す]ぎて から です けど 。 … あの [人|ひと] が [村|むら] に [帰|かえ]って から 、 こんな [櫂|かい] を [作|つく]る [人|ひと] は いません 。', en: 'Yes. And he learned to swim, too. After he turned forty, mind. …Since he went back to his village, nobody makes oars like this.' },
        { who: 'mimo', t: '[辰|たつ] さん の [眉|まゆ] が [少|すこ]し [下|さ]がった 。 [懐|なつ]かしい [顔|かお] だ 。', en: 'Tatsu-san’s eyebrows soften a little. It’s the face of someone remembering.' },
        { who: 'v.ferry', t: 'やり[方|かた] ？ [一度|いちど] [聞|き]きました 。 [一言|ひとこと] だけ でした 。 「 ちゃんと 」 。', en: 'His method? I asked him once. Just one word: “properly.”' },
        { word: 27, en: 'strict (her father, with her)' },
        { who: 'v.ferry', t: 'どうぞ 。 [渚|なぎさ] さん に 、 [使|つか]ったら [返|かえ]して ください 、 と 。', en: 'Here. And tell Nagisa-san to give it back when she’s done.' },
        { go: 'v.boat', label: 'The oar for Nagisa-san', why: 'Carry her father’s old oar back to the boatyard, so Nagisa-san can copy it.' },
        { who: 'v.boat', t: 'これ が [父|ちち] の [櫂|かい] … [三十年|さんじゅうねん] たって も 、 まだ こんな に まっすぐ 。 さあ 、 まず [長|なが]さ と [幅|はば] を [測|はか]ります 。 あなた が メジャー を [引|ひ]いて 、 わたし が [書|か]きます 。', en: 'So this is my father’s oar… thirty years, and still this straight. Right, first we measure its length and width. You pull the tape, I’ll write.' },
        { who: 'mimo', t: '[渚|なぎさ] さん は [鉛筆|えんぴつ] を [口|くち] に くわえて 、 [数字|すうじ] を [読|よ]み[上|あ]げる 。 お[父|とう]さん と そっくり だ ！', en: 'Nagisa-san holds the pencil in her mouth and reads out the numbers. Just like her father!' },
        { listen: { t: '[長|なが]さ [二|に] メートル [四十|よんじゅう] 、 [櫂|かい] の [先|さき] の [一番|いちばん] [広|ひろ]い ところ は [十八|じゅうはち] センチ 。', en: 'Two meters forty long; eighteen centimeters across the blade at its widest.',
          opts: ['2.4 m long; the blade 18 cm at its widest', '4.2 m long; the blade 8 cm at its widest', '2.4 m long; the blade 80 cm at its widest'], a: 0 } },
        { who: 'v.boat', t: 'よし 、 これ と [同|おな]じ もの を [二本|にほん] [作|つく]ります 。 … あ 、 また あの [白鷺|しらさぎ] ！ [父|ちち] の [櫂|かい] の [上|うえ] に [止|と]まった ！ … まあ 、 いい か 。 あの [子|こ] も [勉強|べんきょう] して いる ん でしょう 。', en: 'Right, we’ll make two just like it. …Oh, that egret again! It’s perched on my father’s oar! …Oh well. It’s studying too, I suppose.' },
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [喉|のど] は [大丈夫|だいじょうぶ] ？ はい 、 のど [飴|あめ] 。 それ と 、 お[昼|ひる] の おにぎり 。 [具|ぐ] は [梅干|うめぼ]し です 。 [一日|いちにち] かんな を かけて 、 どう です か ？', en: 'Helper, how’s your throat? Here, a throat sweet. And a rice ball for lunch: the filling is pickled plum. A whole day of planing: how do you feel?' },
        { say: { en: 'Tell Nagisa-san how you feel: your arm muscles ache, but now you can use a plane (〜ようになる)!', frame: '___ 。', model: '[腕|うで] の [筋肉|きんにく] が [痛|いた]い です 。 でも 、 かんな が [使|つか]える よう に なりました ！',
          want: [['[筋肉|きんにく]', '[痛|いた]'], ['[筋肉|きんにく]', '[疲|つか]れ']] } },
        { who: 'v.boat', t: 'あはは 、 [筋肉|きんにく] が [痛|いた]い の は 、 [筋肉|きんにく] が [育|そだ]って いる [証拠|しょうこ] です ！ [父|ちち] が あなた の [板|いた] を [見|み]たら 、 きっと 「 まあまあ だ な 」 って [言|い]います 。 それ が [父|ちち] の [一番|いちばん] の ほめ[言葉|ことば] な ん です よ ！', en: 'Ahaha, aching muscles are proof they’re growing! If my father saw your planks, he’d surely say “not bad.” That’s the best praise he ever gives!' },
      ],
    },
    // ---------------------------------------------------------------- 4 «鯉 の 舟»: ⚑ the carp float that carries the little carp
    // onto the water stage. You read Tsuruta-san's letter aloud: it shall leap, spin and smoke, its eyes shall shine and blink (fish
    // have no eyelids!); his drawing shows a carp three meters tall. The water under the stage is forty centimeters deep, so, counting
    // the actor's weight, it must be light and flat. Errand: the water stage (old.stage): you come to hear his wishes (humble verbs),
    // he calls a vote and is the only hand up, admits the float only floated forty years ago too (餅は餅屋), and keeps one clause: the
    // eyes must shine (two little lights). A clonk on a post means complaints; latecomers to rehearsal sing a song as a forfeit.
    // Back: what came of it, the float drying in the shade, room for one actor.
    {
      n: 4, gate: 'v.craft', title: '[鯉|こい] の [舟|ふね]', en: 'The carp boat',
      words: [
        [31, '[脳|のう]', 'brain', 4],
        [32, 'まぶた', 'eyelid', 4],
        [33, '[体重|たいじゅう]', '(body) weight', 3],
        [34, '[含|ふく]める', 'include, count in (体重も含めて: weight included)', 4],
        [35, '[伺|うかが]う', 'hear, ask; call on (humble): ご意見を伺う', 4],
        [36, '[採決|さいけつ]', 'a vote (on a motion): 採決を取る, take a vote', 4],
        [37, 'もっとも', 'reasonable (もっともなご意見: a fair point)', 4],
        [38, '[条項|じょうこう]', 'clause (of an agreement)', 4],
        [39, '[苦情|くじょう]', 'complaint', 4],
        [40, '[成果|せいか]', 'result, what came of it', 4],
      ],
      phrases: [
        { k: 4, t: '[餅|もち] は [餅屋|もちや] 。', en: 'For rice cakes, go to the rice-cake maker.', note: 'Leave a job to the people who know it best. What Tsuruta-san says when he gives up and leaves the boat to the boatwright.' },
      ],
      steps: [
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [鶴田|つるた] さん から [手紙|てがみ] が [来|き]ました ！ [小|ちい]さな [鯉|こい] を [水上舞台|すいじょうぶたい] に [運|はこ]ぶ 、 [鯉|こい] の [舟|ふね] を [作|つく]って ほしい そう です 。 [読|よ]んで ください 。 あの [人|ひと] の [字|じ] は 、 [読|よ]む と [頭|あたま] が [痛|いた]く なる 。', en: 'Helper, a letter from Tsuruta-san! He wants me to build a carp boat, to carry the little carp onto the water stage. Read it to me. His handwriting gives me a headache.' },
        { who: 'you', t: '「 [渚|なぎさ] [様|さま] 。 [鯉|こい] の [舟|ふね] は 、 [跳|は]ねて 、 [回|まわ]って 、 [煙|けむり] を [吐|は]き 、 [目|め] は [光|ひか]り 、 まばたき を する こと 。 [絵|え] を [同封|どうふう] いたします 。 」', en: '“Dear Nagisa-san: the carp boat shall leap, spin and breathe smoke; its eyes shall shine, and blink. I enclose a drawing.”' },
        { pick: { q: 'What does Tsuruta-san want from the carp boat?', opts: ['To leap, spin and smoke, with eyes that shine and blink', 'Just to float, painted plain red', 'To be big enough for the whole cast'], a: 0,
          why: '跳ねて、回って、煙を吐き、目は光り、まばたきをする: leap, spin, smoke, and eyes that shine and blink.' } },
        { who: 'v.boat', t: '[跳|は]ねる ？ [回|まわ]る ？ [煙|けむり] ？ あの [人|ひと] の [脳|のう] は 、 [芝居|しばい] で できて いる ん です ！ それ に 、 まばたき ？ [魚|さかな] に は まぶた が ありません よ ！', en: 'Leap? Spin? Smoke? That man’s brain is made of theater! And blinking? Fish don’t even have eyelids!' },
        { who: 'v.boat', t: '[絵|え] を [見|み]て 。 [鯉|こい] の [高|たか]さ が [三|さん] メートル も ある ！ でも 、 [舞台|ぶたい] の [下|した] の [水|みず] は [四十|よんじゅう] センチ しか ありません 。 [役者|やくしゃ] さん の [体重|たいじゅう] も [含|ふく]めて 、 [軽|かる]く 、 [底|そこ] は [平|ひら]たく しない と 。', en: 'Look at the drawing. The carp is three meters tall! But the water under the stage is only forty centimeters deep. Counting the actor’s weight too, it has to be light, with a flat bottom.' },
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [水上舞台|すいじょうぶたい] へ [行|い]って 、 [鶴田|つるた] さん の ご[意見|いけん] を [伺|うかが]って きて ください 。 それ から 、 わたし の [絵|え] を [見|み]せて 。 [木|き] に できる の は 、 これ だけ です 。', en: 'Helper, go to the water stage and hear what Tsuruta-san has to say. And show him my drawing. This is all wood can do.' },
        { go: { spot: 'old.stage', label: 'Tsuruta-san at the water stage' }, label: 'Talk Tsuruta-san round', why: 'Take Nagisa-san’s drawing of the carp boat to Tsuruta-san at the water stage, and get him to agree to it.' },
        { who: 'v.stage', t: 'おお ！ [渚|なぎさ] さん の [助|すけ]っ[人|と] さん ！ よく いらっしゃいました 。 [本日|ほんじつ] の [議題|ぎだい] は ただ [一|ひと]つ 、 [鯉|こい] の [舟|ふね] で ございます ！', en: 'Oh! Nagisa-san’s helper! Welcome, welcome. Today’s business is but one thing: the carp boat!' },
        { gram: 'kenjou', say: { en: 'Answer Tsuruta-san humbly: you have come to hear his wishes (humble verbs: 伺う, 参る).', frame: '[鶴田|つるた] さん の ご[希望|きぼう] を ___ 。', model: '[鶴田|つるた] さん の ご[希望|きぼう] を [伺|うかが]いに [参|まい]りました 。',
          want: ['[参|まい]りました', '[伺|うかが]いに', '[伺|うかが]いました', '[伺|うかが]います'], no: [{ has: ['[聞|き]きに [来|き]ました'], tip: 'Humbly: 伺いに参りました (to hear: 伺う; came: 参る).' }] } },
        { who: 'v.stage', t: 'ほう 、 [見事|みごと] な [敬語|けいご] ！ では 、 [採決|さいけつ] を [取|と]りましょう 。 [鯉|こい] が [跳|は]ねる こと に [賛成|さんせい] の [方|かた] ！ … はい ！ わたくし [一人|ひとり] … ？', en: 'Oh, splendid manners! Then let us take a vote. All in favor of a leaping carp! …Aye! Only… me?' },
        { who: 'mimo', t: '[鶴田|つるた] さん は [自分|じぶん] の [手|て] だけ を [上|あ]げて 、 しばらく [黙|だま]って いた 。', en: 'Tsuruta-san stands there with only his own hand up, and says nothing for a while.' },
        { say: { en: 'Tell Tsuruta-san honestly (politely): the boat will float, but it can’t leap.', frame: '[舟|ふね] は [浮|う]きます が 、 ___ 。', model: '[舟|ふね] は [浮|う]きます が 、 [跳|は]ねる こと は できません 。',
          want: ['できません', '[跳|は]ねられません', '[跳|は]ねません', '[無理|むり]'] } },
        { who: 'v.stage', t: '…… もっとも な ご[意見|いけん] です 。 [正直|しょうじき] に [申|もう]します と 、 [四十年|よんじゅうねん] [前|まえ] の [鯉|こい] の [舟|ふね] も 、 [浮|う]く だけ でした 。 [餅|もち] は [餅屋|もちや] 。 [舟|ふね] の こと は 、 [渚|なぎさ] さん に お[任|まか]せ しましょう 。', en: '…A fair point indeed. To be honest, forty years ago the carp boat only floated too. For rice cakes, go to the rice-cake maker: boats we shall leave to Nagisa-san.' },
        { who: 'v.stage', t: 'ただし ！ この [条項|じょうこう] だけ は [譲|ゆず]れません 。 [鯉|こい] の [目|め] は 、 かならず [光|ひか]る こと ！ それ から 、 [舟|ふね] が [柱|はしら] に ぶつかって ゴン と [鳴|な]ったら 、 お[客|きゃく]さま から [苦情|くじょう] が [来|き]ます ぞ 。', en: 'However! This one clause I cannot give up: the carp’s eyes must shine! And if the boat bumps a post and goes clonk, the audience will complain, mark my words.' },
        { say: { en: 'Offer Tsuruta-san a deal: Nagisa-san can put two little lights in the carp’s eyes.', frame: '[渚|なぎさ] さん なら 、 ___ 。', model: '[渚|なぎさ] さん なら 、 [鯉|こい] の [目|め] に [小|ちい]さな [明|あ]かり を [二|ふた]つ [入|い]れられます 。',
          want: [['[目|め]', '[明|あ]かり'], ['[目|め]', 'ライト'], ['[目|め]', '[電気|でんき]'], ['[目|め]', 'ランプ']] } },
        { who: 'v.stage', t: 'すばらしい ！ [決|き]まり です ！ ここ に [署名|しょめい] いたします 。 それ と 、 [渚|なぎさ] さん に お[伝|つた]え ください 。 [稽古|けいこ] に [遅|おく]れた [者|もの] は 、 [罰|ばつ] と して [一曲|いっきょく] [歌|うた]う こと ！ はっはっは ！', en: 'Splendid! It’s settled! I shall sign right here. And please tell Nagisa-san: whoever is late for rehearsal must sing a song as a forfeit! Ha ha ha!' },
        { word: 38, en: 'clause (the one Tsuruta-san won’t give up)' },
        { go: 'v.boat', label: 'Back with his answer', why: 'Tsuruta-san agreed to Nagisa-san’s drawing, as long as the carp’s eyes shine. Take his answer back to the boatyard.' },
        { who: 'v.boat', t: 'お[帰|かえ]り ！ で 、 [成果|せいか] は ？ [鶴田|つるた] さん 、 わたし の [絵|え] で いい って ？', en: 'Welcome back! So, what came of it? Did Tsuruta-san say yes to my drawing?' },
        { say: { en: 'Tell Nagisa-san: he said yes, but the carp’s eyes absolutely have to shine.', frame: 'はい 、 ___ 。', model: 'はい 、 いい そう です 。 でも 、 [鯉|こい] の [目|め] は かならず [光|ひか]る こと 、 だ そう です 。',
          want: [['[目|め]', '[光|ひか]']] } },
        { who: 'v.boat', t: 'あはは 、 [小|ちい]さな [明|あ]かり [二|ふた]つ ？ それ なら できます ！ よし 、 [始|はじ]めましょう 。', en: 'Ahaha, two little lights? That I can do! Right, let’s get started.' },
        { who: 'mimo', t: '[数日|すうじつ] [後|ご] … [赤|あか] と [金|きん] の [鯉|こい] の [舟|ふね] が 、 [工房|こうぼう] の [日陰|ひかげ] で 、 ペンキ が [乾|かわ]く の を [待|ま]って いる 。 [目|め] に は 、 [小|ちい]さな [明|あ]かり が [二|ふた]つ 。', en: 'A few days later… a red-and-gold carp boat waits in the workshop’s shade for its paint to dry. In its eyes, two little lights.' },
        { listen: { t: '[長|なが]さ [三|さん] メートル 、 [幅|はば] [一|いち] メートル [二十|にじゅう] 。 [乗|の]れる の は [一人|ひとり] だけ です 。', en: 'Three meters long, one meter twenty wide. Only one person can ride in it.',
          opts: ['3 m long, 1.2 m wide; room for just one person', '1.2 m long, 3 m wide; room for three people', '30 m long, 2 m wide; room for two people'], a: 0 } },
        { who: 'v.boat', t: 'そう だ 、 [進水|しんすい] の [日|ひ] は 、 [誰|だれ] も [遅|おく]れないで ください ね 。 わたし が [遅|おく]れたら 、 みんな わたし の [歌|うた] を [聞|き]く こと に なります 。 わたし の [歌|うた] は 、 [白鷺|しらさぎ] の [声|こえ] より ひどい ！ あはは は ！', en: 'Oh, and on launch day, nobody be late. If I’m late, everyone has to listen to me sing, and my singing is worse than the egret’s squawk! Ahahaha!' },
      ],
    },
    // ---------------------------------------------------------------- 5 «進水»: launch day. Nagisa-san, for once, is gloomy (she
    // couldn't sleep; the river is so low). Errand: Miura-san (v.head) and her borrowed megaphone; the whole market backs it, twelve
    // pushers with you, and the count is «いち、にの、さん». Back at the boatyard: Mayu's breaking news (a market has sprung up, it's
    // packed); the float sticks in the mud (乗りかかった船), you call the count, and it floats, its lamp eyes lit. Viewers ask her blood
    // type; her father is watching (おかげで). ⚑ Her gift, the little wooden carp she carved while her ankle healed (Dr. Hamano's idea):
    // the egret snatches it, drops it in the river, you fish it out; lost and found, «the egret wooden-carp theft incident». Prizes
    // (Kōta-san's takoyaki; tea is self-service; no boat on a loan for Kōta-san), the credit, and the keepsake ('woodcarp').
    {
      n: 5, gate: 'v.craft', title: '[進水|しんすい]', en: 'The launch',
      words: [
        [41, '[支援|しえん]する', 'support, back', 4],
        [42, '[速報|そくほう]', 'breaking news, a news flash', 4],
        [43, '[市|いち]', 'market (市が立つ: a market springs up)', 4],
        [44, '[混雑|こんざつ]する', 'be crowded, be packed', 4],
        [45, '[癒|いや]す', 'soothe, heal (癒される: feel soothed)', 4],
        [46, '[血液|けつえき]', 'blood (血液型: blood type)', 4],
        [47, 'セルフサービス', 'self-service', 4],
        [48, 'ローン', 'loan', 4],
      ],
      phrases: [
        { k: 5, t: '[乗|の]りかかった [船|ふね] 。', en: 'You’re in the boat now.', note: 'Once you’ve set out, you see it through to the end. Nagisa-san says it when the carp boat sticks in the mud halfway down the slipway.' },
      ],
      keep: { ja: '[小|ちい]さな [木|き] の [鯉|こい]', en: 'The little wooden carp Nagisa-san carved while her ankle healed', icon: 'woodcarp' },
      steps: [
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [遅|おく]れなかった ！ よし 。 … [正直|しょうじき] に [言|い]う と 、 [緊張|きんちょう] して 、 [昨日|きのう] は [眠|ねむ]れません でした 。 [今日|きょう] は [鯉|こい] の [舟|ふね] の [進水|しんすい] 。 でも 、 [川|かわ] は こんな に [浅|あさ]い 。 [沈|しず]んだら 、 どう しよう …', en: 'Helper, you weren’t late! Good. …To be honest, I was so nervous I couldn’t sleep last night. Today the carp boat goes in the water. But the river’s this shallow. What if it sinks…' },
        { who: 'mimo', t: 'いつも いちばん [大|おお]きな [声|こえ] で [笑|わら]う [渚|なぎさ] さん が 、 [今日|きょう] は [暗|くら]い …', en: 'Nagisa-san, who always laughs the loudest, is so gloomy today…' },
        { say: { en: 'Cheer Nagisa-san up: it’ll be fine; the boat is light and its bottom is flat.', frame: '___ 。', model: '[大丈夫|だいじょうぶ] です よ 。 [舟|ふね] は [軽|かる]くて 、 [底|そこ] も [平|ひら]たい です から 。',
          want: ['[大丈夫|だいじょうぶ]', '[軽|かる]い', '[軽|かる]くて', '[心配|しんぱい] しないで'] } },
        { who: 'v.boat', t: 'そう です ね 。 よし ！ [舟|ふね] を [押|お]す とき は 、 [誰|だれ] か が [掛|か]け[声|ごえ] を かけない と 。 [夜市|よいち] の [三浦|みうら] さん が 、 メガホン を [借|か]りて くれた ん です 。 [取|と]って きて ください 。', en: 'You’re right. Right! When you push a boat, someone has to call the count. Miura-san at the night market has borrowed a megaphone for us. Please go and get it.' },
        { go: 'v.head', label: 'Miura-san’s megaphone', why: 'The carp boat goes in the water today. Find Miura-san at the night market’s notice board: she has a megaphone for calling the count.' },
        { who: 'v.head', t: 'はい 、 メガホン 。 [押|お]す [人|ひと] も [集|あつ]めました 。 [辰|たつ] さん 、 [幸太|こうた] さん 、 [町|まち] の [人|ひと] たち … あなた を [入|い]れて [十二人|じゅうににん] 。 [夜市|よいち] の みんな で [支援|しえん]します 。', en: 'Here’s the megaphone. I’ve rounded up people to push, too: Tatsu-san, Kōta-san, folks from town… twelve, counting you. The whole night market is backing this.' },
        { listen: { t: '「 いち 、 に の 、 さん 」 の 「 さん 」 で 、 みんな いっしょ に [押|お]して ください 。', en: 'On the «three» of «one, two… three», everyone pushes together.',
          opts: ['Everyone pushes together on «three».', 'Everyone pushes as soon as she says «one».', 'Nobody pushes: the boat slides down by itself.'], a: 0 } },
        { go: 'v.boat', label: 'Back for the launch', why: 'Go back to the boatyard with Miura-san and her megaphone: the carp boat goes in the water.' },
        { who: 'v.stream', t: '[速報|そくほう] です ！ ベスペラ で [七年|ななねん] ぶり の [新|あたら]しい [舟|ふね] が 、 [今日|きょう] [進水|しんすい] します ！ [工房|こうぼう] の [前|まえ] に は [市|いち] まで [立|た]って 、 すごく [混雑|こんざつ]して います ！', en: 'Breaking news! Vespera’s first new boat in seven years goes into the water today! A market has even sprung up in front of the workshop, and it’s packed!' },
        { who: 'mimo', t: 'いち 、 に の 、 さん ！ [鯉|こい] の [舟|ふね] が スロープ を [滑|すべ]って … [止|と]まった ！ [底|そこ] が [泥|どろ] に はまった ！', en: 'One, two… three! The carp boat slides down the slipway… and stops! Its bottom is stuck in the mud!' },
        { who: 'v.boat', t: '[乗|の]りかかった [船|ふね] 。 [最後|さいご] まで [押|お]します よ ！ [助|すけ]っ[人|と] さん 、 [掛|か]け[声|ごえ] を ！', en: 'We’re in the boat now. We push to the end! Helper, call the count!' },
        { say: { en: 'Call out to everyone through the megaphone: push together! One, two… three!', frame: 'みんな 、 ___ ！', model: 'みんな 、 いっしょ に [押|お]して ください ！ いち 、 に の 、 さん ！',
          want: ['[押|お]して', '[押|お]しましょう', '[押|お]そう'] } },
        { who: 'mimo', t: '[舟|ふね] が [動|うご]いた … [浮|う]いた ！ [鯉|こい] の [目|め] が [二|ふた]つ 、 [光|ひか]った ！ [水|みず] の [音|おと] に 、 なんだか [癒|いや]される …', en: 'The boat moved… it’s floating! The carp’s two eyes light up! The sound of the water is somehow soothing…' },
        { who: 'v.stream', t: '[浮|う]きました ！ あ 、 あの [白鷺|しらさぎ] も いっしょ に [飛|と]んで います ！ コメント も [来|き]て ます 。 「 [渚|なぎさ] さん の [血液|けつえき] [型|がた] は ？ 」 「 お[父|とう]さん も [見|み]て る よ ！ 」', en: 'It’s floating! Oh, that egret’s flying alongside! And the comments are coming in: “What’s Nagisa-san’s blood type?” “Her dad’s watching too!”' },
        { who: 'v.boat', t: 'オー [型|がた] 。 … それ 、 [舟|ふね] と [関係|かんけい] ある ？ あはは ！ [助|すけ]っ[人|と] さん 、 [父|ちち] に [一言|ひとこと] どうぞ ！', en: 'Type O. …Does that have anything to do with boats? Ahaha! Helper, say a word to my father!' },
        { gram: 'okage_sei', say: { en: 'Tell her father, on Mayu’s stream: thanks to everyone, the carp boat is floating!', frame: 'お[父|とう]さん 、 ___ ！', model: 'お[父|とう]さん 、 みんな の おかげ で 、 [鯉|こい] の [舟|ふね] が [浮|う]きました ！',
          want: [['おかげ で', '[浮|う]き'], ['おかげ で', '[浮|う]い']], no: [{ has: ['せい で'], tip: 'せいで blames someone: for a good result, say おかげで.' }] } },
        { who: 'v.boat', t: 'あはは は ！ [緊張|きんちょう] も どこか へ [行|い]っちゃった ！ [助|すけ]っ[人|と] さん 、 これ 、 あなた に 。 [足|あし] を [休|やす]めて いた とき に [彫|ほ]った 、 [小|ちい]さな [木|き] の [鯉|こい] です 。 [浜野|はまの] [先生|せんせい] の アイデア 。', en: 'Ahahaha! My nerves are gone! Helper, this is for you. A little wooden carp I carved while I was resting my foot: Dr. Hamano’s idea.' },
        { who: 'mimo', t: 'あっ ！ [白鷺|しらさぎ] が [飛|と]んで きて 、 あなた の [手|て] から [木|き] の [鯉|こい] を [取|と]って いった ！ [泥棒|どろぼう] ！ … [川|かわ] の [真|ま]ん[中|なか] で [落|お]として 、 [木|き] の [鯉|こい] は [舟|ふね] の すぐ [横|よこ] に [浮|う]かんだ 。', en: 'Ah! The egret swoops in and takes the wooden carp right out of your hand! Thief! …It drops it in the middle of the river, and the little carp floats right beside the boat.' },
        { who: 'v.boat', t: '[助|すけ]っ[人|と] さん 、 [早|はや]く [舟|ふね] に [乗|の]って 、 [拾|ひろ]って ！ [乗|の]れる の は [一人|ひとり] だけ 。 あなた です ！', en: 'Helper, quick, get in the boat and fish it out! There’s room for just one: you!' },
        { word: 44, en: 'be crowded, packed (the boatyard, on launch day)' },
        { who: 'v.head', t: 'お[知|し]らせ します 。 [落|お]とし[物|もの] の [木|き] の [鯉|こい] 、 [無事|ぶじ] に [見|み]つかりました ！ [事件|じけん] は [解決|かいけつ] です 。', en: 'An announcement. One lost wooden carp, safely found! Case solved.' },
        { who: 'v.stream', t: '[速報|そくほう] ！ 「 [白鷺|しらさぎ] 、 [木|き] の [鯉|こい] [泥棒|どろぼう] [事件|じけん] 」 ！ お[父|とう]さん から の コメント は 、 「 わはは 」 が [百個|ひゃっこ] ！', en: 'Breaking news! “The Egret Wooden-Carp Theft Incident”! And her father’s comment: a hundred “haha”s!' },
        { pick: { q: 'Mayu’s breaking news: 「[白鷺|しらさぎ] 、 [木|き] の [鯉|こい] [泥棒|どろぼう] [事件|じけん]」. What does it say?', opts: ['The Egret Wooden-Carp Theft Incident', 'The Carp Boat Sinks', 'The Egret Wins a Prize'], a: 0,
          why: '白鷺: egret. 木の鯉: the wooden carp. 泥棒: thief, theft. 事件: incident.' } },
        { who: 'v.head', t: '[押|お]して くれた [人|ひと] に は 、 [幸太|こうた] さん の たこ[焼|や]き を [六個|ろっこ] ずつ 。 お[茶|ちゃ] は セルフサービス です 。 … [幸太|こうた] さん 、 [舟|ふね] を ローン で [買|か]う ？ だめ です ！', en: 'Everyone who pushed gets six of Kōta-san’s takoyaki. Tea is self-service. …Kōta-san, buy a boat on a loan? Absolutely not!' },
        { who: 'v.boat', t: 'みんな の おかげ です 。 それ に 、 [父|ちち] の おかげ 。 … でも 、 [助|すけ]っ[人|と] さん が いなかったら 、 この [舟|ふね] は ありません でした 。', en: 'It’s thanks to everyone. And to my father. …But without my helper, there’d be no boat.' },
        { say: { en: 'Answer Nagisa-san: it’s all thanks to her; you only lent her your knees!', frame: '___ ！', model: '[渚|なぎさ] さん の おかげ です よ 。 わたし は [膝|ひざ] を [貸|か]した だけ です ！',
          want: ['おかげ', '[膝|ひざ]'] } },
        { who: 'v.boat', t: 'あはは は ！ [腰|こし] じゃ なくて 、 [膝|ひざ] ！ [木|き] の [鯉|こい] 、 [大事|だいじ] に して ください 。 どこ へ [行|い]って も 、 [油断大敵|ゆだんたいてき] です よ ！', en: 'Ahahaha! Knees, not back! Take good care of the wooden carp. And wherever you go: carelessness is the greatest enemy!' },
      ],
    },
  ],
});
