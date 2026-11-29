import { describe, it, expect } from 'vitest';
import { deriveMarks, FE_LEJOS } from '../../src/engine/marks';
import { pickVariant, pickPurposes } from '../../src/engine/rules';
import type { Variant } from '../../src/engine/types';

describe('deriveMarks', () => {
  it('maps the clima slider average to dificil / mixto / bueno', () => {
    expect(deriveMarks({ 'v1-clima': { a: 20, b: 50 } }).clima).toBe('dificil'); // 35
    expect(deriveMarks({ 'v1-clima': { a: 40, b: 40 } }).clima).toBe('mixto');
    expect(deriveMarks({ 'v1-clima': { a: 69, b: 69 } }).clima).toBe('mixto');
    expect(deriveMarks({ 'v1-clima': { a: 70, b: 70 } }).clima).toBe('bueno');
  });

  it('flags a clima gap of 30 or more', () => {
    expect(deriveMarks({ 'v1-clima': { a: 20, b: 50 } }).climaGap).toBe(true);
    expect(deriveMarks({ 'v1-clima': { a: 20, b: 49 } }).climaGap).toBe(false);
  });

  it('fe is lejos only for the lejos option', () => {
    expect(deriveMarks({ 'v1-dios': { joint: FE_LEJOS } }).fe).toBe('lejos');
    expect(deriveMarks({ 'v1-dios': { joint: 'En una alegría' } }).fe).toBe('cerca');
  });

  it('collects peso and ladron from both partners, deduplicated', () => {
    const m = deriveMarks({
      'v1-peso': { a: 'La salud', b: 'La salud' },
      'v2-ladron': { a: 'Las prisas', b: 'Las pantallas' },
    });
    expect(m.peso).toEqual(['La salud']);
    expect(m.ladron).toEqual(['Las prisas', 'Las pantallas']);
  });

  it('necesidad is the union of each partner top 1', () => {
    const m = deriveMarks({ 'v4-necesidad': { a: ['Paz', 'Fe'], b: ['Fe', 'Paz'] } });
    expect(m.necesidad).toEqual(['Paz', 'Fe']);
  });

  it('empty answers give empty marks', () => {
    expect(deriveMarks({})).toEqual({});
  });
});

describe('rules', () => {
  const variants: Variant[] = [
    { when: (m) => m.clima === 'dificil', text: 'difícil' },
    { text: 'default' },
  ];

  it('pickVariant returns the first match, else the default', () => {
    expect(pickVariant(variants, { clima: 'dificil' }).text).toBe('difícil');
    expect(pickVariant(variants, {}).text).toBe('default');
  });

  it('pickVariant throws when nothing matches and there is no default', () => {
    expect(() => pickVariant([{ when: () => false, text: 'x' }], {})).toThrow();
  });

  const pool: Variant[] = [
    { when: (m) => m.fe === 'lejos', text: 'Confesarnos juntos' },
    { when: (m) => !!m.ladron?.includes('Las pantallas'), text: 'Noche sin celulares' },
  ];
  const universal = ['U1', 'U2', 'U3', 'U4'];

  it('pickPurposes fills with universal purposes', () => {
    expect(pickPurposes({}, pool, universal)).toEqual(['U1', 'U2', 'U3']);
  });

  it('pickPurposes puts matching purposes first, 3 distinct', () => {
    const r = pickPurposes({ fe: 'lejos', ladron: ['Las pantallas'] }, pool, ['Confesarnos juntos', 'U2', 'U3']);
    expect(r).toEqual(['Confesarnos juntos', 'Noche sin celulares', 'U2']);
  });
});
