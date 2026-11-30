import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';

export interface Carta {
  from: string;
  to: string;
  text: string;
  v: 1;
  /** Year the letter was written; it unlocks on 24 Dec of that year. */
  y: number;
}

export function encodeCarta(c: Carta): string {
  return compressToEncodedURIComponent(JSON.stringify(c));
}

export function decodeCarta(s: string): Carta | null {
  if (!s) return null;
  try {
    const raw = decompressFromEncodedURIComponent(s);
    if (!raw) return null;
    const c = JSON.parse(raw) as Partial<Carta>;
    if (c?.v !== 1 || typeof c.from !== 'string' || typeof c.to !== 'string' || typeof c.text !== 'string' || typeof c.y !== 'number') return null;
    return c as Carta;
  } catch {
    return null;
  }
}
