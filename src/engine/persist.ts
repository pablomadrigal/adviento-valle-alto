import type { GameState } from './types';
import { initialState } from './flow';
import { STEPS } from '../content/velas';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export const STORAGE_KEY = 'corona-esperanza:v1';

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<GameState>;
    if (!isObj(p) || typeof p.stepIndex !== 'number') return null;
    const base = initialState();
    const s: GameState = {
      ...base,
      ...p,
      names: isObj(p.names) ? { a: String(p.names.a ?? ''), b: String(p.names.b ?? '') } : base.names,
      answers: isObj(p.answers) ? (p.answers as GameState['answers']) : {},
      luces: isObj(p.luces) ? (p.luces as GameState['luces']) : {},
      litCandles: Array.isArray(p.litCandles) ? p.litCandles.filter((n) => typeof n === 'number') : [],
      points: typeof p.points === 'number' ? p.points : 0,
    };
    s.stepIndex = Math.max(0, Math.min(Math.floor(p.stepIndex), STEPS.length));
    if (s.stepIndex >= STEPS.length) s.finished = true;
    return s;
  } catch {
    return null;
  }
}

export function saveState(s: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: play continues without persistence */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
