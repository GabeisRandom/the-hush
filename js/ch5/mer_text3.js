'use strict';
// Chapter 5, «Meridiana», wave 3a (CH5-W3a; DESIGN.md 21.22): Noa's flat in the old center, the bank, the rooftop gardens, el Ahuyentador,
// the bird at dusk and Don Celestino's story. English and Spanish here, merged into MERTXT's own tables (the same shapes as mer_text.js);
// pt / de / zh / ja come in mer_text3_<lang>.js through MERTXT.add(lang, pack).
//   The structures (wave 3a): a purpose with a different subject, «para que» + the subjunctive (pt «para que» / the personal infinitive,
//   de «damit», zh 好让 / 以便, ja 〜ように); a cause and its effect, «porque…», «como…, …», «por eso…» (de «weil» / «da» with the verb last,
//   «deshalb»; zh 因为…所以…; ja 〜から / 〜ので). MERTXT.structCheck reads them (kinds 'purp' and 'cause'); in German, a «weil» / «damit»
//   clause also has to end with its verb.
//   The lore (checked against mer_text.js cel.3–5, the opening's «old pet shop», Santi's card, Noa's map): both eggs came from the last
//   echo-bird nest, found in the dome of the Palacio Municipal; the other one went to doña Eugenia, a landlady always on the phone. It
//   hatched in March in her rooftop greenhouse, nobody talked to it, and it flew home to the dome, calling out with the only words it heard.
(() => {
  if (typeof MERTXT === 'undefined') return;
  const X = MERTXT, L = X.L, LANGS = X.LANGS;
  // (a key an earlier wave already uses for another line would overwrite it in every language: MERTXT.check() lists it)
  const dup = (k, en) => { if (L[k] && L[k].en && L[k].en !== en) (X.DUPS = X.DUPS || []).push(k); };
  const T = (k, en, es) => { dup(k, en); L[k] = Object.assign(L[k] || {}, { en, es }); };
  const E = (k, en) => { dup(k, en); L[k] = Object.assign(L[k] || {}, { en }); };
  const S = (id, def) => { X.SC[id] = Object.assign({ id, band: 4 }, def); };
  const R = (k, iff) => (iff ? { if: iff, k } : { k });
  const w = (k, l, o) => { (X.W[k] = X.W[k] || {})[l] = o; };
  const cast = (k, en, es, look) => { X.CAST[k] = { name: { en, es }, look }; };

  // ------------------------------------------------------------ the places, the people, the creatures
  Object.assign(X.NAMES, {
    viejo: { en: 'Centro Viejo', es: 'Centro Viejo' },
    azoteas: { en: 'the rooftop gardens', es: 'las azoteas del centro' },
    vencejo: { en: 'El Vencejo', es: 'Edificio El Vencejo' },
    bank: { en: 'the Bank of Meridiana', es: 'Banco de Meridiana' },
    cityhall: { en: 'Palacio Municipal', es: 'Palacio Municipal' },
    ahuy: { en: 'the Ahuyentador', es: 'el Ahuyentador' },
  });
  Object.assign(X.STOPS, {
    viejo: { en: 'Centro Viejo', es: 'Centro Viejo', color: '#c98a3f', line: 2 },
    azoteas: { en: 'Azoteas del Centro', es: 'Azoteas del Centro', color: '#5aa84a' },
    piso: { en: '{noa}’s room · El Vencejo', es: 'Edificio El Vencejo · 5B', color: '#b8864f' },
  });
  cast('eugenia', 'Doña Eugenia', 'Doña Eugenia', { skin: '#e9c3a6', hair: '#2b2420', hairdo: 'bun', dress: '#b8323a', vest: '#e8dcc0', glasses: true, h: 1.0, prop: 'phone' });
  cast('camelia', 'Doña Camelia', 'Doña Camelia', { skin: '#c98e62', hair: '#e8e4dc', hairdo: 'bun', dress: '#5f7f4a', apron: '#e8d4b0', hat: 'straw', hatColor: '#5aa84a', h: 0.93, prop: 'basket' });
  cast('iris', 'Iris', 'Iris', { skin: '#f0c9a2', hair: '#2e2420', hairdo: 'tails', ribbon: '#5aa84a', dress: '#3f8a6a', vest: '#f2c94c', hat: 'band', hatColor: '#e2533f', h: 0.95 });
  cast('olmos', 'Mr. Olmos', 'Lic. Olmos', { skin: '#d9a27a', hair: '#1f1a18', hairdo: 'short', dress: '#2f4f7f', vest: '#e8e8f0', glasses: true, h: 1.0 });
  cast('pascual', 'Don Pascual', 'Don Pascual', { skin: '#c98e62', hair: '#2e2420', hairdo: 'short', dress: '#3f6f9a', vest: '#e8b83e', hat: 'cap', hatColor: '#3f6f9a', stache: true, hair2: '#2e2420', h: 1.0 });
  // the noise's creatures of the rooftops (battle/lang.js species shape)
  Object.assign(X.DIN_WORDS.es, { din_chich: { w: 'chicharra', pl: 'chicharras', g: 'f', en: 'cicada' },
    din_ahuy: { w: 'ahuyentador', pl: 'ahuyentadores', g: 'm', en: 'bird-scarer', name: 'el Ahuyentador' } });
  // the slots the English names the structures with
  Object.assign(X.QV.es, { purpEx: '«para que…»', purpMood: ' + the subjunctive', causeEx: '«porque…», «como…», «por eso…»', guarantor: 'aval' });
  // the tram's board: line 2's six stops
  X.SIGNS.tram = { en: 'Tram · Line 2 · {centro} ⇄ {uni} ⇄ {puerto} ⇄ {hosp} ⇄ {prensa} ⇄ {viejo}', es: 'Tranvía · Línea 2 · Barrio del Faro ⇄ Ciudad Universitaria ⇄ Mercado del Puerto ⇄ Hospital del Mirador ⇄ Plaza de la Imprenta ⇄ Centro Viejo' };
  Object.assign(X.SIGNS, {
    plaza: { en: 'Plaza de la Meridiana', es: 'Plaza de la Meridiana' },
    cityhall: { en: 'Palacio Municipal of Meridiana', es: 'Palacio Municipal de Meridiana' },
    cabildo: { en: 'Council session soon · On the agenda: the noise on the rooftops · Open to the public', es: 'Próxima sesión de cabildo · Tema: el ruido en las azoteas · Entrada libre' },
    vencejo: { en: 'El Vencejo · 1928', es: 'Edificio El Vencejo · 1928' },
    bank: { en: 'Bank of Meridiana · Old Center branch', es: 'Banco de Meridiana · Sucursal Centro Viejo' },
    stall: { en: 'Camelia’s Flowers · Plants, seeds and advice', es: 'Flores Camelia · Plantas, semillas y consejos' },
    stair: { en: 'The rooftop gardens · Community garden · Way up', es: 'Azoteas del Centro · Jardín comunitario · Subida' },
    roofs: { en: 'Community garden · Let’s look after the plants and the birds', es: 'Jardín comunitario · Cuidemos las plantas y a los pájaros' },
    green: { en: 'Private greenhouse · Keep out', es: 'Invernadero privado · No pasar' },
    plumber: { en: '{pascual}’s Plumbing · Leaks, taps, pipes · Tel. 4·07·22·19', es: 'Plomería Don Pascual · Fugas, llaves, tuberías · Tel. 4·07·22·19' },
  });
  Object.assign(X.CARDS, {
    ad: { tag: { en: 'El Mediodía · classifieds', es: 'El Mediodía · anuncios clasificados' },
      en: 'ROOM FOR RENT, FURNISHED · {viejo}, {vencejo}, top floor. Ideal for students. $3,200 a month, utilities included (except electricity). Deposit: one month. Access to the roof. Call {eugenia}: 4·12·58·90.',
      es: 'SE RENTA CUARTO AMUEBLADO · Centro Viejo, Edificio El Vencejo, último piso. Ideal para estudiantes. $3,200 al mes, servicios incluidos (menos la luz). Depósito: un mes. Acceso a la azotea. Interesados llamar a la Sra. Eugenia: 4·12·58·90.' },
    lease: { tag: { en: 'Lease · El Vencejo, room 5B', es: 'Contrato de arrendamiento · Edificio El Vencejo, cuarto 5B' },
      en: '1. Rent: $3,200 a month, due in the first five days of each month. 2. Deposit: one month’s rent, returned at the end of the lease if the room is in good condition. 3. Guarantor: the tenant needs a guarantor with an account at a bank in Meridiana. 4. Utilities: water and gas included; electricity is paid separately. 5. Term: one year. 6. Pets: small birds are allowed. 7. Access to the roof is forbidden. 8. Quiet hours from 11 p.m. to 7 a.m.',
      es: '1. Renta: $3,200 al mes, pagaderos los primeros cinco días de cada mes. 2. Depósito: un mes de renta, que se devolverá al terminar el contrato si el cuarto está en buen estado. 3. Aval: el inquilino necesita un aval con cuenta en un banco de Meridiana. 4. Servicios: agua y gas incluidos; la luz se paga aparte. 5. Duración: un año. 6. Mascotas: se permiten aves pequeñas. 7. Queda prohibido el acceso a la azotea. 8. Silencio de 23:00 a 7:00.' },
    bankLetter: { tag: { en: 'Bank of Meridiana · Letter', es: 'Banco de Meridiana · Constancia' },
      en: 'Bank of Meridiana certifies that Mr. Martin, a client of this bank for twelve years, agrees to act as guarantor for Miss {noa}’s lease of room 5B at {vencejo}.',
      es: 'El Banco de Meridiana hace constar que el señor Martin, cliente de esta institución desde hace doce años, acepta ser aval del contrato de la señorita Noa por el cuarto 5B del Edificio El Vencejo.' },
    callback: { tag: { en: 'A voice message from Doña Eugenia', es: 'Mensaje de voz de doña Eugenia' },
      en: 'I got your message. I already changed the clause, all right? I left the roof key with {camelia}, at the flower stall on the plaza. I’m not going up there: I don’t have time for ghosts. Bye!',
      es: 'Recibí su mensaje. Ya cambié la cláusula, ¿eh? Le dejé la llave de la azotea a doña Camelia, la del puesto de flores de la plaza. Yo no subo: no tengo tiempo para fantasmas. ¡Adiós!' },
    green: { tag: { en: 'Inside the greenhouse', es: 'Dentro del invernadero' },
      en: 'A nest made of strips of newspaper. Two halves of a blue eggshell. A little dish of seeds, dried out. On the glass, sticky notes: «Feed the bird!» · «Call the plumber» · «Why does it shout so much?» · «I DON’T HAVE TIME!»',
      es: 'Un nido hecho de tiras de periódico. Dos mitades de un cascarón azul. Un platito con semillas, ya seco. En el vidrio, notas adhesivas: «¡Darle de comer al pájaro!» · «Llamar al plomero» · «¿Por qué grita tanto?» · «¡NO TENGO TIEMPO!»' },
    bill: { tag: { en: 'Electricity bill', es: 'Recibo de luz' },
      en: '{vencejo}, room 5B · Period: March–April · Use: 310 kWh · Total due: $840 · Pay by: May 15 · Tip: switch off the appliances you aren’t using.',
      es: 'Edificio El Vencejo, cuarto 5B · Periodo: marzo-abril · Consumo: 310 kWh · Total a pagar: $840 · Fecha límite: 15 de mayo · Consejo: apague los aparatos que no use.' },
    santiDraw2: { tag: { en: 'Santi’s second drawing', es: 'El segundo dibujo de Santi' },
      en: 'The rooftops, by day. Up top, a blue smudge and a white smudge with long ears, side by side. In colored letters: «THE VOICE AND ITS FRIEND».',
      es: 'Las azoteas, de día. Arriba, una mancha azul y una mancha blanca con orejas largas, juntas. Con letras de colores: «LA VOZ Y SU AMIGO».' },
  });

  // ------------------------------------------------------------ the story (es; English)
  // Noa's message (whole English: she writes to you as in her letters), the evening at home (the family: whole English)
  E('msg.noa3', '{noa}: I found a room! In the old center, top floor, and it’s cheap. Can you come home and help me call? On the phone I always freeze.');
  E('think.msg3', '{noa} found a room… Home first: {home}.');
  E('b.noa1', 'Look! It was in the classifieds of {paper}. A furnished room, top floor, «students only». And there’s a rooftop!');
  E('b.mom1', 'The old center? That’s where the noise is loudest. Your own map says so, {noa}.');
  E('b.dad1', 'If the landlady wants a guarantor, I’m your man. Landlords love a guarantor.');
  E('b.ollie1', 'The rooftops of the old center? That’s where the ghost lives. Santi says it repeats everything you say.');
  E('b.noa2', 'Ghosts don’t exist, Ollie. …Probably. Can you call? On the phone I freeze, and here everyone talks so fast.');
  E('you.call', 'I’ll call. Formally: «{usted}».');
  E('b.noa3', 'Five o’clock today! You’re amazing.');
  E('b.ollie2', 'Take a recorder. Ghosts hate science.');
  E('think.viejo', '{viejo}, tram line 2. {vencejo}, five o’clock sharp. {noa}’s coming with me.');
  E('look.phone', 'The phone. The number from the ad: 4·12·58·90.');
  // the old center, the viewing
  T('v.noa1', 'So this is the old center! It’s beautiful… and so loud.', '¡Así que este es el centro viejo! Qué bonito es… y qué ruido.');
  T('v.noa2', 'Look at that dome! My map says the noise is loudest right around here.', '¡Mira esa cúpula! Mi mapa dice que el ruido es más fuerte justo por aquí.');
  E('think.vencejo', '{vencejo} is on the west side of the plaza, by the flower stall. Five o’clock: ring the bell.');
  T('eu.phone1', 'Yes, yes, I’ll call you later! …No, I don’t have time! …Hello? Hello?', '¡Sí, sí, luego le llamo! …¡No, no tengo tiempo! …¿Bueno? ¿Bueno?');
  T('eu.hi', 'Are you here for the room? Follow me, quickly: five floors, no elevator.', '¿Vienen por el cuarto? Síganme, rápido: cinco pisos, sin elevador.');
  T('eu.room1', 'Here it is. Furnished: bed, desk, wardrobe. The kitchen is shared with the other tenant.', 'Aquí está. Amueblado: cama, escritorio y ropero. La cocina se comparte con la otra inquilina.');
  T('ait.v1', '{noa}?! Are you going to be my neighbor?', '¿¡Noa!? ¿Vas a ser mi vecina?');
  T('noa.v1', 'Aitana! You live here? Then it’s perfect!', '¡Aitana! ¿Tú vives aquí? ¡Entonces es perfecto!');
  T('noa.v2', 'The tap drips… and the window doesn’t close properly. Could you tell her? I get nervous.', 'El grifo gotea… y la ventana no cierra bien. ¿Se lo dices tú? Me pongo nerviosa.');
  T('eu.lease', 'Here’s the lease. Read it, sign it, and bring me a guarantor. And quickly, eh?', 'Aquí está el contrato. Léanlo, fírmenlo y tráiganme un aval. Y rápido, ¿eh?');
  T('eu.phone2', 'Hello? Yes, I’m coming, I’m coming!', '¿Bueno? ¡Sí, ya voy, ya voy!');
  T('noa.l1', 'So much fine print… What does it say? Explain it to me in normal words.', 'Cuánta letra chiquita… ¿Qué dice? Explícamelo con palabras normales.');
  E('think.clause', 'Wait. Clause 7: no access to the roof. The ad said «access to the roof».');
  T('eu.aval', 'Now, the guarantor. The bank on the plaza writes the letter. Bring it today and we sign, on the plaza.', 'Ahora, el aval. El banco de la plaza hace la carta. Tráiganla hoy y firmamos, en la plaza.');
  T('noa.l2', 'I’ll call your dad! He said he’d come running.', '¡Le hablo a tu papá! Dijo que venía corriendo.');
  // the bank (Dad: whole English; you interpret)
  E('bk.dad1', 'I came as fast as I could. Banks I can handle. Banks in {langName}… that’s what you’re for.');
  T('ol.hi', 'Good afternoon. Welcome to {bank}.', 'Buenas tardes. Le damos la bienvenida al Banco de Meridiana.');
  E('bk.dad2', 'Tell him I want to be the guarantor for {noa}’s room. I’ve had an account here for twelve years, and I need a letter for the landlady.');
  E('bk.dad3', 'So? What did he say?');
  E('bk.pick', 'What did {olmos} say? Tell Dad.');
  E('bk.pick1', 'You sign here and show some ID. The letter will be ready in ten minutes.');
  E('bk.pick2', 'You have to come back next week with three witnesses.');
  E('bk.pick3', 'The bank doesn’t write letters for guarantors.');
  E('think.bkNo', 'Not quite. He said: «{L:olmos.aval.r}»');
  E('bk.dad4', 'Ten minutes? In this city? That’s a miracle.');
  T('ol.done', 'Here is your letter, sir. Good luck with the room.', 'Aquí tiene su constancia, señor. Mucha suerte con el cuarto.');
  // the signing on the plaza: Dad's first try in the language (his own words; the English beside it)
  T('eu.phone3', 'Yes, yes, I’m at the plaza! …No, not right now!', '¡Sí, sí, ya estoy en la plaza! …¡No, ahorita no puedo!');
  E('think.dadTry', 'Dad clears his throat. He’s been practicing this one all the way here.');
  T('dad.try', 'Nice to meet you, ma’am.', 'Mucho gusto, señora.');
  T('eu.dad', 'Nice to meet you! How well you speak, sir!', '¡Mucho gusto! ¡Qué bien habla usted, señor!');
  E('bk.dad5', 'Did you hear that? She said I speak well. I’m framing that.');
  T('eu.keys', 'Signed. Here are the keys. Welcome to {vencejo}, miss. And remember: at night, nobody goes up to the roof.', 'Firmado. Aquí están las llaves. Bienvenida al Vencejo, señorita. Y recuerde: de noche, nadie sube a la azotea.');
  E('w3.movein', 'That weekend, the whole family carried {noa}’s boxes up five floors. Ollie supervised from the stairs. Mom brought a plant. Dad brought a toolbox, just in case.');
  // the first night (the voice: what it heard today, whole in the language)
  E('w3.night', 'That night, {noa}’s new room smelled of fresh paint. Aitana made tea. Then, right above the ceiling, a voice began to speak.');
  T('vo.1', '“Hello? Hello?”', '¿Bueno? ¿Bueno?');
  T('vo.2', '“Quickly, I’m very busy!”', '¡Rápido, que estoy ocupadísima!');
  T('vo.3', '“Nice to meet you, ma’am…”', 'Mucho gusto, señora…');
  T('vo.4', '“…the tap drips… the tap drips…”', '…el grifo gotea… el grifo gotea…');
  T('ait.n1', 'There it is again! The rooftop ghost! It comes every night.', '¡Otra vez! ¡El fantasma de la azotea! Viene todas las noches.');
  T('noa.n1', 'It’s not a ghost. It’s repeating what we said today… word for word.', 'No es un fantasma. Está repitiendo lo que dijimos hoy… palabra por palabra.');
  E('think.n1', '{mimo} is staring at the ceiling, its gem glowing. {santi}’s drawing: «the voice that repeats».');
  T('noa.n2', 'We have to go up, so that we know what it is. But the roof door is locked.', 'Tenemos que subir, para que sepamos qué es. Pero la puerta de la azotea está cerrada con llave.');
  T('noa.n3', 'Will you call {eugenia}? It’s late… leave her a message.', '¿Le llamas a doña Eugenia? Es tarde… déjale un mensaje.');
  T('vm.beep', '{eugenia}’s voicemail. Please leave your message after the tone. …Beep!', 'Buzón de voz de doña Eugenia. Deje su mensaje después del tono. …¡Piiip!');
  E('vm.title', 'Leave {eugenia} a message (formally)');
  E('vm.hint', 'Who you are · why you’re calling · what you need · how to reach you');
  T('vm.model', 'Good evening, {eugenia}. I’m calling on behalf of {noa}, the new tenant in 5B. Every night there’s a voice on the roof. Could you leave us the key so we can go up tomorrow? My number is 4·30·61·77. Thank you.',
    'Buenas noches, doña Eugenia. Le llamo de parte de Noa, la nueva inquilina del 5B. Todas las noches se oye una voz en la azotea. ¿Podría dejarnos la llave para subir mañana? Mi número es el 4·30·61·77. Gracias.');
  T('vm.frame', 'Good evening, {eugenia}. I’m calling on behalf of ___. ___. Could you ___? My number is ___.', 'Buenas noches, doña Eugenia. Le llamo de parte de ___. ___. ¿Podría ___? Mi número es ___.');
  E('think.vm', 'Message left. Now, wait for morning.');
  E('w3.morning', 'The next morning, {noa}’s phone buzzed: a voice message from {eugenia}.');
  T('cb.q', 'Where is the roof key?', '¿Dónde está la llave de la azotea?');
  T('cb.a1', 'with {camelia}, at the flower stall', 'con doña Camelia, en el puesto de flores'); T('cb.a2', 'under the door', 'debajo de la puerta'); T('cb.a3', 'at the bank', 'en el banco');
  E('think.cbOK', 'With {camelia}, at the flower stall on the plaza. I understood every word of a voice message!');
  E('think.cbNo', 'With {camelia}, actually: «{L:cb.a1}». The flower stall on the plaza.');
  // the flower stall, the rooftops
  T('ca.hi', 'Flowers for the new room?', '¿Flores para el cuarto nuevo?');
  T('ca.1', 'Here they are: the rooftop gardens of the old center. Forty roofs, one garden. Or what’s left of it.', 'Aquí están: los jardines de las azoteas del centro viejo. Cuarenta azoteas, un solo jardín. O lo que queda de él.');
  T('ca.2', 'This year everything bloomed in March, a month early. And since spring, not a single bird. Without birds, the aphids eat everything.', 'Este año todo floreció en marzo, un mes antes. Y desde la primavera, ni un pájaro. Sin pájaros, los pulgones se comen todo.');
  T('ir.1', 'Hi! I’m Iris, I volunteer here. Don’t mind the cicadas: in this heat they never shut up.', '¡Hola! Soy Iris, soy voluntaria aquí. No hagan caso a las chicharras: con este calor no se callan.');
  T('noa.r1', 'Wait… the noise started in March, and the flowers opened in March. Did the noise make them bloom early?', 'Esperen… el ruido empezó en marzo, y las flores se abrieron en marzo. ¿El ruido hizo que florecieran antes?');
  T('ca.3', 'Oh, no, dear. March was the hottest in years. With so much asphalt and so many air conditioners, the center is an oven. The heat opened the flowers.', 'Ay, no, mija. Marzo fue el más caluroso en años. Con tanto asfalto y tantos aires acondicionados, el centro es un horno. El calor abrió las flores.');
  T('ca.4', 'The noise did something else: it scared the birds away. And without birds… pests.', 'El ruido hizo otra cosa: espantó a los pájaros. Y sin pájaros… plagas.');
  T('noa.r2', 'Two things at once… I’m all mixed up. Can you explain it to me, in order?', 'Dos cosas a la vez… me hice bolas. ¿Me lo explicas tú, en orden?');
  T('ir.2', 'Before you start: the cicadas are all over the planters. While one of them buzzes, nobody hears a thing!', 'Antes de empezar: las chicharras están por todas las jardineras. ¡Mientras una zumba, nadie oye nada!');
  E('think.chich', 'Cicadas made of noise. While one buzzes, it drowns out everything else: quiet that one first.');
  T('ir.3', 'Want to help? Three jobs: the birdhouses, the shade cloth and the rain barrel. And you have to tell me what each one is for!', '¿Nos ayudan? Tres trabajos: las casitas para pájaros, la malla de sombra y el tambo de lluvia. ¡Y me tienen que decir para qué sirve cada uno!');
  T('ir.4', 'Done! Now we just need the birds to come back…', '¡Listo! Ahora solo falta que regresen los pájaros…');
  T('ahuy.1', '(A HAWK’S SCREECH) KREEEE! CAR ALARM! WEE-OO, WEE-OO! GO AWAY! GO AWAY!', '(UN CHILLIDO DE HALCÓN) ¡KRIIII! ¡ALARMA! ¡UIUU, UIUU! ¡FUERA! ¡FUERA!');
  T('ca.5', 'That contraption again! {eugenia} put it on her roof to scare off the «ghost»… and it scared off every bird instead.', '¡Otra vez ese aparato! Doña Eugenia lo puso en su azotea para espantar al «fantasma»… y espantó a todos los pájaros.');
  E('think.ahuy', 'It won’t stop for nothing. Give every order a reason: {purpEx}.');
  T('ca.6', 'Listen… a sparrow. The first one since spring.', 'Escuchen… un gorrión. El primero desde la primavera.');
  T('ir.5', 'They’re back! Hey… the greenhouse door is open. Nobody has opened it in months.', '¡Regresaron! Oigan… la puerta del invernadero está abierta. Nadie la abre desde hace meses.');
  E('think.green', '{mimo} won’t leave the eggshell alone. A blue egg… like the one {mimo} came from.');
  T('noa.g1', 'A nest… and a blue eggshell. Something hatched here. Something that learned to talk from these notes and from the street.', 'Un nido… y un cascarón azul. Aquí nació algo. Algo que aprendió a hablar con estas notas y con la calle.');
  T('ca.7', 'If it’s a bird, it’ll come out at dusk. They always do. Wait by the water tank: you can see the whole center from there.', 'Si es un pájaro, va a salir al atardecer. Siempre salen a esa hora. Esperen junto al tinaco: desde ahí se ve todo el centro.');
  // dusk: the bird (its words whole in the language: what it has heard)
  E('w3.dusk', 'The sun went down behind the dome. The rooftops turned orange, and the city’s noise rose with the evening.');
  T('vd.1', '“…hello? Hello?…”', '…¿bueno? ¿Bueno?…');
  T('vd.2', '“…I don’t have time… I don’t have time…”', '…no tengo tiempo… no tengo tiempo…');
  T('vd.3', '“…is anyone there?…”', '…¿hay alguien?…');
  T('noa.d1', 'It’s… just like {mimo}! But blue. And it repeats everything, like an echo.', '¡Es… igualito a {mimo}! Pero azul. Y repite todo, como un eco.');
  E('think.d0', 'It answered {mimo}… with {mimo}’s own chirp.');
  E('think.d1', 'An echo-bird. {celes} said there were two eggs…');
  T('ca.8', 'An echo-bird… When I was a girl, the rooftops were full of them. They repeated what you said to them, but sweetly. One day they stopped coming.', 'Un ave eco… Cuando yo era niña, las azoteas estaban llenas de ellas. Repetían lo que uno les decía, pero bonito. Un día dejaron de venir.');
  T('bird.name', 'A voice', 'Una voz');
  // Don Celestino's story
  T('cel.r1', 'Those two eggs were brought to me by the workers who repaired the dome of the {cityhall}, a year ago. It was the last echo-bird nest in Meridiana.', 'Esos dos huevos me los trajeron los albañiles que arreglaron la cúpula del Palacio Municipal, hace un año. Era el último nido de aves eco de Meridiana.');
  T('cel.r2', 'Long ago there were many, on every rooftop. They learned the city’s words by listening. When the city stopped listening, they left.', 'Antes había muchas, en todas las azoteas. Aprendían las palabras de la ciudad escuchando. Cuando la ciudad dejó de escuchar, se fueron.');
  E('you.cel2', 'So {mimo} was born of this city too. Just like me.');
  T('cel.r3', 'The other egg was taken by a lady in a terrible hurry, always with the phone at her ear. {eugenia}, who owns the buildings in the center.', 'El otro huevo se lo llevó una señora con muchísima prisa, siempre con el teléfono en la oreja. Doña Eugenia, la de los edificios del centro.');
  T('noa.c1', '{eugenia}? She’s my landlady!', '¿Doña Eugenia? ¡Es mi casera!');
  T('cel.r4', 'Then that little bird… nobody ever spoke to it. It only learned the noise. And it flew home, to the dome, to call out for someone.', 'Entonces ese pajarito… nadie le habló nunca. Solo aprendió el ruido. Y voló a su casa, a la cúpula, a llamar a alguien.');
  E('think.c1', 'It’s been calling from the dome since March, and nobody ever answered. That’s the noise’s heart.');
  T('cel.chat2', 'An echo-bird, alone in the dome… Speak to it kindly, when you can. That’s all it needs.', 'Un ave eco, sola en la cúpula… Háblenle con cariño, cuando puedan. Es lo único que necesita.');
  // the side quests' lines
  T('ait.tap', 'The tap is still dripping. {eugenia} said she’d send the plumber… in March. Will you call him? His number’s on the fridge.', 'El grifo sigue goteando. Doña Eugenia dijo que mandaba al plomero… en marzo. ¿Le llamas tú? Su número está en el refri.');
  T('ait.tapDone', '{pascual} came this morning. Silence at last! Well… in the kitchen.', 'Don Pascual vino en la mañana. ¡Por fin silencio! Bueno… en la cocina.');
  T('ait.bill', 'The electricity bill came. It’s so expensive! How do we split it?', 'Llegó el recibo de la luz. ¡Está carísimo! ¿Cómo lo dividimos?');
  T('ait.chat', 'Living with {noa} is great: she labels everything, even the tea.', 'Vivir con Noa es lo máximo: le pone etiqueta a todo, hasta al té.');
  T('ivan.h1', 'Hey! Will you help me again? Tomorrow’s my environment exam: «Why are cities hotter than the countryside?» I don’t get it.', '¡Oye! ¿Me ayudas otra vez? Mañana tengo examen de medio ambiente: «¿Por qué las ciudades son más calurosas que el campo?» No le entiendo.');
  T('ivan.h2', 'An A in the exam! You explain better than the textbook.', '¡Saqué diez en el examen! Explicas mejor que el libro.');
  T('noa.col', 'My column for {paper}: «Why did the rooftops bloom early?» Will you help me write it? Three things: the real cause, what the noise did, and what the gardeners are doing about it.', 'Mi columna para El Mediodía: «¿Por qué florecieron antes las azoteas?». ¿Me ayudas a escribirla? Tres cosas: la causa real, lo que hizo el ruido y lo que hacen los jardineros.');
  T('noa.colDone', 'It’s out! With your name next to mine.', '¡Ya salió! Con tu nombre junto al mío.');
  T('noa.chat3', 'Every night I write down what the voice says. It’s always things it heard… never anything of its own.', 'Cada noche apunto lo que dice la voz. Siempre son cosas que oyó… nunca algo suyo.');
  T('san2.hi', 'Look! I finished my other drawing: this time the voice has a friend.', '¡Mira! Ya terminé mi otro dibujo: esta vez la voz tiene un amigo.');
  T('san2.chat', 'My grandma says she told me it was a ghost so I wouldn’t climb onto the roofs alone. Grown-ups!', 'Mi abuela dice que me dijo que era un fantasma para que no subiera solo a las azoteas. ¡Los adultos!');
  T('ca.chat', 'The birdhouses already have tenants. The sparrows pay their rent in songs.', 'Las casitas ya tienen inquilinos. Los gorriones pagan la renta con canciones.');
  T('ir.chat', 'The rain barrel is half full already. Free water, straight from the sky!', 'El tambo ya está a la mitad. ¡Agua gratis, directo del cielo!');
  T('eu.chat', 'Can’t talk now! …Yes, yes, I’ll call you back!', '¡Ahorita no puedo! …¡Sí, sí, ahorita le regreso la llamada!');
  T('ol.chat', 'The letter is ready whenever you need another one. Good afternoon.', 'La constancia está lista cuando necesiten otra. Buenas tardes.');
  T('pas.chat', 'A drip is a little noise… but a hundred drips a night, that’s a concert.', 'Una gota es un ruidito… pero cien gotas cada noche, eso ya es un concierto.');
  // the tram's new stop; the walk-on lines in the plaza
  T('tram.ann.viejo', 'Next stop: {viejo}, Meridiana Square. Watch your step on the cobblestones.', 'Próxima parada: Centro Viejo, Plaza de la Meridiana. Cuidado con el empedrado al bajar.');
  T('vc.1', 'They say there’s a ghost on the rooftops!', '¡Dicen que hay un fantasma en las azoteas!'); T('vc.2', 'Fresh tamales! Hot tamales!', '¡Tamales calientitos!'); T('vc.3', 'What? I can’t hear you!', '¿Qué? ¡No te oigo!');
  T('vc.4', 'The dome is so pretty at noon.', 'La cúpula se ve preciosa al mediodía.'); T('vc.5', 'My grandma used to feed the birds here.', 'Mi abuela les daba de comer a los pájaros aquí.'); T('vc.6', 'Since spring, I can’t sleep.', 'Desde la primavera no puedo dormir.');
  // the tips: the cicadas, the battle's bird-scarer
  E('din.buzzTip', 'A cicada is buzzing: while it buzzes, the others can’t hear Mimo (×½). Quiet the buzzing one first.');
  T('ahuy.bounce', 'WHAT FOR? I DON’T MOVE WITHOUT A REASON!', '¿Y PARA QUÉ? ¡SIN UNA RAZÓN NO ME MUEVO!');
  T('ahuy.ouch', 'Ah… with a reason… now I see…', 'Ah… con una razón… así sí…');
  T('ahuy.quiet', '(its recordings stutter) …kree… why… why is it so quiet up here?', '(sus grabaciones tartamudean) …krii… ¿por qué… por qué ya no hay nadie aquí arriba?');
  T('ahuy.q1', 'WHY DID THE BIRDS LEAVE?', '¿POR QUÉ SE FUERON LOS PÁJAROS?');
  T('ahuy.q2', 'AND WHY DID EVERYTHING BLOOM SO EARLY?', '¿Y POR QUÉ FLORECIÓ TODO TAN PRONTO?');
  T('ahuy.better', 'Oh… so that was it…', 'Ah… entonces era eso…');
  T('ahuy.calm', 'So… I scared them away… Sorry, little birds. I’ll be quiet now.', 'Entonces… yo los espanté… Perdón, pajaritos. Ya me callo.');
  T('ahuy.huh', 'An order? I asked WHY!', '¿Una orden? ¡Pregunté POR QUÉ!');
  E('ahuy.tip', 'It won’t move without a reason: give each order a purpose. {purpEx}{purpMood} lands ×2.');
  E('ahuy.tip1', 'It asks why the birds left. Answer with a cause: {causeEx}.');
  E('ahuy.tip2', 'Why did everything bloom so early? A cause again: {causeEx}.');
  T('ahuy.m1', 'The birds left because you made too much noise.', 'Los pájaros se fueron porque hacías demasiado ruido.');
  T('ahuy.m2', 'Since March was very hot, the flowers opened early.', 'Como marzo fue muy caluroso, las flores se abrieron antes.');

  // ------------------------------------------------------------ the tasks: TALK scenes
  // the landlady, on the phone (formal)
  S('eugenia1', { who: 'eugenia', reg: 'formal', phone: true, turns: [
    { id: 'hello', goal: 'Greet her, and say why you’re calling: the ad for the room.', react: [R('r')] },
    { id: 'ask', goal: 'Ask her two things politely ({condEx}): whether the utilities are included, and how much the deposit is.', need: ['cond'], react: [R('r')] },
    { id: 'visit', goal: 'Ask whether you can see the room today.', react: [R('r')] }] });
  T('eugenia1.hello.a', 'Hello? Yes? Quickly, I’m very busy.', '¿Bueno? ¿Sí? Rápido, que estoy ocupadísima.');
  T('eugenia1.hello.s', 'Good afternoon, I’m calling about ___', 'Buenas tardes, le llamo por ___');
  T('eugenia1.hello.e', 'Good afternoon. I’m calling about the ad for the room.', 'Buenas tardes. Le llamo por el anuncio del cuarto.');
  T('eugenia1.hello.m', 'Good afternoon, ma’am. I’m calling about the ad for the room in {vencejo}. It’s for my friend {noa}.', 'Buenas tardes, señora. Le llamo por el anuncio del cuarto en el Edificio El Vencejo. Es para mi amiga Noa.');
  T('eugenia1.hello.r', 'Ah, the room. Yes, yes, it’s still free. What do you want to know? Quickly, please.', 'Ah, el cuarto. Sí, sí, todavía está libre. ¿Qué quiere saber? Rápido, por favor.');
  T('eugenia1.ask.a', 'What do you want to know?', '¿Qué quiere saber?');
  T('eugenia1.ask.s', 'Could you tell me whether ___?', '¿Me podría decir si ___?');
  T('eugenia1.ask.e', 'Could you tell me whether the utilities are included?', '¿Me podría decir si los servicios están incluidos?');
  T('eugenia1.ask.m', 'Could you tell me whether the utilities are included, and how much the deposit is?', '¿Me podría decir si los servicios están incluidos y cuánto es el depósito?');
  T('eugenia1.ask.r', 'Water and gas, included; electricity, no. Deposit: one month. And I need a guarantor, all right? No guarantor, no room.', 'Agua y gas, incluidos; la luz, no. Depósito: un mes. Y necesito un aval, ¿eh? Sin aval no rento.');
  T('eugenia1.visit.a', 'Anything else? I have another call.', '¿Algo más? Tengo otra llamada.');
  T('eugenia1.visit.s', 'Could we ___?', '¿Podríamos ___?');
  T('eugenia1.visit.e', 'Could we see the room today?', '¿Podríamos ver el cuarto hoy?');
  T('eugenia1.visit.m', 'Yes, one more thing: could we see the room this afternoon?', 'Sí, una cosa más: ¿podríamos ver el cuarto hoy en la tarde?');
  T('eugenia1.visit.r', 'Today at five, at {vencejo}, in the old center. And be on time: I don’t have time!', 'Hoy a las cinco, en el Edificio El Vencejo, en el Centro Viejo. ¡Y sean puntuales, que no tengo tiempo!');
  // the viewing (formal): two problems, then the noise
  S('viewing', { who: 'eugenia', reg: 'formal', turns: [
    { id: 'fix', goal: 'Politely point out the two problems (the tap drips, the window doesn’t close) and ask her to fix them ({condEx}).', need: ['cond'], react: [R('r')] },
    { id: 'noise', goal: 'Ask her about the noise at night: is it loud here?', react: [R('r')] }] });
  T('viewing.fix.a', 'Well? Do you like it? I’m in a hurry.', '¿Y bien? ¿Les gusta? Tengo prisa.');
  T('viewing.fix.s', 'We like it a lot, but ___. Could you ___?', 'Nos gusta mucho, pero ___. ¿Podría ___?');
  T('viewing.fix.e', 'The tap drips. Could you fix it?', 'El grifo gotea. ¿Podría arreglarlo?');
  T('viewing.fix.m', 'We like it a lot, but the kitchen tap drips and the window doesn’t close properly. Could you fix them before {noa} moves in?', 'Nos gusta mucho, pero el grifo de la cocina gotea y la ventana no cierra bien. ¿Podría arreglarlos antes de que Noa se mude?');
  T('viewing.fix.r', 'Yes, yes, I’ll send the plumber. The window… we’ll see.', 'Sí, sí, mando al plomero. Lo de la ventana… ya veremos.');
  T('viewing.noise.a', 'Any other question? Quickly.', '¿Alguna otra pregunta? Rápido.');
  T('viewing.noise.s', 'Is there ___ at night?', '¿Hay ___ por la noche?');
  T('viewing.noise.e', 'Is it very noisy at night?', '¿Hay mucho ruido por la noche?');
  T('viewing.noise.m', 'Yes, one more: is it very noisy at night? People say you can hear voices on the rooftops.', 'Sí, una más: ¿hay mucho ruido por la noche? Dicen que en las azoteas se oyen voces.');
  T('viewing.noise.r', 'Noise? What noise? Ah… that. It’s the cats. The cats in the center are very… chatty.', '¿Ruido? ¿Cuál ruido? Ah… eso. Son los gatos. Los gatos del centro son muy… platicadores.');
  // the lease, for Noa (casual)
  S('leaseNoa', { who: 'noa', reg: 'casual', turns: [
    { id: 'what', goal: 'Explain the money part to {noa} in your own words: the deposit (one month) and the guarantor she needs.', react: [R('r')] }] });
  T('leaseNoa.what.a', 'What does it say about money? And what’s this guarantor thing?', '¿Qué dice del dinero? ¿Y qué es eso del aval?');
  T('leaseNoa.what.s', 'It says you have to ___', 'Dice que tienes que ___');
  T('leaseNoa.what.e', 'It says you have to pay one month as a deposit.', 'Dice que tienes que pagar un mes de depósito.');
  T('leaseNoa.what.m', 'It says you have to pay one month as a deposit, and that you need a guarantor: someone with an account at a bank here who signs for you.', 'Dice que tienes que pagar un mes de depósito, y que necesitas un aval: alguien con cuenta en un banco de aquí que firme por ti.');
  T('leaseNoa.what.r', 'Oh, now I get it. Your dad said he could be my guarantor!', 'Ah, ya entendí. ¡Tu papá dijo que él podía ser mi aval!');
  // the clause (formal)
  S('clause', { who: 'eugenia', reg: 'formal', turns: [
    { id: 'roof', goal: 'Politely point out that the ad said there was access to the roof, and ask her to change clause 7 ({condEx}).', need: ['cond'], react: [R('r')] }] });
  T('clause.roof.a', 'Have you read it? What now?', '¿Ya lo leyeron? ¿Ahora qué pasa?');
  T('clause.roof.s', 'Excuse me, the ad said that ___. Could you ___?', 'Disculpe, el anuncio decía que ___. ¿Podría ___?');
  T('clause.roof.e', 'The ad said there was access to the roof. Could you remove that clause?', 'El anuncio decía que había acceso a la azotea. ¿Podría quitar esa cláusula?');
  T('clause.roof.m', 'Excuse me, ma’am: the ad said the room had access to the roof, but clause seven forbids it. Could you change it?', 'Disculpe, señora: el anuncio decía que el cuarto tenía acceso a la azotea, pero la cláusula siete lo prohíbe. ¿Podría cambiarla?');
  T('clause.roof.r', 'Oh, that ad! Fine, fine… I’ll change it. But at night nobody goes up, all right? Up there… things go bump.', '¡Ay, ese anuncio! Bueno, bueno… la cambio. Pero de noche nadie sube, ¿eh? Ahí… espantan.');
  // the bank (formal): you say what Dad wants
  S('olmos', { who: 'olmos', reg: 'formal', turns: [
    { id: 'aval', goal: 'Tell him what Dad wants: to be the guarantor for {noa}’s room. He has had an account here for twelve years, and he needs a letter for the landlady.', react: [R('r')] }] });
  T('olmos.aval.a', 'How can I help you?', '¿En qué les puedo ayudar?');
  T('olmos.aval.s', 'My dad would like ___', 'Mi papá quisiera ___');
  T('olmos.aval.e', 'My dad wants to be my friend’s guarantor. He needs a letter.', 'Mi papá quiere ser el aval de mi amiga. Necesita una carta.');
  T('olmos.aval.m', 'Good afternoon. My dad would like to be the guarantor for my friend {noa}’s room. He has had an account here for twelve years, and he needs a letter for the landlady.', 'Buenas tardes. Mi papá quisiera ser el aval de mi amiga Noa para un cuarto. Tiene cuenta aquí desde hace doce años y necesita una carta para la casera.');
  T('olmos.aval.r', 'With pleasure. We need the gentleman to sign here and to show us some ID. The letter will be ready in ten minutes.', 'Con mucho gusto. Necesitamos que el señor firme aquí y que nos muestre una identificación. La carta queda lista en diez minutos.');
  // the flower stall (formal: an elder)
  S('camelia', { who: 'camelia', reg: 'formal', turns: [
    { id: 'key', goal: 'Greet her, say that {eugenia} left the roof key with her, and explain why you want to go up (the voice at night).', react: [R('r')] }] });
  T('camelia.key.a', 'Good morning. Flowers for the new room?', 'Buenos días. ¿Flores para el cuarto nuevo?');
  T('camelia.key.s', 'Good morning. {eugenia} told us that ___', 'Buenos días. Doña Eugenia nos dijo que ___');
  T('camelia.key.e', '{eugenia} left the key with you. We want to go up to the roof.', 'Doña Eugenia le dejó la llave a usted. Queremos subir a la azotea.');
  T('camelia.key.m', 'Good morning, {camelia}. {eugenia} told us you had the key to the roof. We want to go up because at night you can hear a voice.', 'Buenos días, doña Camelia. Doña Eugenia nos dijo que usted tenía la llave de la azotea. Queremos subir porque de noche se oye una voz.');
  T('camelia.key.r', 'A voice, eh? My grandson {santi} says the same thing. Come with me: I look after the rooftop gardens.', 'Una voz, ¿eh? Mi nieto Santi dice lo mismo. Vengan conmigo: yo cuido los jardines de las azoteas.');
  // the causes, for Noa (casual)
  S('causas', { who: 'noa', reg: 'casual', turns: [
    { id: 'why', goal: 'Explain both causes to {noa} ({causeEx}): why everything bloomed early (a hot March), and why there are pests (the noise scared the birds away).', need: ['cause'], react: [R('r')] }] });
  T('causas.why.a', 'So: why did they bloom early, and why are there so many pests?', 'A ver: ¿por qué florecieron antes, y por qué hay tantas plagas?');
  T('causas.why.s', 'The flowers opened early because ___', 'Las flores se abrieron antes porque ___');
  T('causas.why.e', 'The flowers opened early because March was very hot.', 'Las flores se abrieron antes porque marzo fue muy caluroso.');
  T('causas.why.m', 'Since March was very hot, the flowers opened early. And since the noise scared the birds away, now there are more pests.', 'Como marzo fue muy caluroso, las flores se abrieron antes. Y como el ruido espantó a los pájaros, ahora hay más plagas.');
  T('causas.why.r', 'Oh! So two things happening at the same time doesn’t mean one caused the other. That goes in my column!', '¡Ah! O sea: que dos cosas pasen al mismo tiempo no significa que una cause la otra. ¡Eso va en mi columna!');
  // the three jobs (casual): what each one is for
  S('iris', { who: 'iris', reg: 'casual', turns: [
    { id: 'nest', goal: 'Tell {iris} what the birdhouses are for: so that the birds come back ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] },
    { id: 'shade', goal: 'What is the shade cloth for? So that the sun doesn’t burn the plants ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] },
    { id: 'rain', goal: 'What is the rain barrel for? So that the rainwater isn’t wasted ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] }] });
  T('iris.nest.a', 'And the birdhouses? What are we putting them up for?', '¿Y las casitas? ¿Para qué las ponemos?');
  T('iris.nest.s', 'We’re putting them up so that ___', 'Las ponemos para que ___');
  T('iris.nest.e', 'So that the birds come back.', 'Para que vuelvan los pájaros.');
  T('iris.nest.m', 'We’re putting them up so that the birds come back and eat the aphids.', 'Las ponemos para que los pájaros regresen y se coman los pulgones.');
  T('iris.nest.r', 'Exactly! And if the birds come back, the flowers come back.', '¡Exacto! Y si regresan los pájaros, regresan las flores.');
  T('iris.shade.a', 'And the shade cloth?', '¿Y la malla de sombra?');
  T('iris.shade.s', 'It’s so that ___', 'Es para que ___');
  T('iris.shade.e', 'So that the plants don’t burn.', 'Para que las plantas no se quemen.');
  T('iris.shade.m', 'We’re putting it up so that the sun doesn’t burn the plants and the soil doesn’t dry out so fast.', 'La ponemos para que el sol no queme las plantas y la tierra no se seque tan rápido.');
  T('iris.shade.r', 'That’s it! The lettuces thank you.', '¡Eso! Las lechugas te lo agradecen.');
  T('iris.rain.a', 'And the barrel under the drainpipe?', '¿Y el tambo debajo del tubo?');
  T('iris.rain.s', 'It’s so that ___', 'Es para que ___');
  T('iris.rain.e', 'So that the water isn’t wasted.', 'Para que no se desperdicie el agua.');
  T('iris.rain.m', 'We’re putting it there so that the rainwater isn’t wasted and we can water the plants with it.', 'Lo ponemos para que el agua de lluvia no se desperdicie y podamos regar con ella.');
  T('iris.rain.r', 'Perfect! Free water, straight from the sky.', '¡Perfecto! Agua gratis, y del cielo.');
  // Don Celestino (formal)
  S('celes2', { who: 'celes', reg: 'formal', turns: [
    { id: 'saw', goal: 'Tell him what you saw on the rooftops: a little blue bird, just like {mimo}, that repeated everything it heard.', react: [R('r')] }] });
  T('celes2.saw.a', 'What a surprise! Why the long faces? What happened?', '¡Qué milagro! ¿Y esas caras? ¿Qué pasó?');
  T('celes2.saw.s', 'At dusk we saw ___', 'Al atardecer vimos ___');
  T('celes2.saw.e', 'We saw a little blue bird. It repeated everything.', 'Vimos un pajarito azul. Repetía todo.');
  T('celes2.saw.m', '{celes}, at dusk we saw a little blue bird on the rooftops of the center. It looked just like {mimo}, and it repeated everything it heard.', 'Don Celestino, al atardecer vimos un pajarito azul en las azoteas del centro. Era igualito a {mimo}, y repetía todo lo que oía.');
  T('celes2.saw.r', 'Blue…? Repeating everything? Oh my… Then it hatched.', '¿Azul…? ¿Que repetía todo? Ay, Dios mío… Entonces nació.');
  // the plumber, on the phone (formal)
  S('plomero', { who: 'pascual', reg: 'formal', phone: true, turns: [
    { id: 'prob', goal: 'Say where you’re calling from and describe the problem: the kitchen tap in room 5B at {vencejo} drips day and night.', react: [R('r')] },
    { id: 'when', goal: 'Ask him politely to come, and say when suits you ({condEx}).', need: ['cond'], react: [R('r')] }] });
  T('plomero.prob.a', '{pascual}’s Plumbing, hello?', 'Plomería Don Pascual, ¿bueno?');
  T('plomero.prob.s', 'Good afternoon, I’m calling from {vencejo}. ___', 'Buenas tardes, le llamo del Edificio El Vencejo. ___');
  T('plomero.prob.e', 'The kitchen tap drips.', 'El grifo de la cocina gotea.');
  T('plomero.prob.m', 'Good afternoon, I’m calling from {vencejo}, room 5B. The kitchen tap drips day and night.', 'Buenas tardes, le llamo del Edificio El Vencejo, cuarto 5B. El grifo de la cocina gotea día y noche.');
  T('plomero.prob.r', 'Ah, 5B. {eugenia} mentioned it a month ago… When would suit you?', 'Ah, el 5B. Doña Eugenia me avisó hace un mes… ¿Cuándo le queda bien?');
  T('plomero.when.a', 'When would suit you?', '¿Cuándo le queda bien que vaya?');
  T('plomero.when.s', 'Could you come ___?', '¿Podría venir ___?');
  T('plomero.when.e', 'Could you come tomorrow?', '¿Podría venir mañana?');
  T('plomero.when.m', 'Could you come tomorrow morning? We’re home from nine.', '¿Podría venir mañana en la mañana? Estamos en casa desde las nueve.');
  T('plomero.when.r', 'Tomorrow at ten, then. And tell {eugenia} I’m sending her the bill.', 'Mañana a las diez, entonces. Y dígale a doña Eugenia que la factura se la mando a ella.');
  // the electricity bill, with Aitana (casual)
  S('bill', { who: 'aitana', reg: 'casual', turns: [
    { id: 'split', goal: 'Tell {aitana} how much each of them pays: half each.', react: [R('r')] },
    { id: 'save', goal: 'Propose one thing so that the next bill is lower ({purpEx}{purpMood}).', need: ['purp'], react: [R('r')] }] });
  T('bill.split.a', 'So how much does each of us pay?', '¿Entonces cuánto paga cada una?');
  T('bill.split.s', 'Each of you pays ___', 'Cada una paga ___');
  T('bill.split.e', 'Each of you pays half: four hundred twenty.', 'Cada una paga la mitad: cuatrocientos veinte.');
  T('bill.split.m', 'It’s eight hundred forty in total, so each of you pays half: four hundred twenty pesos.', 'Son ochocientos cuarenta en total, así que cada una paga la mitad: cuatrocientos veinte pesos.');
  T('bill.split.r', 'Deal. And what do we do so the next one is cheaper?', 'Va. ¿Y qué hacemos para que el próximo salga más barato?');
  T('bill.save.a', 'What do we do so the next one is cheaper?', '¿Y qué hacemos para que el próximo salga más barato?');
  T('bill.save.s', 'Let’s ___ so that ___', 'Hay que ___ para que ___');
  T('bill.save.e', 'Let’s switch off the lights so that the bill goes down.', 'Hay que apagar la luz para que el recibo baje.');
  T('bill.save.m', 'I suggest you switch off the appliances you’re not using, so that the next bill is cheaper.', 'Les propongo que apaguen los aparatos que no usen, para que el próximo recibo sea más barato.');
  T('bill.save.r', 'It’s a deal! But the fridge stays on, okay?', '¡Trato hecho! Pero el refri se queda prendido, ¿eh?');
  // tutoring Iván: the heat island (casual)
  S('ivan2', { who: 'ivan', reg: 'casual', turns: [
    { id: 'why', goal: 'Explain the cause ({causeEx}): asphalt and concrete keep the sun’s heat, and there are few trees.', need: ['cause'], react: [R('r')] },
    { id: 'eff', goal: 'Now the effect: so people switch on more air conditioners, which heat the city even more ({causeEx}).', need: ['cause'], react: [R('r')] }] });
  T('ivan2.why.a', 'Why is it hotter in the city?', '¿Por qué hace más calor en la ciudad?');
  T('ivan2.why.s', 'It’s hotter because ___', 'Hace más calor porque ___');
  T('ivan2.why.e', 'Because there’s a lot of asphalt and few trees.', 'Porque hay mucho asfalto y pocos árboles.');
  T('ivan2.why.m', 'It’s hotter because asphalt and concrete keep the sun’s heat, and there are very few trees to give shade.', 'Hace más calor porque el asfalto y el concreto guardan el calor del sol, y hay muy pocos árboles que den sombra.');
  T('ivan2.why.r', 'Aha… and what does that cause?', 'Ajá… ¿y eso qué causa?');
  T('ivan2.eff.a', 'And what does that cause?', '¿Y eso qué causa?');
  T('ivan2.eff.s', 'That’s why ___', 'Por eso ___');
  T('ivan2.eff.e', 'That’s why people use more air conditioning.', 'Por eso la gente usa más aire acondicionado.');
  T('ivan2.eff.m', 'That’s why people switch on more air conditioners, and since they blow out hot air, the city gets even hotter.', 'Por eso la gente prende más aires acondicionados, y como estos sacan aire caliente, la ciudad se calienta todavía más.');
  T('ivan2.eff.r', 'A circle! Now I really get it. I owe you another coffee.', '¡Un círculo! Ahora sí entendí. Te debo otro café.');
  // Santi's second drawing (casual: a kid)
  S('santi2', { who: 'santi', reg: 'casual', turns: [
    { id: 'why', goal: 'Tell {santi} why you think the voice repeats everything ({causeEx}): nobody ever talked to it, so it only learned the noise.', need: ['cause'], react: [R('r')] }] });
  T('santi2.why.a', 'Why do you think the voice repeats everything?', '¿Por qué crees que la voz repite todo?');
  T('santi2.why.s', 'It repeats everything because ___', 'Repite todo porque ___');
  T('santi2.why.e', 'Because nobody ever talked to it.', 'Porque nadie le habló nunca.');
  T('santi2.why.m', 'It repeats everything because nobody ever talked to it, so it only learned the noise from the street.', 'Repite todo porque nadie le habló nunca, así que solo aprendió el ruido de la calle.');
  T('santi2.why.r', 'Then we have to talk to it nicely! Like you talk to {mimo}.', '¡Entonces hay que hablarle bonito! Como tú le hablas a {mimo}.');
  // the wants (es)
  w('eugenia1.hello', 'es', { lemmas: ['anuncio', 'cuarto', 'llamar', 'habitación', 'rentar', 'renta', 'ver', 'Noa'] });
  w('eugenia1.ask', 'es', { lemmas: ['servicio', 'incluir', 'incluido', 'depósito', 'amueblado', 'luz', 'agua', 'precio', 'renta', 'costar', 'mes'] });
  w('eugenia1.visit', 'es', { lemmas: ['ver', 'visitar', 'hoy', 'tarde', 'cuarto', 'mañana', 'hora', 'cuándo'] });
  w('viewing.fix', 'es', { lemmas: ['grifo', 'llave', 'gotear', 'ventana', 'cerrar', 'arreglar', 'reparar', 'componer'] });
  w('viewing.noise', 'es', { lemmas: ['ruido', 'noche', 'voz', 'oír', 'escuchar', 'azotea', 'fantasma', 'gato'] });
  w('leaseNoa.what', 'es', { lemmas: ['depósito', 'aval', 'mes', 'pagar', 'banco', 'firmar', 'fiador', 'cuenta'] });
  w('clause.roof', 'es', { lemmas: ['anuncio', 'azotea', 'acceso', 'cláusula', 'cambiar', 'quitar', 'decir', 'prohibir', 'subir'] });
  w('olmos.aval', 'es', { lemmas: ['aval', 'cuenta', 'carta', 'año', 'doce', 'cuarto', 'casera', 'necesitar', 'firmar', 'banco', 'fiador'] });
  w('camelia.key', 'es', { lemmas: ['llave', 'azotea', 'subir', 'voz', 'noche', 'Eugenia', 'dejar', 'oír'] });
  w('causas.why', 'es', { lemmas: ['marzo', 'calor', 'caluroso', 'florecer', 'flor', 'abrir', 'pájaro', 'ruido', 'plaga', 'espantar', 'pulgón', 'irse'] });
  w('iris.nest', 'es', { lemmas: ['pájaro', 'volver', 'regresar', 'pulgón', 'comer', 'nido', 'casita', 'vivir'] });
  w('iris.shade', 'es', { lemmas: ['planta', 'sol', 'quemar', 'sombra', 'secar', 'tierra', 'calor', 'proteger'] });
  w('iris.rain', 'es', { lemmas: ['agua', 'lluvia', 'desperdiciar', 'regar', 'guardar', 'juntar', 'ahorrar', 'tirar'] });
  w('celes2.saw', 'es', { lemmas: ['pájaro', 'pajarito', 'azul', 'repetir', 'azotea', 'ver', 'Mimo', 'oír', 'igual'] });
  w('plomero.prob', 'es', { lemmas: ['grifo', 'llave', 'gotear', 'cocina', 'cuarto', 'agua', 'Vencejo'] });
  w('plomero.when', 'es', { lemmas: ['venir', 'mañana', 'hora', 'poder', 'tarde', 'casa'] });
  w('bill.split', 'es', { lemmas: ['pagar', 'mitad', 'cada', 'dividir', 'cuatrocientos', 'veinte', 'total'] });
  w('bill.save', 'es', { lemmas: ['apagar', 'luz', 'aparato', 'recibo', 'bajar', 'barato', 'ahorrar', 'usar'] });
  w('ivan2.why', 'es', { lemmas: ['asfalto', 'concreto', 'calor', 'árbol', 'sombra', 'sol', 'guardar', 'ciudad'] });
  w('ivan2.eff', 'es', { lemmas: ['aire', 'acondicionado', 'calentar', 'calor', 'gente', 'usar', 'prender', 'más'] });
  w('santi2.why', 'es', { lemmas: ['hablar', 'nadie', 'aprender', 'ruido', 'repetir', 'escuchar', 'solo', 'nunca'] });
  // the voicemail's four points (graded like a writing task: EXAM.grade.write), and Noa's column's three
  const VM = { es: [{ want: { lemmas: ['Noa', 'inquilino', 'inquilina', 'cuarto', 'parte', 'llamar', 'hablar', 'amigo', 'amiga'] }, en: 'who you are' }, { want: { lemmas: ['voz', 'ruido', 'noche', 'azotea', 'oír', 'escuchar', 'fantasma'] }, en: 'why you’re calling (the voice at night)' },
    { want: { lemmas: ['llave', 'subir', 'puerta', 'abrir', 'permiso', 'dejar'] }, en: 'what you need (the key, to go up)' }, { want: { lemmas: ['número', 'teléfono', 'llamar', 'regresar', 'marcar', 'contestar', 'celular'] }, en: 'how to reach you' }] };
  const COL = { es: [{ want: { lemmas: ['marzo', 'calor', 'caluroso', 'temperatura', 'asfalto', 'florecer', 'flor'] }, en: 'the real cause (a hot March)' }, { want: { lemmas: ['ruido', 'pájaro', 'espantar', 'plaga', 'pulgón', 'irse'] }, en: 'what the noise did (the birds, the pests)' },
    { want: { lemmas: ['casita', 'malla', 'sombra', 'tambo', 'lluvia', 'agua', 'jardinero', 'voluntario', 'regresar', 'volver'] }, en: 'what the gardeners are doing about it' }] };
  T('col.title', 'Why did the rooftops bloom early?', '¿Por qué florecieron antes las azoteas?');
  E('col.goal', 'Write {noa}’s column ({min}–{max} words): the real cause, what the noise did, and what the gardeners are doing (with {purpEx}).');
  T('col.s1', 'Since March ___', 'Como marzo ___'); T('col.s2', 'Because of the noise, ___', 'Por el ruido, ___'); T('col.s3', 'The gardeners ___ so that ___', 'Los jardineros ___ para que ___');
  // (the English names each language's own structure: {causeEx}, {purpEx})
  T('col.p1', 'The real cause: why everything bloomed early ({causeEx}).', 'La causa real: por qué todo floreció antes («como…», «porque…»).');
  T('col.p2', 'What the noise did: the birds, the pests.', 'Lo que hizo el ruido: los pájaros, las plagas («por eso…»).');
  T('col.p3', 'What the gardeners are doing, and what for ({purpEx}{purpMood}).', 'Lo que hacen los jardineros, y para qué («para que…»).');
  T('col.board', '{noa}’s notes: March, the hottest in years · asphalt, air conditioners: an oven · since spring, no birds → aphids · birdhouses, shade cloth, rain barrel.', 'Las notas de Noa: marzo, el más caluroso en años · asfalto, aires acondicionados: un horno · desde la primavera, sin pájaros → pulgones · casitas, malla de sombra, tambo de lluvia.');
  T('col.model', 'Why did the rooftops bloom early? Not because of the noise. Since March was the hottest in years, the flowers opened a month early. The noise did something else: it scared the birds away, and that’s why there are more aphids now. The gardeners are putting up birdhouses so that the birds come back, and shade cloth so that the sun doesn’t burn the plants.',
    '¿Por qué florecieron antes las azoteas? No fue por el ruido. Como marzo fue el más caluroso en años, las flores se abrieron un mes antes. El ruido hizo otra cosa: espantó a los pájaros, y por eso ahora hay más pulgones. Los jardineros ponen casitas para que regresen los pájaros y una malla para que el sol no queme las plantas.');
  T('col.what', 'This week, on the rooftops of the old center, ___.', 'Esta semana, en las azoteas del centro viejo, ___.');

  // ------------------------------------------------------------ the structures (wave 3a): a purpose, a cause
  // (structCheck rebuilds these with the flags 'gi': no \p{…}, so the word edges spell out the letters, as pt's do)
  const B0 = '(?<![A-Za-zÀ-ÿ])', E0 = '(?![A-Za-zÀ-ÿ])';
  X.STRUCT.es = X.STRUCT.es || {};
  Object.assign(X.STRUCT.es, {
    purp: new RegExp(`${B0}(?:para|a\\s+fin\\s+de|con\\s+el\\s+fin\\s+de|con\\s+el\\s+objetivo\\s+de)\\s+que${E0}`, 'i'),
    cause: new RegExp(`${B0}(?:porque|ya\\s+que|puesto\\s+que|debido\\s+a|por\\s+culpa\\s+de|gracias\\s+a|a\\s+causa\\s+de|por\\s+eso|por\\s+lo\\s+tanto|así\\s+que|asi\\s+que|de\\s+modo\\s+que|de\\s+manera\\s+que|por\\s+esa\\s+razón|por\\s+esa\\s+razon|por\\s+ello|como\\s+consecuencia|por\\s+lo\\s+que)${E0}|(?:^|[.!?¡¿;:]\\s*|,\\s*)(?:y\\s+)?como${E0}`, 'i'),
  });
  Object.assign(X.NEED_TIP, {
    purp: { es: 'Say what it’s for with «para que» + the subjunctive: «para que vuelvan los pájaros», «para que no se quemen» («para + infinitive» is fine Spanish, but here the birds, the sun, the water do the action: «que» + the subjunctive).' },
    cause: { es: 'Link the cause and the effect: «porque…», «como…, …» at the start, «por eso…», «así que…».' },
  });
  for (const k of ['purp', 'cause']) X.NEED[k] = Object.fromEntries(LANGS.map(l => [l, (text, r) => need3(k, text, l, r)]));
  // (German: a «weil» / «da» / «damit» clause ends with its verb; the check, after the marker's. When the grader already caught that word
  // order (r: a TALK result with an «order» error, its fix «zurückkommen» right), it isn't counted twice: one slip, a B, not a C)
  function need3(kind, text, l, r) {
    let v = null; try { v = X.structCheck(kind, text, l); } catch (e) { v = null; }
    if (l === 'de' && !v) { const o = deOrder(text, kind === 'purp' ? ['damit'] : ['weil']); if (o) return r && (r.errors || []).some(e => /^order/.test(String(e.code || ''))) ? Object.assign(o, { dup: true }) : o; }
    return v;
  }
  // (each part of «… und …» ends with its own finite verb: «weil du zu viel Lärm gemacht hast», not «weil du hast … gemacht»; a word the
  // pack doesn't know gives no verdict)
  function deOrder(text, kws) {
    if (typeof DICT === 'undefined' || !DICT.analyze) return null;
    const t = String(text || ''), re = new RegExp(`(^|[,;:.!?]\\s*|\\s)(${kws.join('|')}|(?<=,\\s*)da)\\s+([^,;.!?]+)`, 'gi');
    let m;
    while ((m = re.exec(t))) {
      const clause = m[3].trim(); if (clause.split(/\s+/).length < 2) continue;
      for (const part of clause.split(/\s+(?:und|oder|aber)\s+/i)) {
        let a = null; try { a = DICT.analyze(part, 'de'); } catch (e) { a = null; }
        const ws = ((a && a.words) || []).filter(x => !x.punct);
        if (ws.length < 2 || ws.some(x => x.unknown)) continue;
        const fin = ws.filter(x => x.pos === 'v' && x.f && x.f.person); if (!fin.length) continue;
        if (fin.includes(ws[ws.length - 1])) continue;
        // (a separable verb's particle left at the end joins it again: «damit die Vögel kommen zurück» → «…zurückkommen»)
        const vw = fin[0], rest = (part.slice(0, vw.s) + part.slice(vw.e)).replace(/\s+/g, ' ').trim();
        const pm = rest.match(/^(.*?)\s*(?<![A-Za-zÀ-ÿ])(ab|an|auf|aus|bei|ein|fest|fort|her|herein|heraus|hin|hinauf|hinaus|hoch|los|mit|nach|um|vor|vorbei|weg|weiter|zu|zurück|zusammen)$/i);
        const moved = pm ? `${pm[1]} ${pm[2].toLowerCase()}${vw.t}`.trim() : rest + ' ' + vw.t;
        return { sev: 'err', fix: vw.t, fixed: t.replace(part, moved), tip: `After «${m[2].toLowerCase()}», the verb goes to the end of its clause: «${m[2].toLowerCase()} ${moved}».` };
      }
    }
    return null;
  }
  // the twins: natural language that skips the structure (a B with the tip), the wrong mood after «para que» (a real mistake), right
  X.NEEDTWINS.es = (X.NEEDTWINS.es || []).concat([['iris.nest', 'Las ponemos para que vuelven los pájaros.', 'err'], ['iris.nest', 'Las ponemos para traer a los pájaros.', 'miss'], ['iris.shade', 'Es para que las plantas no se quemen.', 'ok'],
    ['causas.why', 'Marzo fue muy caluroso. Las flores se abrieron antes.', 'miss'], ['causas.why', 'Como marzo fue muy caluroso, las flores se abrieron antes.', 'ok']]);
  // the register twins: casual to the landlady (a real mistake), formal to Noa (a note)
  X.TWINS.es.push(['eugenia1.hello', 'Hola, te llamo por el cuarto. ¿Todavía está libre?'], ['causas.why', 'Mire usted, como marzo fue muy caluroso, las flores se abrieron antes.']);
  // the Ahuyentador's two questions: an answer has to be about them (its words), and say a cause (structCheck 'cause')
  X.BOSS.es = Object.assign(X.BOSS.es || {}, { a1: ['pájaro', 'pajarito', 'irse', 'ruido', 'espantar', 'asustar', 'miedo', 'gritar', 'aparato', 'volar', 'ahuyentar'], a2: ['marzo', 'calor', 'caluroso', 'florecer', 'flor', 'abrir', 'temprano', 'temperatura', 'asfalto', 'pronto'] });
  X.BOSSTESTS.es = (X.BOSSTESTS.es || []).concat([['din_ahuy', 'a1', 'Los pájaros se fueron porque hacías demasiado ruido.', 'S'], ['din_ahuy', 'a1', 'Hacías demasiado ruido. Los pájaros se fueron.', 'B'],
    ['din_ahuy', 'a2', 'Como marzo fue muy caluroso, las flores se abrieron antes.', 'S'], ['din_ahuy', 'a2', 'Marzo fue muy caluroso y las flores se abrieron.', 'B']]);
  // the voicemail's and the column's points, per language (the packs add theirs)
  X.VM3 = VM; X.COL3 = COL;

  // ------------------------------------------------------------ check (wave 3a's own tables, on top of MERTXT.check's)
  const NAMES3 = ['viejo', 'azoteas', 'vencejo', 'bank', 'cityhall', 'ahuy'], CARDS3 = ['ad', 'lease', 'bankLetter', 'callback', 'green', 'bill', 'santiDraw2'];
  function check3(langs = LANGS) {
    const out = (X.DUPS || []).map(k => `a line key used twice: ${k}`);
    // (a line in the language is shown as it is: only {mimo} is filled there (FIN.fillMimo); any other slot would show raw)
    for (const [k, v] of Object.entries(X.L)) for (const l of langs) if (typeof v[l] === 'string' && /\{(?!mimo\})[A-Za-z]+(?::[A-Za-z0-9.]+)?\}/.test(v[l])) out.push(`${l}: line ${k} has a raw slot`);
    for (const l of langs) {
      for (const k of NAMES3) if ((X.NAMES[k] || {})[l] === undefined) out.push(`${l}: name ${k}`);
      for (const k of CARDS3) { const c = X.CARDS[k] || {}; if (!c[l]) out.push(`${l}: card ${k}`); if (!(c.tag || {})[l]) out.push(`${l}: card ${k}'s tag`); }
      for (const k of ['purp', 'cause']) { if (!(X.STRUCT[l] || {})[k]) out.push(`${l}: structure ${k}`); if (!(X.NEED_TIP[k] || {})[l]) out.push(`${l}: structure tip ${k}`); }
      if (!(X.NEEDTWINS[l] || []).some(([k]) => /^(iris|causas)\./.test(k))) out.push(`${l}: wave 3a structure twins`);
      if (!(X.BOSS[l] || {}).a1 || !(X.BOSS[l] || {}).a2) out.push(`${l}: the Ahuyentador's question words`);
      if (!(X.BOSSTESTS[l] || []).some(([k]) => k === 'din_ahuy')) out.push(`${l}: the Ahuyentador's answer tests`);
      if (l !== 'es') for (const k of ['din_chich', 'din_ahuy']) if (!(X.LORE[l] || {})[k]) out.push(`${l}: lore ${k}`);
      if (!(X.VM3[l] || []).length) out.push(`${l}: the voicemail's points`);
      if (!(X.COL3[l] || []).length) out.push(`${l}: the column's points`);
    }
    return out;
  }
  const c0 = X.check;
  X.check = function (langs) { return c0.call(this, langs).concat(check3(langs)); };
  X.check3 = check3; X.deOrder = deOrder;
})();
