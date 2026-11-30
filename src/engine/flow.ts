import type { Action, Answer, GameState, Step, StepKind, Who } from './types';

const SEQUENTIAL: StepKind[] = ['secretChoice', 'secretSlider', 'rankOrder', 'selfGuess'];

export const isSequential = (kind: StepKind) => SEQUENTIAL.includes(kind);

export function initialState(): GameState {
  return {
    names: { a: '', b: '' },
    stepIndex: 0,
    turn: 'a',
    handoffPending: false,
    answers: {},
    luces: {},
    litCandles: [],
    points: 0,
    skippedToEnd: false,
    finished: false,
    started: false,
  };
}

export function currentStep(state: GameState, steps: Step[]): Step | undefined {
  return state.finished ? undefined : steps[state.stepIndex];
}

function enterStep(state: GameState, index: number, steps: Step[]): GameState {
  if (index >= steps.length) {
    return { ...state, stepIndex: steps.length, finished: true, handoffPending: false };
  }
  return {
    ...state,
    stepIndex: index,
    turn: isSequential(steps[index].kind) ? 'a' : 'both',
    handoffPending: false,
  };
}

/** Whether `who` has finished their part of a sequential step. */
export function partDone(step: Step, ans: Answer | undefined, who: Who): boolean {
  if (!ans) return false;
  const answered = ans[who] !== undefined;
  if (step.kind !== 'selfGuess') return answered;
  return answered && (who === 'a' ? ans.guessA : ans.guessB) !== undefined;
}

function afterPartUpdate(state: GameState, step: Step, prevAns: Answer | undefined): GameState {
  const ans = state.answers[step.id];
  if (state.turn === 'a' && partDone(step, ans, 'a')) {
    return { ...state, turn: 'b', handoffPending: true };
  }
  const bJustDone = !partDone(step, prevAns, 'b') && partDone(step, ans, 'b');
  if (bJustDone && step.scored) {
    const hits = (ans.guessA === ans.b ? 1 : 0) + (ans.guessB === ans.a ? 1 : 0);
    return { ...state, points: state.points + hits * 100 };
  }
  return state;
}

export function reduce(state: GameState, action: Action, steps: Step[]): GameState {
  switch (action.type) {
    case 'start':
      return enterStep(
        { ...initialState(), names: { a: action.a.trim(), b: action.b.trim() }, started: true },
        0,
        steps,
      );
    case 'answer':
    case 'guess': {
      const step = steps.find((s) => s.id === action.stepId);
      if (!step) return state;
      const prev = state.answers[step.id];
      const next: Answer = { ...prev };
      if (action.type === 'answer') {
        if (action.who === 'joint') next.joint = String(action.value);
        else next[action.who] = action.value;
      } else if (action.who === 'a') next.guessA = action.value;
      else next.guessB = action.value;
      const updated = { ...state, answers: { ...state.answers, [step.id]: next } };
      return isSequential(step.kind) ? afterPartUpdate(updated, step, prev) : updated;
    }
    case 'confirmHandoff':
      return { ...state, handoffPending: false };
    case 'next':
      if (action.from !== undefined && steps[state.stepIndex]?.id !== action.from) return state;
      return enterStep(state, state.stepIndex + 1, steps);
    case 'reopenFinal':
      return { ...enterStep(state, steps.length - 1, steps), finished: false };
    case 'setLuz':
      return { ...state, luces: { ...state.luces, [action.vela]: action.text } };
    case 'ignite':
      return state.litCandles.includes(action.vela)
        ? state
        : { ...state, litCandles: [...state.litCandles, action.vela].sort() };
    case 'choosePurpose':
      return { ...state, purpose: action.text };
    case 'skipToEnd': {
      const idx = steps.findIndex((s) => s.vela === 4 && s.kind === 'purpose');
      return { ...enterStep(state, idx < 0 ? steps.length : idx, steps), skippedToEnd: true };
    }
    case 'reset':
      return initialState();
  }
}
