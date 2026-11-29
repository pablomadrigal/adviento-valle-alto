import { describe, it, expect, vi } from 'vitest';
import { loadState, saveState, clearState, STORAGE_KEY } from '../../src/engine/persist';
import { initialState } from '../../src/engine/flow';

describe('persist', () => {
  it('round-trips state', () => {
    const s = { ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' }, stepIndex: 3 };
    saveState(s);
    expect(loadState()).toEqual(s);
  });

  it('keeps handoffPending so a reload resumes on the handoff screen', () => {
    saveState({ ...initialState(), handoffPending: true, turn: 'b' });
    expect(loadState()?.handoffPending).toBe(true);
  });

  it('returns null for corrupt JSON or missing data', () => {
    expect(loadState()).toBeNull();
    localStorage.setItem(STORAGE_KEY, '{nope');
    expect(loadState()).toBeNull();
  });

  it('never throws when storage is unavailable', () => {
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(() => saveState(initialState())).not.toThrow();
    expect(loadState()).toBeNull();
    expect(() => clearState()).not.toThrow();
    set.mockRestore();
    get.mockRestore();
  });
});
