import type { Action, Answer, GameState, Step, StepKind, Who } from './types';

const SEQUENTIAL: StepKind[] = ['secretChoice', 'secretSlider', 'rankOrder', 'selfGuess', 'spotlight'];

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

/** Whose turn it is to be "en el foco": it alternates from one spotlight step to the next. */
export function ownerFor(index: number, steps: Step[]): Who {
  const n = steps.slice(0, index).filter((s) => s.kind === 'spotlight').length;
  return n % 2 === 0 ? 'a' : 'b';
}

/**
 * Who answers first on a secret step. On a spotlight it is the owner;
 * on the other secret steps it alternates from one to the next.
 */
export function starterFor(index: number, steps: Step[]): Who {
  if (steps[index]?.kind === 'spotlight') return ownerFor(index, steps);
  const n = steps.slice(0, index).filter((s) => isSequential(s.kind) && s.kind !== 'spotlight').length;
  return n % 2 === 0 ? 'a' : 'b';
}

const otherOf = (w: Who): Who => (w === 'a' ? 'b' : 'a');

function enterStep(state: GameState, index: number, steps: Step[]): GameState {
  if (index >= steps.length) {
    return { ...state, stepIndex: steps.length, finished: true, handoffPending: false };
  }
  const seq = isSequential(steps[index].kind);
  return {
    ...state,
    stepIndex: index,
    turn: seq ? starterFor(index, steps) : 'both',
    handoffPending: seq,
  };
}

/** Whether `who` has finished their part of a sequential step. */
export function partDone(step: Step, ans: Answer | undefined, who: Who): boolean {
  if (!ans) return false;
  const answered = ans[who] !== undefined;
  if (step.kind === 'spotlight') return answered || (who === 'a' ? ans.guessA : ans.guessB) !== undefined;
  if (step.kind !== 'selfGuess') return answered;
  return answered && (who === 'a' ? ans.guessA : ans.guessB) !== undefined;
}

function afterPartUpdate(state: GameState, step: Step, prevAns: Answer | undefined, steps: Step[]): GameState {
  const ans = state.answers[step.id];
  const first = starterFor(steps.indexOf(step), steps);
  const second = otherOf(first);
  if (state.turn === first && partDone(step, ans, first) && !partDone(step, ans, second)) {
    return { ...state, turn: second, handoffPending: true };
  }
  const bothNow = partDone(step, ans, 'a') && partDone(step, ans, 'b');
  const bothBefore = partDone(step, prevAns, 'a') && partDone(step, prevAns, 'b');
  if (bothNow && !bothBefore && step.scored) {
    const hits =
      step.kind === 'spotlight'
        ? (ans.guessA !== undefined && ans.guessA === ans.b) || (ans.guessB !== undefined && ans.guessB === ans.a) ? 1 : 0
        : (ans.guessA === ans.b ? 1 : 0) + (ans.guessB === ans.a ? 1 : 0);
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
      return isSequential(step.kind) ? afterPartUpdate(updated, step, prev, steps) : updated;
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
