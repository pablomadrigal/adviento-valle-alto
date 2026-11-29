import type { Marks, Variant } from './types';

export function pickVariant(variants: Variant[], m: Marks): Variant {
  const hit = variants.find((v) => v.when?.(m)) ?? variants.find((v) => !v.when);
  if (!hit) throw new Error('pickVariant: no matching variant and no default');
  return hit;
}

export function pickPurposes(m: Marks, pool: Variant[], universal: string[]): string[] {
  const out: string[] = [];
  for (const text of [...pool.filter((v) => v.when?.(m)).map((v) => v.text), ...universal]) {
    if (!out.includes(text)) out.push(text);
    if (out.length === 3) break;
  }
  return out;
}
