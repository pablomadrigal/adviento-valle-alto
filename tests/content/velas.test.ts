import { describe, it, expect } from 'vitest';
import { VELAS, STEPS, ALL_STEPS, PURPOSE_POOL, UNIVERSAL_PURPOSES, PASOS_PRUEBA } from '../../src/content/velas';
import { pickVariant, pickPurposes } from '../../src/engine/rules';
import { reduce, initialState, currentStep, ownerFor } from '../../src/engine/flow';
import type { Marks } from '../../src/engine/types';

describe('content', () => {
  it('has the 4 velas in liturgical order with their colors', () => {
    expect(VELAS.map((v) => v.name)).toEqual(['Esperanza', 'Paz', 'Alegría', 'Amor']);
    expect(VELAS.map((v) => v.color)).toEqual(['purple', 'purple', 'pink', 'purple']);
  });

  it('every vela has exactly one luz and one ignite, ignite last among vela 1-3 steps', () => {
    for (const n of [1, 2, 3, 4] as const) {
      const vs = STEPS.filter((s) => s.vela === n);
      expect(vs.filter((s) => s.kind === 'luz')).toHaveLength(1);
      expect(vs.filter((s) => s.kind === 'ignite')).toHaveLength(1);
      if (n < 4) expect(vs[vs.length - 1].kind).toBe('ignite');
    }
  });

  it('every variant set resolves for every combination of marks', () => {
    const ladrones = [undefined, ...(STEPS.find((s) => s.id === 'v2-ladron')!.options ?? [])];
    for (const clima of ['dificil', 'mixto', 'bueno', undefined] as const)
      for (const fe of ['cerca', 'lejos', undefined] as const)
        for (const l of ladrones) {
          const m: Marks = { clima, fe, ladron: l ? [l] : undefined };
          for (const s of STEPS.filter((x) => x.variants)) expect(() => pickVariant(s.variants!, m)).not.toThrow();
          expect(pickPurposes(m, PURPOSE_POOL, UNIVERSAL_PURPOSES)).toHaveLength(3);
        }
  });

  it('after skipToEnd every remaining step is essential and the first is purpose', () => {
    let s = reduce(initialState(), { type: 'start', a: 'A', b: 'B' }, STEPS);
    s = reduce(s, { type: 'skipToEnd' }, STEPS);
    expect(currentStep(s, STEPS)?.kind).toBe('purpose');
    expect(STEPS.slice(s.stepIndex).every((x) => x.essential)).toBe(true);
  });

  it('has the step ids deriveMarks reads (some may be switched off)', () => {
    const ids = ALL_STEPS.map((s) => s.id);
    for (const id of ['v1-clima', 'v1-peso', 'v1-dios', 'v2-ladron', 'v4-necesidad']) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has no empty prompts or options, and every luz has a luzPrompt', () => {
    for (const s of STEPS) {
      expect(s.prompt.trim()).not.toBe('');
      for (const o of s.options ?? []) expect(o.trim()).not.toBe('');
      if (s.kind === 'luz') expect(s.luzPrompt?.trim()).toBeTruthy();
      if (s.kind === 'selfGuess' || s.kind === 'spotlight') expect(s.guessPrompt).toBeTruthy();
    }
    expect(UNIVERSAL_PURPOSES.length).toBeGreaterThanOrEqual(3);
  });

  it('talks are 30 seconds per person, and 60 seconds when they answer together', () => {
    for (const s of STEPS.filter((x) => x.talk)) expect(s.talk!.seconds, s.id).toBe(s.kind === 'jointChoice' ? 60 : 30);
  });

  it('spotlights alternate owners', () => {
    const idx = STEPS.map((s, i) => (s.kind === 'spotlight' ? i : -1)).filter((i) => i >= 0);
    expect(idx.map((i) => STEPS[i].vela)).toEqual([3, 4]);
    expect(idx.map((i) => ownerFor(i, STEPS))).toEqual(['a', 'b']);
    for (const i of idx) expect(STEPS[i].guessPrompt).toContain('{other}');
  });

  it('vela 3 guessing steps are scored', () => {
    expect(STEPS.filter((s) => s.vela === 3 && (s.kind === 'selfGuess' || s.kind === 'spotlight')).every((s) => s.scored)).toBe(true);
  });

  it('fits the 25-minute budget: at most 4 activities per vela besides luz and ignite', () => {
    for (const n of [1, 2, 3, 4] as const) {
      const acts = STEPS.filter((s) => s.vela === n && !['luz', 'ignite', 'cartaInvite'].includes(s.kind));
      expect(acts.length, `vela ${n}`).toBeLessThanOrEqual(n === 4 ? 3 : 2);
    }
    expect(STEPS.find((s) => s.id === 'v2-perdon')!.variants!.every((v) => (v.seconds ?? 0) <= 60)).toBe(true);
    expect(ALL_STEPS.length).toBeGreaterThan(STEPS.length);
  });

  it('alegría asks what they admire in each other', () => {
    const v3 = STEPS.filter((s) => s.vela === 3).map((s) => s.id);
    expect(v3).toContain('v3-admiro');
    expect(v3).toContain('v3-risa');
  });

  it('exposes the playtest list of optional steps', () => {
    expect(PASOS_PRUEBA.length).toBe(STEPS.filter((s) => !s.essential).length);
  });
});
