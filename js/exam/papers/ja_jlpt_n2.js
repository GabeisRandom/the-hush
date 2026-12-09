'use strict';
// A practice paper in the format of the JLPT N2 (wave X, DESIGN.md 21.35; formats.js FORMATS.jlpt), file 1 of 2: 言語知識（文字・語彙・
// 文法）, mondai 1–9 of the first period (ja_jlpt_n2b.js has the reading, mondai 10–14, and 聴解; MOCK.add joins the two, this file's
// mondai first). Our own sentences, texts and questions in CJK.md's notation; ⟦…⟧ is a word shown as written with no reading over it
// (the kanji-reading and spelling questions). Every task here counts toward 言語知識 (grp 'gengo').
//   問題1 漢字読み 5 · 問題2 表記 5 · 問題3 語形成 5 · 問題4 文脈規定 7 · 問題5 言い換え類義 5 · 問題6 用法 5 ·
//   問題7 文の文法1（文法形式の判断） 12 · 問題8 文の文法2（文の組み立て, the ★ question） 5 · 問題9 文章の文法 5   = 54 items
(() => {
  if (typeof MOCK === 'undefined') return;
  const mc = (ask, opts, words) => ({ type: 'mc', ask, opts, key: 0, words: words || [] });
  const id = s => 'ja.jlpt.n2.' + s;
  const SEL = '１ ・ ２ ・ ３ ・ ４ から いちばん いい もの を ひとつ えらんで ください 。';
  const W = (w, r) => [`⟦${w}⟧`, `${r} (wrong kanji)`];

  MOCK.add('ja', 'jlpt', 'N2', {
    sections: { gendoku: [id('m1'), id('m2'), id('m3'), id('m4'), id('m5'), id('m6'), id('b7'), id('b8'), id('b9')] },
    tasks: [
      // ================================================================ 言語知識（文字・語彙） mondai 1–6, 32 items
      { id: id('m1'), part: 'read', tarea: 1, grp: 'gengo', title: ['[漢字|かんじ] [読|よ]み', 'Kanji reading'],
        intro: ['＿ の ことば の [読|よ]み[方|かた] と して 、 ' + SEL, 'Choose the reading of the underlined word.'],
        text: [['[下線|かせん] の ことば を ひらがな で [読|よ]んで ください 。', 'Read the underlined words in hiragana.']],
        items: [mc(['[会議|かいぎ] で は 、 [自分|じぶん] の [意見|いけん] を ⟦率直⟧ に [話|はな]して ください 。', 'In the meeting, please give your opinion frankly.'], [['そっちょく', 'sotchoku'], ['りっちょく', 'ritchoku'], ['そうちょく', 'sōchoku'], ['そつじき', 'sotsujiki']], ['[率直|そっちょく]']),
          mc(['[雨|あめ] の [日|ひ] が [続|つづ]いて 、 [洗濯物|せんたくもの] が まだ ⟦湿って⟧ いる 。', 'It has rained for days, and the laundry is still damp.'], [['しめって', 'shimette'], ['しめて', 'shimete'], ['しまって', 'shimatte'], ['うるおって', 'uruotte']], ['[湿|しめ]る']),
          mc(['[兄|あに] は [何|なに] を [買|か]う とき も ⟦慎重⟧ で 、 なかなか [決|き]められない 。', 'My older brother is careful whenever he buys anything, and he takes ages to decide.'], [['しんちょう', 'shinchō'], ['しんじゅう', 'shinjū'], ['じんちょう', 'jinchō'], ['しんちょ', 'shincho']], ['[慎重|しんちょう]']),
          mc(['[説明|せつめい] の [足|た]りない ところ は 、 [資料|しりょう] で ⟦補って⟧ ください 。', 'Please use the handout to fill in what the explanation leaves out.'], [['おぎなって', 'oginatte'], ['ともなって', 'tomonatte'], ['うしなって', 'ushinatte'], ['やしなって', 'yashinatte']], ['[補|おぎな]う']),
          mc(['スマートフォン の ⟦普及⟧ に よって 、 [人々|ひとびと] の [生活|せいかつ] は [大|おお]きく [変|か]わった 。', 'With the spread of smartphones, people’s lives have changed a great deal.'], [['ふきゅう', 'fukyū'], ['ふうきゅう', 'fūkyū'], ['ふっきゅう', 'fukkyū'], ['ふきょう', 'fukyō']], ['[普及|ふきゅう]'])] },

      { id: id('m2'), part: 'read', tarea: 2, grp: 'gengo', title: ['[表記|ひょうき]', 'Orthography'],
        intro: ['＿ の ことば を [漢字|かんじ] で [書|か]く とき 、 ' + SEL, 'Choose how the underlined word is written in kanji.'],
        text: [['[下線|かせん] の ことば を [漢字|かんじ] で [書|か]く と 、 どれ です か 。', 'Which is the underlined word in kanji?']],
        items: [mc(['[状況|じょうきょう] に [合|あ]わせて 、 ⟦てきせつ⟧ な [判断|はんだん] を して ください 。', 'Please make a suitable decision that fits the situation.'], [['⟦適切⟧', 'tekisetsu (right)'], W('摘切', 'tekisetsu'), W('敵切', 'tekisetsu'), W('適接', 'tekisetsu')], ['[適切|てきせつ]']),
          mc(['[初|はじ]めて [会|あ]った とき 、 [明|あか]るい [人|ひと] だ と いう ⟦いんしょう⟧ を [受|う]けた 。', 'When we first met, I got the impression of a cheerful person.'], [['⟦印象⟧', 'inshō (right)'], W('印像', 'inshō'), W('引象', 'inshō'), W('印証', 'inshō')], ['[印象|いんしょう]']),
          mc(['この [値段|ねだん] に は [送料|そうりょう] も ⟦ふくまれて⟧ います 。', 'Shipping is included in this price.'], [['⟦含まれて⟧', 'fukumarete (right)'], W('合まれて', 'fukumarete'), W('念まれて', 'fukumarete'), W('吟まれて', 'fukumarete')], ['[含|ふく]む']),
          mc(['[休|やす]み の [間|あいだ] 、 [練習|れんしゅう] を ⟦なまけて⟧ いた ので 、 [体|からだ] が [重|おも]い 。', 'I slacked off on practice during the break, so my body feels heavy.'], [['⟦怠けて⟧', 'namakete (right)'], W('怒けて', 'namakete'), W('急けて', 'namakete'), W('息けて', 'namakete')], ['[怠|なま]ける']),
          mc(['[部長|ぶちょう] は [会議|かいぎ] で いつも ⟦するどい⟧ [質問|しつもん] を する 。', 'The department head always asks sharp questions in meetings.'], [['⟦鋭い⟧', 'surudoi (right)'], W('鈍い', 'surudoi'), W('悦い', 'surudoi'), W('説い', 'surudoi')], ['[鋭|するど]い'])] },

      // (問題3 語形成, which N3 doesn't have: a prefix or suffix for the blank; each item's four are one family, with four different
      // readings, so the options stay apart in rōmaji mode too)
      { id: id('m3'), part: 'read', tarea: 3, grp: 'gengo', title: ['[語形成|ごけいせい]', 'Word formation'],
        intro: ['（ ） に [入|い]れる の に 、 ' + SEL, 'Choose the best prefix or suffix for the blank.'],
        text: [['ことば の [前|まえ] や [後|うし]ろ に つく もの を えらんで ください 。', 'Choose the part that goes before or after the word.']],
        items: [mc(['その [説明|せつめい] は どこ か （ ） [自然|しぜん] で 、 [信|しん]じる こと が できなかった 。', 'Something about that explanation was ( )natural, and I couldn’t believe it.'], [['[不|ふ]', 'fu- (not)'], ['[未|み]', 'mi- (not yet)'], ['[無|む]', 'mu- (without)'], ['[非|ひ]', 'hi- (non-)']], ['[不自然|ふしぜん]']),
          mc(['この [町|まち] で は [高齢|こうれい] （ ） が [進|すす]み 、 [若|わか]い [人|ひと] が [減|へ]って いる 。', 'This town’s population is ag( ), and there are fewer and fewer young people.'], [['[化|か]', '-ization (becoming)'], ['[性|せい]', '-ness (quality)'], ['[的|てき]', '-ic (-like)'], ['[式|しき]', '-style (type)']], ['[高齢化|こうれいか]']),
          mc(['[世代|せだい] が [違|ちが]えば 、 [価値|かち] （ ） が [違|ちが]う の も [当然|とうぜん] だ 。', 'It’s only natural that different generations hold different val( ).'], [['[観|かん]', '-view (outlook)'], ['[心|しん]', '-heart (spirit)'], ['[欲|よく]', '-desire'], ['[力|りょく]', '-power (ability)']], ['[価値観|かちかん]']),
          mc(['[私|わたし] たち の チーム は 、 （ ） [決勝|けっしょう] で [負|ま]けて しまった 。', 'Our team lost in the ( )final.'], [['[準|じゅん]', 'semi-'], ['[副|ふく]', 'vice-'], ['[半|はん]', 'half-'], ['[次|じ]', 'next-']], ['[決勝|けっしょう]']),
          mc(['[冬|ふゆ] は [暖房|だんぼう] を よく [使|つか]う ので 、 [光熱|こうねつ] （ ） が [高|たか]く なる 。', 'We use the heating a lot in winter, so our utility ( ) go up.'], [['[費|ひ]', 'costs'], ['[賃|ちん]', 'fare (wages)'], ['[金|きん]', 'money'], ['[税|ぜい]', 'tax']], ['[光熱費|こうねつひ]'])] },

      { id: id('m4'), part: 'read', tarea: 4, grp: 'gengo', title: ['[文脈|ぶんみゃく] [規定|きてい]', 'Words in context'],
        intro: ['（ ） に [入|い]れる の に 、 ' + SEL, 'Choose the best word for the blank.'],
        text: [['[文|ぶん] に [合|あ]う ことば を えらんで ください 。', 'Choose the word that fits the sentence.']],
        items: [mc(['[会議|かいぎ] で は [賛成|さんせい] した が 、 （ ） を [言|い]えば 、 [私|わたし] は その [計画|けいかく] に [反対|はんたい] だ 。', 'I agreed in the meeting, but if I tell you my ( ), I’m against that plan.'], [['[本音|ほんね]', 'true feelings'], ['[建前|たてまえ]', 'official stance'], ['[偏見|へんけん]', 'prejudice'], ['[常識|じょうしき]', 'common sense']], ['[本音|ほんね]']),
          mc(['[電車|でんしゃ] で [通勤|つうきん] する （ ） は 、 [車内|しゃない] で [本|ほん] が [読|よ]める こと だ 。', 'The ( ) of commuting by train is that you can read on board.'], [['メリット', 'advantage'], ['スキル', 'skill'], ['シフト', 'shift (rota)'], ['コラム', 'column (article)']], ['メリット']),
          mc(['[失敗|しっぱい] の [原因|げんいん] を よく [考|かんが]えて 、 [計画|けいかく] を [一|いち] から （ ） こと に した 。', 'After thinking hard about why it failed, we decided to ( ) the plan from scratch.'], [['[見直|みなお]す', 'rethink'], ['[見|み]かける', 'happen to see'], ['[見逃|みのが]す', 'overlook'], ['[見慣|みな]れる', 'get used to seeing']], ['[見直|みなお]す']),
          mc(['[会議|かいぎ] の [前|まえ] に 、 [資料|しりょう] に （ ） [目|め] を [通|とお]して おいて ください 。', 'Please give the materials a ( ) look before the meeting.'], [['ざっと', 'quick (rough)'], ['うっとり', 'dreamy'], ['ぐるぐる', 'round and round'], ['ぽつり', 'a single drop (a word)']], ['ざっと']),
          mc(['[年末|ねんまつ] は [仕事|しごと] も [行事|ぎょうじ] も [多|おお]くて 、 [毎日|まいにち] が （ ） [過|す]ぎて いく 。', 'At the end of the year there’s lots of work and lots of events, and the days go by ( ).'], [['[慌|あわ]ただしく', 'in a rush'], ['[懐|なつ]かしく', 'nostalgically'], ['[険|けわ]しく', 'steeply'], ['[図々|ずうずう]しく', 'cheekily']], ['[慌|あわ]ただしい']),
          mc(['[明日|あした] の [試験|しけん] に （ ） 、 [今夜|こんや] は [早|はや]め に [寝|ね]る こと に した 。', 'To be ( ) for tomorrow’s exam, I decided to go to bed early tonight.'], [['[備|そな]えて', 'ready (prepare)'], ['[応|こた]えて', 'responding'], ['[加|くわ]えて', 'adding'], ['[与|あた]えて', 'giving']], ['[備|そな]える']),
          mc(['[出発|しゅっぱつ] まで [時間|じかん] に （ ） が ある ので 、 お[茶|ちゃ] でも [飲|の]みましょう 。', 'There’s ( ) in our time before we leave, so let’s have some tea.'], [['[余裕|よゆう]', 'room to spare'], ['[間隔|かんかく]', 'interval'], ['[順番|じゅんばん]', 'turn (order)'], ['[都合|つごう]', 'convenience']], ['[余裕|よゆう]'])] },

      // (the underlined words are written in kana, as in N3: ⟦…⟧ shows no reading, and this mondai tests the meaning, not the script)
      { id: id('m5'), part: 'read', tarea: 5, grp: 'gengo', title: ['[言|い]い[換|か]え [類義|るいぎ]', 'Paraphrases'],
        intro: ['＿ の ことば に [意味|いみ] が [近|ちか]い もの と して 、 ' + SEL, 'Choose the closest meaning to the underlined word.'],
        text: [['[下線|かせん] の ことば と [同|おな]じ [意味|いみ] の もの を えらんで ください 。', 'Choose what means the same as the underlined words.']],
        items: [mc(['[新|あたら]しい パン[屋|や] は [評判|ひょうばん] に なり 、 [焼|や]きたて の パン は ⟦たちまち⟧ [売|う]り[切|き]れた 。', 'The new bakery got a good name, and the fresh bread sold out in no time.'], [['すぐに', 'right away'], ['ようやく', 'at last'], ['たまに', 'once in a while'], ['だんだん', 'little by little']], ['たちまち']),
          mc(['[会議|かいぎ] の [資料|しりょう] なら 、 ⟦とっくに⟧ [送|おく]りました よ 。', 'The meeting materials? I sent those ages ago.'], [['ずっと [前|まえ] に', 'long ago'], ['ちょうど [今|いま]', 'just now'], ['これ から', 'from now on'], ['[急|いそ]いで', 'in a hurry']], ['とっくに']),
          mc(['この [道|みち] は [冬|ふゆ] に なる と ⟦しばしば⟧ [凍|こお]る ので 、 [気|き] を つけて ください 。', 'This road often freezes in winter, so please be careful.'], [['たびたび', 'again and again'], ['[一度|いちど] だけ', 'only once'], ['[珍|めずら]しく', 'unusually'], ['[突然|とつぜん]', 'suddenly']], ['しばしば']),
          mc(['[参加|さんか] する か どう か [聞|き]いた が 、 ⟦あいまいな⟧ [返事|へんじ] しか もらえなかった 。', 'I asked whether they’d take part, but all I got was a vague answer.'], [['はっきり しない', 'unclear'], ['[丁寧|ていねい] な', 'polite'], ['[短|みじか]い', 'short'], ['[明|あか]るい', 'cheerful']], ['[曖昧|あいまい]']),
          mc(['[父|ちち] は [何|なに] でも ⟦おおげさに⟧ [話|はな]す ので 、 [半分|はんぶん] ぐらい に [聞|き]いて おく と いい 。', 'My father makes everything sound bigger than it is, so it’s best to believe about half.'], [['[実際|じっさい] より [大|おお]きく', 'bigger than it really is'], ['[短|みじか]く [簡単|かんたん] に', 'briefly and simply'], ['[小|ちい]さな [声|こえ] で', 'in a low voice'], ['[何度|なんど] も', 'over and over']], ['[大|おお]げさ'])] },

      { id: id('m6'), part: 'read', tarea: 6, grp: 'gengo', title: ['[用法|ようほう]', 'Usage'],
        intro: ['つぎ の ことば の [使|つか]い[方|かた] と して 、 ' + SEL, 'Choose the sentence that uses the word best.'],
        text: [['ことば が [正|ただ]しく [使|つか]われて いる [文|ぶん] を えらんで ください 。', 'Choose the sentence that uses the word correctly.']],
        items: [mc(['[冷静|れいせい]', 'calm'], [['[問題|もんだい] が [起|お]きた とき こそ 、 [冷静|れいせい] に [考|かんが]える こと が [大切|たいせつ] だ 。', 'It’s exactly when a problem comes up that thinking calmly matters most.'], ['[冷静|れいせい] な [風|かぜ] が [吹|ふ]いて 、 [急|きゅう] に [涼|すず]しく なった 。', '(misused)'], ['[熱|あつ]かった スープ が 、 すっかり [冷静|れいせい] に なって しまった 。', '(misused)'], ['[野菜|やさい] は [冷蔵庫|れいぞうこ] に [入|い]れて 、 [冷静|れいせい] に [保存|ほぞん] して ください 。', '(misused)']], ['[冷静|れいせい]']),
          mc(['ふさわしい', 'suitable'], [['[先輩|せんぱい] は [経験|けいけん] も [豊富|ほうふ] で 、 [新|あたら]しい チーム の リーダー に ふさわしい 。', 'My senior colleague has plenty of experience and is well suited to lead the new team.'], ['この [靴|くつ] は [小|ちい]さくて 、 [私|わたし] の [足|あし] に ふさわしくない 。', '(misused)'], ['[今日|きょう] は [天気|てんき] が ふさわしい ので 、 [洗濯|せんたく] を しよう 。', '(misused)'], ['この [服|ふく] は ふさわしく [洗|あら]えば 、 [長|なが]く [着|き]られる 。', '(misused)']], ['ふさわしい']),
          mc(['[省|はぶ]く', 'leave out'], [['[時間|じかん] が ない ので 、 [細|こま]かい [説明|せつめい] は [省|はぶ]いて 、 [結論|けつろん] から [話|はな]します 。', 'We’re short of time, so I’ll leave out the details and start with the conclusion.'], ['[来月|らいげつ] から [給料|きゅうりょう] が [少|すこ]し [省|はぶ]かれる らしい 。', '(misused)'], ['[友達|ともだち] の [誕生日|たんじょうび] を [省|はぶ]いて 、 プレゼント を [贈|おく]った 。', '(misused)'], ['[雨|あめ] が [降|ふ]って きた ので 、 [洗濯物|せんたくもの] を [省|はぶ]いた 。', '(misused)']], ['[省|はぶ]く']),
          mc(['[手段|しゅだん]', 'means'], [['[連絡|れんらく] の [手段|しゅだん] が メール しか ない の は [不便|ふべん] だ 。', 'It’s inconvenient that email is the only means of contact.'], ['[食事|しょくじ] の [前|まえ] に は 、 [手段|しゅだん] を よく [洗|あら]いましょう 。', '(misused)'], ['この [机|つくえ] は [手段|しゅだん] が [悪|わる]くて 、 すぐ [壊|こわ]れて しまった 。', '(misused)'], ['[昨日|きのう] の [試合|しあい] は 、 [最後|さいご] まで [手段|しゅだん] が [続|つづ]いて [面白|おもしろ]かった 。', '(misused)']], ['[手段|しゅだん]']),
          mc(['せめて', 'at least'], [['[忙|いそが]しくて [旅行|りょこう] は [無理|むり] でも 、 せめて [週末|しゅうまつ] は ゆっくり [休|やす]みたい 。', 'I’m too busy to travel, but I’d like a proper rest at least at weekends.'], ['せめて [三時間|さんじかん] も [待|ま]たされて 、 [疲|つか]れて しまった 。', '(misused)'], ['[何度|なんど] も [受|う]けて 、 [試験|しけん] に せめて [合格|ごうかく] した 。', '(misused)'], ['この [料理|りょうり] は せめて おいしい ので 、 [毎日|まいにち] [食|た]べて いる 。', '(misused)']], ['せめて'])] },

      // ================================================================ 言語知識（文法） mondai 7–9, 22 items
      { id: id('b7'), part: 'read', tarea: 7, grp: 'gengo', title: ['[文|ぶん] の [文法|ぶんぽう] １ （ [文法|ぶんぽう] [形式|けいしき] の [判断|はんだん] ）', 'Sentence grammar 1: grammar forms'],
        intro: ['つぎ の [文|ぶん] の （ ） に [入|い]れる の に 、 ' + SEL, 'Choose the best form for each blank.'],
        text: [['[文|ぶん] に [合|あ]う もの を えらんで ください 。', 'Choose what fits the sentence.']],
        items: [mc(['[大雨|おおあめ] （ ） 、 [試合|しあい] は [予定|よてい] どおり [行|おこな]われた 。', '( ) the heavy rain, the match went ahead as planned.'], [['に も かかわらず', 'despite'], ['に よって', 'by means of'], ['に つれて', 'as … goes on'], ['に [沿|そ]って', 'along']], ['にもかかわらず']),
          mc(['[一度|いちど] [引|ひ]き[受|う]けた [以上|いじょう] 、 [途中|とちゅう] で やめる （ ） 。', 'Now that I’ve agreed to do it, I ( ) quit halfway.'], [['わけ に は いかない', 'can’t very well'], ['ほか ない', 'have no choice but to'], ['に [決|き]まって いる', 'am sure to'], ['こと に した', 'decided to']], ['[引|ひ]き[受|う]ける', '[以上|いじょう]']),
          mc(['[運転|うんてん] [免許|めんきょ] は [取|と]った （ ） 、 [運転|うんてん] する [機会|きかい] が ほとんど ない 。', 'I got my driver’s license, ( ) I hardly ever get a chance to drive.'], [['ものの', 'but (although)'], ['もの だ から', 'because'], ['ばかり に', 'just because'], ['うえ に', 'on top of']], ['[機会|きかい]', '[免許|めんきょ]']),
          mc(['この [公園|こうえん] は 、 [子|こ]ども （ ） 、 [大人|おとな] に も [人気|にんき] が ある 。', 'This park is popular ( ) with children but with adults too.'], [['に [限|かぎ]らず', 'not only'], ['に [比|くら]べて', 'compared with'], ['に [対|たい]して', 'toward'], ['に [反|はん]して', 'contrary to']], ['[限|かぎ]る']),
          mc(['[駅前|えきまえ] の [再開発|さいかいはつ] [計画|けいかく] （ ） 、 [住民|じゅうみん] の [意見|いけん] が [分|わ]かれて いる 。', 'Residents are divided ( ) the plan to redevelop the area in front of the station.'], [['を めぐって', 'over'], ['を [通|つう]じて', 'through'], ['を [込|こ]めて', 'with (feeling)'], ['を [問|と]わず', 'regardless of']], ['[住民|じゅうみん]']),
          mc(['[厳|きび]しい [練習|れんしゅう] を [続|つづ]けて きた （ ） 、 [今日|きょう] の [優勝|ゆうしょう] が ある の だ 。', 'It’s ( ) we kept up the hard training that we won today.'], [['から こそ', 'precisely because'], ['から と いって', 'just because (… not)'], ['の では なく', 'rather than'], ['のに', 'even though']], ['こそ']),
          mc(['[電車|でんしゃ] が [止|と]まって しまった ので 、 [駅|えき] から [会社|かいしゃ] まで [歩|ある]か （ ） 。', 'The trains stopped, so I ( ) walk from the station to the office.'], [['ざる を [得|え]なかった', 'had no choice but to'], ['ず に は いられなかった', 'couldn’t help (but)'], ['ない こと も なかった', 'it wasn’t that I didn’t'], ['ない わけ だった', 'no wonder I didn’t']], ['[歩|ある]く']),
          mc(['[詳|くわ]しい [日程|にってい] が [決|き]まり （ ） 、 [皆様|みなさま] に お[知|し]らせ します 。', 'We’ll let you all know ( ) the detailed schedule is fixed.'], [['[次第|しだい]', 'as soon as'], ['[以来|いらい]', 'ever since'], ['[最中|さいちゅう]', 'in the middle of'], ['[末|すえ]', 'after (a long time)']], ['[日程|にってい]']),
          mc(['そんな [言|い]い[方|かた] を したら 、 [相手|あいて] を [怒|おこ]らせ （ ） よ 。', 'If you talk like that, you ( ) make the other person angry.'], [['かねない', 'could well'], ['かねる', 'can hardly'], ['がたい', 'is hard to'], ['よう が ない', 'there’s no way to']], ['[相手|あいて]']),
          mc(['この [店|みせ] の ランチ は 、 この [値段|ねだん] （ ） [量|りょう] も [多|おお]くて おいしい 。', '( ) the price, this shop’s lunch is big and tasty.'], [['に して は', 'for (considering)'], ['に とって', 'for (in the eyes of)'], ['に [応|おう]じて', 'according to'], ['に [先立|さきだ]って', 'ahead of']], ['[値段|ねだん]']),
          mc(['[資料|しりょう] は [受付|うけつけ] で お[渡|わた]し （ ） ので 、 お[帰|かえ]り の [際|さい] に お[受|う]け[取|と]り ください 。', 'We will ( ) the handouts at reception, so please collect them on your way out.'], [['いたします', 'will (humble: we)'], ['なさいます', 'will (honorific: you)'], ['ください', 'please'], ['に なります', 'will (honorific)']], ['[受付|うけつけ]']),
          mc(['[留学|りゅうがく] する か どう か は 、 [家族|かぞく] と よく [相談|そうだん] した （ ） [決|き]めたい と [思|おも]います 。', 'I’d like to decide whether to study abroad ( ) talking it over properly with my family.'], [['[上|うえ] で', 'after (having done)'], ['あげく', 'after all that (in the end)'], ['とたん', 'the moment'], ['うち に', 'while']], ['[相談|そうだん]'])] },

      // (the ★ question: the piece in the ★ slot is the key; each sentence has one natural order, and none of 問題7's
      // answers comes back here)
      //   45 軽い に越した ことは ない · 46 客は 減る 一方 だ · 47 かの ような 顔を していた · 48 水が あふれる おそれが ある ·
      //   49 使って みない こと には
      { id: id('b8'), part: 'read', tarea: 8, grp: 'gengo', title: ['[文|ぶん] の [文法|ぶんぽう] ２ （ [文|ぶん] の [組|く]み[立|た]て ）', 'Sentence grammar 2: sentence building'],
        intro: ['つぎ の [文|ぶん] の ★ に [入|はい]る もの と して 、 ' + SEL, 'Choose what goes in the ★ slot.'],
        text: [['[四|よっ]つ の ことば を [正|ただ]しい [順番|じゅんばん] に [並|なら]べて 、 ★ に [入|はい]る ことば を えらびます 。', 'Put the four words in order and choose the one for ★.']],
        items: [mc(['[旅行|りょこう] の [荷物|にもつ] は ＿ ＿ ★ ＿ 。', 'For a trip, your luggage ＿ ＿ ★ ＿ (can’t be too light).'], [['こと は', '(koto wa)'], ['[軽|かる]い', 'light'], ['に [越|こ]した', '(ni koshita)'], ['ない', '(nai)']], ['[軽|かる]い', '[荷物|にもつ]']),
          mc(['[駅前|えきまえ] に [大|おお]きな スーパー が できて から 、 [商店街|しょうてんがい] の ＿ ★ ＿ ＿ 。', 'Since a big supermarket opened by the station, the shopping street’s ＿ ★ ＿ ＿ (customers just keep falling).'], [['[減|へ]る', 'fall (decrease)'], ['[客|きゃく] は', 'customers'], ['[一方|いっぽう]', '(ippō)'], ['だ', '(da)']], ['[一方|いっぽう]', '[商店街|しょうてんがい]']),
          mc(['[弟|おとうと] は [何|なに] も [知|し]らない ★ ＿ ＿ ＿ 。', 'My little brother ★ ＿ ＿ ＿ (looked as if he knew nothing).'], [['か の', '(ka no)'], ['よう な', 'like'], ['[顔|かお] を', 'a face'], ['して いた', 'was making']], ['[顔|かお]']),
          mc(['この まま [雨|あめ] が [降|ふ]り[続|つづ]く と 、 [川|かわ] の ＿ ＿ ★ ＿ 。', 'If the rain keeps up like this, the river’s ＿ ＿ ★ ＿ (water may overflow).'], [['おそれ が', 'a risk'], ['[水|みず] が', 'water'], ['あふれる', 'overflow'], ['ある', 'there is']], ['[溢|あふ]れる', '[川|かわ]']),
          mc(['[実際|じっさい] に ＿ ＿ ＿ ★ わからない 。', 'You can’t tell until you actually ＿ ＿ ＿ ★ (try using it).'], [['に は', '(ni wa)'], ['[使|つか]って', 'using'], ['みない', 'not try'], ['こと', '(koto)']], ['[実際|じっさい]'])] },

      { id: id('b9'), part: 'read', tarea: 9, grp: 'gengo', title: ['[文章|ぶんしょう] の [文法|ぶんぽう]', 'Grammar in a text'],
        intro: ['つぎ の [文章|ぶんしょう] を [読|よ]んで 、 [文章|ぶんしょう] [全体|ぜんたい] の [内容|ないよう] を [考|かんが]えて 、 （ ５０ ） から （ ５４ ） に [入|はい]る もの と して 、 ' + SEL, 'Read the text, think about what it says as a whole, and choose the best answers for blanks 50 to 54.'],
        head: [['[待|ま]つ [時間|じかん]', 'Time spent waiting']],
        text: [['[最近|さいきん] 、 [駅|えき] の ホーム や バス[停|てい] で 、 ただ [待|ま]って いる [人|ひと] を [見|み]かける こと が [少|すく]なく なった 。 [多|おお]く の [人|ひと] は 、 [電車|でんしゃ] を [待|ま]つ わずか な [時間|じかん] に も スマートフォン を [取|と]り[出|だ]し 、 ニュース を [読|よ]んだり メッセージ を [送|おく]ったり して いる 。 [私|わたし] も その [一人|ひとり] だった 。', 'These days you seldom see people simply waiting on a station platform or at a bus stop. Even for the few minutes they wait for a train, many people take out their smartphones to read the news or send messages. I was one of them.'],
          ['（ ５０ ） 、 [先日|せんじつ] 、 スマートフォン を [家|いえ] に [忘|わす]れた まま [出|で]かけて しまった 。 バス を [待|ま]つ [十五分|じゅうごふん] が 、 [初|はじ]め は とても [長|なが]く [感|かん]じられた 。 [仕方|しかた] なく [周|まわ]り を [眺|なが]めて いる と 、 [道|みち] の [向|む]こう の [庭|にわ] に 、 [小|ちい]さな [白|しろ]い [花|はな] が たくさん [咲|さ]いて いる の に [気|き] が ついた 。 [毎日|まいにち] [同|おな]じ [場所|ばしょ] に [立|た]って いた のに 、 [一度|いちど] も [見|み]た [覚|おぼ]え が ない 。 [花|はな] は ずっと [前|まえ] から そこ に [咲|さ]いて いた （ ５１ ） 。 [私|わたし] が [見|み]て いなかった だけ な の だ 。', '(50), the other day I went out and left my phone at home. At first the fifteen minutes waiting for the bus felt very long. With nothing else to do, I looked around and noticed lots of small white flowers blooming in a garden across the road. I had stood in the same spot every day, yet I couldn’t remember ever seeing them. The flowers (51) been blooming there all along. I simply hadn’t been looking.'],
          ['この [日|ひ] から 、 [私|わたし] は バス を [待|ま]つ [間|あいだ] 、 スマートフォン を かばん に しまって おく こと に して いる 。 [待|ま]つ [時間|じかん] は むだ な [時間|じかん] だ と [考|かんが]える [人|ひと] は [多|おお]い 。 しかし 、 （ ５２ ） [時間|じかん] に こそ 、 [小|ちい]さな [発見|はっけん] が [隠|かく]れて いる の だ と [思|おも]う 。', 'Since that day I make a point of keeping my phone in my bag while I wait for the bus. Many people think that time spent waiting is wasted. But I think it is precisely in (52) time that small discoveries are hiding.'],
          ['もちろん 、 スマートフォン が [悪|わる]い と [言|い]いたい （ ５３ ） 。 [便利|べんり] な [道具|どうぐ] で ある こと は [確|たし]か だ 。 ただ 、 [待|ま]つ [時間|じかん] まで すべて [画面|がめん] で [埋|う]めて しまう の は 、 [少|すこ]し もったいない （ ５４ ） 。', 'Of course, it (53) that I want to call smartphones bad. They are certainly handy tools. Still, filling even our waiting time entirely with a screen is a little wasteful, (54).']],
        items: [mc(['（ ５０ ）', '(50)'], [['ところが', 'but then'], ['そのうえ', 'moreover'], ['したがって', 'therefore'], ['つまり', 'in other words']], ['ところが']),
          mc(['（ ５１ ）', '(51)'], [['に [違|ちが]いない', 'must (have)'], ['わけ が ない', 'can’t possibly (have)'], ['どころ では ない', 'is out of the question'], ['こと に なって いる', 'is supposed to']], ['[咲|さ]く']),
          mc(['（ ５２ ）', '(52)'], [['そうした', 'such (that kind of)'], ['どうした', 'what kind of'], ['いわゆる', 'so-called'], ['あらゆる', 'every']], ['[発見|はっけん]']),
          mc(['（ ５３ ）', '(53)'], [['わけ では ない', 'isn’t (that)'], ['に すぎない', 'is merely'], ['ほど だ', 'so much that'], ['ばかり だ', 'keeps on']], ['わけ']),
          mc(['（ ５４ ）', '(54)'], [['の では ない だろう か', 'isn’t it, I wonder'], ['に ほか ならない', 'is nothing but'], ['まで も ない', 'there’s no need to'], ['もの か', 'as if it were!']], ['もったいない'])] },
    ],
  });
})();
