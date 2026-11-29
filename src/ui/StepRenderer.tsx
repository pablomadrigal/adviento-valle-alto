import type { ComponentType } from 'react';
import type { StepKind } from '../engine/types';
import type { StepProps } from './stepProps';
import { fill } from './text';

function Placeholder({ step, state, dispatch }: StepProps) {
  return (
    <div className="card">
      <h2>{fill(step.prompt, state)}</h2>
      <button className="btn" onClick={() => dispatch({ type: 'next' })}>Seguir</button>
    </div>
  );
}

export const REGISTRY: Partial<Record<StepKind, ComponentType<StepProps>>> = {};

export default function StepRenderer(props: StepProps) {
  const C = REGISTRY[props.step.kind] ?? Placeholder;
  return <C key={props.step.id} {...props} />;
}
