import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { currentStep, initialState, reduce } from '../engine/flow';
import { deriveMarks } from '../engine/marks';
import { clearState, loadState, saveState } from '../engine/persist';
import type { Action, GameState, Marks, Step } from '../engine/types';
import { STEPS } from '../content/velas';

export interface Game {
  state: GameState;
  step?: Step;
  marks: Marks;
  dispatch: (a: Action) => void;
}

export function useGame(steps: Step[] = STEPS): Game {
  const [state, raw] = useReducer(
    (s: GameState, a: Action) => reduce(s, a, steps),
    undefined,
    () => loadState() ?? initialState(),
  );

  useEffect(() => {
    if (state.started) saveState(state);
    else clearState();
  }, [state]);

  const dispatch = useCallback((a: Action) => raw(a), []);
  const marks = useMemo(() => deriveMarks(state.answers), [state.answers]);
  return { state, step: currentStep(state, steps), marks, dispatch };
}
