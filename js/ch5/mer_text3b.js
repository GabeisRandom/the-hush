'use strict';
// Chapter 5, «Meridiana», wave 3b (CH5-W3b; DESIGN.md 21.22): the council session at the Palacio Municipal, el Orador Eterno, the
// Listening Minute, doña Eugenia, la Tormenta de Ecos in the dome, noon, the bird's name, and the goodbyes. English and Spanish here,
// merged into MERTXT's own tables (the same shapes as mer_text.js); pt / de / zh / ja come in mer_text3b_<lang>.js (MERTXT.add).
//   The structure (wave 3b): a concession, «aunque…» (es: either mood, a fact you accept or an «even if»; pt «embora» / «mesmo que» +
//   the subjunctive, «apesar de» + the infinitive; de «obwohl» with the verb last, «auch wenn», «zwar…, aber…»; zh 虽然…但是…, 尽管,
//   即使…也…; ja 〜ても, 〜けど). MERTXT.NEED.conc reads it; «…, pero…» alone is natural language: a B with the tip.
//   The people: Alcaldesa Garza (the mayor, who chairs the session), concejal Arriaga (a councilman whose neighbors can't sleep: worried,
//   not a villain), Sra. Quintanilla (the council's secretary; the permits window), Ing. Benavides (the port's head of operations).
//   City hall stays out of real politics: no parties, no slogans; a city deciding to listen for a minute.
(() => {
  if (typeof MERTXT === 'undefined') return;
  const X = MERTXT, L = X.L, LANGS = X.LANGS;
  // (a key an earlier wave already uses for another line would overwrite it in every language: wave 1's «arr.1» once did. MERTXT.check()
  // lists it, through mer_text3.js's check3)
  const dup = (k, en) => { if (L[k] && L[k].en && L[k].en !== en) (X.DUPS = X.DUPS || []).push(k); };
  const T = (k, en, es) => { dup(k, en); L[k] = Object.assign(L[k] || {}, { en, es }); };
  const E = (k, en) => { dup(k, en); L[k] = Object.assign(L[k] || {}, { en }); };
  const S = (id, def) => { X.SC[id] = Object.assign({ id, band: 4 }, def); };
  const R = (k, iff) => (iff ? { if: iff, k } : { k });
  const w = (k, l, o) => { (X.W[k] = X.W[k] || {})[l] = o; };
  const cast = (k, en, es, look) => { X.CAST[k] = { name: { en, es }, look }; };

  // ------------------------------------------------------------ the places, the people, the creatures
  Object.assign(X.NAMES, {
    salon: { en: 'the council chamber', es: 'el Salón de Cabildo' },
    cupula: { en: 'the dome', es: 'la cúpula' },
    orador: { en: 'the Orador Eterno', es: 'el Orador Eterno' },
    tormenta: { en: 'the Storm of Echoes', es: 'la Tormenta de Ecos' },
    minute: { en: 'the Listening Minute', es: 'el Minuto de Escucha' },
  });
  Object.assign(X.STOPS, {
    salon: { en: 'Palacio Municipal · Council chamber', es: 'Palacio Municipal · Salón de Cabildo', color: '#c9a46a' },
    cupula: { en: 'Palacio Municipal · The dome', es: 'Palacio Municipal · La cúpula', color: '#7fa99a' },
  });
  cast('garza', 'Mayor Garza', 'Alcaldesa Garza', { skin: '#c98e62', hair: '#2b2420', hairdo: 'bun', dress: '#3f5f8f', vest: '#e8dcc0', h: 1.0 });
  cast('arriaga', 'Councilman Arriaga', 'Concejal Arriaga', { skin: '#e0b089', hair: '#4a3a2e', hairdo: 'short', dress: '#5a4a3a', vest: '#c9b27a', stache: true, hair2: '#4a3a2e', glasses: true, h: 1.04, wide: 1.06 });
  cast('quintanilla', 'Ms. Quintanilla', 'Sra. Quintanilla', { skin: '#e9c3a6', hair: '#cfc8c0', hairdo: 'bun', dress: '#7a3f5a', vest: '#f4ecdc', glasses: true, h: 0.95, prop: 'book' });
  cast('benavides', 'Ms. Benavides', 'Ing. Benavides', { skin: '#d9a27a', hair: '#1f1a18', hairdo: 'tails', dress: '#2f4f7f', vest: '#f2c94c', hat: 'cap', hatColor: '#f2c94c', h: 0.98 });
  // the noise's creatures of city hall and the dome (battle/lang.js species shape)
  Object.assign(X.DIN_WORDS.es, { din_abu: { w: 'abucheo', pl: 'abucheos', g: 'm', en: 'boo' }, din_eco: { w: 'eco', pl: 'ecos', g: 'm', en: 'echo' },
    din_orador: { w: 'orador', pl: 'oradores', g: 'm', en: 'speaker', name: 'el Orador Eterno' }, din_tormenta: { w: 'tormenta', pl: 'tormentas', g: 'f', en: 'storm', name: 'la Tormenta de Ecos' } });
  // the slots the English names the structure with
  Object.assign(X.QV.es, { concEx: '«aunque…»', birdDefault: 'Eco', dearEx: '«Estimados…»', byeEx: '«Atentamente»' });
  Object.assign(X.SIGNS, {
    salon: { en: 'Council chamber · Sessions open to the public', es: 'Salón de Cabildo · Sesiones abiertas al público' },
    linea: { en: 'The meridian line · 1878 · When the sun touches the line, it is noon in Meridiana', es: 'Línea meridiana · 1878 · Cuando el sol toca la línea, es mediodía en Meridiana' },
    permisos: { en: 'Permits window · Permits and licenses · Please wait your turn', es: 'Ventanilla de trámites · Permisos y licencias · Espere su turno' },
    audiencias: { en: 'Public hearings · The city listens to you', es: 'Audiencias públicas · La ciudad le escucha' },
    cupulaUp: { en: 'To the dome · Mind the steps · 214 steps', es: 'A la cúpula · Cuidado con los escalones · 214 escalones' },
    mirador: { en: 'The dome’s gallery · 48 meters above the plaza', es: 'Mirador de la cúpula · 48 metros sobre la plaza' },
    fiesta: { en: 'Thank you for listening! · Party on the plaza', es: '¡Gracias por escuchar! · Fiesta en la plaza' },
  });
  Object.assign(X.CARDS, {
    agenda: { tag: { en: 'Council session · Agenda', es: 'Sesión de cabildo · Orden del día' },
      en: '1. Opening of the session. 2. {arriaga}’s motion: a bird-scarer on every roof in the old center, «against the rooftop ghost». 3. Comments from the public. 4. The vote.',
      es: '1. Apertura de la sesión. 2. Propuesta del concejal Arriaga: instalar un ahuyentador en cada azotea del centro, «contra el fantasma de las azoteas». 3. Comentarios del público. 4. Votación.' },
    noaData3: { tag: { en: '{noa}’s measurements · The rooftops, two weeks', es: 'Las mediciones de Noa · Las azoteas, dos semanas' },
      en: 'The bird: 70 decibels, only at dusk. The bird-scarer: 95 decibels, every ten minutes, day and night. When the bird-scarer was switched off, the sparrows came back in one afternoon.',
      es: 'El pájaro: 70 decibeles, solo al atardecer. El ahuyentador: 95 decibeles, cada diez minutos, de día y de noche. Cuando se apagó el ahuyentador, los gorriones regresaron en una sola tarde.' },
    acuerdo: { tag: { en: 'City council · Resolution 12', es: 'Cabildo de Meridiana · Acuerdo número 12' },
      en: 'Starting tomorrow, every day at 12:00, Meridiana will keep a Listening Minute: no engines, no alarms, no horns. One minute to listen to the city. Passed unanimously.',
      es: 'A partir de mañana, todos los días a las 12:00, Meridiana guardará un Minuto de Escucha: sin motores, sin alarmas, sin bocinas. Un minuto para escuchar a la ciudad. Aprobado por unanimidad.' },
    permit: { tag: { en: 'Palacio Municipal · Permit', es: 'Palacio Municipal · Permiso' },
      en: 'Permit to use Meridiana Square: a children’s football match. Saturday, from 8:00 to 10:00. Please leave the square clean. Stamped: the Permits Window.',
      es: 'Permiso de uso de la Plaza de la Meridiana: partido de fútbol infantil. Sábado, de 8:00 a 10:00. Favor de dejar la plaza limpia. Sellado: Ventanilla de trámites.' },
  });

  // ------------------------------------------------------------ the story (es; English)
  // Noa's message; home (the family: whole English)
  E('msg.noa4', '{noa}: Bad news. {arriaga} wants a bird-scarer on EVERY roof in the old center, «against the ghost». The council votes tomorrow at ten, at the {cityhall}, and the public can speak. Can your family come? We need everyone.');
  E('think.msg4', 'A bird-scarer on every roof… The bird would never come down again. Home first: {home}.');
  E('b3.noa1', 'If they put up those poles everywhere, the bird will never stop calling. And nobody will ever answer it.');
  E('b3.ollie1', 'I already wrote a letter to the council! It’s really good. Read it!');
  E('b3.noa2', 'It’s… very sweet, Ollie. But the council only reads formal letters. Can you rewrite it? Formally: «{usted}», {dearEx}.');
  E('b3.ollie2', 'Fine. But keep the part about the bird being lonely. That’s the important part.');
  E('you.letter', 'I’ll rewrite it. Same heart, council words.');
  E('b3.mom1', 'I wrote something too. A statement, for the public comments. In English, of course.');
  E('b3.mom2', 'Will you say it for me tomorrow, in {langName}? And then… I’ll say one thing myself. I’ve been practicing.');
  E('b3.dad1', 'I’m coming too. I’ll clap at the right moments. Loudly.');
  E('think.hall', 'Tomorrow at ten: the {cityhall}, on the plaza of {viejo}. Its doors are open at last.');
  E('look.letter', 'Ollie’s letter, on the table. It still says «Thanks bye!!».');
  // the cards from home (whole English: Ollie wrote it, Mom wrote it)
  E('ol3.letter', 'To the council!!! The ghost on the roofs is NOT a ghost. It’s a BIRD. A blue one. It’s sad because nobody talks to it. Please don’t put those screaming poles everywhere, that’s super mean. Also my ankle is better. Thanks bye!! — Ollie');
  E('mom3.statement', 'I know the noise is a real problem: my children don’t sleep either. But scaring the birds away isn’t the solution. Please, listen to the bird first, before you vote.');
  // the letter, rewritten (the writing view)
  T('carta.noa', 'Let’s help Ollie with his letter? The council only reads formal letters: {dearEx}, {byeEx}.', '¿Le ayudamos a Ollie con su carta? En el cabildo solo leen cartas formales: «Estimados…», «Atentamente».');
  T('carta.title', 'A letter to the city council', 'Carta al cabildo');
  E('carta.goal', 'Rewrite Ollie’s letter formally ({min}–{max} words): who is writing, what the «ghost» really is, what you ask the council, and a polite goodbye.');
  T('carta.p1', 'Who is writing, and why.', 'Quién escribe, y por qué.');
  T('carta.p2', 'What the «ghost» really is: a lonely bird.', 'Qué es en realidad el «fantasma»: un pájaro solo.');
  T('carta.p3', 'What you ask the council, politely.', 'Qué le piden al cabildo, con cortesía.');
  T('carta.p4', 'A formal goodbye.', 'Una despedida formal.');
  T('carta.s1', 'Dear members of the council: my name is ___', 'Estimados miembros del cabildo: me llamo ___');
  T('carta.s2', 'The ghost on the rooftops is not ___', 'El fantasma de las azoteas no es ___');
  T('carta.s3', 'We respectfully ask you ___', 'Les pedimos respetuosamente que ___');
  T('carta.s4', 'Yours sincerely, ___', 'Atentamente, ___');
  E('carta.board', 'Ollie’s letter (his words): «The ghost on the roofs is NOT a ghost. It’s a BIRD. A blue one. It’s sad because nobody talks to it. Please don’t put those screaming poles everywhere, that’s super mean. Thanks bye!!»');
  T('carta.model', 'Dear members of the council: My name is Ollie, and I live in {centro}. I am writing to you because the ghost on the rooftops is not a ghost: it is a little blue bird, and it is alone. Nobody talks to it, and that is why it shouts. We respectfully ask you not to put up bird-scarers, and to listen to it first. Yours sincerely, Ollie.',
    'Estimados miembros del cabildo: Me llamo Ollie y vivo en el Barrio del Faro. Les escribo porque el fantasma de las azoteas no es un fantasma: es un pajarito azul que está solo. Nadie le habla, y por eso grita. Les pedimos respetuosamente que no pongan ahuyentadores y que primero lo escuchen. Atentamente, Ollie.');
  E('carta.done', 'Is that my letter? It sounds SO fancy. Can I sign it twice?');
  // the doors of the Palacio Municipal; the session
  E('think.doors', 'The doors of the {cityhall} are open. Inside: the council chamber, and the brass line on the floor.');
  T('q.open', 'The council session is open. The only item on the agenda: the noise on the rooftops of the old center.', 'Se abre la sesión de cabildo. Único punto del orden del día: el ruido en las azoteas del centro.');
  T('garza.1', 'Thank you, secretary. {arriaga} has the floor.', 'Gracias, secretaria. Tiene la palabra el concejal Arriaga.');
  T('arri.1', 'Madam Mayor: since March, my neighbors in the center haven’t slept. I propose a bird-scarer on every roof. It is fast, and it is cheap.', 'Señora alcaldesa: desde marzo, mis vecinos del centro no duermen. Propongo instalar un ahuyentador en cada azotea. Es rápido y es barato.');
  T('garza.2', 'Now, comments from the public. Secretary, are there any letters?', 'Pasamos a los comentarios del público. Secretaria, ¿hay cartas?');
  T('q.letter', 'There is one letter, from a very young neighbor. It ends: «…We respectfully ask you to listen to it first. Yours sincerely, Ollie.»', 'Hay una carta, de un vecino muy joven. Termina así: «…Les pedimos respetuosamente que primero lo escuchen. Atentamente, Ollie.»');
  E('ol3.hall', 'That’s MY letter! In a real council! (Mom, stop shushing me.)');
  T('garza.3', 'Thank you. Does anyone else from the public wish to speak?', 'Gracias. ¿Alguien más del público desea hablar?');
  E('mom3.up', 'That’s us. Go on: say it for me. Just like we said at home.');
  E('think.momTry', 'Mom stands up. She takes a deep breath: she’s been practicing this one all week.');
  T('mom.try', 'Thank you for listening to us.', 'Gracias por escucharnos.');
  T('garza.mom', 'On the contrary, ma’am: thank you for coming.', 'Al contrario, señora: gracias a usted por venir.');
  E('mom3.after', 'I said it. Out loud. In a council chamber. I need to sit down.');
  T('arri.2', 'With all due respect: they are birds, and birds make noise. We need data, not feelings.', 'Con todo respeto: son pájaros, y los pájaros hacen ruido. Necesitamos datos, no sentimientos.');
  E('think.noaUp', '{noa} stands up. Her hands are shaking. Her voice isn’t.');
  T('noa.data1', 'I have data. I measured it myself, on the rooftops, for two weeks.', 'Yo tengo datos. Los medí yo misma, en las azoteas, durante dos semanas.');
  T('noa.data2', 'The bird-scarer is louder than the bird. And when it was switched off, the sparrows came back.', 'El ahuyentador hace más ruido que el pájaro. Y cuando lo apagaron, los gorriones regresaron.');
  T('garza.data', 'Very interesting, miss. The public has the floor again: go ahead.', 'Muy interesante, señorita. El público tiene otra vez la palabra: adelante.');
  E('think.debate', 'He has a point: the noise is real. Concede it first ({concEx}), then answer with {noa}’s data.');
  T('arri.3', 'You may be partly right… but my neighbors want to sleep! This doesn’t end here!', 'Aunque usted tenga algo de razón… ¡mis vecinos quieren dormir! ¡Esto no se acaba aquí!');
  T('q.noise', 'Order, please! …What is that noise? It’s coming from the microphone!', '¡Orden, por favor! …¿Qué es ese ruido? ¡Sale del micrófono!');
  E('think.orador', 'Every speech ever given in this hall, all at once: {orador}. It talks over everything. Concede first, then the order: {concEx}.');
  E('think.oradorAgain', 'It’s still talking over everyone. Concede first, then the order: {concEx}.');
  // the vote
  T('garza.vote', 'Silence, please. We will vote on the proposal: a Listening Minute, every day, at noon. Those in favor?', 'Silencio, por favor. Votamos la propuesta: un Minuto de Escucha, todos los días, al mediodía. ¿Quiénes están a favor?');
  T('arri.vote', 'I’m not completely convinced… but I’m in favor. Let’s listen.', 'Aunque no estoy convencido del todo… a favor. Escuchemos.');
  T('q.result', 'Passed unanimously.', 'Aprobada por unanimidad.');
  T('garza.close', 'The session is closed. Starting tomorrow, Meridiana will listen for one minute at noon.', 'Se levanta la sesión. A partir de mañana, Meridiana escuchará un minuto al mediodía.');
  T('noa.v3', 'We did it! But someone is missing: {eugenia}. The bird is hers… and she never has time.', '¡Lo logramos! Pero falta alguien: doña Eugenia. El pájaro es suyo… y ella nunca tiene tiempo.');
  E('dad3.vote', 'I clapped at the right moments. Mostly.');
  E('think.eugenia', '{eugenia} is on the plaza, by the bandstand, on the phone as always. She has to be in the dome tomorrow at noon.');
  // doña Eugenia
  T('eu.busy', 'Yes, yes, tomorrow! …No, not at noon, I’m busy at noon! …Hello? Hello?', '¡Sí, sí, mañana! …¡No, al mediodía no, al mediodía estoy ocupada! …¿Bueno? ¿Bueno?');
  T('eu.yes', 'Tomorrow at twelve. I’ll be there.', 'Mañana a las doce. Ahí estaré.');
  E('think.noon', 'Tomorrow at noon: the dome of the {cityhall}. The stairs are in the council chamber, in the corner.');
  // the dome at noon
  E('w3b.noon', 'The next day, at a quarter to twelve. Two hundred and fourteen steps up, the whole city lay at your feet.');
  T('noa.d0', 'It’s almost noon. Listen… it’s calling.', 'Ya casi es mediodía. Escucha… está llamando.');
  T('tor.rise', '“…hello?… I don’t have time… quickly… is anyone there?… GO AWAY!…”', '…¿bueno?… no tengo tiempo… rápido… ¿hay alguien?… ¡FUERA!…');
  E('think.storm', 'All the city’s words, whirling around the lantern: {tormenta}. Each turn it speaks with one district’s voice: speak in that voice.');
  E('ol3.again', 'Say it another way! Like on our street, remember?');
  // the bird, after the storm (its words whole in the language)
  E('think.bird', 'The storm is gone. On the railing, a small blue bird with a gold gem, looking at you.');
  E('w3b.bell', 'Noon. The bells of the city struck twelve, and then… nothing. The trams stopped. The market fell quiet. The typewriters rested. For one minute, all of Meridiana listened.');
  E('think.name', 'It hops onto your hand. It has never had a name.');
  E('ask.name', 'The bird has come to you. What will you call it?');
  T('bird.first', 'Hello. I’m not alone anymore.', 'Hola. Ya no estoy solo.');
  E('think.first', '{bird}’s first words that weren’t an echo.');
  E('w3b.groove', 'Then the minute ended, and the city came back: the tram’s bell, the market’s cries, the typewriters, the hospital’s soft beeps, the birds on every roof. But this time it sounded like music.');
  T('eu.fin1', 'Forgive me. Now I do have time for you.', 'Perdóname. Ahora sí tengo tiempo para ti.');
  E('think.eu', '{eugenia} switched off her phone. Nobody in the old center had ever seen that.');
  T('cel.fin', 'Someone spoke to it kindly.', 'Alguien le habló con cariño.');
  T('noa.fin', 'And for one minute, the whole city listened.', 'Y por un minuto, la ciudad entera escuchó.');
  E('mom3.fin', 'That was the most beautiful minute of my life.');
  E('dad3.fin', 'Ollie was quiet for a whole minute. That’s the real miracle.');
  E('ol3.fin', 'Hey! …Okay, fair.');
  E('w3b.end', 'That afternoon, the birds came back to the rooftops of the old center. {bird} chose a spot by {noa}’s window.');
  // the next morning: Noa's window
  E('w3b.morning', 'The next morning. {noa}’s window was open, and someone was on the sill.');
  T('noa.w1', 'Hello, hello! What did you hear today?', '¡Hola, hola! ¿Qué escuchaste hoy?');
  T('bird.w1', 'I heard the tram, the market… and you.', 'Escuché el tranvía, el mercado… y a ti.');
  T('noa.w2', 'Every morning I talk to it. And it answers: with words of its own.', 'Todas las mañanas le hablo. Y me contesta: con sus propias palabras.');
  E('think.party', 'Tonight there’s a party on the plaza of {viejo}. Time to say goodbye: the train leaves soon.');
  // the bird, any time after (its own words now)
  T('bird.s1', 'Hello! Today the sky has many clouds.', '¡Hola! Hoy el cielo tiene muchas nubes.');
  T('bird.s2', '{eugenia} brought me seeds. And she stayed to talk.', 'Doña Eugenia me trajo semillas. Y se quedó a platicar.');
  T('bird.s3', 'I listen to the city. It doesn’t shout so much anymore.', 'Escucho la ciudad. Ya no grita tanto.');
  T('bird.s4', 'At noon, everyone listens. I like noon.', 'Al mediodía, todos escuchan. Me gusta el mediodía.');
  T('bird.s5', '{noa} says the moon is far. How far is far?', 'Noa dice que la luna está lejos. ¿Qué tan lejos es lejos?');
  // the party on the plaza: goodbyes (the people of waves 1, 2 and 3)
  E('w3b.party', 'That evening, the plaza of the old center filled with lights, music and people. Everyone you had helped was there.');
  T('bye.ramon', 'That kettle still works! Say hello to your dad for me.', '¡Esa tetera sigue funcionando! Salúdame a tu papá.');
  T('bye.mari', 'At the market we hear each other now. Well… almost always.', 'En el mercado ahora sí nos escuchamos. Bueno… casi siempre.');
  T('bye.ibarra', 'Noise is sound that nobody hears. You heard it. Good luck.', 'El ruido es sonido que nadie escucha. Ustedes escucharon. Mucha suerte.');
  T('bye.valdes', 'Nobody shouts remedies in the waiting room anymore. Come back soon, but healthy!', 'Ya nadie grita remedios en la sala de espera. ¡Vuelva pronto, pero sano!');
  T('bye.solis', 'Tomorrow’s front page: «Meridiana listens». And it’s true.', 'La primera plana de mañana: «Meridiana escucha». Y es verdad.');
  T('bye.carmela', 'A hundred years of trams, and finally one minute of silence. What a gift.', 'Cien años de tranvía, y por fin un minuto de silencio. Qué regalo.');
  T('bye.camelia', 'The rooftops are full of birds again. Just like when I was a girl.', 'Las azoteas están llenas de pájaros otra vez. Como cuando yo era niña.');
  T('bye.iris', 'The rain barrel is full and the birdhouses are taken. Come back and see the garden!', '¡El tambo está lleno y las casitas, ocupadas! ¡Vuelve a ver el jardín!');
  T('bye.santi', 'I’m going to draw the bird with you. Every day, if I can!', '¡Voy a dibujar al pájaro contigo! ¡Todos los días, si puedo!');
  T('bye.aitana', 'Don’t worry about {noa}: I’ll make sure she eats. And she’ll make sure I sleep.', 'No te preocupes por Noa: yo me aseguro de que coma. Y ella, de que yo duerma.');
  T('bye.olmos', 'Your father’s letter is still in our files. A pleasure, really.', 'La constancia de su papá sigue en nuestro archivo. Un placer, de verdad.');
  E('think.bye', 'Goodbyes on the plaza: {n} of {all}.');
  E('think.byeDone', 'Everyone said goodbye in their own way. One more thing: Mom and Dad’s first class with {ivan}, at the university.');
  // Mom and Dad's first class (the parents: whole English; Iván: the language)
  E('w3b.class', 'The next morning, at the university café. Two new students, a little nervous, with brand-new notebooks.');
  T('ivan.c1', 'Hi, everyone! Today we’ll learn how to introduce ourselves: «My name is…, I’m from…». Slowly, no rush.', '¡Hola a todos! Hoy vamos a aprender a presentarnos: «Me llamo…, soy de…». Despacio, sin prisa.');
  E('dad3.c1', 'Kid, what did he say? He talks fast. Or I listen slow.');
  E('class.pick', 'What did {ivan} say? Tell Dad.');
  E('class.p1', 'Today you’ll learn how to introduce yourselves, slowly, with no rush.');
  E('class.p2', 'Today there’s a test on numbers.');
  E('class.p3', 'Class is cancelled today.');
  E('think.classNo', 'Not quite. He said: «{L:ivan.c1}»');
  E('mom3.c1', 'I’m going to practice my introduction every night. On your father.');
  T('ivan.c2', 'Very good! Next week: the market. Bring your questions… and your kettles.', '¡Muy bien! La próxima semana: el mercado. Traigan sus preguntas… y sus teteras.');
  E('dad3.c2', 'He knows about the kettle. Everyone in this city knows about the kettle.');
  E('think.train', 'Everything’s done. The train to Alba leaves from {street}’s station, by the platform.');
  // the train home
  T('noa.t1', 'You’re going back to Alba… Thank you. For everything. For speaking for me, and for teaching me to speak.', 'Te vas a Alba… Gracias. Por todo. Por hablar por mí, y por enseñarme a hablar.');
  E('mom3.t1', 'Call us. And when you call, speak {langName}: we’ll practice.');
  E('dad3.t1', 'You’re always welcome. And so is your guarantor letter.');
  E('ol3.t1', 'Next time, bring {mimo}’s cousin from the valley. If it has one.');
  T('noa.t2', 'Next time you come, I’ll show you the city. In my own words.', 'La próxima vez que vengas, yo te enseño la ciudad. Con mis propias palabras.');
  E('ride.bye1', 'Back on the line. The city got smaller in the window.');
  E('ride.bye2', 'A small blue bird flew beside the window for a long while…');
  E('ride.bye3', '…then it turned back, toward the dome. Toward {noa}’s window.');
  E('ride.bye4', 'Meridiana: as noisy as ever. But now it listens.');
  // the side quests
  T('quin.hi', 'The permits window is open. Next, please.', 'La ventanilla está abierta. Siguiente, por favor.');
  T('quin.chat', 'Your brother’s permit is in order. Saturday, from eight to ten. And they leave the plaza clean!', 'El permiso de su hermano está en regla. Sábado, de ocho a diez. ¡Y dejan la plaza limpia!');
  E('ol3.permit', 'Our team needs a field for Saturday! The plaza’s perfect. Can you ask city hall? I can’t ask, I’m ten. Well, almost.');
  E('ol3.permitDone', 'A real stamped permit! I’m framing it next to Dad’s guarantor letter.');
  T('ben.hi', 'Port operations. What can I do for you?', 'Operaciones del puerto. ¿Qué se le ofrece?');
  T('ben.chat', 'At noon the cranes stop. You can hear the seagulls from here.', 'Al mediodía las grúas se detienen. Desde aquí se oyen las gaviotas.');
  E('dad3.port1', 'My crane’s horn goes off right at noon, every day. Right in the middle of the Listening Minute. Can you ask the boss? She speaks fast.');
  E('port.pick', 'What did {benavides} say? Tell Dad.');
  E('port.p1', 'Of course: at noon the cranes stop for a minute; nobody works at that time.');
  E('port.p2', 'No: the cranes can never stop.');
  E('port.p3', 'Only on Sundays.');
  E('think.portNo', 'Not quite. She said: «{L:capitania.ask.r}»');
  E('dad3.port2', 'A minute of quiet, at the port? In my whole career, that’s a first.');
  T('arri.hear', 'Public hearing. Now I’m the one who listens. Come in, please.', 'Audiencia pública. Ahora yo soy el que escucha. Pase, por favor.');
  T('arri.chat', 'I sleep better now. Don’t tell anyone it was the birds.', 'Ahora duermo mejor. No le diga a nadie que fueron los pájaros.');
  T('arri.hearDone', 'It’s on the record. Thank you for your proposal.', 'Queda en el acta. Gracias por su propuesta.');
  T('garza.chat', 'The best session in years. And the shortest.', 'La mejor sesión en años. Y la más corta.');
  T('eu.chat3', 'I don’t have time to talk… well, a little. What do you need?', 'No tengo tiempo para platicar… bueno, un poquito. ¿Qué necesita?');
  // the battle: the tips, the bosses' lines
  E('din.booTip', 'A boo: your slips heal it (+2). Say it right, and it can’t heal.');
  E('din.ecoTip', 'An echo: while one is here, a repeat (the same thing again) is thrown back at you. Say it another way.');
  T('orador.over', 'BLAH, BLAH, BLAH! I HAVEN’T FINISHED!', '¡BLA, BLA, BLA! ¡NO HE TERMINADO!');
  T('orador.ouch', 'Hm… conceded… but…', 'Mmm… concedido… pero…');
  T('orador.quiet', '(its papers run out) …and therefore… and furthermore… and…', '(se le acaban las hojas) …y por lo tanto… y además… y…');
  T('orador.q1', 'BIRDS ONLY MAKE NOISE! NOISE IS NOISE!', '¡LOS PÁJAROS SOLO HACEN RUIDO! ¡RUIDO ES RUIDO!');
  T('orador.q2', 'NOBODY HAS TIME TO LISTEN!', '¡NADIE TIENE TIEMPO PARA ESCUCHAR!');
  T('orador.better', 'Conceded… I hadn’t thought of that.', 'Concedido… No lo había pensado.');
  T('orador.calm', '…I’ve run out of speech. I yield the floor.', '…Se me acabó el discurso. Cedo la palabra.');
  T('orador.huh', 'An order? We’re debating!', '¿Una orden? ¡Estamos debatiendo!');
  E('orador.tip', 'It talks over every order (×½). Concede first, then the order: {concEx} lands ×2.');
  E('orador.tip1', 'It argues: birds only make noise. Concede, then counter: {concEx}.');
  E('orador.tip2', 'Nobody has time to listen? Concede again, then counter: {concEx}.');
  T('orador.m1', 'Even if the birds make noise, they aren’t the problem: the problem is that nobody listens.', 'Aunque los pájaros hagan ruido, no son el problema: el problema es que nadie escucha.');
  T('orador.m2', 'Even if we’re all busy, a minute of listening costs nothing.', 'Aunque todos estemos ocupados, un minuto de escucha no cuesta nada.');
  T('tor.v.ask', '«CAN YOU…? CAN YOU…?» (the university’s voice)', '«¿PUEDES…? ¿PUEDES…?» (la voz de la universidad)');
  T('tor.v.adv', '«I RECOMMEND THAT… THAT…» (the hospital’s voice)', '«TE RECOMIENDO QUE… QUE…» (la voz del hospital)');
  T('tor.v.said', '«SHE SAYS THAT… SHE SAYS…» (the newsroom’s voice)', '«DICE QUE… DICE QUE…» (la voz del periódico)');
  T('tor.v.purp', '«SO THAT… SO THAT…» (the rooftops’ voice)', '«PARA QUE… PARA QUE…» (la voz de las azoteas)');
  T('tor.v.conc', '«EVEN IF… EVEN IF…» (city hall’s voice)', '«AUNQUE… AUNQUE…» (la voz del cabildo)');
  E('tor.tip', 'Each turn the storm speaks with one district’s voice: say your order in that voice and it lands ×2. Its echoes throw your repeats back.');
  E('tor.tipV.ask', 'The university’s voice: ask it, {askEx} (×2).');
  E('tor.tipV.adv', 'The hospital’s voice: as advice, {adviceEx} (×2).');
  E('tor.tipV.said', 'The newsroom’s voice: pass it on, {msgEx} (×2).');
  E('tor.tipV.purp', 'The rooftops’ voice: with a purpose, {purpEx} (×2).');
  E('tor.tipV.conc', 'City hall’s voice: concede first, {concEx} (×2).');
  T('tor.ouch', 'In my… own… voice…', 'Con mi… propia… voz…');
  T('tor.clear', '(the storm thins out… and in the middle, a small blue bird)', '(la tormenta se deshace… y en medio, un pajarito azul)');
  T('bird.q1', '…I DON’T HAVE TIME!… I DON’T HAVE TIME!…', '…¡NO TENGO TIEMPO!… ¡NO TENGO TIEMPO!…');
  T('bird.q2', '…IS ANYONE THERE?… IS ANYONE THERE?…', '…¿HAY ALGUIEN?… ¿HAY ALGUIEN?…');
  T('bird.q3', '…WHY DOES NOBODY ANSWER ME?…', '…¿POR QUÉ NADIE ME CONTESTA?…');
  E('bird.tip1', '{mimo} won’t attack it: it only knows the words it heard. Answer it kindly, in your own words: you do have time.');
  E('bird.tip2', 'Tell it someone is here: you, {mimo}, {noa}…');
  E('bird.tip3', 'Tell it why nobody answered, and that now somebody will.');
  E('bird.tipOff', 'It’s listening… Tell it about time, about being here, about answering it.');
  T('bird.m1', 'I do have time. I’m here.', 'Yo sí tengo tiempo. Aquí estoy.');
  T('bird.m2', 'Yes, we’re here. We came to listen to you.', 'Sí, aquí estamos. Venimos a escucharte.');
  T('bird.m3', 'Nobody answered because the city wasn’t listening. Now we are.', 'Nadie te contestaba porque la ciudad no escuchaba. Ahora sí te escuchamos.');
  T('bird.better', '…really?…', '…¿de… verdad?…');
  // (calm, it says the last thing it heard from the hall below: Mom's first words, still an echo; its own come at noon)
  T('bird.calm', '…thank you… for listening to us…', '…gracias… por escucharnos…');
  T('bird.huh', '…why… are you shouting?…', '…¿por qué… gritas?…');

  // ------------------------------------------------------------ the tasks: TALK scenes
  // Mom's statement, said for her (formal: to the council)
  S('mama3', { who: 'garza', reg: 'formal', turns: [
    { id: 'state', goal: 'Say Mom’s statement for her, formally: the noise is a real problem, but scaring the birds away isn’t the solution ({concEx}).', need: ['conc'], react: [R('r')] },
    { id: 'ask', goal: 'Ask the council politely to listen to the bird first, before they vote ({condEx}).', need: ['cond'], react: [R('r')] }] });
  T('mama3.state.a', 'The lady has the floor. Will you speak for her?', 'Tiene la palabra la señora. ¿Usted hablará por ella?');
  T('mama3.state.s', 'Even if the noise ___, ___', 'Aunque el ruido ___, ___');
  T('mama3.state.e', 'Even if the noise is a problem, scaring the birds away is not the solution.', 'Aunque el ruido sea un problema, espantar a los pájaros no es la solución.');
  T('mama3.state.m', 'Madam Mayor: even if the noise is a real problem, scaring the birds away is not the solution. My children don’t sleep either, but the birds aren’t to blame.',
    'Señora alcaldesa: aunque el ruido sea un problema de verdad, espantar a los pájaros no es la solución. Mis hijos tampoco duermen, pero los pájaros no tienen la culpa.');
  T('mama3.state.r', 'That is a fair point. Go on, please.', 'Es un buen punto. Continúe, por favor.');
  T('mama3.ask.a', 'Anything else you would like to ask the council?', '¿Algo más que quieran pedirle al Cabildo?');
  T('mama3.ask.s', 'Could you ___?', '¿Podrían ___?');
  T('mama3.ask.e', 'Could you listen to the bird first?', '¿Podrían escuchar al pájaro primero?');
  T('mama3.ask.m', 'We ask you just one thing: could you listen to the bird before you vote?', 'Les pedimos una sola cosa: ¿podrían escuchar al pájaro antes de votar?');
  T('mama3.ask.r', 'We will take it into account. Thank you, both of you.', 'Lo tomaremos en cuenta. Muchas gracias a ustedes.');
  // the debate with Arriaga (formal)
  S('debate', { who: 'arriaga', reg: 'formal', turns: [
    { id: 'concede', goal: 'Concede {arriaga}’s point and counter it ({concEx}): the noise is real, but {noa}’s data says the bird-scarers are louder than the bird.', need: ['conc'], react: [R('r')] },
    { id: 'propose', goal: 'Propose the Listening Minute: every day at noon, one minute of quiet in the whole city, so that we can finally hear the bird ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] }] });
  T('debate.concede.a', 'Birds make noise. That is a fact. What do you say to that?', 'Los pájaros hacen ruido. Eso es un hecho. ¿Qué me dice a eso?');
  T('debate.concede.s', 'Even if ___, the data says that ___', 'Aunque ___, los datos dicen que ___');
  T('debate.concede.e', 'Even if the birds make noise, the bird-scarers make more noise.', 'Aunque los pájaros hagan ruido, los ahuyentadores hacen más ruido.');
  T('debate.concede.m', 'Councilman, even if you are right that there is noise, {noa}’s data says that the bird-scarers make more noise than the bird.', 'Concejal, aunque usted tenga razón en que hay ruido, los datos de Noa dicen que los ahuyentadores hacen más ruido que el pájaro.');
  T('debate.concede.r', 'Hmm… numbers don’t lie. So what do you propose?', 'Mmm… los números no mienten. ¿Y qué propone entonces?');
  T('debate.propose.a', 'So what do you propose?', '¿Y qué propone entonces?');
  T('debate.propose.s', 'I propose ___ so that ___', 'Propongo ___ para que ___');
  T('debate.propose.e', 'I propose a minute of silence at noon so that we can hear the bird.', 'Propongo un minuto de silencio al mediodía para que podamos escuchar al pájaro.');
  T('debate.propose.m', 'I propose a Listening Minute: every day, at noon, one minute of silence in the whole city, so that we finally listen to the bird.', 'Propongo un Minuto de Escucha: cada día, al mediodía, un minuto de silencio en toda la ciudad, para que por fin escuchemos al pájaro.');
  T('debate.propose.r', 'One minute… It isn’t much time. And it costs nothing. Hmm.', 'Un minuto… Es poco tiempo. Y no cuesta nada. Mmm.');
  // doña Eugenia (formal)
  S('eugenia3', { who: 'eugenia', reg: 'formal', turns: [
    { id: 'tell', goal: 'Tell her about the Listening Minute tomorrow at noon, and that the voice on the roof is the bird from her egg.', react: [R('r')] },
    { id: 'come', goal: 'She says she never has time. Concede it, then ask her politely to come anyway ({concEx}, {condEx}).', need: ['conc', 'cond'], react: [R('r')] }] });
  T('eugenia3.tell.a', 'What is it? Quickly, I don’t have time!', '¿Qué pasa? ¡Rápido, que no tengo tiempo!');
  T('eugenia3.tell.s', '{eugenia}, tomorrow at noon ___', 'Doña Eugenia, mañana a mediodía ___');
  T('eugenia3.tell.e', 'The bird on the roof is the one from your egg.', 'El pájaro de la azotea es el de su huevo.');
  T('eugenia3.tell.m', '{eugenia}, the voice on the roof is the bird that hatched from your egg. Tomorrow at noon there is a Listening Minute in the dome.', 'Doña Eugenia, la voz de la azotea es el pájaro que nació de su huevo. Mañana a mediodía hay un Minuto de Escucha en la cúpula.');
  T('eugenia3.tell.r', 'My… bird? The one from the greenhouse? But… I never had time for it.', '¿Mi… pájaro? ¿El del invernadero? Pero… yo nunca tuve tiempo para él.');
  T('eugenia3.come.a', 'I never have time. I don’t have time for myself.', 'Yo nunca tengo tiempo. Ni para mí.');
  T('eugenia3.come.s', 'Even if you don’t have time, could you ___?', 'Aunque usted no tenga tiempo, ¿podría ___?');
  T('eugenia3.come.e', 'Even if you don’t have time, could you come tomorrow?', 'Aunque usted no tenga tiempo, ¿podría venir mañana?');
  T('eugenia3.come.m', 'Even if you don’t have much time, could you come tomorrow at noon? It’s only one minute, and it’s waiting for you.', 'Aunque usted no tenga mucho tiempo, ¿podría venir mañana a mediodía? Es solo un minuto, y él la está esperando.');
  T('eugenia3.come.r', '…One minute. All right.', '…Un minuto. Está bien.');
  // the permit for Ollie's team (formal)
  S('permiso', { who: 'quintanilla', reg: 'formal', turns: [
    { id: 'need', goal: 'Ask her for a permit for Ollie’s football team to play a match on the plaza on Saturday morning ({condEx}).', need: ['cond'], react: [R('r')], read: (t, l) => X.permitRead(t, l) },
    { id: 'but', goal: 'She says there’s often a market on the plaza. Concede it, and propose a time that works ({concEx}).', need: ['conc'], react: [R('r')], read: (t, l) => X.permitRead(t, l, { notDay: 5 }) }] });
  T('permiso.need.a', 'What do you need?', '¿Qué trámite necesita?');
  T('permiso.need.s', 'I would like ___', 'Quisiera ___');
  T('permiso.need.e', 'I would like a permit to play football on the plaza on Saturday.', 'Quisiera un permiso para jugar fútbol en la plaza el sábado.');
  T('permiso.need.m', 'Good morning. I would like to ask for a permit for my brother’s football team: they want to play a match on the plaza on Saturday morning.', 'Buenos días. Quisiera pedir un permiso para el equipo de fútbol de mi hermano: quieren jugar un partido en la plaza el sábado en la mañana.');
  T('permiso.need.r', 'There is often a market on the plaza… That will be difficult.', 'En la plaza casi siempre hay mercado… Va a estar difícil.');
  T('permiso.but.a', 'There’s a market on the plaza. I don’t know…', 'Hay mercado en la plaza. No sé…');
  T('permiso.but.s', 'Even if ___, ___', 'Aunque ___, ___');
  T('permiso.but.e', 'Even if there is a market, the match can be early.', 'Aunque haya mercado, el partido puede ser temprano.');
  T('permiso.but.m', 'Even if there is a market on Saturdays, the match would be early, from eight to ten, before they set up the stalls.', 'Aunque los sábados haya mercado, el partido sería temprano, de ocho a diez, antes de que pongan los puestos.');
  T('permiso.but.r', 'Hmm… that early, before the stalls. All right: here is your permit, stamped.', 'Mmm… tan temprano, antes de los puestos. Está bien: aquí tiene su permiso, sellado.');
  // the port: interpreting for Dad (formal)
  S('capitania', { who: 'benavides', reg: 'formal', turns: [
    { id: 'ask', goal: 'Say what Dad asks: during the Listening Minute, at noon, could the cranes switch off their horns? Concede that the cranes need them ({concEx}).', need: ['conc'], react: [R('r')] }] });
  T('capitania.ask.a', 'Port operations. What can I do for you?', 'Operaciones del puerto. ¿Qué se le ofrece?');
  T('capitania.ask.s', 'Even if the cranes ___, could you ___?', 'Aunque las grúas ___, ¿podrían ___?');
  T('capitania.ask.e', 'Even if the cranes need the alarm, could you switch it off for a minute at noon?', 'Aunque las grúas necesiten la alarma, ¿podrían apagarla un minuto al mediodía?');
  T('capitania.ask.m', 'Good afternoon. My dad works on the cranes. Even if the cranes need their alarm, could you switch it off during the Listening Minute, at noon?', 'Buenas tardes. Mi papá trabaja en las grúas. Aunque las grúas necesiten la alarma, ¿podrían apagarla durante el Minuto de Escucha, al mediodía?');
  T('capitania.ask.r', 'Of course. At noon the cranes stop for a minute; for safety, nobody works at that time.', 'Claro que sí. Al mediodía las grúas se detienen un minuto; por seguridad, a esa hora ya nadie trabaja.');
  // a public hearing (formal)
  S('audiencia', { who: 'arriaga', reg: 'formal', turns: [
    { id: 'opinion', goal: 'Today’s hearing: live music on the plaza on Sundays. Give your opinion, formally, and concede the other side’s point ({concEx}).', need: ['conc'], react: [R('r')] },
    { id: 'propose', goal: 'Propose a rule so that both sides are happy ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] }] });
  T('audiencia.opinion.a', 'Today’s topic: live music on the plaza on Sundays. Some neighbors are for it, others against. What is your opinion?', 'El tema de hoy: música en vivo en la plaza los domingos. Unos vecinos están a favor, otros en contra. ¿Cuál es su opinión?');
  T('audiencia.opinion.s', 'Even if the music ___, ___', 'Aunque la música ___, ___');
  T('audiencia.opinion.e', 'Even if the music makes noise, I think it’s a good idea.', 'Aunque la música haga ruido, me parece una buena idea.');
  T('audiencia.opinion.m', 'In my opinion, even if the music makes some noise, on Sundays the plaza belongs to everyone, and music is a way of listening too.', 'En mi opinión, aunque la música haga algo de ruido, los domingos la plaza es de todos, y la música también es una forma de escuchar.');
  T('audiencia.opinion.r', 'Thank you. Do you have a proposal?', 'Gracias. ¿Tiene alguna propuesta?');
  T('audiencia.propose.a', 'Do you have a proposal?', '¿Tiene alguna propuesta?');
  T('audiencia.propose.s', 'I propose that ___ so that ___', 'Propongo que ___ para que ___');
  T('audiencia.propose.e', 'I propose that the music ends at nine so that the neighbors can sleep.', 'Propongo que la música termine a las nueve para que los vecinos duerman.');
  T('audiencia.propose.m', 'I propose that the music ends at nine at night, so that the neighbors can rest.', 'Propongo que la música termine a las nueve de la noche, para que los vecinos puedan descansar.');
  T('audiencia.propose.r', 'Very reasonable. It goes on the record.', 'Muy razonable. Queda en el acta.');
  // the wants (es)
  w('mama3.state', 'es', { lemmas: ['ruido', 'problema', 'pájaro', 'espantar', 'solución', 'dormir', 'ahuyentar', 'culpa', 'hijo'] });
  w('mama3.ask', 'es', { lemmas: ['escuchar', 'primero', 'pájaro', 'votar', 'antes', 'pedir', 'oír'] });
  w('debate.concede', 'es', { lemmas: ['ruido', 'pájaro', 'dato', 'ahuyentador', 'razón', 'Noa', 'más', 'medir', 'medición'] });
  w('debate.propose', 'es', { lemmas: ['minuto', 'mediodía', 'silencio', 'escuchar', 'ciudad', 'día', 'proponer', 'escucha'] });
  w('eugenia3.tell', 'es', { lemmas: ['pájaro', 'huevo', 'voz', 'azotea', 'mediodía', 'minuto', 'cúpula', 'invernadero', 'nacer', 'escucha'] });
  w('eugenia3.come', 'es', { lemmas: ['venir', 'mañana', 'mediodía', 'minuto', 'tiempo', 'esperar', 'cúpula', 'poder', 'subir'] });
  w('permiso.need', 'es', { lemmas: ['permiso', 'equipo', 'fútbol', 'partido', 'jugar', 'plaza', 'sábado', 'hermano'] });
  w('permiso.but', 'es', { lemmas: ['mercado', 'temprano', 'hora', 'ocho', 'diez', 'partido', 'antes', 'mañana', 'puesto'] });
  w('capitania.ask', 'es', { lemmas: ['grúa', 'alarma', 'apagar', 'mediodía', 'minuto', 'papá', 'trabajar', 'bocina', 'escucha', 'claxon'] });
  w('audiencia.opinion', 'es', { lemmas: ['música', 'plaza', 'domingo', 'ruido', 'idea', 'vecino', 'escuchar', 'opinión', 'bueno'] });
  w('audiencia.propose', 'es', { lemmas: ['terminar', 'hora', 'nueve', 'noche', 'vecino', 'dormir', 'descansar', 'música', 'acabar'] });
  // Ollie's letter's four points (graded like a writing task: MAIL.grade)
  const LET = { es: [{ want: { lemmas: ['Ollie', 'llamar', 'vivir', 'vecino', 'hermano', 'escribir', 'niño', 'Faro'] }, en: 'who is writing' }, { want: { lemmas: ['pájaro', 'pajarito', 'fantasma', 'azul', 'ave', 'solo', 'repetir', 'hablar'] }, en: 'what the «ghost» really is' },
    { want: { lemmas: ['pedir', 'ahuyentador', 'poner', 'escuchar', 'rogar', 'favor', 'instalar', 'solicitar'] }, en: 'what you ask the council' }, { want: { lemmas: ['atentamente', 'agradecer', 'saludo', 'cordial', 'gracias', 'despedir'] }, en: 'a formal goodbye' }] };

  // ------------------------------------------------------------ the structure (wave 3b): a concession
  const B0 = '(?<![A-Za-zÀ-ÿ])', E0 = '(?![A-Za-zÀ-ÿ])';
  X.STRUCT.es = X.STRUCT.es || {};
  Object.assign(X.STRUCT.es, {
    conc: new RegExp(`${B0}(?:aunque|a\\s+pesar\\s+de\\s+que|si\\s+bien|aun\\s+cuando|por\\s+m[aá]s\\s+que|pese\\s+a\\s+que)${E0}`, 'i'),
  });
  Object.assign(X.NEED_TIP, {
    conc: { es: 'Concede first with «aunque…»: «Aunque el ruido sea un problema, espantar a los pájaros no es la solución» (the subjunctive for "even if", the indicative for a fact you accept: both are right here; «…, pero…» alone is fine Spanish, but this one asks for the concession).' },
  });
  // (pt: «apesar de» + the infinitive is right, no mood to check; de: an «obwohl» clause ends with its verb)
  X.NEED.conc = Object.fromEntries(LANGS.map(l => [l, (text, r) => needConc(text, l, r)]));
  function needConc(text, l, r) {
    const D = X.STRUCT[l] || {}, t = String(text || '');
    if (D.concInf && D.concInf.test(t)) return null;
    let v = null; try { v = X.structCheck('conc', t, l); } catch (e) { v = null; }
    // (the grader's own «order» error is the same slip: counted once, as in mer_text3.js need3)
    if (l === 'de' && !v && X.deOrder) { const o = X.deOrder(t, ['obwohl', 'obgleich', 'obschon', 'auch\\s+wenn', 'selbst\\s+wenn']); if (o) return r && (r.errors || []).some(e => /^order/.test(String(e.code || ''))) ? Object.assign(o, { dup: true }) : o; }
    return v;
  }
  // the twins: natural language that skips the structure (a B with the tip); either mood after «aunque» is right in Spanish
  X.NEEDTWINS.es = (X.NEEDTWINS.es || []).concat([['mama3.state', 'Aunque el ruido sea un problema, espantar a los pájaros no es la solución.', 'ok'], ['mama3.state', 'El ruido es un problema, pero espantar a los pájaros no es la solución.', 'miss'],
    ['debate.concede', 'Aunque usted tiene razón, los ahuyentadores hacen más ruido que el pájaro.', 'ok'], ['eugenia3.come', 'Usted no tiene tiempo, pero ¿podría venir mañana?', 'miss']]);
  // the register twins: casual to the landlady and to the councilman (a real mistake)
  X.TWINS.es.push(['eugenia3.come', 'Oye, aunque no tengas tiempo, ¿vienes mañana?'], ['debate.concede', 'Mira, aunque tienes razón, los ahuyentadores hacen más ruido.']);
  // the bosses' questions: el Orador Eterno's two arguments (a concession and a counter), the bird's three calls (any kind answer)
  X.BOSS.es = Object.assign(X.BOSS.es || {}, {
    o1: ['pájaro', 'ruido', 'problema', 'escuchar', 'cantar', 'ave', 'hacer', 'molestar', 'ruidoso'],
    o2: ['tiempo', 'minuto', 'escuchar', 'ocupado', 'costar', 'nada', 'nadie', 'tener', 'prisa'],
    b1: ['tiempo', 'aquí', 'estar', 'escuchar', 'quedarse', 'contigo', 'ahora', 'siempre', 'tener', 'esperar'],
    b2: ['aquí', 'estar', 'alguien', 'nosotros', 'hola', 'venir', 'amigo', 'contigo', 'escuchar', 'yo'],
    b3: ['hablar', 'contestar', 'escuchar', 'amigo', 'cariño', 'perdón', 'ahora', 'nadie', 'ciudad', 'responder', 'oír'],
  });
  X.BOSSTESTS.es = (X.BOSSTESTS.es || []).concat([['din_orador', 'o1', 'Aunque los pájaros hagan ruido, no son el problema.', 'S'], ['din_orador', 'o1', 'Los pájaros hacen ruido, pero no son el problema.', 'B'],
    ['din_orador', 'o2', 'Aunque estemos ocupados, un minuto de escucha no cuesta nada.', 'S'], ['din_orador', 'o2', 'Estamos ocupados. Un minuto no cuesta nada.', 'B'],
    ['din_tormenta', 'b1', 'Yo sí tengo tiempo. Aquí estoy.', 'S'], ['din_tormenta', 'b3', 'Nadie te contestaba porque nadie escuchaba. Ahora sí te escuchamos.', 'S']]);
  X.LET3 = LET;

  // ------------------------------------------------------------ check (wave 3b's own tables, on top of MERTXT.check's)
  const NAMES3B = ['salon', 'cupula', 'orador', 'tormenta', 'minute'], CARDS3B = ['agenda', 'noaData3', 'acuerdo', 'permit'], KINDS3B = ['din_abu', 'din_eco', 'din_orador', 'din_tormenta'];
  function check3b(langs = LANGS) {
    const out = [];
    for (const l of langs) {
      for (const k of NAMES3B) if ((X.NAMES[k] || {})[l] === undefined) out.push(`${l}: name ${k}`);
      for (const k of CARDS3B) { const c = X.CARDS[k] || {}; if (!c[l]) out.push(`${l}: card ${k}`); if (!(c.tag || {})[l]) out.push(`${l}: card ${k}'s tag`); }
      if (!(X.STRUCT[l] || {}).conc) out.push(`${l}: structure conc`);
      if (!(X.NEED_TIP.conc || {})[l]) out.push(`${l}: structure tip conc`);
      if (!(X.NEEDTWINS[l] || []).some(([k]) => /^(mama3|debate|eugenia3|permiso|capitania|audiencia)\./.test(k))) out.push(`${l}: wave 3b structure twins`);
      for (const p of PM.fragCheck(l)) out.push(p);
      for (const k of ['o1', 'o2', 'b1', 'b2', 'b3']) if (!(X.BOSS[l] || {})[k]) out.push(`${l}: boss words ${k}`);
      if (!(X.BOSSTESTS[l] || []).some(([k]) => k === 'din_orador')) out.push(`${l}: el Orador's answer tests`);
      if (!(X.BOSSTESTS[l] || []).some(([k]) => k === 'din_tormenta')) out.push(`${l}: the bird's answer tests`);
      for (const k of KINDS3B) if (!(X.DIN_WORDS[l] || {})[k]) out.push(`${l}: noise creature ${k}`);
      if (l !== 'es') for (const k of KINDS3B) if (!(X.LORE[l] || {})[k]) out.push(`${l}: lore ${k}`);
      if (!(X.LET3[l] || []).length) out.push(`${l}: the letter's points`);
      if ((X.QV[l] || {}).concEx === undefined) out.push(`${l}: slot word concEx`);
    }
    return out;
  }
  // ------------------------------------------------------------ the permit window follows what you asked for (R2)
  // Sra. Quintanilla's reply and the stamped card name the day and the hours the player asked for, when the game can read them (a day's name,
  // «de nueve a once», «from 3 to 5», 十点到十二点…), and fall back to Saturday, 8:00–10:00. The asking turns' `read` hook (mer_text.js scene())
  // calls X.permitRead; X.permitApply(lang, ask) rewrites the reply and the card from their first-written text.
  const PM = (() => {
    const DAYS = {
      en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
      pt: ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'],
      de: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
      zh: [['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['日', 'rì']].map(([c, p]) => `[星期${c}|xīng qī ${p}]`),
      ja: [['月', 'げつ'], ['火', 'か'], ['水', 'すい'], ['木', 'もく'], ['金', 'きん'], ['土', 'ど'], ['日', 'にち']].map(([c, p]) => `[${c}曜日|${p}ようび]`),
    };
    const WORDS = {
      en: 'one two three four five six seven eight nine ten eleven twelve'.split(' '),
      es: 'una dos tres cuatro cinco seis siete ocho nueve diez once doce'.split(' '),
      pt: 'uma duas três quatro cinco seis sete oito nove dez onze doze'.split(' '),
      de: 'eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf'.split(' '),
    };
    const ZH = ['', ['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ']];
    const zhN = n => {
      if (n <= 9) { const o = n === 2 ? ['两', 'liǎng'] : ZH[n]; return `[${o[0]}|${o[1]}]`; }
      const a = Math.floor(n / 10), b = n % 10;
      return `[${(a > 1 ? ZH[a][0] : '') + '十' + (b ? ZH[b][0] : '')}|${(a > 1 ? ZH[a][1] + ' ' : '') + 'shí' + (b ? ' ' + ZH[b][1] : '')}]`;
    };
    const JK = ['', ['一', 'いち'], ['二', 'に'], ['三', 'さん'], ['四', 'よ'], ['五', 'ご'], ['六', 'ろく'], ['七', 'しち'], ['八', 'はち'], ['九', 'く']];
    const jaN = n => {
      if (n <= 9) return `[${JK[n][0]}時|${JK[n][1]}じ]`;
      const a = Math.floor(n / 10), b = n % 10;
      return `[${(a > 1 ? JK[a][0] : '') + '十' + (b ? JK[b][0] : '')}時|${(a > 1 ? JK[a][1] : '') + 'じゅう' + (b ? JK[b][1] : '')}じ]`;
    };
    const word = (l, n) => (l === 'zh' ? zhN(n) : l === 'ja' ? jaN(n) : n >= 1 && n <= 12 ? WORDS[l][n - 1] : String(n));
    const DEF = { day: 5, from: 8, to: 10 };
    // what each language writes (c: the reply's fragment, k: the card's)
    const FMT = {
      en: { c: a => `${DAYS.en[a.day]}, from ${word('en', a.from)} to ${word('en', a.to)}.`, k: a => `${DAYS.en[a.day]}, from ${a.from}:00 to ${a.to}:00.` },
      es: { c: a => `${DAYS.es[a.day]}, de ${word('es', a.from)} a ${word('es', a.to)}.`, k: a => `${DAYS.es[a.day]}, de ${a.from}:00 a ${a.to}:00.` },
      pt: { c: a => `${DAYS.pt[a.day]}, ${a.from === 1 ? 'da' : 'das'} ${word('pt', a.from)} ${a.to === 1 ? 'à' : 'às'} ${word('pt', a.to)}.`, k: a => `${DAYS.pt[a.day]}, ${a.from === 1 ? 'da' : 'das'} ${a.from}h ${a.to === 1 ? 'à' : 'às'} ${a.to}h.` },
      de: { c: a => `${DAYS.de[a.day]}, von ${word('de', a.from)} bis ${word('de', a.to)}.`, k: a => `${DAYS.de[a.day]}, ${a.from}:00 bis ${a.to}:00 Uhr.` },
      zh: { c: a => `${DAYS.zh[a.day]} ${zhN(a.from)} [点|diǎn] [到|dào] ${zhN(a.to)} [点|diǎn] 。`, k: a => `${DAYS.zh[a.day]} ${a.from}:00 [至|zhì] ${a.to}:00 。` },
      ja: { c: a => `${DAYS.ja[a.day]} の ${jaN(a.from)} から ${jaN(a.to)} まで 。`, k: a => `${DAYS.ja[a.day]} ${a.from}:00 〜 ${a.to}:00 。` },
    };
    // what was typed, in the form to read: es / pt / de lowercased without accents; zh / ja as the typed characters, or (typed in pinyin / rōmaji)
    // the toneless letters with the spaces gone, so «xīng qī tiān» and «nichiyōbi» read like 星期天 and 日曜日
    const HAS_CJK = /[぀-ヿ㐀-鿿]/;
    const norm = (s, l) => {
      s = String(s || '');
      if (l === 'zh' || l === 'ja') {
        if (HAS_CJK.test(s)) return { chars: s.replace(/\s+/g, ''), roman: '' };
        let c = ''; try { if (typeof CJK !== 'undefined' && CJK.canon) c = CJK.canon(s, l); } catch (e) { /* */ }
        const raw = s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9:]/g, '');
        return { chars: '', roman: raw + ' ' + String(c || '') };
      }
      return { chars: s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), roman: '' };
    };
    const DAYRE = {
      es: /lunes|martes|miercoles|jueves|viernes|sabado|domingo/, pt: /segunda|terca|quarta|quinta|sexta|sabado|domingo/,
      de: /montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag/,
      zh: /(?:星期|周|礼拜)([一二三四五六日天])/, ja: /([月火水木金土日])曜|(げつ|か|すい|もく|きん|ど|にち)よう/,
    };
    const DAYIX = {
      es: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'], pt: ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'],
      de: ['montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonntag'],
    };
    const ZHD = { yi: 0, er: 1, san: 2, si: 3, wu: 4, liu: 5, ri: 6, tian: 6 };
    const JAD = { getsu: 0, ka: 1, sui: 2, moku: 3, kin: 4, do: 5, nichi: 6 };
    const dayOf = (n, l) => {
      let m;
      if (l === 'zh' || l === 'ja') {
        if (n.chars) {
          m = DAYRE[l].exec(n.chars); if (!m) return null;
          return l === 'zh' ? { 一: 0, 二: 1, 三: 2, 四: 3, 五: 4, 六: 5, 日: 6, 天: 6 }[m[1]] : m[1] ? '月火水木金土日'.indexOf(m[1]) : ['げつ', 'か', 'すい', 'もく', 'きん', 'ど', 'にち'].indexOf(m[2]);
        }
        if (l === 'zh') { m = /(?:xingqi|zhou|libai)(yi|er|san|si|wu|liu|ri|tian)/.exec(n.roman); return m ? ZHD[m[1]] : null; }
        m = /(getsu|ka|sui|moku|kin|do|nichi)you?bi/.exec(n.roman); return m ? JAD[m[1]] : null;
      }
      m = DAYRE[l].exec(n.chars); if (!m) return null;
      return DAYIX[l].indexOf(m[0] === 'sonnabend' ? 'samstag' : m[0]);
    };
    const NUMW = {
      es: { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 },
      pt: { duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 },
      de: { zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12 },
    };
    const ZHV = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    const zhVal = s => { const m = /^(二)?十([一二三四五六七八九])?$/.exec(s); if (m) return (m[1] ? 2 : 1) * 10 + (m[2] ? ZHV[m[2]] : 0); return ZHV[s] || 0; };
    const JAK = { いち: 1, に: 2, さん: 3, よ: 4, ご: 5, ろく: 6, しち: 7, なな: 7, はち: 8, く: 9, じゅういち: 11, じゅうに: 12, じゅう: 10 };
    const ZHR = { yi: 1, er: 2, liang: 2, san: 3, si: 4, wu: 5, liu: 6, qi: 7, ba: 8, jiu: 9, shi: 10, shiyi: 11, shier: 12 };
    const JAR = { ichi: 1, ni: 2, san: 3, yo: 4, shi: 4, go: 5, roku: 6, shichi: 7, nana: 7, hachi: 8, ku: 9, ju: 10, juichi: 11, juni: 12 };
    // a bare digit counts as an hour only with its marker (:00, h, Uhr, 点, 時, a.m.) or beside the «to» between the two times
    const DIGIT_OK = {
      es: /(?:\blas?|\ba|\bde|desde|hasta)\s*$|^\s*(?::|h\b|\ba\b|hs\b|am\b|pm\b)/, pt: /(?:\bàs?|\bas?|\bdas?|\bde|\baté|desde)\s*$|^\s*(?::|h\b|\bàs?\b|\bas?\b|\baté\b)/,
      de: /(?:\bum|\bvon|\bab|\bbis|\bgegen)\s*$|^\s*(?::|uhr|h\b|\bbis\b)/,
    };
    const hoursOf = (n, l) => {
      const out = [], s = n.chars; let re, m;
      const dur = rest => /^\s*(?:horas?|stunden?|minut|minuten|hours?)/.test(rest);
      if (l === 'zh' || l === 'ja') {
        if (s) {
          re = l === 'zh' ? /(\d{1,2})(?::\d\d)?|((?:二)?十[一二三四五六七八九]?|[一二两三四五六七八九])(?:点|點|时|時)/g
            : /(\d{1,2})(?::\d\d|時)?|((?:二)?十[一二三四五六七八九]?|[一二三四五六七八九])時|(じゅういち|じゅうに|じゅう|いち|に|さん|よ|ご|ろく|しち|なな|はち|く)じ/g;
          while ((m = re.exec(s))) {
            const rest = s.slice(m.index + m[0].length, m.index + m[0].length + 9), before = s.slice(Math.max(0, m.index - 2), m.index);
            if (m[1] !== undefined) {
              if (/^(?:个|個|小时|小時|時間|分|年|月|号|號|日|人)/.test(rest)) continue;
              if (!/[:時点點]/.test(m[0]) && !/^(?:到|至|から|-|~|〜|－)/.test(rest) && !/(?:到|至|から|-|~|〜|－)$/.test(before)) continue;
            }
            const v = m[1] !== undefined ? +m[1] : l === 'zh' ? zhVal(m[2]) : m[3] ? JAK[m[3]] : zhVal(m[2]);
            if (v >= 0 && v <= 24) out.push(v);
          }
        } else if (n.roman) {
          const r = n.roman.split(' ')[0];
          re = l === 'zh' ? /(\d{1,2})dian|(shiyi|shier|shi|liang|yi|er|san|si|wu|liu|qi|ba|jiu)dian/g : /(\d{1,2})ji|(juichi|juni|ju|ichi|ni|san|yo|shi|go|roku|shichi|nana|hachi|ku)ji/g;
          while ((m = re.exec(r))) { const v = m[1] !== undefined ? +m[1] : (l === 'zh' ? ZHR : JAR)[m[2]]; if (v >= 0 && v <= 24) out.push(v); }
        }
        return out;
      }
      re = new RegExp('\\b(\\d{1,2})(?::\\d\\d|h)?\\b|\\b(' + Object.keys(NUMW[l]).join('|') + ')\\b', 'g');
      while ((m = re.exec(s))) {
        const rest = s.slice(m.index + m[0].length, m.index + m[0].length + 9), before = s.slice(Math.max(0, m.index - 10), m.index);
        if (dur(rest)) continue;                                        // («two hours» isn't a time)
        let v;
        if (m[1] !== undefined) { if (!/[:h]/.test(m[0]) && !DIGIT_OK[l].test(before) && !DIGIT_OK[l].test(rest)) continue; v = +m[1]; } else v = NUMW[l][m[2]];
        if (v >= 0 && v <= 24) out.push(v);
      }
      return out;
    };
    const PMRE = { es: /tarde|noche/, pt: /tarde|noite/, de: /nachmittag|abend/, zh: /下午|晚上|傍晚|xiawu|wanshang/, ja: /午後|夕方|夜|ごご|gogo|yugata/ };
    // → { day?, from?, to? } (only what could be read); opt.day === false: skip the day (the market day in a concession isn't the request)
    function read(text, l, opt = {}) {
      const n = norm(text, l), out = {};
      if (PMRE[l] && PMRE[l].test(n.chars + ' ' + n.roman)) out.pm = true;
      const d = dayOf(n, l); if (d != null && d >= 0 && opt.day !== false && !(opt.notDay != null && d === opt.notDay)) out.day = d;
      let hs = hoursOf(n, l);
      if (hs.length) {
        const pm = (PMRE[l] && PMRE[l].test(n.chars + ' ' + n.roman)) || !!opt.pm;      // (opt.pm: the first turn said «de la tarde»; «a las tres» in the next one is still the afternoon)
        hs = hs.slice(0, 2).map(h => (pm && h >= 1 && h < 12 ? h + 12 : h));
        out.from = hs[0]; out.to = hs.length > 1 ? hs[1] : hs[0] + 2;
        if (out.to <= out.from) out.to = Math.min(24, out.from + 2);
        if (out.from >= 24) { delete out.from; delete out.to; }
      }
      return out;
    }
    const full = a => Object.assign({}, DEF, a || {});
    const base = {};          // the reply and the card as first written
    function apply(l, ask) {
      const a = full(ask), d = full(null), ch = L['quin.chat'], cd = X.CARDS.permit;
      if (!base.chat) { base.chat = Object.assign({}, ch); base.card = Object.assign({}, cd); }
      Object.assign(ch, base.chat); Object.assign(cd, base.card);          // (back to the first-written lines, then this save's language)
      for (const k of ['en', l]) {
        if (!FMT[k]) continue;
        if (base.chat[k] != null) ch[k] = base.chat[k].split(FMT[k].c(d)).join(FMT[k].c(a));
        if (base.card[k] != null) cd[k] = base.card[k].split(FMT[k].k(d)).join(FMT[k].k(a));
      }
    }
    // the default fragments really are in the written lines (a check: MERTXT.check)
    function fragCheck(l) {
      const out = [], d = full(null);
      if (base.chat) { /* (already rewritten: check against the first-written copies) */ }
      const ch = base.chat || L['quin.chat'], cd = base.card || X.CARDS.permit;
      for (const k of ['en', l]) {
        if (ch[k] != null && !ch[k].includes(FMT[k].c(d))) out.push(`${l}: permit reply (${k}) doesn't hold its default fragment`);
        if (cd[k] != null && !cd[k].includes(FMT[k].k(d))) out.push(`${l}: permit card (${k}) doesn't hold its default fragment`);
      }
      return out;
    }
    return { DEF, FMT, read, apply, full, DAYS, base, fragCheck };
  })();
  X.PERMIT = PM; X.permitAsk = null;
  X.permitRead = (text, l, opt) => { const r = PM.read(text, l, Object.assign({ pm: !!(X.permitAsk && X.permitAsk.pm) }, opt)); X.permitAsk = Object.assign(X.permitAsk || {}, r); return r; };
  X.permitApply = (l, ask) => PM.apply(l, ask);

  const c0 = X.check;
  X.check = function (langs) { return c0.call(this, langs).concat(check3b(langs)); };
  X.check3b = check3b; X.needConc = needConc;
})();
