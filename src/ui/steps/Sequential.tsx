import type { ReactNode } from 'react';
import { partDone } from '../../engine/flow';
import type { Who } from '../../engine/types';
import type { StepProps } from '../stepProps';
import TalkTimer from './TalkTimer';
import { personalTalk } from '../talk';

/**
 * Shared shell for "eligen en secreto → se revela → se hablan" steps.
 * Shows the input for whoever has the phone, then the reveal and talk prompt.
 */
export default function Sequential({ props, input, reveal, talkOnly }: { props: StepProps; input: (who: Who) => ReactNode; reveal: () => ReactNode; talkOnly?: Who }) {
  const { step, state, marks, dispatch } = props;
  const ans = state.answers[step.id];
  const bothDone = partDone(step, ans, 'a') && partDone(step, ans, 'b');
  const next = () => dispatch({ type: 'next', from: step.id });

  if (!bothDone) {
    const who: Who = state.turn === 'b' ? 'b' : 'a';
    return (
      <div>
        <p className="pill">🔒 Turno de {state.names[who]}</p>
        <p className="small muted" style={{ margin: '6px 0 0' }}>Responde en secreto</p>
        <div key={who}>{input(who)}</div>
      </div>
    );
  }

  const extra = step.gapTalk && marks.climaGap ? step.gapTalk : undefined;
  const pt = personalTalk(step, ans, state.names);
  const talkText = pt.same && pt.header ? pt.header : step.talk?.text ?? '';
  const questions = !pt.same && pt.a && pt.b ? { a: pt.a, b: pt.b } : undefined;
  return (
    <div>
      {reveal()}
      {step.talk ? (
        <TalkTimer text={talkText} seconds={step.talk.seconds} names={state.names} onDone={next} extra={extra} only={talkOnly} questions={questions} />
      ) : (
        <button className="btn" onClick={next}>Seguir</button>
      )}
    </div>
  );
}
