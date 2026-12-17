// «Noventa millas»: la historia de Yesenia y Juanito, verano de 1994.
// Ficción ambientada en hechos documentados: Período Especial, protesta del 5 de agosto, anuncio del 11 de agosto
// y cambio de política de EE. UU. del 19 de agosto. No describe cómo construir ni preparar una embarcación real.
const L = (skin, shirt, pant, hair, o = {}) => ({ skin, shirt, pant, hair, hat: false, fem: false, ...o });
export const CAST = {
  Juanito: { look: L('#a86f48', '#dfe7ee', '#3d4a5c', '#16100c') }, Yesenia: { look: L('#c68e66', '#e8a33c', '#7a3f5a', '#2a1a10', { fem: true }) },
  Caridad: { look: L('#a86f48', '#b7cbe0', '#5a4a6a', '#b9b4aa', { fem: true }) }, Ramón: { look: L('#6b4128', '#c9b48a', '#4a4a4a', '#b9b4aa', { hat: true }) },
  Ale: { look: L('#c68e66', '#3aa76a', '#2d3c5a', '#2a1a10') }, Nereida: { look: L('#e0ac85', '#8a2f2a', '#3a3a3a', '#5a3a1c', { fem: true }) }, Pescador: { look: L('#e0ac85', '#f5f1e6', '#c9b48a', '#b9b4aa', { hat: true }) }
};
const N = 'Narrador', J = 'Juanito', Y = 'Yesenia', C = 'Caridad', Ra = 'Ramón';
// plano: v = narración, c = cámara [desde xyz, mira xyz, hasta xyz, mira xyz]
const INTRO = [
  { v: 'La Habana. Verano de mil novecientos noventa y cuatro.', hour: 18.15, c: [-30, 3, -24, 40, 6, 20, -8, 5, -30, 40, 8, 20] },
  { v: 'Cuando cayó la Unión Soviética, a Cuba se le fue acabando todo: el petróleo, la comida, la luz. Le pusieron un nombre bonito. Período Especial.', hour: 9, bicis: true, c: [-114, 1.2, 60, -114, 1.6, 0, -114, 2.4, 100, -114, 1.6, 20] },
  { v: 'Los apagones duraban tanto, que la gente ya no contaba las horas sin luz. Contaba las horas con luz.', hour: 20.2, dark: true, velas: true, c: [-91.5, 1.6, 127.6, -94.9, 1.15, 133, -93.6, 1.45, 129.6, -94.9, 1.2, 133] },
  { v: 'El cinco de agosto, La Habana gritó en el Malecón. Fue la mayor protesta en treinta y cinco años.', hour: 15, gente: true, c: [-100, 2.2, -2, -60, 2, -5, -80, 3.4, 3, -50, 1.5, -6] },
  { v: 'Seis días después llegó el anuncio: nadie detendría a quien quisiera irse. Y el mar se llenó de balsas.', hour: 6.4, flota: true, c: [0, 1, -150, 10, -1, -190, 14, 5, -140, 20, -1, -220] },
  { v: 'Más de treinta mil personas se lanzaron. Nadie sabe cuántas no llegaron.', hour: 19.2, sola: true, c: [10, -.6, -290, 0, -1.6, -300, 16, 1.5, -286, 0, -1.6, -300] },
  { v: 'Esta es la historia de dos de ellas.', hour: 18.1, pareja: true, c: [-146, 1.9, -7.5, -150, 1.1, -14, -147.5, 1.7, -9, -150, 1.3, -14] },
  { t: 'Noventa millas', s: 'Yesenia y Juanito', hour: 18.1, pareja: true, d: 6, c: [-151, 1.6, -9, -150, 1.6, -40, -151, 3.4, -5, -150, 2, -60] }
];
const LLEGADA = [
  { v: 'Tocaron tierra un miércoles, diecisiete de agosto. Dos días después, Estados Unidos dejó de recibir a los balseros. A los que venían detrás los llevaron a la base de Guantánamo.', hour: 6.7, florida: true, c: [26, 1, -985, 2, -.5, -1000, 14, 2, -978, 0, 0, -1004] },
  { v: 'Yesenia volvió a ser enfermera. Le tomó seis años. Juanito arregló bicicletas, después carros, después los carros de los que se burlaban de sus bicicletas.', hour: 7.4, florida: true, c: [-10, 1.4, -994, 4, .4, -1010, -20, 6, -985, 10, 10, -1080] },
  { v: 'Todos los domingos llaman a Caridad. Ella siempre hace la misma pregunta.', hour: 18.1, malecon: true, c: [-146, 1.9, -7.5, -150, 1.2, -14, -144, 2.6, -5, -150, 1, -20] }
];
// Cosas que llevar: cada una ayuda en el mar
const llevar = (n, usadas) => ({ op: [['Más agua', 'agua'], ['La foto de la familia', 'foto'], ['El botiquín de Yesenia', 'botiquin'], ['Un cubo para sacar agua', 'cubo']].filter(([, k]) => !usadas.includes(k)).slice(0, 3).map(([t, k]) => ({ t, set: k, mudo: true, d: n > 1 ? [llevar(n - 1, [...usadas, k])] : [] })) });

export const BALSA = {
  id: 'balsa', who: J, duo: 'Yesenia y Juanito', title: 'Noventa millas', blurb: 'Verano de 1994. Apagones, hambre y un plan que nadie puede saber: cruzar el mar en una balsa.', cash: 150, hour: 20.5, at: [-70, 118], era: true, destacada: true,
  steps: [
    { film: INTRO },
    { as: Y, tp: [-70, 118], to: C, at: [-90, 133], hour: 20.2, dark: true, fade: 'Tres semanas antes. Julio de 1994.', cap: 'Once horas sin luz', obj: 'Vuelve a casa con tu mamá', d: [
      [C, 'Llegaste, mi niña. Te guardé comida. Bueno… le dicen comida.'], [Y, '¿Y tú comiste, mami?'], [C, 'Yo comí temprano.'], [Y, 'Ayer también comiste temprano. Estás en los huesos.'],
      { op: [{ t: 'Vamos a partirlo a la mitad. Y no me discutas.', a: 1, set: 'mitad', d: [[C, 'Enfermera tenías que ser. Mandas más que un general.']] }, { t: 'Hoy en el hospital no había ni jabón, mami.', a: -1, d: [[C, 'Aquí tampoco. Pero de eso nadie se entera por la radio.']] }] },
      [C, 'Juanito pasó a buscarte. Traía una cara… Ese muchacho está pensando algo, y cuando un hombre callado piensa, hay que tener miedo.']] },
    { to: J, at: [-106.5, 160], obj: 'Busca a Juanito en su taller de bicicletas', d: [
      [J, 'Cierra la puerta. Habla bajito.'], [Y, 'No hay puerta, Juanito. La cambiaste por arroz.'], [J, 'Yesi… me voy. Nos vamos. Ramón sabe de mar y tu hermano Ale ya dijo que sí.'], [Y, '¿En qué se van a ir? ¿En una bicicleta?'], [J, 'En una balsa.'],
      { op: [{ t: '¿Tú sabes cuánta gente no ha llegado?', set: 'miedo', d: [[J, 'Sí. Y sé cuánta gente se está muriendo aquí, despacito, sin mojarse.']] }, { t: 'Si tú vas, yo voy.', a: 1, set: 'juntos', d: [[J, 'No lo digas por mí. Dilo cuando lo pienses por ti.']] }] },
      [Y, 'Trabajo curando a la gente sin medicinas. Estoy cansada de decir «lo siento». …Está bien. ¿Qué hay que hacer?']] },
    { as: J, tp: [-106.5, 170], hour: 14, fade: 'Al día siguiente.', cap: 'Lo que flota', obj: 'Reúne lo que haga falta, sin llamar la atención', junta: [[-121, 100, 'goma', 'Una goma de camión. La ponchera dijo que era para un columpio.'], [-70, 73, 'tabla', 'Unas tablas. Fueron la cama de alguien.'], [-166, 60, 'soga', 'Una soga. Esa no hizo preguntas.'], [-150, 119, 'lona', 'Una lona vieja. Con esto hacemos sombra.'], [-40, 133, 'bidon', 'Dos bidones. Huelen a luz brillante todavía.']] },
    { as: J, tp: [-70, 178.5], to: Ra, at: [-166.5, 95], hour: 23, dark: true, carga: true, fade: 'Esa noche.', cap: 'Nadie puede saberlo', obj: 'Lleva la goma al solar de Ramón sin que te vean', guardias: [[-95, 178.5, -75, 193], [-121.5, 150, -121.5, 175], [-106.5, 110, -106.5, 145], [-140, 133, -160, 133], [-166.5, 135, -181.5, 140]], d: [
      [Ra, '¿Te vio alguien?'], [J, 'Un perro. Pero era de confianza.'], [Ra, 'Escúchame bien, muchacho. Cuarenta años pescando y todavía le pido permiso. El mar no es malo. Es que no sabe que estás ahí.'],
      { op: [{ t: '¿Usted cree que lleguemos?', d: [[Ra, 'Yo creo que hay que salir creyéndolo. Después, ya se verá.']] }, { t: '¿Por qué se va usted, Ramón? A su edad.', a: 1, set: 'ramon', d: [[Ra, 'Tengo un nieto en Hialeah que cumple seis años. Nunca le he visto la cara. Por eso.']] }] }] },
    { as: Y, tp: [-70, 118], to: 'Nereida', at: [-98, 118], hour: 8, fade: 'Principios de agosto.', obj: 'Nereida, la del comité, te está llamando', d: [
      ['Nereida', 'Yesenita, mi amor. ¡Qué flaca estás! Oye, anoche sentí ruido en el solar de Ramón. ¿Tú no sabrás nada?'],
      { op: [{ t: 'Estarán arreglando el techo, Nereida. Con lo que llueve…', set: 'mentira', d: [['Nereida', 'El techo. A las once de la noche. Ajá.']] }, { t: 'Usted también tiene un hijo que se fue, Nereida.', a: 1, set: 'nereida', d: [['Nereida', '…Se fue en el ochenta. Yo misma le grité en la puerta. Catorce años llevo tragándome ese grito.'], ['Nereida', 'Yo anoche no oí nada. Dile a tu mamá que me guarde café.']] }] }] },
    { as: Y, tp: [10, -11], to: J, at: [-62, -11], hour: 15, gente: true, fade: '5 de agosto de 1994.', cap: 'El Malecón', obj: 'Hay miles de personas en la calle. Encuentra a Juanito', d: [
      [Y, '¡Juanito! ¿Qué está pasando?'], [J, 'Dijeron que venía una lancha. Vino la gente primero. ¡Óyelos, Yesi! Nunca había oído eso.'], [N, 'Gritan «libertad». Algunos lo dicen bajito, como probándose la palabra.'], [Y, 'Están llegando los camiones. Vámonos, Juanito. ¡Ya!'],
      { op: [{ t: 'Ayudar a un muchacho herido.', mudo: true, a: 1, set: 'herido', d: [[Y, 'Aprieta aquí. Fuerte. No lo sueltes hasta que pare.'], [J, 'Yesi, por favor…'], [Y, 'Un minuto. Para esto estudié.']] }, { t: 'Correr y no soltarle la mano.', mudo: true, d: [[N, 'Corren hasta que el ruido se vuelve mar.']] }] }] },
    { as: J, tp: [-70, 118], to: C, at: [-90, 133], hour: 20.5, dark: true, fade: '12 de agosto. Ayer lo dijeron por televisión: no van a detener a nadie.', cap: 'La despedida', obj: 'Despídete de Caridad', d: [
      [C, 'No me digas nada. Los vi hablar bajito tres semanas. Una madre oye hasta eso.'], [J, 'Venga con nosotros, Caridad.'], [C, 'Yo me mareo en la guagua, mijo. Además, alguien tiene que quedarse a contestar cuando llamen.'],
      { op: [{ t: 'Se la voy a cuidar. Se lo juro.', a: 1, d: [[C, 'No la cuides. Ella se cuida sola. Quiérela, que es más difícil.']] }, { t: 'Perdóneme por llevármela.', d: [[C, 'Tú no te la llevas. Se la lleva el país.']] }] },
      [N, 'La balsa es pequeña. Solo caben tres cosas más. ¿Qué llevan?'], llevar(3, []), [C, 'Váyanse ya, antes de que me arrepienta de ser valiente.']] },
    { as: Y, tp: [-120, -11], to: Ra, at: [-168, -11], hour: 4.9, gente: 'orilla', fade: '13 de agosto, antes del amanecer.', cap: 'La orilla', obj: 'Ramón y Ale esperan junto al muro', d: [
      [Ra, 'Hay buena mar. El que se quiera quedar, que se quede ahora. Nadie lo va a mirar feo.'], ['Ale', 'Yo no miro pa’ atrás porque me caigo.'], [N, 'La gente del barrio ayuda a bajar la balsa. Un desconocido les regala un limón. Una vieja les echa la bendición.'],
      { si: 'nereida', d: [[N, 'Entre la gente está Nereida. No grita. Levanta la mano.']], no: [] }, [J, '¿Lista?'], [Y, 'No. Vamos.']] },
    { mar: { z0: -70, z1: -300, h0: 5.2, h1: 9.5 }, cap: 'Día uno', obj: 'Rema hacia el norte', d: [[Ra, 'La corriente empuja pa’l este. Si no la peleamos, nos lleva a mitad del Atlántico.'], [Y, 'Todavía se ve la casa. No. Ya no sé si es la casa.']], subs: [['Ale', '¿Esto se mueve siempre así?'], [Ra, 'Esto no se está moviendo, muchacho. Esto es el mar dormido.'], [J, 'Mira, Yesi. El Morro parece de juguete.'], [Y, 'No quiero mirarlo. Quiero acordarme.']], fin: [[N, 'A media mañana, La Habana es una raya. Después, ni eso.']] },
    { mar: { z0: -300, z1: -530, h0: 11, h1: 18.4, aletas: 5, botellas: 6 }, cap: 'Día dos', fade: 'El segundo día.', obj: 'Esquiva las aletas y recoge lo que flote', d: [[Y, 'Un buche cada uno. Un buche, Ale, no dos.'], ['Ale', 'Yo creo que tomé medio.']], subs: [[J, 'Cuando lleguemos, lo primero: un vaso de agua con hielo.'], [Ra, 'Nadie se mueva. Eso que está ahí no es un delfín.'], ['Ale', 'Padre nuestro, que estás en los cielos…'], [Y, 'Tápense la cabeza con la lona.']], fin: [
      [J, 'Miren. ¡Una balsa! ¡Oye! ¡Oigan!'], [N, 'La balsa está vacía. Hay un zapato de niño y una botella con agua.'], { op: [{ t: 'Tomar el agua.', mudo: true, set: 'aguavacia', d: [[Y, 'Que nos perdonen.'], [Ra, 'Nos la dejaron. Así hay que pensarlo.']] }, { t: 'Dejarlo todo como está y rezar.', mudo: true, a: 1, set: 'rezar', d: [[N, 'Nadie sabe qué decir. Ramón se quita el sombrero.']] }] }] },
    { mar: { z0: -530, z1: -760, h0: 21, h1: 27.5, tormenta: true }, cap: 'La noche', fade: 'La tercera noche.', obj: 'Saca el agua con Espacio y no pierdas el norte', d: [[Ra, 'Amárrense. Eso que viene no es lluvia.'], [J, 'Yesi, si pasa algo…'], [Y, 'No va a pasar nada. ¡Saca agua!']], subs: [['Ale', '¡Nos hundimos!'], [J, '¡No pares, Ale, no pares!'], [Y, '¡Agárrate de mí!'], [Ra, '¡De frente a la ola! ¡Siempre de frente!']], fin: [
      [N, 'Al amanecer, el mar se hace el inocente.'], { si: 'botiquin', d: [[Y, 'Ramón, déjeme ver esa mano. Esto hay que coserlo.'], [Ra, 'Cosa, hija. He remendado redes peores.']], no: [[Y, 'Ramón, esa mano está fea. Y no traje nada. Nada.'], [Ra, 'Trajiste las tuyas. Con eso basta.']] }, { si: 'foto', d: [[J, 'La foto se mojó, pero todavía se les ve la risa.']], no: [] }] },
    { mar: { z0: -760, z1: -985, h0: 29.6, h1: 30.7, florida: true, avioneta: true, botellas: 3 }, cap: 'Día cuatro', fade: 'El cuarto día.', obj: 'Sigue hacia el norte. No te duermas', d: [['Ale', 'Yo ya no siento las manos.'], [Y, 'Háblenme. Que nadie se duerma. Ale, dime la tabla del siete.'], ['Ale', 'Siete por uno, siete. Siete por dos… quiero dormir.']], subs: [[J, '¿Oyen eso?'], [Y, '¡Una avioneta! ¡Aquí! ¡Aquí abajo!'], [Ra, 'Nos vio. Movió las alas. ¡Nos vio!'], ['Ale', 'Eso de allá… ¿son nubes?'], [Ra, 'No, muchacho. Las nubes no tienen luces.']], fin: [[J, 'Yesi. Yesi, despierta. Pisa.'], [Y, '¿Qué es?'], [J, 'Arena.']] },
    { as: J, tp: [6, -1003], raw: true, florida: true, to: 'Pescador', at: [-7, -1007], hour: 30.9, cap: 'La otra orilla', obj: 'Un hombre se acerca por la playa', d: [
      ['Pescador', '¡Muchachos! ¿De dónde salieron ustedes?'], [J, 'De La Habana.'], ['Pescador', '…Yo salí de Caibarién en el sesenta y seis. Siéntense. Siéntense, que ya llegaron.'],
      { op: [{ t: '¿Nos presta un teléfono?', a: 1, set: 'llamo', d: [['Pescador', 'Presto teléfono, agua, café y lo que haga falta.'], [Y, '¿Mami? Mami, soy yo. …Sí. Sí, mami. Comí temprano.']] }, { t: '¿Y ahora qué se hace?', d: [['Pescador', 'Ahora se llora un rato. Después se trabaja. Y los domingos se hacen las dos cosas.']] }] }] },
    { film: LLEGADA }],
  end: f => ['Noventa millas', '«¿Ya comieron?», pregunta Caridad. Y ellos siempre contestan que sí.' + (f.rezar ? ' Yesenia guarda en la mente un zapato de niño. Nunca supo de quién era.' : f.aguavacia ? ' En su mesa siempre hay un vaso de agua de más. Nadie lo toca.' : '') + ' A los que no llegaron.']
};
