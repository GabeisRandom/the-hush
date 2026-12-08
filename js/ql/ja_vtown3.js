'use strict';
// Vespera, main act 3 «The Dragon Gate» (ja games only; DESIGN.md §21.35 wave 4, W-B3; the story bible is catchup/vespera_bible.md
// §11.7, with §11.1–11.6: the tunnel, the great carp, the murk and the festival; the helpers' contract is the dungeon's and the town's
// side of it). The data format is in js/qline.js's header; check it with QLINE._.check('ja').
// Mr. Kamei (亀井さん, 78), the old guide, and his granddaughter Chise (チセ, 10) go up to the Dragon Gate after the hill's rumble: the
// keeper, Ishimaru-san (石丸さん, 76; Mr. Kamei still calls him by his boyhood nickname, ノッポ, Beanpole), turns everyone away;
// Nishina-san (仁科さん) comes from Meridiana's water bureau (水道局); the keys, the old tunnel (VG2's dungeon: 水門の間, the echo
// gallery, 泥の間), the great carp (大鯉) freed from the murk (濁り) at the gate (never hurt), the river rising, and the Dragon Gate
// Festival (竜門まつり) with your tour for the crowd and the leap (js/ves/ves_fest.js, at old.lanterngate). Adults are polite to you and
// you to them; Mr. Kamei talks plainly (おれ, 〜だよ), Ishimaru-san plainly and gruffly (〜だ, 〜ぞ, あんた), Nishina-san quick and
// polite, Chise plain with you. Nobody genders the player.
// ⚑ The storm night is Ishimaru-san's to tell (his own line's chapter 3): here Mr. Kamei gives only the outline (he was at the gate that
// night; something happened; he has never forgiven himself). The boat song is quoted from ja_vferry.js's chapter 5, never made up.
// Chapter 1 «山鳴り»: the day after the lanterns' test night. The river is lower (Tatsu-san's boat stuck in the mud, Mayu's listeners
// worried about the rice paddies). Mr. Kamei's back won't take the hill path, so you and Chise go up to the tunnel's mouth (hill.mouth)
// to read the bronze water gauge. Ishimaru-san: «Nobody goes in.» Nishina-san, just off the train, reads the gauge with you: one meter
// twenty below the old line. Back at the pier, Mr. Kamei tells who «ノッポ» is, gives the storm night's outline and the keeper's motto
// (触らぬ神に祟りなし), and owns up to seven years of tea leaves left secretly at the hut's door.
QLINE.add({
  id: 'ja.vtown3', lang: 'ja', host: 'v.guide',
  title: '[竜門|りゅうもん]', en: 'The Dragon Gate', seal: '竜',
  cast: {
    hikari: { ja: 'ヒカリ', en: 'Hikari' },
    daimon: { ja: '[大門|だいもん] さん', en: 'Daimon-san' },
    segawa: { ja: '[瀬川|せがわ] さん', en: 'Segawa-san' },
    kanata: { ja: 'カナタ', en: 'Kanata' },
    manabe: { ja: '[真鍋|まなべ] さん', en: 'Manabe-san' },
  },
  chapters: [
    {
      n: 1, gate: 'v.p3', title: '[山鳴|やまな]り', en: 'The rumble',
      words: [
        [1, 'エンジン', 'engine', 3],
        [2, 'リスナー', 'listener (of a stream or a radio show)', 3],
        [3, '[用件|ようけん]', 'business, what someone wants (用件は何だ: what do you want here?)', 4],
        [4, '[振動|しんどう]', 'vibration, tremor', 4],
        [5, '[現場|げんば]', 'the site, the scene (where it happens)', 4],
        [6, '[別|べつ]に', '(not) particularly (別に…ない: nothing in particular)', 3],
        [7, '[含|ふく]む', 'contain, hold (泥を含む: be full of mud)', 3],
        [8, '[正直|しょうじき]', 'honest; honestly (正直、…: to be honest, …)', 3],
        [9, '[以来|いらい]', 'since (then) (あの夜以来: ever since that night)', 4],
        [10, 'こっそり', 'secretly, quietly (without anyone seeing)', 3],
      ],
      phrases: [
        { k: 1, t: '[触|さわ]らぬ [神|かみ] に [祟|たた]り なし 。', en: 'Touch no god, and no god curses you.', note: 'Leave trouble alone and it leaves you alone: don’t poke into what doesn’t concern you. Like «let sleeping dogs lie». Often said by someone who would rather not get involved.' },
      ],
      steps: [
        { who: 'v.guide', t: '[昨日|きのう] の [夜|よる] 、 [聞|き]こえた か ？ [山|やま] が [鳴|な]った ん だ 。 [今朝|けさ] 、 [辰|たつ] さん の [舟|ふね] が [泥|どろ] に はまって 、 [押|お]して も [動|うご]かない 。', en: 'Did you hear it last night? The hill rumbled. This morning Tatsu-san’s boat got stuck in the mud, and no amount of pushing will move it.' },
        { who: 'mimo', t: '[辰|たつ] さん の [舟|ふね] に エンジン が あれば 、 [出|で]られる のに ！', en: 'If Tatsu-san’s boat had an engine, it could get out!' },
        { who: 'v.kid', t: 'エンジン でも [無理|むり] だ よ 、 [水|みず] が ない もん 。 マユ ちゃん の リスナー も [心配|しんぱい] して る 。 「 [田|た]んぼ の [水|みず] は [大丈夫|だいじょうぶ] ？ 」 って 。', en: 'Not even an engine could: there’s no water. Mayu’s listeners are worried too: «Is there still water for the rice paddies?»' },
        { pick: { q: 'What are Mayu’s listeners worried about?', opts: ['Whether there’s still water for the rice paddies.', 'Whether the festival will be cancelled.', 'Whether Tatsu-san got hurt.'], a: 0,
          why: '[田|た]んぼ の [水|みず] は [大丈夫|だいじょうぶ] ？: is the water for the rice paddies (田んぼ) all right?' } },
        { who: 'v.guide', t: '[竜門|りゅうもん] で 、 [何|なに] か [起|お]きて いる 。 よし 、 [山|やま] へ [見|み]に [行|い]こう ！ … あいたた 、 [腰|こし] が ！', en: 'Something’s going on at the Dragon Gate. Right, let’s go up the hill and look! …Ow, ow, my back!' },
        { who: 'v.kid', t: 'おじいちゃん 、 [無理|むり] しない で ！ [山|やま] の [道|みち] は [急|きゅう] だ よ 。 わたしたち が [行|い]く ！', en: 'Grandpa, don’t push it! The hill path is steep. We’ll go!' },
        { who: 'v.guide', t: '[悪|わる]い な 。 [入|い]り[口|ぐち] の [石|いし] の アーチ に 、 [銅|どう] の [水位計|すいいけい] が ある 。 [水|みず] の [高|たか]さ を [見|み]て きて くれ 。 お[茶|ちゃ] を [入|い]れて [待|ま]って る よ 。', en: 'Sorry about this. On the stone arch at the tunnel’s mouth there’s a bronze water gauge: go and read the water level for me. I’ll have the tea made when you get back.' },
        { go: { spot: 'hill.mouth', label: 'Read the water gauge' }, label: 'The tunnel’s mouth', why: 'Take the path upriver by the old willow, up to the tunnel’s mouth under the hill, and read the bronze water gauge on the stone arch with Chise.' },
        { who: 'v.keeper', t: '[待|ま]て ！ [用件|ようけん] は [何|なん] だ ？ だれ も [中|なか] に は [入|はい]らせん ぞ ！', en: '(a tall, thin old man in a fisherman’s raincoat, a ring of iron keys on his belt) Hold it! What do you want? Nobody goes in, nobody!' },
        { who: 'v.kid', t: '[竜門|りゅうもん] の [門番|もんばん] の 、 [石丸|いしまる] の おじいちゃん だ よ 。 いつも [一人|ひとり] で ここ に いる の 。', en: '(whispering) That’s Grandpa Ishimaru, the Dragon Gate’s keeper. He’s always up here on his own.' },
        { who: 'v.keeper', t: '[看板|かんばん] が [読|よ]めん の か ？ 「 [立入禁止|たちいりきんし] 」 だ ！ さあ 、 [用件|ようけん] を [言|い]え 。', en: 'Can’t you read the sign? «NO ENTRY»! Now, say what you want.' },
        { word: 3, en: 'business, what someone wants (the keeper: «___ は何だ?»)' },
        { who: 'v.kid', t: '[入|はい]らない よ ！ [水位計|すいいけい] を [見|み]る だけ ！', en: '(Chise, louder than you’ve ever heard her) We’re not going in! We only want to read the gauge!' },
        { who: 'v.eng', t: 'すみません ！ ここ が [竜門|りゅうもん] の [古|ふる]い [水路|すいろ] です ね ？ メリディアナ の [水道局|すいどうきょく] から [来|き]ました 、 [仁科|にしな] です 。', en: '(a young woman in a hard hat runs up the path, a tablet under her arm) Excuse me! This is the Dragon Gate’s old water tunnel, right? I’m Nishina, from Meridiana’s water bureau.' },
        { who: 'v.eng', t: '[昨日|きのう] の [夜|よる] の [振動|しんどう] 、 メリディアナ で も [計|はか]れました 。 だから 、 [現場|げんば] を [見|み]に [来|き]た ん です 。 あなた は … ？', en: 'Last night’s tremor registered even in Meridiana. So I came to see the site for myself. And you are…?' },
        { say: { en: 'Introduce yourself to Nishina-san: you’re Vespera’s new guide.', frame: 'わたし は ___ です 。', model: 'わたし は ベスペラ の [新|あたら]しい ガイド です 。',
          want: ['ガイド'] } },
        { who: 'v.keeper', t: '[水道局|すいどうきょく] だろう が [何|なん] だろう が 、 [別|べつ]に [話|はな]す こと は ない 。 ふん ！', en: 'Water bureau or whatever, I’ve nothing in particular to say to you. Hmph!' },
        { who: 'mimo', t: '[小屋|こや] に [戻|もど]っちゃった … ドア を バタン って ！', en: 'He’s stomped back into his hut… and slammed the door!' },
        { who: 'v.eng', t: 'じゃあ 、 [水位計|すいいけい] を [見|み]ましょう 。 [目盛|めも]り [一|ひと]つ が [十|じゅう] センチ 。 この [赤|あか]い [線|せん] が 、 [昔|むかし] の [水|みず] の [高|たか]さ です 。', en: 'Well then, let’s read the gauge. One mark is ten centimeters. This red line is where the water used to be.' },
        { listen: { t: '[目盛|めも]り [一|ひと]つ が [十|じゅう] センチ です 。', en: 'One mark is ten centimeters.',
          opts: ['Each mark on the gauge is ten centimeters.', 'Each mark on the gauge is one meter.', 'Each mark on the gauge is one year.'], a: 0 } },
        { who: 'v.eng', t: '[水|みず] も [少|すこ]し … うーん 、 [泥|どろ] を たくさん [含|ふく]んで います ね 。 [正直|しょうじき] 、 これ は おかしい です 。 [赤|あか]い [線|せん] より 、 [一|いち] メートル [二十|にじゅう] センチ も [低|ひく]い ！', en: '(she scoops a little water into a bottle) Hmm, it’s full of mud. To be honest, this isn’t right. It’s one meter twenty below the red line!' },
        { gram: 'hazu', say: { en: 'Nishina-san is typing notes. Tell her what you know: normally, the water should be up at the red line.', frame: '[本当|ほんとう] は 、 ___ 。', model: '[本当|ほんとう] は 、 [赤|あか]い [線|せん] まで [水|みず] が ある はず です 。',
          want: [['はず', '[線|せん]']],
          no: [{ has: ['ある べき'], tip: 'What you expect from what you know is はずです: べき is about what someone ought to do.' }] } },
        { who: 'v.kid', t: 'うち の おじいちゃん と [石丸|いしまる] の おじいちゃん は 、 [子|こ]ども の ころ から の [友達|ともだち] な ん だ よ 。 [帰|かえ]って 、 おじいちゃん に [聞|き]こう ！', en: 'My grandpa and Grandpa Ishimaru have been friends since they were little. Let’s go back and ask Grandpa!' },
        { go: 'v.guide', label: 'Back to Mr. Kamei', why: 'Go back down to Mr. Kamei at his pier, and tell him about the water gauge and the keeper.' },
        { who: 'v.guide', t: 'お[帰|かえ]り ！ お[茶|ちゃ] が [入|はい]った よ 。 [山|やま] は どう だった ？', en: 'Welcome back! The tea’s ready. So, how was it up there?' },
        { say: { en: 'Tell Mr. Kamei what Ishimaru-san said at the tunnel’s mouth: he won’t let anybody in.', frame: '[石丸|いしまる] さん は 、 ___ と [言|い]って いました 。', model: '[石丸|いしまる] さん は 、 だれ も [入|はい]らせない と [言|い]って いました 。',
          want: [['だれ も', '[入|はい]'], ['[誰|だれ] も', '[入|はい]']] } },
        { who: 'v.guide', t: 'はっはっ 、 ノッポ め ！ [七年|ななねん] たって も 、 [同|おな]じ セリフ だ 。 [子|こ]ども の ころ 、 あいつ は [背|せ] が [高|たか]くて やせて いて 、 みんな 「 ノッポ 」 と [呼|よ]んで いた ん だ 。', en: 'Ha, good old Beanpole! Seven years, and still the same line. As a boy he was tall and skinny, so everyone called him «Beanpole».' },
        { who: 'v.guide', t: 'おれ たち は この [川|かわ] で [一緒|いっしょ] に [育|そだ]った 。 [今|いま] 、 あいつ は [山|やま] の [番小屋|ばんごや] で [一人|ひとり] きり だ 。 [七年|ななねん] 、 [山|やま] を [下|お]りて [来|こ]ない 。', en: 'The two of us grew up together on this river. Now he lives all alone in the keeper’s hut up the hill. In seven years he hasn’t come down once.' },
        { who: 'v.guide', t: '[七年前|ななねんまえ] の [嵐|あらし] の [夜|よる] 、 あいつ は [竜門|りゅうもん] に いた 。 [何|なに] が あった の か 、 [話|はな]さない 。 ただ 、 あの [夜|よる] [以来|いらい] 、 あいつ は [自分|じぶん] を [許|ゆる]して いない 。', en: 'The night of the big storm seven years ago, he was at the Dragon Gate. What happened, he won’t say. All I know is that ever since that night, he hasn’t forgiven himself.' },
        { pick: { q: 'What does Mr. Kamei know about the storm night?', opts: ['Ishimaru-san was at the gate, something happened, and he has never forgiven himself.', 'Ishimaru-san lost the gate’s keys in the river.', 'Ishimaru-san left town before the storm.'], a: 0,
          why: 'あの [夜|よる] [以来|いらい] 、 [自分|じぶん] を [許|ゆる]して いない: ever since that night, he hasn’t forgiven himself. What happened, he has never told anyone.' } },
        { who: 'v.guide', t: 'あいつ の [口癖|くちぐせ] は 「 [触|さわ]らぬ [神|かみ] に [祟|たた]り なし 」 だ 。 [門|もん] に も [川|かわ] に も 、 だれ も [触|さわ]る な 、 と な 。', en: 'His favorite saying is «touch no god, and no god curses you». Nobody is to touch the gate or the river, see.' },
        { who: 'mimo', t: 'でも 、 だれ も [触|さわ]らない と 、 [川|かわ] は [戻|もど]らない よ ？', en: 'But if nobody touches anything, the river won’t come back, will it?' },
        { who: 'v.guide', t: 'そう だ 。 じつ は おれ 、 [七年|ななねん] 、 こっそり [小屋|こや] の [前|まえ] に お[茶|ちゃ] の [葉|は] を [置|お]いて きた 。 [明日|あした] は [置|お]く だけ じゃ ない 。 [戸|と] が [開|あ]く まで 、 たたく ぞ ！', en: 'Exactly. Truth is, for seven years I’ve been leaving tea leaves at his door on the quiet. Tomorrow I won’t just leave them. I’ll knock till that door opens!' },
      ],
    },
    // ---------------------------------------------------------------- 2 «鍵»: Mr. Kamei didn't sleep and skipped breakfast: seven years of
    // asking ノッポ down for tea. His plan is simple: a story. He climbs the hill on his stick with you and Chise (hill.hut). Ishimaru-san:
    // «As long as I live, nobody goes in.» Nishina-san's stamped papers («taking my keys would be a crime»; «your "dangerous" is
    // subjective»); Mr. Kamei remembers the festival's boyhood river relay (the course ran from the bridge 「ちび」 to 「大じい」): the
    // big boys pushed him in, ノッポ jumped in after him, and they came in last, soaking wet, together (情けは人の為ならず). You pass Yae-
    // san's ending of the carp play on to the keeper: the little carp asked why, and listened. He gives in («only if I go too, and the
    // water bureau's engineer»): five keys with paper tags. At the iron door by the arch (hill.mouth) it finally opens: dark water, mud,
    // a cold wind. «We need lanterns, ropes and rules»: the whole town will have to help (part 3's six lines open after this, v.hill).
    {
      n: 2, gate: 'v.p3', title: '[鍵|かぎ]', en: 'The keeper’s keys',
      words: [
        [11, '[抜|ぬ]く', 'skip (a meal) (朝ご飯を抜く: skip breakfast); pull out', 3],
        [12, '[限|かぎ]り', 'as long as (生きている限り: as long as I live)', 4],
        [13, '[問|と]い[合|あ]わせる', 'inquire, contact (to ask about something)', 4],
        [14, '[押印|おういん]', 'an official seal stamped on a paper (押印がある: it’s stamped)', 4],
        [15, '[犯罪|はんざい]', 'crime', 4],
        [16, '[主観的|しゅかんてき]', 'subjective (a feeling, not a fact)', 4],
        [17, 'リレー', 'relay (race)', 3],
        [18, 'コース', 'course, route (of a race)', 3],
        [19, '[何位|なんい]', 'what place? (in a race or a ranking)', 3],
        [20, 'ついに', 'finally, at last', 3],
      ],
      phrases: [
        { k: 2, t: '[情|なさ]け は [人|ひと] の [為|ため] なら ず 。', en: 'Kindness isn’t only for the other person.', note: 'A kindness you do comes back to you in the end. (Not «kindness spoils people», a common misreading: なら ず is the old «is not».)' },
      ],
      steps: [
        { who: 'v.guide', t: '[昨日|きのう] の [夜|よる] は [眠|ねむ]れなくて 、 [朝|あさ]ご[飯|はん] も [抜|ぬ]いて しまった 。 [七年|ななねん] 、 ノッポ に 「 [山|やま] を [下|お]りて 、 お[茶|ちゃ] でも [飲|の]もう 」 と [言|い]い[続|つづ]けた 。 [一度|いちど] も [聞|き]いて くれない 。', en: 'I couldn’t sleep last night, and I even skipped breakfast. Seven years I’ve kept telling Beanpole: come down the hill, let’s have some tea. Not once has he listened.' },
        { who: 'v.kid', t: '[仁科|にしな] さん も 、 [昨日|きのう] の [夜|よる] 、 また [小屋|こや] の ドア を たたいた ん だって 。 [石丸|いしまる] の おじいちゃん 、 [電気|でんき] も つけなかった って 。', en: 'Nishina-san knocked on his hut’s door again last night, too. Grandpa Ishimaru didn’t even switch his light on, she said.' },
        { who: 'v.guide', t: 'おれ の [作戦|さくせん] は かんたん だ 。 お[話|はなし] だ よ 。 [鶴田|つるた] さん に 、 お[芝居|しばい] の [終|お]わり を [話|はな]して くれた だろう ？ [今日|きょう] は 、 [八重|やえ] さん の その お[話|はなし] を ノッポ に [伝|つた]えて くれ 。', en: 'My plan is simple: a story. You told Tsuruta-san how the play ends, remember? Today, pass Yae-san’s story on to Beanpole.' },
        { go: { spot: 'hill.hut', label: 'Knock at the keeper’s hut' }, label: 'The keeper’s hut', why: 'Help Mr. Kamei up the path by the willow (he’s coming this time, stick and all) to Ishimaru-san’s hut by the tunnel’s mouth, and knock.' },
        { who: 'v.guide', t: 'ノッポ ！ [開|あ]けろ ！ おれ だ ！', en: '(he leaned on his stick and climbed the whole way without stopping once; now he knocks hard) Beanpole! Open up! It’s me!' },
        { who: 'v.keeper', t: '[亀井|かめい] か ？ その [腰|こし] で 、 ここ まで [登|のぼ]って きた の か 。 … ご[苦労|くろう] な こと だ 。 [入|はい]れ 。 [外|そと] は [風|かぜ] が [冷|つめ]たい 。', en: '(the door opens a crack) Kamei? You climbed all the way up here, with that back? …Some people never learn. Come in. The wind’s cold out there.' },
        { who: 'v.keeper', t: '[用|よう] は わかって いる 。 [鍵|かぎ] だろう ？ [渡|わた]さん 。 おれ が [生|い]きて いる [限|かぎ]り 、 だれ も [入|はい]らせん 。', en: 'I know what you’re after. The keys, right? You’re not getting them. As long as I live, nobody goes in.' },
        { gram: 'causative', say: { en: 'Ask Ishimaru-san, politely, to let you all go in with him.', frame: '___ ください 。', model: 'わたしたち も 、 [一緒|いっしょ] に [入|はい]らせて ください 。',
          want: [['[入|はい]らせて'], ['[行|い]かせて'], ['[入|い]らせて']],
          no: [{ has: ['[入|はい]りさせて'], tip: '入る is an う-verb: る → ら + せる, 入らせる. «Let us»: 入らせてください.' }] } },
        { who: 'v.eng', t: '[石丸|いしまる] さん 、 [水道局|すいどうきょく] から [三回|さんかい] も [問|と]い[合|あ]わせた ん です よ ！ お[返事|へんじ] が [一度|いちど] も ありません ！', en: '(Nishina-san, out of breath at the door) Ishimaru-san, the water bureau has contacted you three times! Not one reply!' },
        { who: 'v.eng', t: 'これ は [局|きょく] の [書類|しょるい] です 。 [局長|きょくちょう] の [押印|おういん] も あります 。 [水門|すいもん] は [毎年|まいとし] [点検|てんけん] する [決|き]まり です 。', en: 'This is a document from the bureau, with the director’s seal stamped on it. The rule is that a water gate gets inspected every year.' },
        { who: 'v.keeper', t: '[紙|かみ] と ハンコ で 、 [川|かわ] が [止|と]まる か ？ … それ に 、 おれ の [鍵|かぎ] を [取|と]る の は [犯罪|はんざい] だ ぞ 。', en: 'Will paper and a stamp hold back a river? …Besides, taking my keys would be a crime.' },
        { word: 15, en: 'crime (taking the keeper’s keys would be a ___)' },
        { who: 'v.eng', t: '[取|と]りません よ ！ … でも 、 データ を [見|み]て ください 。 [石丸|いしまる] さん の 「 [危|あぶ]ない 」 は 、 [主観的|しゅかんてき] な [意見|いけん] です よ ね 。', en: 'Nobody’s taking anything! …But please look at the data. Your «it’s dangerous» is a subjective opinion, isn’t it?' },
        { who: 'v.keeper', t: '[主観的|しゅかんてき] で けっこう 。 [中|なか] を [見|み]た の は 、 おれ だけ だ 。 [中|なか] に [何|なに] が いる か 、 あんた たち は [知|し]らん 。', en: 'Subjective suits me fine. I’m the only one who’s seen inside. What’s in there, none of you know.' },
        { listen: { t: '[中|なか] を [見|み]た の は 、 おれ だけ だ 。', en: 'I’m the only one who’s seen inside.',
          opts: ['I’m the only one who has seen inside.', 'Nobody has ever seen inside.', 'I saw inside only once, long ago.'], a: 0 } },
        { who: 'v.guide', t: 'ノッポ 、 [覚|おぼ]えて いる か ？ [子|こ]ども の ころ の 、 まつり の [川|かわ] リレー 。 コース は 、 「 ちび 」 から 「 [大|おお]じい 」 まで だった 。', en: 'Beanpole, remember? The festival’s river relay, when we were boys. The course ran from «Shorty» to «Old Grandpa», the big bridge.' },
        { who: 'v.guide', t: '[大|おお]きい [子|こ] たち に [押|お]されて 、 おれ は [川|かわ] に [落|お]ちた 。 [飛|と]び[込|こ]んで [助|たす]けて くれた の は 、 おまえ だ 。 あの [時|とき] 、 おれ たち は [何位|なんい] だった ？', en: 'The big boys shoved me, and I fell in the river. The one who jumped in and pulled me out was you. So what place did we come in, that time?' },
        { who: 'v.keeper', t: '… ビリ だ 。 [二人|ふたり] で 、 ずぶぬれ で 。', en: '(a long pause) …Last. The two of us, soaking wet.' },
        { pick: { q: 'How did Mr. Kamei and Ishimaru-san do in the boyhood river relay?', opts: ['They came in last, soaking wet, together.', 'They won first place.', 'They never finished the course.'], a: 0,
          why: '[何位|なんい] だった ？ (what place did we come?) … ビリ だ (last), [二人|ふたり] で 、 ずぶぬれ で: the two of them, soaking wet.' } },
        { who: 'v.guide', t: '「 [情|なさ]け は [人|ひと] の [為|ため] なら ず 」 だ 。 あの [時|とき] は おまえ が おれ を [助|たす]けた 。 [今度|こんど] は おれ たち の [番|ばん] だ 。 さあ 、 お[話|はなし] を [聞|き]け 。 … [話|はな]して やって くれ 。', en: '«Kindness isn’t only for the other person.» Back then you helped me. Now it’s our turn. So listen to a story. …Go on, tell him.' },
        { say: { en: 'Tell Ishimaru-san how the carp play ends, the way Yae-san told it: the little carp didn’t fight the mud monster; it asked why it was angry, and listened.', frame: '[小|ちい]さな [鯉|こい] は ___ 。', model: '[小|ちい]さな [鯉|こい] は [泥|どろ] の [怪物|かいぶつ] と [戦|たたか]いません でした 。 どうして [怒|おこ]って いる の か [聞|き]いて 、 [静|しず]かに [話|はなし] を [聞|き]きました 。',
          want: [['どうして', '[聞|き]'], ['なぜ', '[聞|き]'], ['[怒|おこ]', '[聞|き]']] } },
        { who: 'v.keeper', t: 'どうして か 、 [聞|き]く … そして 、 [聞|き]く … ふん 。 [小|ちい]さな [魚|さかな] でも わかる こと か 。 … わかった 。', en: '(a long silence) Ask why… and then listen… Hmph. Something even a little fish understands. …All right.' },
        { who: 'v.keeper', t: 'ただし 、 おれ も [行|い]く 。 それ から 、 この [水道局|すいどうきょく] の [人|ひと] も だ 。 で なきゃ 、 だれ も [入|はい]れん 。', en: 'But I’m coming too. And this water bureau person as well. Otherwise, nobody gets in.' },
        { who: 'mimo', t: '[鍵|かぎ] の [束|たば] を [出|だ]した … [五本|ごほん] ！ [一本|いっぽん] ずつ 、 [小|ちい]さな [紙|かみ] の [札|ふだ] が ついて る ！', en: 'He’s taken out a bunch of keys… five of them! Each one has a little paper tag on it!' },
        { go: { spot: 'hill.mouth', label: 'Watch the iron door open' }, label: 'The iron door', why: 'Walk with Ishimaru-san, Mr. Kamei, Chise and Nishina-san to the iron door beside the tunnel’s arch: the keeper is going to unlock it.' },
        { who: 'mimo', t: 'ギイイ … ついに [鉄|てつ] の [扉|とびら] が [開|ひら]いた 。 [中|なか] は [真|ま]っ[暗|くら] … [黒|くろ]い [水|みず] 、 [泥|どろ] 、 それ に [冷|つめ]たい [風|かぜ] が [吹|ふ]いて くる 。', en: 'Creeeak… at last the iron door is open. It’s pitch-dark in there… black water, mud, and a cold wind blowing out.' },
        { who: 'v.keeper', t: '[七年|ななねん] だ 。 [聞|き]こえる か ？ [水|みず] が [中|なか] で [泣|な]いて いる 。', en: '(he pulls the key out of the lock) Seven years. Hear that? The water’s crying in there.' },
        { pick: { q: 'What’s on the other side of the iron door?', opts: ['Dark water, mud, and a cold wind.', 'A bright cave full of lanterns.', 'A dry staircase going down.'], a: 0,
          why: '[黒|くろ]い [水|みず] 、 [泥|どろ] 、 [冷|つめ]たい [風|かぜ]: black water, mud, and a cold wind.' } },
        { who: 'v.eng', t: 'この まま で は [入|はい]れません 。 [準備|じゅんび] と 、 [計画|けいかく] が [必要|ひつよう] です 。', en: 'We can’t go in like this. We need to get ready, and we need a plan.' },
        { say: { en: 'Say what the party needs before anyone goes in: lanterns, ropes and rules.', frame: '___ が [必要|ひつよう] です 。', model: '[提灯|ちょうちん] と 、 ロープ と 、 ルール が [必要|ひつよう] です 。',
          want: [['[提灯|ちょうちん]', 'ロープ'], ['ロープ', 'ルール'], ['[提灯|ちょうちん]', 'ルール'], ['ライト', 'ロープ'], ['ロープ', '[決|き]まり'], ['[明|あ]かり', 'ロープ']] } },
        { who: 'v.guide', t: 'そう だ ！ [提灯|ちょうちん] は [宗助|そうすけ] さん 、 ロープ は [渚|なぎさ] さん 。 ルール は … [大川|おおかわ] [町長|ちょうちょう] だ な 。 あの [人|ひと] ほど ルール が [好|す]き な [人|ひと] は いない ！ [町|まち] じゅう で [手伝|てつだ]う ぞ 。', en: 'Right! Lanterns from Sōsuke-san, ropes from Nagisa-san. And rules… Mayor Ōkawa, of course: nobody loves rules more than he does! The whole town will pitch in.' },
        { who: 'v.keeper', t: 'ふん 。 [準備|じゅんび] が できたら 、 [来|こ]い 。 また [七年|ななねん] も [待|ま]たせる な よ 。', en: 'Hmph. When you’re ready, come and get me. And don’t keep me waiting another seven years.' },
      ],
    },
    // ---------------------------------------------------------------- 3 «水路へ»: the town has helped (Sōsuke-san's windproof lanterns,
    // Nagisa-san's ropes). At the pier, Mr. Kamei: the tunnel is over four hundred years old, Vespera's oldest thing, and nobody has looked
    // after it for seven years; he and Chise will wait at the mouth. Nishina-san hands out the gear (helmet, rope, a lantern charged by
    // sunlight), the rules (nobody walks alone) and the levers' order (⚑ yellow, blue, red: まず / 次に / 最後に, VG2's puzzle; red first
    // and all the water comes at once: physics). The one errand: tunnel.silt, through VG2's sluice hall, echo gallery and grille. In the
    // silt chamber: the keeper's grudging praise, calmed clumps turned to grains of clean sand, the channel blocked with seven years of
    // mud (一朝一夕にはいかない), a hollow patch of mud (a trap), the murk too thick for the lantern light, and a huge gold shape in it: the
    // great carp, still alive. Too much for a few people: the town's help and a plan (Nishina-san's, for Mayor Ōkawa). Ishimaru-san:
    // «It isn't one man's job. If only I'd known that seven years ago.»
    {
      n: 3, gate: 'v.r4', title: '[水路|すいろ] へ', en: 'Into the tunnel',
      words: [
        [21, '[太陽光|たいようこう]', 'sunlight; solar power (太陽光で充電: charged by sunlight)', 4],
        [22, '[物理|ぶつり]', 'physics', 4],
        [23, 'したがって', 'therefore, so (in an explanation)', 4],
        [24, '[優秀|ゆうしゅう]', 'excellent, outstanding (at one’s work)', 4],
        [25, '[粒|つぶ]', 'grain (砂の粒: a grain of sand)', 4],
        [26, '[詰|つ]まる', 'be blocked, be clogged (泥で詰まる: clogged with mud)', 4],
        [27, '[探|さぐ]る', 'feel around for, probe (棒で探る: probe with a pole)', 4],
        [28, '[安易|あんい]', 'too easy, careless (安易に考えるな: don’t take it lightly)', 4],
        [29, '[逃|のが]す', 'miss, let slip (チャンスを逃す: miss a chance)', 4],
        [30, '[対策|たいさく]', 'measures, a plan to deal with something', 4],
      ],
      phrases: [
        { k: 3, t: '[一朝一夕|いっちょういっせき] に は いかない 。', en: 'It can’t be done in one morning and one evening.', note: 'A big, old problem built up over a long time, and it won’t be fixed overnight either. 一朝一夕: «one morning, one evening», a very short time.' },
      ],
      steps: [
        { who: 'v.guide', t: '[今日|きょう] は いよいよ [水路|すいろ] へ [入|はい]る ん だ な 。 [古|ふる]い [水路|すいろ] は 、 [四百年|よんひゃくねん] [以上|いじょう] [前|まえ] に できた 。 ベスペラ で いちばん [古|ふる]い もの だ 。', en: 'So today you go into the tunnel at last. The old water tunnel was built over four hundred years ago: it’s the oldest thing in Vespera.' },
        { who: 'v.guide', t: '[七年|ななねん] 、 だれ も [手入|てい]れ を して いない 。 [中|なか] が どう なって いる か 、 だれ も [知|し]らない 。 おれ と チセ は 、 [入|い]り[口|ぐち] で [待|ま]って いる よ 。', en: 'Seven years with nobody looking after it: what it’s like in there now, nobody knows. Chise and I will wait for you at the mouth.' },
        { who: 'v.kid', t: 'わたし も [入|はい]りたい … まあ 、 いい や 。 おじいちゃん と いる 。 あ 、 [仁科|にしな] さん が [来|き]た ！', en: 'I want to go in too… Oh well, never mind. I’ll stay with Grandpa. Oh, here comes Nishina-san!' },
        { pick: { q: 'Who will wait for the party at the tunnel’s mouth?', opts: ['Mr. Kamei and Chise.', 'Ishimaru-san and Nishina-san.', 'Nobody: everyone goes in.'], a: 0,
          why: 'おれ と チセ は 、 [入|い]り[口|ぐち] で [待|ま]って いる: Mr. Kamei and Chise wait at the mouth; his back won’t take the towpath.' } },
        { who: 'v.eng', t: '[一人|ひとり] ずつ 、 ヘルメット と ロープ と ランタン です 。 ランタン は [太陽光|たいようこう] で [充電|じゅうでん] して あります 。 [宗助|そうすけ] さん が 、 [風|かぜ] で [消|き]えない [提灯|ちょうちん] も [作|つく]って くれました 。', en: '(Nishina-san, her arms full of gear) One each: a helmet, a rope and a lantern. The lanterns are charged by sunlight. And Sōsuke-san made us paper lanterns that won’t blow out in the wind.' },
        { who: 'v.eng', t: '[水路|すいろ] の [中|なか] は [暗|くら]い です 。 ルール は [一|ひと]つ 。 [一人|ひとり] で [歩|ある]かない こと 。 [安全|あんぜん] が [一番|いちばん] です 。', en: 'It’s dark in the tunnel. There’s one rule: nobody walks on their own. Safety comes first.' },
        { listen: { t: '[一人|ひとり] で [歩|ある]かない こと 。', en: 'Nobody walks on their own.',
          opts: ['Nobody may go off on their own.', 'Nobody may carry a lantern.', 'Everyone must walk in silence.'], a: 0 } },
        { who: 'v.eng', t: '[水門|すいもん] の [間|ま] に は 、 レバー が [三本|さんぼん] あります 。 まず [黄色|きいろ] 。 [中|なか] の [空気|くうき] を [抜|ぬ]きます 。 [次|つぎ] に [青|あお] 、 [下|した] の [水門|すいもん] です 。 [最後|さいご] に [赤|あか] 、 [上|うえ] の [水門|すいもん] です 。', en: 'In the sluice hall there are three levers. First the yellow: it lets the trapped air out. Next the blue: the lower sluice. Last the red: the upper sluice.' },
        { who: 'v.eng', t: '[赤|あか] を [先|さき] に [引|ひ]く と 、 [水|みず] が [一度|いちど] に [来|き]ます 。 [物理|ぶつり] の [問題|もんだい] です 。 したがって 、 [順番|じゅんばん] は [絶対|ぜったい] に [守|まも]って ください 。', en: 'Pull the red first, and all the water comes at once. It’s physics. So please keep to the order, whatever happens.' },
        { say: { en: 'Say the order back to Nishina-san: first the yellow, next the blue, last the red.', frame: 'まず ___ 、 [次|つぎ] に ___ 、 [最後|さいご] に ___ 。', model: 'まず [黄色|きいろ] 、 [次|つぎ] に [青|あお] 、 [最後|さいご] に [赤|あか] です 。',
          want: [['まず', '[黄色|きいろ]', '[最後|さいご]', '[赤|あか]']] } },
        { who: 'v.guide', t: 'ノッポ は 、 [鉄|てつ] の [扉|とびら] の [前|まえ] で [待|ま]って いる 。 [遅|おく]れたら [一人|ひとり] で [入|はい]る 、 と [言|い]って いた ぞ 。 さあ 、 [早|はや]く [行|い]け ！', en: 'Beanpole’s waiting at the iron door. He said if you’re late, he’s going in on his own. Go on, quick!' },
        { go: { spot: 'tunnel.silt', label: 'Look into the silt chamber' }, label: 'The silt chamber', why: 'Go up to the iron door by the tunnel’s mouth, where Ishimaru-san is waiting, and go in with him and Nishina-san: pull the sluice hall’s levers in order, light the echo gallery’s lanterns, unlock the grille, and reach the silt chamber.' },
        { who: 'v.keeper', t: 'レバー は [順番|じゅんばん] どおり 。 [回廊|かいろう] の [提灯|ちょうちん] も [点|つ]いた 。 … [若|わか]い の に 、 [優秀|ゆうしゅう] だ な 、 [水道局|すいどうきょく] の 。', en: '(to Nishina-san) Levers in the right order. The gallery’s lanterns lit. …Young as you are, you’re good at this, water bureau.' },
        { who: 'mimo', t: 'どろだま も 、 [静|しず]かに なったら 、 きれい な [砂|すな] の [粒|つぶ] に なった ね 。 … ここ が [泥|どろ] の [間|ま] ？ [古|ふる]い [舟|ふね] が はまって る 。 [水路|すいろ] が [泥|どろ] で [詰|つ]まって る ！', en: 'And the silt clumps, once they calmed down, turned into grains of clean sand. …So this is the silt chamber? There’s an old boat stuck here. The whole channel is clogged with mud!' },
        { word: 25, en: 'grain (the clumps settled into clean sand: 砂の___)' },
        { who: 'v.eng', t: 'この [泥|どろ] は 、 [一日|いちにち] で たまった ん じゃ ありません 。 [七年分|ななねんぶん] です 。 これ は 「 [一朝一夕|いっちょういっせき] に は いかない 」 です ね 。', en: 'This mud didn’t pile up in a day. It’s seven years’ worth. This is a case of «it can’t be done overnight», isn’t it?' },
        { who: 'v.keeper', t: '[止|と]まれ ！ その [泥|どろ] は わな だ 。 [棒|ぼう] で [探|さぐ]る と 、 [下|した] が [空|から]っぽ だ 。 [水|みず] を [安易|あんい] に [考|かんが]える な 。', en: 'Stop! That mud is a trap. Probe it with a pole: it’s hollow underneath. Don’t take the water lightly.' },
        { gram: 'sae_koso', say: { en: 'Hold up your lantern, and tell the others: the murk is so thick, not even the lantern light gets through.', frame: '[濁|にご]り が [濃|こ]くて 、 ___ 。', model: '[濁|にご]り が [濃|こ]くて 、 [提灯|ちょうちん] の [光|ひかり] さえ [届|とど]きません 。',
          want: [['さえ']],
          no: [{ has: ['こそ [届|とど]'], tip: '«Not even»: さえ + a negative. こそ stresses «this very one».' }] } },
        { who: 'mimo', t: '[待|ま]って … [濁|にご]り の [中|なか] で 、 [何|なに] か [動|うご]いた ！ [金色|きんいろ] の … すごく [大|おお]きい ！', en: 'Wait… something moved in the murk! Something gold… and huge!' },
        { who: 'v.keeper', t: 'あれ は … [大鯉|おおごい] だ 。 [生|い]きて いる 。 [七年|ななねん] も … まだ [生|い]きて いる …', en: '(very quietly) That’s… the great carp. It’s alive. Seven years… and still alive…' },
        { pick: { q: 'What moved in the murk?', opts: ['Something huge and gold: the great carp, still alive.', 'A lantern someone dropped years ago.', 'A silt clump, settling into sand.'], a: 0,
          why: '[大鯉|おおごい] だ 。 [生|い]きて いる: it’s the great carp. It’s alive.' } },
        { who: 'v.eng', t: 'また [濁|にご]って きた ！ [危|あぶ]ない です 。 チャンス は [逃|のが]したく ない けど 、 わたしたち だけ で は [無理|むり] です 。', en: 'It’s churning up again! It’s dangerous. I don’t want to miss our chance, but the few of us can’t do this alone.' },
        { say: { en: 'Say what you all need before you come back: the whole town’s help, and a plan.', frame: '___ が [必要|ひつよう] です 。', model: '[町|まち] の みんな の [助|たす]け と 、 [計画|けいかく] が [必要|ひつよう] です 。',
          want: [['[助|たす]け', '[計画|けいかく]'], ['[町|まち]', '[計画|けいかく]'], ['みんな', '[計画|けいかく]'], ['[手伝|てつだ]', '[計画|けいかく]'], ['[協力|きょうりょく]', '[計画|けいかく]']] } },
        { who: 'v.eng', t: 'そう です ね 。 [町|まち] じゅう で [対策|たいさく] を [考|かんが]えましょう 。 [大川|おおかわ] [町長|ちょうちょう] に [出|だ]す [計画|けいかく] を 、 [今夜|こんや] [書|か]きます 。', en: 'Exactly. The whole town needs to work out how to deal with this. I’ll write a plan for Mayor Ōkawa tonight.' },
        { who: 'v.keeper', t: 'これ は 、 おれ [一人|ひとり] の [仕事|しごと] じゃ ない 。 みんな の [仕事|しごと] だ 。 … [七年前|ななねんまえ] に 、 わかって いれば な 。', en: 'This isn’t one man’s job. It’s everyone’s. …If only I’d understood that seven years ago.' },
        { who: 'mimo', t: 'はじめて の [地下|ちか] の [川|かわ] … ちょっと こわい けど 、 かっこいい ！ [大鯉|おおごい] 、 [待|ま]って て ね 。 また [来|く]る から ！', en: 'My first real underground river… a bit scary, but so cool! Great carp, wait for us: we’ll be back!' },
      ],
    },
    // ---------------------------------------------------------------- 4 «大鯉» (after 10 line chapters, with the keeper's ch3, the
    // engineer's ch3 and the mayor's ch2): Ishimaru-san has told the storm night (his line), the plan is ready and the rules are stamped.
    // At the pier Mr. Kamei sings his verse of the boat song (ja_vferry.js's chapter 5, quoted) and you answer it; he and Chise wait at
    // the mouth. Errand tunnel.gate: VG2's boat song in the silt chamber and the calm boss (VES.beforeErrand), never retold here. After it:
    // the murk settles, gold light rises, the carp looks at Ishimaru-san («it doesn't blame me»), swishes its tail and swims into the lake
    // behind the gate (〜まま: shut in since the storm). Errand tunnel.wheel: VG2's wheel scene, «today we turn it together». The level is
    // back at the red line; Nishina-san's recorded message to her chief, and her praise of the keeper. Back at the pier (v.guide): the
    // boats afloat, the lanterns swaying, Tatsu-san vindicated, Mayu's stream (people who wrote Vespera off now search for the Dragon
    // Gate), 災い転じて福となす, and Mr. Kamei trades his best tea for the whole story.
    {
      n: 4, gate: 'v.deep', title: '[大鯉|おおごい]', en: 'The great carp',
      words: [
        [31, '[共|とも]に', 'together (with), side by side', 4],
        [32, '[健全|けんぜん]', 'healthy, sound (健全な流れ: a healthy flow)', 4],
        [33, '[録音|ろくおん]', 'recording; record (a voice message)', 4],
        [34, '[有能|ゆうのう]', 'capable, able (good at one’s job)', 4],
        [35, '[検索|けんさく]する', 'search (online)', 4],
        [36, '[投稿|とうこう]する', 'post (online)', 4],
        [37, '[記事|きじ]', 'article (in the news)', 4],
        [38, '[報|ほう]じる', 'report (in the news)', 4],
        [39, '[活発|かっぱつ]', 'lively, active (コメントが活発: the comments are buzzing)', 4],
      ],
      phrases: [
        { k: 4, t: '[災|わざわ]い [転|てん]じて [福|ふく] と [為|な]す 。', en: 'Turn a misfortune into a blessing.', note: 'Make something good come out of a disaster: the trouble itself becomes the start of better days. Said when a bad turn ends up helping.' },
      ],
      steps: [
        { who: 'v.guide', t: 'ノッポ から 、 あの [夜|よる] の こと を [聞|き]いた だろう ？ おれ も [聞|き]いた 。 [七年|ななねん] たって 、 やっと だ 。', en: 'Beanpole told you about that night, didn’t he? He told me too. Seven years, and at last.' },
        { who: 'v.guide', t: '[仁科|にしな] さん の [計画|けいかく] も できた 。 [町長|ちょうちょう] の ルール に も ハンコ が [押|お]された 。 [舟歌|ふなうた] を [覚|おぼ]えて いる か ？ おれ が [歌|うた]う 。 [答|こた]えて くれ 。 「 じいさん の [舟|ふね] は まき を [焚|た]き 、 [親父|おやじ] の [舟|ふね] は [石炭|せきたん] 、 [今|いま] の [舟|ふね] は [石油|せきゆ] で [走|はし]る …… [辰|たつ] の [舟|ふね] は [腕|うで] [一本|いっぽん] ！ 」', en: 'Nishina-san’s plan is ready, and the mayor’s rules have their stamp. Remember the boat song? I sing, you answer: «Grandpa’s boat burned firewood, Dad’s boat burned coal, today’s boats run on oil… Tatsu’s boat runs on arm power alone!»' },
        { say: { en: 'Sing the boat song’s answer part, the one Tatsu-san taught you, nice and loud!', frame: '___ ！', model: 'ヨイサ 、 [漕|こ]げ ！',
          want: [['ヨイサ', '[漕|こ]げ']] } },
        { who: 'v.guide', t: 'よし ！ この [歌|うた] は 、 [川|かわ] を [落|お]ち[着|つ]かせる 。 [行|い]って こい 。 おれ と チセ は [入|い]り[口|ぐち] で [待|ま]って る 。 いい か 、 [戦|たたか]う な 。 [聞|き]け 。', en: 'Good! That song calms the river. Off you go: Chise and I will wait at the mouth. And remember: don’t fight. Listen.' },
        { go: { spot: 'tunnel.gate', label: 'Go to the Dragon Gate' }, label: 'The Dragon Gate', why: 'Go back into the tunnel with Ishimaru-san and Nishina-san. In the silt chamber, sing the boat song’s answer to calm the water; then go on to the Dragon Gate and face the murk around the great carp. Don’t fight it: ask why, listen, comfort.' },
        { who: 'mimo', t: '[濁|にご]り が ゆっくり [沈|しず]んで いく … [水|みず] が [澄|す]んだ ！ [底|そこ] から 、 [金色|きんいろ] の [光|ひかり] が [上|のぼ]って くる …', en: 'The murk is slowly sinking… the water’s clear! Golden light is rising from the bottom…' },
        { who: 'v.keeper', t: '[大鯉|おおごい] が [泳|およ]いで きて 、 おれ を [見|み]た 。 その とき 、 わかった 。 あいつ は 、 おれ を [責|せ]めて いない 。', en: 'The great carp swam over and looked at me. And in that moment I knew: it doesn’t blame me.' },
        { who: 'v.eng', t: 'しっぽ を [振|ふ]って 、 [一回|いっかい] [回|まわ]って … [竜門|りゅうもん] の [奥|おく] の [湖|みずうみ] へ [泳|およ]いで いきました 。 [自由|じゆう] に なった ん です 。', en: 'It swished its tail, circled once… and swam off into the lake behind the Dragon Gate. It’s free.' },
        { gram: 'mama', say: { en: 'Nishina-san asks how long the carp was stuck there. Answer with 〜まま: ever since the storm night, it had stayed shut in at the gate.', frame: 'あの [嵐|あらし] の [夜|よる] から 、 ___ まま でした 。', model: 'あの [嵐|あらし] の [夜|よる] から 、 [大鯉|おおごい] は [門|もん] に [閉|と]じ[込|こ]められた まま でした 。',
          want: [['まま']] } },
        { who: 'v.keeper', t: '[行|い]く ぞ 、 [車輪|しゃりん] だ 。 [七年前|ななねんまえ] 、 おれ [一人|ひとり] で は [回|まわ]せなかった 。 [今日|きょう] は 、 [共|とも]に [回|まわ]す 。', en: 'Come on, the wheel. Seven years ago I couldn’t turn it on my own. Today we turn it together.' },
        { go: { spot: 'tunnel.wheel', label: 'Turn the great wheel' }, label: 'The great wheel', why: 'The murk is gone, and the great iron wheel beside the Dragon Gate can be reached. Turn it together with Ishimaru-san and Nishina-san.' },
        { who: 'v.eng', t: '[竜門|りゅうもん] が [開|ひら]いた ！ [水|みず] の [音|おと] を [聞|き]いて ください ！ ピッ … もう [赤|あか]い [線|せん] まで [来|き]ました 。 これ で 、 [川|かわ] の [流|なが]れ は [健全|けんぜん] に [戻|もど]ります 。', en: 'The Dragon Gate’s open! Listen to that water! Beep… it’s already up to the red line. Now the river’s flow will be healthy again.' },
        { who: 'v.eng', t: '[局長|きょくちょう] に [電話|でんわ] … また [留守番電話|るすばんでんわ] です ！ じゃあ 、 [録音|ろくおん] します 。 「 [局長|きょくちょう] 、 [仁科|にしな] です 。 [竜門|りゅうもん] が [開|ひら]きました 。 [水位|すいい] は [元|もと] に [戻|もど]りました 。 」', en: 'I’ll call my chief… the answering machine again! Fine, I’ll record a message: «Chief, it’s Nishina. The Dragon Gate is open. The water level is back to normal.»' },
        { listen: { t: '[竜門|りゅうもん] が [開|ひら]きました 。 [水位|すいい] は [元|もと] に [戻|もど]りました 。', en: 'The Dragon Gate is open. The water level is back to normal.',
          opts: ['The gate is open, and the water is back to normal.', 'The gate is still stuck, and the water is dropping.', 'The gate is open, but the town is flooding.'], a: 0 } },
        { who: 'v.eng', t: '[石丸|いしまる] さん 、 わたし の データ より 、 [石丸|いしまる] さん の [耳|みみ] の ほう が [正確|せいかく] でした 。 [水道局|すいどうきょく] に も 、 こんな に [有能|ゆうのう] な [人|ひと] は いません 。', en: 'Ishimaru-san, your ears were more accurate than all my data. There’s nobody that capable at the water bureau, either.' },
        { who: 'v.keeper', t: '… ふん 。 [褒|ほ]めて も [何|なに] も [出|で]ん ぞ 。 さあ 、 [町|まち] へ [戻|もど]る 。 [亀井|かめい] の やつ 、 [水|みず] の [音|おと] を [聞|き]いたら 、 [腰|こし] の こと も [忘|わす]れて [桟橋|さんばし] へ [走|はし]りだす ぞ 。', en: '…Hmph. Flattery won’t get you anything. Now, back to town. The moment Kamei hears that water, he’ll forget all about his back and go running down to his pier.' },
        { go: 'v.guide', label: 'Back to Mr. Kamei', why: 'Hurry back down to the old town: the river is rising, and Mr. Kamei is waiting at his pier.' },
        { who: 'v.guide', t: '[見|み]ろ ！ [川|かわ] が [戻|もど]って きた 。 [舟|ふね] が みんな [浮|う]いて いる ！ [橋|はし] の [鯉|こい] [提灯|ちょうちん] が [風|かぜ] に [揺|ゆ]れて 、 [町|まち] じゅう の [人|ひと] が [出|で]て きた ぞ ！', en: 'Look! The river’s back, and every boat is afloat! The carp lanterns on the bridges are swaying in the wind, and the whole town has come out!' },
        { say: { en: 'Tell Mr. Kamei the news: the great carp is free, and the Dragon Gate is open.', frame: '[大鯉|おおごい] は ___ 。', model: '[大鯉|おおごい] は [自由|じゆう] に なりました 。 [竜門|りゅうもん] も [開|ひら]きました ！',
          want: [['[自由|じゆう]', '[開|ひら]'], ['[大鯉|おおごい]', '[開|ひら]'], ['[自由|じゆう]', '[開|あ]']] } },
        { who: 'v.ferry', t: '[何|なん] です って ？ [本当|ほんとう] に [大鯉|おおごい] を [見|み]た ん です か ？ [子|こ]ども の ころ 、 わたし も [見|み]た と [言|い]ったら 、 だれ も [信|しん]じて くれません でした 。', en: '(Tatsu-san, rowing past, nearly drops his oar) What’s that? You really saw the great carp? When I was a boy I said I’d seen it too, and nobody believed me.' },
        { who: 'v.stream', t: 'ずっと [配信|はいしん] して いました ！ [前|まえ] は 「 ベスペラ は もう [終|お]わり 」 って コメント ばかり 。 でも [今|いま] は 、 みんな 「 [竜門|りゅうもん] 」 を [検索|けんさく]して います ！', en: '(Mayu, phone held high) I’ve been streaming the whole time! The comments used to be all «Vespera’s finished». But now everyone is searching for «the Dragon Gate»!' },
        { who: 'v.stream', t: 'さっき [投稿|とうこう]した [動画|どうが] も 、 ネット の [記事|きじ] に なりました 。 ニュース でも [報|ほう]じて います よ 。 コメント も すごく [活発|かっぱつ] です ！', en: 'The video I posted a moment ago has already turned into an article online. The news is reporting it too. And the comments are buzzing!' },
        { word: 36, en: 'post (online) (the video Mayu ___ed)' },
        { pick: { q: 'How has the talk online changed?', opts: ['People used to say Vespera was finished; now everyone is searching for the Dragon Gate.', 'People used to love Vespera; now everyone is afraid of floods.', 'Nobody online has ever heard of Vespera.'], a: 0,
          why: '[前|まえ] は 「 ベスペラ は もう [終|お]わり 」 … [今|いま] は 、 みんな 「 [竜門|りゅうもん] 」 を [検索|けんさく]して います: before, «Vespera’s finished»; now everyone searches for the Dragon Gate.' } },
        { who: 'v.guide', t: '[今度|こんど] は 、 [町|まち] の みんな が [力|ちから] を [合|あ]わせた 。 あの [嵐|あらし] が 、 [町|まち] を [一|ひと]つ に した ん だ 。 「 [災|わざわ]い [転|てん]じて [福|ふく] と [為|な]す 」 だ な 。', en: 'This time the whole town pulled together. That storm ended up making the town one. «Turn a misfortune into a blessing», eh?' },
        { who: 'v.guide', t: '[大川|おおかわ] [町長|ちょうちょう] が 、 みんな の [前|まえ] で まつり の [日|ひ] を [発表|はっぴょう] する そう だ 。 [竜門|りゅうもん] まつり が [帰|かえ]って くる ！', en: 'Mayor Ōkawa is going to announce the festival’s date in front of everyone. The Dragon Gate Festival is coming back!' },
        { who: 'v.guide', t: 'さあ 、 [取|と]り[引|ひ]き だ 。 [竜門|りゅうもん] で あった こと を ぜんぶ [話|はな]して くれ 。 おれ は いちばん いい お[茶|ちゃ] を [入|い]れる 。 ゆっくり 、 [一言|ひとこと] も [残|のこ]さず に な 。', en: 'Now, let’s make a trade: tell me everything that happened at the Dragon Gate, and I’ll make you my very best tea. Take your time, and don’t leave out a single word.' },
      ],
    },
    // ---------------------------------------------------------------- 5 «竜門まつり» (after 18 line chapters, with the captain's ch4 and
    // the mayor's ch5): the festival's first night. The trains are packed; Mr. Kamei makes you tonight's guide and goes to sit by the
    // stage. Your tour group at the night market's gate (market.gate): Segawa-san, who came to the market here by boat as a young woman
    // (and changed money at the station: the stalls like small change), her grandson Kanata (the noon train from Meridiana, half a year of
    // pocket money, the map folded small in his pocket), and Manabe-san, the editor-in-chief of a Meridiana school paper, who writes its
    // science section (her city's meridian line: noon there, evening glow here). On the big bridge (old.bridge): the best spot for the play;
    // the legend (鯉の滝登り); the town's own story told by you; Mayor Ōkawa's short opening; Miura-san hosts: over three thousand
    // visitors. At the water stage (old.stage): Chise narrates (she froze at a school reading two years ago; she freezes for a second, you
    // cheer her on); Tsuruta-san plays the immortal, Hikari the little carp asks the mud monster (Daimon-san) why it's angry and listens;
    // the silt settles, the carp leaps. A gold light comes down the river: the gate of lanterns (old.lanterngate), and VG3's leap scene
    // (js/ves/ves_fest.js, VES.beforeErrand): the great carp leaps through the arch and becomes a dragon. The play came true. Mr. Kamei
    // gives you the golden scale the carp left on the water stage (the keepsake, icon 'scale'), to keep with his guide's flag: full marks,
    // he's proud, you're Vespera's guide now (老いては子に従え)… though tomorrow's tea is still his to make. Warm, short, no speech.
    {
      n: 5, gate: 'v.fest', title: '[竜門|りゅうもん] まつり', en: 'The Dragon Gate Festival',
      words: [
        [40, 'こんばんは', 'good evening', 1],
        [41, '[正午|しょうご]', 'noon (正午の電車: the noon train)', 4],
        [42, '[両替|りょうがえ]する', 'change (money) (into small change, or another currency)', 4],
        [43, '[折|お]りたたむ', 'fold up (地図を折りたたむ: fold a map up)', 4],
        [44, '[編集長|へんしゅうちょう]', 'editor-in-chief', 4],
        [45, '[欄|らん]', 'section, column (of a paper) (科学の欄: the science section)', 4],
        [46, '[司会|しかい]', 'hosting, the MC (今夜の司会: tonight’s host)', 4],
        [47, '[語彙|ごい]', 'vocabulary', 4],
        [48, '[満点|まんてん]', 'full marks, perfect', 4],
        [49, '[誇|ほこ]らしい', 'proud (of someone or something)', 4],
      ],
      phrases: [
        { k: 5, t: '[鯉|こい] の [滝登|たきのぼ]り 。', en: 'The carp climbs the waterfall.', note: 'From the old legend: a carp that climbs the falls at the Dragon Gate becomes a dragon. Said of someone who rises fast and far in life by their own effort.' },
        { k: 6, t: '[老|お]いて は [子|こ] に [従|したが]え 。', en: 'When you’re old, follow the young.', note: 'Once you grow old, let the younger ones lead and go along with them. Often said with a smile by an older person handing something over.' },
      ],
      keep: { ja: '[金色|きんいろ] の [鱗|うろこ]', en: 'A golden scale the great carp left on the water stage the night it became a dragon: keep it with Mr. Kamei’s guide’s flag', icon: 'scale' },
      steps: [
        { who: 'v.guide', t: '[今夜|こんや] は [竜門|りゅうもん] まつり だ ！ [夕方|ゆうがた] の [電車|でんしゃ] も 、 お[客|きゃく]さん で いっぱい だった 。', en: 'Tonight’s the Dragon Gate Festival! Even the evening trains came in packed with visitors.' },
        { who: 'v.guide', t: '[今夜|こんや] の ガイド は 、 あなた だ 。 おれ は [舞台|ぶたい] の そば に [座|すわ]って 、 お[芝居|しばい] を [見|み]る 。 お[客|きゃく]さん が [夜市|よいち] の [門|もん] で [待|ま]って いる よ 。 [行|い]って おいで ！', en: 'Tonight the guide is you. I’m going to sit by the stage and watch the play. Your visitors are waiting at the night market’s gate: off you go!' },
        { go: { spot: 'market.gate', label: 'Meet your tour group' }, label: 'The night market’s gate', why: 'Your tour group is waiting under the night market’s gate arch. Go and meet them: tonight you’re Vespera’s guide.' },
        { who: 'segawa', t: 'こんばんは 、 ガイド さん ！ わたし ね 、 [若|わか]い ころ 、 [毎月|まいつき] [舟|ふね] で ベスペラ の [市|いち] に [来|き]て いた の よ 。 [五十年|ごじゅうねん] ぶり ！ この [子|こ] は [孫|まご] の カナタ 。', en: '(a lively old lady with a cane) Good evening, guide! You know, when I was young I came over to Vespera’s market by boat every month. Fifty years since! This is my grandson, Kanata.' },
        { who: 'kanata', t: 'ぼく 、 [正午|しょうご] の [電車|でんしゃ] で メリディアナ から [来|き]た ん だ ！ [地図|ちず] も [小|ちい]さく [折|お]りたたんで 、 ポケット に [入|い]れて きた ！', en: '(about eight, a coin purse round his neck) I came from Meridiana on the noon train! And I folded the map up small and brought it in my pocket!' },
        { who: 'segawa', t: '[屋台|やたい] は [小銭|こぜに] が いい から 、 [駅|えき] で [両替|りょうがえ]して きた の 。 カナタ は お[小遣|こづか]い を [半年|はんとし] ためた の よ 。', en: 'The stalls like small change, so I changed some money at the station. And Kanata saved up his pocket money for half a year.' },
        { gram: 'ni_totte', say: { en: 'Welcome your group the way a guide does: good evening, and as Vespera’s guide, you welcome everyone to the Dragon Gate Festival.', frame: 'こんばんは ！ ___ と して 、 ___ 。', model: 'こんばんは ！ ベスペラ の ガイド と して 、 [皆|みな]さん を [竜門|りゅうもん] まつり に [歓迎|かんげい] します ！',
          want: [['と して', 'ガイド']],
          no: [{ has: ['ガイド に とって'], tip: 'In the role of: として. にとって is «from someone’s point of view».' }] } },
        { who: 'manabe', t: 'メリディアナ の [高校|こうこう] で 、 [学校|がっこう] [新聞|しんぶん] の [編集長|へんしゅうちょう] を して います 。 [来月|らいげつ] の [新聞|しんぶん] に 、 ベスペラ の こと を [書|か]きたい ん です 。', en: '(a student with a notebook and a camera) I’m the editor-in-chief of my high school’s paper in Meridiana. I want to write about Vespera for next month’s issue.' },
        { who: 'manabe', t: 'わたし の [担当|たんとう] は 、 [科学|かがく] の [欄|らん] です 。 メリディアナ に は [子午線|しごせん] が あって 、 [太陽|たいよう] が その [線|せん] に [来|く]る と [正午|しょうご] です 。 あちら が 「 [正午|しょうご] 」 なら 、 ここ は 「 [夕|ゆう]ばえ 」 です ね ！', en: 'I write the science section. In Meridiana there’s a meridian line: when the sun crosses it, it’s noon. If over there is «noon», then here is «evening glow»!' },
        { who: 'kanata', t: 'ぼく 、 [鯉|こい] の お[面|めん] も [買|か]いたい ！ ガイド さん 、 どこ から [行|い]く の ？', en: 'And I want to buy a carp mask! Guide, where do we go first?' },
        { go: { spot: 'old.bridge', label: 'Show them the big bridge' }, label: 'The big bridge', why: 'Lead your group along the river, past the stalls, to the big old bridge, and tell them the story of the Dragon Gate.' },
        { who: 'segawa', t: 'この [大|おお]きな [橋|はし] 、 [覚|おぼ]えて いる わ ！ ここ から [水上舞台|すいじょうぶたい] を [見|み]る の が 、 いちばん よ 。', en: 'I remember this big bridge! Looking down at the water stage from up here: there’s no better spot.' },
        { who: 'manabe', t: 'ガイド さん 、 「 [鯉|こい] の [滝登|たきのぼ]り 」 って 、 どういう [意味|いみ] です か ？', en: 'Guide, what does «the carp climbs the waterfall» mean?' },
        { say: { en: 'Tell Manabe-san what the legend says: a carp that climbs the waterfall at the Dragon Gate becomes a dragon.', frame: '[伝説|でんせつ] で は 、 ___ 。', model: '[伝説|でんせつ] で は 、 [竜門|りゅうもん] の [滝|たき] を [登|のぼ]った [鯉|こい] は 、 [竜|りゅう] に なります 。',
          want: [['[登|のぼ]', '[竜|りゅう]'], ['[鯉|こい]', '[竜|りゅう] に'], ['[滝|たき]', '[竜|りゅう]']] } },
        { who: 'segawa', t: 'そう そう ！ [若|わか]い [人|ひと] が ぐんぐん [出世|しゅっせ] する こと も 、 「 [鯉|こい] の [滝登|たきのぼ]り 」 と [言|い]う の よ 。', en: 'That’s right! And when a young person rises fast in the world, we call that «the carp climbing the waterfall» too.' },
        { say: { en: 'Now tell the group the town’s own story: seven years ago a storm stopped the Dragon Gate, and this year the whole town opened it again.', frame: '[七年前|ななねんまえ] 、 ___ 。', model: '[七年前|ななねんまえ] 、 [嵐|あらし] で [竜門|りゅうもん] が [止|と]まりました 。 [今年|ことし] 、 [町|まち] の みんな で もう [一度|いちど] [開|ひら]きました 。',
          want: [['[嵐|あらし]', '[開|ひら]'], ['[七年|ななねん]', '[開|ひら]'], ['[竜門|りゅうもん]', '[開|ひら]'], ['[嵐|あらし]', '[開|あ]']] } },
        { who: 'v.mayor', t: '[皆|みな]さま 、 こんばんは 。 … [七年|ななねん] 、 [待|ま]ちました 。 [今夜|こんや] 、 [竜門|りゅうもん] まつり を … [開|ひら]きます ！', en: '(Mayor Ōkawa’s voice over the loudspeakers, a little shaky, then firm) Good evening, everyone. …We have waited seven years. Tonight, the Dragon Gate Festival… is open!' },
        { who: 'v.head', t: '[町長|ちょうちょう] の ごあいさつ でした ！ [今夜|こんや] の [司会|しかい] は 、 [夜市|よいち] の [三浦|みうら] です 。 お[客|きゃく]さま は 、 なんと [三千人|さんぜんにん] [以上|いじょう] ！ パレード が [始|はじ]まります 。 [舞台|ぶたい] の ほう へ どうぞ ！', en: '(Miura-san, megaphone in hand) That was the mayor’s greeting! Your host tonight is Miura of the night market. Over three thousand visitors tonight, would you believe! The parade is starting: this way to the stage, everyone!' },
        { go: { spot: 'old.stage', label: 'Watch the play' }, label: 'The water stage', why: 'The hundred carp lanterns are parading down the river, Nagisa-san’s carp boat in front and Hibiki’s band playing. Take your group to the bank by the water stage: the play is about to begin.' },
        { who: 'v.guide', t: '[来|き]た か 。 [隣|となり] に [座|すわ]れ 。 チセ を [見|み]て ごらん 。 [二年前|にねんまえ] 、 [学校|がっこう] の [朗読会|ろうどくかい] で 、 [一言|ひとこと] も [読|よ]めなかった 。 それ から [本|ほん] を たくさん [読|よ]んで 、 [語彙|ごい] も [増|ふ]えた ん だ 。', en: 'There you are. Sit by me. Look at Chise. Two years ago, at a school reading, she couldn’t read out a single word. Since then she’s read heaps of books, and her vocabulary has grown.' },
        { who: 'v.kid', t: 'む … [昔|むかし] … [昔|むかし] …', en: '(Chise, at the edge of the stage, the whole river silent) Long… long… ago…' },
        { say: { en: 'Chise has frozen, and she’s looking right at you. Cheer her on: she can do it!', frame: 'チセ 、 ___ ！', model: 'チセ 、 がんばって ！ [大丈夫|だいじょうぶ] 、 できる よ ！',
          want: [['がんばれ'], ['がんばって'], ['[頑張|がんば]'], ['[大丈夫|だいじょうぶ]'], ['できる']] } },
        { who: 'v.kid', t: '[昔|むかし] 、 [昔|むかし] 、 [小|ちい]さな [鯉|こい] が いました 。 [鯉|こい] は 、 [竜門|りゅうもん] を こえたい と [思|おも]って いました 。 でも 、 [泥|どろ] の [怪物|かいぶつ] が [川|かわ] を ふさいで いました …', en: '(clear and strong now) Long, long ago, there was a little carp. The carp wanted to leap the Dragon Gate. But a mud monster was blocking the river…' },
        { who: 'v.stage', t: '[小|ちい]さな [鯉|こい] よ 、 [川|かわ] の [精|せい] を [探|さが]す が よい 。 だが 、 [気|き] を つけよ 。 [泥|どろ] の [怪物|かいぶつ] が [待|ま]って おる ぞ ！', en: '(Tsuruta-san, as the old immortal, in his grandest stage voice) Little carp, go and seek the spirit of the river. But beware: the mud monster lies in wait!' },
        { who: 'hikari', t: '[泥|どろ] の [怪物|かいぶつ] さん 、 どうして そんな に [怒|おこ]って いる の ？ [話|はな]して 。 [聞|き]いて いる よ 。', en: '(Hikari, the little carp, swimming right up to the monster) Mr. Mud Monster, why are you so angry? Tell me. I’m listening.' },
        { listen: { t: 'どうして そんな に [怒|おこ]って いる の ？ [聞|き]いて いる よ 。', en: 'Why are you so angry? I’m listening.',
          opts: ['The little carp asks why the monster is angry, and listens.', 'The little carp tells the monster to go away.', 'The little carp challenges the monster to a fight.'], a: 0 } },
        { who: 'daimon', t: 'だれ も … だれ も 、 そんな こと 、 [聞|き]いて くれなかった … うう …', en: '(Daimon-san, the mud monster, his thunder voice gone soft) Nobody… nobody ever asked me that before… (he sinks slowly out of sight)' },
        { who: 'v.kid', t: '[泥|どろ] は [沈|しず]み 、 [水|みず] は [澄|す]みました 。 [小|ちい]さな [鯉|こい] は [跳|は]ねて 、 [竜門|りゅうもん] を こえ …', en: 'The mud sank, and the water ran clear. The little carp leapt, and over the Dragon Gate it went…' },
        { who: 'mimo', t: '[待|ま]って … [川|かわ] を [見|み]て ！ [山|やま] の ほう から 、 [金色|きんいろ] の [光|ひかり] が [泳|およ]いで くる ！ [提灯|ちょうちん] の [門|もん] へ [急|いそ]ごう ！', en: 'Wait… look at the river! A golden light is swimming down from the hill! Quick, to the gate of lanterns!' },
        { go: { spot: 'old.lanterngate', label: 'Watch the gate of lanterns' }, label: 'The gate of lanterns', why: 'A gold light is coming down the river. Run to the gate of lanterns, the arch of a hundred carp lanterns over the river by the water stage, and watch.' },
        { who: 'segawa', t: 'まあ … [本物|ほんもの] の [竜|りゅう] だ わ ！ [八十年|はちじゅうねん] [生|い]きて きて 、 はじめて [見|み]た ！', en: 'My goodness… a real dragon! Eighty years I’ve lived, and that’s the first I’ve ever seen!' },
        { pick: { q: 'What happened at the gate of lanterns?', opts: ['The great carp leapt through it and became a dragon.', 'A boat crashed into the lanterns.', 'The lanterns went out, one by one.'], a: 0,
          why: 'The great carp (大鯉) swam down from the hill, leapt through the gate of lanterns (提灯の門) and became a dragon (竜): the play came true.' } },
        { who: 'manabe', t: 'お[芝居|しばい] の [終|お]わり が 、 [本当|ほんとう] に なった ！ [記事|きじ] の テーマ も [決|き]まりました 。 「 [戦|たたか]わない で 、 [聞|き]く 」 です 。', en: 'The play’s ending came true! And now my article has its theme: «don’t fight; listen».' },
        { who: 'v.guide', t: '[舞台|ぶたい] を [見|み]て ごらん … [大鯉|おおごい] が 、 [鱗|うろこ] を [一枚|いちまい] [残|のこ]して いった 。 [金色|きんいろ] の [鱗|うろこ] だ 。 あなた に あげる 。 おれ の [案内|あんない] の [旗|はた] と 、 [一緒|いっしょ] に [持|も]って いて くれ 。', en: 'Look on the stage… the great carp left a scale behind: a golden one. It’s yours. Keep it with my guide’s flag.' },
        { who: 'v.guide', t: '[今夜|こんや] の ガイド は 、 [満点|まんてん] だった 。 おれ は [誇|ほこ]らしい よ 。 [今日|きょう] から 、 あなた が ベスペラ の ガイド だ 。', en: 'Tonight’s guiding got full marks. I’m proud of you. From today, you’re Vespera’s guide.' },
        { say: { en: 'Answer Mr. Kamei: promise him you’ll take good care of Vespera’s visitors.', frame: '[亀井|かめい] さん 、 ___ 。', model: '[亀井|かめい] さん 、 お[客|きゃく]さん を [大切|たいせつ] に [案内|あんない] します 。',
          want: [['[大切|たいせつ]'], ['[案内|あんない]'], ['がんばります'], ['[頑張|がんば]ります']] } },
        { who: 'v.guide', t: 'よし 。 「 [老|お]いて は [子|こ] に [従|したが]え 」 だ な 。 … でも 、 [明日|あした] の お[茶|ちゃ] は 、 まだ おれ が [入|い]れる ぞ 。', en: 'Good. «When you’re old, follow the young», as they say. …Though tomorrow’s tea, I’m still the one making it.' },
      ],
    },
  ],
});
