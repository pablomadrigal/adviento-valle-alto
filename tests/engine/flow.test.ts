import { describe, it, expect } from 'vitest';
import { initialState, reduce, currentStep, starterFor, ownerFor } from '../../src/engine/flow';
import type { Step, GameState, Action } from '../../src/engine/types';

const steps: Step[] = [
  { id: 's1', vela: 1, kind: 'secretChoice', essential: true, prompt: 'P1', options: ['x', 'y'] },
  { id: 's2', vela: 1, kind: 'jointChoice', essential: true, prompt: 'P2', options: ['x', 'y'] },
  { id: 's3', vela: 1, kind: 'luz', essential: true, prompt: 'P3', luzPrompt: 'Esperamos…' },
  { id: 'g1', vela: 3, kind: 'selfGuess', essential: false, prompt: 'G', options: ['x', 'y', 'z'], scored: true },
  { id: 'p4', vela: 4, kind: 'purpose', essential: true, prompt: 'Propósito' },
  { id: 'c4', vela: 4, kind: 'cartaInvite', essential: true, prompt: 'Carta' },
];

const run = (actions: Action[], s: GameState = initialState()) =>
  actions.reduce((st, a) => reduce(st, a, steps), s);

describe('flow reducer', () => {
  it('start sets names, first step and turn a', () => {
    const s = run([{ type: 'start', a: 'Ana', b: 'Beto' }]);
    expect(s.names).toEqual({ a: 'Ana', b: 'Beto' });
    expect(s.stepIndex).toBe(0);
    expect(s.turn).toBe('a');
    expect(s.handoffPending).toBe(true);
    expect(currentStep(s, steps)?.id).toBe('s1');
  });

  it('secret steps alternate who starts', () => {
    expect(starterFor(0, steps)).toBe('a');
    expect(starterFor(3, steps)).toBe('b');
  });

  it('secret choice: a answers, handoff, b answers, next advances', () => {
    let s = run([{ type: 'start', a: 'Ana', b: 'Beto' }, { type: 'confirmHandoff' }, { type: 'answer', stepId: 's1', who: 'a', value: 'x' }]);
    expect(s.handoffPending).toBe(true);
    expect(s.turn).toBe('b');
    s = run([{ type: 'confirmHandoff' }], s);
    expect(s.handoffPending).toBe(false);
    s = run([{ type: 'answer', stepId: 's1', who: 'b', value: 'y' }, { type: 'next' }], s);
    expect(s.answers.s1).toMatchObject({ a: 'x', b: 'y' });
    expect(s.stepIndex).toBe(1);
  });

  it('joint choice uses turn both and no handoff', () => {
    let s = run([{ type: 'start', a: 'A', b: 'B' }, { type: 'next' }]);
    expect(s.turn).toBe('both');
    s = run([{ type: 'answer', stepId: 's2', who: 'joint', value: 'x' }], s);
    expect(s.handoffPending).toBe(false);
    expect(s.answers.s2.joint).toBe('x');
  });

  it('scored selfGuess adds 100 per correct guess', () => {
    let s = run([{ type: 'start', a: 'A', b: 'B' }, { type: 'next' }, { type: 'next' }, { type: 'next' }]);
    expect(currentStep(s, steps)?.id).toBe('g1');
    expect(s.turn).toBe('b');
    expect(s.handoffPending).toBe(true);
    s = run(
      [
        { type: 'confirmHandoff' },
        { type: 'answer', stepId: 'g1', who: 'b', value: 'y' },
        { type: 'guess', stepId: 'g1', who: 'b', value: 'z' },
      ],
      s,
    );
    expect(s.turn).toBe('a');
    expect(s.handoffPending).toBe(true);
    s = run(
      [
        { type: 'confirmHandoff' },
        { type: 'answer', stepId: 'g1', who: 'a', value: 'x' },
        { type: 'guess', stepId: 'g1', who: 'a', value: 'y' },
      ],
      s,
    );
    expect(s.points).toBe(100);
  });

  it('ignite pushes the vela once', () => {
    const s = run([{ type: 'start', a: 'A', b: 'B' }, { type: 'ignite', vela: 1 }, { type: 'ignite', vela: 1 }]);
    expect(s.litCandles).toEqual([1]);
  });

  it('skipToEnd jumps to the vela 4 purpose step', () => {
    const s = run([{ type: 'start', a: 'A', b: 'B' }, { type: 'skipToEnd' }]);
    expect(currentStep(s, steps)?.id).toBe('p4');
    expect(s.skippedToEnd).toBe(true);
    expect(s.handoffPending).toBe(false);
  });

  it('next past the last step finishes', () => {
    const s = run([{ type: 'start', a: 'A', b: 'B' }, { type: 'skipToEnd' }, { type: 'next' }, { type: 'next' }]);
    expect(s.finished).toBe(true);
  });

  it('setLuz and choosePurpose store values; reset returns initial', () => {
    let s = run([
      { type: 'start', a: 'A', b: 'B' },
      { type: 'setLuz', vela: 1, text: 'Esperamos paz' },
      { type: 'choosePurpose', text: 'Rezar' },
    ]);
    expect(s.luces[1]).toBe('Esperamos paz');
    expect(s.purpose).toBe('Rezar');
    s = run([{ type: 'reset' }], s);
    expect(s).toEqual(initialState());
  });
});

describe('spotlight (en el foco)', () => {
  const sp: Step[] = [
    { id: 'x1', vela: 1, kind: 'secretChoice', essential: true, prompt: 'X', options: ['p', 'q'] },
    { id: 'f1', vela: 1, kind: 'spotlight', essential: true, prompt: 'F1', guessPrompt: 'G1', options: ['p', 'q'] },
    { id: 'f2', vela: 2, kind: 'spotlight', essential: true, prompt: 'F2', guessPrompt: 'G2', options: ['p', 'q'], scored: true },
  ];
  const go = (actions: Action[], s: GameState = initialState()) => actions.reduce((st, a) => reduce(st, a, sp), s);

  it('owners alternate between spotlight steps and the owner always answers first', () => {
    expect(ownerFor(1, sp)).toBe('a');
    expect(ownerFor(2, sp)).toBe('b');
    expect(starterFor(1, sp)).toBe('a');
    expect(starterFor(2, sp)).toBe('b');
  });

  it('owner answers, handoff to the guesser, guesser guesses, scored hit adds 100', () => {
    let s = go([{ type: 'start', a: 'A', b: 'B' }, { type: 'next' }, { type: 'next' }]);
    expect(s.turn).toBe('b');
    s = go([{ type: 'confirmHandoff' }, { type: 'answer', stepId: 'f2', who: 'b', value: 'q' }], s);
    expect(s.turn).toBe('a');
    expect(s.handoffPending).toBe(true);
    s = go([{ type: 'confirmHandoff' }, { type: 'guess', stepId: 'f2', who: 'a', value: 'q' }], s);
    expect(s.points).toBe(100);
  });
});
