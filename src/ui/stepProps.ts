import type { Action, GameState, Marks, Step } from '../engine/types';

export interface StepProps {
  step: Step;
  state: GameState;
  marks: Marks;
  dispatch: (a: Action) => void;
}
