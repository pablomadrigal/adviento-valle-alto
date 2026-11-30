/**
 * Todo el texto del juego vive aquí. Para ajustar preguntas, opciones o retos
 * basta con editar este archivo.
 *
 * - `essential: false` marca los pasos que se pueden quitar si falta tiempo.
 * - `off: true` apaga un paso para que el juego quepa en 25 minutos. Para prenderlo
 *   de nuevo, borra `off: true` (y apaga otro para no pasarte del tiempo).
 * - En los textos, {other} es el nombre del cónyuge y {me} el de quien tiene el celular.
 */
import type { Step, Variant, VelaN } from '../engine/types';
import { FE_LEJOS } from '../engine/marks';

export interface Vela {
  n: VelaN;
  name: string;
  theme: string;
  color: 'purple' | 'pink';
  verse: { text: string; ref: string };
}

export const VELAS: Vela[] = [
  { n: 1, name: 'Esperanza', theme: 'Mirar atrás', color: 'purple', verse: { text: 'Que el Dios de la esperanza los llene de toda alegría y paz.', ref: 'Rm 15,13' } },
  { n: 2, name: 'Paz', theme: 'Lo difícil', color: 'purple', verse: { text: 'La paz les dejo, mi paz les doy.', ref: 'Jn 14,27' } },
  { n: 3, name: 'Alegría', theme: 'Lo bueno', color: 'pink', verse: { text: 'Estén siempre alegres en el Señor.', ref: 'Flp 4,4' } },
  { n: 4, name: 'Amor', theme: 'Mirar adelante', color: 'purple', verse: { text: 'Hoy les ha nacido un Salvador.', ref: 'Lc 2,11' } },
];

const PESO = {
  trabajo: 'En el trabajo o el dinero',
  salud: 'En la salud',
  familia: 'Con la familia',
  decision: 'En una decisión grande',
  espiritual: 'En lo espiritual',
  diario: 'En el día a día',
};

const LADRON = {
  prisas: 'Las prisas',
  dinero: 'El dinero',
  pleitos: 'Pleitos que se repiten',
  familia: 'La familia',
  pantallas: 'Las pantallas',
  cansancio: 'El cansancio',
  silencios: 'Los silencios',
};

const has = (xs: string[] | undefined, v: string) => !!xs?.includes(v);

const perdon = (frase: string): string =>
  `Mirándose a los ojos, cada uno le dice al otro: "${frase}" y luego "Gracias por…".`;

export const ALL_STEPS: Step[] = [
  // ───────── Vela 1 · Esperanza: mirar atrás ─────────
  {
    id: 'v1-clima', vela: 1, kind: 'secretSlider', essential: true,
    prompt: 'Si este año fuera un clima, ¿cómo fue para nosotros?',
    sliderLabels: ['Tormenta', 'Sol'],
    gapTalk: 'Sus puntos quedaron lejos: escúchense con calma.',
    talk: { text: 'Cuéntale por qué pusiste tu punto ahí.', seconds: 30 },
    talkPair: {
      same: 'Los dos lo vieron «{mine}». Cuéntense por qué.',
      diff: '{me}, tú pusiste «{mine}» y {other} «{theirs}». ¿Qué vivió {other} este año que tú quizá no viste?',
    },
  },
  {
    id: 'v1-peso', off: true, vela: 1, kind: 'spotlight', essential: false,
    prompt: 'Donde más te necesité este año fue…',
    guessPrompt: '¿Dónde crees que más te necesitó {other} este año?',
    options: Object.values(PESO),
    talk: { text: 'Cuéntale el momento.', seconds: 30 },
  },
  {
    id: 'v1-dios', vela: 1, kind: 'jointChoice', essential: false,
    prompt: '¿Dónde estuvo Dios en nuestro año?',
    hint: 'Platíquenlo y elijan juntos',
    options: ['En una persona', 'En algo difícil', 'En una alegría', FE_LEJOS],
    talk: { text: 'Pongan nombre a ese momento o a esa persona.', seconds: 60 },
  },
  {
    id: 'v1-esperanza', off: true, vela: 1, kind: 'secretChoice', essential: false,
    prompt: 'Lo que me dio esperanza en nosotros este año fue…',
    options: ['Cómo me cuidaste', 'Cómo perdonaste', 'Cómo trabajaste por nosotros', 'Cómo rezaste', 'Cómo te reíste conmigo'],
    talk: { text: 'Dile cuándo lo viste.', seconds: 30 },
    talkPair: {
      same: '¡A los dos les dio esperanza «{mine}»! Cuéntense cuándo lo vieron.',
      diff: '{me}, a ti te dio esperanza «{mine}» y a {other} «{theirs}». Dile cuándo lo viste.',
    },
  },
  {
    id: 'v1-reto', off: true, vela: 1, kind: 'flipChallenge', essential: false,
    prompt: 'Volteen la carta',
    variants: [
      { when: (m) => m.clima === 'dificil', text: 'Con la mano en el hombro del otro, cada uno dice: "Gracias por quedarte, aun cuando…".', seconds: 60 },
      { text: 'Mírense a los ojos y cada uno completa: "Lo que más admiré de ti este año fue…".', seconds: 60 },
    ],
  },
  { id: 'v1-luz', vela: 1, kind: 'luz', essential: true, prompt: 'Su luz de esperanza', luzPrompt: 'Aunque este año ___, esperamos ___.' },
  { id: 'v1-ignite', vela: 1, kind: 'ignite', essential: true, prompt: 'Enciendan juntos la vela de la esperanza' },

  // ───────── Vela 2 · Paz: lo difícil ─────────
  {
    id: 'v2-ladron', vela: 2, kind: 'secretChoice', essential: true,
    prompt: 'Lo que más nos robó la paz este año fue…',
    options: Object.values(LADRON),
    talk: { text: '¿Lo ves igual? Cuéntale.', seconds: 30 },
    talkPair: {
      same: 'A los dos les robó la paz «{mine}». ¿Qué pueden hacer juntos para que el próximo año sea distinto?',
      diff: '{me}, ¿por qué crees que a {other} le robó más la paz «{theirs}» y a ti «{mine}»?',
    },
  },
  {
    id: 'v2-dentro', off: true, vela: 2, kind: 'spotlight', essential: false,
    prompt: 'Lo que más me quitó la paz por dentro este año fue…',
    guessPrompt: '¿Qué crees que le quitó más la paz por dentro a {other}?',
    options: ['El miedo al futuro', 'La culpa', 'Sentirme solo', 'El enojo', 'La preocupación por alguien', 'No sentirme suficiente'],
    talk: { text: 'Cuéntale por qué. Al final, que el otro te diga algo que te dé esperanza.', seconds: 30 },
  },
  {
    id: 'v2-discusion', off: true, vela: 2, kind: 'selfGuess', essential: false,
    prompt: 'Cuando discutimos, yo suelo…',
    guessPrompt: 'Y cuando discuten, ¿qué suele hacer {other}?',
    options: ['Cerrarme', 'Levantar la voz', 'Irme', 'Ceder para no pelear', 'Insistir hasta ganar'],
    talk: { text: '¿Qué necesitas del otro en ese momento? Díganselo.', seconds: 30 },
    talkPair: {
      same: 'Los dos suelen «{mine}». ¿Qué necesita cada uno del otro en ese momento?',
      diff: '{me}, tú escogiste «{mine}» y {other} «{theirs}». ¿Qué necesitas de {other} cuando pasa eso?',
    },
  },
  {
    id: 'v2-perdon', vela: 2, kind: 'flipChallenge', essential: true,
    prompt: 'El reto del perdón',
    variants: [
      { when: (m) => has(m.ladron, LADRON.prisas), text: perdon('Perdóname por las veces que no tuve tiempo para ti'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.pantallas), text: perdon('Perdóname por las veces que el celular me ganó tu atención'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.pleitos), text: perdon('Perdóname por las veces que volví al mismo pleito'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.dinero), text: perdon('Perdóname por las veces que la preocupación por el dinero pesó más que tú'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.familia), text: perdon('Perdóname por las veces que no te puse en primer lugar'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.cansancio), text: perdon('Perdóname por las veces que te tocó lo peor de mi cansancio'), seconds: 60 },
      { when: (m) => has(m.ladron, LADRON.silencios), text: perdon('Perdóname por los silencios en que te dejé solo'), seconds: 60 },
      { text: perdon('Perdóname por…'), seconds: 60 },
    ],
  },
  {
    id: 'v2-silencio', off: true, vela: 2, kind: 'silence', essential: false,
    prompt: 'Tómense de la mano. En silencio, pídanle a Dios su paz para su matrimonio.',
  },
  { id: 'v2-luz', vela: 2, kind: 'luz', essential: true, prompt: 'Su luz de esperanza', luzPrompt: 'Para tener más paz el próximo año, vamos a…' },
  { id: 'v2-ignite', vela: 2, kind: 'ignite', essential: true, prompt: 'Enciendan juntos la vela de la paz' },

  // ───────── Vela 3 · Alegría: lo bueno ─────────
  {
    id: 'v3-mejor', off: true, vela: 3, kind: 'selfGuess', essential: false, scored: true,
    prompt: 'Mi mejor momento del año fue…',
    guessPrompt: '¿Cuál fue el mejor momento del año para {other}?',
    options: ['Un viaje', 'Una fiesta familiar', 'Un logro', 'Un día normal juntos'],
    talk: { text: 'Cuéntense ese momento.', seconds: 30 },
    talkPair: {
      same: '¡Para los dos fue «{mine}»! ¿Fue el mismo momento?',
      diff: '{me}, para ti fue «{mine}» y para {other} «{theirs}». Cuéntale tu momento.',
    },
  },
  {
    id: 'v3-risa', vela: 3, kind: 'spotlight', essential: false, scored: true,
    prompt: 'Lo que más me hizo reír este año fue…',
    guessPrompt: '¿Qué crees que hizo reír más a {other} este año?',
    options: ['Algo de la familia', 'Una ocurrencia tuya', 'Un oso que hice yo', 'Un video o un meme'],
    talk: { text: '¡Cuéntale cuál fue!', seconds: 30 },
  },
  {
    id: 'v3-admiro', vela: 3, kind: 'selfGuess', essential: true, scored: true,
    prompt: 'Lo que más admiro de {other} es su…',
    guessPrompt: '¿Qué crees que {other} admira más de ti?',
    options: ['Paciencia', 'Fe', 'Ternura', 'Trabajo', 'Humor', 'Fortaleza'],
    talk: { text: 'Dile por qué.', seconds: 30 },
    talkPair: {
      same: '¡Los dos se admiran lo mismo: «{mine}»! Díganse por qué.',
      diff: '{me}, lo que más admiras de {other} es su «{mine}». Dile por qué.',
    },
  },
  {
    id: 'v3-reto', off: true, vela: 3, kind: 'flipChallenge', essential: false,
    prompt: 'Volteen la carta',
    variants: [
      { when: (m) => m.clima === 'dificil', text: 'Recuerden juntos la vez que más se rieron este año. ¡Cuéntenla!', seconds: 60 },
      { text: 'Abrazo de 20 segundos, sin soltarse.', seconds: 20 },
    ],
  },
  { id: 'v3-luz', vela: 3, kind: 'luz', essential: true, prompt: 'Su luz de esperanza', luzPrompt: 'Lo que más agradecemos de este año es…' },
  { id: 'v3-ignite', vela: 3, kind: 'ignite', essential: true, prompt: 'Enciendan juntos la vela de la alegría' },

  // ───────── Vela 4 · Amor: mirar adelante ─────────
  {
    id: 'v4-necesidad', off: true, vela: 4, kind: 'rankOrder', essential: false,
    prompt: 'Lo que más necesitamos el próximo año',
    hint: 'Ordénalo: lo más importante arriba',
    options: ['Tiempo juntos', 'Paz', 'Fe', 'Salud', 'Estabilidad', 'Familia'],
    talk: { text: 'Comparen sus primeros lugares. ¿Por qué lo pusieron ahí?', seconds: 30 },
    talkPair: {
      same: '¡Los dos pusieron primero «{mine}»! ¿Qué harán juntos para cuidarlo?',
      diff: '{me}, pusiste primero «{mine}» y {other} «{theirs}». ¿Por qué crees que para {other} eso va primero?',
    },
  },
  {
    id: 'v4-espero', vela: 4, kind: 'spotlight', essential: false,
    prompt: 'Lo que más espero de esta Navidad es…',
    guessPrompt: '¿Qué crees que espera más {other} de esta Navidad?',
    options: ['Paz en casa', 'Tiempo en familia', 'Reconciliarme con alguien', 'Sentir a Dios cerca', 'Descansar de verdad', 'Un nuevo comienzo'],
    talk: { text: 'Cuéntale por qué lo esperas.', seconds: 30 },
  },
  {
    id: 'v4-oracion', vela: 4, kind: 'silence', essential: false,
    prompt: 'Un momento con Dios',
    variants: [
      { when: (m) => m.fe === 'lejos', text: 'Este año sintieron a Dios lejos, y está bien decirlo. Él viene a buscarlos. Tómense de la mano y díganle juntos: "Ven, Señor, a nuestra casa esta Navidad".' },
      { text: 'Tómense de la mano, den gracias por este año y pidan juntos: "Que Jesús nazca de nuevo en nuestra casa".' },
    ],
  },
  { id: 'v4-proposito', vela: 4, kind: 'purpose', essential: true, prompt: 'Su propósito para esta Navidad', hint: 'Elijan uno juntos' },
  { id: 'v4-luz', vela: 4, kind: 'luz', essential: true, prompt: 'Su luz de esperanza', luzPrompt: 'En el año que viene, nuestro amor va a…' },
  { id: 'v4-ignite', vela: 4, kind: 'ignite', essential: true, prompt: 'Enciendan juntos la vela del amor' },
  { id: 'v4-final', vela: 4, kind: 'cartaInvite', essential: true, prompt: 'Su corona está encendida' },
];

/** Los pasos que de verdad se juegan (sin los apagados). */
export const STEPS: Step[] = ALL_STEPS.filter((s) => !s.off);

export const PURPOSE_POOL: Variant[] = [
  { when: (m) => m.fe === 'lejos', text: 'Confesarnos juntos antes de Navidad' },
  { when: (m) => has(m.peso, PESO.salud), text: 'Ofrecer juntos la Misa de Navidad por la salud de alguien' },
  { when: (m) => has(m.ladron, LADRON.pantallas) || has(m.peso, PESO.trabajo), text: 'Una noche sin celulares antes del 24' },
  { when: (m) => has(m.ladron, LADRON.pleitos), text: 'Escoger una palabra clave para pausar cuando empecemos a pelear' },
  { when: (m) => has(m.ladron, LADRON.prisas) || has(m.necesidad, 'Tiempo juntos'), text: 'Una cita de Adviento solo para nosotros antes del 24' },
  { when: (m) => has(m.ladron, LADRON.dinero), text: 'Hacer juntos el presupuesto de Navidad, sin miedo a hablar de dinero' },
  { when: (m) => has(m.ladron, LADRON.familia) || has(m.peso, PESO.familia), text: 'Decidir juntos, como equipo, cómo vivir las fiestas con la familia' },
  { when: (m) => has(m.ladron, LADRON.cansancio), text: 'Regalarnos una tarde de descanso sin pendientes' },
  { when: (m) => has(m.ladron, LADRON.silencios), text: 'Diez minutos cada noche para platicar, sin pantallas' },
  { when: (m) => m.fe === 'lejos' || has(m.necesidad, 'Fe') || has(m.peso, PESO.espiritual), text: 'Rezar juntos un misterio del Rosario cada noche de Adviento' },
];

export const UNIVERSAL_PURPOSES: string[] = [
  'Rezar juntos cada noche hasta Navidad',
  'Poner juntos el nacimiento y bendecirlo',
  'Hacer juntos una obra de caridad esta Navidad',
  'Escribirnos una nota de gratitud cada domingo de Adviento',
];

/** Pasos que se pueden quitar si en la prueba el tiempo no alcanza. */
export const PASOS_PRUEBA: string[] = STEPS.filter((s) => !s.essential).map((s) => s.id);
