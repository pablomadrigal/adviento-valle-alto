import { useState } from 'react';
import { motion, Reorder, useDragControls } from 'framer-motion';
import type { Who } from '../../engine/types';
import type { StepProps } from '../stepProps';
import { fill } from '../text';
import OptionList from './OptionList';
import Sequential from './Sequential';
import Reveal, { RevealCard } from './Reveal';
import TalkTimer from './TalkTimer';
import Together from '../Together';

function PickAndConfirm({ title, options, onConfirm }: { title: string; options: string[]; onConfirm: (v: string) => void }) {
  const [sel, setSel] = useState<string>();
  const [err, setErr] = useState(false);
  return (
    <div>
      <h2>{title}</h2>
      <OptionList options={options} selected={sel} onSelect={(o) => { setSel(o); setErr(false); }} />
      {err && <p className="error">Elige una opción primero</p>}
      <button className="btn" onClick={() => (sel ? onConfirm(sel) : setErr(true))}>Confirmar</button>
    </div>
  );
}

export function SecretChoice(props: StepProps) {
  const { step, state, dispatch } = props;
  return (
    <Sequential
      props={props}
      input={(who) => (
        <PickAndConfirm title={fill(step.prompt, state, who)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who, value: v })} />
      )}
      reveal={() => {
        const ans = state.answers[step.id];
        return <Reveal title={fill(step.prompt, state, 'a')} names={state.names} a={String(ans.a)} b={String(ans.b)} />;
      }}
    />
  );
}

export function JointChoice({ step, state, dispatch }: StepProps) {
  const joint = state.answers[step.id]?.joint;
  if (!joint) {
    return (
      <div>
        <Together sub={step.hint ?? 'Platíquenlo y elijan una opción'} />
        <PickAndConfirm title={fill(step.prompt, state)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who: 'joint', value: v })} />
      </div>
    );
  }
  const next = () => dispatch({ type: 'next', from: step.id });
  return (
    <div>
      <h2>{fill(step.prompt, state)}</h2>
      <RevealCard name="Juntos eligieron">{joint}</RevealCard>
      {step.talk ? <TalkTimer text={step.talk.text} seconds={step.talk.seconds} names={state.names} onDone={next} /> : <button className="btn" onClick={next}>Seguir</button>}
    </div>
  );
}

const other = (w: Who): Who => (w === 'a' ? 'b' : 'a');

export function SelfGuess(props: StepProps) {
  const { step, state, dispatch } = props;
  return (
    <Sequential
      props={props}
      input={(who) => {
        const answered = state.answers[step.id]?.[who] !== undefined;
        return answered ? (
          <PickAndConfirm key="guess" title={fill(step.guessPrompt ?? '', state, who)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'guess', stepId: step.id, who, value: v })} />
        ) : (
          <PickAndConfirm key="self" title={fill(step.prompt, state, who)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who, value: v })} />
        );
      }}
      reveal={() => {
        const ans = state.answers[step.id];
        const row = (owner: Who, delay: number) => {
          const guesser = other(owner);
          const guess = guesser === 'a' ? ans.guessA : ans.guessB;
          const hit = guess === ans[owner];
          return (
            <RevealCard name={`${state.names[owner]} eligió`} delay={delay}>
              {String(ans[owner])}
              <p className="small" style={{ margin: '6px 0 0', fontWeight: 600, color: hit ? 'var(--ok)' : 'var(--soft)' }}>
                {hit ? `${state.names[guesser]} le atinó` : `${state.names[guesser]} no le atinó`}
              </p>
              {!hit && <p className="small muted" style={{ margin: 0, fontWeight: 400 }}>Dijo: {guess}</p>}
            </RevealCard>
          );
        };
        return (
          <div>
            <h2>{fill(step.prompt, state, 'a')}</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              {row('a', 0)}
              {row('b', 0.25)}
            </div>
          </div>
        );
      }}
    />
  );
}

export function Spotlight(props: StepProps) {
  const { step, state, dispatch } = props;
  const ans = state.answers[step.id];
  const owner: Who = ans?.a !== undefined ? 'a' : ans?.b !== undefined ? 'b' : state.turn === 'b' ? 'b' : 'a';
  const guesser = other(owner);
  const banner = (
    <p className="pill" style={{ fontSize: 15, background: 'rgba(237,147,177,0.18)', color: 'var(--pink)' }}>🔦 En el foco: {state.names[owner]}</p>
  );
  return (
    <div>
      <Sequential
        props={props}
        talkOnly={owner}
        input={(who) => (
          <div>
            {banner}
            {who === owner ? (
              <PickAndConfirm title={fill(step.prompt, state, who)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who, value: v })} />
            ) : (
              <PickAndConfirm title={fill(step.guessPrompt ?? '', state, who)} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'guess', stepId: step.id, who, value: v })} />
            )}
          </div>
        )}
        reveal={() => {
          const answer = String(ans[owner]);
          const guess = guesser === 'a' ? ans.guessA : ans.guessB;
          const hit = guess === answer;
          return (
            <div>
              {banner}
              <h2>{fill(step.prompt, state, owner)}</h2>
              <RevealCard name={`${state.names[owner]} eligió`}>
                <span style={{ fontSize: 22 }}>{answer}</span>
              </RevealCard>
              <motion.p className="center serif" style={{ fontSize: 22, margin: '12px 0 0', color: hit ? 'var(--ok)' : 'var(--soft)' }} initial={{ scale: 0 }} animate={{ scale: [0, 1.15, 1] }} transition={{ delay: 0.5 }}>
                {hit ? `¡${state.names[guesser]} le atinó!` : `${state.names[guesser]} no le atinó`}
              </motion.p>
              {!hit && <p className="center small muted" style={{ margin: 0 }}>{state.names[guesser]} dijo: {guess}</p>}
            </div>
          );
        }}
      />
    </div>
  );
}

export const sliderText = (v: number) =>
  v < 20 ? 'Tormenta fuerte' : v < 45 ? 'Lluvioso, pero aguantamos' : v < 70 ? 'Nublado con ratos de sol' : v < 88 ? 'Mayormente soleado' : 'Puro sol';

function SliderInput({ title, labels, onConfirm }: { title: string; labels: [string, string]; onConfirm: (v: number) => void }) {
  const [v, setV] = useState(50);
  return (
    <div>
      <h2>{title}</h2>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small muted">
          <span>🌧️ {labels[0]}</span>
          <span>{labels[1]} ☀️</span>
        </div>
        <input type="range" min={0} max={100} step={1} value={v} onChange={(e) => setV(Number(e.target.value))} style={{ width: '100%', margin: '16px 0 6px', accentColor: 'var(--gold)' }} aria-label={title} />
        <p className="center" style={{ color: 'var(--gold-2)', fontWeight: 700, margin: 0 }}>{sliderText(v)}</p>
      </div>
      <button className="btn" onClick={() => onConfirm(v)}>Confirmar</button>
    </div>
  );
}

export function SecretSlider(props: StepProps) {
  const { step, state, dispatch } = props;
  const labels = step.sliderLabels ?? ['Tormenta', 'Sol'];
  return (
    <Sequential
      props={props}
      input={(who) => <SliderInput title={fill(step.prompt, state, who)} labels={labels} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who, value: v })} />}
      reveal={() => {
        const ans = state.answers[step.id];
        const a = Number(ans.a);
        const b = Number(ans.b);
        return (
          <div>
            <h2>{fill(step.prompt, state, 'a')}</h2>
            <div className="card">
              <div style={{ position: 'relative', height: 64, margin: '0 14px' }}>
                <div style={{ position: 'absolute', top: 30, left: 0, right: 0, height: 6, borderRadius: 3, background: 'linear-gradient(90deg,#4b5a8a,#f2a93b)' }} />
                {([['a', a], ['b', b]] as const).map(([w, val], i) => (
                  <div key={w} style={{ position: 'absolute', left: `${val}%`, top: i === 0 ? 0 : 38, transform: 'translateX(-50%)', textAlign: 'center' }}>
                    <span className="small" style={{ fontWeight: 700 }}>{state.names[w]}</span>
                  </div>
                ))}
                {[a, b].map((val, i) => (
                  <div key={i} style={{ position: 'absolute', left: `${val}%`, top: 24, width: 18, height: 18, marginLeft: -9, borderRadius: 9, background: i === 0 ? 'var(--gold-2)' : 'var(--pink)', border: '2px solid var(--night)' }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }} className="small muted">
                <span>{state.names.a}: {sliderText(a)}</span>
                <span>{state.names.b}: {sliderText(b)}</span>
              </div>
            </div>
          </div>
        );
      }}
    />
  );
}

function RankItem({ it, i, move }: { it: string; i: number; move: (i: number, d: number) => void }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={it} className="option" dragListener={false} dragControls={controls}>
      <span
        className="letter"
        aria-label={`Arrastrar ${it}`}
        onPointerDown={(e) => controls.start(e)}
        style={{ touchAction: 'none', cursor: 'grab' }}
      >
        {i + 1}
      </span>
      <span style={{ flex: 1 }}>{it}</span>
      <button className="link" aria-label={`Subir ${it}`} onClick={() => move(i, -1)} style={{ textDecoration: 'none', fontSize: 18 }}>▲</button>
      <button className="link" aria-label={`Bajar ${it}`} onClick={() => move(i, 1)} style={{ textDecoration: 'none', fontSize: 18 }}>▼</button>
    </Reorder.Item>
  );
}

function RankInput({ title, hint, options, onConfirm }: { title: string; hint?: string; options: string[]; onConfirm: (v: string[]) => void }) {
  const [items, setItems] = useState(options);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    setItems(n);
  };
  return (
    <div>
      <h2>{title}</h2>
      {hint && <p className="small muted">{hint}</p>}
      <Reorder.Group axis="y" values={items} onReorder={setItems} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((it, i) => (
          <RankItem key={it} it={it} i={i} move={move} />
        ))}
      </Reorder.Group>
      <button className="btn" onClick={() => onConfirm(items)}>Confirmar</button>
    </div>
  );
}

export function RankOrder(props: StepProps) {
  const { step, state, dispatch } = props;
  return (
    <Sequential
      props={props}
      input={(who) => <RankInput title={fill(step.prompt, state, who)} hint={step.hint} options={step.options ?? []} onConfirm={(v) => dispatch({ type: 'answer', stepId: step.id, who, value: v })} />}
      reveal={() => {
        const ans = state.answers[step.id];
        return (
          <div>
            <h2>{fill(step.prompt, state, 'a')}</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              {(['a', 'b'] as const).map((w, i) => (
                <RevealCard key={w} name={state.names[w]} delay={i * 0.25}>
                  <ol data-testid="top3" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', fontSize: 16 }}>
                    {(ans[w] as string[]).slice(0, 3).map((x, k) => (
                      <li key={x}>{k + 1}. {x}</li>
                    ))}
                  </ol>
                </RevealCard>
              ))}
            </div>
          </div>
        );
      }}
    />
  );
}
