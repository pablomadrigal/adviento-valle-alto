import type { Answer, Step, Who } from '../engine/types';

export const sliderText = (v: number) =>
  v < 20 ? 'Tormenta fuerte' : v < 45 ? 'Lluvioso, pero aguantamos' : v < 70 ? 'Nublado con ratos de sol' : v < 88 ? 'Mayormente soleado' : 'Puro sol';

const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function asText(v: Answer['a']): string {
  if (typeof v === 'number') return sliderText(v);
  if (Array.isArray(v)) return v[0] ?? '';
  return v ?? '';
}

export interface PersonalTalk {
  same: boolean;
  header?: string;
  a?: string;
  b?: string;
}

/** Builds the talk prompts from what each one answered. */
export function personalTalk(step: Step, ans: Answer, names: Record<Who, string>): PersonalTalk {
  if (!step.talkPair) return { same: false };
  const A = lcFirst(asText(ans.a));
  const B = lcFirst(asText(ans.b));
  const fillFor = (tpl: string, me: Who) =>
    tpl
      .replaceAll('{me}', names[me])
      .replaceAll('{other}', names[me === 'a' ? 'b' : 'a'])
      .replaceAll('{mine}', me === 'a' ? A : B)
      .replaceAll('{theirs}', me === 'a' ? B : A);
  if (A === B) return { same: true, header: fillFor(step.talkPair.same, 'a') };
  return { same: false, a: fillFor(step.talkPair.diff, 'a'), b: fillFor(step.talkPair.diff, 'b') };
}
