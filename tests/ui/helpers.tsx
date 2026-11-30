import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { STEPS } from '../../src/content/velas';
import { saveState } from '../../src/engine/persist';
import { initialState } from '../../src/engine/flow';
import { isSequential } from '../../src/engine/flow';
import type { GameState } from '../../src/engine/types';

/** Render the app positioned at a given step id (skipping the vela intro if shown). */
export function renderAt(stepId: string, extra: Partial<GameState> = {}) {
  const idx = STEPS.findIndex((s) => s.id === stepId);
  const step = STEPS[idx];
  saveState({
    ...initialState(),
    started: true,
    names: { a: 'Ana', b: 'Beto' },
    stepIndex: idx,
    turn: isSequential(step.kind) ? 'a' : 'both',
    ...extra,
  });
  const r = render(<App />);
  const intro = screen.queryByRole('button', { name: 'Empezar' });
  if (intro) fireEvent.click(intro);
  return r;
}

export const click = async (name: string | RegExp) => fireEvent.click(await screen.findByRole('button', { name }));
