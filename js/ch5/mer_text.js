'use strict';
// Chapter 5, «Meridiana», wave 1 (CH5-W1; DESIGN.md 21.22): every line, name, sign, task and talk, in English and Spanish here; pt / de /
// zh / ja merge in through MERTXT.add(lang, pack) (mer_text_pt.js …). zh / ja in CJK.md's notation.
//   L[key] = { en, es, pt, … }   a line (story lines go through the weave; family lines are whole English: en only)
//   NAMES, STOPS, CAST (speakers, by language), SIGNS (readable boards), CARDS (letters, envelopes, announcements)
//   SC[id] = { who, reg: 'formal' | 'casual', band, turns: [{ id, goal, need?, react: [{ if, k }] }] }: a TALK scene; each turn's lines
//            are L keys «sc.turn.a» (asked), «.s» (starter), «.e» (example), «.m» (model), «.r» / «.r2»… (reactions); its want, per
//            language: W['sc.turn'][lang]
//   MERTXT.scene(id, lang) → the TALK scene in that language (with the register check on every turn: mer_reg.js)
const MERTXT = (() => {
  const LANGS = ['es', 'pt', 'de', 'zh', 'ja'];
  const L = {}, W = {}, SC = {};
  const T = (k, en, es) => { L[k] = Object.assign(L[k] || {}, { en, es }); };
  const E = (k, en) => { L[k] = Object.assign(L[k] || {}, { en }); };          // (whole English: the family, your own thoughts)

  // ------------------------------------------------------------ names
  const NAMES = {
    city: { en: 'Meridiana', es: 'Meridiana', pt: 'Meridiana', de: 'Meridiana', zh: '[正午城|Zhèng wǔ chéng]', ja: 'メリディアナ' },
    street: { en: 'Calle del Faro', es: 'Calle del Faro' },
    home: { en: 'Calle del Faro 12', es: 'Calle del Faro 12' },
    pet: { en: 'La Pajarera', es: 'La Pajarera' },
    noise: { en: 'the noise', es: 'el ruido' },
    din: { en: 'bullicio', es: 'bullicio' },
    meg: { en: 'the Megáfono', es: 'el Megáfono' },
    preg: { en: 'the Gran Pregón', es: 'el Gran Pregón' },
  };
  // the tram's stops (and the districts' names on the mini-map's tab)
  const STOPS = {
    centro: { en: 'Barrio del Faro', es: 'Barrio del Faro', color: '#d9734a', line: 2 },
    uni: { en: 'Ciudad Universitaria', es: 'Ciudad Universitaria', color: '#3f7fc4', line: 2 },
    puerto: { en: 'Mercado del Puerto', es: 'Mercado del Puerto', color: '#2f8f8a', line: 2 },
    casa: { en: 'Home: Calle del Faro 12', es: 'Calle del Faro 12', color: '#b8864f' },
  };
  // the people: their name in each language and their look (finale.js FIN.person / talk_ui's portrait)
  const CAST = {
    noa: { name: { en: 'Noa', es: 'Noa' }, look: { skin: '#f0c9a2', hair: '#3a2a24', hairdo: 'tails', ribbon: '#f2c94c', dress: '#2f8f8a', vest: '#e2683f', h: 0.92 } },
    mom: { name: { en: 'Mom' }, look: { skin: '#f1cfb4', hair: '#b5793d', hairdo: 'bun', dress: '#5a7fb8', vest: '#f4ecdc', h: 1.0, glasses: true } },
    dad: { name: { en: 'Dad' }, look: { skin: '#e9c3a6', hair: '#6b4a32', hairdo: 'short', dress: '#7a8c5a', vest: '#e8dcc0', h: 1.06, stache: true, hair2: '#6b4a32', wide: 1.08 } },
    ollie: { name: { en: 'Ollie' }, look: { skin: '#f1cfb4', hair: '#c08a4a', hairdo: 'short', dress: '#e2533f', vest: '#2f5f8a', kid: true, h: 0.82, hat: 'cap', hatColor: '#2f5f8a' } },
    clerk: { name: { en: 'Don Anselmo', es: 'Don Anselmo' }, look: { skin: '#d9a87e', hair: '#d8d2c8', hairdo: 'bald', dress: '#3f4f6f', vest: '#c9b27a', stache: true, hair2: '#e8e4dc', hat: 'flat', hatColor: '#3f4f6f', h: 0.98 } },
    conductor: { name: { en: 'The conductor', es: 'La revisora' }, look: { skin: '#c98e62', hair: '#2e2420', hairdo: 'bun', dress: '#2f4f7f', vest: '#d8b84a', hat: 'cap', hatColor: '#2f4f7f', h: 1.0 } },
    ortega: { name: { en: 'Lic. Ortega', es: 'Lic. Ortega' }, look: { skin: '#d9a27a', hair: '#2b2420', hairdo: 'bun', dress: '#7a3f5a', vest: '#efe4d0', glasses: true, h: 1.0 } },
    ibarra: { name: { en: 'Prof. Ibarra', es: 'Prof. Ibarra' }, look: { skin: '#c98e62', hair: '#8a8a8a', hairdo: 'short', dress: '#5a4a3a', vest: '#d8c39a', beard: true, hair2: '#9a9a9a', glasses: true, h: 1.04 } },
    rocio: { name: { en: 'Rocío', es: 'Rocío' }, look: { skin: '#e9b98f', hair: '#4a2a1a', hairdo: 'tails', dress: '#3f8a6a', vest: '#f2e2c4', h: 0.96, glasses: true } },
    ivan: { name: { en: 'Iván', es: 'Iván' }, look: { skin: '#d9a87e', hair: '#1f1a18', hairdo: 'short', dress: '#e8a33a', vest: '#3a5a8a', h: 0.98 } },
    ramon: { name: { en: 'Don Ramón', es: 'Don Ramón' }, look: { skin: '#c98e62', hair: '#2e2420', hairdo: 'short', dress: '#3f6f9a', apron: '#e8e0d0', stache: true, hair2: '#2e2420', wide: 1.18, h: 1.04 } },
    mari: { name: { en: 'Doña Mari', es: 'Doña Mari' }, look: { skin: '#b97a52', hair: '#2b2235', hairdo: 'bun', dress: '#d9554a', apron: '#f2f2ea', h: 0.97, wide: 1.1 } },
    pilar: { name: { en: 'Doña Pilar', es: 'Doña Pilar' }, look: { skin: '#e9c3a6', hair: '#cfc8c0', hairdo: 'bun', dress: '#6f5a9a', shawl: '#e8b83e', h: 0.94, glasses: true } },
    lupita: { name: { en: 'Lupita', es: 'Lupita' }, look: { skin: '#c98e62', hair: '#1f1a18', hairdo: 'braids', ribbon: '#e2453a', dress: '#f2c94c', apron: '#5fae4f', h: 0.95 } },
    celes: { name: { en: 'Don Celestino', es: 'Don Celestino' }, look: { skin: '#e0b089', hair: '#eeeae2', hairdo: 'bald', dress: '#5f7f4a', vest: '#e8d4b0', stache: true, hair2: '#eeeae2', glasses: true, h: 0.94, prop: 'cane' } },
    speaker: { name: { en: 'Speaker', es: 'Altavoz' } },
  };

  // ------------------------------------------------------------ the story (es; English)
  // Noa's news, in Alba by the duck pond (after the credits)
  T('news.call', 'Hey! Come here, come here! I’ve got news!', '¡Oye! ¡Ven, ven! ¡Tengo noticias!');
  T('news.1', 'A letter came from the University of Meridiana. Look!', 'Llegó una carta de la Universidad de Meridiana. ¡Mira!');
  T('news.2', 'They accepted me! I’m going to study science in the city.', '¡Me aceptaron! Voy a estudiar ciencias en la ciudad.');
  T('news.3', 'But I’ve never left the valley… Will you come with me?', 'Pero nunca he salido del valle… ¿Vienes conmigo?');
  E('you.news1', 'Meridiana? …That’s where I grew up. My family still lives there.');
  T('news.4', 'Really? You never told me! Then you’re going to show me the city.', '¿En serio? ¡Nunca me lo contaste! Entonces tú me vas a enseñar la ciudad.');
  E('you.news2', 'I lived there for years… and I never really listened to anyone. Maybe this time I can.');
  T('news.5', 'The letter comes with two tickets. We have to get them at the station’s ticket office.', 'La carta trae dos pasajes. Hay que recogerlos en la taquilla de la estación.');
  E('think.news', 'Alba’s ticket office… It was always locked, with its clock stopped at eight.');
  // the ticket office
  E('look.office', 'The ticket office is open. Its clock, stopped at eight for years, is ticking again.');
  E('look.officeShut', 'The station house is locked. Through the window: an empty ticket office, and a clock stopped at eight.');
  E('think.tickets', 'Two return tickets to Meridiana. The train’s coming in.');
  E('think.board', 'Not yet: the tickets first, at the ticket office.');
  // the ride (captions: your thoughts, in English, like the opening's)
  const RIDE = ['The same carriage. The same seat by the window.', 'Noa hasn’t taken her eyes off the window since Alba.', 'Last time, the signs were just shapes. Now I can read every one.', 'Meridiana. I grew up there… and I never really listened.'];
  T('ride.sign1', 'Emergency exit', 'Salida de emergencia');
  // (the English names the places in the save's language, like the line it translates: {centro}, {street}…)
  T('ride.sign2', 'Next station: Meridiana – {centro}', 'Próxima estación: Meridiana – Barrio del Faro');
  T('ride.ann', 'Ladies and gentlemen: we will shortly arrive in Meridiana, {centro} station. The doors will open on the left-hand side. Connection with the tram, line 2. Thank you for traveling with us.',
    'Señoras y señores pasajeros: en breve llegaremos a Meridiana, estación Barrio del Faro. Las puertas se abrirán del lado izquierdo. Correspondencia con el tranvía, línea dos. Gracias por viajar con nosotros.');
  T('ride.q', 'Which side will the doors open on?', '¿De qué lado se abrirán las puertas?');
  T('ride.qL', 'the left', 'del lado izquierdo'); T('ride.qR', 'the right', 'del lado derecho'); T('ride.qB', 'both sides', 'de los dos lados');
  E('think.rideOK', 'The left. I understood the whole announcement. The whole thing!');
  E('think.rideNo', 'The left, actually: «{L:ride.qL}». Close. I’ll hear it next time.');
  // arriving: the noise
  T('arr.1', 'So many people! Is it always this loud?', '¡Cuánta gente! ¿Siempre es así de ruidoso?');
  T('arr.2', 'Sorry… excuse me… {street}…?', 'Perdón… disculpe… ¿la calle del Faro…?');
  E('think.arr', 'Nobody even turned around. In Alba, I was the stranger. Here, she is.');
  T('arr.3', 'Nobody listens to me here… You’d better do the talking.', 'Aquí nadie me escucha… Mejor habla tú.');
  T('crowd.1', 'Did you see the game?', '¿Viste el partido?'); T('crowd.2', 'I’m late, I’m late!', '¡Voy tarde, voy tarde!'); T('crowd.3', 'Two for ten, two for ten!', '¡Dos por diez, dos por diez!');
  T('crowd.4', 'I told you already!', '¡Ya te lo dije!'); T('crowd.5', 'Who’s next?', '¿Quién sigue?'); T('crowd.6', 'Listen to me!', '¡Escúchame!');
  // Ollie on the corner (Spanish with his friends and to test you; English once he knows you speak it)
  T('ollie.hey', 'What’s up?! No way, you’re here!', '¿Qué onda? ¡No manches, ya llegaste!');
  E('ollie.en1', 'Wait. You actually speak it now? Like, for real?');
  E('ollie.en2', 'This is {noa}? Hi! I’m Ollie, the younger, cooler one.');
  T('noa.ollie', 'Nice to meet you, Ollie! You talk just like the people here.', '¡Mucho gusto, Ollie! Hablas como la gente de aquí.');
  E('ollie.din1', 'Oh no. {Dins}. They’ve been all over the street since spring. They come out of all the shouting.');
  E('ollie.din2', 'Here’s the trick: if you say the same thing twice, they shout it right back at you. Say it another way!');
  T('noa.din', 'What are those things? They look like they’re made of nothing but words!', '¿Qué son esas cosas? ¡Parecen hechas de puras palabras!');
  E('ollie.won', 'Okay, that was actually cool. Mom is going to freak out. Come on: number 12, the green door.');
  // home: the family (whole English)
  E('home.mom1', 'Look at you! Come here, come here.');
  E('home.mom2', 'And you must be {noa}. We’ve heard so much about you. Welcome to our little chaos.');
  E('home.dad1', 'Perfect timing. Dinner’s almost ready, if this oven decides to cooperate.');
  E('home.ollie1', 'Dad. They speak it now. Like, actually speak it. They just beat a whole street of {dins}.');
  E('home.dad2', 'Really? Then maybe you could help me with something. I bought a kettle at the harbor market last week, and it died on day two.');
  E('home.dad3', 'I went back with the receipt and tried to explain. He talked louder, I talked louder, and nobody understood anybody.');
  E('home.mom3', 'Twelve years in this city, and we still only know «{hola}» and «{gracias}». We always meant to learn. There was always tomorrow.');
  E('you.home', 'I get it. I grew up here, and I never really listened either.');
  E('home.noa1', 'Your letters taught me English. I never thought I’d get to use it at a real dinner table.');
  E('home.mom4', 'Well, it’s perfect. Better than half my office.');
  E('home.dad4', 'So: tomorrow, the university. And if you get a minute… the kettle?');
  E('home.ollie2', 'Tram line 2, from the stop by the station. My old card’s on the counter: top it up at the machine. And watch out for {dins}.');
  E('home.night', 'That night, in my old room, the city came in through the window. For the first time, I could pick out the words.');
  E('home.chat.mom', 'Your father’s been practicing «{cuanto}» in the mirror. Don’t tell him I told you.');
  E('home.chat.mom2', 'I’m so glad you’re home. Even if it’s only for a while.');
  E('home.chat.dad', 'The port’s cranes are mine, more or less. Well, I keep them running. Ask me anything about cranes.');
  E('home.chat.dad2', 'Your mother says I should take a class. She’s right. Don’t tell her I said that.');
  E('home.chat.ollie', 'At school they call me «{oli}». It sounds cooler in {langName}.');
  E('home.chat.ollie2', 'You say «{usted}» to teachers and old people, «{tu}» to me. If you «{usted}» me, I’m moving out.');
  // the university
  T('uni.arr1', 'Look at the clock tower! And so many people…', '¡Mira la torre del reloj! Y cuánta gente…');
  T('uni.arr2', 'The letter says enrollment is at Student Services.', 'La carta dice que la inscripción es en Servicios Escolares.');
  T('uni.turn', 'Number A-42, please go to window three.', 'Turno A cuarenta y dos, pase a la ventanilla tres.');
  T('uni.turnQ', 'Which window are you called to?', '¿A qué ventanilla te llaman?');
  E('think.turn', 'My number: A-42. Window three. I heard it!');
  E('think.turnNo', 'Window three: «{L:uni.win3}». Okay, there.');
  T('uni.win3', 'window three', 'ventanilla tres');
  T('noa.enrolled', 'We did it! Well… you did. I couldn’t get a word out.', '¡Lo logramos! Bueno… lo lograste tú. Yo me quedé sin palabras.');
  T('ibarra.1', 'Welcome to the Faculty of Science! Today I’ll start with a question: what is sound?', '¡Bienvenidos a la Facultad de Ciencias! Hoy empiezo con una pregunta: ¿qué es el sonido?');
  T('ibarra.2', 'Sound is a vibration. When someone speaks, the air moves in waves, and those waves reach our ears.', 'El sonido es una vibración. Cuando alguien habla, el aire se mueve en ondas, y esas ondas llegan a nuestros oídos.');
  T('ibarra.3', 'But listening isn’t the same as hearing. You hear with your ears… you listen with your attention.', 'Pero escuchar no es lo mismo que oír. Se oye con los oídos… se escucha con atención.');
  T('ibarra.4', 'That’s why noise isn’t louder sound. Noise is sound that nobody listens to…', 'Por eso el ruido no es sonido más fuerte. El ruido es sonido que nadie escucha…');
  T('meg.1', 'BLAH BLAH BLAH! NOBODY LISTENS! EVERYBODY TALKS!', '¡BLA BLA BLA! ¡NADIE ESCUCHA! ¡TODOS HABLAN!');
  T('ibarra.5', 'Thank you. You see? One voice that listens is worth more than a thousand that shout.', 'Gracias. ¿Ven? Una voz que escucha vale más que mil que gritan.');
  T('ibarra.6', 'Now our new students will introduce themselves. Who’s first? You, Miss {noa}?', 'Ahora los nuevos estudiantes se presentan. ¿Quién empieza? ¿Usted, señorita Noa?');
  T('noa.freeze', 'I… it’s just… there are so many people…', 'Yo… es que… hay tanta gente…');
  E('think.talk', 'In Alba, {noa} always spoke up for me. My turn.');
  T('noa.thanks', 'In Alba, I spoke for you. Today you spoke for me. Thank you.', 'En Alba, yo hablaba por ti. Hoy hablaste tú por mí. Gracias.');
  E('home2.mom', 'So? How did it go?');
  E('home2.noa', 'I’m officially a university student!');
  E('home2.dad', 'Fantastic! That’s wonderful, {noa}. …And the kettle?');
  E('home2.ollie', 'Dad. Priorities.');
  // the harbor market
  E('mk.dad1', 'This is the place. The stall with the blue awning. That’s the man.');
  T('ramon.call', 'Come on in, come on in! Blenders, irons, kettles! Everything cheap!', '¡Pásele, pásele! ¡Licuadoras, planchas, teteras! ¡Todo barato!');
  E('mk.dad.k1', 'Tell him it stopped working after two days. And that I’ve got the receipt.');
  E('mk.dad.k2', 'Honestly? Another kettle. A good one, one that lasts.');
  E('mk.dad.done', 'You did in two minutes what I couldn’t do in a week. Thank you. Really.');
  T('preg.1', 'TWO FOR TEN! FIVE FOR NOTHING! CHEAP, CHEAP! NOBODY ASKS!', '¡DOS POR DIEZ! ¡CINCO POR NADA! ¡BARATO, BARATO! ¡NADIE PREGUNTA!');
  T('mk.after', 'Hey… {lupita}, how much are you selling the tomatoes for? Ah, that’s a good price.', 'Oiga… doña Lupita, ¿a cuánto da los jitomates? Ah, buen precio.');
  E('mk.dad.after', 'Look at that. They’re actually talking to each other.');
  E('home3.mom', 'Martin, is that a new kettle?');
  E('home3.dad', 'Twelve years, and the first refund I’ve ever gotten in this city. Well. Exchange.');
  E('home3.mom2', 'Maybe it’s time we learned more than «{hola}». Would you help us? Not to talk for us forever… just to start.');
  E('home3.ollie', 'I’ll teach you too. Slang costs extra.');
  E('home3.you', 'Deal. All of you.');
  // the pet shop
  T('cel.1', 'That little bird…! It can’t be! Is it from the blue egg?', '¡Ese pajarito…! ¡No puede ser! ¿Es del huevo azul?');
  E('think.cel', 'The old pet shop. Everything in here used to sound like music I couldn’t follow.');
  T('cel.2', 'Do you remember what I told you that day? You just kept saying «yes, yes».', '¿Se acuerda de lo que le dije aquel día? Usted solo decía «sí, sí».');
  E('you.cel', 'I didn’t understand a word back then.');
  T('cel.3', 'I told you: it’s an echo-bird egg. Whatever hatches from it learns to speak by listening. Speak to it kindly, and it speaks kindly.', 'Le dije: es un huevo de ave eco. Lo que nace de él aprende a hablar escuchando. Si le hablan con cariño, habla con cariño.');
  T('cel.4', 'There were two eggs, you know. The other went to someone who never had time to listen.', 'Eran dos huevos, ¿sabe? El otro se lo llevó alguien que nunca tenía tiempo de escuchar.');
  T('cel.5', 'I hope someone has spoken to that little bird… kindly.', 'Ojalá que alguien le haya hablado a ese pajarito… con cariño.');
  T('cel.chat', '{mimo} looks healthy and happy. You must talk to it a lot.', '{mimo} se ve sano y contento. Seguro que le habla mucho.');
  // the tram
  T('tram.ann.centro', 'Next stop: {centro}. Connection with the train.', 'Próxima parada: Barrio del Faro. Correspondencia con el tren.');
  T('tram.ann.uni', 'Next stop: {uni}. Please exit by the right-hand door.', 'Próxima parada: Ciudad Universitaria. Bajen por la puerta derecha, por favor.');
  T('tram.ann.puerto', 'Next stop: {puerto}. Mind the gap when you get off.', 'Próxima parada: Mercado del Puerto. Cuidado con el escalón al bajar.');
  T('tram.where', 'Where to?', '¿A dónde?');
  T('tram.m.title', 'Card machine · Choose an option', 'Máquina de tarjetas · Elija una opción');
  T('tram.m.buy', 'Buy a new card', 'Comprar tarjeta nueva'); T('tram.m.top', 'Top up a card', 'Recargar tarjeta'); T('tram.m.bal', 'Check the balance', 'Consultar saldo');
  T('tram.m.ok', 'Top-up complete: monthly pass active.', 'Recarga exitosa: abono mensual activado.');
  T('tram.m.bal0', 'Balance: 0 rides. Top up your card.', 'Saldo: 0 viajes. Recargue su tarjeta.');
  E('think.tramBuy', 'I already have Ollie’s old card. I just need to top it up.');
  // Mimo and the noise, on a district's first visit
  E('think.din', '{Dins}. Remember Ollie’s trick: say it another way.');
  E('tip.reg', 'Meridiana talks two ways: «{usted}» to officials, vendors and elders, «{tu}» to friends and family. The chip under a name says which.');

  // ------------------------------------------------------------ the tasks: TALK scenes (formal or casual, by setting)
  const S = (id, def) => { SC[id] = Object.assign({ id, band: 3 }, def); };
  const R = (k, iff) => (iff ? { if: iff, k } : { k });
  // the ticket office (Alba)
  S('ticket', { who: 'clerk', reg: 'formal', turns: [
    { id: 'buy', goal: 'Ask politely for two tickets to Meridiana (the letter pays for them).', react: [R('r')] },
    { id: 'ret', goal: 'Say you want return tickets, and why (you’ll come back to Alba).', react: [R('r2', { reason: true }), R('r')] },
    { id: 'when', goal: 'Ask when the next train leaves (or from which platform).', react: [R('r')] }] });
  T('ticket.buy.a', 'Good afternoon! The ticket office is open again, after so many years. How may I help you?', '¡Buenas tardes! La taquilla volvió a abrir, después de tantos años. ¿En qué le puedo servir?');
  T('ticket.buy.s', 'Good afternoon. I’d like ___', 'Buenas tardes. Quisiera ___');
  T('ticket.buy.e', 'Could you give me two tickets to Meridiana, please?', '¿Me podría dar dos boletos para Meridiana, por favor?');
  T('ticket.buy.m', 'Good afternoon. I’d like two tickets to Meridiana, please. Here’s the letter.', 'Buenas tardes. Quisiera dos boletos a Meridiana, por favor. Aquí tiene la carta.');
  T('ticket.buy.r', 'With pleasure. Yes, it says so here: two tickets paid by the university.', 'Con mucho gusto. Sí, aquí dice: dos pasajes pagados por la universidad.');
  T('ticket.ret.a', 'Would you like them one-way or return?', '¿Los quiere sencillos o de ida y vuelta?');
  T('ticket.ret.s', 'Return, ___', 'De ida y vuelta, ___');
  T('ticket.ret.e', 'Return, please. We’re coming back to visit everyone.', 'De ida y vuelta, por favor. Vamos a regresar a visitar a todos.');
  T('ticket.ret.m', 'Return, please, because we’re coming back to Alba.', 'De ida y vuelta, por favor, porque vamos a volver a Alba.');
  T('ticket.ret.r', 'Very well: return.', 'Muy bien: de ida y vuelta.');
  T('ticket.ret.r2', 'How nice! Alba will always be waiting for you.', '¡Qué bueno! Alba siempre los va a esperar.');
  T('ticket.when.a', 'All set. Any questions before you board?', 'Listo. ¿Tiene alguna pregunta antes de subir al tren?');
  T('ticket.when.s', 'What time ___?', '¿A qué hora ___?');
  T('ticket.when.e', 'Which platform does the next train leave from?', '¿De qué andén sale el próximo tren?');
  T('ticket.when.m', 'Yes: what time does the next train to Meridiana leave?', 'Sí: ¿a qué hora sale el próximo tren a Meridiana?');
  T('ticket.when.r', 'In a few minutes, from the only platform we have. Have a good trip! And say hello to the city for me.', 'Sale en unos minutos, del único andén que tenemos. ¡Buen viaje! Y salúdeme a la ciudad.');
  // the conductor, on the train
  S('conductor', { who: 'conductor', reg: 'formal', turns: [
    { id: 'tix', goal: 'Hand her your tickets, politely.', react: [R('r')] },
    { id: 'first', goal: 'Tell her the city is your hometown, but it’s your friend’s first time.', react: [R('r')] }] });
  T('conductor.tix.a', 'Good afternoon. May I see your tickets, please?', 'Buenas tardes. ¿Me permiten sus boletos, por favor?');
  T('conductor.tix.s', 'Of course. Here ___', 'Sí, claro. Aquí ___');
  T('conductor.tix.e', 'Here they are. They’re from the university.', 'Aquí están. Son de la universidad.');
  T('conductor.tix.m', 'Of course. Here are our tickets.', 'Sí, claro. Aquí tiene nuestros boletos.');
  T('conductor.tix.r', 'Thank you. Is it your first time in Meridiana?', 'Gracias. ¿Es su primera vez en Meridiana?');
  T('conductor.first.a', 'Is it your first time in Meridiana?', '¿Es la primera vez que van a Meridiana?');
  T('conductor.first.s', 'I grew up there, but ___', 'Yo crecí allí, pero ___');
  T('conductor.first.e', 'No, I lived there. But it’s my friend’s first time.', 'No, yo vivía allí. Pero mi amiga va por primera vez.');
  T('conductor.first.m', 'I grew up there, but for my friend it’s the first time.', 'Yo crecí allí, pero para mi amiga es la primera vez.');
  T('conductor.first.r', 'Welcome, then! You’ll like it… although it’s been very noisy lately.', '¡Bienvenidos, entonces! Les va a gustar… aunque últimamente hay mucho ruido.');
  // Ollie on the corner (casual)
  S('ollie', { who: 'ollie', reg: 'casual', band: 2, turns: [{ id: 'trip', goal: 'Answer your little brother casually: how was the trip?', react: [R('r')] }] });
  T('ollie.trip.a', 'What’s up? How was the trip?', '¿Qué onda? ¿Qué tal el viaje?');
  T('ollie.trip.s', 'Great! The trip ___', '¡Bien! El viaje ___');
  T('ollie.trip.e', 'Pretty good! Long, but really nice.', '¡Muy bien! Largo, pero muy bonito.');
  T('ollie.trip.m', 'Good! It was a long trip, but really nice. And what’s up with you?', '¡Bien! Fue un viaje largo, pero muy bonito. ¿Y tú qué onda?');
  T('ollie.trip.r', 'No way! You speak {langName}!', '¡No manches! ¡Hablas español!');
  // Student Services: Noa's enrollment (formal)
  S('enroll', { who: 'ortega', reg: 'formal', turns: [
    { id: 'why', goal: 'Explain that your friend {noa} was accepted to the Faculty of Science and wants to enroll.', react: [R('r')] },
    { id: 'docs', goal: 'Hand them over and ask whether she needs any other document.', react: [R('r')] },
    { id: 'miss', goal: 'Ask politely where it could be, and what you can do.', react: [R('r')] }] });
  T('enroll.why.a', 'Good morning. How can I help you?', 'Buenos días. ¿En qué le puedo ayudar?');
  T('enroll.why.s', 'Good morning. My friend {noa} ___', 'Buenos días. Mi amiga Noa ___');
  T('enroll.why.e', 'My friend was accepted in Science and would like to enroll.', 'Mi amiga fue aceptada en Ciencias y quisiera inscribirse.');
  T('enroll.why.m', 'Good morning. My friend {noa} was accepted to the Faculty of Science, and she would like to enroll.', 'Buenos días. A mi amiga Noa la aceptaron en la Facultad de Ciencias, y quisiera inscribirse.');
  T('enroll.why.r', 'Gladly. May I see the admission letter and your friend’s ID?', 'Con gusto. ¿Me permite la carta de admisión y una identificación de su amiga?');
  T('enroll.docs.a', 'The admission letter and an ID, please.', 'La carta de admisión y una identificación, por favor.');
  T('enroll.docs.s', 'Here you are. ___?', 'Aquí tiene. ¿___?');
  T('enroll.docs.e', 'Here you are. Do you need anything else?', 'Aquí tiene. ¿Necesita algo más?');
  T('enroll.docs.m', 'Of course: here are the letter and her ID. Do you need any other document?', 'Claro, aquí tiene la carta y su identificación. ¿Necesita algún otro documento?');
  T('enroll.docs.r', 'Let me check the system…', 'Déjeme revisar en el sistema…');
  T('enroll.miss.a', 'Hmm. Her school transcript is missing. According to the system, it was sent by her school on Monday, but it hasn’t arrived here.', 'Mmm. Falta el certificado de estudios. Según el sistema, fue enviado por su escuela el lunes, pero aquí no ha llegado.');
  T('enroll.miss.s', 'I see. Where ___?', 'Entiendo. ¿Dónde ___?');
  T('enroll.miss.e', 'Where could it be? What can we do?', '¿Dónde podría estar? ¿Qué podemos hacer?');
  T('enroll.miss.m', 'I see. Do you know where it could be? What can we do?', 'Entiendo. ¿Sabe dónde podría estar? ¿Qué podemos hacer nosotros?');
  T('enroll.miss.r', 'Ask at the library: the internal mail is delivered there. If you find it, bring it to me and we’ll finish the enrollment.', 'Pregunten en la biblioteca: allí se entrega el correo interno. Si lo encuentran, tráiganmelo y terminamos la inscripción.');
  // the library (formal)
  S('rocio', { who: 'rocio', reg: 'formal', turns: [{ id: 'env', goal: 'Ask whether an envelope for {noa} arrived in the internal mail (her school sent her transcript).', react: [R('r')] }] });
  T('rocio.env.a', 'Thank you! With that noise, nobody could even think. How can I help you?', '¡Gracias! Con ese ruido no se podía ni pensar. ¿En qué les puedo ayudar?');
  T('rocio.env.s', 'We’re looking for ___', 'Buscamos ___');
  T('rocio.env.e', 'Did an envelope for {noa} arrive? It’s her transcript.', '¿Llegó un sobre para Noa? Es su certificado.');
  T('rocio.env.m', 'We’re looking for an envelope for {noa}. It’s her transcript: it was sent by her school.', 'Buscamos un sobre para Noa. Es su certificado de estudios: fue enviado por su escuela.');
  T('rocio.env.r', 'Oh, yes! It came here by mistake. Here it is.', '¡Ah, sí! Llegó aquí por error. Aquí está.');
  // telling Student Services what happened (formal; the passive)
  S('report', { who: 'ortega', reg: 'formal', band: 4, turns: [{ id: 'what', goal: 'Tell her what happened to it, in the passive (it was sent…, it was delivered…).', need: ['passive'], react: [R('r')] }] });
  T('report.what.a', 'Did you find it? What happened to the transcript?', '¿Lo encontraron? ¿Qué pasó con el certificado?');
  T('report.what.s', 'The transcript was ___', 'El certificado fue ___');
  T('report.what.e', 'It was sent on Monday, but it was delivered to the library.', 'Fue enviado el lunes, pero fue entregado en la biblioteca.');
  T('report.what.m', 'Yes. The transcript was sent on Monday, but it was delivered to the library by mistake.', 'Sí. El certificado fue enviado el lunes, pero fue entregado en la biblioteca por error.');
  T('report.what.r', 'Now I understand. Thank you for explaining. Miss {noa}: your enrollment is complete. Welcome to the university!', 'Ahora entiendo. Muchas gracias por explicármelo. Señorita Noa: su inscripción está completa. ¡Bienvenida a la universidad!');
  // Iván's notebook (casual: a student; the passive)
  S('ivan', { who: 'ivan', reg: 'casual', band: 4, turns: [{ id: 'where', goal: 'Tell him where his notebook was found, in the passive (it was found…).', need: ['passive'], react: [R('r')] }] });
  T('ivan.lost', 'Have you seen a green notebook? It’s my lab notebook… I have an exam tomorrow!', '¿No han visto un cuaderno verde? Es mi cuaderno de laboratorio… ¡Mañana tengo examen!');
  T('ivan.where.a', 'My notebook! Where was it?', '¡Mi cuaderno! ¿Dónde estaba?');
  T('ivan.where.s', 'It was found ___', 'Fue encontrado ___');
  T('ivan.where.e', 'It was found in the cafeteria.', 'Fue encontrado en la cafetería.');
  T('ivan.where.m', 'It was found on a table in the cafeteria.', 'Fue encontrado en una mesa de la cafetería.');
  T('ivan.where.r', 'Phew! Thanks. Without it, I couldn’t have studied for tomorrow.', '¡Uf! Gracias. Sin él, no podía estudiar para mañana.');
  // tutoring Iván (casual: explain a process)
  S('tutor', { who: 'ivan', reg: 'casual', band: 4, turns: [{ id: 'how', goal: 'Explain the echo experiment in three steps, in order ({seqEx}): put the mic by the wall, clap once, measure how long the echo takes.', need: ['seq'], react: [R('r')] }] });
  T('ivan.ask', 'Hey, can you explain the echo experiment to me? I didn’t get it in class.', 'Oye, ¿me explicas el experimento del eco? En clase no le entendí.');
  T('tutor.how.a', 'So how is it done? Step by step.', 'A ver, ¿cómo se hace? Paso por paso.');
  T('tutor.how.s', 'First, ___. Then, ___. Finally, ___.', 'Primero se ___. Luego se ___. Al final se ___.');
  T('tutor.how.e', 'First you put the mic by the wall, then you clap.', 'Primero se pone el micrófono junto a la pared, luego se aplaude.');
  T('tutor.how.m', 'First, you put the microphone by the wall. Then you clap once. Finally, you measure how long the echo takes.', 'Primero se pone el micrófono junto a la pared. Luego se aplaude una vez. Al final se mide cuánto tarda el eco.');
  T('tutor.how.r', 'Ohhh! Now I get it. You explain it better than the professor. Don’t tell him I said that.', '¡Aaah! Ya entendí. Lo explicas mejor que el profe. No le digas que dije eso.');
  // Dad's kettle (formal; you translate for Dad)
  S('kettle', { who: 'ramon', reg: 'formal', band: 4, turns: [
    { id: 'what', goal: 'Tell {ramon} what Dad said: the kettle stopped working after two days, and he has the receipt.', react: [R('r')] },
    { id: 'insist', goal: 'Insist politely: the receipt says there’s a one-month guarantee. Ask (with {condEx}) whether he could exchange it or give the money back.', need: ['cond'], react: [R('r')] },
    { id: 'pref', goal: 'Tell him what Dad prefers, reporting it (Dad says that…): another kettle, a good one that lasts.', need: ['report'], react: [R('r')] }] });
  T('kettle.what.a', 'What can I do for you?', '¿Qué se le ofrece?');
  T('kettle.what.s', 'Good morning. My dad bought ___', 'Buenos días. Mi papá compró ___');
  T('kettle.what.e', 'My dad bought this kettle here, and it stopped working.', 'Mi papá compró esta tetera aquí, y dejó de funcionar.');
  T('kettle.what.m', 'Good morning. My dad bought this kettle here last week, but it stopped working after two days. Here’s the receipt.', 'Buenos días. Mi papá compró esta tetera aquí la semana pasada, pero dejó de funcionar a los dos días. Aquí está el recibo.');
  T('kettle.what.r', 'A refund? Oh, no! We don’t do refunds here. What’s sold is sold!', '¿Devolución? ¡Uy, no! Aquí no hacemos devoluciones. ¡Lo que se vende, se vende!');
  T('kettle.insist.a', 'Anything else?', '¿Algo más?');
  T('kettle.insist.s', 'I understand, but according to the receipt ___', 'Entiendo, pero según el recibo ___');
  T('kettle.insist.e', 'The receipt says it has a guarantee. Could you exchange it?', 'El recibo dice que tiene garantía. ¿Podría cambiarla?');
  T('kettle.insist.m', 'I understand, but according to the receipt it has a one-month guarantee. Could you exchange it or give us the money back?', 'Entiendo, pero según el recibo tiene garantía de un mes. ¿Podría cambiarla o devolvernos el dinero?');
  T('kettle.insist.r', 'Let’s see… «guarantee: thirty days». Hmm… you’re right. What does your dad prefer: another kettle or the money?', 'A ver… «garantía: treinta días». Mmm… tiene razón. ¿Qué prefiere su papá: otra tetera o el dinero?');
  T('kettle.pref.a', 'What does your dad prefer?', '¿Qué prefiere su papá?');
  T('kettle.pref.s', 'My dad says that ___', 'Mi papá dice que ___');
  T('kettle.pref.e', 'He says he prefers another kettle.', 'Dice que prefiere otra tetera.');
  T('kettle.pref.m', 'My dad says he prefers another kettle, a good one that lasts.', 'Mi papá dice que prefiere otra tetera, una buena que dure.');
  T('kettle.pref.r', 'This is the best one I’ve got! And… sorry. With so much noise around here, nobody listens to anybody anymore.', '¡Esta es la mejor que tengo! Y… disculpen. Con tanto ruido aquí, uno ya no escucha a nadie.');
  // the fish quarrel (formal to both; say what one means to the other)
  S('fish', { who: 'mari', reg: 'formal', band: 4, turns: [
    { id: 'p', goal: '{pilar} says the fish she bought this morning isn’t fresh: it smells. Tell {mari} what she means, in other words ({meansEx}).', need: ['report'], react: [R('r')] },
    { id: 'm', goal: 'Tell {pilar} what {mari} says: she’ll exchange it, and in this heat fish has to go in the fridge.', need: ['report'], react: [R('r')] }] });
  T('fish.pil', 'This fish isn’t fresh! I bought it this morning and it already smells!', '¡Este pescado no está fresco! ¡Lo compré esta mañana y ya huele!');
  T('fish.mar', 'My fish is the freshest in the port! You don’t know anything!', '¡Mi pescado es el más fresco del puerto! ¡Usted no sabe nada!');
  T('fish.p.a', 'What is she saying? I can’t hear a thing with all this shouting!', '¿Qué dice? ¡Con tanto grito no oigo nada!');
  T('fish.p.s', '{mari}, what she means is that ___', 'Doña Mari, lo que ella quiere decir es que ___');
  T('fish.p.e', 'She says she bought it this morning and it isn’t fresh.', 'Dice que lo compró esta mañana y que no está fresco.');
  T('fish.p.m', '{mari}, what she means is that she bought the fish this morning and it doesn’t seem fresh to her.', 'Doña Mari, lo que la señora quiere decir es que compró el pescado esta mañana y no le parece fresco.');
  T('fish.p.r', 'Oh! Well… let’s see… yes, this one is from yesterday. I’ll exchange it. But tell her that in this heat, fish goes straight into the fridge!', '¡Ah! Pues… a ver… sí, este es de ayer. Se lo cambio. ¡Pero dígale que con este calor el pescado va directo al refrigerador!');
  T('fish.m.a', 'And what did she say?', '¿Y qué dijo?');
  T('fish.m.s', 'She says that ___', 'Dice que ___');
  T('fish.m.e', 'She says she’ll exchange it.', 'Dice que se lo cambia.');
  T('fish.m.m', 'Ma’am, she says she’ll exchange it, and that in this heat you have to keep fish in the fridge.', 'Señora, dice que se lo cambia, y que con este calor hay que guardar el pescado en el refrigerador.');
  T('fish.m.r', 'Oh, well. Thank you. At last someone listens to us.', 'Ah, bueno. Gracias. Por fin alguien nos escucha.');
  // Lupita's scale (formal)
  S('scale', { who: 'lupita', reg: 'formal', band: 3, turns: [{ id: 'kilo', goal: 'Politely say the scale seems wrong: you asked for a kilo and there’s less.', react: [R('r')] }] });
  T('scale.kilo.a', 'Your kilo of mangoes! What else can I get you?', '¡Su kilo de mangos! ¿Qué más le doy?');
  T('scale.kilo.s', 'Excuse me, I think the scale ___', 'Disculpe, creo que la báscula ___');
  T('scale.kilo.e', 'Excuse me, I think there’s less than a kilo here.', 'Disculpe, creo que aquí hay menos de un kilo.');
  T('scale.kilo.m', 'Excuse me, I think the scale isn’t right: I asked for a kilo and there’s less here.', 'Disculpe, creo que la báscula no está bien: pedí un kilo y aquí hay menos.');
  T('scale.kilo.r', 'Oh, sorry! With all the shouting I didn’t even notice. Here, I’ll add two more mangoes.', '¡Ay, perdón! Con tanto grito ni me fijé. Tenga, le pongo dos mangos más.');
  // the pet shop (formal: an elder)
  S('celes', { who: 'celes', reg: 'formal', turns: [{ id: 'egg', goal: 'Tell him yes, you bought it here, and introduce {mimo} (where it hatched, its name).', react: [R('r')] }] });
  T('celes.egg.a', 'You’re the one who bought the blue egg, aren’t you? What hatched?', 'Usted es quien compró el huevo azul, ¿verdad? ¿Qué nació?');
  T('celes.egg.s', 'Yes, I bought it here. ___', 'Sí, lo compré aquí. ___');
  // ({mimo}: the name you gave it, in every language's lines)
  T('celes.egg.e', 'Yes. It hatched in Alba. Its name is {mimo}.', 'Sí. Nació en Alba. Se llama {mimo}.');
  T('celes.egg.m', 'Yes, I bought it here. It hatched in Alba, and its name is {mimo}.', 'Sí, lo compré aquí. Nació en Alba y se llama {mimo}.');
  T('celes.egg.r', '{mimo}! What a good name.', '¡{mimo}! Qué buen nombre.');
  // the wants (es); the other languages add theirs
  const w = (k, l, o) => { (W[k] = W[k] || {})[l] = o; };
  w('ticket.buy', 'es', { lemmas: ['boleto', 'billete', 'pasaje'] }); w('ticket.ret', 'es', { lemmas: ['vuelta', 'regreso', 'regresar', 'volver'] }); w('ticket.when', 'es', { lemmas: ['hora', 'salir', 'andén', 'próximo', 'cuándo', 'tren'] });
  w('conductor.tix', 'es', { lemmas: ['aquí', 'boleto', 'tener', 'claro', 'estar'] }); w('conductor.first', 'es', { lemmas: ['crecer', 'vivir', 'primero', 'primera', 'vez', 'amigo', 'amiga'] });
  w('ollie.trip', 'es', { lemmas: ['viaje', 'bien', 'largo', 'bonito', 'padre', 'genial', 'chido', 'cansado', 'tren'] });
  w('enroll.why', 'es', { lemmas: ['inscribir', 'inscribirse', 'inscripción', 'aceptar', 'admitir', 'matricular', 'facultad', 'estudiar'] }); w('enroll.docs', 'es', { lemmas: ['documento', 'necesitar', 'faltar', 'otro', 'algo', 'más'] });
  w('enroll.miss', 'es', { lemmas: ['dónde', 'hacer', 'poder', 'buscar', 'estar', 'pasar'] }); w('rocio.env', 'es', { lemmas: ['sobre', 'certificado', 'correo', 'llegar', 'carta', 'buscar'] });
  w('report.what', 'es', { lemmas: ['enviar', 'entregar', 'mandar', 'certificado', 'biblioteca', 'error', 'perder'] }); w('ivan.where', 'es', { lemmas: ['encontrar', 'cafetería', 'mesa', 'hallar'] });
  w('tutor.how', 'es', { lemmas: ['primero', 'luego', 'después', 'final', 'micrófono', 'aplaudir', 'medir', 'eco'] });
  w('kettle.what', 'es', { lemmas: ['funcionar', 'dejar', 'recibo', 'tetera', 'día', 'comprar'] }); w('kettle.insist', 'es', { lemmas: ['garantía', 'cambiar', 'devolver', 'dinero', 'recibo', 'mes'] });
  w('kettle.pref', 'es', { lemmas: ['preferir', 'otro', 'otra', 'tetera', 'durar', 'bueno', 'buena'] });
  w('fish.p', 'es', { lemmas: ['fresco', 'oler', 'comprar', 'mañana', 'pescado', 'querer', 'decir'] }); w('fish.m', 'es', { lemmas: ['cambiar', 'refrigerador', 'calor', 'guardar', 'decir', 'nevera'] });
  w('scale.kilo', 'es', { lemmas: ['báscula', 'kilo', 'pesar', 'menos', 'faltar', 'pedir'] }); w('celes.egg', 'es', { lemmas: ['comprar', 'huevo', 'nacer', 'llamar', 'Mimo', 'Alba'] });

  // ------------------------------------------------------------ the structures a turn needs (need: […]) and their tips
  const NEED = {
    passive: { es: /\b(fue|fueron|ha sido|han sido|habia sido|había sido|será|sera)\s+\w+(ado|ido|ada|ida|ados|idos|adas|idas|to|ta|cho|cha|so|sa)\b|\bse\s+(envi|entreg|mand|perdi|encontr|recibi|hall|dej|llev|pus|mand)\w*/i },
    seq: { es: /\b(primero|luego|después|despues|al final|por último|por ultimo|finalmente|entonces)\b/i },
    // ((wave 3b) and to a group, «ustedes»: «¿podrían…?», «les importaría…», «nos gustaría…»)
    cond: { es: /\b(podrían?|podrian?|podríamos|podriamos|quisiera|quisiéramos|quisieramos|querría|querria|(?:le|les) importaría|(?:le|les) importaria|sería|seria|(?:me|nos) gustaría|(?:me|nos) gustaria|tendría|tendria)\b/i },
    report: { es: /\b(dice que|dijo que|quiere decir|lo que (ella|él|el|la señora|el señor|mi papá|mi papa) (quiere decir|dice)|o sea|según (ella|él|el))\b/i },
  };
  const NEED_TIP = {
    passive: { es: 'Say it in the passive: «El certificado fue enviado…», «fue encontrado…» (ser + participle), or «se envió…».' },
    seq: { es: 'Put the steps in order with «primero…, luego…, al final…».' },
    cond: { es: 'Soften it with the conditional: «¿Podría…?», «Quisiera…», «¿Le importaría…?».' },
    report: { es: 'Report it: «Dice que…», «Lo que quiere decir es que…».' },
  };
  NEED_TIP.passive.en = NEED_TIP.passive.es;

  // ------------------------------------------------------------ English that names the city's things in the save's language
  // The quest panel, your thoughts and the family's lines are English, but they name what's around you in the language you're
  // playing in, through slots: {street} {home} {pet} (places), {centro} {uni} {puerto} (the stops), {din} {dins} {Dins} (the noise's
  // creatures), {meg} {preg} (its bosses), a person ({ramon}, {mari}, {ivan}…), and QV's words: the register's {usted} / {tu}, the
  // phrases the family knows ({hola}, {gracias}, {cuanto}), Ollie's nickname {oli}, the language's name {langName}, the structures'
  // examples ({passiveEx}, {foundEx}, {seqEx}, {askEx}); {L:key} is a line of the language. Other slots ({mimo}, {w.…}) stay as they
  // are, for the weave. zh / ja come out in the player's script (characters or romanization).
  const QV = { es: { usted: 'usted', tu: 'tú', langName: 'Spanish', hola: 'hola', gracias: 'gracias', cuanto: '¿Cuánto cuesta?', oli: 'Oli',
    passiveEx: '«fue enviado…», «fue entregado…»', foundEx: '«Fue encontrado en…»', seqEx: 'first…, then…, finally…, with «se»', askEx: '«¿Puedes…?», «Necesito que…»',
    condEx: '«¿podría…?»', meansEx: '«Lo que ella quiere decir es que…»' } };
  // per-language English where a slot can't say it (EN[key][lang])
  const ENL = {};
  // ------------------------------------------------------------ merging a language in
  function add(lang, P = {}) {
    if (P.QV) QV[lang] = Object.assign({}, QV[lang] || {}, P.QV);
    for (const [k, v] of Object.entries(P.EN || {})) (ENL[k] = ENL[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.L || {})) (L[k] = L[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.NAMES || {})) (NAMES[k] = NAMES[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.STOPS || {})) (STOPS[k] = STOPS[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.CAST || {})) { const c = CAST[k] = CAST[k] || { name: {} }; c.name[lang] = v; }
    for (const [k, v] of Object.entries(P.W || {})) (W[k] = W[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.NEED || {})) (NEED[k] = NEED[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.NEED_TIP || {})) (NEED_TIP[k] = NEED_TIP[k] || {})[lang] = v;
    for (const [k, v] of Object.entries(P.SIGNS || {})) (SIGNS[k] = SIGNS[k] || {})[lang] = v;
    // (a card: its text, or { text, tag })
    if (P.CARDS) for (const [k, v] of Object.entries(P.CARDS)) { const c = CARDS[k] = CARDS[k] || {}; if (v && typeof v === 'object') { c[lang] = v.text; if (v.tag) (c.tag = c.tag || {})[lang] = v.tag; } else c[lang] = v; }
    if (P.din) DIN_WORDS[lang] = Object.assign({}, DIN_WORDS[lang] || {}, P.din);          // (wave 2 adds its creatures to wave 1's)
    if (P.TALKPTS) TALKPTS[lang] = P.TALKPTS;
    if (P.LORE) LORE[lang] = Object.assign({}, LORE[lang] || {}, P.LORE);
    for (const [k, v] of Object.entries(P.STRUCT || {})) (STRUCT[lang] = STRUCT[lang] || {})[k] = v;
    if (P.BOSS) BOSS[lang] = Object.assign({}, BOSS[lang] || {}, P.BOSS);
    if (P.LIFE) { const X0 = LIFEX[lang] || (LIFEX[lang] = { to: {}, cases: {}, stories: {} }); for (const k of ['to', 'cases', 'stories']) Object.assign(X0[k], P.LIFE[k] || {}); }
    if (P.BOSSTESTS) BOSSTESTS[lang] = (BOSSTESTS[lang] || []).concat(P.BOSSTESTS);
    if (P.DIN_SNEEZE) DIN_SNEEZE[lang] = P.DIN_SNEEZE;
    if (P.TWINS) TWINS[lang] = (TWINS[lang] || []).concat(P.TWINS);
    if (P.NEEDTWINS) NEEDTWINS[lang] = (NEEDTWINS[lang] || []).concat(P.NEEDTWINS);
  }
  // the noise creatures' bestiary lore, per language (es is mer_noise.js's own): LORE[lang] = { din, din_meg, din_preg }
  const LORE = {};
  // ------------------------------------------------------------ the boards you can read (Read: the language, EN on request)
  const SIGNS = {
    station: { en: 'Barrio del Faro · Station', es: 'Estación · Barrio del Faro' },
    tram: { en: 'Tram · Line 2 · Barrio del Faro ⇄ Ciudad Universitaria ⇄ Mercado del Puerto', es: 'Tranvía · Línea 2 · Barrio del Faro ⇄ Ciudad Universitaria ⇄ Mercado del Puerto' },
    street: { en: 'Calle del Faro', es: 'Calle del Faro' },
    pet: { en: 'The Aviary · Birds and pets since 1961', es: 'La Pajarera · Aves y mascotas desde 1961' },
    bakery: { en: 'The Sunflower Bakery · Fresh bread', es: 'Panadería El Girasol · Pan recién horneado' },
    shop: { en: 'Doña Cuca’s Store · Open until 10', es: 'Abarrotes Doña Cuca · Abierto hasta las 10' },
    laundry: { en: 'The Bubble Laundromat · Self-service', es: 'Lavandería La Burbuja · Autoservicio' },
    home: { en: 'Calle del Faro 12', es: 'Calle del Faro 12' },
    uni: { en: 'University of Meridiana · Faculty of Science', es: 'Universidad de Meridiana · Facultad de Ciencias' },
    office: { en: 'Student Services · Windows 1–4 · Take a number', es: 'Servicios Escolares · Ventanillas 1–4 · Tome su turno' },
    library: { en: 'Central Library · Silence, please', es: 'Biblioteca Central · Silencio, por favor' },
    lab: { en: 'Science Building · Laboratories', es: 'Edificio de Ciencias · Laboratorios' },
    theater: { en: 'Open-Air Theater · Welcome lecture today, 12:00', es: 'Teatro al Aire Libre · Hoy, 12:00: clase de bienvenida' },
    cafe: { en: 'The Test Tube Café', es: 'Cafetería La Probeta' },
    notice: { en: 'Notices: Choir auditions Thursday at 5 · Lost: a green lab notebook (ask {ivan}, 1st year) · Room for rent near campus, students only', es: 'Avisos: Audiciones del coro el jueves a las 5 · Se perdió un cuaderno verde de laboratorio (preguntar por Iván, primer año) · Se renta cuarto cerca del campus, solo estudiantes' },
    market: { en: 'Harbor Market · Fish · Fruit · Household goods', es: 'Mercado del Puerto · Pescados · Frutas · Artículos del hogar' },
    ramon: { en: '{ramon}’s Appliances · Repairs · Guarantee 30 days', es: 'Aparatos Don Ramón · Reparaciones · Garantía 30 días' },
    fish: { en: '{mari}’s Fish · Caught today', es: 'Pescados Doña Mari · Del día' },
    fruit: { en: '{lupita}’s Fruit · Mangoes, papayas, tomatoes', es: 'Frutas Lupita · Mango, papaya, jitomate' },
    port: { en: 'Port Office · Opening hours 8–15', es: 'Capitanía del Puerto · Horario 8 a 15' },
  };
  const CARDS = {
    letter: { tag: { en: 'University of Meridiana · Student Services', es: 'Universidad de Meridiana · Servicios Escolares' },
      en: 'Dear {noa}: We are pleased to inform you that you have been admitted to the Faculty of Science. Enrollment takes place in person at Student Services: please bring this letter and an ID. This letter includes two paid train tickets: one for the student and one for a companion.',
      es: 'Estimada Noa: Nos complace informarle que ha sido admitida en la Facultad de Ciencias. La inscripción se realiza en persona en Servicios Escolares: le rogamos traer esta carta y una identificación. Esta carta incluye dos pasajes de tren pagados: uno para la estudiante y otro para un acompañante.' },
    envelope: { tag: { en: 'An envelope', es: 'Un sobre' }, en: 'To: Student Services · Re: {noa}’s school transcript · Sent: Monday, by the School of Alba · Delivered: the library (by mistake)', es: 'Para: Servicios Escolares · Asunto: certificado de estudios de Noa · Enviado: lunes, por la Escuela de Alba · Entregado: biblioteca (por error)' },
    turnTicket: { tag: { en: 'Take a number', es: 'Tome su turno' }, en: 'Student Services · Enrollment · Your number: A-42 · Please wait until your number is called.', es: 'Servicios Escolares · Inscripciones · Su turno: A-42 · Espere a que lo llamen.' },
    talk: { tag: { en: '{noa}’s welcome talk', es: 'La presentación de Noa' }, en: 'Introduce {noa} to everyone, in three or four sentences: who she is, where she comes from, what she’ll study and why, and one thing you ask of them.', es: '' },
  };
  // the short talk (four points, each a TALK want; graded like a writing task)
  const TALKPTS = { es: [{ want: { lemmas: ['presentar', 'llamar', 'Noa', 'amiga'] }, en: 'who she is' }, { want: { lemmas: ['venir', 'Alba', 'valle', 'pueblo', 'ser'] }, en: 'where she’s from' },
    { want: { lemmas: ['estudiar', 'ciencia', 'ciencias', 'querer', 'entender'] }, en: 'what she’ll study (and why)' }, { want: { lemmas: ['escuchar', 'pedir', 'esperar', 'ojalá', 'ayudar', 'bienvenido', 'bienvenida'] }, en: 'what you ask of them' }] };
  T('talk.model', 'Let me introduce {noa}. She comes from Alba, a village in the valley. She’s going to study science because she wants to understand how the world works. I ask you one thing: listen to her, because she has a lot to say.',
    'Les presento a Noa. Viene de Alba, un pueblo del valle. Va a estudiar ciencias porque quiere entender cómo funciona el mundo. Les pido una cosa: escúchenla, porque tiene mucho que decir.');
  T('talk.frame', 'Let me introduce ___. She comes from ___. She’s going to study ___ because ___. I ask you ___.', 'Les presento a ___. Viene de ___. Va a estudiar ___ porque ___. Les pido ___.');
  // the noise creatures in battle (battle/lang.js species shape), per language. en: the plain English gloss (the meet lesson's «Look! A
  // megaphone.»); name: the boss's own name
  const DIN_WORDS = { es: { din: { w: 'bullicio', pl: 'bullicios', g: 'm', en: 'noise-maker' }, din_meg: { w: 'megáfono', pl: 'megáfonos', g: 'm', en: 'megaphone', name: 'el Megáfono' }, din_preg: { w: 'pregón', pl: 'pregones', g: 'm', en: 'market cry', name: 'el Gran Pregón' } } };

  // ================================================================ wave 2 (CH5-W2): the hospital and the newsroom (es; English)
  // ------------------------------------------------------------ the places, the people, the creatures
  Object.assign(NAMES, {
    hosp: { en: 'Hospital del Mirador', es: 'Hospital del Mirador' },
    prensa: { en: 'Plaza de la Imprenta', es: 'Plaza de la Imprenta' },
    paper: { en: 'El Mediodía', es: 'El Mediodía' },
    pharm: { en: 'the Mirador Pharmacy', es: 'Farmacia del Mirador' },
    cura: { en: 'the Curalotodo', es: 'el Curalotodo' },
    tel: { en: 'the Teléfono Descompuesto', es: 'el Teléfono Descompuesto' },
  });
  Object.assign(STOPS, {
    hosp: { en: 'Hospital del Mirador', es: 'Hospital del Mirador', color: '#3fa8a0', line: 2 },
    prensa: { en: 'Plaza de la Imprenta', es: 'Plaza de la Imprenta', color: '#c9643f', line: 2 },
  });
  Object.assign(CAST, {
    horacio: { name: { en: 'Horacio', es: 'Horacio' }, look: { skin: '#c98e62', hair: '#2e2420', hairdo: 'short', dress: '#3fa8a0', vest: '#5fbfb4', h: 1.0 } },
    valdes: { name: { en: 'Dr. Valdés', es: 'Dra. Valdés' }, look: { skin: '#e9b98f', hair: '#3a2a24', hairdo: 'bun', dress: '#f4f4f0', vest: '#5a7fb8', glasses: true, h: 0.98 } },
    cirilo: { name: { en: 'Don Cirilo', es: 'Don Cirilo' }, look: { skin: '#e0b089', hair: '#eeeae2', hairdo: 'bald', dress: '#f4f4f0', vest: '#3f8a6a', stache: true, hair2: '#eeeae2', glasses: true, h: 0.95 } },
    faustino: { name: { en: 'Don Faustino', es: 'Don Faustino' }, look: { skin: '#d9a87e', hair: '#cfc8c0', hairdo: 'short', dress: '#6f5a4a', shawl: '#c9443a', hat: 'flat', hatColor: '#4a3a2e', stache: true, hair2: '#cfc8c0', seat: true, h: 0.97 } },
    santi: { name: { en: 'Santi', es: 'Santi' }, look: { skin: '#c98e62', hair: '#1f1a18', hairdo: 'short', dress: '#e8b83e', vest: '#3f7fc4', kid: true, h: 0.76 } },
    solis: { name: { en: 'Ms. Solís', es: 'Lic. Solís' }, look: { skin: '#d9a27a', hair: '#2b2420', hairdo: 'bun', dress: '#2f4f7f', vest: '#e8dcc0', glasses: true, h: 1.0 } },
    aitana: { name: { en: 'Aitana', es: 'Aitana' }, look: { skin: '#f0c9a2', hair: '#7a4a2a', hairdo: 'braids', ribbon: '#c9443a', dress: '#7a3f5a', vest: '#f2c94c', h: 0.95 } },
    carmela: { name: { en: 'Doña Carmela', es: 'Doña Carmela' }, look: { skin: '#b97a52', hair: '#2b2235', hairdo: 'bun', dress: '#d9554a', apron: '#f2e2c4', h: 0.96, wide: 1.08 } },
    lisandro: { name: { en: 'Don Lisandro', es: 'Don Lisandro' }, look: { skin: '#e9c3a6', hair: '#d8d2c8', hairdo: 'short', dress: '#5a4a3a', vest: '#c9b27a', hat: 'flat', hatColor: '#3a3440', stache: true, hair2: '#d8d2c8', prop: 'cane', h: 1.0 } },
  });
  Object.assign(DIN_WORDS.es, { din_est: { w: 'estornudo', pl: 'estornudos', g: 'm', en: 'sneeze' }, din_chis: { w: 'chisme', pl: 'chismes', g: 'm', en: 'bit of gossip' },
    din_cura: { w: 'curalotodo', pl: 'curalotodos', g: 'm', en: 'cure-all', name: 'el Curalotodo' }, din_tel: { w: 'teléfono', pl: 'teléfonos', g: 'm', en: 'telephone', name: 'el Teléfono Descompuesto' } });
  // the slots the English names the structures with ({adviceEx}…), and Mom's new word
  Object.assign(QV.es, { adviceEx: '«Te recomiendo que…», «Es mejor que…»', adviceExU: '«Le recomiendo que…», «Es mejor que…»', adviceExB: '«Es importante que…», «Te sugiero que…»', notTrueEx: '«No es cierto que…»', saidEx: '«Dijo que…»', factEx: '«Es cierto que…»', doubtEx: '«No creo que…»', msgEx: '«Noa dice que…»', saysEx: '«Dice que…»', muletas: 'muletas',
    // (the grammar the English names with them: the moods and the tense shift are es / pt's; de reports in Konjunktiv I; zh / ja need none)
    advMood: ' + the subjunctive', factMood: ' + the indicative', doubtMood: ' + the subjunctive', msgMood: ' + the subjunctive', saidHow: ', with the tenses shifted back' });
  // the tram's board now names line 2's five stops
  SIGNS.tram = { en: 'Tram · Line 2 · {centro} ⇄ {uni} ⇄ {puerto} ⇄ {hosp} ⇄ {prensa}', es: 'Tranvía · Línea 2 · Barrio del Faro ⇄ Ciudad Universitaria ⇄ Mercado del Puerto ⇄ Hospital del Mirador ⇄ Plaza de la Imprenta' };
  Object.assign(SIGNS, {
    hosp: { en: '{hosp} · Emergency', es: 'Hospital del Mirador · Urgencias' },
    urg: { en: 'Emergency · Triage · Reception', es: 'Urgencias · Triaje · Recepción' },
    quiet: { en: 'Waiting room · Please speak quietly', es: 'Sala de espera · Por favor, hable en voz baja' },
    cons: { en: 'Exam rooms 1–4', es: 'Consultorios 1–4' },
    kids: { en: 'Kids’ corner', es: 'Rincón infantil' },
    pharm: { en: 'Mirador Pharmacy · Open 24 hours', es: 'Farmacia del Mirador · Abierta las 24 horas' },
    garden: { en: 'Garden · Please don’t step on the flowers', es: 'Jardín · Por favor, no pise las flores' },
    paper: { en: 'El Mediodía · Meridiana’s daily paper since 1924', es: 'El Mediodía · El diario de Meridiana desde 1924' },
    kiosk: { en: 'Doña Carmela’s newsstand · Papers · Magazines', es: 'Kiosko Doña Carmela · Periódicos · Revistas' },
    errata: { en: 'Corrections · We get things wrong too', es: 'Fe de erratas · También nos equivocamos' },
    press: { en: 'Printing hall · No entry', es: 'Taller de impresión · Prohibido el paso' },
  });
  Object.assign(CARDS, {
    triage: { tag: { en: 'Emergency · Triage', es: 'Urgencias · Triaje' }, en: 'Patient: Oliver · Triage: GREEN (not urgent) · Approximate wait: 40 minutes · Please listen for your name on the loudspeaker.', es: 'Paciente: Oliver · Triaje: VERDE (no urgente) · Espera aproximada: 40 minutos · Por favor, escuche su nombre por el altavoz.' },
    xray: { tag: { en: 'X-ray', es: 'Radiografía' }, en: 'Right ankle · Mild sprain · No fracture', es: 'Tobillo derecho · Esguince leve · Sin fractura' },
    leaflet: { tag: { en: 'Allergy tablets', es: 'Antialérgico' }, en: 'Take one tablet a day, before bed. It may make you sleepy. Do not take more than one a day.', es: 'Tome una pastilla al día, antes de dormir. Puede dar sueño. No tome más de una al día.' },
    paperBad: { tag: { en: 'El Mediodía · front page', es: 'El Mediodía · portada' }, en: '«THE NOISE IS CONTAGIOUS», SAYS A DOCTOR · According to people in the waiting room at {hosp}, {valdes} said yesterday that the noise “spreads like a cold”. Other residents believe the noise started at the university.', es: '«¡EL RUIDO ES CONTAGIOSO!», DICE UNA MÉDICA · Según personas en la sala de espera del Hospital del Mirador, la doctora Valdés dijo ayer que el ruido «se contagia como un resfriado». Otros vecinos creen que el ruido empezó en la universidad.' },
    noaData: { tag: { en: 'Noise measurements · Faculty of Science', es: 'Mediciones de ruido · Facultad de Ciencias' }, en: '{ibarra}’s first-year students · Since March, the noise has gone up every month · Loudest: around the rooftops of the old center · At the university and the hospital: average · No measurement shows any “contagion”', es: 'Alumnos de primer año del prof. Ibarra · Desde marzo, el ruido sube cada mes · Donde más se oye: alrededor de las azoteas del centro viejo · En la universidad y en el hospital: en la media · Ninguna medición muestra «contagio»' },
    paperGood: { tag: { en: 'El Mediodía · noon edition', es: 'El Mediodía · edición de mediodía' }, en: 'CORRECTION: {valdes} said that the noise was not contagious. · SCIENCE: «The noise, in data», by {noa}. Measurements from the Faculty of Science show that the noise started in March and is loudest around the rooftops of the old center.', es: 'FE DE ERRATAS: la doctora Valdés dijo que el ruido no era contagioso. · CIENCIA: «El ruido, en datos», por Noa. Las mediciones de la Facultad de Ciencias muestran que el ruido empezó en marzo y que se oye más alrededor de las azoteas del centro viejo.' },
    santiDraw: { tag: { en: 'Santi’s drawing', es: 'El dibujo de Santi' }, en: 'The rooftops, at night. Up top, very small, a blue smudge. In colored letters: «THE VOICE THAT REPEATS».', es: 'Las azoteas, de noche. Arriba, chiquita, una mancha azul. Con letras de colores: «LA VOZ QUE REPITE».' },
    kiosk: { tag: { en: 'El Mediodía · today', es: 'El Mediodía · hoy' }, en: 'The tram turns one hundred and will get two new cars · The sea level: the same as always · Mango festival at the Harbor Market', es: 'El tranvía cumple cien años y tendrá dos vagones nuevos · El nivel del mar, igual que siempre · Festival del mango en el Mercado del Puerto' },
  });
  // ------------------------------------------------------------ the story (es; English)
  // Mom's message, home: Ollie's ankle (whole English)
  E('msg.mom', 'Ollie twisted his ankle playing football in the plaza. We’re home. It’s swollen and he keeps saying he’s fine. Can you come?');
  E('think.msg', 'Ollie… Home, now: {home}.');
  E('h.ollie1', 'It’s fine. It’s totally fine. …Ow.');
  E('h.mom1', 'It’s twice the size it was an hour ago. He needs a doctor.');
  E('h.ollie2', 'Nobody heard me yell. The noise was so loud, I tripped right over the curb.');
  E('h.mom2', 'Every time I see a doctor here, I nod and hope. Last time I came home with cough drops for a sprained wrist.');
  E('h.mom3', 'Will you come with us and do the talking? The hospital’s on tram line 2 now: {hosp}.');
  E('h.you', 'Of course. I’ll do the talking.');
  E('h.ollie3', 'Tell them it doesn’t hurt. …It hurts.');
  E('think.hosp', '{hosp}, line 2. Mom and Ollie are right behind me.');
  // the hospital: arriving, the waiting room
  T('hc.1', 'It hurts right here!', '¡Me duele aquí!'); T('hc.2', 'I’ve been waiting for two hours!', '¡Llevo dos horas esperando!'); T('hc.3', 'Who’s next?', '¿Quién sigue?');
  T('hc.4', 'Have some tea with honey!', '¡Tómate un té con miel!'); T('hc.5', 'Somebody turn off the TV!', '¡Que alguien apague la tele!'); T('hc.6', 'I didn’t hear my name!', '¡No oí mi nombre!');
  E('h.mom4', 'This is exactly why I never come here.');
  E('think.triage', 'Reception first: the nurse at the counter. Formally.');
  T('ollie.neta', 'Seriously, it hurts like crazy!', '¡Neta, me duele un chorro!');
  T('hor.what', 'Sorry? What did the young man say?', '¿Perdón? ¿Qué dijo el muchacho?');
  T('pa.call1', 'Patient Rosales… room two… Rosales?', 'Paciente Rosales… consultorio dos… ¿Rosales?');
  T('hor.noise', 'With all this noise, nobody hears their name!', '¡Con este ruido nadie oye su nombre!');
  E('think.sala', '{Dins}… and new ones that sneeze. Say it another way.');
  T('pa.oliver', 'Oliver, room four, please. Oliver, room four.', 'Oliver, consultorio cuatro, por favor. Oliver, consultorio cuatro.');
  E('h.ollie4', 'Ugh. They used my full name.');
  E('h.mom5', 'That’s us! Room four.');
  // the doctor
  T('val.1', 'Good afternoon. I’ve looked at the X-ray: it’s a mild sprain. Nothing is broken.', 'Buenas tardes. Ya revisé la radiografía: es un esguince leve. No hay fractura.');
  E('h.mom6', 'What did she say? Is it broken? …Ask her if he can go to school tomorrow. And the final on Saturday: he’ll ask me a hundred times.');
  E('h.mom7', 'So? What did she say?');
  E('h.pick', 'What did {valdes} say? Tell Mom.');
  E('h.pick1', 'School is fine, on crutches. But three days’ rest, ice every two hours, no football for two weeks, and he has to use the crutches.');
  E('h.pick2', 'No school for two weeks, but he can play on Saturday.');
  E('h.pick3', 'He needs a cast, and ice once a day.');
  E('think.pickNo', 'Not quite. She said: «{L:doctor.ask.r}»');
  E('h.mom8', 'No football for two weeks? He’s going to love that.');
  E('h.ollie5', 'TWO WEEKS?! The final is on SATURDAY.');
  E('h.mom9', '«{muletas}». Crutches. I’m writing that one down.');
  // Noa, and the remedies the whole waiting room shouts at her
  T('noa.h1', 'Ollie! I came as soon as I heard… achoo!', '¡Ollie! Vine en cuanto supe… ¡achís!');
  T('noa.h2', 'Sorry… achoo! I’ve been sneezing all day…', 'Perdón… ¡achís! Llevo todo el día estornudando…');
  T('rem.1', 'Have some tea with honey!', '¡Tómate un té con miel!'); T('rem.2', 'Put on a scarf!', '¡Ponte una bufanda!'); T('rem.3', 'Eat garlic!', '¡Come ajo!'); T('rem.4', 'Chicken soup!', '¡Caldo de pollo!');
  T('cura.1', 'TAKE THIS! NO, THIS! DO WHAT I SAY! NOBODY ASKS WHAT’S WRONG!', '¡TÓMATE ESTO! ¡NO, ESTO! ¡HAZ LO QUE TE DIGO! ¡NADIE PREGUNTA QUÉ TE PASA!');
  E('think.cura', 'It only knows orders, and orders bounce off it. Advice gets through: {adviceEx}.');
  // (in the fight: mer_boss.js)
  T('cura.bounce', 'ORDERS? I’M MADE OF ORDERS!', '¿ÓRDENES? ¡YO ESTOY HECHO DE ÓRDENES!');
  T('cura.ouch', 'Hmm… good advice…', 'Mmm… buen consejo…');
  T('cura.hoarse', 'Cough, cough… my… my throat hurts… from so much shouting…', '¡Cof, cof! Me… me duele la garganta… de tanto gritar…');
  T('cura.hoarse2', 'And I can’t sleep… with all this noise…', 'Y no puedo dormir… con tanto ruido…');
  T('cura.better', 'Thank you… I feel… a little better…', 'Gracias… ya me siento… un poco mejor…');
  T('cura.calm', 'Thank you. Nobody had ever asked me what was wrong…', 'Gracias. Nadie me había preguntado qué me pasaba…');
  T('cura.huh', 'And what does that have to do with my throat…?', '¿Y eso qué tiene que ver con mi garganta…?');
  E('cura.tip', 'Orders bounce off it: give it advice. {adviceEx}{advMood} lands ×2.');
  E('cura.tip2', 'It’s hoarse. Tell it what to do for its throat, as advice: {adviceEx}.');
  E('cura.tip3', 'It can’t sleep. Advice again: {adviceExB}.');
  T('val.2', 'The noise isn’t contagious. What spreads is stress: when everyone shouts, we all shout louder. I recommend that you speak more slowly and listen to each other.', 'El ruido no es contagioso. Lo que se contagia es el estrés: cuando todos gritan, todos gritamos más. Les recomiendo que hablen más despacio y que se escuchen.');
  T('hor.thanks', 'Thank you. At last you can hear the names.', 'Gracias. Por fin se oyen los nombres.');
  E('think.pharm', '{noa}’s still sneezing. The pharmacy is across the plaza.');
  // the pharmacy, Noa
  T('noa.h3', 'An allergy? That never happened to me in Alba… What do you recommend?', '¿Alergia? En Alba nunca me pasó esto… ¿Tú qué me recomiendas?');
  E('h.mom10', 'Let’s get this patient home.');
  // home: Ollie and Saturday's final
  E('h.ollie6', 'So. Saturday’s the final. I’m playing.');
  E('h.mom11', 'The doctor said two weeks!');
  E('h.ollie7', 'Fine. Convince me. In {langName}. If you can win an argument in {langName}, I’ll listen.');
  E('h.ollie8', 'Coach Ollie. It’s got a ring to it.');
  E('h.mom12', 'Twelve years, and today was the first time I understood a doctor here. Thank you.');
  E('h.dad1', 'I’m home! What did I miss? …Why does Ollie have crutches?');
  E('h.ollie9', 'Long story. I’m a coach now.');
  E('h.morning', 'The next morning, Dad was reading the paper at breakfast. He wasn’t smiling.');
  // the newspaper (whole English at home)
  E('p.dad1', 'Huh. Front page of {paper}: «A doctor says the noise is contagious», at {hosp}.');
  E('p.mom1', 'That’s not what she said! She said the noise ISN’T contagious. I heard every word, through you.');
  E('p.noa1', 'And it didn’t start at the university! We’ve been measuring the noise for {ibarra}’s class all week. I have the data.');
  E('p.ollie1', 'Go make them fix it. Take {noa}. I’ll be here, coaching my foot.');
  E('p.you', '{paper}’s newsroom is on line 2: {prensa}. Let’s go.');
  // the newsroom
  T('nc.1', 'Who’s got the headline?', '¿Quién tiene el titular?'); T('nc.2', 'Somebody told me that somebody saw…!', '¡Me dijeron que alguien vio…!'); T('nc.3', 'The noon deadline!', '¡Cierre a mediodía!');
  T('nc.4', 'Where’s my coffee?', '¿Dónde está mi café?'); T('nc.5', 'Pass it on, pass it on!', '¡Pásalo, pásalo!'); T('nc.6', 'They say that they say…!', '¡Dicen que dicen…!');
  T('noa.p1', 'What a racket! Is this where they make the newspaper?', '¡Qué escándalo! ¿Aquí hacen el periódico?');
  E('think.redac', 'The newsroom is full of {dins}… and gossip folded into paper. Say it another way.');
  T('ait.hi', '{noa}? You’re in my lab class, right? I’m an intern here.', '¿Noa? Vas en mi clase de laboratorio, ¿no? Hago prácticas aquí.');
  T('noa.p2', 'Aitana! Did you write the article about the hospital?', '¡Aitana! ¿Tú escribiste la nota del hospital?');
  T('ait.2', 'Yes… a man in the waiting room told me. Why?', 'Sí… Me lo contó un señor en la sala de espera. ¿Por qué?');
  T('sol.1', 'A correction? And who are you? And the young lady?', '¿Una corrección? ¿Y usted quién es? ¿Y la señorita?');
  T('noa.p3', 'I’m… a first-year student… I have data…', 'Soy… estudiante de primer año… tengo datos…');
  T('sol.2', 'A first-year student. I need sources, not opinions.', 'Una estudiante de primer año. Necesito fuentes, no opiniones.');
  E('think.solis', '{noa} has the facts, and nobody here listens to her yet. Open the door: say what’s a fact and what isn’t.');
  T('tel.1', 'THEY SAY THAT THEY SAID THAT SHE SAID! NOBODY KNOWS WHO! PASS IT ON, PASS IT ON!', '¡DICEN QUE DIJERON QUE DIJO! ¡NADIE SABE QUIÉN! ¡PÁSALO, PÁSALO!');
  E('think.tel', 'It garbles whatever you say straight to it. Pass the order on through someone: {msgEx}.');
  T('tel.garble', 'WHAT? SALSA? SALUTE? SALAD?', '¿QUÉ? ¿SALSA? ¿SALUDA? ¿SALADO?');
  T('tel.ouch', 'That… came through loud and clear…', 'Eso… se oyó clarito…');
  T('tel.r1', 'THEY SAY THE NOISE IS CONTAGIOUS!', '¡DICEN QUE EL RUIDO ES CONTAGIOSO!');
  T('tel.r2', 'THEY SAY THE NOISE STARTED IN MARCH!', '¡DICEN QUE EL RUIDO EMPEZÓ EN MARZO!');
  T('tel.better', 'So… that one’s true… or not…', 'Entonces… eso es cierto… o no…');
  T('tel.wrong', 'THAT’S WHAT I SAID! PASS IT ON!', '¡ESO DIJE YO! ¡PÁSALO!');
  T('tel.calm', 'At last… someone who checks before passing it on…', 'Por fin… alguien que revisa antes de pasarlo…');
  E('tel.tip', 'Direct orders get garbled. Pass them on: {msgEx}{msgMood} lands ×2.');
  E('tel.tip1', 'True or not? Check {noa}’s data, then say it: {factEx} or {doubtEx}.');
  T('sol.3', 'Quick: the correction for the noon edition. Three things: what the doctor said, one fact, and one rumor that isn’t true.', 'Rápido: la corrección para la edición de mediodía. Tres cosas: lo que dijo la doctora, un hecho y un rumor que no es cierto.');
  T('sol.4', 'It’s going in. And, Miss {noa}: the science section needs someone who measures before giving an opinion. Interested?', 'Se publica. Y, señorita Noa: la sección de ciencia necesita a alguien que mida antes de opinar. ¿Le interesa?');
  T('noa.p4', 'Me? …Yes! Yes, I’m interested.', '¿Yo? …¡Sí! Sí me interesa.');
  T('noa.p5', 'In Alba, I spoke for you. Here you opened the door for me… and today I spoke for myself.', 'En Alba, yo hablaba por ti. Aquí me abriste la puerta… y hoy hablé yo.');
  E('w.write.title', 'The correction · {paper}, noon edition');
  // home: the noon edition (whole English)
  E('r.dad', '«{L:w.write.head}.» Our kid fixed the newspaper.');
  E('r.ollie', '{noa}’s got a column? {noa}, you’re famous. Can I be in your next article?');
  E('r.mom', '{noa}, your name is in the paper. The city’s paper.');
  E('r.noa', '…The rooftops, though. Why is it loudest around the rooftops?');
  E('think.more2', 'The rooftops of the old center… {mimo} is staring out the window.');
  // the side quests
  T('cir.chat', 'Rest, water, and patience: the best medicine there is. And don’t believe everything people shout in waiting rooms.', 'Reposo, agua y paciencia: la mejor medicina que hay. Y no se crean todo lo que se grita en las salas de espera.');
  T('fau.hi', 'I never get sick. Achoo! …It’s the dust.', 'Yo nunca me enfermo. ¡Achís! …Es el polvo.');
  T('fau.chat', 'The doctor says it’s just a cold. Rest and fluids… she sounded just like you.', 'La doctora dice que es un resfriado. Reposo y líquidos… habló igualito que usted.');
  T('san.hi', 'Do you like my drawing? It’s the rooftops at night.', '¿Te gusta mi dibujo? Son las azoteas de noche.');
  T('san.2', 'On the rooftops there’s a voice that repeats everything people say. My grandma says it’s a ghost. What do you think?', 'En las azoteas hay una voz que repite todo lo que dice la gente. Mi abuela dice que es un fantasma. ¿Tú qué crees?');
  T('san.chat', 'I’m drawing another one. This time the voice gets a friend.', 'Estoy haciendo otro dibujo. Esta vez la voz tiene un amigo.');
  E('think.santi', '{mimo} won’t stop staring at the drawing.');
  T('hor.rec', 'Do you speak English? Some patients from the international school and the offices don’t speak {langName}. Could you help us at reception for a while?', '¿Usted habla inglés? Algunos pacientes de la escuela internacional y de las oficinas no hablan español. ¿Nos podría ayudar un rato en la recepción?');
  T('hor.rec2', 'Thank you! Today nobody left without being understood.', '¡Gracias! Hoy nadie se fue sin que lo entendieran.');
  T('hor.recNo', 'No more patients who need you right now. Thank you!', 'Por ahora no hay más pacientes que lo necesiten. ¡Gracias!');
  T('sol.cor', 'Do you want to write for {paper}? I have a story for you: go out, ask, and write it up.', '¿Quiere escribir para El Mediodía? Tengo una nota para usted: salga, pregunte y escríbala.');
  T('sol.corDone', 'Good piece. It goes in tomorrow.', 'Buena nota. Sale mañana.');
  T('sol.corNo', 'That’s all the news for today. Come back tomorrow.', 'Por hoy ya tenemos todas las noticias. Vuelva mañana.');
  T('lis.hi', 'Your paper says I hate dogs! I said I’m afraid of BIG dogs. That’s very different!', '¡Su periódico dice que yo odio a los perros! Yo dije que les tengo miedo a los perros grandes. ¡Es muy diferente!');
  T('lis.chat', 'Small dogs are fine. Big ones… we keep a respectful distance.', 'Los perros chiquitos están bien. Los grandes… nos tenemos respeto.');
  T('car.hi', 'Extra, extra! They say they’re getting rid of the tram! They say the sea is going to dry up!', '¡Extra, extra! ¡Dicen que van a quitar el tranvía! ¡Dicen que el mar se va a secar!');
  T('car.chat', 'Today’s paper! Facts only. Well… mostly.', '¡El periódico del día! Puros hechos. Bueno… casi.');
  // the correction for the noon edition (mer_prensa.js: the reporter job's writing view) and the corresponsal's shifts
  T('w.write.head', 'Correction', 'Fe de erratas');
  T('art.board', 'Yesterday’s article: «THE NOISE IS CONTAGIOUS», SAYS A DOCTOR. What she said: «The noise isn’t contagious. What spreads is stress.» {noa}’s data: since March; loudest around the rooftops downtown; no “contagion”.', 'La nota de ayer: «¡EL RUIDO ES CONTAGIOSO!», DICE UNA MÉDICA. Lo que dijo: «El ruido no es contagioso. Lo que se contagia es el estrés.» Los datos de Noa: desde marzo; más fuerte alrededor de las azoteas del centro; ningún «contagio».');
  E('art.goal', 'Write the correction for the noon edition (30–130 words): what the doctor said, one fact, one rumor that isn’t true.');
  // (the English names each language's own structure: {saidEx}, {factEx}…)
  T('art.said.t', 'What the doctor said, reported{saidHow} ({saidEx}).', 'Lo que dijo la doctora, en estilo indirecto («dijo que…»).');
  T('art.fact.t', 'One fact from {noa}’s data ({factEx}{factMood}).', 'Un hecho de los datos de Noa («es cierto que…»).');
  T('art.rumor.t', 'One rumor that isn’t true ({notTrueEx}{doubtMood}).', 'Un rumor que no es cierto («no es cierto que…»).');
  T('art.s1', 'The doctor said that ___', 'La doctora dijo que ___'); T('art.s2', 'It’s true that ___', 'Es cierto que ___'); T('art.s3', 'It’s not true that ___', 'No es cierto que ___');
  T('art.model', 'Correction. Yesterday we published that a doctor said the noise is contagious. That’s not so: {valdes} said that the noise wasn’t contagious and that what spread was stress. It’s true that the noise started in March, according to measurements by the Faculty of Science. It’s not true that the noise comes from the university.',
    'Fe de erratas. Ayer publicamos que una médica dijo que el ruido es contagioso. No es así: la doctora Valdés dijo que el ruido no era contagioso y que lo que se contagiaba era el estrés. Es cierto que el ruido empezó en marzo, según las mediciones de la Facultad de Ciencias. No es cierto que el ruido venga de la universidad.');
  T('art.title', 'Correction: the noise is not contagious', 'Fe de erratas: el ruido no es contagioso');
  E('think.fix', 'The correction has to make the noon edition. {solis} is waiting in her office.');
  E('cor.goal', 'Write the story for {paper} ({min}–{max} words).');
  T('cor.what', 'This week in Meridiana, ___.', 'Esta semana en Meridiana, ___.');
  w('art.said', 'es', { lemmas: ['decir', 'doctora', 'contagioso', 'contagiar', 'estrés'] }); w('art.fact', 'es', { lemmas: ['marzo', 'cierto', 'azotea', 'medición', 'dato', 'empezar'] }); w('art.rumor', 'es', { lemmas: ['cierto', 'creer', 'universidad', 'contagioso', 'venir', 'rumor'] });
  // the LIFE content Meridiana brings (mer_prensa.js merges it into LIFE's): the hospital's reception (the visitors' desk's cases, Horacio
  // answers), and three stories for «El Mediodía» (the reporter job's shifts)
  const L1 = (t, en) => [t, en];
  const LOOK = k => (CAST[k] || {}).look || {};
  const LIFEX = { es: {
    to: { nurse: { name: 'Horacio', look: LOOK('horacio'), place: L1('la recepción del hospital', 'the hospital’s reception') } },
    cases: {
      'mer.fever': { needs: [['fiebre'], ['garganta'], ['médico', 'doctor', 'doctora', 'hoy', 'consulta']], starter: L1('Buenas tardes. Tiene fiebre ___', 'Good afternoon. They have a fever ___'),
        model: L1('Buenas tardes. Tiene fiebre y le duele mucho la garganta. Empezó anoche. ¿Podría ver a un médico hoy?', 'Good afternoon. They have a fever and their throat really hurts. It started last night. Could they see a doctor today?'),
        answer: L1('Sí, claro. Que saque un número: en media hora, más o menos, pasa con un médico. Mientras, que tome un poco de agua.', 'Yes, of course. Take a number: in about half an hour, a doctor will see them. Meanwhile, they should drink some water.') },
      'mer.sting': { needs: [['abeja', 'picar', 'picadura'], ['hinchar', 'hinchado', 'inflamado', 'grande']], starter: L1('Disculpe, le picó ___', 'Excuse me, ___ stung them'),
        model: L1('Disculpe, le picó una abeja en el jardín y está un poco hinchado. ¿Es grave?', 'Excuse me, a bee stung them in the garden and it’s a little swollen. Is it serious?'),
        answer: L1('Es normal. Que se ponga hielo diez minutos. Si se hincha mucho más, que regrese enseguida.', 'It’s normal. Ice for ten minutes. If it swells a lot more, come back right away.') },
      'mer.form': { needs: [['formulario', 'papel', 'firmar'], ['revisión', 'chequeo', 'médico'], ['campamento', 'verano']], starter: L1('Su hija necesita ___', 'Her daughter needs ___'),
        model: L1('Su hija necesita que un médico firme un formulario de chequeo para el campamento de verano. ¿A dónde tiene que ir?', 'Her daughter needs a doctor to sign a check-up form for summer camp. Where does she have to go?'),
        answer: L1('A la ventanilla dos, el martes o el jueves por la mañana, con la cartilla de vacunación de la niña.', 'To window two, on Tuesday or Thursday morning, with the girl’s vaccination card.') },
      'mer.cough': { needs: [['tos', 'toser'], ['semana'], ['médico', 'doctor', 'doctora', 'hoy']], starter: L1('Disculpe la molestia, pero ___. ¿Sería posible ___?', 'Sorry to bother you, but ___. Would it be possible ___?'),
        model: L1('Disculpe la molestia, pero su nieto tose todas las noches desde hace una semana y ella está preocupada. ¿Sería posible que lo viera un médico hoy?', 'Sorry to bother you, but her grandson has been coughing every night for a week and she’s worried. Would it be possible for a doctor to see him today?'),
        answer: L1('Claro que sí: la pediatra lo puede ver a las cinco. Que no se preocupe, es muy común.', 'Of course: the children’s doctor can see him at five. Tell her not to worry, it’s very common.') },
    },
    stories: {
      'mer.tram100': { title: L1('Cien años de tranvía', 'A hundred years of the tram'), lemmas: ['tranvía', 'año', 'cien', 'línea', 'vagón', 'viajar', 'escuela', 'ventana', 'nuevo'],
        people: [{ name: 'Doña Cuca', look: { skin: '#d9a87e', hair: '#d8d2c8', hairdo: 'bun', dress: '#c9443a', apron: '#f2e2c4', glasses: true }, role: L1('la de la tienda de la esquina', 'the corner store’s owner') }, { name: 'Ollie', look: LOOK('ollie'), role: L1('un pasajero de once años', 'a passenger, eleven') }],
        q: [{ greet: L1('¿El Mediodía? ¡Ay, qué emoción! Pregunte, pregunte.', 'El Mediodía? Oh, how exciting! Ask away.'), model: L1('¿Cómo era el tranvía cuando usted era niña?', 'What was the tram like when you were a girl?'), answer: [L1('Viajo en la línea dos desde que era niña.', 'I’ve ridden line two since I was a girl.'), L1('Y los vagones nuevos van a tener ventanas más grandes, ¡qué maravilla!', 'And the new cars will have bigger windows, how wonderful!')] },
          { greet: L1('¿Una entrevista? ¡No manches, qué padre!', 'An interview? No way, how cool!'), model: L1('¿Por qué te gusta el tranvía?', 'Why do you like the tram?'), answer: [L1('Voy a la escuela en tranvía, ¡hasta con muletas!', 'I take the tram to school, even on crutches!'), L1('Y los conductores me saludan.', 'And the drivers wave at me.')] }],
        model: L1('Esta semana, el tranvía de Meridiana cumple cien años, y la línea dos va a estrenar dos vagones nuevos. Doña Cuca, de la tienda de la esquina, nos contó que viaja en la línea dos desde que era niña y que los vagones nuevos van a tener ventanas más grandes. Ollie, de once años, nos dijo que va a la escuela en tranvía, hasta con muletas. El domingo habrá una fiesta en la estación.', 'This week, Meridiana’s tram turns one hundred, and line two will debut two new cars. Doña Cuca, from the corner store, told us she has ridden line two since she was a girl and that the new cars will have bigger windows. Ollie, eleven, told us he takes the tram to school, even on crutches. On Sunday there will be a party at the station.') },
      'mer.choir': { title: L1('Nace el coro de la universidad', 'The university choir is born'), lemmas: ['coro', 'cantar', 'concierto', 'teatro', 'viernes', 'universidad', 'audición', 'canción'],
        people: [{ name: 'Prof. Ibarra', look: LOOK('ibarra'), role: L1('el profesor que organiza el coro', 'the professor who runs the choir') }, { name: 'Iván', look: LOOK('ivan'), role: L1('un estudiante de primer año', 'a first-year student') }],
        q: [{ greet: L1('Buenas tardes. ¿Para El Mediodía? Con gusto.', 'Good afternoon. For El Mediodía? Gladly.'), model: L1('¿Cuándo es el primer concierto del coro?', 'When is the choir’s first concert?'), answer: [L1('El viernes cantamos por primera vez, en el teatro al aire libre.', 'On Friday we sing for the first time, in the open-air theater.'), L1('Puede venir quien quiera. ¡Y escuchar!', 'Anyone can come. And listen!')] },
          { greet: L1('¿Yo? ¿En el periódico? ¡Órale!', 'Me? In the paper? Whoa!'), model: L1('¿Cómo te fue en la audición?', 'How did your audition go?'), answer: [L1('Pasé la audición el jueves.', 'I passed the audition on Thursday.'), L1('Estoy nervioso, pero muy contento.', 'I’m nervous, but really happy.')] }],
        model: L1('La Universidad de Meridiana tiene coro por primera vez. El profesor Ibarra nos explicó que el primer concierto es el viernes en el teatro al aire libre y que puede venir quien quiera. Iván, un estudiante de primer año, nos contó que pasó la audición el jueves y que está nervioso, pero muy contento. Después del concierto, el coro va a buscar más voces.', 'The University of Meridiana has a choir for the first time. Professor Ibarra explained that the first concert is on Friday in the open-air theater and that anyone can come. Iván, a first-year student, told us he passed the audition on Thursday and that he’s nervous, but very happy. After the concert, the choir will look for more voices.') },
      'mer.mango': { title: L1('La fiesta del mango', 'The mango festival'), lemmas: ['mango', 'fiesta', 'festival', 'mercado', 'domingo', 'jugo', 'concurso', 'probar'],
        people: [{ name: 'Lupita', look: LOOK('lupita'), role: L1('la de la frutería', 'the fruit seller') }, { name: 'Don Ramón', look: LOOK('ramon'), role: L1('el de los aparatos', 'the appliance seller') }],
        q: [{ greet: L1('¡Pásele! ¿Una entrevista? ¡Con mucho gusto!', 'Come on in! An interview? With pleasure!'), model: L1('¿Qué va a haber en la fiesta del mango?', 'What will there be at the mango festival?'), answer: [L1('El domingo hay fiesta del mango en el mercado, con degustación gratis.', 'On Sunday there’s a mango festival at the market, with free tastings.'), L1('Y un concurso del mejor jugo de mango.', 'And a contest for the best mango juice.')] },
          { greet: L1('¡Buenos días! Pregunte lo que quiera.', 'Good morning! Ask whatever you like.'), model: L1('¿Cómo va a participar usted en la fiesta del mango?', 'How are you going to take part in the mango festival?'), answer: [L1('Voy a prestar licuadoras para el concurso.', 'I’m going to lend blenders for the contest.'), L1('Y soy uno de los jueces, ¡qué responsabilidad!', 'And I’m one of the judges, what a responsibility!')] }],
        model: L1('El domingo, el Mercado del Puerto celebra la fiesta del mango. Lupita nos contó que habrá degustación gratis y un concurso del mejor jugo de mango. Don Ramón nos dijo que va a prestar licuadoras para el concurso y que es uno de los jueces. La fiesta empieza a las diez de la mañana.', 'On Sunday, the Harbor Market celebrates the mango festival. Lupita told us there will be free tastings and a contest for the best mango juice. Don Ramón told us he’ll lend blenders for the contest and that he’s one of the judges. The festival starts at ten in the morning.') },
    },
  } };
  // the bosses' questions, answered right (mer_boss.js shows them in the rung box)
  T('cura.m1', 'I recommend that you stop shouting and drink some warm water.', 'Te recomiendo que no grites y que bebas agua tibia.');
  T('cura.m2', 'It’s important that you sleep somewhere quiet.', 'Es importante que duermas en un lugar tranquilo.');
  T('tel.m1', 'It’s not true that the noise is contagious.', 'No es cierto que el ruido sea contagioso.');
  T('tel.m2', 'It’s true that the noise started in March.', 'Es cierto que el ruido empezó en marzo.');
  // the rumors' words (an answer about the Teléfono's rumor has to name it) and a negation's words; the answers' tests
  const BOSS = { es: { r1: ['contagioso', 'contagiar', 'contagio'], r2: ['marzo', 'empezar', 'primavera'], neg: /\b(no|nunca|tampoco|jamás|jamas)\b/i } };
  const BOSSTESTS = { es: [['din_cura', 'throat', 'Te recomiendo que no grites y que bebas agua tibia.', 'S'], ['din_cura', 'throat', 'Deberías beber agua tibia.', 'B'], ['din_cura', 'throat', 'Te recomiendo que bebes agua.', 'B'],
    ['din_tel', 'r1', 'No es cierto que el ruido sea contagioso.', 'S'], ['din_tel', 'r1', 'El ruido no es contagioso.', 'B'], ['din_tel', 'r1', 'Es cierto que el ruido es contagioso.', 'C'], ['din_tel', 'r1', 'No creo que el ruido es contagioso.', 'B'],
    ['din_tel', 'r2', 'Es cierto que el ruido empezó en marzo.', 'S'], ['din_tel', 'r2', 'El ruido empezó en marzo.', 'B'], ['din_tel', 'r2', 'No es cierto que el ruido empezara en marzo.', 'C']] };
  // the noise's two new creatures, in a fight (mer_noise.js): a sneeze's shout (CJK.md notation for zh / ja), the tips the first time
  const DIN_SNEEZE = { es: '¡ACHÍS!', pt: 'ATCHIM!', de: 'HATSCHI!', zh: '[阿嚏|ā tì] ！', ja: 'ハクション ！' };
  E('din.swapTip', 'A sneeze blew two of them into each other’s places: look again before you say where one is.');
  E('din.chisTip', 'The gossip changed its color: look again before you name it.');
  // the tram's two new stops
  T('tram.ann.hosp', 'Next stop: {hosp}. Please let patients board first.', 'Próxima parada: Hospital del Mirador. Por favor, dejen subir primero a los pacientes.');
  T('tram.ann.prensa', 'Next stop: {prensa}. Today’s paper at the newsstand.', 'Próxima parada: Plaza de la Imprenta. El periódico del día, en el kiosko.');
  // ------------------------------------------------------------ the tasks: TALK scenes
  // triage (formal): what happened, the symptoms, then Ollie's slang said formally
  S('triage', { who: 'horacio', reg: 'formal', band: 4, turns: [
    { id: 'what', goal: 'Tell him what happened to your little brother: he twisted his ankle playing football.', react: [R('r')] },
    { id: 'sym', goal: 'Say how it feels: it hurts a lot, it’s swollen, he can’t put his foot down, and since when.', react: [R('r')] },
    { id: 'ollie', goal: 'Ollie said it in slang. Tell the nurse what he means, formally ({saysEx}).', need: ['report'], react: [R('r')] }] });
  T('triage.what.a', 'Good afternoon. Emergency reception. What happened to the patient?', 'Buenas tardes. Recepción de urgencias. ¿Qué le pasó al paciente?');
  T('triage.what.s', 'My brother ___', 'Mi hermano se ___');
  T('triage.what.e', 'He twisted his ankle playing football.', 'Se torció el tobillo jugando fútbol.');
  T('triage.what.m', 'Good afternoon. My brother twisted his ankle playing football in the plaza.', 'Buenas tardes. Mi hermano se torció el tobillo jugando fútbol en la plaza.');
  T('triage.what.r', 'I see. And how does it feel? Can he walk?', 'Ya veo. ¿Y cómo lo siente? ¿Puede caminar?');
  T('triage.sym.a', 'How does it feel? Can he walk? Since when?', '¿Cómo lo siente? ¿Puede caminar? ¿Desde cuándo?');
  T('triage.sym.s', 'It hurts ___', 'Le duele ___');
  T('triage.sym.e', 'It hurts a lot and he can’t walk.', 'Le duele mucho y no puede caminar.');
  T('triage.sym.m', 'It’s been hurting for an hour. It’s swollen, and he can’t put his foot down.', 'Le duele desde hace una hora. Está hinchado y no puede apoyar el pie.');
  T('triage.sym.r', 'Very well, I’m writing it down.', 'Muy bien, lo anoto.');
  T('triage.ollie.a', 'Could you say it another way?', '¿Me lo puede decir de otra forma?');
  T('triage.ollie.s', 'He says that ___', 'Dice que ___');
  T('triage.ollie.e', 'He says it hurts a lot.', 'Dice que le duele mucho.');
  T('triage.ollie.m', 'He says it hurts very much.', 'Dice que le duele muchísimo.');
  T('triage.ollie.r', 'Ah, now I understand! Thank you. Here’s your triage slip.', '¡Ah, ya entiendo! Gracias. Aquí tiene su ficha de triaje.');
  // the doctor (formal): Mom's questions
  S('doctor', { who: 'valdes', reg: 'formal', band: 4, turns: [
    { id: 'ask', goal: 'Ask the doctor Mom’s questions, formally: can Ollie go to school tomorrow, and can he play in Saturday’s match?', react: [R('r')] }] });
  T('doctor.ask.a', 'Do you have any questions?', '¿Tienen alguna pregunta?');
  T('doctor.ask.s', 'Yes. My mom is asking whether ___', 'Sí. Mi mamá pregunta si ___');
  T('doctor.ask.e', 'Can he go to school tomorrow?', '¿Puede ir a la escuela mañana?');
  T('doctor.ask.m', 'Yes, doctor. My mom is asking whether he can go to school tomorrow and whether he can play in Saturday’s match.', 'Sí, doctora. Mi mamá pregunta si puede ir a la escuela mañana y si puede jugar el partido del sábado.');
  T('doctor.ask.r', 'To school, yes, on crutches. But I recommend that he rest for three days, that he ice it every two hours and that he not play football for two weeks. It’s important that he use the crutches.', 'A la escuela, sí, con muletas. Pero le recomiendo que descanse tres días, que se ponga hielo cada dos horas y que no juegue fútbol en dos semanas. Es importante que use las muletas.');
  // the pharmacy (formal): Noa's symptoms
  S('pharm', { who: 'cirilo', reg: 'formal', band: 4, turns: [
    { id: 'sym', goal: 'Tell him {noa}’s symptoms: she sneezes all day, her eyes itch, and it started when she came to the city.', react: [R('r')] }] });
  T('pharm.sym.a', 'Good afternoon, young people! How can I help you?', '¡Buenas tardes, jóvenes! ¿En qué les puedo servir?');
  T('pharm.sym.s', 'My friend ___', 'Mi amiga ___');
  T('pharm.sym.e', 'My friend sneezes all day and her eyes itch.', 'Mi amiga estornuda todo el día y le pican los ojos.');
  T('pharm.sym.m', 'Good afternoon. My friend sneezes all day and her eyes itch. It started when she came to the city.', 'Buenas tardes. Mi amiga estornuda todo el día y le pican los ojos. Empezó cuando llegó a la ciudad.');
  T('pharm.sym.r', 'That sounds like a pollen allergy. This year the rooftop gardens downtown bloomed early. Here: one tablet a day, before bed.', 'Eso suena a alergia al polen. Este año las azoteas del centro florecieron antes de tiempo. Tenga: una pastilla al día, antes de dormir.');
  // Noa (casual): your advice
  S('noaAdv', { who: 'noa', reg: 'casual', band: 4, turns: [
    { id: 'adv', goal: 'Give {noa} two pieces of advice ({adviceEx}{advMood}): something to do, and something not to do.', need: ['advice'], react: [R('r')] }] });
  T('noaAdv.adv.a', 'What do you recommend?', '¿Tú qué me recomiendas?');
  T('noaAdv.adv.s', 'I recommend that you ___', 'Te recomiendo que ___');
  T('noaAdv.adv.e', 'I recommend that you take the tablet before bed.', 'Te recomiendo que tomes la pastilla antes de dormir.');
  T('noaAdv.adv.m', 'I recommend that you take the tablet before bed, and it’s better if you don’t open the window at night.', 'Te recomiendo que tomes la pastilla antes de dormir, y es mejor que no abras la ventana por la noche.');
  T('noaAdv.adv.r', 'Thanks! In Alba, you asked me for help with everything. Now I’m the one who doesn’t know anything about the city.', '¡Gracias! En Alba tú me pedías ayuda con todo. Ahora yo soy la que no sabe nada de la ciudad.');
  // Ollie (casual): Saturday's final
  S('ollieAdv', { who: 'ollie', reg: 'casual', band: 4, turns: [
    { id: 'play', goal: 'Ollie wants to play Saturday’s final. Advise him not to ({adviceEx}{advMood}).', need: ['advice'], react: [R('r')] },
    { id: 'deal', goal: 'Give him another piece of advice: what he can do on Saturday instead ({adviceExB}{advMood}).', need: ['advice'], react: [R('r')] }] });
  T('ollieAdv.play.a', 'I’m playing on Saturday no matter what! It’s the final!', '¡El sábado juego sí o sí! ¡Es la final!');
  T('ollieAdv.play.s', 'I recommend that you don’t ___', 'Te recomiendo que no ___');
  T('ollieAdv.play.e', 'It’s better if you don’t play on Saturday.', 'Es mejor que no juegues el sábado.');
  T('ollieAdv.play.m', 'I recommend that you don’t play on Saturday. It’s better if you rest, so your ankle heals.', 'Te recomiendo que no juegues el sábado. Es mejor que descanses, para que se cure el tobillo.');
  T('ollieAdv.play.r', 'Ugh… what if I just play for a bit?', 'Ash… ¿Y si nomás juego un ratito?');
  T('ollieAdv.deal.a', 'Five minutes! Come on!', '¡Cinco minutitos! ¡Ándale!');
  T('ollieAdv.deal.s', 'It’s important that you ___', 'Es importante que ___');
  T('ollieAdv.deal.e', 'It’s important that you listen to the doctor.', 'Es importante que le hagas caso a la doctora.');
  T('ollieAdv.deal.m', 'It’s important that you listen to the doctor. I suggest you go to the match and help the coach from the bench.', 'Es importante que le hagas caso a la doctora. Te sugiero que vayas al partido y que ayudes al entrenador desde la banca.');
  T('ollieAdv.deal.r', '…Okay, okay. But I’m going to be the coach. And you’re coming to watch me, deal?', '…Okey, okey. Pero voy a ser el entrenador. Y tú vas a ir a verme, ¿eh?');
  // Aitana (casual): what the doctor really said
  S('aitana', { who: 'aitana', reg: 'casual', band: 4, turns: [
    { id: 'said', goal: 'Tell {aitana} what {valdes} really said yesterday, in reported speech{saidHow} ({saidEx}).', need: ['said'], react: [R('r')] }] });
  T('aitana.said.a', 'He told me the doctor had said the noise is contagious. Wasn’t that it?', 'Me dijo que la doctora había dicho que el ruido se contagia. ¿No fue así?');
  T('aitana.said.s', 'No. The doctor said that ___', 'No. La doctora dijo que ___');
  T('aitana.said.e', 'The doctor said that the noise wasn’t contagious.', 'La doctora dijo que el ruido no era contagioso.');
  T('aitana.said.m', 'No. The doctor said that the noise wasn’t contagious, and that what spread was stress.', 'No. La doctora dijo que el ruido no era contagioso y que lo que se contagiaba era el estrés.');
  T('aitana.said.r', 'Oops… then I got it wrong. But the boss only prints corrections with facts, not opinions.', 'Uy… entonces me equivoqué. Pero la jefa solo publica correcciones con datos, no con opiniones.');
  // Lic. Solís (formal): fact, then doubt
  S('solis', { who: 'solis', reg: 'formal', band: 4, turns: [
    { id: 'fact', goal: 'Tell her two facts from {noa}’s data, as facts ({factEx}{factMood}).', need: ['fact'], react: [R('r')] },
    { id: 'doubt', goal: 'Tell her what you don’t believe in the article ({doubtEx}{doubtMood}).', need: ['doubt'], react: [R('r')] }] });
  T('solis.fact.a', 'Let’s see. What’s a fact here?', 'A ver. ¿Qué es un hecho aquí?');
  T('solis.fact.s', 'It’s true that ___', 'Es cierto que ___');
  T('solis.fact.e', 'It’s true that the noise started in March.', 'Es cierto que el ruido empezó en marzo.');
  T('solis.fact.m', 'It’s true that the noise started in March, and it’s clear that it’s loudest around the rooftops downtown.', 'Es cierto que el ruido empezó en marzo, y está claro que es más fuerte alrededor de las azoteas del centro.');
  T('solis.fact.r', 'Hmm. Measurements from the faculty. And the contagion?', 'Mmm. Mediciones de la facultad. ¿Y lo del contagio?');
  T('solis.doubt.a', 'And the contagion? And the university?', '¿Y lo del contagio? ¿Y lo de la universidad?');
  T('solis.doubt.s', 'I don’t think that ___', 'No creo que ___');
  T('solis.doubt.e', 'I don’t think the noise is contagious.', 'No creo que el ruido sea contagioso.');
  T('solis.doubt.m', 'It’s not true that the noise is contagious, and I don’t think it comes from the university.', 'No es cierto que el ruido sea contagioso, y no creo que venga de la universidad.');
  T('solis.doubt.r', 'Those are facts, not rumors. Fine: we’ll print the correction… if it makes the noon edition.', 'Eso son datos, no rumores. Bien: publicamos la corrección… si llega a la edición de mediodía.');
  // the side quests' scenes
  S('fau', { who: 'faustino', reg: 'formal', band: 4, turns: [
    { id: 'adv', goal: 'Convince {faustino}, formally, to see a doctor ({adviceExU}, with «{usted}»).', need: ['advice'], react: [R('r')] }] });
  T('fau.adv.a', 'Doctors? Bah! I only came to keep my wife company. Cough, cough.', '¿Médicos? ¡Bah! Yo solo vine a acompañar a mi esposa. ¡Cof, cof!');
  T('fau.adv.s', '{faustino}, I recommend that ___', 'Don Faustino, le recomiendo que ___');
  T('fau.adv.e', 'I recommend that you see the doctor.', 'Le recomiendo que vea a la doctora.');
  T('fau.adv.m', '{faustino}, I recommend that you see the doctor. It’s important that you not wait any longer: you’ve been coughing for days.', 'Don Faustino, le recomiendo que vea a la doctora. Es importante que no espere más: tiene tos desde hace días.');
  T('fau.adv.r', '…Fine, fine. If you say so. But only because you asked so politely.', '…Bueno, bueno. Si usted lo dice. Pero nomás porque me lo pidió con educación.');
  S('santi', { who: 'santi', reg: 'casual', band: 4, turns: [
    { id: 'think', goal: 'Tell {santi} what you think: that it’s not a ghost ({doubtEx}), and what it could be.', need: ['doubt'], react: [R('r')] }] });
  T('santi.think.a', 'What do you think?', '¿Tú qué crees?');
  T('santi.think.s', 'I don’t think it’s ___', 'No creo que sea ___');
  T('santi.think.e', 'I don’t think it’s a ghost.', 'No creo que sea un fantasma.');
  T('santi.think.m', 'I don’t think it’s a ghost. I think it’s someone who’s alone and repeats what it hears.', 'No creo que sea un fantasma. Creo que es alguien que está solo y repite lo que oye.');
  T('santi.think.r', 'Right? I think it’s sad. Nobody listens to it.', '¿Verdad que sí? Yo creo que está triste. Nadie le hace caso.');
  S('lisandro', { who: 'lisandro', reg: 'formal', band: 4, turns: [
    { id: 'fix', goal: 'Read him the correction you’ll print, in reported speech: what he didn’t say, and what he did ({saidEx}).', need: ['said'], react: [R('r')] }] });
  T('lisandro.fix.a', 'Are you going to correct it?', '¿Lo van a corregir?');
  T('lisandro.fix.s', '{lisandro}, you didn’t say that ___; you said that ___', 'Don Lisandro, usted no dijo que ___; dijo que ___');
  T('lisandro.fix.e', 'You didn’t say that you hated dogs.', 'Usted no dijo que odiaba a los perros.');
  T('lisandro.fix.m', '{lisandro}, we’ll print this: you didn’t say that you hated dogs; you said that you were afraid of big dogs.', 'Don Lisandro, vamos a publicar esto: usted no dijo que odiaba a los perros; dijo que les tenía miedo a los perros grandes.');
  T('lisandro.fix.r', 'Exactly! That’s what I said. Thank you for listening.', '¡Exacto! Eso fue lo que dije. Gracias por escucharme.');
  S('carmela', { who: 'carmela', reg: 'formal', band: 4, turns: [
    { id: 'tram', goal: 'Tell her what’s true about the tram, as a fact ({factEx}{factMood}).', need: ['fact'], react: [R('r')] },
    { id: 'sea', goal: 'Tell her the other rumor isn’t true ({notTrueEx}{doubtMood}).', need: ['doubt'], react: [R('r')] }] });
  T('carmela.tram.a', 'What? It’s not true about the tram?', '¿Qué? ¿No es verdad lo del tranvía?');
  T('carmela.tram.s', 'It’s true that the tram ___', 'Es cierto que el tranvía ___');
  T('carmela.tram.e', 'It’s true that the tram turns one hundred.', 'Es cierto que el tranvía cumple cien años.');
  T('carmela.tram.m', '{carmela}, they aren’t getting rid of the tram: it’s true that it turns one hundred and that it’s going to get two new cars.', 'Doña Carmela, no van a quitar el tranvía: es cierto que cumple cien años y que va a tener dos vagones nuevos.');
  T('carmela.tram.r', 'Oh, how nice! And the sea?', '¡Ay, qué bueno! ¿Y lo del mar?');
  T('carmela.sea.a', 'And the sea?', '¿Y lo del mar?');
  T('carmela.sea.s', 'It’s not true that ___', 'No es cierto que ___');
  T('carmela.sea.e', 'It’s not true that the sea is going to dry up.', 'No es cierto que el mar se vaya a secar.');
  T('carmela.sea.m', 'And it’s not true that the sea is going to dry up: the paper says the sea level is the same as always.', 'Y no es cierto que el mar se vaya a secar: el periódico dice que el nivel del mar está igual que siempre.');
  T('carmela.sea.r', 'Oh my. Well, I won’t shout it anymore. Let’s see, what else does the paper say?', 'Ay. Pues ya no lo grito. A ver, ¿qué más dice el periódico?');
  // the wants (es)
  w('triage.what', 'es', { lemmas: ['torcer', 'torcerse', 'tobillo', 'fútbol', 'jugar', 'caer', 'pie', 'plaza'] }); w('triage.sym', 'es', { lemmas: ['doler', 'hinchar', 'hinchado', 'caminar', 'apoyar', 'pie', 'hora', 'mucho'] });
  w('triage.ollie', 'es', { lemmas: ['doler', 'decir', 'mucho', 'muchísimo', 'dolor'] }); w('doctor.ask', 'es', { lemmas: ['escuela', 'ir', 'jugar', 'final', 'sábado', 'mañana', 'preguntar', 'poder'] });
  w('pharm.sym', 'es', { lemmas: ['estornudar', 'ojo', 'picar', 'nariz', 'ciudad', 'llegar', 'empezar', 'día', 'alergia'] });
  w('noaAdv.adv', 'es', { lemmas: ['pastilla', 'tomar', 'ventana', 'cerrar', 'abrir', 'noche', 'dormir', 'salir', 'agua', 'descansar', 'lavar'] });
  w('ollieAdv.play', 'es', { lemmas: ['jugar', 'descansar', 'sábado', 'tobillo', 'curar', 'partido', 'pie'] }); w('ollieAdv.deal', 'es', { lemmas: ['doctora', 'caso', 'hacer', 'ir', 'ver', 'ayudar', 'entrenador', 'banca', 'muleta', 'partido'] });
  w('aitana.said', 'es', { lemmas: ['decir', 'contagioso', 'contagiar', 'estrés', 'ruido', 'doctora'] });
  w('solis.fact', 'es', { lemmas: ['marzo', 'azotea', 'centro', 'ruido', 'empezar', 'dato', 'medición', 'fuerte'] }); w('solis.doubt', 'es', { lemmas: ['contagioso', 'contagiar', 'universidad', 'ruido', 'venir', 'creer'] });
  w('fau.adv', 'es', { lemmas: ['doctora', 'médico', 'ver', 'esperar', 'tos', 'ir', 'consultar'] }); w('santi.think', 'es', { lemmas: ['fantasma', 'creer', 'solo', 'repetir', 'oír', 'alguien', 'pájaro', 'voz'] });
  w('lisandro.fix', 'es', { lemmas: ['decir', 'odiar', 'perro', 'miedo', 'grande', 'publicar'] });
  w('carmela.tram', 'es', { lemmas: ['tranvía', 'cumplir', 'año', 'vagón', 'nuevo', 'cien'] }); w('carmela.sea', 'es', { lemmas: ['mar', 'secar', 'nivel', 'igual', 'periódico'] });
  // the register twins: casual to an official (a real mistake), formal to a friend (a note)
  const TWINS_W2 = [['triage.what', 'Oye, mi hermano se torció el tobillo. ¿Me ayudas?'], ['solis.fact', 'Oye, es cierto que el ruido empezó en marzo, ¿sabes?'], ['noaAdv.adv', 'Usted debería tomar la pastilla antes de dormir.']];     // (joined to TWINS.es below)
  // ------------------------------------------------------------ the structures (CH5-W2): advice + the subjunctive, reported speech with the tenses
  // shifted back, a fact + the indicative, a doubt + the subjunctive. STRUCT[lang] holds each language's triggers: es / pt read the mood (or the
  // tense) of the first verb after each trigger (DICT.analyze, the save's pack); de looks for Konjunktiv I in a report; zh / ja look for their
  // markers on the text and on CJK.canon's run-together romanization (either script).
  //   structCheck(kind, text, lang) → null (there and right) · { sev: 'miss' } (skipped: a B with the tip) · { sev: 'err', fix, fixed } (the
  //   wrong mood: a real mistake) · { sev: 'note', tip } (an A at best)
  const STRUCT = {}, NEEDTWINS = {};
  const STRUCT_KEYS = ['adv', 'said', 'fact', 'doubt'];
  STRUCT.es = {
    adv: /\b(?:(?:te|le|les|os)\s+)?(?:recomiendo|recomendar[ií]a|aconsejo|aconsejar[ií]a|sugiero|sugerir[ií]a|pido)\s+que\b|\bes\s+(?:mejor|importante|necesario|preferible|recomendable|fundamental|esencial|bueno|urgente|buena\s+idea)\s+que\b|\b(?:m[aá]s\s+vale|conviene)\s+que\b/i,
    // (R3) said: the verbs of reporting, past or present («dice que», «afirma que», «declaró que»), and «según …,» (a report with no «que»)
    said: /\b(?:dijo|dijeron|dije|dijimos|dijiste|dice|dicen|dec[ií]a|dec[ií]an|cont[oó]|contaron|cuenta|cuentan|explic[oó]|explicaron|explica|explican|asegur[oó]|aseguraron|asegura|aseguran|coment[oó]|comentaron|comenta|comentan|afirm[oó]|afirmaron|afirma|afirman|afirmaba|respondi[oó]|contest[oó]|añadi[oó]|añade|declar[oó]|declararon|declara|declaran|señal[oó]|señalaron|señala|indic[oó]|indicaron|indica|mencion[oó]|menciona|inform[oó]|informa|manifest[oó]|sostuvo|sostiene|aclar[oó]|aclara|revel[oó]|confirm[oó]|neg[oó]|niega|advirti[oó]|apunt[oó]|escribi[oó]|publicaron|se\s+dice|se\s+cuenta)\s+que\b|\b(?:seg[uú]n|de\s+acuerdo\s+con)\s+[^,.;!?]{1,50},/i,
    fact: /\b(?:es\s+(?:cierto|verdad|evidente|obvio|seguro|un\s+hecho)|est[aá]\s+(?:claro|demostrado|comprobado|probado)|sabemos|se\s+sabe)\s+que\b/i,
    // (R3) doubt: also a denial («es falso que», «es mentira que», «niego que») and a lack of proof («no hay pruebas de que», «no hay motivos para pensar que»)
    doubt: /\b(?:no\s+creo|no\s+pienso|no\s+me\s+parece|no\s+parece|dud(?:o|as|amos|an|aba|aban)(?:\s+de)?|nie(?:go|gan|gas)|negamos|no\s+es\s+(?:cierto|verdad|seguro|posible|probable|correcto|un\s+hecho)|no\s+est[aá]\s+(?:claro|demostrado|comprobado|probado|confirmado)|es\s+(?:posible|imposible|probable|improbable|dif[ií]cil|falso|mentira|dudoso|incierto)|no\s+estoy\s+(?:seguro|segura|convencido|convencida)\s+de|no\s+(?:hay|existe|existen|tenemos)\s+(?:ninguna\s+|ning[uú]n\s+)?(?:pruebas?|evidencias?|indicios?|datos?|motivos?|razones?|raz[oó]n)\s+(?:de\s+|para\s+(?:pensar|creer|decir)\s+)?|puede\s+(?:ser\s+)?)\s*que\b/i,
    neg: /\bno\s+$/i,
    notes: { said: 'Reporting what someone said: shift the tense back: «es» → «era», «va a» → «iba a», «se contagia» → «se contagiaba».' },
  };
  Object.assign(NEED_TIP, {
    advice: { es: 'Give it as advice, with the subjunctive: «Te recomiendo que descanses», «Es mejor que no juegues» («deberías…» is fine Spanish, but this one asks for «que» + the subjunctive).' },
    said: { es: 'Report it: «Dijo que…», with the tense shifted back («es» → «era», «se contagia» → «se contagiaba»).' },
    fact: { es: 'Say it as a fact: «Es cierto que…», «Está claro que…» + the indicative («empezó», «se oye»).' },
    doubt: { es: 'Say what you don’t believe: «No creo que…», «No es cierto que…» + the subjunctive («sea», «venga»).' },
  });
  for (const [n, k] of [['advice', 'adv'], ['said', 'said'], ['fact', 'fact'], ['doubt', 'doubt']]) NEED[n] = Object.fromEntries(LANGS.map(l => [l, text => structCheck(k, text, l)]));
  NEEDTWINS.es = [['noaAdv.adv', 'Te recomiendo que tomas la pastilla antes de dormir.', 'err'], ['noaAdv.adv', 'Deberías tomar la pastilla antes de dormir.', 'miss'], ['ollieAdv.play', 'Es mejor que no juegues el sábado.', 'ok'],
    ['aitana.said', 'La doctora dijo que el ruido no es contagioso.', 'note'], ['aitana.said', 'La doctora dice que el ruido no es contagioso.', 'note'], ['aitana.said', 'El ruido no es contagioso, ya lo dijimos.', 'miss'], ['aitana.said', 'Según la doctora, el ruido no es contagioso.', 'ok'], ['aitana.said', 'La doctora afirmó que el ruido no era contagioso.', 'ok'], ['aitana.said', 'La doctora declaró que el ruido no es contagioso.', 'note'],
    ['solis.doubt', 'Es falso que el ruido es contagioso.', 'err'], ['solis.doubt', 'Es falso que el ruido sea contagioso.', 'ok'], ['solis.doubt', 'No hay pruebas de que el ruido sea contagioso.', 'ok'], ['solis.doubt', 'No hay pruebas de que el ruido es contagioso.', 'err'], ['solis.doubt', 'No es cierto que el ruido es contagioso.', 'err'], ['solis.doubt', 'No hay duda de que el ruido es contagioso.', 'miss'], ['solis.fact', 'Es cierto que el ruido empiece en marzo.', 'err'],
    ['solis.fact', 'El ruido empezó en marzo.', 'miss'], ['solis.doubt', 'No creo que el ruido es contagioso.', 'err'], ['solis.doubt', 'El ruido no es contagioso.', 'miss']];
  // the first finite verb after a point in the text (the clause's), from the pack's analysis
  const finiteW = w => w && !w.punct && w.pos === 'v' && w.f && !w.f.form && !!(w.f.mood || w.f.tense);
  function verbAfter(a, from) { for (const w of (a && a.words) || []) { if (w.s < from) continue; if (w.punct && /[.;:!?¡¿]/.test(w.t)) return null; if (finiteW(w)) return w; } return null; }
  // the same verb in the mood the trigger wants (the fix for a real mistake)
  function moodForm(w, mood, text) {
    const f = w.f || {}, past = ['past', 'impf', 'plpf'].includes(f.tense);
    // (yo and él share the subjunctive: «sea», «seja» are the 3rd person unless «yo» / «eu» stands right before them)
    let person = f.person || 3;
    if (person === 1 && (f.number || 's') === 's' && f.mood === 'subj' && !/\b(?:yo|eu)\s+$/i.test(String(text || '').slice(Math.max(0, w.s - 6), w.s))) person = 3;
    let fix = ''; try { fix = DICT.inflect(w.id, mood === 'subj' ? { tense: past ? 'impf' : 'pres', mood: 'subj', person, number: f.number || 's' } : { tense: past ? 'past' : 'pres', mood: 'ind', person, number: f.number || 's' }) || ''; } catch (e) { fix = ''; }
    return fix && w.t[0] && w.t[0] === w.t[0].toUpperCase() ? fix.charAt(0).toUpperCase() + fix.slice(1) : fix;
  }
  // every wrong verb fixed at once (the sentence with them all said right), and a tip that names the trigger and the forms:
  // «Te recomiendo que tomas… y es mejor que no abres…» → «tomes», «abras»
  function moodFix(errs, text) {
    const done = errs.map(([trig, w, mood]) => ({ trig, w, mood, fix: moodForm(w, mood, text) }));
    let fixed = text;
    for (const d of done.slice().sort((a, b) => b.w.s - a.w.s)) if (d.fix) fixed = fixed.slice(0, d.w.s) + d.fix + fixed.slice(d.w.e);
    const trigs = [...new Set(done.map(d => '«' + d.trig.toLowerCase().replace(/\s+/g, ' ').trim() + '»'))];
    const pairs = done.filter(d => d.fix).map(d => `«${d.w.t}» → «${d.fix}»`);
    const mood = done[0].mood === 'subj' ? 'the subjunctive' : 'the indicative';
    const tip = `After ${trigs.join(' and ')}, the verb goes in ${mood}${pairs.length ? ': ' + pairs.join(', ') : ''}.`;
    return { sev: 'err', fix: done.map(d => d.fix).filter(Boolean).join(', '), fixed: fixed !== text ? fixed : '', word: done[0].w.t, tip };
  }
  // (a second clause on the same trigger: «te recomiendo que descanses y que no salgas», «é melhor que…, e que…»)
  const COORD = /(?:,\s*|\b(?:y|e|o|ou|ni|nem)\s+)(?:no\s+|não\s+)?que\b/gi;
  function structCheck(kind, text, l) {
    const D = STRUCT[l], re = D && D[kind]; if (!re) return null;
    const t = String(text || '');
    if (l === 'es' || l === 'pt') {
      const rx = new RegExp(re.source, 'gi'), hits = [];
      let m; while ((m = rx.exec(t))) { if (kind === 'fact' && D.neg && D.neg.test(t.slice(Math.max(0, m.index - 6), m.index))) continue; hits.push({ at: m.index + m[0].length, trig: m[0] }); if (!m[0].length) rx.lastIndex++; }
      if (!hits.length) return { sev: 'miss' };
      // (each trigger's coordinated «y que…» clauses, up to the end of its sentence)
      for (const h of hits.slice()) {
        const end = (() => { const k = t.slice(h.at).search(/[.;!?]/); return k < 0 ? t.length : h.at + k; })();
        const cx = new RegExp(COORD.source, 'gi'); cx.lastIndex = h.at; let c;
        while ((c = cx.exec(t)) && c.index < end) { if (!hits.some(x => x.at === c.index + c[0].length)) hits.push({ at: c.index + c[0].length, trig: h.trig }); }
      }
      let a = null; try { a = DICT.analyze(t); } catch (e) { a = null; }
      if (!a) return null;
      const errs = [], said = { un: false, ok: false };
      for (const h of hits.sort((x, y) => x.at - y.at)) {
        const w = verbAfter(a, h.at); if (!w || errs.some(e => e[1] === w)) continue;
        const f = w.f || {};
        // (wave 3: a purpose, «para que» / «para que», wants the subjunctive too; a cause, «porque…», takes no mood check; wave 3b: a
        // concession in pt, «embora» / «mesmo que», wants the subjunctive; es «aunque» takes either mood)
        // ((wave 3b) a word that is also the subjunctive, read as an accentless preterite: «para que se calle» is «callé» to the pack;
        // when the verb's own subjunctive is the same word, it's right)
        const same = mood => { const fx = moodForm(w, mood, t); return !!fx && fx.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() === String(w.t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
        if (kind === 'adv' || kind === 'doubt' || kind === 'purp' || (kind === 'conc' && l === 'pt')) { if (f.mood === 'subj') continue; if ((f.mood === 'ind' || f.mood === 'cond') && !same('subj')) errs.push([h.trig, w, 'subj']); }
        else if (kind === 'fact') { if (f.mood === 'subj') errs.push([h.trig, w, 'ind']); }
        // (a report not shifted back is a note, unless another report in the text is shifted: then the present is on purpose, «Ayer
        // publicamos que una médica dijo que el ruido es contagioso. La Dra. Valdés dijo que no era…», the correction's own model)
        else if (kind === 'said') { if (/^(?:seg[uú]n|segundo|de\s+acordo|de\s+acuerdo)/i.test(h.trig)) said.ok = true; else if ((f.mood === 'ind' || !f.mood) && (f.tense === 'pres' || f.tense === 'fut')) said.un = true; else if (f.tense || f.mood === 'subj' || f.mood === 'cond') said.ok = true; }
      }
      if (kind === 'said' && said.un && !said.ok) return { sev: 'note', tip: (D.notes || {}).said };
      return errs.length ? moodFix(errs, t) : null;
    }
    // de / zh / ja: the markers (zh / ja also on the romanization CJK.canon runs together, so either script reads)
    let s = t; if ((l === 'zh' || l === 'ja') && typeof CJK !== 'undefined') { try { s += ' ' + CJK.canon(t, l); } catch (e) { /* */ } }
    // (a fact's marker inside a denial isn't a fact: «Es stimmt nicht, dass…» comes out first, so a correction can hold both)
    if (kind === 'fact' && D.factNeg) s = s.replace(new RegExp(D.factNeg.source, 'gi'), ' ');
    if (!re.test(s)) { if (D.notes && D.notes[kind + 'Re'] && D.notes[kind + 'Re'].test(s)) return { sev: 'note', tip: D.notes[kind] }; return { sev: 'miss' }; }
    if (kind === 'said' && D.k1) {
      // (German news reports in Konjunktiv I: «sie sagte, der Lärm sei nicht ansteckend»; the indicative there is an A)
      let a = null; try { a = DICT.analyze(t); } catch (e) { a = null; }
      const k1 = a && (a.words || []).some(w => w.pos === 'v' && w.f && w.f.mood === 'subj');
      if (a && !k1 && !/\b(?:laut|zufolge|nach\s+(?:angaben|aussagen?)|gem[aä](?:ss|ß))\b/i.test(t)) return { sev: 'note', tip: (D.notes || {}).said };
    }
    return null;
  }

  // ------------------------------------------------------------ reading it out
  const isCl = l => l === 'zh' || l === 'ja';
  const line = (k, l) => { const x = L[k]; if (!x) return { t: '', en: '' }; return { t: x[l] != null ? x[l] : '', en: q(x.en || '', l) }; };
  const pick = (T0, l) => (T0 ? (T0[l] != null ? T0[l] : T0.en || T0.es || '') : '');
  const name = (k, l) => { const c = CAST[k]; return c ? pick(c.name, l) : k; };
  // (zh / ja: the notation, or plain kana / hanzi with no brackets, «イバン くん», «〜 から», shown in the save's script: rōmaji / pinyin
  // when that's the mode, so an English line never carries raw kana there)
  // (no capital, «(«~ Kara »)» in an English line, and no spaces inside the quotes or after 〜: «~kara», «yīnwèi…, suǒyǐ…»; a name keeps
  // its own capital, «Iban-kun»)
  const shown = (s, l) => {
    try {
      if (!(isCl(l) && typeof CJK !== 'undefined' && (/\[[^\]|]+\|[^\]]+\]/.test(String(s)) || (CJK.hasCJK && CJK.hasCJK(String(s)))))) return String(s);
      return String(CJK.plain(String(s), { lang: l, cap: false })).replace(/«\s+/g, '«').replace(/\s+»/g, '»').replace(/([~〜])\s+/g, '$1');
    } catch (e) { return String(s); }
  };
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  function q(s, l) {
    if (!s || String(s).indexOf('{') < 0) return s;
    const V = Object.assign({}, QV.es, QV[l] || {}), D = DIN_WORDS[l] || DIN_WORDS.es;
    return String(s).replace(/\{([A-Za-z]+(?::[A-Za-z0-9.]+)?)\}/g, (all, k) => {
      let v = null, nm = false;
      if (k.startsWith('L:')) { const x = L[k.slice(2)]; v = x ? (x[l] != null && x[l] !== '' ? x[l] : x.en) : null; }
      else if (k === 'din' || k === 'dins' || k === 'Dins') { const d = D.din || {}; v = k === 'din' ? d.w : isCl(l) ? d.w : d.pl || d.w; if (k === 'Dins') v = cap(shown(v, l)); }
      else if (NAMES[k] && k !== 'noise') { v = pick(NAMES[k], l); nm = true; }          // (the places, the paper, the bosses: {hosp}, {paper}, {cura}…)
      else if (STOPS[k] && k !== 'casa') { v = pick(STOPS[k], l); nm = true; }
      else if (CAST[k] && CAST[k].name) { v = name(k, l); nm = true; }
      else if (V[k] != null) v = V[k];
      if (v == null) return all;
      // (a name or a place in rōmaji / pinyin keeps a capital, «Shashō-san»; the slot words don't, «(«~kara»)»)
      const sv = shown(v, l);
      return nm && isCl(l) && sv !== String(v) && /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(sv) ? cap(sv) : sv;
    });
  }
  // a line's English for this save (whole-English lines: the family, your thoughts), its slots filled in
  const en = (k, l) => { const x = L[k]; if (!x) return k; return q((ENL[k] && ENL[k][l]) || x.en || '', l); };
  // a TALK scene in a language: the turns' lines, wants and the register check (+ the structures a turn needs)
  function scene(id, lang, o = {}) {
    const D = SC[id]; if (!D) return null;
    const ln = k => { const x = line(k, lang); return x.t || x.en ? [x.t, x.en] : null; };
    const reg = o.reg || D.reg;
    return { id: 'mer.' + id, band: D.band || 3, who: null,
      turns: D.turns.filter(tn => !o.only || o.only.includes(tn.id)).map(tn => {
        const b = `${id}.${tn.id}`;
        return { id: tn.id, ask: ln(b + '.a'), goal: q(tn.goal, lang), want: (W[b] || {})[lang] || { any: true }, starter: ln(b + '.s'), example: ln(b + '.e'), model: ln(b + '.m'),
          react: (tn.react || [{ k: 'r' }]).map(r => Object.assign({ say: ln(`${b}.${r.k}`) }, r.if ? { if: r.if } : {})),
          tips: Object.fromEntries((tn.need || []).map(n => [n, (NEED_TIP[n] || {})[lang] || (NEED_TIP[n] || {}).es || ''])),
          check(r) { needCheck(r, tn.need || [], lang); if (reg && typeof REG !== 'undefined') REG.apply(r, reg, lang); if (tn.read) { try { tn.read(String(r.text), lang); } catch (e) { /* */ } } } };
      }) };
  }
  // a structure the turn needs (the passive, the steps in order, the softening conditional, reported speech): missing, it's a real mistake
  // A need may be a function (wave 2's structures, structCheck): null when the structure is there and right; { sev: 'miss' } natural
  // language that skips it (a B, the tip points to it: never a wrong answer); { sev: 'err', fix, fixed } the wrong mood after its trigger
  // (a real mistake, a B, with the fix shown); { sev: 'note' } an A at best (a present not shifted back)
  const worseG = (g, at) => 'SABCD'[Math.max('SABCD'.indexOf(g || 'S'), 'SABCD'.indexOf(at))];
  function needCheck(r, needs, lang) {
    if (!r || !r.understood || !needs.length) return;
    for (const n of needs) {
      const re = (NEED[n] || {})[lang]; if (!re) continue;
      if (typeof re === 'function') {
        let v = null; try { v = re(String(r.text || ''), r); } catch (e) { console.error('[mertxt] need ' + n, e); v = null; }
        if (!v) continue;
        const tip = v.tip || (NEED_TIP[n] || {})[lang] || (NEED_TIP[n] || {}).es || '';
        r.errors = r.errors || [];
        if (v.sev === 'note') { r.errors.push({ code: 'note.' + n, sev: 'minor', at: null, fix: '', tip, want: true }); r.minor = (r.minor || 0) + 1; r.grade = worseG(r.grade, 'A'); }
        else if (v.sev === 'err' && v.dup) {
          // (de: the same word-order slip the grader already counted, «damit die Vögel kommen zurück»: named, not counted twice; the
          // grader's fix and tip stay: one slip, a B)
          r.errors.push({ code: 'mood.' + n, sev: 'major', at: null, fix: v.fix || '', tip: '', want: true, dup: true });
          r.grade = worseG(r.grade, 'B');
          continue;
        } else if (v.sev === 'err') {
          // (want: the fix is shown as Mimo's diff, not echoed back as a question: «¿Te recomiendas?» made no sense)
          r.errors.push({ code: 'mood.' + n, sev: 'major', at: null, fix: v.fix || '', tip, want: true });
          r.major = (r.major || 0) + 1; r.grade = worseG(r.grade, r.major >= 2 ? 'C' : 'B');
          if (v.fixed) r.fixed = v.fixed;
        } else {
          r.errors.push({ code: 'need.' + n, sev: 'major', at: null, fix: '', tip, want: true });
          r.major = (r.major || 0) + 1; r.met = false; r.missing = (r.missing || []).concat('need.' + n);
          r.grade = worseG(r.grade, r.major >= 2 ? 'C' : 'B');
        }
        r.tips = [...new Set((r.tips || []).concat(tip))];
        continue;
      }
      const txt = isCl(lang) && typeof CJK !== 'undefined' ? String(r.text) + ' ' + CJK.canon(String(r.text), lang) : String(r.text);
      if (re.test(txt)) continue;
      const tip = (NEED_TIP[n] || {})[lang] || (NEED_TIP[n] || {}).es || '';
      (r.errors = r.errors || []).push({ code: 'need.' + n, sev: 'major', at: null, fix: '', tip, want: true });
      r.major = (r.major || 0) + 1; r.met = false; r.missing = (r.missing || []).concat('need.' + n);
      r.grade = 'SABCD'[Math.max('SABCD'.indexOf(r.grade || 'S'), r.major >= 2 ? 3 : 2)];
      r.tips = [...new Set((r.tips || []).concat(tip))];
    }
  }
  // tests(lang): every TALK turn's model (both scripts in zh / ja) reads A or better, with its register and its structure checked like a
  // turn in play; and a wrong-register twin is caught (casual to an official: a real mistake; formal to your brother: a note)
  const TWINS = {
    es: [['ticket.buy', '¿Me puedes dar dos boletos para Meridiana, por favor?'], ['enroll.docs', 'Aquí tienes. ¿Necesitas algo más?'], ['kettle.insist', 'Oye, ¿me la cambias o me devuelves el dinero?'], ['ollie.trip', 'Muy bien, gracias. ¿Y usted cómo está?']],
    pt: [['ticket.buy', 'Tu me dá duas passagens pra Meridiana?'], ['enroll.docs', 'Tá aqui, mano. Tu precisa de mais alguma coisa?'], ['kettle.insist', 'Valeu, cara, mas tu troca a chaleira?'], ['ollie.trip', 'Foi ótima. E o senhor, como está?']],
    de: [['ticket.buy', 'Kannst du mir zwei Fahrkarten nach Meridiana geben?'], ['enroll.docs', 'Hier, bitte. Brauchst du noch etwas?'], ['kettle.insist', 'Hey, tauschst du den Wasserkocher um?'], ['ollie.trip', 'Gut, danke. Und wie geht es Ihnen?']],
    zh: [['ticket.buy', '[你|nǐ] [给|gěi] [我|wǒ] [两|liǎng] [张|zhāng] [票|piào] 。'], ['enroll.docs', '[给|gěi] [你|nǐ] 。 [你|nǐ] [还|hái] [要|yào] [什么|shén me] ？'], ['kettle.insist', '[你|nǐ] [换|huàn] [一个|yí gè] [吧|ba] 。'], ['ollie.trip', '[您好|nín hǎo] ， [您|nín] [最近|zuì jìn] [怎么样|zěn me yàng] ？']],
    ja: [['ticket.buy', 'メリディアナ まで の [切符|きっぷ] 、 [二枚|にまい] ちょうだい 。'], ['enroll.docs', 'はい 、 これ 。 [他|ほか] に なんか いる ？'], ['kettle.insist', 'ねえ 、 これ [交換|こうかん] して くれる ？'], ['ollie.trip', 'とても [楽|たの]しかった です 。 [元気|げんき] でした か 。']],
  };
  TWINS.es.push(...TWINS_W2);
  function tests(l) {
    const out = { pass: 0, fail: 0, fails: [] }, cj = isCl(l) && typeof CJK !== 'undefined';
    if (typeof TALK === 'undefined' || !TALK.judge) return Object.assign(out, { fail: 1, fails: ['no TALK'] });
    const was = typeof LEX !== 'undefined' ? LEX.lang : null;
    try {
      if (typeof LEX !== 'undefined') LEX.lang = l;
      for (const id of Object.keys(SC)) {
        const sc = scene(id, l); if (!sc) continue;
        for (const tn of sc.turns) {
          const m = tn.model && tn.model[0]; if (!m) { out.fail++; out.fails.push(`${l} ${id}.${tn.id}: no model`); continue; }
          for (const form of cj ? ['chars', 'roman'] : ['plain']) {
            const txt = form === 'roman' ? CJK.roman(m, { lang: l }) : cj ? CJK.chars(m, { lang: l }) : m;
            let r = null; try { r = TALK.judge(txt, tn.want, { lang: l }); tn.check(r); } catch (e) { r = { grade: 'ERR ' + e.message, tips: [] }; }
            if (r && r.understood && 'SA'.includes(r.grade)) out.pass++;
            else { out.fail++; out.fails.push(`${l} ${id}.${tn.id} model (${form}) → ${r && r.grade}${r && !r.understood ? ' (not understood)' : ''}: ${(r && r.tips || []).slice(0, 2).join(' / ')} «${txt}»`); }
          }
        }
      }
      for (const [key, t] of TWINS[l] || []) {
        const [id] = key.split('.'), want = (SC[id] || {}).reg;
        for (const form of cj ? ['chars', 'roman'] : ['plain']) {
          const txt = form === 'roman' ? CJK.roman(t, { lang: l }) : cj ? CJK.chars(t, { lang: l }) : t, g = REG.grade(txt, want, l), ok = want === 'formal' ? g.sev === 'major' || g.sev === 'minor' : g.sev === 'minor';
          if (ok) out.pass++; else { out.fail++; out.fails.push(`${l} twin ${key} (${want}, ${form}) not caught: read ${g.read.reg} «${txt}»`); }
        }
      }
      // (wave 2) the structures' twins: natural language that skips the structure is a B with its tip (never a wrong answer); the wrong
      // mood after a trigger is a real mistake (a B with the fix); a present not shifted back is an A: [scene.turn, text, 'miss' | 'err' |
      // 'note' | 'ok']
      for (const [key, t, want] of NEEDTWINS[l] || []) {
        const [id, tid] = key.split('.'), sc = scene(id, l), tn = sc && sc.turns.find(x => x.id === tid);
        if (!tn) { out.fail++; out.fails.push(`${l} need twin ${key}: no such turn`); continue; }
        for (const form of cj ? ['chars', 'roman'] : ['plain']) {
          const txt = form === 'roman' ? CJK.roman(t, { lang: l }) : cj ? CJK.chars(t, { lang: l }) : t;
          let r = null; try { r = TALK.judge(txt, tn.want, { lang: l }); tn.check(r); } catch (e) { r = { grade: 'ERR ' + e.message, errors: [] }; }
          const codes = (r.errors || []).map(e => e.code), has = p => codes.some(c => c.startsWith(p));
          const ok = !r.understood ? false : want === 'ok' ? !has('need.') && !has('mood.') && !has('note.')
            : want === 'miss' ? has('need.') && r.grade === 'B' : want === 'err' ? has('mood.') && 'BC'.includes(r.grade) : want === 'note' ? has('note.') && r.grade === 'A' : false;
          if (ok) out.pass++; else { out.fail++; out.fails.push(`${l} need twin ${key} (${want}, ${form}) → ${r.grade} [${codes.join(',')}] «${txt}»`); }
        }
      }
    } finally { if (typeof LEX !== 'undefined' && was) LEX.lang = was; }
    return out;
  }
  // check(): every line and task has its language, zh / ja pass CJK.validate
  function check(langs = LANGS) {
    const out = [];
    for (const l of langs) {
      const skip = k => L[k].es === undefined;       // (whole-English lines: the family, your thoughts)
      for (const [k, v] of Object.entries(L)) { if (skip(k) || v[l] !== undefined) continue; out.push(`${l}: line ${k}`); }
      for (const [k, v] of Object.entries(L)) if (isCl(l) && v[l] && typeof CJK !== 'undefined') for (const p of CJK.validate(v[l], l)) out.push(`${l}: ${k}: ${p}`);
      for (const id of Object.keys(SC)) for (const tn of SC[id].turns) if (!(W[`${id}.${tn.id}`] || {})[l]) out.push(`${l}: want ${id}.${tn.id}`);
      for (const k of Object.keys(SIGNS)) if (SIGNS[k][l] === undefined) out.push(`${l}: sign ${k}`);
      for (const k of Object.keys(STOPS)) if (STOPS[k][l] === undefined) out.push(`${l}: stop ${k}`);
      for (const k of Object.keys(CAST)) if (!['mom', 'dad', 'ollie'].includes(k) && CAST[k].name[l] === undefined) out.push(`${l}: name ${k}`);
      for (const n of Object.keys(NEED)) if (!NEED[n][l]) out.push(`${l}: need ${n}`);
      if (!TALKPTS[l]) out.push(`${l}: talk points`);
      if (!DIN_WORDS[l]) out.push(`${l}: noise creatures' words`);
      else for (const k of Object.keys(DIN_WORDS.es)) if (!DIN_WORDS[l][k]) out.push(`${l}: noise creature ${k}`);
      if (l !== 'es' && !LORE[l]) out.push(`${l}: the noise's lore`);
      else if (l !== 'es') for (const k of ['din_est', 'din_chis', 'din_cura', 'din_tel']) if (!LORE[l][k]) out.push(`${l}: lore ${k}`);
      if (l !== 'es') for (const k of Object.keys(QV.es)) if ((QV[l] || {})[k] === undefined) out.push(`${l}: slot word ${k}`);      // ('' is a slot that says nothing there: zh's moods)
      for (const k of ['street', 'home', 'pet', 'meg', 'preg', 'hosp', 'prensa', 'paper', 'pharm', 'cura', 'tel']) if (NAMES[k][l] === undefined) out.push(`${l}: name ${k}`);
      for (const k of STRUCT_KEYS) if (!(STRUCT[l] || {})[k]) out.push(`${l}: structure ${k}`);
      for (const k of ['advice', 'said', 'fact', 'doubt']) if (!(NEED_TIP[k] || {})[l]) out.push(`${l}: structure tip ${k}`);
      if (!(NEEDTWINS[l] || []).length) out.push(`${l}: structure twins`);
      if (!BOSS[l] || !BOSS[l].r1 || !BOSS[l].r2 || !BOSS[l].neg) out.push(`${l}: the bosses' rumor words`);
      if (!(BOSSTESTS[l] || []).length) out.push(`${l}: the bosses' answer tests`);
      if (!DIN_SNEEZE[l]) out.push(`${l}: the sneeze`);
      for (const k of ['art.said', 'art.fact', 'art.rumor']) if (!(W[k] || {})[l]) out.push(`${l}: want ${k}`);
      { const X0 = LIFEX[l] || {}; if (!(X0.to || {}).nurse) out.push(`${l}: LIFE nurse`); for (const k of ['mer.fever', 'mer.sting', 'mer.form', 'mer.cough']) if (!(X0.cases || {})[k]) out.push(`${l}: LIFE case ${k}`); for (const k of ['mer.tram100', 'mer.choir', 'mer.mango']) if (!(X0.stories || {})[k]) out.push(`${l}: LIFE story ${k}`); }
      if (isCl(l) && typeof CJK !== 'undefined') {
        const more = [...Object.values(SIGNS).map(s => s[l]), ...Object.values(CARDS).flatMap(c => [c[l], c.tag && c.tag[l]]), ...Object.values(NAMES).map(n => n[l]), ...Object.values(STOPS).map(s => s[l]),
          ...Object.values(CAST).map(c => c.name[l]), ...Object.values(DIN_WORDS[l] || {}).flatMap(d => [d.w, d.pl, d.name]), ...Object.values(LORE[l] || {})].filter(x => typeof x === 'string' && x);
        for (const s of more) for (const p of CJK.validate(s, l)) out.push(`${l}: «${s.slice(0, 30)}»: ${p}`);
        // (the slot words are English with the language's words in it: each bracketed word on its own)
        for (const s of Object.values(QV[l] || {})) for (const m of String(s).match(/\[[^\]|]+\|[^\]]+\]/g) || []) for (const p of CJK.validate(m, l)) out.push(`${l}: slot «${m}»: ${p}`);
      }
      for (const k of ['letter', 'envelope', 'turnTicket', 'triage', 'xray', 'leaflet', 'paperBad', 'noaData', 'paperGood', 'santiDraw', 'kiosk']) if (!CARDS[k] || !CARDS[k][l]) out.push(`${l}: card ${k}`);
      for (const k of ['triage', 'xray', 'leaflet', 'paperBad', 'noaData', 'paperGood', 'santiDraw', 'kiosk']) if (CARDS[k] && !(CARDS[k].tag || {})[l]) out.push(`${l}: card ${k}'s tag`);
    }
    return out;
  }
  return { L, W, SC, NAMES, STOPS, CAST, SIGNS, CARDS, NEED, NEED_TIP, TALKPTS, DIN_WORDS, DIN_SNEEZE, BOSS, BOSSTESTS, LIFEX, RIDE, LANGS, QV, ENL, LORE, TWINS, NEEDTWINS, STRUCT, structCheck, add, line, pick, name, scene, needCheck, check, tests, q, en };
})();
