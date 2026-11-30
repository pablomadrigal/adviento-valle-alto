export type Who = 'a' | 'b';
export type VelaN = 1 | 2 | 3 | 4;

export type StepKind =
  | 'secretChoice'
  | 'jointChoice'
  | 'selfGuess'
  | 'spotlight'
  | 'secretSlider'
  | 'rankOrder'
  | 'flipChallenge'
  | 'timedChallenge'
  | 'silence'
  | 'luz'
  | 'ignite'
  | 'purpose'
  | 'cartaInvite';

export interface Marks {
  clima?: 'dificil' | 'mixto' | 'bueno';
  climaGap?: boolean;
  peso?: string[];
  fe?: 'cerca' | 'lejos';
  ladron?: string[];
  necesidad?: string[];
}

export interface Variant {
  when?: (m: Marks) => boolean;
  text: string;
  seconds?: number;
}

export interface Step {
  id: string;
  vela: VelaN;
  kind: StepKind;
  essential: boolean;
  /** Switched off to fit the time budget; kept in the file to switch back on. */
  off?: boolean;
  prompt: string;
  /** Short helper line under the prompt (e.g. "Lo contestan juntos"). */
  hint?: string;
  options?: string[];
  /** Prompt used when the partner guesses ({a}/{b} = names). */
  guessPrompt?: string;
  talk?: { text: string; seconds: number };
  /**
   * Personalized talk prompts for steps both answer. Tokens: {me}, {other},
   * {mine} (my answer), {theirs} (the other's answer).
   */
  talkPair?: { same: string; diff: string };
  /** Extra talk prompt shown only when marks.climaGap is true. */
  gapTalk?: string;
  scored?: boolean;
  variants?: Variant[];
  luzPrompt?: string;
  sliderLabels?: [string, string];
}

export type AnswerValue = string | number | string[];

export interface Answer {
  a?: AnswerValue;
  b?: AnswerValue;
  /** What a guessed about b. */
  guessA?: string;
  /** What b guessed about a. */
  guessB?: string;
  joint?: string;
}

export interface GameState {
  names: { a: string; b: string };
  stepIndex: number;
  turn: Who | 'both';
  handoffPending: boolean;
  answers: Record<string, Answer>;
  luces: Partial<Record<VelaN, string>>;
  litCandles: number[];
  points: number;
  purpose?: string;
  skippedToEnd: boolean;
  finished: boolean;
  started: boolean;
}

export type Action =
  | { type: 'start'; a: string; b: string }
  | { type: 'answer'; stepId: string; who: Who | 'joint'; value: AnswerValue }
  | { type: 'guess'; stepId: string; who: Who; value: string }
  | { type: 'confirmHandoff' }
  | { type: 'next'; from?: string }
  | { type: 'reopenFinal' }
  | { type: 'setLuz'; vela: VelaN; text: string }
  | { type: 'ignite'; vela: VelaN }
  | { type: 'choosePurpose'; text: string }
  | { type: 'skipToEnd' }
  | { type: 'reset' };
