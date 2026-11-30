import type { ComponentType } from 'react';
import type { StepKind } from '../engine/types';
import type { StepProps } from './stepProps';
import { fill } from './text';
import { FlipChallenge, TimedChallenge, Silence, Luz, Ignite, Purpose } from './steps/Moments';
import Final from './screens/Final';
import { SecretChoice, JointChoice, SelfGuess, SecretSlider, RankOrder, Spotlight } from './steps/Choices';

function Placeholder({ step, state, dispatch }: StepProps) {
  return (
    <div className="card">
      <h2>{fill(step.prompt, state)}</h2>
      <button className="btn" onClick={() => dispatch({ type: 'next', from: step.id })}>Seguir</button>
    </div>
  );
}

export const REGISTRY: Partial<Record<StepKind, ComponentType<StepProps>>> = {
  secretChoice: SecretChoice,
  jointChoice: JointChoice,
  selfGuess: SelfGuess,
  spotlight: Spotlight,
  secretSlider: SecretSlider,
  rankOrder: RankOrder,
  flipChallenge: FlipChallenge,
  timedChallenge: TimedChallenge,
  silence: Silence,
  luz: Luz,
  ignite: Ignite,
  purpose: Purpose,
  cartaInvite: Final,
};

export default function StepRenderer(props: StepProps) {
  const C = REGISTRY[props.step.kind] ?? Placeholder;
  return <C key={props.step.id} {...props} />;
}
