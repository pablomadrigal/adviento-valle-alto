import { describe, it, expect } from 'vitest';
import { cardLines, wrapText } from '../../src/card/renderCard';
import { initialState } from '../../src/engine/flow';

const base = { ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' } };
const now = new Date(2026, 11, 6, 12, 0);

describe('cardLines', () => {
  it('keeps luces in vela order and omits missing ones', () => {
    const l = cardLines({ ...base, luces: { 3: 'tres', 1: 'uno' } }, now);
    expect(l.luces).toEqual([
      { vela: 'Esperanza', text: 'uno' },
      { vela: 'Alegría', text: 'tres' },
    ]);
  });

  it('includes names, purpose, date and points only when positive', () => {
    const l = cardLines({ ...base, purpose: 'Rezar juntos', points: 300 }, now);
    expect(l.names).toBe('Ana y Beto');
    expect(l.purpose).toBe('Rezar juntos');
    expect(l.points).toBe(300);
    expect(l.date).toBe('6 de diciembre de 2026');
    expect(cardLines(base, now).points).toBeUndefined();
  });

  it('works with an empty game (skip to end)', () => {
    const l = cardLines(base, now);
    expect(l.luces).toEqual([]);
    expect(l.purpose).toBeUndefined();
    expect(l.verse).toContain('Lc 2,11');
  });
});

describe('wrapText', () => {
  it('wraps words to the max width using the measure function', () => {
    const measure = (s: string) => s.length;
    expect(wrapText('uno dos tres cuatro', 8, measure)).toEqual(['uno dos', 'tres', 'cuatro']);
  });
});
