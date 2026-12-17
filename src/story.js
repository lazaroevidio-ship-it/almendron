// Historias. Para escribir una nueva basta con copiar el formato:
//  ['Quién', 'lo que dice']            una línea de diálogo
//  { op: [{ t, $, a, set, d }] }       decisión: texto, dinero, ánimo, marca que recuerda, y lo que sigue
//  { si: 'marca', d: [...], no: [...] } según lo que decidiste antes
// Todo es ficción: los personajes no son personas reales.
const L = (skin, shirt, pant, hair, o = {}) => ({ skin, shirt, pant, hair, hat: false, fem: false, ...o });
export const WHO = { // aspecto y tono de voz
  Yosvany: { look: L('#a86f48', '#ffffff', '#c9b48a', '#16100c', { hat: true }), p: .95 }, Dayana: { look: L('#c68e66', '#f2c12e', '#2d3c5a', '#2a1a10', { fem: true }), p: 1.15 }, Nino: { look: L('#8d5a3a', '#2f8fd0', '#1c1c22', '#0d0d0d'), p: 1.1 },
  Mima: { look: L('#a86f48', '#f28bb0', '#7a6248', '#b9b4aa', { fem: true }), p: .9 }, 'El Flaco': { look: L('#6b4128', '#3aa76a', '#1c1c22', '#0d0d0d'), p: 1.05 }, 'La profe Marta': { look: L('#e0ac85', '#f5f1e6', '#4a4a4a', '#b9b4aa', { fem: true }), p: 1 }, Cachita: { look: L('#4e2f1e', '#ff8a3c', '#7a6248', '#16100c', { fem: true }), p: 1.1 }, Papo: { look: L('#c68e66', '#1d2b48', '#4a4a4a', '#5a3a1c', { hat: true }), p: .8 },
  'La del último': { look: L('#8d5a3a', '#7a4fb0', '#4a4a4a', '#16100c', { fem: true }), p: 1.2 }, 'El gestor': { look: L('#e0ac85', '#1d2b48', '#1c1c22', '#16100c'), p: 1 }, Funcionaria: { look: L('#c68e66', '#f5f1e6', '#1d2b48', '#5a3a1c', { fem: true }), p: 1 }, Abuelo: { look: L('#a86f48', '#f5f1e6', '#7a6248', '#b9b4aa', { hat: true }), p: .7 }, Comprador: { look: L('#6b4128', '#e8463c', '#2d3c5a', '#0d0d0d'), p: .9 },
  Randy: { look: L('#c68e66', '#e8463c', '#c9b48a', '#2a1a10'), p: 1.05 }, Abuela: { look: L('#6b4128', '#f5f1e6', '#7a4fb0', '#b9b4aa', { fem: true }), p: .85 }, Lis: { look: L('#e0ac85', '#3aa76a', '#dcd6c8', '#5a3a1c', { fem: true }), p: 1.25 }, Tato: { look: L('#4e2f1e', '#c9b48a', '#4a4a4a', '#b9b4aa', { hat: true }), p: .65 }
};
const N = 'Narrador';

const yosvany = {
  id: 'yosvany', who: 'Yosvany', age: 34, job: 'botero', title: 'Lo que dé el día', blurb: 'Un almendrón prestado, medio tanque y una madre que necesita su medicina.', cash: 900, hour: 6.8, at: [66, 11], car: true,
  steps: [
    { to: 'Mima', at: [78, 10], obj: 'Habla con Mima antes de salir', say: 'La Habana, 6:50 de la mañana. Llevan once horas sin luz.', dark: true, d: [
      ['Mima', 'Mijo, ¿ya te vas? Colé el último poquito de café. Tómatelo, que yo no tengo ganas.'], ['Yosvany', 'Mima, tú siempre tienes ganas de café.'], ['Mima', 'Bueno… tómate la mitad. Oye, se me acabaron las pastillas de la presión. No quería decírtelo.'],
      { op: [{ t: 'Hoy mismo te las consigo, aunque sea debajo de una piedra.', a: 1, set: 'promesa', d: [['Mima', 'No prometas, Yosvany. Haz lo que puedas, que aquí nadie puede más que eso.']] }, { t: '¿Y por qué no me lo dijiste antes?', a: -1, d: [['Mima', 'Porque ya tú cargas con bastante. Anda, que se te hace tarde.']] }] }] },
    { to: 'El Flaco', at: [-40, 73], obj: 'Busca gasolina: la cola está en la esquina', cola: true, d: [
      ['Yosvany', 'Buenas… ¿el último?'], ['El Flaco', 'Asere, el último llegó ayer. Dicen que el camión viene a las diez. O a las dos. O mañana.'], ['El Flaco', 'Ahora… si estás apurado, yo conozco a un muchacho que tiene un tanquecito. Ochocientos.'],
      { op: [{ t: 'Pago los ochocientos. El tiempo también cuesta.', $: -800, set: 'izquierda', d: [['El Flaco', 'Tú y yo nunca hablamos. Y cuélala con un trapo, por si acaso.']] }, { t: 'Hago la cola como todo el mundo.', set: 'cola', a: 1, d: [[N, 'Tres horas, dos discusiones y un chiste muy bueno después, llega el camión.'], ['El Flaco', 'Mira pa’ eso. Primera vez en el año que la paciencia paga.']] }] }] },
    { to: 'La profe Marta', at: [-120, 119], ride: [118, 193], obj: 'Recoge a una pasajera con el carro', obj2: 'Lleva a la profe Marta a su destino', subs: [
      ['La profe Marta', '¿Yosvany? ¿Yosvany Duarte, quinto grado, el que se comía la goma de borrar?'], ['Yosvany', '¡Profe! No me haga eso, que tengo una reputación.'], ['La profe Marta', 'Treinta y un años di clases. Ahora vendo dulces de coco en la parada. Gano más, fíjate tú.'], ['Yosvany', '¿Y no le duele, profe?'], ['La profe Marta', 'Me duele cuando un muchacho me paga con un billete y no sabe sacar el vuelto.']],
      d: [['La profe Marta', 'Aquí mismo. ¿Cuánto te debo, hijo?'], { op: [{ t: 'Usted a mí no me debe nada, profe.', a: 2, set: 'profe', d: [['La profe Marta', 'Entonces llévate estos dulces. Y la tabla del siete, que nunca te la aprendiste.']] }, { t: 'Son trescientos, profe. Está dura la cosa.', $: 300, a: -1, d: [['La profe Marta', 'Claro que sí. El trabajo se paga. Cuídate mucho.']] }] }] },
    { to: 'Cachita', at: [105, 133], obj: 'Pregúntale a Cachita por las pastillas', d: [
      ['Yosvany', 'Cachita, usted que lo sabe todo. ¿Pastillas de la presión?'], ['Cachita', 'En la farmacia no hay desde octubre. Pero mi hermana mandó un pomo. Son de ella, de afuera, de las buenas.'],
      { si: 'profe', d: [['Cachita', 'La profe Marta me contó lo tuyo, que no le quisiste cobrar. Llévatelas. Lo que se da, vuelve.'], { op: [{ t: 'Cachita, usted es una santa.', a: 2, set: 'pastillas', d: [['Cachita', 'Santa no, chismosa. Pero con corazón.']] }] }], no: [['Cachita', 'Se las vendo a cuatrocientos, mijo. Ojalá pudiera regalarlas, pero yo también como.'], { op: [{ t: 'Aquí están los cuatrocientos.', $: -400, set: 'pastillas', a: 1, d: [['Cachita', 'Y dile a tu mamá que camine un poquito por las tardes.']] }, { t: 'Déjeme ver si reúno algo y vuelvo.', a: -1, d: [['Cachita', 'No te demores, que ya me preguntaron por ellas dos veces.']] }] }] }] },
    { to: 'Mima', at: [78, 10], obj: 'Vuelve a casa con Mima', hour: 20.6, dark: true, fade: 'Cae la noche. Otra vez se fue la luz.', d: [
      { si: 'pastillas', d: [['Yosvany', 'Adivina qué traigo aquí.'], ['Mima', '¡Ay, mi niño! ¿Y cuánto te costó eso?'], { si: 'profe', d: [['Yosvany', 'Un viaje gratis y la tabla del siete.']], no: [['Yosvany', 'Nada, Mima. Un paseo.']] }], no: [['Yosvany', 'No pude, Mima. Mañana salgo más temprano.'], ['Mima', 'Mañana, entonces. Siéntate, que hay arroz y la conversación no se ha ido.']] },
      ['Mima', 'Ven, vamos a coger fresco. Cuando no hay luz se ven las estrellas. Algo tenía que tener de bueno.']] }],
  end: f => f.pastillas ? ['Lo que dé el día', 'Esa noche, a oscuras, la cuadra entera sacó los sillones a la acera. Alguien trajo un dominó y una vela. Mima se tomó su pastilla y ganó tres partidas.'] : ['Mañana, entonces', 'Yosvany no durmió. A las cinco ya estaba limpiando el parabrisas. En Cuba, «mañana» también es una forma de resistir.']
};

const dayana = {
  id: 'dayana', who: 'Dayana', age: 29, job: 'maestra', title: 'Los papeles', blurb: 'Su hermana la espera en Madrid. Faltan un turno, unos documentos y despedirse.', cash: 2500, hour: 4.2, at: [12, 315],
  steps: [
    { to: 'La del último', at: [36, 316], obj: 'Ponte en la cola de los trámites', cola: true, say: '4:10 de la mañana. La oficina abre a las ocho. La cola abrió anoche.', d: [
      ['Dayana', '¿Quién es el último?'], ['La del último', 'Yo, pero detrás de mí va una señora que fue a tomar agua, y delante un muchacho que está marcando para cuatro.'], ['Dayana', 'O sea, que soy la número…'], ['La del último', 'Cincuenta y tres. Si viene todo el mundo. ¿Tú también te vas?'],
      { op: [{ t: 'Mi hermana me está reclamando. Madrid.', a: 1, d: [['La del último', 'Qué suerte. Yo llevo dos años diciendo «este año».']] }, { t: 'Todavía no sé. Estoy averiguando.', set: 'duda', d: [['La del último', 'Eso dije yo. Y mira, ya me sé el nombre de la perra del custodio.']] }] }] },
    { to: 'El gestor', at: [-30, 316], obj: 'Un hombre te hace señas', d: [
      ['El gestor', 'Psst, muchacha. ¿Turno para hoy? Mil quinientos y entras de primera. Yo tengo a alguien adentro.'],
      { op: [{ t: 'Pago los mil quinientos.', $: -1500, a: -2, set: 'estafa', d: [['El gestor', 'Espérame aquí mismo. Cinco minutos.'], [N, 'Pasan cinco minutos. Pasa una hora. El hombre no vuelve.'], ['Dayana', 'Seré boba… Con lo que me costó reunir eso.']] }, { t: 'No, gracias. Yo hago mi cola.', a: 1, d: [['El gestor', 'Tú te lo pierdes, mami.'], ['Dayana', 'Lo que no pierdo son los mil quinientos.']] }] }] },
    { to: 'Funcionaria', at: [10, 317], obj: 'Entrega tus documentos', hour: 10.3, fade: 'Seis horas después…', d: [
      ['Funcionaria', 'Siguiente. A ver… Falta el certificado de nacimiento legalizado.'], ['Dayana', 'Aquí está. Me lo dieron en marzo.'], ['Funcionaria', 'Dice «Dayana» con «ll». Dallana. No coincide con el carné.'], ['Dayana', '¿Y eso cuánto demora en arreglarse?'],
      { op: [{ t: 'Compañera, por favor. Míreme. Soy yo, con «y».', a: 1, d: [['Funcionaria', '…Yo tengo una hija de tu edad. Déjame el papel. Vuelve el jueves, y no le digas a nadie que te lo dije.']] }, { t: '¡Esto es una falta de respeto!', a: -1, d: [['Funcionaria', 'Estoy de acuerdo. Pero yo no hice el papel. Corríjalo y vuelva. ¡Siguiente!'], [N, 'Le toma tres semanas más cambiar una letra.']] }] }] },
    { to: 'Comprador', at: [66, 250], obj: 'Vende la guitarra de tu papá para pagar el pasaje', hour: 16.5, fade: 'Un mes más tarde.', d: [
      ['Comprador', '¿Esta es la guitarra? Está vieja. Te doy cuatro mil.'], ['Dayana', 'Era de mi papá. Con ella enamoró a mi mamá en una descarga, en el 88.'], ['Comprador', 'Las historias no suenan, muchacha. Cuatro mil quinientos.'],
      { op: [{ t: 'Está bien. Llévesela.', $: 4500, a: -2, set: 'vendida', d: [['Comprador', 'La voy a cuidar. Te lo digo en serio.']] }, { t: 'No la vendo. Ya veré cómo pago.', a: 2, set: 'guitarra', d: [['Dayana', 'Hay cosas que no caben en la maleta, pero tampoco se dejan con cualquiera.']] }] }] },
    { to: 'Abuelo', at: [1.2, 156], raw: true, obj: 'Despídete de tu abuelo en el Prado', hour: 18.2, fade: 'Llegó la visa. Quedan dos días.', d: [
      ['Abuelo', 'Siéntate aquí. En este banco yo esperaba a tu abuela.'], { si: 'guitarra', d: [['Dayana', 'Abuelo, te traje la guitarra de papá. Quiero que la tengas tú.'], ['Abuelo', 'Entonces voy a tener que aprender a tocarla, pa’ que me oigas por teléfono.']], no: [['Dayana', 'Vendí la guitarra, abuelo. Perdóname.'], ['Abuelo', 'Tu papá la cambió una vez por un par de zapatos para ti. Estamos a mano.']] },
      ['Abuelo', 'Dime la verdad. ¿Tú quieres irte?'],
      { op: [{ t: 'Quiero. Y me duele quererlo.', set: 'va', d: [['Abuelo', 'Vete, mi niña. Irse no es olvidar. Yo te guardo el banco.']] }, { t: 'No, abuelo. Creo que me iba porque todo el mundo se va.', set: 'queda', a: 1, d: [['Abuelo', 'Quedarse también es un viaje. Más largo y con peores carreteras.']] }] }] },
    { auto: true, si: 'va', cine: 'avion', hour: 17.4, tp: [30, -11.4], fade: 'Dos días después.', d: [[N, 'Desde el Malecón se ven pasar los aviones. Esa tarde, uno llevaba a Dayana.'], ['Abuelo', '¡Adiós, mi niña! …Ya sé que no me oye. Pero uno lo dice.'], ['Dayana', 'Le juré que no iba a llorar. Aguanté hasta que vi el muro, chiquitico, allá abajo.']] }],
  end: f => f.va ? ['Los papeles', 'En Madrid hace frío y el café es bueno, pero se toma solo. Todos los domingos, a las once, suena el teléfono en el Prado.' + (f.guitarra ? ' El abuelo ya se sabe tres acordes.' : '')] : ['El banco del Prado', 'En septiembre, Dayana volvió a su aula. Treinta y dos niños y once libros. Su hermana no lo entendió. El abuelo, sí.']
};

const nino = {
  id: 'nino', who: 'Nino', age: 22, job: 'mecánico', title: 'La otra orilla', blurb: 'Su mejor amigo le dice que esta noche sale un bote. Tiene un día para decidir.', cash: 400, hour: 13, at: [-70, 59],
  steps: [
    { to: 'Randy', at: [-70, 11], obj: 'Randy te está esperando cerca del Malecón', say: 'A Nino le quedan diez horas para decidir.', d: [
      ['Randy', 'Nino. Es esta noche. Somos seis y queda un puesto. Es tuyo.'], ['Nino', '¿Esta noche? Randy, tú no sabes ni nadar.'], ['Randy', 'Ni falta que hace, si el bote flota.'], ['Nino', '¿Y si no flota?'], ['Randy', '…Asere, yo llevo tres años arreglando ventiladores que nadie me paga. Yo ya me hundí.'],
      { op: [{ t: 'Déjame pensarlo. Por lo menos déjame pensarlo.', d: [['Randy', 'Hasta las once. Después de eso, ya no hay después.']] }, { t: 'Cuenta conmigo.', set: 'impulso', d: [['Randy', 'No se lo digas a nadie. Ni a tu abuela. Menos a tu abuela.']] }] }] },
    { to: 'Abuela', at: [-120, 59], obj: 'Pasa por casa de tu abuela', d: [
      ['Abuela', 'Llegaste a buena hora. Hice frijoles. ¿Qué tienes? Traes cara de velorio.'],
      { op: [{ t: 'Nada, abuela. El calor.', a: -1, set: 'callo', d: [['Abuela', 'El calor. Ajá. Tu mamá también tenía calor la última vez que la vi.']] }, { t: 'Abuela… ¿y si me fuera?', a: 1, set: 'dijo', d: [['Abuela', 'Si te vas en avión, te plancho la camisa. Si te vas por el mar, me entierras antes.'], ['Abuela', 'Yo no te voy a amarrar, Nino. Pero no me obligues a hablarle a una foto.']] }] }] },
    { to: 'Tato', at: [-150, -11], obj: 'Un viejo pescador mira el mar desde el muro', hour: 17.6, fade: 'La tarde se va poniendo naranja.', d: [
      ['Tato', 'Está lindo, ¿verdad? Así mismito estaba el día que se fue mi hijo.'], ['Nino', '¿Y llegó?'], ['Tato', 'Veintiséis años llevo viniendo a preguntarle al mar. Todavía no me contesta.'], ['Tato', 'La gente cuenta los que llegan. Porque esos llaman.'],
      { op: [{ t: '¿Usted lo habría parado?', a: 1, d: [['Tato', 'Le habría dicho que lo quería. Eso se me quedó aquí. Lo otro lo decidía él.']] }, { t: 'A lo mejor está bien y no ha podido avisar.', d: [['Tato', 'Sí. A lo mejor. Con ese «a lo mejor» me levanto todos los días.']] }] }] },
    { to: 'Lis', at: [-1, 40], raw: true, obj: 'Lis te citó en el Prado', hour: 19.2, d: [
      ['Lis', 'Randy se lo contó a su prima, y su prima me lo contó a mí. Así que no me digas mentiras.'], ['Nino', 'Iba a decírtelo.'], ['Lis', '¿Cuándo? ¿Por una postal?'],
      { op: [{ t: 'Ven conmigo.', a: -1, d: [['Lis', 'No. Yo también me quiero ir, Nino, pero viva. Hay otros caminos. Más lentos, más feos, pero con suelo.']] }, { t: 'Si me quedo, ¿qué hacemos?', a: 1, set: 'lis', d: [['Lis', 'Lo de siempre: inventar. Mi tío necesita un mecánico. No es Miami, pero paga los viernes.']] }] }] },
    { to: 'Randy', at: [-174, -11], obj: 'Son las once. Randy te espera al final del Malecón', hour: 23, dark: true, fade: 'Once de la noche.', d: [
      ['Randy', 'Viniste. Yo sabía. Súbete, que no hay tiempo.'], [N, 'El bote es más chiquito de lo que imaginabas. Nadie habla. Una muchacha aprieta una foto contra el pecho.'],
      { op: [{ t: 'Subirte al bote.', set: 'mar', d: [['Randy', 'Agárrate bien. Y no mires pa’ atrás.']] }, { t: '«No voy, Randy. Y quisiera que tú tampoco.»', set: 'tierra', a: 1, d: [['Randy', '…Dile a mi vieja que la llamo el domingo.'], ['Nino', 'Díselo tú, asere. Quédate y díselo tú.'], [N, 'Randy lo abraza fuerte. Después, solo se oye el agua.']] }] }] },
    { auto: true, si: 'mar', cine: 'mar', hour: 2.2, dark: true, fade: 'Tres horas después. Las luces de La Habana ya no se ven.', d: [
      ['Randy', 'El motor se apagó. Dale otra vez. ¡Dale otra vez!'], [N, 'Nino es mecánico. Lo intenta durante horas, a oscuras. El motor no vuelve.'], ['Nino', 'No hay nada que hacer. Está muerto.'], ['Randy', 'No digas esa palabra aquí.'],
      { op: [{ t: 'Repartir la poca agua entre todos.', a: 1, set: 'agua', d: [[N, 'Un buche por persona. La muchacha de la foto le da el suyo al más viejo.']] }, { t: 'Cantar bajito, para que nadie se duerma.', a: 1, d: [['Nino', 'Esta la cantaba mi abuela cuando se iba la luz…'], [N, 'Al rato cantan los seis.']] }] },
      [N, 'Al segundo día el mar se levanta. Una ola parte el bote en dos.'], [N, 'Un barco los ve al amanecer. Suben cinco.'], ['Nino', '¿Randy? …¡Randy!']] },
    { to: 'Tato', at: [-150, -11], si: 'mar', hour: 7.2, fade: 'Dos semanas después. Los devolvieron a Cuba.', d: [['Tato', 'Volviste. Tu abuela estuvo aquí todas las noches, conmigo.'], ['Nino', 'Randy no sabía nadar, Tato. Yo lo sabía y me subí igual.'], ['Tato', 'Siéntate. Aquí no hay que hablar.']] },
    { to: 'Lis', at: [-60, -11], si: 'tierra', hour: 18, fade: 'Cuatro meses después.', d: [['Lis', '¿Cobraste?'], ['Nino', 'Es viernes, ¿no? Alcanza para dos pizzas y media.'], ['Lis', '¿Supiste algo de Randy?'], ['Nino', 'Nada. Su mamá me pregunta todos los domingos. Ya no sé qué cara poner.']] }],
  end: f => f.mar ? ['La otra orilla', 'Ahora son dos los que miran el mar desde el muro. La mamá de Randy todavía pone su plato en la mesa. Historias como esta han pasado de verdad, muchas veces.'] : ['Con suelo', 'Nino sigue queriendo irse. Tiene una carpeta con papeles y la paciencia de Lis. El domingo fue a ver a la mamá de Randy. No había noticias, pero había café.']
};
import { BALSA, CAST } from './balsa.js';
for (const k in CAST) WHO[k] = WHO[k] || CAST[k];
export const STORIES = [BALSA, yosvany, dayana, nino];

// Conversaciones con cualquiera que pase por la calle: [línea del vecino, respuesta tuya, remate]
export const CHAT = {
  luz: [['¿A ustedes ya les pusieron la luz?', 'Ni soñarlo.', 'Aquí la quitan sin avisar y la ponen pa’ despedirse.'], ['Se me echó a perder el pollo. ¡El pollo, mi vida!', '¿Entero?', 'Le hicimos el velorio y después la sopa.'], ['Con este apagón hasta los mosquitos andan con linterna.', 'Y saben dónde vivo.', 'Todos vivimos ahí, mijo.']],
  dia: [['¿Tú sabes qué sacaron en la bodega?', 'No, ¿qué sacaron?', 'Al bodeguero, que se puso a discutir.'], ['Llevo dos horas esperando la guagua.', '¿Y va a venir?', 'Eso es entre ella y Dios.'], ['Mi hijo me mandó una foto de la nieve.', '¿Y cómo le va?', 'Dice que bien. Pero sale serio en todas.'], ['¿Cambias pesos?', 'Cambio de tema, si quiere.', 'Ja, ja. Tú eres de los míos.'], ['Mi nieta ya habla con zeta. ¡Con zeta!', '¿Y la entiende?', 'Yo le entiendo hasta el silencio, por videollamada.'], ['Oye, ¿tú no eres familia de Cheo, el del pan?', 'No que yo sepa.', 'Pues pregúntale a tu mamá, porque eres igualitico.'], ['El café de hoy tiene más chícharo que café.', 'Pero despierta.', 'Despierta la nostalgia.'], ['Se vende permuta, se vende refrigerador, se vende todo.', '¿Se va usted?', 'Se va la casa. Yo todavía lo estoy pensando.']],
  noche: [['Aquí sentado se arregla el mundo.', '¿Y ya lo arregló?', 'Dos veces. Pero por la mañana amanece igual.'], ['¿Oyes el mar? De día no se oye.', 'Suena bonito.', 'Suena a que falta gente.'], ['Juega conmigo un dominó.', 'No tengo pareja.', 'Aquí nadie tiene, pero siempre aparece.']]
};
