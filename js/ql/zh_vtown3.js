'use strict';
// Vespera, main act 3 «The Dragon Gate» (zh games only; DESIGN.md §21.35 wave 4, W-B3; the story bible is catchup/vespera_bible.md
// §11.7, with §11.1–11.6: the tunnel, the great carp, the murk and the festival; the helpers' contract is the dungeon's and the town's
// side of it). The data format is in js/qline.js's header; check it with QLINE._.check('zh').
// Grandpa Yu (俞爷爷, 78), the old guide, and his granddaughter Xiaoyu (小鱼, 10) go up to the Dragon Gate after the hill's rumble:
// the keeper, Old Zhuang (老庄, 76; Grandpa Yu still calls him by his boyhood nickname, «竹竿», Beanpole), turns everyone away; Engineer
// Ji (季工) comes from Noon City's water bureau; the keys, the tunnel (VG2's dungeon: the sluice, the echo gallery, the silt chamber),
// the great carp freed from the murk at the gate (never hurt), the river rising, and the Dragon Gate Festival with your tour for the
// crowd and the leap (js/ves/ves_fest.js, at old.lanterngate). Grandpa Yu and the player say 你 to each other (since part 1); the player
// says 您 to Old Zhuang. Old Zhuang talks gruffly to his old friend. Nobody genders the player.
// ⚑ The storm night is Old Zhuang's to tell (his own line's chapter 3): here Grandpa Yu gives only the outline (he was at the gate that
// night; something happened; he has never forgiven himself). The boat song is quoted from zh_vferry.js's chapter 5, never made up.
// Chapter 1 «山响了»: the day after the lanterns' test night. The river is lower (old Hong's ferry stuck in the mud, the riverbed baked,
// no water for the seedlings). Grandpa Yu's back won't take the hill path, so you and Xiaoyu go up to the tunnel's mouth (hill.mouth) to
// read the bronze water gauge. Old Zhuang: «Nobody goes in.» Engineer Ji, just off the train, reads the gauge with you: one meter twenty
// below the old line. Back at the pier, Grandpa Yu tells who «Beanpole» is and gives the storm night's outline: 水落石出.
QLINE.add({
  id: 'zh.vtown3', lang: 'zh', host: 'v.guide',
  title: '[龙门|Lóng mén]', en: 'The Dragon Gate', seal: '龙',
  cast: {
    beibei: { zh: '[蓓蓓|Bèi bei]', en: 'Beibei' },
    xiong: { zh: '[熊|Xióng] [叔|shū]', en: 'Uncle Xiong' },
    yin: { zh: '[尹|Yǐn] [奶奶|nǎi nai]', en: 'Grandma Yin' },
    hanghang: { zh: '[航航|Háng hang]', en: 'Hanghang' },
    rui: { zh: '[小|Xiǎo] [芮|Ruì]', en: 'Xiao Rui' },
  },
  chapters: [
    {
      n: 1, gate: 'v.p3', title: '[山|shān] [响|xiǎng] [了|le]', en: 'The rumble',
      words: [
        [1, '[正|zhèng]', 'right then, just (正卡在泥里: stuck in the mud right then)', 3],
        [2, '[晒|shài]', 'bake or dry in the sun', 4],
        [3, '[禾苗|hé miáo]', 'seedlings (young rice or grain in the fields)', 4],
        [4, '[浇|jiāo]', 'water (plants), pour water on', 4],
        [5, '[急|jí]', 'in a hurry, anxious (别急: don’t rush)', 3],
        [6, '[铜|tóng]', 'bronze, copper', 4],
        [7, '[任何|rèn hé]', 'any (任何人都不许: nobody at all may)', 3],
        [8, '[入内|rù nèi]', 'enter, go inside (禁止入内: no entry)', 4],
        [9, '[自我|zì wǒ]', 'self, oneself (自我介绍: introduce yourself)', 4],
        [10, '[证|zhèng]', 'card, certificate (工作证: work ID card)', 4],
        [11, '[木屋|mù wū]', 'wooden hut, wooden house', 3],
        [12, '[准|zhǔn]', 'accurate, exact', 3],
        [13, '[嘀|dī]', '(a beep: 嘀，嘀!)', 4],
        [14, '[等于|děng yú]', 'equal, be the same as (一格等于十厘米: one mark is ten centimeters)', 4],
        [15, '[实际|shí jì]', 'actual, real (实际的水位: the actual water level)', 3],
        [16, '[孤零零|gū líng líng]', 'all alone, lonely (孤零零的: all on one’s own)', 4],
        [17, '[由于|yóu yú]', 'because of, due to', 3],
      ],
      phrases: [
        { k: 1, t: '[水落石出|shuǐ luò shí chū] 。', en: 'When the water falls, the stones show.', note: 'The truth comes out in the end: once the water goes down, you can see what was hidden under it. Said when a hidden matter is finally cleared up.' },
      ],
      steps: [
        { who: 'v.guide', t: '[昨晚|zuó wǎn] [你|nǐ] [也|yě] [听见|tīng jiàn] [了|le] [吧|ba] ？ [山|shān] [响|xiǎng] [了|le] 。 [今天|jīn tiān] [我|wǒ] [到|dào] [码头|mǎ tóu] [的|de] [时候|shí hou] ， [老|Lǎo] [洪|Hóng] [的|de] [船|chuán] [正|zhèng] [卡|kǎ] [在|zài] [泥|ní] [里|lǐ] ， [推|tuī] [都|dōu] [推|tuī] [不|bù] [动|dòng] 。', en: 'You heard it too last night, didn’t you? The hill rumbled. When I got to the pier today, old Hong’s ferry was stuck in the mud right then, and no amount of pushing would move it.' },
        { who: 'v.kid', t: '[河|hé] [底|dǐ] [的|de] [泥|ní] [晒|shài] [了|le] [一|yī] [天|tiān] ， [都|dōu] [裂开|liè kāi] [了|le] 。 [田|tián] [里|lǐ] [的|de] [禾苗|hé miáo] [也|yě] [没有|méi yǒu] [水|shuǐ] [浇|jiāo] 。', en: 'The mud on the riverbed has baked in the sun all day: it’s cracked all over. And there’s no water to water the seedlings in the fields.' },
        { pick: { q: 'Why are the farmers worried about their seedlings?', opts: ['There’s no water to water them with.', 'Too much rain has flooded them.', 'Birds have eaten them all.'], a: 0,
          why: '[禾苗|hé miáo] [也|yě] [没有|méi yǒu] [水|shuǐ] [浇|jiāo]: the seedlings (禾苗) have no water to be watered (浇) with.' } },
        { who: 'v.guide', t: '[龙门|Lóng mén] [那边|nà biān] [一定|yī dìng] [出|chū] [事|shì] [了|le] 。 [走|zǒu] ， [我们|wǒ men] [上|shàng] [山|shān] [去|qù] [看看|kàn kan] ！ … [哎哟|āi yō] ， [我|wǒ] [的|de] [腰|yāo] ！', en: 'Something’s wrong up at the Dragon Gate, for sure. Come on, let’s go up the hill and look! …Ouch, my back!' },
        { who: 'v.kid', t: '[爷爷|yé ye] ， [别|bié] [急|jí] ！ [上|shàng] [山|shān] [的|de] [路|lù] [很|hěn] [陡|dǒu] ， [你|nǐ] [的|de] [腰|yāo] [受|shòu] [不|bù] [了|liǎo] 。 [我们|wǒ men] [去|qù] ！', en: 'Grandpa, don’t rush! The path up the hill is steep, and your back won’t take it. We’ll go!' },
        { who: 'v.guide', t: '[唉|ài] ， [好|hǎo] [吧|ba] 。 [洞口|dòng kǒu] [的|de] [石|shí] [拱门|gǒng mén] [上|shang] [有|yǒu] [一|yī] [把|bǎ] [铜|tóng] [水尺|shuǐ chǐ] ， [你们|nǐ men] [帮|bāng] [我|wǒ] [看看|kàn kan] [水位|shuǐ wèi] 。 [我|wǒ] [在|zài] [码头|mǎ tóu] [泡|pào] [好|hǎo] [茶|chá] [等|děng] [你们|nǐ men] 。', en: 'Sigh… all right. On the stone arch at the tunnel’s mouth there’s a bronze water gauge: read the water level for me, you two. I’ll have the tea brewed at the pier when you get back.' },
        { go: { spot: 'hill.mouth', label: 'Read the water gauge' }, label: 'The tunnel’s mouth', why: 'Take the path upriver by the old willow, up to the tunnel’s mouth under the hill, and read the bronze water gauge on the stone arch with Xiaoyu.' },
        { who: 'v.keeper', t: '[站住|zhàn zhù] ！ [你们|nǐ men] [来|lái] [干|gàn] [什么|shén me] ？ [任何|rèn hé] [人|rén] [都|dōu] [不许|bù xǔ] [进去|jìn qu] ！', en: '(a tall, thin old man in a fisherman’s raincoat, a ring of iron keys on his belt) Stop right there! What are you doing here? Nobody goes in. Nobody at all!' },
        { who: 'v.kid', t: '[他|tā] [是|shì] [管|guǎn] [龙门|Lóng mén] [的|de] [庄|Zhuāng] [爷爷|yé ye] 。 [他|tā] [一直|yī zhí] [一|yī] [个|gè] [人|rén] [在|zài] [这里|zhè lǐ] 。', en: '(whispering) That’s Grandpa Zhuang, who looks after the Dragon Gate. He’s always up here on his own.' },
        { who: 'v.keeper', t: '[看见|kàn jiàn] [牌子|pái zi] [了|le] [吗|ma] ？ [上面|shàng mian] [写|xiě] [着|zhe] ： [禁止|jìn zhǐ] [入内|rù nèi] ！', en: 'See the sign? It says: NO ENTRY!' },
        { word: 8, en: 'enter, go inside (the sign: 禁止___, no entry)' },
        { who: 'v.kid', t: '[庄|Zhuāng] [爷爷|yé ye] ， [我们|wǒ men] [不|bù] [进去|jìn qu] ！ [我们|wǒ men] [只|zhǐ] [看|kàn] [水尺|shuǐ chǐ] ！', en: '(Xiaoyu, louder than you’ve ever heard her) Grandpa Zhuang, we’re not going in! We only want to read the gauge!' },
        { who: 'v.eng', t: '[请问|qǐng wèn] ， [这里|zhè lǐ] [就是|jiù shì] [龙门|Lóng mén] [的|de] [老水道|lǎo shuǐ dào] [吧|ba] ？ [我|wǒ] [先|xiān] [自我|zì wǒ] [介绍|jiè shào] [一下|yī xià] ： [我|wǒ] [姓|xìng] [季|Jì] ， [是|shì] [正午城|Zhèng wǔ chéng] [水务局|shuǐ wù jú] [的|de] [工程师|gōng chéng shī] 。', en: '(a young woman in a hard hat runs up the path, a tablet under her arm) Excuse me, this is the Dragon Gate’s old water tunnel, right? Let me introduce myself: my name’s Ji, I’m an engineer with Noon City’s water bureau.' },
        { who: 'v.eng', t: '[这|zhè] [是|shì] [我|wǒ] [的|de] [工作|gōng zuò] [证|zhèng] 。 [我|wǒ] [刚|gāng] [下|xià] [火车|huǒ chē] ， [局|jú] [里|lǐ] [让|ràng] [我|wǒ] [来|lái] [检查|jiǎn chá] [龙门|Lóng mén] 。 [你|nǐ] [是|shì] … ？', en: 'Here’s my work ID. I’ve just got off the train: the bureau sent me to inspect the Dragon Gate. And you are…?' },
        { say: { en: 'Introduce yourself to Engineer Ji: you’re Vespera’s new guide.', frame: '[我|wǒ] [是|shì] ___ 。', model: '[我|wǒ] [是|shì] [晚霞镇|Wǎn xiá zhèn] [的|de] [新|xīn] [导游|dǎo yóu] 。',
          want: ['[导游|dǎo yóu]'] } },
        { who: 'v.keeper', t: '[什么|shén me] [局|jú] [都|dōu] [没用|méi yòng] ！ [哼|hēng] ！', en: 'I don’t care which bureau it is! Hmph!' },
        { who: 'mimo', t: '[他|tā] [回|huí] [他|tā] [的|de] [小|xiǎo] [木屋|mù wū] [去|qù] [了|le] … [门|mén] [关|guān] [得|de] [好|hǎo] [响|xiǎng] ！', en: 'He’s stomped back into his little wooden hut… and slammed the door so hard!' },
        { who: 'v.eng', t: '[好|hǎo] [吧|ba] ， [我们|wǒ men] [先|xiān] [看|kàn] [水尺|shuǐ chǐ] 。 [这|zhè] [把|bǎ] [铜|tóng] [水尺|shuǐ chǐ] [一百|yī bǎi] [多|duō] [岁|suì] [了|le] ， [可是|kě shì] [比|bǐ] [我|wǒ] [的|de] [平板|píng bǎn] [还|hái] [准|zhǔn] 。', en: 'Fine, let’s read the gauge first. This bronze gauge is over a hundred years old, and it’s even more accurate than my tablet.' },
        { who: 'v.eng', t: '[嘀|dī] ， [嘀|dī] ！ … [你们|nǐ men] [看|kàn] ， [一|yī] [格|gé] [等于|děng yú] [十|shí] [厘米|lí mǐ] 。 [这|zhè] [条|tiáo] [红|hóng] [线|xiàn] ， [是|shì] [以前|yǐ qián] [的|de] [水位|shuǐ wèi] 。', en: '(her tablet beeps) Beep, beep! …Look: one mark equals ten centimeters. This red line is where the water used to be.' },
        { listen: { t: '[一|yī] [格|gé] [等于|děng yú] [十|shí] [厘米|lí mǐ] 。', en: 'One mark equals ten centimeters.',
          opts: ['Each mark on the gauge is ten centimeters.', 'Each mark on the gauge is one meter.', 'Each mark on the gauge is one year.'], a: 0 } },
        { who: 'v.eng', t: '[可是|kě shì] [实际|shí jì] [的|de] [水位|shuǐ wèi] [呢|ne] ？ [比|bǐ] [红|hóng] [线|xiàn] [低|dī] [了|le] [十二|shí èr] [格|gé] ， [一|yī] [米|mǐ] [二|èr] ！ [这|zhè] [不|bù] [正常|zhèng cháng] 。', en: 'But the actual level? Twelve marks below the red line: one meter twenty! That isn’t normal.' },
        { gram: 'meiyou_cmp', say: { en: 'Engineer Ji is typing notes. Tell her what you see: the water now isn’t as high as it used to be.', frame: '[现在|xiàn zài] [的|de] [水|shuǐ] ___ 。', model: '[现在|xiàn zài] [的|de] [水|shuǐ] [没有|méi yǒu] [以前|yǐ qián] [那么|nà me] [高|gāo] 。',
          want: [['[没有|méi yǒu] [以前|yǐ qián]', '[高|gāo]'], ['[没有|méi yǒu] [以前|yǐ qián]', '[深|shēn]'], ['[不如|bù rú] [以前|yǐ qián]']],
          no: [{ has: ['[比|bǐ] [以前|yǐ qián] [不|bù]'], tip: '«Not as high as before» is 没有以前那么高: 比 never takes 不 right after it.' }] } },
        { who: 'v.kid', t: '[季|Jì] [阿姨|ā yí] ， [我|wǒ] [爷爷|yé ye] [和|hé] [庄|Zhuāng] [爷爷|yé ye] [从小|cóng xiǎo] [就|jiù] [认识|rèn shi] 。 [我们|wǒ men] [回去|huí qu] [问问|wèn wen] [爷爷|yé ye] ！', en: 'Auntie Ji, my grandpa and Grandpa Zhuang have known each other since they were little. Let’s go back and ask Grandpa!' },
        { go: 'v.guide', label: 'Back to Grandpa Yu', why: 'Go back down to Grandpa Yu at his pier, and tell him about the water gauge and the keeper.' },
        { who: 'v.guide', t: '[回来|huí lai] [了|le] ！ [茶|chá] [泡|pào] [好|hǎo] [了|le] 。 [山|shān] [上|shang] [怎么样|zěn me yàng] ？', en: 'You’re back! The tea’s ready. So, how was it up there?' },
        { say: { en: 'Tell Grandpa Yu what Grandpa Zhuang said at the tunnel’s mouth: nobody at all may go in.', frame: '[庄|Zhuāng] [爷爷|yé ye] [说|shuō] ___ 。', model: '[庄|Zhuāng] [爷爷|yé ye] [说|shuō] ， [任何|rèn hé] [人|rén] [都|dōu] [不许|bù xǔ] [进去|jìn qu] 。',
          want: [['[任何|rèn hé] [人|rén]', '[不许|bù xǔ]'], ['[任何|rèn hé] [人|rén]', '[不能|bù néng]'], ['[谁|shéi] [都|dōu] [不许|bù xǔ]'], ['[谁|shéi] [也|yě] [不许|bù xǔ]']] } },
        { who: 'v.guide', t: '[哈哈|hā ha] ， [这个|zhè ge] [竹竿|Zhú gān] ！ [七|qī] [年|nián] [了|le] ， [还是|hái shi] [这|zhè] [句|jù] [话|huà] 。 [老|Lǎo] [庄|Zhuāng] [小时候|xiǎo shí hou] [又|yòu] [高|gāo] [又|yòu] [瘦|shòu] ， [大家|dà jiā] [都|dōu] [叫|jiào] [他|tā] “ [竹竿|Zhú gān] ” 。', en: 'Ha, good old Beanpole! Seven years, and still the same line. As a boy Old Zhuang was tall and skinny, so everyone called him «Beanpole».' },
        { who: 'v.guide', t: '[我们|wǒ men] [俩|liǎ] [在|zài] [河|hé] [边|biān] [一起|yī qǐ] [长大|zhǎng dà] 。 [现在|xiàn zài] [他|tā] [一|yī] [个|gè] [人|rén] [住|zhù] [在|zài] [山|shān] [上|shang] [的|de] [木屋|mù wū] [里|lǐ] ， [孤零零|gū líng líng] [的|de] ， [七|qī] [年|nián] [没|méi] [下|xià] [过|guo] [山|shān] 。', en: 'The two of us grew up together by this river. Now he lives in that wooden hut up the hill, all on his own, and he hasn’t come down in seven years.' },
        { who: 'v.guide', t: '[七|qī] [年|nián] [前|qián] [那|nà] [场|chǎng] [暴风雨|bào fēng yǔ] [的|de] [晚上|wǎn shang] ， [他|tā] [在|zài] [龙门|Lóng mén] 。 [出|chū] [了|le] [什么|shén me] [事|shì] ， [他|tā] [从来|cóng lái] [不|bù] [说|shuō] 。 [我|wǒ] [只|zhǐ] [知道|zhī dào] ， [由于|yóu yú] [那|nà] [天|tiān] [晚上|wǎn shang] [的|de] [事|shì] ， [他|tā] [一直|yī zhí] [不|bù] [原谅|yuán liàng] [自己|zì jǐ] 。', en: 'The night of the big storm seven years ago, he was at the Dragon Gate. Whatever happened, he’s never said. All I know is that because of that night, he has never forgiven himself.' },
        { pick: { q: 'What does Grandpa Yu know about the storm night?', opts: ['Old Zhuang was at the gate, something happened, and he has never forgiven himself.', 'Old Zhuang lost the gate’s keys in the river.', 'Old Zhuang left town before the storm.'], a: 0,
          why: '[他|tā] [一直|yī zhí] [不|bù] [原谅|yuán liàng] [自己|zì jǐ]: he has never forgiven himself. What happened that night, he has never told anyone.' } },
        { who: 'mimo', t: '[河|hé] [水|shuǐ] [这么|zhè me] [低|dī] ， [河|hé] [底|dǐ] [的|de] [石头|shí tou] [都|dōu] [露|lù] [出来|chū lai] [了|le] 。', en: 'With the river this low, the stones on the bottom are all showing.' },
        { who: 'v.guide', t: '[水落石出|shuǐ luò shí chū] [啊|a] 。 [水|shuǐ] [一|yī] [落|luò] ， [石头|shí tou] [就|jiù] [出来|chū lai] 。 [也许|yě xǔ] ， [那|nà] [天|tiān] [晚上|wǎn shang] [的|de] [事|shì] ， [也|yě] [该|gāi] [出来|chū lai] [了|le] 。', en: 'When the water falls, the stones show. Maybe it’s time what happened that night came out too.' },
        { who: 'v.guide', t: '[明天|míng tiān] [我们|wǒ men] [去|qù] [他|tā] [的|de] [木屋|mù wū] 。 [他|tā] [不|bù] [开|kāi] [门|mén] ， [我|wǒ] [就|jiù] [一直|yī zhí] [敲|qiāo] ， [敲|qiāo] [到|dào] [他|tā] [开|kāi] [为止|wéi zhǐ] ！', en: 'Tomorrow we go to his hut. And if he won’t open the door, I’ll keep knocking till he does!' },
      ],
    },
    // ---------------------------------------------------------------- 2 «钥匙»: Grandpa Yu hasn't slept: seven years of trying to talk
    // Beanpole round. His plan is simple: a story. He limps up the hill on his stick with you and Xiaoyu (hill.hut). Old Zhuang: «Why on
    // earth should I give you the keys?» Engineer Ji brings the bureau's stamped letter (the law says a water gate is inspected every
    // year): «The river doesn't read laws.» Grandpa Yu remembers who stood up for him against the big kids at the pier, and you pass Granny
    // Qi's ending of the carp play on to the keeper: the little carp asked why, and listened. He gives in («I'm coming too, and her;
    // otherwise nobody goes in»): five keys on his ring. At the iron door by the arch (hill.mouth) he unlocks it: dark water, silt, a cold
    // wind. «We need lanterns, ropes and rules»: the whole town will have to help (part 3's six lines open after this, v.hill).
    {
      n: 2, gate: 'v.p3', title: '[钥匙|yào shi]', en: 'The keeper’s keys',
      words: [
        [18, '[劝|quàn]', 'persuade, try to talk someone round', 4],
        [19, '[甚至|shèn zhì]', 'even (甚至没有开灯: didn’t even switch the light on)', 3],
        [20, '[简单|jiǎn dān]', 'simple', 3],
        [21, '[棒|bàng]', 'great, brilliant (讲得很棒: told it brilliantly)', 3],
        [22, '[转述|zhuǎn shù]', 'pass on, retell (what someone said)', 4],
        [23, '[瘸|qué]', 'lame, limping (一瘸一拐: limping along)', 4],
        [24, '[辛苦|xīn kǔ]', 'hard, tiring (辛苦了: that must have been hard going)', 3],
        [25, '[凭什么|píng shén me]', 'on what grounds? why on earth should…?', 4],
        [26, '[部|bù]', '(measure word for phones and films: 一部手机, a phone)', 3],
        [27, '[章|zhāng]', 'stamp, seal (盖章: put an official stamp on)', 4],
        [28, '[法律|fǎ lǜ]', 'law', 3],
        [29, '[欺负|qī fu]', 'bully, pick on', 4],
        [30, '[不同|bù tóng]', 'different (跟…不同: different from…)', 3],
        [31, '[要不然|yào bù rán]', 'otherwise, or else', 4],
        [32, '[一共|yī gòng]', 'altogether, in all', 3],
      ],
      phrases: [
        { k: 2, t: '[解铃还须系铃人|jiě líng hái xū xì líng rén] 。', en: 'Whoever tied the bell must untie it.', note: 'The one who started a trouble, or who carries it, is the one who can end it. (系 is read xì here: to tie.) An old saying about a knot only its own maker can undo.' },
      ],
      steps: [
        { who: 'v.guide', t: '[我|wǒ] [一|yī] [夜|yè] [没|méi] [睡|shuì] [好|hǎo] 。 [七|qī] [年|nián] [了|le] ， [我|wǒ] [劝|quàn] [过|guo] [竹竿|Zhú gān] [多少|duō shao] [次|cì] ： [下|xià] [山|shān] [来|lái] [吧|ba] ， [喝|hē] [杯|bēi] [茶|chá] [吧|ba] 。 [他|tā] [一|yī] [次|cì] [也|yě] [不|bù] [听|tīng] 。', en: 'I hardly slept a wink. Seven years I’ve been trying to talk Beanpole round: come down the hill, have a cup of tea. Not once has he listened.' },
        { who: 'v.kid', t: '[季|Jì] [阿姨|ā yí] [说|shuō] ， [她|tā] [昨天|zuó tiān] [晚上|wǎn shang] [又|yòu] [去|qù] [敲|qiāo] [门|mén] 。 [庄|Zhuāng] [爷爷|yé ye] [甚至|shèn zhì] [没有|méi yǒu] [开|kāi] [灯|dēng] 。', en: 'Auntie Ji says she went and knocked on his door again last night. Grandpa Zhuang didn’t even switch his light on.' },
        { word: 18, en: 'persuade, try to talk someone round' },
        { who: 'v.guide', t: '[我|wǒ] [的|de] [办法|bàn fǎ] [很|hěn] [简单|jiǎn dān] ： [讲|jiǎng] [故事|gù shi] 。 [你|nǐ] [给|gěi] [冼|Xiǎn] [老师|lǎo shī] [讲|jiǎng] [戏|xì] [的|de] [结局|jié jú] ， [讲|jiǎng] [得|de] [很|hěn] [棒|bàng] 。 [今天|jīn tiān] ， [你|nǐ] [把|bǎ] [戚|Qī] [阿婆|ā pó] [的|de] [话|huà] [转述|zhuǎn shù] [给|gěi] [竹竿|Zhú gān] [听|tīng] 。', en: 'My plan is simple: a story. You told Teacher Xian how the play ends, and you told it brilliantly. Today you’ll pass Granny Qi’s words on to Beanpole.' },
        { go: { spot: 'hill.hut', label: 'Knock at the keeper’s hut' }, label: 'The keeper’s hut', why: 'Help Grandpa Yu up the path by the willow (he’s coming this time, stick and all) to Old Zhuang’s wooden hut by the tunnel’s mouth, and knock.' },
        { who: 'mimo', t: '[俞|Yú] [爷爷|yé ye] [拄|zhǔ] [着|zhe] [拐杖|guǎi zhàng] ， [一|yī] [瘸|qué] [一|yī] [拐|guǎi] [地|de] [爬|pá] [上|shàng] [山|shān] ， [一|yī] [步|bù] [也|yě] [没有|méi yǒu] [停|tíng] 。', en: 'Grandpa Yu leaned on his stick and limped all the way up the hill, without stopping once.' },
        { who: 'v.guide', t: '[竹竿|Zhú gān] ！ [开|kāi] [门|mén] ！ [是|shì] [我|wǒ] ！', en: '(knocking hard) Beanpole! Open up! It’s me!' },
        { who: 'v.keeper', t: '[老|Lǎo] [俞|Yú] ？ [你|nǐ] [这|zhè] [条|tiáo] [瘸|qué] [腿|tuǐ] [也|yě] [爬|pá] [上来|shàng lai] [了|le] ？ … [辛苦|xīn kǔ] [了|le] 。 [进来|jìn lai] [吧|ba] ， [别|bié] [在|zài] [门口|mén kǒu] [吹|chuī] [风|fēng] 。', en: '(the door opens a crack) Old Yu? You dragged that lame leg all the way up here? …Must’ve been hard going. Come in, then. Don’t stand out there in the wind.' },
        { who: 'v.keeper', t: '[我|wǒ] [知道|zhī dào] [你们|nǐ men] [要|yào] [什么|shén me] 。 [钥匙|yào shi] ？ [不|bù] [给|gěi] 。 [凭什么|píng shén me] [给|gěi] [你们|nǐ men] ？', en: 'I know what you’re after. The keys? No. Why on earth should I give them to you?' },
        { gram: 'rhetorical', say: { en: 'Make your point to Old Zhuang, politely, with a question that needs no answer: doesn’t he want the river back too?', frame: '[您|nín] ___ ？', model: '[您|nín] [不是|bù shì] [也|yě] [想|xiǎng] [让|ràng] [河|hé] [水|shuǐ] [回来|huí lai] [吗|ma] ？',
          want: [['[不是|bù shì]', '[河|hé]', '[吗|ma]'], ['[难道|nán dào]', '[河|hé]', '[吗|ma]']],
          no: [{ has: ['[不是|bù shì]', '[河|hé]', '[呢|ne]'], tip: '不是… ends in 吗: 您不是也想让河水回来吗？' }] } },
        { who: 'v.eng', t: '[庄|Zhuāng] [师傅|shī fu] ， [我|wǒ] [给|gěi] [您|nín] [打|dǎ] [了|le] [三|sān] [次|cì] [电话|diàn huà] ！ [您|nín] [连|lián] [一|yī] [部|bù] [手机|shǒu jī] [都|dōu] [没有|méi yǒu] [吗|ma] ？', en: '(Engineer Ji, out of breath at the door) Mr. Zhuang, I’ve called you three times! Don’t you even have a phone?' },
        { who: 'v.eng', t: '[这|zhè] [是|shì] [局|jú] [里|lǐ] [的|de] [信|xìn] ， [盖|gài] [了|le] [章|zhāng] 。 [法律|fǎ lǜ] [规定|guī dìng] ， [水门|shuǐ mén] [每|měi] [年|nián] [都|dōu] [要|yào] [检查|jiǎn chá] 。', en: 'Here’s a letter from the bureau, stamped and all. The law says a water gate has to be inspected every year.' },
        { who: 'v.keeper', t: '[法律|fǎ lǜ] ？ [河|hé] [不|bù] [看|kàn] [法律|fǎ lǜ] 。 [章|zhāng] [也|yě] [挡|dǎng] [不|bù] [住|zhù] [水|shuǐ] 。', en: 'The law? The river doesn’t read laws. And a stamp won’t hold back the water.' },
        { word: 28, en: 'law (法___规定: the law says)' },
        { who: 'v.guide', t: '[竹竿|Zhú gān] ， [你|nǐ] [还|hái] [记得|jì de] [吗|ma] ？ [小时候|xiǎo shí hou] [码头|mǎ tóu] [的|de] [大|dà] [孩子|hái zi] [欺负|qī fu] [我|wǒ] ， [是|shì] [谁|shéi] [站|zhàn] [出来|chū lai] [的|de] ？ [是|shì] [你|nǐ] 。 [现在|xiàn zài] ， [让|ràng] [我们|wǒ men] [帮|bāng] [你|nǐ] 。', en: 'Beanpole, remember? When we were boys and the big kids at the pier picked on me, who stood up for me? You did. Now let us help you.' },
        { who: 'v.keeper', t: '[那|nà] [时候|shí hou] [跟|gēn] [现在|xiàn zài] [不同|bù tóng] 。 [你们|nǐ men] [不|bù] [知道|zhī dào] [里面|lǐ miàn] [有|yǒu] [什么|shén me] 。', en: 'Back then is different from now. You don’t know what’s in there.' },
        { who: 'v.guide', t: '[那|nà] [你|nǐ] [先|xiān] [听|tīng] [一|yī] [个|gè] [故事|gù shi] 。 [解铃还须系铃人|jiě líng hái xū xì líng rén] [嘛|ma] 。 [来|lái] ， [你|nǐ] [给|gěi] [他|tā] [讲|jiǎng] 。', en: 'Then listen to a story first. Whoever tied the bell has to untie it, eh? Go on, you tell him.' },
        { say: { en: 'Tell Old Zhuang how the carp play ends, the way Granny Qi told it: the little carp didn’t fight the murk monster; it asked why it was so angry, and listened.', frame: '[小|xiǎo] [鲤鱼|lǐ yú] ___ 。', model: '[小|xiǎo] [鲤鱼|lǐ yú] [没有|méi yǒu] [跟|gēn] [泥怪|ní guài] [打|dǎ] ， [它|tā] [问|wèn] [泥怪|ní guài] [为什么|wèi shén me] [生气|shēng qì] ， [然后|rán hòu] [静静|jìng jìng] [地|de] [听|tīng] 。',
          want: [['[问|wèn]', '[听|tīng]'], ['[为什么|wèi shén me]', '[听|tīng]']] } },
        { who: 'v.keeper', t: '[问|wèn] [为什么|wèi shén me] … [然后|rán hòu] [听|tīng] … [哼|hēng] ， [一|yī] [条|tiáo] [小|xiǎo] [鱼|yú] [都|dōu] [懂|dǒng] [的|de] [事|shì] 。 … [好|hǎo] [吧|ba] 。', en: '(a long silence) Ask why… then listen… Hmph. Something even a little fish understands. …All right.' },
        { who: 'v.keeper', t: '[可是|kě shì] [我|wǒ] [也|yě] [去|qù] ， [还有|hái yǒu] [她|tā] ， [这个|zhè ge] [工程师|gōng chéng shī] 。 [要不然|yào bù rán] ， [谁|shéi] [也|yě] [别|bié] [想|xiǎng] [进去|jìn qu] 。', en: 'But I’m coming too. And her, the engineer. Otherwise, nobody’s getting in.' },
        { who: 'mimo', t: '[他|tā] [拿|ná] [出|chū] [一|yī] [串|chuàn] [钥匙|yào shi] … [一共|yī gòng] [五|wǔ] [把|bǎ] ， [每|měi] [把|bǎ] [上面|shàng mian] [都|dōu] [挂|guà] [着|zhe] [一|yī] [张|zhāng] [小|xiǎo] [纸条|zhǐ tiáo] ！', en: 'He’s taking out a ring of keys… five of them altogether, each with a little paper tag!' },
        { go: { spot: 'hill.mouth', label: 'Watch the iron door open' }, label: 'The iron door', why: 'Walk with Old Zhuang, Grandpa Yu, Xiaoyu and Engineer Ji to the iron door beside the tunnel’s arch: the keeper is going to unlock it.' },
        { who: 'mimo', t: '[吱|zhī] … [铁门|tiě mén] [开|kāi] [了|le] 。 [里面|lǐ miàn] [好|hǎo] [黑|hēi] … [黑|hēi] [黑|hēi] [的|de] [水|shuǐ] 、 [泥|ní] ， [还有|hái yǒu] [冷|lěng] [风|fēng] [吹|chuī] [出来|chū lai] 。', en: 'Creeeak… the iron door’s open. It’s so dark in there… black water, mud, and a cold wind blowing out.' },
        { who: 'v.keeper', t: '[七|qī] [年|nián] [了|le] 。 [你们|nǐ men] [听见|tīng jiàn] [了|le] [吗|ma] ？ [水|shuǐ] [在|zài] [里面|lǐ miàn] [哭|kū] 。', en: 'Seven years. Hear that? The water’s crying in there.' },
        { pick: { q: 'What’s on the other side of the iron door?', opts: ['Dark water, mud, and a cold wind.', 'A bright cave full of lanterns.', 'A dry staircase going down.'], a: 0,
          why: '[黑|hēi] [黑|hēi] [的|de] [水|shuǐ] 、 [泥|ní] ， [还有|hái yǒu] [冷|lěng] [风|fēng]: black water, mud, and a cold wind.' } },
        { who: 'v.eng', t: '[不能|bù néng] [就|jiù] [这样|zhè yàng] [进去|jìn qu] 。 [我们|wǒ men] [需要|xū yào] [准备|zhǔn bèi] ， [还|hái] [需要|xū yào] [一个|yī gè] [计划|jì huà] 。', en: 'We can’t just walk in like this. We need to get ready, and we need a plan.' },
        { say: { en: 'Say what the party needs before anyone goes in: lanterns, ropes and rules.', frame: '[我们|wǒ men] [需要|xū yào] ___ 。', model: '[我们|wǒ men] [需要|xū yào] [灯|dēng] 、 [绳子|shéng zi] [和|hé] [规则|guī zé] 。',
          want: [['[灯|dēng]', '[绳子|shéng zi]'], ['[绳子|shéng zi]', '[规则|guī zé]'], ['[灯|dēng]', '[规则|guī zé]']] } },
        { who: 'v.guide', t: '[对|duì] ！ [灯|dēng] [找|zhǎo] [卞|Biàn] [师傅|shī fu] ， [绳子|shéng zi] [找|zhǎo] [岑|Cén] [姐|jiě] ， [规则|guī zé] [嘛|ma] … [找|zhǎo] [晏|Yàn] [镇长|zhèn zhǎng] ， [没有|méi yǒu] [人|rén] [比|bǐ] [他|tā] [更|gèng] [爱|ài] [规则|guī zé] ！ [全|quán] [镇|zhèn] [都|dōu] [要|yào] [帮忙|bāng máng] 。', en: 'Right! Lanterns from Master Bian, ropes from Sister Cen, and rules… Mayor Yan, of course: nobody loves rules more than he does! The whole town will have to pitch in.' },
        { who: 'v.keeper', t: '[哼|hēng] 。 [准备|zhǔn bèi] [好|hǎo] [了|le] ， [再|zài] [来|lái] [找|zhǎo] [我|wǒ] 。 [别|bié] [让|ràng] [我|wǒ] [再|zài] [等|děng] [七|qī] [年|nián] 。', en: 'Hmph. When you’re ready, come and find me. And don’t keep me waiting another seven years.' },
      ],
    },
    // ---------------------------------------------------------------- 3 «进水道» (never 下水道, a sewer): the town has helped (Master
    // Bian's lanterns, Sister Cen's ropes). At the pier, Grandpa Yu: the tunnel was built over four hundred years ago, the oldest thing in
    // Vespera, and nobody has kept it up for seven years; he and Xiaoyu will wait at the mouth. Engineer Ji hands out the gear (a set
    // each: helmet, rope, lantern; just the right amount of oil), the rules (nobody walks alone; no accidents) and the levers' order (⚑
    // yellow, blue, red: 首先 / 然后 / 最后, VG2's puzzle). The one errand: tunnel.silt, through VG2's sluice hall, echo gallery and grille.
    // In the silt chamber: seven years of silt (冰冻三尺，非一日之寒), a hollow patch of mud (a trap), the murk too thick for the lantern
    // light, and a huge gold shape in it: the great carp, still alive. Too big a challenge for a few people: the town's help and a plan
    // (Engineer Ji's proposal for Mayor Yan). Old Zhuang: «It's everyone's business. I should have understood that seven years ago.»
    {
      n: 3, gate: 'v.r4', title: '[进|jìn] [水道|shuǐ dào]', en: 'Into the tunnel',
      words: [
        [33, '[于|yú]', 'at, in (written: 建于四百多年前, built over four hundred years ago)', 4],
        [34, '[古老|gǔ lǎo]', 'ancient, age-old', 4],
        [35, '[维修|wéi xiū]', 'maintain, repair (keep something in good order)', 4],
        [36, '[套|tào]', 'a set of (一套装备: a set of gear)', 4],
        [37, '[适量|shì liàng]', 'the right amount, not too much or too little', 4],
        [38, '[此外|cǐ wài]', 'besides, in addition', 4],
        [39, '[事故|shì gù]', 'accident', 3],
        [40, '[按|àn]', 'according to, in (an order) (按顺序: in order)', 4],
        [41, '[形成|xíng chéng]', 'form, take shape', 4],
        [42, '[陷阱|xiàn jǐng]', 'trap, pitfall', 4],
        [43, '[挑战|tiǎo zhàn]', 'challenge', 4],
        [44, '[损失|sǔn shī]', 'loss, cost (what has been lost)', 4],
        [45, '[提案|tí àn]', 'proposal (put to a council or a mayor)', 4],
        [46, '[集体|jí tǐ]', 'group, collective (集体的事: everyone’s business)', 4],
        [47, '[体验|tǐ yàn]', 'experience (something first-hand)', 4],
      ],
      phrases: [
        { k: 3, t: '[冰冻三尺|bīng dòng sān chǐ] ， [非一日之寒|fēi yī rì zhī hán] 。', en: 'Three feet of ice don’t come from one cold day.', note: 'A big trouble builds up slowly, over a long time, and it won’t go away in a day either. Said of a deep, old problem.' },
      ],
      steps: [
        { who: 'v.guide', t: '[今天|jīn tiān] [你|nǐ] [要|yào] [进|jìn] [水道|shuǐ dào] [了|le] 。 [书|shū] [上|shang] [说|shuō] ， [老水道|lǎo shuǐ dào] [建|jiàn] [于|yú] [四百|sì bǎi] [多|duō] [年|nián] [前|qián] ， [是|shì] [晚霞镇|Wǎn xiá zhèn] [最|zuì] [古老|gǔ lǎo] [的|de] [东西|dōng xi] 。', en: 'Today you go into the tunnel. The book says the old water tunnel was built over four hundred years ago: it’s the oldest thing in Vespera.' },
        { who: 'v.guide', t: '[七|qī] [年|nián] [没有|méi yǒu] [人|rén] [维修|wéi xiū] ， [里面|lǐ miàn] [现在|xiàn zài] [什么|shén me] [样子|yàng zi] ， [谁|shéi] [也|yě] [不|bù] [知道|zhī dào] 。 [我|wǒ] [和|hé] [小鱼|Xiǎo yú] [在|zài] [洞口|dòng kǒu] [等|děng] [你们|nǐ men] 。', en: 'Seven years with nobody to look after it: what it’s like in there now, nobody knows. Xiaoyu and I will wait for you at the mouth.' },
        { who: 'v.kid', t: '[我|wǒ] [也|yě] [想|xiǎng] [进去|jìn qu] … [好|hǎo] [吧|ba] ， [我|wǒ] [陪|péi] [爷爷|yé ye] 。 [你|nǐ] [看|kàn] ， [季|Jì] [阿姨|ā yí] [来|lái] [了|le] ！', en: 'I want to go in too… Oh, all right, I’ll stay with Grandpa. Look, here comes Auntie Ji!' },
        { pick: { q: 'Who will wait for the party at the tunnel’s mouth?', opts: ['Grandpa Yu and Xiaoyu.', 'Old Zhuang and Engineer Ji.', 'Nobody: everyone goes in.'], a: 0,
          why: '[我|wǒ] [和|hé] [小鱼|Xiǎo yú] [在|zài] [洞口|dòng kǒu] [等|děng] [你们|nǐ men]: Grandpa Yu and Xiaoyu wait at the mouth; his back won’t take the towpath.' } },
        { who: 'v.eng', t: '[每|měi] [人|rén] [一|yī] [套|tào] [装备|zhuāng bèi] ： [头盔|tóu kuī] 、 [绳子|shéng zi] 、 [灯笼|dēng long] 。 [灯笼|dēng long] [是|shì] [卞|Biàn] [师傅|shī fu] [做|zuò] [的|de] 。 [灯油|dēng yóu] [要|yào] [适量|shì liàng] ， [太|tài] [多|duō] [会|huì] [冒|mào] [黑烟|hēi yān] 。', en: '(Engineer Ji, her arms full of gear) One set of gear each: a helmet, a rope, a lantern. Master Bian made the lanterns. Just the right amount of oil in them: too much, and they smoke.' },
        { who: 'v.eng', t: '[此外|cǐ wài] ， [谁|shéi] [也|yě] [不能|bù néng] [一|yī] [个|gè] [人|rén] [走|zǒu] 。 [安全|ān quán] [第一|dì yī] ， [不能|bù néng] [出|chū] [事故|shì gù] 。', en: 'Besides that: nobody walks off alone. Safety first: no accidents.' },
        { listen: { t: '[此外|cǐ wài] ， [谁|shéi] [也|yě] [不能|bù néng] [一|yī] [个|gè] [人|rén] [走|zǒu] 。', en: 'Besides that: nobody walks off alone.',
          opts: ['And nobody may go off on their own.', 'And nobody may carry a lantern.', 'And everyone must walk in silence.'], a: 0 } },
        { who: 'v.eng', t: '[闸室|zhá shì] [里|lǐ] [有|yǒu] [三|sān] [根|gēn] [拉杆|lā gān] ， [要|yào] [按|àn] [顺序|shùn xù] [拉|lā] ： [首先|shǒu xiān] [黄色|huáng sè] [的|de] ， [然后|rán hòu] [蓝色|lán sè] [的|de] ， [最后|zuì hòu] [红色|hóng sè] [的|de] 。 [记住|jì zhù] [了|le] [吗|ma] ？', en: 'In the sluice hall there are three levers, and they go in order: first the yellow, then the blue, last the red. Got that?' },
        { word: 35, en: 'maintain, keep in good repair' },
        { who: 'v.guide', t: '[竹竿|Zhú gān] [在|zài] [铁门|tiě mén] [那里|nà lǐ] [等|děng] [着|zhe] 。 [他|tā] [说|shuō] ， [你们|nǐ men] [要是|yào shi] [迟到|chí dào] ， [他|tā] [就|jiù] [一|yī] [个|gè] [人|rén] [进去|jìn qu] 。 [快|kuài] [去|qù] [吧|ba] ！', en: 'Beanpole’s waiting at the iron door. He says if you’re late, he’s going in on his own. Off you go, quick!' },
        { go: { spot: 'tunnel.silt', label: 'Look into the silt chamber' }, label: 'The silt chamber', why: 'Go up to the iron door by the tunnel’s mouth, where Old Zhuang is waiting, and go in with him and Engineer Ji: pull the sluice hall’s levers in order, light the echo gallery’s lanterns, unlock the grille, and reach the silt chamber.' },
        { who: 'mimo', t: '[到|dào] [了|le] … [泥室|ní shì] 。 [这里|zhè lǐ] [的|de] [浑水|hún shuǐ] [又|yòu] [黑|hēi] [又|yòu] [稠|chóu] ， [还有|hái yǒu] [一|yī] [条|tiáo] [旧|jiù] [船|chuán] [卡|kǎ] [在|zài] [泥|ní] [里|lǐ] 。', en: 'We made it… the silt chamber. The murk in here is black and thick, and there’s an old boat stuck in the mud.' },
        { who: 'v.eng', t: '[这些|zhè xiē] [泥|ní] [不|bù] [是|shì] [一|yī] [天|tiān] [形成|xíng chéng] [的|de] 。 [冰冻三尺|bīng dòng sān chǐ] ， [非一日之寒|fēi yī rì zhī hán] 。 [七|qī] [年|nián] [的|de] [泥|ní] ， [都|dōu] [堆|duī] [在|zài] [这里|zhè lǐ] [了|le] 。', en: 'This silt didn’t form in a day. Three feet of ice don’t come from one cold day: seven years of mud, all piled up in here.' },
        { who: 'v.keeper', t: '[别|bié] [往|wǎng] [前|qián] [走|zǒu] ！ [那|nà] [片|piàn] [泥|ní] [是|shì] [个|gè] [陷阱|xiàn jǐng] ， [下面|xià miàn] [是|shì] [空|kōng] [的|de] ， [一|yī] [踩|cǎi] [就|jiù] [陷|xiàn] [下去|xià qu] 。', en: 'Don’t go any further! That patch of mud is a trap: it’s hollow underneath. One step and you sink.' },
        { gram: 'lian_dou', say: { en: 'Hold up your lantern, and tell the others: the murk is so thick, not even the lantern light gets through.', frame: '[浑水|hún shuǐ] [太|tài] [浓|nóng] [了|le] ， ___ 。', model: '[浑水|hún shuǐ] [太|tài] [浓|nóng] [了|le] ， [连|lián] [灯光|dēng guāng] [都|dōu] [照|zhào] [不|bù] [进去|jìn qu] 。',
          want: [['[连|lián]', '[都|dōu]'], ['[连|lián]', '[也|yě]']],
          no: [{ has: ['[连|lián] [灯光|dēng guāng] [照|zhào]'], tip: '连… needs 都 or 也 before the verb: 连灯光都照不进去.' }] } },
        { who: 'mimo', t: '[等等|děng deng] … [浑水|hún shuǐ] [里|lǐ] [有|yǒu] [东西|dōng xi] [在|zài] [动|dòng] ！ [金色|jīn sè] [的|de] … [好|hǎo] [大|dà] ！', en: 'Wait… something’s moving in the murk! Something gold… and huge!' },
        { who: 'v.keeper', t: '[那|nà] [是|shì] … [大鲤鱼|dà lǐ yú] 。 [它|tā] [还|hái] [活|huó] [着|zhe] 。 [七|qī] [年|nián] [了|le] ， [它|tā] [还|hái] [活|huó] [着|zhe] …', en: '(very quietly) That’s… the great carp. It’s alive. Seven years, and it’s still alive…' },
        { pick: { q: 'What moved in the murk?', opts: ['Something huge and gold: the great carp, still alive.', 'A lantern someone dropped years ago.', 'A silt clump, settling into sand.'], a: 0,
          why: '[大鲤鱼|dà lǐ yú] … [它|tā] [还|hái] [活|huó] [着|zhe]: the great carp… it’s still alive.' } },
        { who: 'v.eng', t: '[水|shuǐ] [又|yòu] [浑|hún] [了|le] ！ [太|tài] [危险|wēi xiǎn] [了|le] 。 [这|zhè] [是|shì] [一|yī] [个|gè] [大|dà] [挑战|tiǎo zhàn] ， [光|guāng] [靠|kào] [我们|wǒ men] [几|jǐ] [个|gè] [人|rén] [不|bù] [够|gòu] 。', en: 'It’s churning up again! Too dangerous. This is a big challenge, and the few of us alone aren’t enough.' },
        { say: { en: 'Say what you all need before you come back: the whole town’s help, and a plan.', frame: '[我们|wǒ men] [需要|xū yào] ___ 。', model: '[我们|wǒ men] [需要|xū yào] [全|quán] [镇|zhèn] [的|de] [帮助|bāng zhù] ， [还|hái] [需要|xū yào] [一|yī] [个|gè] [计划|jì huà] 。',
          want: [['[帮|bāng]', '[计划|jì huà]'], ['[全|quán] [镇|zhèn]', '[计划|jì huà]'], ['[大家|dà jiā]', '[计划|jì huà]']] } },
        { who: 'v.eng', t: '[对|duì] 。 [这|zhè] [七|qī] [年|nián] [河|hé] [水|shuǐ] [低|dī] ， [损失|sǔn shī] [太|tài] [大|dà] [了|le] ： [船|chuán] 、 [鱼|yú] 、 [游客|yóu kè] … [我|wǒ] [回去|huí qu] [写|xiě] [一|yī] [个|gè] [提案|tí àn] ， [交|jiāo] [给|gěi] [晏|Yàn] [镇长|zhèn zhǎng] 。', en: 'Right. Seven years of low water have cost so much: the boats, the fish, the visitors… I’ll go back and write a proposal for Mayor Yan.' },
        { who: 'v.keeper', t: '[这|zhè] [不|bù] [是|shì] [一|yī] [个|gè] [人|rén] [的|de] [事|shì] ， [是|shì] [集体|jí tǐ] [的|de] [事|shì] 。 … [这个|zhè ge] [道理|dào li] ， [我|wǒ] [七|qī] [年|nián] [前|qián] [就|jiù] [该|gāi] [明白|míng bai] 。', en: 'This isn’t one man’s job: it’s everyone’s. …I should have understood that seven years ago.' },
        { who: 'mimo', t: '[第一|dì yī] [次|cì] [体验|tǐ yàn] [真正|zhēn zhèng] [的|de] [地下|dì xià] [河|hé] … [有点|yǒu diǎn] [怕|pà] ， [可是|kě shì] [好|hǎo] [酷|kù] ！ [大鲤鱼|dà lǐ yú] ， [等|děng] [着|zhe] [我们|wǒ men] ， [我们|wǒ men] [还|hái] [会|huì] [来|lái] [的|de] ！', en: 'My first real underground river… a bit scary, but so cool! Great carp, wait for us: we’ll be back!' },
      ],
    },
    // ---------------------------------------------------------------- 4 «大鲤鱼» (after 10 line chapters, with the keeper's ch3, the
    // engineer's ch3 and the mayor's ch2): Old Zhuang has told the storm night (his line), the plan is ready and the rules are stamped.
    // At the pier Grandpa Yu sings his verse of the boat song (zh_vferry.js's chapter 5, quoted) and you answer it; he and Xiaoyu wait at
    // the mouth. Errand tunnel.gate: VG2's boat song in the silt chamber and the calm boss (VES.beforeErrand), never retold here. After it:
    // the murk settles, a beam of gold rises, the carp looks at Old Zhuang («in that moment I knew it doesn't blame me»), swishes its tail
    // and swims into the lake behind the gate. Errand tunnel.wheel: VG2's wheel scene («seven years ago I couldn't turn it alone»). The
    // level reaches the red line; Engineer Ji's voicemail to her chief. Back at the pier (v.guide): the boats afloat (水涨船高), the
    // lanterns swaying, Uncle Hong vindicated («they all said I was lying»), Xingxing's stream (the talk online has turned), the whole town
    // took part, Mayor Yan will announce the festival, and Grandpa Yu trades his best tea for the whole story.
    {
      n: 4, gate: 'v.deep', title: '[大鲤鱼|dà lǐ yú]', en: 'The great carp',
      words: [
        [48, '[束|shù]', 'a beam of, a bunch of (一束金光: a beam of golden light)', 4],
        [49, '[那一刻|nà yī kè]', 'that moment, in that moment', 4],
        [50, '[摇|yáo]', 'shake, wave, swish (摇尾巴: swish its tail)', 4],
        [51, '[达到|dá dào]', 'reach, come up to (达到红线: reach the red line)', 4],
        [52, '[语音信箱|yǔ yīn xìn xiāng]', 'voicemail', 4],
        [53, '[并|bìng]', 'and (written: 并在继续上涨, and is still rising)', 4],
        [54, '[飘|piāo]', 'flutter, sway, drift (in the wind or the water)', 4],
        [55, '[撒谎|sā huǎng]', 'lie, tell a lie', 4],
        [56, '[舆论|yú lùn]', 'public opinion, what people are saying', 4],
        [57, '[消极|xiāo jí]', 'negative, gloomy, defeatist', 4],
        [58, '[居然|jū rán]', 'to everyone’s surprise, would you believe it', 4],
        [59, '[送达|sòng dá]', 'deliver, be delivered (消息已送达: message delivered)', 4],
        [60, '[参与|cān yù]', 'take part (in)', 4],
        [61, '[公开|gōng kāi]', 'public, in public (公开宣布: announce publicly)', 4],
        [62, '[交换|jiāo huàn]', 'exchange, trade', 4],
      ],
      phrases: [
        { k: 4, t: '[水涨船高|shuǐ zhǎng chuán gāo] 。', en: 'When the water rises, the boats rise.', note: 'When things get better all around, everyone in them rises too. (Also said of prices that climb with everything else.)' },
      ],
      steps: [
        { who: 'v.guide', t: '[竹竿|Zhú gān] [把|bǎ] [那|nà] [天|tiān] [晚上|wǎn shang] [的|de] [事|shì] [都|dōu] [告诉|gào su] [你|nǐ] [了|le] [吧|ba] ？ [他|tā] [也|yě] [跟|gēn] [我|wǒ] [说|shuō] [了|le] 。 [七|qī] [年|nián] [了|le] ， [终于|zhōng yú] [水落石出|shuǐ luò shí chū] 。', en: 'Beanpole told you everything about that night, didn’t he? He told me too. Seven years, and at last the stones are showing.' },
        { who: 'v.guide', t: '[季|Jì] [工|gōng] [的|de] [计划|jì huà] [好|hǎo] [了|le] ， [镇长|zhèn zhǎng] [的|de] [规则|guī zé] [也|yě] [盖|gài] [了|le] [章|zhāng] 。 [还|hái] [记得|jì de] [船歌|chuán gē] [吗|ma] ？ [我|wǒ] [唱|chàng] ， [你|nǐ] [接|jiē] ： “ [爷爷|yé ye] [的|de] [船|chuán] [烧|shāo] [柴|chái] ， [爸爸|bà ba] [的|de] [船|chuán] [烧|shāo] [煤|méi] ， [后来|hòu lái] [的|de] [船|chuán] [烧|shāo] [石油|shí yóu] … [老|Lǎo] [洪|Hóng] [的|de] [船|chuán] [只|zhǐ] [烧|shāo] [力气|lì qi] ！ ”', en: 'Engineer Ji’s plan is ready, and the mayor’s rules are stamped. Remember the boat song? I sing, you answer: «Grandpa’s boat burned firewood, Dad’s boat burned coal, the boats after burned oil… Old Hong’s boat burns nothing but elbow grease!»' },
        { say: { en: 'Sing the boat song’s answer part, the one Uncle Hong taught you, nice and loud!', frame: '___ ！', model: '[嘿|hēi] [哟|yō] ， [划|huá] [呀|ya] ！',
          want: [['[嘿|hēi]', '[划|huá]']] } },
        { who: 'v.guide', t: '[好|hǎo] ！ [这|zhè] [首|shǒu] [歌|gē] [能|néng] [让|ràng] [河|hé] [安静|ān jìng] [下来|xià lai] 。 [去|qù] [吧|ba] ， [我|wǒ] [和|hé] [小鱼|Xiǎo yú] [在|zài] [洞口|dòng kǒu] [等|děng] 。 [记住|jì zhù] ： [别|bié] [打|dǎ] ， [要|yào] [听|tīng] 。', en: 'Good! That song can calm the river. Off you go: Xiaoyu and I will wait at the mouth. And remember: don’t fight. Listen.' },
        { go: { spot: 'tunnel.gate', label: 'Go to the Dragon Gate' }, label: 'The Dragon Gate', why: 'Go back into the tunnel with Old Zhuang and Engineer Ji. In the silt chamber, sing the boat song’s answer to calm the water; then go on to the Dragon Gate and face the murk around the great carp. Don’t fight it: ask why, listen, comfort.' },
        { who: 'mimo', t: '[浑水|hún shuǐ] [慢慢|màn màn] [沉|chén] [下去|xià qu] [了|le] … [水|shuǐ] [清|qīng] [了|le] ！ [水|shuǐ] [底|dǐ] [升|shēng] [起|qǐ] [一|yī] [束|shù] [金光|jīn guāng] …', en: 'The murk is slowly settling… the water’s clear! A beam of golden light is rising from the bottom…' },
        { who: 'v.keeper', t: '[大鲤鱼|dà lǐ yú] [游|yóu] [过来|guò lai] ， [看|kàn] [了|le] [我|wǒ] [一|yī] [眼|yǎn] 。 [那一刻|nà yī kè] ， [我|wǒ] [知道|zhī dào] [了|le] ： [它|tā] [不|bù] [怪|guài] [我|wǒ] 。', en: 'The great carp swam over and looked at me. In that moment I knew: it doesn’t blame me.' },
        { who: 'v.eng', t: '[它|tā] [摇|yáo] [了|le] [摇|yáo] [尾巴|wěi ba] ， [转|zhuàn] [了|le] [一|yī] [圈|quān] ， [游|yóu] [进|jìn] [了|le] [龙门|Lóng mén] [后面|hòu miàn] [的|de] [湖|hú] [里|lǐ] 。 [它|tā] [自由|zì yóu] [了|le] 。', en: 'It swished its tail, circled once, and swam off into the lake behind the Dragon Gate. It’s free.' },
        { gram: 'zicong', say: { en: 'Engineer Ji asks how long the carp was stuck there. Answer with 自从…以后: ever since that storm, it had been trapped at the gate.', frame: '[自从|zì cóng] ___ [以后|yǐ hòu] ， ___ 。', model: '[自从|zì cóng] [那|nà] [场|chǎng] [暴风雨|bào fēng yǔ] [以后|yǐ hòu] ， [大鲤鱼|dà lǐ yú] [一直|yī zhí] [被|bèi] [困|kùn] [在|zài] [龙门|Lóng mén] 。',
          want: [['[自从|zì cóng]', '[以后|yǐ hòu]'], ['[自从|zì cóng]', '[以来|yǐ lái]']] } },
        { who: 'v.keeper', t: '[走|zǒu] ， [去|qù] [转|zhuàn] [轮子|lún zi] 。 [七|qī] [年|nián] [前|qián] ， [我|wǒ] [一|yī] [个|gè] [人|rén] [转|zhuàn] [不|bù] [动|dòng] 。 [今天|jīn tiān] ， [我们|wǒ men] [一起|yī qǐ] [转|zhuàn] 。', en: 'Come on, the wheel. Seven years ago I couldn’t turn it on my own. Today we turn it together.' },
        { go: { spot: 'tunnel.wheel', label: 'Turn the great wheel' }, label: 'The great wheel', why: 'The murk is gone, and the great iron wheel beside the Dragon Gate can be reached. Turn it together with Old Zhuang and Engineer Ji.' },
        { who: 'v.eng', t: '[龙门|Lóng mén] [开|kāi] [了|le] ！ [你们|nǐ men] [听|tīng] [这|zhè] [水|shuǐ] [声|shēng] ！ [嘀|dī] … [水位|shuǐ wèi] [在|zài] [涨|zhǎng] … [已经|yǐ jīng] [达到|dá dào] [红|hóng] [线|xiàn] [了|le] ！', en: 'The Dragon Gate’s open! Listen to that water! Beep… the level’s rising… it’s already reached the red line!' },
        { who: 'v.eng', t: '[我|wǒ] [给|gěi] [局长|jú zhǎng] [打|dǎ] [电话|diàn huà] … [又|yòu] [是|shì] [语音信箱|yǔ yīn xìn xiāng] ！ [好|hǎo] [吧|ba] ： “ [局长|jú zhǎng] [您|nín] [好|hǎo] 。 [龙门|Lóng mén] [已经|yǐ jīng] [打开|dǎ kāi] ， [水位|shuǐ wèi] [恢复|huī fù] [正常|zhèng cháng] ， [并|bìng] [在|zài] [继续|jì xù] [上涨|shàng zhǎng] 。 ”', en: 'I’ll call my chief… voicemail again! Fine: «Good evening, chief. The Dragon Gate is open; the water level is back to normal and still rising.»' },
        { listen: { t: '[龙门|Lóng mén] [已经|yǐ jīng] [打开|dǎ kāi] ， [水位|shuǐ wèi] [恢复|huī fù] [正常|zhèng cháng] 。', en: 'The Dragon Gate is open, and the water level is back to normal.',
          opts: ['The gate is open, and the water is back to normal.', 'The gate is still stuck, and the water is dropping.', 'The gate is open, but the town is flooding.'], a: 0 } },
        { who: 'v.keeper', t: '[走|zǒu] ， [回|huí] [镇|zhèn] [上|shang] [去|qù] ！ [老|Lǎo] [俞|Yú] [一|yī] [听见|tīng jiàn] [水|shuǐ] [声|shēng] ， [就|jiù] [会|huì] [跑|pǎo] [回|huí] [码头|mǎ tóu] [去|qù] ， [腰|yāo] [也|yě] [不|bù] [疼|téng] [了|le] 。', en: 'Come on, back to town! The moment Old Yu hears that water, he’ll be off down to his pier, bad back and all.' },
        { go: 'v.guide', label: 'Back to Grandpa Yu', why: 'Hurry back down to the old town: the river is rising, and Grandpa Yu is waiting at his pier.' },
        { who: 'v.guide', t: '[你|nǐ] [看|kàn] ！ [河|hé] [水|shuǐ] [回来|huí lai] [了|le] ， [船|chuán] [都|dōu] [浮|fú] [起来|qǐ lai] [了|le] ！ [水涨船高|shuǐ zhǎng chuán gāo] [啊|a] ！ [桥|qiáo] [上|shang] [的|de] [鲤鱼|lǐ yú] [灯|dēng] [在|zài] [风|fēng] [里|lǐ] [飘|piāo] ， [全|quán] [镇|zhèn] [的|de] [人|rén] [都|dōu] [出来|chū lai] [了|le] ！', en: 'Look! The river’s back, and every boat is afloat! When the water rises, the boats rise too! The carp lanterns on the bridges are swaying in the wind, and the whole town has come out!' },
        { say: { en: 'Tell Grandpa Yu the news: the great carp is free, and the Dragon Gate is open.', frame: '[大鲤鱼|dà lǐ yú] ___ 。', model: '[大鲤鱼|dà lǐ yú] [自由|zì yóu] [了|le] ， [龙门|Lóng mén] [也|yě] [开|kāi] [了|le] ！',
          want: [['[自由|zì yóu]', '[开|kāi]'], ['[大鲤鱼|dà lǐ yú]', '[开|kāi]']] } },
        { who: 'v.ferry', t: '[什么|shén me] ？ [你们|nǐ men] [真|zhēn] [的|de] [看见|kàn jiàn] [大鲤鱼|dà lǐ yú] [了|le] ？ [我|wǒ] [小时候|xiǎo shí hou] [说|shuō] [我|wǒ] [看见|kàn jiàn] [过|guo] ， [大家|dà jiā] [都|dōu] [说|shuō] [我|wǒ] [撒谎|sā huǎng] ！', en: '(Uncle Hong, rowing past, nearly drops his oar) What? You really saw the great carp? When I was a boy I said I’d seen it, and everybody said I was lying!' },
        { word: 55, en: 'lie, tell a lie' },
        { who: 'v.stream', t: '[我|wǒ] [一直|yī zhí] [在|zài] [直播|zhí bō] ！ [网|wǎng] [上|shang] [的|de] [舆论|yú lùn] [以前|yǐ qián] [很|hěn] [消极|xiāo jí] ， [说|shuō] [晚霞镇|Wǎn xiá zhèn] [完|wán] [了|le] 。 [现在|xiàn zài] [居然|jū rán] [全|quán] [变|biàn] [了|le] ！', en: '(Xingxing, phone held high) I’ve been streaming the whole time! Online, everyone used to be so negative: Vespera’s finished, they said. And now, would you believe it, it’s all turned around!' },
        { who: 'v.stream', t: '[嘀|dī] ！ “ [消息|xiāo xi] [已|yǐ] [送达|sòng dá] 。 ” [大家|dà jiā] [都|dōu] [在|zài] [问|wèn] ： [龙门节|Lóng mén jié] [什么|shén me] [时候|shí hou] [开始|kāi shǐ] ？', en: 'Beep! «Message delivered.» Everyone’s asking: when does the Dragon Gate Festival start?' },
        { pick: { q: 'How has the talk online changed?', opts: ['It used to be gloomy about Vespera; now everyone wants to come to the festival.', 'It used to be cheerful; now everyone is afraid of floods.', 'Nobody online has ever heard of Vespera.'], a: 0,
          why: '[舆论|yú lùn] [以前|yǐ qián] [很|hěn] [消极|xiāo jí] … [现在|xiàn zài] [居然|jū rán] [全|quán] [变|biàn] [了|le]: what people said was negative before; now, surprisingly, it has all changed.' } },
        { who: 'v.guide', t: '[这|zhè] [一|yī] [次|cì] ， [全|quán] [镇|zhèn] [的|de] [人|rén] [都|dōu] [参与|cān yù] [了|le] 。 [晏|Yàn] [镇长|zhèn zhǎng] [说|shuō] ， [他|tā] [要|yào] [公开|gōng kāi] [宣布|xuān bù] ： [龙门节|Lóng mén jié] [回来|huí lai] [了|le] ！', en: 'This time the whole town took part. Mayor Yan says he’s going to announce it publicly: the Dragon Gate Festival is back!' },
        { who: 'v.guide', t: '[来|lái] ， [我们|wǒ men] [交换|jiāo huàn] ： [你|nǐ] [给|gěi] [我|wǒ] [讲|jiǎng] [龙门|Lóng mén] [里|lǐ] [的|de] [事|shì] ， [我|wǒ] [给|gěi] [你|nǐ] [泡|pào] [最|zuì] [好|hǎo] [的|de] [茶|chá] 。 [慢慢|màn màn] [讲|jiǎng] ， [一|yī] [个|gè] [字|zì] [也|yě] [别|bié] [漏|lòu] ！', en: 'Come, let’s trade: you tell me everything that happened at the Dragon Gate, and I’ll brew you my best tea. Take your time, and don’t leave out a single word!' },
      ],
    },
    // ---------------------------------------------------------------- 5 «龙门节» (after 18 line chapters, with the captain's ch4 and the
    // mayor's ch5): the festival's first night. The evening train has two extra cars; Grandpa Yu makes you tonight's guide and goes to sit
    // by the stage. Your tour group at the night market's gate (market.gate): Grandma Yin, who came to the fair here as a girl, and her
    // grandson Hanghang (half a year of pocket money saved; he'll stay up like on New Year's Eve; paper carps and a carp mask); Xiao Rui,
    // a student from Noon City writing for the first issue of the school paper (her city's meridian line: noon there, evening glow here).
    // On the big bridge (old.bridge): the best spot for the play; the legend and where the saying comes from (鲤鱼跳龙门); the town's own
    // story told by you; Mayor Yan's short opening («…the Dragon Gate Festival begins!»); Director Luo: over three thousand visitors. At
    // the water stage (old.stage): Xiaoyu narrates (she froze at a school reading two years ago; she freezes for a second, you cheer her
    // on); Teacher Xian plays the immortal, Beibei the little carp asks the murk monster (Uncle Xiong) why it's angry and listens; the
    // silt settles, the carp leaps. A gold light comes down the river: the gate of lanterns (old.lanterngate), and VG3's leap scene
    // (js/ves/ves_fest.js, VES.beforeErrand): the great carp leaps through the arch of lanterns and becomes a dragon. The play came true.
    // Grandpa Yu gives you the golden scale the carp left on the water stage (the keepsake, icon 'scale'), to keep with his guide's
    // flag: you're Vespera's guide now (后继有人), and he can retire in peace. Warm, short, no speech.
    {
      n: 5, gate: 'v.fest', title: '[龙门节|Lóng mén jié]', en: 'The Dragon Gate Festival',
      words: [
        [63, '[车厢|chē xiāng]', '(train) car, carriage', 4],
        [64, '[赶集|gǎn jí]', 'go to the market fair (in town, on market day)', 4],
        [65, '[攒|zǎn]', 'save up (money)', 4],
        [66, '[守岁|shǒu suì]', 'stay up all night on New Year’s Eve', 4],
        [67, '[开户|kāi hù]', 'open an account (at a bank)', 4],
        [68, '[创刊|chuàng kān]', 'launch (a paper or a magazine): bring out its first issue', 4],
        [69, '[子午线|zǐ wǔ xiàn]', 'meridian (line)', 4],
        [70, '[折成|zhé chéng]', 'fold into (把纸折成鲤鱼: fold paper into a carp)', 4],
        [71, '[面具|miàn jù]', 'mask', 4],
        [72, '[最佳|zuì jiā]', 'the very best (最佳位置: the best spot)', 4],
        [73, '[出自|chū zì]', 'come from (a source: a saying, a story)', 4],
        [74, '[总共|zǒng gòng]', 'in total, all told', 4],
        [75, '[朗读会|lǎng dú huì]', 'a reading (an event where people read aloud)', 4],
        [76, '[思想|sī xiǎng]', 'thinking, idea (中心思想: the central idea)', 4],
        [77, '[养老|yǎng lǎo]', 'retire, enjoy one’s old age', 4],
      ],
      phrases: [
        { k: 5, t: '[鲤鱼跳龙门|lǐ yú tiào Lóng mén] 。', en: 'The carp leaps the Dragon Gate.', note: 'From the old legend: a carp that leaps the Dragon Gate becomes a dragon. Said of anyone who passes a great test and rises in life, like getting into university.' },
        { k: 6, t: '[后继有人|hòu jì yǒu rén] 。', en: 'There’s someone to carry it on.', note: 'Said with relief and pride when a craft, a job or a family’s work has found its next keeper.' },
      ],
      keep: { zh: '[金色|jīn sè] [的|de] [鳞片|lín piàn]', en: 'A golden scale the great carp left on the water stage the night it became a dragon: keep it with Grandpa Yu’s guide’s flag', icon: 'scale' },
      steps: [
        { who: 'v.guide', t: '[今晚|jīn wǎn] [就是|jiù shì] [龙门节|Lóng mén jié] ！ [晚班|wǎn bān] [火车|huǒ chē] [加|jiā] [了|le] [两|liǎng] [节|jié] [车厢|chē xiāng] ， [每|měi] [节|jié] [都|dōu] [挤|jǐ] [满|mǎn] [了|le] [游客|yóu kè] 。', en: 'Tonight’s the Dragon Gate Festival! The evening train put on two extra cars, and every one of them is packed with visitors.' },
        { who: 'v.guide', t: '[今晚|jīn wǎn] [的|de] [导游|dǎo yóu] [是|shì] [你|nǐ] 。 [我|wǒ] [这|zhè] [把|bǎ] [老|lǎo] [骨头|gǔ tou] [去|qù] [戏台|xì tái] [边|biān] [坐|zuò] [着|zhe] [看|kàn] [戏|xì] 。 [你|nǐ] [的|de] [游客|yóu kè] [在|zài] [夜市|yè shì] [门口|mén kǒu] [等|děng] [你|nǐ] ， [去|qù] [吧|ba] ！', en: 'Tonight the guide is you. These old bones are going to sit by the stage and watch the play. Your visitors are waiting at the night market’s gate: off you go!' },
        { go: { spot: 'market.gate', label: 'Meet your tour group' }, label: 'The night market’s gate', why: 'Your tour group is waiting under the night market’s gate arch. Go and meet them: tonight you’re Vespera’s guide.' },
        { who: 'yin', t: '[我|wǒ] [年轻|nián qīng] [的|de] [时候|shí hou] ， [每|měi] [个|gè] [月|yuè] [都|dōu] [坐|zuò] [船|chuán] [来|lái] [晚霞镇|Wǎn xiá zhèn] [赶集|gǎn jí] 。 [五十|wǔ shí] [年|nián] [了|le] ， [我|wǒ] [又|yòu] [回来|huí lai] [了|le] ！ [这|zhè] [是|shì] [我|wǒ] [孙子|sūn zi] [航航|Háng hang] 。', en: '(a lively old lady with a cane) When I was young I came over to Vespera by boat every month for the market fair. Fifty years on, here I am again! This is my grandson, Hanghang.' },
        { who: 'hanghang', t: '[我|wǒ] [攒|zǎn] [了|le] [半|bàn] [年|nián] [的|de] [零花钱|líng huā qián] ， [就|jiù] [是|shì] [为了|wèi le] [今天|jīn tiān] ！ [今晚|jīn wǎn] [我|wǒ] [不|bù] [睡觉|shuì jiào] ， [像|xiàng] [守岁|shǒu suì] [一样|yī yàng] ！', en: '(about eight, clutching a coin purse) I saved up my pocket money for half a year, just for today! And tonight I’m not sleeping: I’ll stay up like on New Year’s Eve!' },
        { who: 'mimo', t: '[我|wǒ] [也|yě] [要|yào] [去|qù] [银行|yín háng] [开户|kāi hù] ， [攒|zǎn] [钱|qián] [买|mǎi] [糖画|táng huà] ！', en: 'I’m going to open a bank account too, and save up for sugar paintings!' },
        { gram: 'preps4', say: { en: 'Welcome your group the way a guide does: as Vespera’s guide, you welcome everyone to the Dragon Gate Festival.', frame: '[作为|zuò wéi] ___ ， ___ 。', model: '[作为|zuò wéi] [晚霞镇|Wǎn xiá zhèn] [的|de] [导游|dǎo yóu] ， [我|wǒ] [欢迎|huān yíng] [大家|dà jiā] [来|lái] [到|dào] [龙门节|Lóng mén jié] ！',
          want: [['[作为|zuò wéi]', '[导游|dǎo yóu]']] } },
        { who: 'rui', t: '[我|wǒ] [是|shì] [正午城|Zhèng wǔ chéng] [的|de] [学生|xué sheng] 。 [我们|wǒ men] [学校|xué xiào] [的|de] [报纸|bào zhǐ] [下|xià] [个|gè] [月|yuè] [创刊|chuàng kān] ， [第一|dì yī] [期|qī] [的|de] [文章|wén zhāng] ， [我|wǒ] [想|xiǎng] [写|xiě] [晚霞镇|Wǎn xiá zhèn] ！', en: '(a student with a notebook) I’m a student from Noon City. Our school paper launches next month, and for the very first issue I want to write about Vespera!' },
        { who: 'rui', t: '[我们|wǒ men] [城|chéng] [里|lǐ] [有|yǒu] [一|yī] [条|tiáo] [子午线|zǐ wǔ xiàn] ： [太阳|tài yáng] [照|zhào] [到|dào] [线|xiàn] [上|shang] ， [就|jiù] [是|shì] [中午|zhōng wǔ] 。 [我们|wǒ men] [那里|nà lǐ] [是|shì] [中午|zhōng wǔ] ， [你们|nǐ men] [这里|zhè lǐ] [是|shì] [晚霞|wǎn xiá] ！', en: 'In our city there’s a meridian line: when the sun hits the line, it’s noon. Over there we’re the noon, and here you’re the evening glow!' },
        { who: 'hanghang', t: '[我|wǒ] [还|hái] [要|yào] [把|bǎ] [红|hóng] [纸|zhǐ] [折成|zhé chéng] [小|xiǎo] [鲤鱼|lǐ yú] ， [再|zài] [买|mǎi] [一|yī] [个|gè] [鲤鱼|lǐ yú] [面具|miàn jù] ！ [导游|dǎo yóu] ， [我们|wǒ men] [先|xiān] [去|qù] [哪里|nǎ lǐ] ？', en: 'And I want to fold red paper into little carps, and buy a carp mask! Guide, where do we go first?' },
        { go: { spot: 'old.bridge', label: 'Show them the big bridge' }, label: 'The big bridge', why: 'Lead your group along the river, past the stalls, to the big old bridge, and tell them the story of the Dragon Gate.' },
        { who: 'yin', t: '[这|zhè] [座|zuò] [大|dà] [桥|qiáo] [我|wǒ] [记得|jì de] ！ [站|zhàn] [在|zài] [桥|qiáo] [上|shang] [看|kàn] [水上戏台|shuǐ shàng xì tái] ， [是|shì] [最佳|zuì jiā] [位置|wèi zhi] 。', en: 'I remember this big bridge! Standing up here, looking down at the water stage: that’s the very best spot.' },
        { who: 'rui', t: '[导游|dǎo yóu] ， “ [鲤鱼跳龙门|lǐ yú tiào Lóng mén] ” [是|shì] [什么|shén me] [意思|yì si] ？ [这个|zhè ge] [说法|shuō fǎ] [出自|chū zì] [哪里|nǎ lǐ] ？', en: 'Guide, what does «the carp leaps the Dragon Gate» mean? Where does the saying come from?' },
        { say: { en: 'Tell Xiao Rui what the legend says: a carp that leaps the Dragon Gate becomes a dragon.', frame: '[传说|chuán shuō] ___ 。', model: '[传说|chuán shuō] ， [鲤鱼|lǐ yú] [跳|tiào] [过|guò] [龙门|Lóng mén] ， [就|jiù] [会|huì] [变成|biàn chéng] [龙|lóng] 。',
          want: [['[跳|tiào]', '[变成|biàn chéng]'], ['[鲤鱼|lǐ yú]', '[变成|biàn chéng]'], ['[跳|tiào]', '[成|chéng] [龙|lóng]']] } },
        { who: 'yin', t: '[对|duì] ！ [这个|zhè ge] [说法|shuō fǎ] [出自|chū zì] [一个|yī gè] [很|hěn] [古老|gǔ lǎo] [的|de] [传说|chuán shuō] 。 [我们|wǒ men] [那时候|nà shí hou] ， [谁|shéi] [考|kǎo] [上|shàng] [了|le] [大学|dà xué] ， [大家|dà jiā] [也|yě] [说|shuō] [是|shì] “ [鲤鱼跳龙门|lǐ yú tiào Lóng mén] ” ！', en: 'That’s right! The saying comes from a very old legend. In my day, when someone got into university, we’d say they’d «leapt the Dragon Gate» too!' },
        { say: { en: 'Now tell the group the town’s own story: seven years ago a storm jammed the Dragon Gate, and this year the whole town opened it again.', frame: '[七|qī] [年|nián] [前|qián] ___ 。', model: '[七|qī] [年|nián] [前|qián] ， [暴风雨|bào fēng yǔ] [把|bǎ] [龙门|Lóng mén] [堵|dǔ] [住|zhù] [了|le] 。 [今年|jīn nián] ， [全|quán] [镇|zhèn] [一起|yī qǐ] [把|bǎ] [它|tā] [打开|dǎ kāi] [了|le] 。',
          want: [['[暴风雨|bào fēng yǔ]', '[开|kāi]'], ['[七|qī] [年|nián]', '[开|kāi]'], ['[龙门|Lóng mén]', '[开|kāi]']] } },
        { who: 'v.mayor', t: '[各位|gè wèi] [乡亲|xiāng qīn] ， [各位|gè wèi] [朋友|péng you] … [七|qī] [年|nián] [了|le] 。 [今晚|jīn wǎn] ， [龙门节|Lóng mén jié] ， [开始|kāi shǐ] ！', en: '(Mayor Yan’s voice over the loudspeakers, a little shaky, then firm) Friends and neighbors… it’s been seven years. Tonight, the Dragon Gate Festival… begins!' },
        { who: 'v.head', t: '[镇长|zhèn zhǎng] [讲|jiǎng] [完|wán] [了|le] ！ [今晚|jīn wǎn] [总共|zǒng gòng] [来|lái] [了|le] [三千|sān qiān] [多|duō] [个|gè] [游客|yóu kè] ！ [游行|yóu xíng] [开始|kāi shǐ] ， [大家|dà jiā] [往|wǎng] [戏台|xì tái] [走|zǒu] ！', en: '(Director Luo, through her megaphone) The mayor’s done! Over three thousand visitors tonight, all told! The parade’s starting: everyone, this way to the stage!' },
        { go: { spot: 'old.stage', label: 'Watch the play' }, label: 'The water stage', why: 'The hundred carp lanterns are parading down the river, Sister Cen’s carp boat in front and A-Qin’s band playing. Take your group to the bank by the water stage: the play is about to begin.' },
        { who: 'v.guide', t: '[来|lái] [了|le] ？ [坐|zuò] [我|wǒ] [旁边|páng biān] 。 [你|nǐ] [看|kàn] [小鱼|Xiǎo yú] … [两|liǎng] [年|nián] [前|qián] [学校|xué xiào] [的|de] [朗读会|lǎng dú huì] ， [她|tā] [躲|duǒ] [在|zài] [幕|mù] [后面|hòu miàn] ， [一|yī] [个|gè] [字|zì] [也|yě] [没|méi] [念|niàn] [出来|chū lai] 。', en: 'There you are! Sit by me. Look at Xiaoyu… Two years ago, at the school reading, she hid behind the curtain and couldn’t get a single word out.' },
        { who: 'v.kid', t: '[很|hěn] … [很|hěn] [久|jiǔ] … [很|hěn] [久|jiǔ] [以前|yǐ qián] …', en: '(Xiaoyu, at the edge of the stage, the whole river silent) Long… long… long ago…' },
        { say: { en: 'Xiaoyu has frozen, and she’s looking right at you. Cheer her on: she can do it!', frame: '[小鱼|Xiǎo yú] ， ___ ！', model: '[小鱼|Xiǎo yú] ， [加油|jiā yóu] ！ [你|nǐ] [一定|yī dìng] [行|xíng] ！',
          want: [['[加油|jiā yóu]'], ['[一定|yī dìng] [行|xíng]'], ['[你|nǐ] [可以|kě yǐ]'], ['[别|bié] [怕|pà]']] } },
        { who: 'v.kid', t: '[很|hěn] [久|jiǔ] [很|hěn] [久|jiǔ] [以前|yǐ qián] ， [有|yǒu] [一|yī] [条|tiáo] [小|xiǎo] [鲤鱼|lǐ yú] ， [它|tā] [想|xiǎng] [跳|tiào] [过|guò] [龙门|Lóng mén] 。 [可是|kě shì] ， [一|yī] [个|gè] [泥怪|ní guài] [挡|dǎng] [住|zhù] [了|le] [河|hé] …', en: '(clear and strong now) Long, long ago, there was a little carp who wanted to leap the Dragon Gate. But a murk monster blocked the river…' },
        { who: 'v.stage', t: '[小|xiǎo] [鲤鱼|lǐ yú] [啊|a] ， [去|qù] [找|zhǎo] [河|hé] [里|lǐ] [的|de] [精灵|jīng líng] [吧|ba] ！ [可是|kě shì] [要|yào] [小心|xiǎo xīn] ， [泥怪|ní guài] [就|jiù] [在|zài] [前面|qián miàn] ！', en: '(Teacher Xian, as the old immortal, in his booming stage voice) Little carp, go and find the spirit of the river! But beware: the murk monster lies ahead!' },
        { who: 'beibei', t: '[泥怪|ní guài] ， [你|nǐ] [为什么|wèi shén me] [这么|zhè me] [生气|shēng qì] ？ [你|nǐ] [说|shuō] [吧|ba] ， [我|wǒ] [在|zài] [听|tīng] 。', en: '(Beibei, the little carp, swimming right up to the monster) Murk monster, why are you so angry? Tell me: I’m listening.' },
        { listen: { t: '[你|nǐ] [为什么|wèi shén me] [这么|zhè me] [生气|shēng qì] ？ [我|wǒ] [在|zài] [听|tīng] 。', en: 'Why are you so angry? I’m listening.',
          opts: ['The little carp asks why the monster is angry, and listens.', 'The little carp tells the monster to go away.', 'The little carp challenges the monster to a fight.'], a: 0 } },
        { who: 'xiong', t: '[从来|cóng lái] … [从来|cóng lái] [没有|méi yǒu] [人|rén] [问|wèn] [过|guo] [我|wǒ] … [呜|wū] …', en: '(Uncle Xiong, the murk monster, his thunder voice gone soft) Nobody… nobody ever asked me before… (he sinks slowly down out of sight)' },
        { who: 'v.kid', t: '[泥沙|ní shā] [沉|chén] [了|le] [下去|xià qu] ， [河|hé] [水|shuǐ] [清|qīng] [了|le] 。 [小|xiǎo] [鲤鱼|lǐ yú] [一|yī] [跳|tiào] ， [跳|tiào] [过|guò] [了|le] [龙门|Lóng mén] …', en: 'The silt settled, and the water ran clear. The little carp leapt, and over the Dragon Gate it went…' },
        { who: 'mimo', t: '[等等|děng deng] … [你们|nǐ men] [看|kàn] [河|hé] [上|shang] ！ [有|yǒu] [一|yī] [团|tuán] [金光|jīn guāng] [从|cóng] [山|shān] [那边|nà biān] [游|yóu] [过来|guò lai] [了|le] ！ [快|kuài] [去|qù] [灯门|dēng mén] ！', en: 'Wait… look at the river! A ball of gold light is swimming down from the hill! Quick, to the gate of lanterns!' },
        { go: { spot: 'old.lanterngate', label: 'Watch the gate of lanterns' }, label: 'The gate of lanterns', why: 'A gold light is coming down the river. Run to the gate of lanterns, the arch of a hundred carp lanterns over the river by the water stage, and watch.' },
        { who: 'yin', t: '[天|tiān] [啊|a] … [是|shì] [真|zhēn] [的|de] [龙|lóng] ！ [我|wǒ] [活|huó] [了|le] [八十|bā shí] [年|nián] ， [第一|dì yī] [次|cì] [看见|kàn jiàn] ！', en: 'Heavens… a real dragon! Eighty years I’ve lived, and that’s the first I’ve ever seen!' },
        { pick: { q: 'What happened at the gate of lanterns?', opts: ['The great carp leapt through it and became a dragon.', 'A boat crashed into the lanterns.', 'The lanterns went out, one by one.'], a: 0,
          why: 'The great carp (大鲤鱼) swam down from the hill, leapt through the gate of lanterns (灯门) and became a dragon (变成了龙): the play came true.' } },
        { who: 'rui', t: '[戏|xì] [里|lǐ] [的|de] [结局|jié jú] ， [变成|biàn chéng] [真|zhēn] [的|de] [了|le] ！ [我|wǒ] [的|de] [文章|wén zhāng] [的|de] [中心|zhōng xīn] [思想|sī xiǎng] [也|yě] [有|yǒu] [了|le] ： [不|bù] [打|dǎ] ， [要|yào] [听|tīng] 。', en: 'The play’s ending came true! And now my article has its central idea: don’t fight; listen.' },
        { who: 'v.guide', t: '[你|nǐ] [看|kàn] [戏台|xì tái] [上|shang] … [大鲤鱼|dà lǐ yú] [留|liú] [下|xià] [了|le] [一|yī] [片|piàn] [鳞片|lín piàn] ， [金色|jīn sè] [的|de] 。 [给|gěi] [你|nǐ] 。 [把|bǎ] [它|tā] [和|hé] [我|wǒ] [的|de] [导游旗|dǎo yóu qí] [放|fàng] [在|zài] [一起|yī qǐ] 。', en: 'Look on the stage… the great carp left a scale behind: a golden one. Here, it’s yours. Keep it with my guide’s flag.' },
        { who: 'v.guide', t: '[从|cóng] [今天|jīn tiān] [起|qǐ] ， [你|nǐ] [就|jiù] [是|shì] [晚霞镇|Wǎn xiá zhèn] [的|de] [导游|dǎo yóu] [了|le] 。 [后继有人|hòu jì yǒu rén] ， [我|wǒ] [可以|kě yǐ] [安心|ān xīn] [养老|yǎng lǎo] [了|le] 。', en: 'From today on, you’re Vespera’s guide. There’s someone to carry it on: now I can retire in peace.' },
        { say: { en: 'Answer Grandpa Yu: promise him you’ll take good care of Vespera’s visitors.', frame: '[俞|Yú] [爷爷|yé ye] ， ___ 。', model: '[俞|Yú] [爷爷|yé ye] ， [我|wǒ] [会|huì] [好好|hǎo hǎo] [照顾|zhào gù] [每|měi] [一|yī] [个|gè] [游客|yóu kè] 。',
          want: [['[好好|hǎo hǎo]'], ['[照顾|zhào gù]'], ['[导游|dǎo yóu]']] } },
        { who: 'v.guide', t: '[好|hǎo] 。 … [不过|bù guò] [明天|míng tiān] [的|de] [茶|chá] ， [还是|hái shi] [我|wǒ] [来|lái] [泡|pào] 。', en: 'Good. …Though tomorrow’s tea, I’m still the one making it.' },
      ],
    },
  ],
});
