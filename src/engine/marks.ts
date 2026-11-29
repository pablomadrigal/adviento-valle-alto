import type { Answer, Marks } from './types';

export const FE_LEJOS = 'Honestamente, lo sentimos lejos';

const uniq = (xs: string[]) => [...new Set(xs)];
const strs = (...vals: unknown[]) => vals.filter((v): v is string => typeof v === 'string');

export function deriveMarks(answers: Record<string, Answer>): Marks {
  const m: Marks = {};

  const clima = answers['v1-clima'];
  if (typeof clima?.a === 'number' && typeof clima?.b === 'number') {
    const avg = (clima.a + clima.b) / 2;
    m.clima = avg < 40 ? 'dificil' : avg < 70 ? 'mixto' : 'bueno';
    m.climaGap = Math.abs(clima.a - clima.b) >= 30;
  }

  const peso = answers['v1-peso'];
  if (peso) {
    const v = uniq(strs(peso.a, peso.b));
    if (v.length) m.peso = v;
  }

  const dios = answers['v1-dios'];
  if (dios?.joint) m.fe = dios.joint === FE_LEJOS ? 'lejos' : 'cerca';

  const ladron = answers['v2-ladron'];
  if (ladron) {
    const v = uniq(strs(ladron.a, ladron.b));
    if (v.length) m.ladron = v;
  }

  const nec = answers['v4-necesidad'];
  if (nec) {
    const tops = [nec.a, nec.b].map((r) => (Array.isArray(r) ? r[0] : undefined));
    const v = uniq(strs(...tops));
    if (v.length) m.necesidad = v;
  }

  return m;
}
