import { describe, it, expect } from 'vitest';
import { encodeCarta, decodeCarta, type Carta } from '../../src/carta/codec';
import { unlockDate, isUnlocked } from '../../src/carta/unlock';
import { buildIcs } from '../../src/carta/ics';

const long = ('Mi amor, ñandú, árbol, pingüino 🎄🙏\n'.repeat(40)).slice(0, 1500);
const carta: Carta = { from: 'Ana', to: 'Beto', text: long, v: 1, y: 2026 };

describe('codec', () => {
  it('round-trips a long letter with accents, emojis and newlines', () => {
    const enc = encodeCarta(carta);
    expect(enc).toMatch(/^[A-Za-z0-9+\-$]+$/);
    expect(decodeCarta(enc)).toEqual(carta);
  });

  it('returns null for garbage, truncated or empty input', () => {
    const enc = encodeCarta(carta);
    expect(decodeCarta('basura')).toBeNull();
    expect(decodeCarta(enc.slice(0, Math.floor(enc.length / 2)))).toBeNull();
    expect(decodeCarta('')).toBeNull();
  });
});

describe('unlock', () => {
  it('unlocks on 24 December at 19:00 local time', () => {
    expect(unlockDate(new Date(2026, 11, 6))).toEqual(new Date(2026, 11, 24, 19, 0));
    expect(isUnlocked(new Date(2026, 11, 24, 18, 59))).toBe(false);
    expect(isUnlocked(new Date(2026, 11, 24, 19, 0))).toBe(true);
  });

  it('a letter written in 2026 stays open in January 2027', () => {
    expect(isUnlocked(new Date(2027, 0, 3), 2026)).toBe(true);
  });
});

describe('ics', () => {
  it('builds a floating-time calendar reminder', () => {
    const ics = buildIcs(new Date(2026, 11, 24, 19, 0), 'Abrir nuestra carta de Nochebuena');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20261224T190000');
    expect(ics).toContain('SUMMARY:Abrir nuestra carta de Nochebuena');
    expect(ics).toContain('END:VCALENDAR');
  });
});
