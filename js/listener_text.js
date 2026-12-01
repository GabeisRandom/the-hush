'use strict';
// LISTXT: the listener's words (js/listener.js). The neighbor on the bench in Alba's plaza who kept listening when the Hush
// came: she knows who could use a hand, and she never gossips (gossip is noise: js/ch5/mer_noise.js `din_chis`).
// Every line is { en, es, pt, de, zh, ja } (zh / ja in CJK.md's notation; never the player's gender; PG; tea, never wine),
// said through the mix like everyone's (STORY.sayInline in the plaza, STORY.mixHTML on her panel, the phone's mix in her chat).
//   NAME[lang]: her name (es Doña Nati · pt Dona Zélia · de Frau Mertens · zh 许阿姨 · ja トモエさん); {lis} in English lines.
//   L: her lines. TPL: the rumor templates ({who}, {at} the place in es / pt / de, {pl} in zh / ja), [simple, richer].
//   (a template with name: true needs the giver's name; now: true is about today, never Chapter 4's other worlds)
//   CUSTOM: a quest's own rumor line where it deserves one. PLACES: where things are, in every language, with the
//   worlds of Chapter 4 (el Ayer / o Ontem / das Gestern / 昨天 / 昨日 and the same for tomorrow). CJ_NAMES: givers' zh / ja names.
//   check() → [] when every line, name, place and slot is fine (CJK.validate for zh / ja).
const LISTXT = (() => {
  const LANGS = ['es', 'pt', 'de', 'zh', 'ja'];
  const T = (en, es, pt, de, zh, ja) => ({ en, es, pt, de, zh, ja });
  // her name, as people call her (zh / ja: the notation)
  const NAME = { es: 'Doña Nati', pt: 'Dona Zélia', de: 'Frau Mertens', zh: '[许|Xǔ] [阿姨|ā yí]', ja: 'トモエ さん' };
  // ------------------------------------------------------------ her lines
  const L = {
    // the first time you sit down with her (four lines, then she gives you her number)
    hello: T('Oh! A new face in the plaza. Come, sit with me a moment.',
      '¡Ay! Una cara nueva en la plaza. Ven, siéntate un momento conmigo.',
      'Ah! Um rosto novo na praça. Vem, senta aqui comigo um pouquinho.',
      'Oh! Ein neues Gesicht auf dem Platz. Komm, setz dich kurz zu mir.',
      '[哎呀|āi yā] ， [广场|guǎng chǎng] [上|shàng] [来|lái] [了|le] [一张|yī zhāng] [新|xīn] [面孔|miàn kǒng] ！ [来|lái] ， [坐|zuò] [一下|yī xià] [吧|ba] 。',
      'あら ！ [広場|ひろば] に [新|あたら]しい [顔|かお] です ね 。 さあ 、 ちょっと すわって ください 。'),
    name: T('Everyone here calls me {lis}. I was Alba’s telephone operator for thirty years. Every call went through me!',
      'Aquí todos me dicen Doña Nati. Fui la telefonista de Alba durante treinta años. ¡Todas las llamadas pasaban por mí!',
      'Aqui todo mundo me chama de Dona Zélia. Fui a telefonista de Alba por trinta anos. Todas as ligações passavam por mim!',
      'Hier nennen mich alle Frau Mertens. Ich war dreißig Jahre lang die Telefonistin von Alba. Jeder Anruf lief über mich!',
      '[这里|zhè lǐ] [大家|dà jiā] [都|dōu] [叫|jiào] [我|wǒ] [许|Xǔ] [阿姨|ā yí] 。 [我|wǒ] [在|zài] [阿尔巴|Ā ěr bā] [当|dāng] [了|le] [三十|sān shí] [年|nián] [接线员|jiē xiàn yuán] 。 [每个|měi gè] [电话|diàn huà] [都|dōu] [经过|jīng guò] [我|wǒ] ！',
      'ここ の みんな は 、 わたし を トモエ さん と [呼|よ]びます 。 わたし は [三十年|さんじゅうねん] 、 アルバ の [電話|でんわ] [交換手|こうかんしゅ] でした 。 [電話|でんわ] は ぜんぶ わたし を [通|とお]った ん です よ ！'),
    hush: T('When the Hush came, people went quiet. I kept listening. So I know who could use a hand.',
      'Cuando llegó el Silencio, la gente se calló. Yo seguí escuchando. Por eso sé quién necesita una mano.',
      'Quando o Silêncio chegou, o pessoal ficou calado. Eu continuei escutando. Por isso eu sei quem precisa de uma ajudinha.',
      'Als die Stille kam, wurden alle stumm. Ich habe weiter zugehört. Darum weiß ich, wer Hilfe braucht.',
      '[寂静|Jì jìng] [来|lái] [的|de] [时候|shí hou] ， [大家|dà jiā] [都|dōu] [不|bù] [说话|shuō huà] [了|le] 。 [我|wǒ] [还是|hái shi] [一直|yī zhí] [听|tīng] 。 [所以|suǒ yǐ] [我|wǒ] [知道|zhī dào] [谁|shéi] [需要|xū yào] [帮忙|bāng máng] 。',
      '[静寂|せいじゃく] が [来|き]て 、 みんな [黙|だま]って しまいました 。 でも わたし は [聞|き]き つづけました 。 だから 、 だれ が [困|こま]って いる か [知|し]って いる ん です 。'),
    gossip: T('But I never gossip. Gossip is just noise. I only tell you who needs help. Here, take my number!',
      'Pero yo nunca chismeo. El chisme es puro ruido. Solo te digo quién necesita ayuda. ¡Toma, mi número!',
      'Mas eu nunca faço fofoca. Fofoca é só barulho. Eu só te conto quem precisa de ajuda. Toma, o meu número!',
      'Aber ich tratsche nie. Tratsch ist nur Lärm. Ich sage dir nur, wer Hilfe braucht. Hier, meine Nummer!',
      '[不过|bù guò] [我|wǒ] [从来|cóng lái] [不|bù] [说|shuō] [闲话|xián huà] 。 [闲话|xián huà] [只是|zhǐ shì] [噪音|zào yīn] 。 [我|wǒ] [只|zhǐ] [告诉|gào su] [你|nǐ] [谁|shéi] [需要|xū yào] [帮助|bāng zhù] 。 [给|gěi] ， [这|zhè] [是|shì] [我|wǒ] [的|de] [电话|diàn huà] ！',
      'でも 、 うわさ[話|ばなし] は しません よ 。 うわさ は ただ の [雑音|ざつおん] です 。 [困|こま]って いる [人|ひと] の こと だけ [教|おし]えます 。 はい 、 わたし の [番号|ばんごう] です ！'),
    // coming back to the bench (one of three, by turns)
    again1: T('Ah, it’s you! Sit down. Who shall I connect you with today?',
      '¡Ah, eres tú! Siéntate. ¿Con quién te comunico hoy?',
      'Ah, é você! Senta aí. Com quem eu te conecto hoje?',
      'Ach, du bist es! Setz dich. Mit wem darf ich dich heute verbinden?',
      '[哦|ó] ， [是|shì] [你|nǐ] ！ [坐|zuò] [吧|ba] 。 [今天|jīn tiān] [给|gěi] [你|nǐ] [接|jiē] [谁|shéi] [呢|ne] ？',
      'あら 、 あなた ！ すわって ください 。 [今日|きょう] は だれ に おつなぎ しましょう か ？'),
    again2: T('My tea went cold again. I listen too long! What do you need?',
      'Se me enfrió el té otra vez. ¡Escucho demasiado! ¿Qué necesitas?',
      'O meu chá esfriou de novo. Eu escuto demais! Do que você precisa?',
      'Mein Tee ist schon wieder kalt. Ich höre zu lange zu! Was brauchst du?',
      '[我|wǒ] [的|de] [茶|chá] [又|yòu] [凉|liáng] [了|le] 。 [我|wǒ] [听|tīng] [得|de] [太|tài] [久|jiǔ] [了|le] ！ [你|nǐ] [需要|xū yào] [什么|shén me] ？',
      'また お[茶|ちゃ] が [冷|さ]めて しまいました 。 [聞|き]きすぎ です ね ！ [何|なに] が いります か ？'),
    again3: T('Hello, hello! The plaza is full of little stories today.',
      '¡Hola, hola! La plaza está llena de historias pequeñas hoy.',
      'Oi, oi! A praça está cheia de historinhas hoje.',
      'Hallo, hallo! Der Platz ist heute voller kleiner Geschichten.',
      '[你好|nǐ hǎo] ， [你好|nǐ hǎo] ！ [今天|jīn tiān] [广场|guǎng chǎng] [上|shàng] [有|yǒu] [好多|hǎo duō] [小|xiǎo] [故事|gù shi] 。',
      'こんにちは 、 こんにちは ！ [今日|きょう] の [広場|ひろば] は [小|ちい]さな [話|はなし] で いっぱい です 。'),
    // her panel's three tabs
    rumors: T('Here’s what I’ve heard. Pick one, and I’ll mark it on your compass.',
      'Esto es lo que he oído. Elige uno y te lo marco en la brújula.',
      'Olha o que eu ouvi. Escolhe um, e eu marco na sua bússola.',
      'Das habe ich gehört. Such dir etwas aus, ich zeige es dir auf dem Kompass.',
      '[这|zhè] [是|shì] [我|wǒ] [听到|tīng dào] [的|de] 。 [选|xuǎn] [一个|yī gè] ， [我|wǒ] [给|gěi] [你|nǐ] [标|biāo] [在|zài] [指南针|zhǐ nán zhēn] [上|shàng] 。',
      'わたし が [聞|き]いた こと です 。 [一|ひと]つ [選|えら]んで ください 。 コンパス に [印|しるし] を つけます よ 。'),
    calm: T('It’s calm right now. Everyone I know is fine… for today!',
      'Ahora todo está tranquilo. Todos los que conozco están bien… ¡por hoy!',
      'Agora está tudo tranquilo. Todo mundo que eu conheço está bem… por hoje!',
      'Gerade ist alles ruhig. Allen, die ich kenne, geht es gut … für heute!',
      '[现在|xiàn zài] [很|hěn] [平静|píng jìng] 。 [我|wǒ] [认识|rèn shi] [的|de] [人|rén] [都|dōu] [很|hěn] [好|hǎo] … [至少|zhì shǎo] [今天|jīn tiān] ！',
      '[今|いま] は [平和|へいわ] です 。 [知|し]って いる [人|ひと] は みんな [元気|げんき] です … [今日|きょう] の ところ は ！'),
    pinned: T('Connecting you! It’s on your compass now.',
      '¡Te comunico! Ya está en tu brújula.',
      'Ligação completada! Já está na sua bússola.',
      'Ich verbinde! Es ist jetzt auf deinem Kompass.',
      '[帮|bāng] [你|nǐ] [接通|jiē tōng] [了|le] ！ [已经|yǐ jīng] [在|zài] [你|nǐ] [的|de] [指南针|zhǐ nán zhēn] [上|shàng] [了|le] 。',
      'おつなぎ します ！ もう コンパス に [出|で]て います よ 。'),
    favors: T('Your favors. You’ve done {n} of {total}. Not bad at all!',
      'Tus favores. Llevas {n} de {total}. ¡Nada mal!',
      'Os seus favores. Você já fez {n} de {total}. Nada mal!',
      'Deine Gefallen. Du hast {n} von {total} geschafft. Gar nicht schlecht!',
      '[你|nǐ] [帮|bāng] [的|de] [忙|máng] 。 {total} [个|gè] [里|lǐ] [你|nǐ] [已经|yǐ jīng] [做|zuò] [完|wán] [了|le] {n} [个|gè] 。 [真|zhēn] [不错|bù cuò] ！',
      'あなた の [手伝|てつだ]い です 。 {total} の うち {n} 、 [終|お]わりました 。 なかなか です ね ！'),
    favors0: T('Your favors. None done yet, but everyone starts somewhere!',
      'Tus favores. Todavía ninguno, ¡pero todos empezamos por algo!',
      'Os seus favores. Nenhum ainda, mas todo mundo começa de algum jeito!',
      'Deine Gefallen. Noch keiner, aber jeder fängt mal an!',
      '[你|nǐ] [帮|bāng] [的|de] [忙|máng] 。 [还|hái] [没有|méi yǒu] [做|zuò] [完|wán] [的|de] ， [不过|bù guò] [谁|shéi] [都|dōu] [是|shì] [这样|zhè yàng] [开始|kāi shǐ] [的|de] ！',
      'あなた の [手伝|てつだ]い です 。 まだ ゼロ です けど 、 だれ でも そこ から [始|はじ]まります よ ！'),
    nofavors: T('No favors on your list right now. Ask me who needs help!',
      'Ahora no tienes favores pendientes. ¡Pregúntame quién necesita ayuda!',
      'Agora você não tem favores pendentes. Me pergunta quem precisa de ajuda!',
      'Gerade hast du keine offenen Gefallen. Frag mich, wer Hilfe braucht!',
      '[现在|xiàn zài] [你|nǐ] [没有|méi yǒu] [要|yào] [帮|bāng] [的|de] [忙|máng] 。 [问|wèn] [我|wǒ] [谁|shéi] [需要|xū yào] [帮助|bāng zhù] [吧|ba] ！',
      '[今|いま] は [手伝|てつだ]い は ありません 。 だれ が [困|こま]って いる か 、 わたし に [聞|き]いて ください ！'),
    // I'm stuck: the ladder, one rung per ask
    pick: T('Which favor has you stuck? Pick one.',
      '¿En qué favor te atascaste? Elige uno.',
      'Em qual favor você empacou? Escolhe um.',
      'Bei welchem Gefallen kommst du nicht weiter? Such einen aus.',
      '[哪个|nǎ ge] [忙|máng] [把|bǎ] [你|nǐ] [难住|nán zhù] [了|le] ？ [选|xuǎn] [一个|yī gè] 。',
      'どの [手伝|てつだ]い で [困|こま]って います か ？ [一|ひと]つ [選|えら]んで ください 。'),
    rung1: T('What you’re looking for is {at}. It’s on your compass, and {mimo} knows the way.',
      'Lo que buscas está {at}. Ya está en tu brújula, y {mimo} sabe el camino.',
      'O que você procura está {at}. Já está na sua bússola, e o {mimo} sabe o caminho.',
      'Was du suchst, ist {at}. Es ist auf deinem Kompass, und {mimo} kennt den Weg.',
      '[你|nǐ] [要|yào] [找|zhǎo] [的|de] [在|zài] {pl} 。 [指南针|zhǐ nán zhēn] [上|shàng] [有|yǒu] [标记|biāo jì] ， {mimo} [也|yě] [认识|rèn shi] [路|lù] 。',
      '[探|さが]して いる もの は {pl} に あります 。 コンパス に [出|で]て います し 、 {mimo} も [道|みち] を [知|し]って います よ 。'),
    rung2: T('Here’s what I heard about it:',
      'Esto es lo que oí:',
      'Olha o que eu ouvi:',
      'Das habe ich darüber gehört:',
      '[这|zhè] [是|shì] [我|wǒ] [听到|tīng dào] [的|de] ：',
      'わたし が [聞|き]いた の は 、 こう です ：'),
    rung3: T('And here’s a word you’ll need:',
      'Y aquí tienes una palabra que te hará falta:',
      'E aqui vai uma palavra de que você vai precisar:',
      'Und hier ist ein Wort, das du brauchst:',
      '[还有|hái yǒu] ， [你|nǐ] [会|huì] [用到|yòng dào] [这个|zhè ge] [词|cí] ：',
      'それから 、 この [言葉|ことば] が [役|やく] に [立|た]ちます よ ：'),
    rung3s: T('Here’s how it starts. The rest is yours!',
      'Así empieza. ¡El resto es tuyo!',
      'Começa assim. O resto é com você!',
      'So fängt es an. Den Rest schaffst du!',
      '[开头|kāi tóu] [是|shì] [这样|zhè yàng] [的|de] 。 [剩下|shèng xià] [的|de] [靠|kào] [你|nǐ] [了|le] ！',
      '[始|はじ]まり は こう です 。 あと は あなた の [番|ばん] です ！'),
    rung3none: T('No special word this time. Say it simply, like you always do!',
      'Esta vez no hay palabra especial. ¡Dilo simple, como siempre!',
      'Dessa vez não tem palavra especial. Fala simples, como sempre!',
      'Diesmal gibt es kein besonderes Wort. Sag es einfach, wie immer!',
      '[这次|zhè cì] [没有|méi yǒu] [特别|tè bié] [的|de] [词|cí] 。 [像|xiàng] [平时|píng shí] [一样|yī yàng] [简单|jiǎn dān] [地|de] [说|shuō] [吧|ba] ！',
      '[今回|こんかい] は [特別|とくべつ] な [言葉|ことば] は ありません 。 いつも の よう に 、 かんたん に [言|い]って ください ！'),
    rungmax: T('That’s all I know. Listen to what they say: the words are in there!',
      'Es todo lo que sé. Escucha lo que dicen: ¡las palabras están ahí!',
      'É tudo o que eu sei. Escuta o que eles dizem: as palavras estão lá!',
      'Mehr weiß ich nicht. Hör gut zu, was sie sagen: Da stecken die Wörter drin!',
      '[我|wǒ] [就|jiù] [知道|zhī dào] [这么|zhè me] [多|duō] 。 [好好|hǎo hǎo] [听|tīng] [他们|tā men] [说|shuō] [的|de] [话|huà] ： [词|cí] [就|jiù] [在|zài] [里面|lǐ miàn] ！',
      'わたし が [知|し]って いる の は これ だけ です 。 みんな の [話|はなし] を よく [聞|き]いて ： [言葉|ことば] は そこ に あります よ ！'),
    // every ten favors: a thank-you and a little something
    thanks10: T('Ten favors! People are talking about you… in the good way. Here: my old pencil, for {mimo}.',
      '¡Diez favores! La gente habla de ti… para bien. Toma: mi lápiz viejo, para {mimo}.',
      'Dez favores! O pessoal está falando de você… de um jeito bom. Toma: o meu lápis velho, pro {mimo}.',
      'Zehn Gefallen! Die Leute reden über dich … aber nur Gutes. Hier: mein alter Bleistift, für {mimo}.',
      '[十|shí] [个|gè] [忙|máng] [了|le] ！ [大家|dà jiā] [都|dōu] [在|zài] [说|shuō] [你|nǐ] [的|de] [好话|hǎo huà] 。 [给|gěi] ， [我|wǒ] [的|de] [旧|jiù] [铅笔|qiān bǐ] ， [送给|sòng gěi] {mimo} 。',
      '[十回|じゅっかい] も [手伝|てつだ]って くれました ね ！ みんな 、 あなた の こと を ほめて います よ 。 はい 、 わたし の [古|ふる]い えんぴつ 。 {mimo} に あげます 。'),
    thanks20: T('Twenty favors! Alba sounds different now. Take this little notebook pin for {mimo}: every good listener needs one.',
      '¡Veinte favores! Alba suena distinta ahora. Toma este broche de libreta para {mimo}: todo buen oyente necesita uno.',
      'Vinte favores! Alba está com outro som agora. Toma este broche de caderninho pro {mimo}: quem sabe escutar precisa de um.',
      'Zwanzig Gefallen! Alba klingt jetzt ganz anders. Hier, eine kleine Notizbuch-Brosche für {mimo}: Wer gut zuhört, braucht so eine.',
      '[二十|èr shí] [个|gè] [忙|máng] ！ [阿尔巴|Ā ěr bā] [听起来|tīng qǐ lái] [都|dōu] [不|bù] [一样|yī yàng] [了|le] 。 [这个|zhè ge] [小|xiǎo] [本子|běn zi] [胸针|xiōng zhēn] [给|gěi] {mimo} ： [会|huì] [听|tīng] [的|de] [人|rén] [都|dōu] [需要|xū yào] [一个|yī gè] 。',
      '[二十回|にじゅっかい] ！ アルバ の [音|おと] が [変|か]わりました ね 。 この [小|ちい]さな ノート の ブローチ 、 {mimo} に どうぞ 。 [聞|き]き[上手|じょうず] に は [必要|ひつよう] です から 。'),
    thanksN: T('{n} favors! I’ve run out of gifts, but not out of tea. Here, a few coins for the road.',
      '¡{n} favores! Me quedé sin regalos, pero no sin té. Toma unas monedas para el camino.',
      '{n} favores! Acabaram os presentes, mas o chá não. Toma umas moedinhas pra viagem.',
      '{n} Gefallen! Mir sind die Geschenke ausgegangen, aber nicht der Tee. Hier, ein paar Münzen für unterwegs.',
      '{n} [个|gè] [忙|máng] [了|le] ！ [我|wǒ] [的|de] [礼物|lǐ wù] [送完|sòng wán] [了|le] ， [可是|kě shì] [茶|chá] [还|hái] [有|yǒu] 。 [给|gěi] ， [几个|jǐ gè] [金币|jīn bì] [路上|lù shang] [用|yòng] 。',
      '{n} [回|かい] も ！ プレゼント は なくなりました けど 、 お[茶|ちゃ] は まだ あります 。 はい 、 [道中|どうちゅう] の コイン です 。'),
    // the phone (her chat)
    phoneHi: T('It’s me, from the bench! Text me any time.',
      '¡Soy yo, la del banco! Escríbeme cuando quieras.',
      'Sou eu, do banco da praça! Me escreve quando quiser.',
      'Ich bin’s, von der Bank! Schreib mir jederzeit.',
      '[是|shì] [我|wǒ] ， [长椅|cháng yǐ] [上|shàng] [的|de] [那个|nà ge] ！ [随时|suí shí] [给|gěi] [我|wǒ] [发|fā] [消息|xiāo xi] 。',
      'ベンチ の わたし です ！ いつ でも メッセージ して ください ね 。'),
    near: T('Near you? Let me think…',
      '¿Cerca de ti? A ver…',
      'Perto de você? Deixa eu ver…',
      'In deiner Nähe? Mal sehen …',
      '[你|nǐ] [附近|fù jìn] ？ [让|ràng] [我|wǒ] [想想|xiǎng xiang] …',
      '[近|ちか]く です か ？ ええと …'),
    welcome: T('Anytime! Now go, someone’s waiting.',
      '¡Cuando quieras! Ahora ve, alguien te espera.',
      'Quando quiser! Agora vai, tem gente te esperando.',
      'Gern! Jetzt los, jemand wartet auf dich.',
      '[不|bù] [客气|kè qi] ！ [快|kuài] [去|qù] [吧|ba] ， [有人|yǒu rén] [在|zài] [等|děng] [你|nǐ] 。',
      'どういたしまして ！ さあ 、 [待|ま]って いる [人|ひと] が います よ 。'),
    // your own texts to her (shown as you wrote them: plain, in the language)
    meNear: T('Who needs help near me?', '¿Quién necesita ayuda cerca de mí?', 'Quem precisa de ajuda perto de mim?', 'Wer braucht in meiner Nähe Hilfe?',
      '[我|wǒ] [附近|fù jìn] [谁|shéi] [需要|xū yào] [帮忙|bāng máng] ？', '[近|ちか]く で [困|こま]って いる [人|ひと] は います か ？'),
    meStuck: T('I’m stuck on a favor…', 'Me atasqué con un favor…', 'Empaquei num favor…', 'Ich komme bei einem Gefallen nicht weiter …',
      '[我|wǒ] [被|bèi] [一个|yī gè] [忙|máng] [难住|nán zhù] [了|le] …', '[手伝|てつだ]い で [困|こま]って います …'),
    meThanks: T('Thank you!', '¡Gracias!', 'Valeu!', 'Danke!', '[谢谢|xiè xie] ！', 'ありがとう ございます ！'),
  };
  // ------------------------------------------------------------ the rumor templates: [simple, richer] (the richer one from A2 on)
  // {who}: the giver (a name in the language), {at}: es / pt / de's place with its preposition, {pl}: zh / ja's place (a noun)
  const TPL = [
    { id: 'hand', en: ['{who} could use a hand {at}.', '{who} could use a hand {at}. Go and say hello!'],
      es: ['{who} necesita una mano {at}.', '{who} necesita una mano {at}. ¡Ve a saludar!'],
      pt: ['{who} precisa de uma ajudinha {at}.', '{who} precisa de uma ajudinha {at}. Vai lá dar um oi!'],
      de: ['{who} braucht {at} ein bisschen Hilfe.', '{who} braucht {at} ein bisschen Hilfe. Geh doch mal Hallo sagen!'],
      zh: ['{who} [在|zài] {pl} [需要|xū yào] [帮忙|bāng máng] 。', '{who} [在|zài] {pl} [需要|xū yào] [帮忙|bāng máng] 。 [去|qù] [打|dǎ] [个|gè] [招呼|zhāo hu] [吧|ba] ！'],
      ja: ['{pl} の {who} が 、 [手伝|てつだ]い を [探|さが]して います 。', '{pl} の {who} が 、 [手伝|てつだ]い を [探|さが]して います 。 あいさつ に [行|い]って みて ！'] },
    { id: 'sigh', name: true, en: ['{who} has been sighing all week, {at}.', '{who} has been sighing all week, {at}. Something’s wrong, I can tell.'],
      es: ['{who} lleva toda la semana suspirando, {at}.', '{who} lleva toda la semana suspirando, {at}. Algo le pasa, se nota.'],
      pt: ['{who} está suspirando a semana toda, {at}.', '{who} está suspirando a semana toda, {at}. Tem alguma coisa errada, dá pra ver.'],
      de: ['{who} seufzt schon die ganze Woche, {at}.', '{who} seufzt schon die ganze Woche, {at}. Da stimmt was nicht, das merke ich.'],
      zh: ['{pl} [的|de] {who} [这|zhè] [一|yī] [周|zhōu] [一直|yī zhí] [叹气|tàn qì] 。', '{pl} [的|de] {who} [这|zhè] [一|yī] [周|zhōu] [一直|yī zhí] [叹气|tàn qì] 。 [肯定|kěn dìng] [有|yǒu] [什么|shén me] [事|shì] 。'],
      ja: ['{pl} の {who} が 、 この [一週間|いっしゅうかん] ずっと ため[息|いき] を ついて います 。', '{pl} の {who} が 、 この [一週間|いっしゅうかん] ずっと ため[息|いき] を ついて います 。 [何|なに]か あった みたい です 。'] },
    { id: 'kind', name: true, en: ['{at}, {who} is looking for someone kind.', '{at}, {who} is looking for someone kind. Someone like you!'],
      es: ['{at}, {who} busca a alguien amable.', '{at}, {who} busca a alguien amable. ¡Alguien como tú!'],
      pt: ['{at}, {who} está procurando alguém gentil.', '{at}, {who} está procurando alguém gentil. Alguém como você!'],
      de: ['{at} sucht {who} jemanden, der hilft.', '{at} sucht {who} jemanden, der hilft. Vielleicht dich!'],
      zh: ['[在|zài] {pl} ， {who} [在|zài] [找|zhǎo] [一个|yī gè] [好心人|hǎo xīn rén] 。', '[在|zài] {pl} ， {who} [在|zài] [找|zhǎo] [一个|yī gè] [好心人|hǎo xīn rén] 。 [说不定|shuō bu dìng] [就是|jiù shì] [你|nǐ] ！'],
      ja: ['{pl} で 、 {who} が [優|やさ]しい [人|ひと] を [探|さが]して います 。', '{pl} で 、 {who} が [優|やさ]しい [人|ひと] を [探|さが]して います 。 あなた かも しれません ね ！'] },
    { id: 'small', en: ['{who} has a little problem {at}.', '{who} has a little problem {at}. Nothing a kind word can’t fix.'],
      es: ['{who} tiene un problemita {at}.', '{who} tiene un problemita {at}. Nada que una palabra amable no arregle.'],
      pt: ['{who} está com um probleminha {at}.', '{who} está com um probleminha {at}. Nada que uma palavra gentil não resolva.'],
      de: ['{who} hat {at} ein kleines Problem.', '{who} hat {at} ein kleines Problem. Nichts, was ein nettes Wort nicht löst.'],
      zh: ['{who} [在|zài] {pl} [遇到|yù dào] [了|le] [一个|yī gè] [小|xiǎo] [麻烦|má fan] 。', '{who} [在|zài] {pl} [遇到|yù dào] [了|le] [一个|yī gè] [小|xiǎo] [麻烦|má fan] 。 [一|yī] [句|jù] [好|hǎo] [话|huà] [就|jiù] [能|néng] [帮|bāng] [上|shàng] [忙|máng] 。'],
      ja: ['{pl} の {who} が 、 ちょっと [困|こま]って います 。', '{pl} の {who} が 、 ちょっと [困|こま]って います 。 [優|やさ]しい [一言|ひとこと] で [助|たす]かる はず です よ 。'] },
    { id: 'asking', en: ['{who} has been asking around for help {at}.', '{who} has been asking around for help {at}. Maybe you’re the one!'],
      es: ['{who} anda pidiendo ayuda {at}.', '{who} anda pidiendo ayuda {at}. ¡A lo mejor eres tú!'],
      pt: ['{who} anda pedindo ajuda {at}.', '{who} anda pedindo ajuda {at}. Quem sabe é você!'],
      de: ['{who} fragt {at} überall nach Hilfe.', '{who} fragt {at} überall nach Hilfe. Vielleicht bist du es!'],
      zh: ['{who} [在|zài] {pl} [到处|dào chù] [找|zhǎo] [人|rén] [帮忙|bāng máng] 。', '{who} [在|zài] {pl} [到处|dào chù] [找|zhǎo] [人|rén] [帮忙|bāng máng] 。 [也许|yě xǔ] [你|nǐ] [能|néng] [帮|bāng] [上|shàng] [忙|máng] 。'],
      ja: ['{pl} の {who} が 、 あちこち で [助|たす]け を [求|もと]めて います 。', '{pl} の {who} が 、 あちこち で [助|たす]け を [求|もと]めて います 。 あなた なら [助|たす]けられる かも 。'] },
    { id: 'worried', now: true, en: ['{at}, {who} looked worried today.', '{at}, {who} looked worried today. I hope it’s nothing serious.'],
      es: ['{at}, {who} tenía cara de preocupación hoy.', '{at}, {who} tenía cara de preocupación hoy. Ojalá no sea nada grave.'],
      pt: ['{at}, {who} estava com cara de preocupação hoje.', '{at}, {who} estava com cara de preocupação hoje. Tomara que não seja nada sério.'],
      de: ['{at} sah {who} heute besorgt aus.', '{at} sah {who} heute besorgt aus. Hoffentlich ist es nichts Schlimmes.'],
      zh: ['{pl} [的|de] {who} [今天|jīn tiān] [看起来|kàn qǐ lái] [很|hěn] [担心|dān xīn] 。', '{pl} [的|de] {who} [今天|jīn tiān] [看起来|kàn qǐ lái] [很|hěn] [担心|dān xīn] 。 [希望|xī wàng] [没|méi] [什么|shén me] [大|dà] [事|shì] 。'],
      ja: ['{pl} の {who} が 、 [今日|きょう] [心配|しんぱい]そう な [顔|かお] を して いました 。', '{pl} の {who} が 、 [今日|きょう] [心配|しんぱい]そう な [顔|かお] を して いました 。 [大|たい]した こと じゃ ない と いい ん です けど 。'] },
    { id: 'quiet', en: ['{who} has hardly said a word lately, {at}.', '{who} has hardly said a word lately, {at}. A visit would do some good.'],
      es: ['{who} casi no habla estos días, {at}.', '{who} casi no habla estos días, {at}. Una visita le haría bien.'],
      pt: ['{who} quase não fala esses dias, {at}.', '{who} quase não fala esses dias, {at}. Uma visita ia fazer bem.'],
      de: ['{at} redet {who} kaum noch.', '{at} redet {who} kaum noch. Ein Besuch würde guttun.'],
      zh: ['{pl} [的|de] {who} [最近|zuì jìn] [很少|hěn shǎo] [说话|shuō huà] 。', '{pl} [的|de] {who} [最近|zuì jìn] [很少|hěn shǎo] [说话|shuō huà] 。 [去|qù] [看看|kàn kan] [吧|ba] 。'],
      ja: ['{pl} の {who} が 、 [最近|さいきん] あまり [話|はな]しません 。', '{pl} の {who} が 、 [最近|さいきん] あまり [話|はな]しません 。 [会|あ]い に [行|い]って あげて ください 。'] },
    { id: 'need', name: true, en: ['Someone {at} needs you: {who}.', 'Someone {at} needs you: {who}. Don’t keep them waiting!'],
      es: ['Alguien {at} te necesita: {who}.', 'Alguien {at} te necesita: {who}. ¡No le hagas esperar!'],
      pt: ['Alguém {at} precisa de você: {who}.', 'Alguém {at} precisa de você: {who}. Não deixa esperando!'],
      de: ['Jemand {at} braucht dich: {who}.', 'Jemand {at} braucht dich: {who}. Lass niemanden warten!'],
      zh: ['{pl} [有|yǒu] [人|rén] [需要|xū yào] [你|nǐ] ： {who} 。', '{pl} [有|yǒu] [人|rén] [需要|xū yào] [你|nǐ] ： {who} 。 [别|bié] [让|ràng] [人家|rén jia] [等|děng] [太|tài] [久|jiǔ] ！'],
      ja: ['{pl} で あなた を [待|ま]って いる [人|ひと] が います 。 {who} です 。', '{pl} で あなた を [待|ま]って いる [人|ひと] が います 。 {who} です 。 [待|ま]たせない で ね ！'] },
  ];
  // someone whose name she doesn't say (only 'hand' and 'small' take it)
  const SOMEONE = T('someone', 'alguien', 'alguém', 'jemand', '[一个|yī gè] [人|rén]', 'ある [人|ひと]');
  const AND = { en: ' and ', es: ' y ', pt: ' e ', de: ' und ', zh: ' [和|hé] ', ja: ' と ' };
  // ------------------------------------------------------------ places: at (es / pt / de with the preposition), of (the genitive,
  // for Chapter 4's worlds: «en el Ayer de Molinar»), pl (zh / ja), en (English, with its preposition)
  const P = (en, es, esOf, pt, ptOf, de, deOf, zh, ja) => ({ en, es, esOf, pt, ptOf, de, deOf, zh, ja });
  const PLACES = {
    alba: P('in Alba', 'en Alba', 'de Alba', 'em Alba', 'de Alba', 'in Alba', 'von Alba', '[阿尔巴|Ā ěr bā]', 'アルバ'),
    oldq: P('in the Old Quarter', 'en el Barrio Viejo', 'del Barrio Viejo', 'no Bairro Velho', 'do Bairro Velho', 'in der Altstadt', 'von der Altstadt', '[老城区|lǎo chéng qū]', '[旧市街|きゅうしがい]'),
    corn: P('by the old road', 'junto al camino viejo', 'del camino viejo', 'perto da estrada velha', 'da estrada velha', 'an der alten Straße', 'von der alten Straße', '[老路|lǎo lù] [旁边|páng biān]', '[古|ふる]い [道|みち] の そば'),
    molinar: P('in Molinar', 'en Molinar', 'de Molinar', 'em Molinar', 'de Molinar', 'in Molinar', 'von Molinar', '[磨坊镇|Mò fáng zhèn]', 'モリナール'),
    remanso: P('in Remanso', 'en Remanso', 'de Remanso', 'em Remanso', 'de Remanso', 'in Remanso', 'von Remanso', '[静水村|Jìng shuǐ cūn]', 'レマンソ'),
    quarry: P('at the Quarry Caves', 'en la Cantera', 'de la Cantera', 'na Pedreira', 'da Pedreira', 'im Steinbruch', 'vom Steinbruch', '[采石场|cǎi shí chǎng]', '[採石場|さいせきじょう]'),
    gardens: P('in the Bloom Gardens', 'en los Jardines en Flor', 'de los Jardines en Flor', 'nos Jardins em Flor', 'dos Jardins em Flor', 'in den Blütengärten', 'von den Blütengärten', '[花园谷|Huā yuán gǔ]', '[花園|はなぞの]'),
    peaks: P('in Escarcha', 'en Escarcha', 'de Escarcha', 'em Escarcha', 'de Escarcha', 'in Escarcha', 'von Escarcha', '[霜村|Shuāng cūn]', 'エスカルチャ'),
    port: P('in Port Brisa', 'en Puerto Brisa', 'de Puerto Brisa', 'em Porto Brisa', 'de Porto Brisa', 'in Port Brisa', 'von Port Brisa', '[微风港|Wēi fēng gǎng]', 'ブリサ [港|こう]'),
    ruins: P('in the Sunken Ruins', 'en las Ruinas Hundidas', 'de las Ruinas Hundidas', 'nas Ruínas Submersas', 'das Ruínas Submersas', 'in den versunkenen Ruinen', 'von den versunkenen Ruinen', '[遗迹|yí jì]', '[遺跡|いせき]'),
    marsh: P('in Candil', 'en Candil', 'de Candil', 'em Candil', 'de Candil', 'in Candil', 'von Candil', '[灯村|Dēng cūn]', 'カンディル'),
    meridiana: P('in Meridiana', 'en Meridiana', 'de Meridiana', 'em Meridiana', 'de Meridiana', 'in Meridiana', 'von Meridiana', '[正午城|Zhèng wǔ chéng]', 'メリディアナ'),
  };
  // the region's name on her panel (English, like the quest log's headings)
  const REGION_EN = { alba: 'Alba', oldq: 'the Old Quarter', corn: 'the old road', molinar: 'Molinar', remanso: 'Remanso and the lake', quarry: 'the Quarry Caves',
    gardens: 'the Bloom Gardens', peaks: 'the Frost Peaks', port: 'Port Brisa', ruins: 'the Sunken Ruins', marsh: 'the Gray Marsh', meridiana: 'Meridiana' };
  const ORDER = ['alba', 'oldq', 'corn', 'molinar', 'remanso', 'quarry', 'gardens', 'peaks', 'port', 'ruins', 'marsh', 'meridiana'];
  // a place in a language, in today's world or in Chapter 4's (the worlds' own names, as time.js calls them)
  function place(key, lang, era) {
    const p = PLACES[key] || PLACES.alba;
    if (lang === 'en') return era === 'past' ? `${p.en} long ago` : era === 'future' ? p.en.replace(/^(in|at|by) (the )?/, (m, pre) => `${pre} tomorrow’s `) : p.en;
    if (lang === 'zh') return era === 'past' ? `[昨天|zuó tiān] [的|de] ${p.zh}` : era === 'future' ? `[明天|míng tiān] [的|de] ${p.zh}` : p.zh;
    if (lang === 'ja') return era === 'past' ? `[昨日|きのう] の ${p.ja}` : era === 'future' ? `[明日|あした] の ${p.ja}` : p.ja;
    const of = p[lang + 'Of'], at = p[lang];
    if (!era) return at;
    return { es: { past: `en el Ayer ${of}`, future: `en el Mañana ${of}` }, pt: { past: `no Ontem ${of}`, future: `no Amanhã ${of}` }, de: { past: `im Gestern ${of}`, future: `im Morgen ${of}` } }[lang][era];
  }
  // ------------------------------------------------------------ givers' names in zh / ja (CJK.md's names; by quest id, for the
  // ones whose name doesn't come from a module's own table: the time worlds' CAST, the houses' NAME_CJ)
  const N2 = (zh, ja) => ({ zh, ja });
  const CJ_NAMES = {
    bread: N2('[玛尔塔|Mǎ ěr tǎ]', 'マルタ'), 'time.promise': N2('[玛尔塔|Mǎ ěr tǎ]', 'マルタ'),
    'port.travel': N2('[多拉|Duō lā]', 'ドラ'), 'port.crabs': N2('[奥马尔|Ào mǎ ěr]', 'オマール'),
    'marsh.drill': N2('[布鲁诺|Bù lǔ nuò]', 'ブルーノ'), 'ruins.jar': N2('[图拉|Tú lā]', 'トゥラ'), cemetery: N2('[巴尔塔萨|Bā ěr tǎ sà]', 'バルタサール'),
    'tl.cat': N2('[小雨|Xiǎo yǔ]', 'ユイ'), 'tl.kite': N2('[豆豆|Dòu dou]', 'ソウタ'), 'tl.sign': N2('[小|Xiǎo] [周|Zhōu]', 'ケンタ'),
    'tl.parcel': N2('[刘|Liú] [阿姨|ā yí]', 'ヨシエ さん'), 'tl.shy': N2('[阿|Ā] [文|Wén]', 'ユウキ'),
    grandma: N2('[梅|Méi] [奶奶|nǎi nai]', 'メイ おばあちゃん'), 'mer.notebook': N2('[伊万|Yī wàn]', 'イバン くん'),
  };
  // ------------------------------------------------------------ a quest's own rumor (where a template won't do): one tier
  const CUSTOM = {
    bread: T('Marta, the baker, has been sighing all week. Something about her special bread…',
      'Marta, la panadera, lleva toda la semana suspirando. Algo de su pan especial…',
      'A Marta, a padeira, está suspirando a semana toda. Alguma coisa com o pão especial dela…',
      'Marta, die Bäckerin, seufzt schon die ganze Woche. Irgendwas mit ihrem besonderen Brot …',
      '[面包师|miàn bāo shī] [玛尔塔|Mǎ ěr tǎ] [这|zhè] [一|yī] [周|zhōu] [一直|yī zhí] [叹气|tàn qì] 。 [好像|hǎo xiàng] [和|hé] [她|tā] [的|de] [特别|tè bié] [的|de] [面包|miàn bāo] [有关|yǒu guān] …',
      'パン[屋|や] の マルタ さん が 、 この [一週間|いっしゅうかん] ずっと ため[息|いき] を ついて います 。 [特別|とくべつ] な パン の こと みたい です …'),
    corn: T('By the old road there’s a corn maze. I hear little voices in it…',
      'Junto al camino viejo hay un laberinto de maíz. Oigo vocecitas dentro…',
      'Perto da estrada velha tem um labirinto de milho. Dá pra ouvir vozinhas lá dentro…',
      'An der alten Straße gibt es ein Maislabyrinth. Ich höre kleine Stimmen darin …',
      '[老路|lǎo lù] [旁边|páng biān] [有|yǒu] [一个|yī gè] [玉米|yù mǐ] [迷宫|mí gōng] 。 [里面|lǐ miàn] [有|yǒu] [小小|xiǎo xiǎo] [的|de] [声音|shēng yīn] …',
      '[古|ふる]い [道|みち] の そば に 、 トウモロコシ の [迷路|めいろ] が あります 。 [中|なか] から [小|ちい]さな [声|こえ] が [聞|き]こえる ん です …'),
    cemetery: T('Baltasar, the gravekeeper in the Old Quarter, says the names on the old graves are fading.',
      'Baltasar, el sepulturero del Barrio Viejo, dice que los nombres de las tumbas se están borrando.',
      'O Baltasar, o coveiro do Bairro Velho, diz que os nomes dos túmulos estão sumindo.',
      'Baltasar, der Friedhofswärter in der Altstadt, sagt, die Namen auf den alten Gräbern verblassen.',
      '[老城区|lǎo chéng qū] [的|de] [守墓人|shǒu mù rén] [巴尔塔萨|Bā ěr tǎ sà] [说|shuō] ， [墓碑|mù bēi] [上|shàng] [的|de] [名字|míng zi] [越来越|yuè lái yuè] [淡|dàn] [了|le] 。',
      '[旧市街|きゅうしがい] の [墓守|はかもり] 、 バルタサール さん が 、 お[墓|はか] の [名前|なまえ] が [消|き]えて いく と [言|い]って います 。'),
    'romance.trail': T('A black cat in the plaza keeps leaving poems around. Follow it, if you like a mystery.',
      'Un gato negro de la plaza va dejando poemas por ahí. Síguelo, si te gustan los misterios.',
      'Um gato preto da praça vive deixando poemas por aí. Segue ele, se você gosta de mistério.',
      'Eine schwarze Katze auf dem Platz lässt überall Gedichte liegen. Folg ihr, wenn du Rätsel magst.',
      '[广场|guǎng chǎng] [上|shàng] [有|yǒu] [一只|yī zhī] [黑猫|hēi māo] ， [到处|dào chù] [留下|liú xià] [诗|shī] 。 [你|nǐ] [喜欢|xǐ huan] [谜|mí] [的话|de huà] ， [就|jiù] [跟着|gēn zhe] [它|tā] 。',
      '[広場|ひろば] の [黒|くろ]い [猫|ねこ] が 、 あちこち に [詩|し] を [置|お]いて いきます 。 なぞ が [好|す]き なら 、 ついて [行|い]って みて 。'),
    romance: T('Dante, the young blacksmith west of the bell tower, could use someone to talk to.',
      'Dante, el herrero joven al oeste del campanario, necesita a alguien con quien hablar.',
      'O Dante, o ferreiro jovem a oeste do campanário, precisa de alguém pra conversar.',
      'Dante, der junge Schmied westlich vom Glockenturm, braucht jemanden zum Reden.',
      '[钟楼|zhōng lóu] [西边|xī biān] [的|de] [年轻|nián qīng] [铁匠|tiě jiang] [但丁|Dàn dīng] [需要|xū yào] [一个|yī gè] [能|néng] [说话|shuō huà] [的|de] [人|rén] 。',
      '[鐘|かね] の [塔|とう] の [西|にし] の [若|わか]い かじ[屋|や] 、 ダンテ さん が 、 [話|はな]し[相手|あいて] を [探|さが]して います 。'),
    'mg.plaza': T('Sofi, Beto and Luci are playing in the plaza. They need one more!',
      'Sofi, Beto y Luci juegan en la plaza. ¡Les falta alguien!',
      'A Sofi, o Beto e a Luci estão brincando na praça. Falta alguém!',
      'Sofi, Beto und Luci spielen auf dem Platz. Ihnen fehlt noch jemand!',
      '[索菲|Suǒ fēi] 、 [贝托|Bèi tuō] [和|hé] [露西|Lù xī] [在|zài] [广场|guǎng chǎng] [上|shàng] [玩|wán] 。 [还|hái] [差|chà] [一个|yī gè] [人|rén] ！',
      'ソフィ と ベト と ルシ が [広場|ひろば] で [遊|あそ]んで います 。 あと [一人|ひとり] [足|た]りない ん です って ！'),
    'mg.hustlers': T('In Molinar’s square, an old gentleman and an old lady are waiting for someone brave enough to play.',
      'En la plaza de Molinar, un señor y una señora esperan a alguien con valor para jugar.',
      'Na praça de Molinar, um senhor e uma senhora esperam alguém com coragem pra jogar.',
      'Auf dem Platz in Molinar warten ein alter Herr und eine alte Dame auf jemanden, der sich zu spielen traut.',
      '[磨坊镇|Mò fáng zhèn] [广场|guǎng chǎng] [上|shàng] ， [一位|yī wèi] [老爷爷|lǎo yé ye] [和|hé] [一位|yī wèi] [老奶奶|lǎo nǎi nai] [在|zài] [等|děng] [有|yǒu] [勇气|yǒng qì] [的|de] [人|rén] [来|lái] [下棋|xià qí] 。',
      'モリナール の [広場|ひろば] で 、 おじいさん と おばあさん が 、 [勝負|しょうぶ] して くれる [人|ひと] を [待|ま]って います 。'),
    library: T('The library on the north street has opened again. It needs readers!',
      'La biblioteca de la calle norte abrió otra vez. ¡Necesita lectores!',
      'A biblioteca da rua norte abriu de novo. Precisa de leitores!',
      'Die Bibliothek in der Nordstraße hat wieder offen. Da fehlen Leute, die lesen!',
      '[北街|běi jiē] [的|de] [图书馆|tú shū guǎn] [又|yòu] [开门|kāi mén] [了|le] 。 [它|tā] [需要|xū yào] [读者|dú zhě] ！',
      '[北|きた] の [通|とお]り の [図書館|としょかん] が 、 また [開|あ]きました 。 [読|よ]む [人|ひと] が [必要|ひつよう] です ！'),
    'read-clock': T('By the duck pond, people talk about a hiding place of Noa’s. Go and listen.',
      'Junto al estanque de los patos, la gente habla de un escondite de Noa. Ve a escuchar.',
      'Perto do lago dos patos, o pessoal fala de um esconderijo da Noa. Vai lá escutar.',
      'Am Ententeich reden die Leute über ein Versteck von Noa. Geh mal zuhören.',
      '[鸭子|yā zi] [池塘|chí táng] [边|biān] ， [有人|yǒu rén] [在|zài] [说|shuō] [诺娅|Nuò yà] [的|de] [秘密|mì mì] [地方|dì fang] 。 [去|qù] [听听|tīng ting] [吧|ba] 。',
      'アヒル の [池|いけ] の そば で 、 ノア の かくれ[場所|ばしょ] の [話|はなし] を して います 。 [聞|き]き に [行|い]って みて 。'),
    quiz: T('Radio Alba has a quiz show now. Turn on the radio on the inn’s terrace!',
      'Radio Alba tiene un concurso. ¡Pon la radio de la terraza de la posada!',
      'A Rádio Alba tem um programa de perguntas. Liga o rádio no terraço da pousada!',
      'Radio Alba hat jetzt eine Quizshow. Mach das Radio auf der Terrasse vom Gasthaus an!',
      '[阿尔巴|Ā ěr bā] [电台|diàn tái] [有|yǒu] [一个|yī gè] [问答|wèn dá] [节目|jié mù] 。 [去|qù] [旅店|lǚ diàn] [的|de] [露台|lù tái] [开|kāi] [收音机|shōu yīn jī] [吧|ba] ！',
      'ラジオ アルバ で クイズ [番組|ばんぐみ] が [始|はじ]まりました 。 [宿|やど] の テラス の ラジオ を つけて みて ！'),
    serial: T('Radio Alba plays a detective story now. The radio is on the inn’s terrace.',
      'Radio Alba pone una historia de detectives. La radio está en la terraza de la posada.',
      'A Rádio Alba tem uma história de detetive. O rádio fica no terraço da pousada.',
      'Radio Alba spielt jetzt eine Krimigeschichte. Das Radio steht auf der Terrasse vom Gasthaus.',
      '[阿尔巴|Ā ěr bā] [电台|diàn tái] [在|zài] [播|bō] [侦探|zhēn tàn] [故事|gù shi] 。 [收音机|shōu yīn jī] [在|zài] [旅店|lǚ diàn] [的|de] [露台|lù tái] [上|shàng] 。',
      'ラジオ アルバ で [探偵|たんてい] の [話|はなし] を やって います 。 ラジオ は [宿|やど] の テラス に あります 。'),
    club: T('The book club meets in the library. They need one more reader!',
      'El club de lectura se reúne en la biblioteca. ¡Les falta alguien!',
      'O clube do livro se reúne na biblioteca. Falta alguém!',
      'Der Buchclub trifft sich in der Bibliothek. Da fehlt noch jemand!',
      '[读书会|dú shū huì] [在|zài] [图书馆|tú shū guǎn] [见面|jiàn miàn] 。 [还|hái] [差|chà] [一个|yī gè] [人|rén] ！',
      '[読書会|どくしょかい] は [図書館|としょかん] で やって います 。 あと [一人|ひとり] [足|た]りない ん です って ！'),
    'club.cat': T('There’s a notice on the library’s door. Something about a lost cat…',
      'Hay un aviso en la puerta de la biblioteca. Algo de un gato perdido…',
      'Tem um aviso na porta da biblioteca. Alguma coisa sobre um gato perdido…',
      'An der Tür der Bibliothek hängt ein Zettel. Irgendwas mit einer verlorenen Katze …',
      '[图书馆|tú shū guǎn] [门|mén] [上|shàng] [贴|tiē] [着|zhe] [一张|yī zhāng] [告示|gào shi] 。 [好像|hǎo xiàng] [是|shì] [一只|yī zhī] [走失|zǒu shī] [的|de] [猫|māo] …',
      '[図書館|としょかん] の ドア に [貼|は]り[紙|がみ] が あります 。 いなく なった [猫|ねこ] の こと みたい です …'),
    'life.jobs': T('The town hall has a “help wanted” notice. Marta at the bakery knows more.',
      'El ayuntamiento tiene un aviso de «se busca ayuda». Marta, la de la panadería, sabe más.',
      'A prefeitura tem um aviso de «precisa-se de ajuda». A Marta da padaria sabe mais.',
      'Im Rathaus hängt ein Zettel: «Hilfe gesucht». Marta von der Bäckerei weiß mehr.',
      '[镇政府|zhèn zhèng fǔ] [贴|tiē] [了|le] [一张|yī zhāng] [招工|zhāo gōng] [告示|gào shi] 。 [面包店|miàn bāo diàn] [的|de] [玛尔塔|Mǎ ěr tǎ] [知道|zhī dào] [更|gèng] [多|duō] 。',
      '[町役場|まちやくば] に 「 [手伝|てつだ]い [募集|ぼしゅう] 」 の [貼|は]り[紙|がみ] が あります 。 パン[屋|や] の マルタ さん が くわしい です よ 。'),
    'port.crabs': T('Omar, on the beach in Port Brisa, won’t come down off his crates. Crabs!',
      'Omar, en la playa de Puerto Brisa, no se baja de sus cajas. ¡Cangrejos!',
      'O Omar, na praia de Porto Brisa, não desce dos caixotes. Caranguejos!',
      'Omar am Strand von Port Brisa kommt nicht von seinen Kisten runter. Krabben!',
      '[微风港|Wēi fēng gǎng] [海滩|hǎi tān] [上|shàng] [的|de] [奥马尔|Ào mǎ ěr] [不敢|bù gǎn] [从|cóng] [箱子|xiāng zi] [上|shàng] [下来|xià lái] 。 [有|yǒu] [螃蟹|páng xiè] ！',
      'ブリサ [港|こう] の [浜|はま] で 、 オマール さん が [箱|はこ] から [降|お]りられません 。 カニ です よ ！'),
    'marsh.shadows': T('In Candil, the kids Lolo and Mati make shadow puppets. They want someone to guess!',
      'En Candil, los niños Lolo y Mati hacen sombras con las manos. ¡Quieren que alguien adivine!',
      'Em Candil, as crianças Lolo e Mati fazem bichos de sombra. Querem que alguém adivinhe!',
      'In Candil machen die Kinder Lolo und Mati Schattenspiele. Sie wollen, dass jemand rät!',
      '[灯村|Dēng cūn] [的|de] [孩子|hái zi] [洛洛|Luò luò] [和|hé] [马蒂|Mǎ dì] [在|zài] [玩|wán] [手影|shǒu yǐng] 。 [他们|tā men] [想|xiǎng] [让|ràng] [人|rén] [猜|cāi] ！',
      'カンディル の [子|こ]ども 、 ロロ と マティ が [影絵|かげえ] を して います 。 [当|あ]てて ほしい ん です って ！'),
    'marsh.drill': T('Bruno is in Candil, and he wants to practice team moves with you.',
      'Bruno está en Candil y quiere practicar jugadas en equipo contigo.',
      'O Bruno está em Candil e quer treinar jogadas em equipe com você.',
      'Bruno ist in Candil und will mit dir Teamzüge üben.',
      '[布鲁诺|Bù lǔ nuò] [在|zài] [灯村|Dēng cūn] ， [他|tā] [想|xiǎng] [和|hé] [你|nǐ] [一起|yī qǐ] [练|liàn] [配合|pèi hé] 。',
      'ブルーノ さん が カンディル に います 。 いっしょ に チーム の [練習|れんしゅう] を したい そう です 。'),
    'ruins.jar': T('Tula, the kid at the dig camp, broke her jar in the storm. The pieces are all over the canyon.',
      'Tula, la niña del campamento, rompió su jarra en la tormenta. Los pedazos están por todo el cañón.',
      'A Tula, a menina do acampamento, quebrou o jarro na tempestade. Os pedaços estão pelo cânion todo.',
      'Tula, das Mädchen im Grabungslager, hat im Sturm ihren Krug zerbrochen. Die Scherben liegen überall in der Schlucht.',
      '[营地|yíng dì] [的|de] [小女孩|xiǎo nǚ hái] [图拉|Tú lā] [的|de] [罐子|guàn zi] [在|zài] [暴风|bào fēng] [里|lǐ] [碎|suì] [了|le] 。 [碎片|suì piàn] [散|sàn] [在|zài] [整个|zhěng gè] [峡谷|xiá gǔ] [里|lǐ] 。',
      'キャンプ の トゥラ ちゃん の つぼ が 、 [嵐|あらし] で [割|わ]れて しまいました 。 かけら は [谷|たに] じゅう に あります 。'),
    grandma: T('Grandma Mei, at her restaurant, could use a hand in her kitchen.',
      'La abuela Mei, en su restaurante, necesita una mano en la cocina.',
      'A vovó Mei, no restaurante dela, precisa de uma ajudinha na cozinha.',
      'Oma Mei braucht in ihrem Restaurant Hilfe in der Küche.',
      '[梅园|Méi yuán] [餐馆|cān guǎn] [的|de] [梅|Méi] [奶奶|nǎi nai] [在|zài] [厨房|chú fáng] [需要|xū yào] [帮忙|bāng máng] 。',
      '「 [梅園|ばいえん] 」 の メイ おばあちゃん が 、 [台所|だいどころ] で [手伝|てつだ]い を [探|さが]して います 。'),
    // the languages' own characters (each only in its own language: en + that one)
    domino: { en: 'Don Fello plays dominoes outside the colmado on the west side. He needs a partner!', es: 'Don Fello juega dominó frente al colmado del oeste. ¡Le falta una pareja!' },
    mu: { en: 'Xochi, the girl with the marigold wagon by the bell tower, is preparing something big.', es: 'Xochi, la niña del carrito de cempasúchil junto al campanario, prepara algo grande.' },
    lu: { en: 'Doña Toña sells tortillas on the market street. She has more customers than hands!', es: 'Doña Toña vende tortillas en la calle del mercado. ¡Tiene más clientes que manos!' },
    phonk: { en: 'Kauã, the DJ by the duck pond, is looking for sounds for a new beat.', pt: 'O Kauã, o DJ do lago dos patos, está procurando sons pra uma batida nova.' },
    cv: { en: 'Malu, by the bell tower, wants to start a carnival bloco. She needs help!', pt: 'A Malu, perto do campanário, quer montar um bloco de carnaval. Ela precisa de ajuda!' },
    fm: { en: 'Vó Dita, on her chair by the bell tower, is fighting with her phone again.', pt: 'A Vó Dita, na cadeira perto do campanário, está brigando com o celular de novo.' },
    adolf: { en: 'Adi, Alba’s postman, has more letters than legs today.', de: 'Adi, Albas Postbote, hat heute mehr Briefe als Beine.' },
    'adolf.round': { en: 'Adi has a small round of letters, just for you.', de: 'Adi hat eine kleine Runde mit Briefen, nur für dich.' },
    wm: { en: 'Fiete, the kid with the star lantern by the bell tower, dreams of a Christmas market.', de: 'Fiete, das Kind mit der Sternlaterne am Glockenturm, träumt von einem Weihnachtsmarkt.' },
    dn: { en: 'Elif, at the Döner shop on the west street, could use a hand at the counter.', de: 'Elif im Dönerladen in der Weststraße braucht Hilfe an der Theke.' },
    zc: { en: 'Grandpa Chen plays cards on Alba’s west side. He’s missing a player!',
      zh: '[陈|Chén] [爷爷|yé ye] [在|zài] [阿尔巴|Ā ěr bā] [西边|xī biān] [打牌|dǎ pái] 。 [他们|tā men] [还|hái] [差|chà] [一个|yī gè] [人|rén] ！' },
    ny: { en: 'Longlong, the dragon kid by the bell tower, can’t wait for the New Year.',
      zh: '[钟楼|zhōng lóu] [旁边|páng biān] [的|de] [龙龙|Lóng long] [盼着|pàn zhe] [过年|guò nián] 。' },
    school: { en: 'Rosa knows a teacher of characters here in Alba. Ask her about it!',
      zh: '[罗莎|Luó shā] [奶奶|nǎi nai] [认识|rèn shi] [一位|yī wèi] [书法|shū fǎ] [老师|lǎo shī] 。 [去|qù] [问问|wèn wen] [她|tā] [吧|ba] ！',
      ja: 'ロサ さん が 、 [字|じ] の [先生|せんせい] を [知|し]って います 。 [聞|き]いて みて ！' },
    mt: { en: 'Natsu, the festival kid by the bell tower, is planning a summer festival.',
      ja: '[鐘|かね] の [塔|とう] の そば の ナツ ちゃん が 、 [夏祭|なつまつ]り の [準備|じゅんび] を して います 。' },
    sg: { en: 'Shige, the old carpenter at the game corner, wants someone to play shogi with.',
      ja: 'ゲーム コーナー の シゲ さん が 、 [将棋|しょうぎ] の [相手|あいて] を [探|さが]して います 。' },
    anime: { en: 'Otoha, the girl in the pink house, sings beautifully. She needs an audience!',
      ja: 'ピンク の [家|いえ] の オトハ ちゃん は 、 [歌|うた] が [上手|じょうず] です 。 [聞|き]く [人|ひと] が [必要|ひつよう] です よ ！' },
    dance: { en: 'Susumu, Otoha’s little brother, wants a dance rival.',
      ja: 'オトハ ちゃん の [弟|おとうと] 、 ススム くん が 、 ダンス の ライバル を [探|さが]して います 。' },
  };
  // ------------------------------------------------------------ English for her panel and the phone (the game's own chrome)
  const UIX = {
    tabs: ['Who needs help', 'Your favors', 'I’m stuck'],
    keys: '↑↓ choose · Enter pin / track · 1 2 3 tabs · S sort · H hint · EN English · Esc close',
    pin: '📍 Pin it', pinned: '📍 Pinned', track: 'Track', tracking: 'Tracking ✓', hint: 'I’m stuck',
    sorts: { near: 'Nearest', quick: 'Quickest', region: 'By region' },
    next: 'Ask for another hint', more: 'No more hints',
    btnNear: 'Who needs help near me?', btnStuck: 'I’m stuck on…', btnThanks: 'Thank you!',
  };
  // ------------------------------------------------------------ fill a line's slots; zh / ja go on in the notation
  const isCJ = l => l === 'zh' || l === 'ja';
  function lineOf(key, lang) { const v = L[key]; if (!v) return { t: '', en: key }; return { t: v[lang] || '', en: v.en || '' }; }
  // a line with its slots filled (vars: { n, total, at, pl, who }); {mimo} and {lis} too, for the English
  function fill(s, vars = {}, lang) {
    let out = String(s == null ? '' : s);
    for (const [k, v] of Object.entries(vars)) if (v == null || typeof v !== 'object') out = out.split('{' + k + '}').join(String(v == null ? '' : v));
    if (lang === 'en') out = out.split('{lis}').join(vars.lis || '{lis}');
    return out;
  }
  // ------------------------------------------------------------ check(): [] when every line, name, place and slot is fine
  function check() {
    const out = [], add = m => out.push(m);
    const cj = (where, src, l) => { if (typeof CJK === 'undefined' || !src) return; const p = CJK.validate(String(src).replace(/\{mimo\}/g, l === 'zh' ? '[米莫|Mǐ mò]' : 'ミモ'), l); if (p.length) add(`${where} (${l}): ${p.join('; ')} «${src}»`); };
    const slotsOf = s => (String(s || '').match(/\{[a-zA-Z.]+\}/g) || []).filter(x => x !== '{mimo}').sort().join(',');
    for (const l of LANGS) { if (!NAME[l]) add(`NAME.${l} missing`); if (isCJ(l)) cj('NAME', NAME[l], l); }
    for (const [k, v] of Object.entries(L)) {
      if (!v.en) add(`L.${k}: no English`);
      for (const l of LANGS) {
        if (!v[l]) { add(`L.${k}.${l} missing`); continue; }
        const want = slotsOf(isCJ(l) ? String(v.en).replace(/\{at\}/g, '{pl}') : v.en).replace(/\{lis\},?/g, '').replace(/,$/, ''), have = slotsOf(v[l]);
        if (want !== have) add(`L.${k}.${l}: slots ${have} ≠ English ${want}`);
        if (isCJ(l)) cj(`L.${k}`, fill(v[l], { n: 3, total: 9, pl: PLACES.alba[l] }, l), l);
      }
    }
    for (const tp of TPL) for (const l of ['en'].concat(LANGS)) {
      const a = tp[l]; if (!a || a.length !== 2) { add(`TPL.${tp.id}.${l}: needs [simple, richer]`); continue; }
      a.forEach((s, i) => {
        const need = isCJ(l) ? ['{who}', '{pl}'] : ['{who}', '{at}'];
        for (const n of need) if (!s.includes(n)) add(`TPL.${tp.id}.${l}[${i}]: no ${n}`);
        if (isCJ(l)) for (const key of Object.keys(PLACES)) for (const era of [null, 'past', 'future']) cj(`TPL.${tp.id}[${i}] ${key} ${era || 'now'}`, fill(s, { who: SOMEONE[l], pl: place(key, l, era) }, l), l);
      });
    }
    for (const [k, p] of Object.entries(PLACES)) for (const f of ['en', 'es', 'esOf', 'pt', 'ptOf', 'de', 'deOf', 'zh', 'ja']) if (!p[f]) add(`PLACES.${k}.${f} missing`);
    for (const l of ['zh', 'ja']) { cj('SOMEONE', SOMEONE[l], l); cj('AND', AND[l].trim(), l); }
    for (const [k, n] of Object.entries(CJ_NAMES)) for (const l of ['zh', 'ja']) { if (!n[l]) add(`CJ_NAMES.${k}.${l} missing`); else cj(`CJ_NAMES.${k}`, n[l], l); }
    for (const [k, v] of Object.entries(CUSTOM)) {
      if (!v.en) add(`CUSTOM.${k}: no English`);
      const ls = LANGS.filter(l => v[l]); if (!ls.length) add(`CUSTOM.${k}: no language`);
      for (const l of ls) if (isCJ(l)) cj(`CUSTOM.${k}`, v[l], l);
    }
    return out;
  }
  if (typeof CJK !== 'undefined' && CJK.addNames) CJK.addNames(['トモエ']);
  return { LANGS, NAME, L, TPL, SOMEONE, AND, PLACES, REGION_EN, ORDER, CJ_NAMES, CUSTOM, UIX, place, lineOf, fill, isCJ, check };
})();
