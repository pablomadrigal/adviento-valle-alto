import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepProps } from '../stepProps';
import { pickVariant, pickPurposes } from '../../engine/rules';
import { PURPOSE_POOL, UNIVERSAL_PURPOSES, VELAS } from '../../content/velas';
import { fill } from '../text';
import OptionList from './OptionList';
import Together from '../Together';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const velaDe = (n: number) => (n === 4 ? 'del amor' : `de la ${VELAS[n - 1].name.toLowerCase()}`);

function Challenge({ text, seconds, onDone }: { text: string; seconds?: number; onDone: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => (l ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <div className="center">
      <p className="serif" style={{ fontSize: 23, lineHeight: 1.35 }}>{text}</p>
      {seconds ? (
        left === null ? (
          <button className="btn ghost" onClick={() => setLeft(seconds)}>Empezar cronómetro ({seconds} s)</button>
        ) : (
          <div className="timer" aria-live="polite">{left > 0 ? fmt(left) : '¡Listo!'}</div>
        )
      ) : null}
      <button className="btn" onClick={onDone}>Seguir</button>
    </div>
  );
}

export function FlipChallenge({ step, state, marks, dispatch }: StepProps) {
  const [flipped, setFlipped] = useState(false);
  const v = pickVariant(step.variants ?? [{ text: step.prompt }], marks);
  return (
    <div style={{ perspective: 900 }}>
      <h2 className="center">{fill(step.prompt, state)}</h2>
      {!flipped ? (
        <motion.button
          className="card"
          onClick={() => setFlipped(true)}
          aria-label="Voltear la carta"
          style={{ width: '100%', minHeight: 260, display: 'grid', placeItems: 'center', background: 'linear-gradient(160deg,#3b2f7a,#241b47)', border: '1px solid var(--gold)' }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity }}
        >
          <div>
            <div style={{ fontSize: 56 }} aria-hidden>✦</div>
            <p className="serif" style={{ fontSize: 20, margin: 0, color: 'var(--gold-2)' }}>Toquen para voltear</p>
          </div>
        </motion.button>
      ) : (
        <motion.div className="card" initial={{ rotateY: -180, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
          <Challenge text={fill(v.text, state)} seconds={v.seconds} onDone={() => dispatch({ type: 'next', from: step.id })} />
        </motion.div>
      )}
    </div>
  );
}

export function TimedChallenge({ step, state, marks, dispatch }: StepProps) {
  const v = step.variants ? pickVariant(step.variants, marks) : { text: step.prompt, seconds: 30 };
  return (
    <div className="card">
      <Challenge text={fill(v.text, state)} seconds={v.seconds} onDone={() => dispatch({ type: 'next', from: step.id })} />
    </div>
  );
}

export function Silence({ step, state, marks, dispatch }: StepProps) {
  const vela = VELAS[step.vela - 1];
  const text = step.variants ? pickVariant(step.variants, marks).text : step.prompt;
  return (
    <motion.div className="center" style={{ background: 'rgba(5,3,14,0.75)', borderRadius: 24, padding: '28px 18px', marginTop: 8 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
      <motion.div style={{ fontSize: 42 }} animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 3, repeat: Infinity }} aria-hidden>🕯️</motion.div>
      <p className="serif" style={{ fontSize: 24, color: '#dcd8ff' }}>“{vela.verse.text}”</p>
      <p className="small muted">{vela.verse.ref}</p>
      <p style={{ fontSize: 18 }}>{fill(text, state)}</p>
      <button className="btn" onClick={() => dispatch({ type: 'next', from: step.id })}>Amén</button>
    </motion.div>
  );
}

export function Luz({ step, state, dispatch }: StepProps) {
  const [text, setText] = useState(state.luces[step.vela] ?? '');
  const [err, setErr] = useState(false);
  const save = () => {
    if (!text.trim()) return setErr(true);
    dispatch({ type: 'setLuz', vela: step.vela, text: text.trim() });
    dispatch({ type: 'next', from: step.id });
  };
  return (
    <div>
      <Together title="Escríbanla los dos juntos" />
      <h2>{step.prompt}</h2>
      <p className="serif muted" style={{ fontSize: 19 }}>{step.luzPrompt}</p>
      <textarea rows={3} maxLength={120} value={text} placeholder={step.luzPrompt} onChange={(e) => { setText(e.target.value); setErr(false); }} />
      <p className="small muted" style={{ textAlign: 'right', margin: '4px 0 0' }}>{text.length}/120</p>
      {err && <p className="error">Escriban su luz antes de encender</p>}
      <button className="btn" onClick={save}>Guardar nuestra luz</button>
    </div>
  );
}

const HOLD_MS = 1500;

function Finger({ id, name, active, done, onDown, onUp }: { id: string; name: string; active: boolean; done?: boolean; onDown: () => void; onUp: () => void }) {
  return (
    <motion.div
      data-testid={id}
      onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); onDown(); }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onContextMenu={(e) => e.preventDefault()}
      animate={{ scale: active ? 1.12 : 1 }}
      style={{
        width: 104, height: 104, borderRadius: 52, display: 'grid', placeItems: 'center', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none',
        border: `3px ${active || done ? 'solid' : 'dashed'} ${active || done ? 'var(--gold-2)' : 'var(--purple)'}`,
        background: done ? 'var(--gold)' : active ? 'rgba(242,169,59,0.25)' : 'transparent',
        color: done ? 'var(--gold-ink)' : 'var(--muted)', fontWeight: 700,
      }}
    >
      <span style={{ pointerEvents: 'none' }}>{name}</span>
    </motion.div>
  );
}

export function Ignite({ step, state, dispatch }: StepProps) {
  const lit = state.litCandles.includes(step.vela);
  const [act, setAct] = useState({ a: false, b: false });
  const [fails, setFails] = useState(0);
  const [turns, setTurns] = useState(false);
  const [aDone, setADone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const color = VELAS[step.vela - 1].color === 'pink' ? '#ed93b1' : '#7f77dd';

  useEffect(() => () => clearTimeout(timer.current), []);

  const fire = () => dispatch({ type: 'ignite', vela: step.vela });

  const down = (w: 'a' | 'b') => {
    if (lit) return;
    const next = { ...act, [w]: true };
    setAct(next);
    clearTimeout(timer.current);
    if (!turns && next.a && next.b) timer.current = setTimeout(fire, HOLD_MS);
    if (turns && w === 'a' && !aDone) timer.current = setTimeout(() => setADone(true), HOLD_MS);
    if (turns && w === 'b' && aDone) timer.current = setTimeout(fire, HOLD_MS);
  };
  const up = (w: 'a' | 'b') => {
    if (lit || !act[w]) return;
    setAct((s) => ({ ...s, [w]: false }));
    clearTimeout(timer.current);
    const other = w === 'a' ? 'b' : 'a';
    if (!turns && !act[other]) setFails((f) => f + 1);
  };

  const holding = !turns && act.a && act.b;

  return (
    <div className="center">
      <h2>{fill(step.prompt, state)}</h2>
      <div style={{ position: 'relative', height: 170 }}>
        <svg viewBox="0 0 120 170" width="120" aria-hidden>
          <rect x="45" y="70" width="30" height="96" rx="5" fill={color} />
          <motion.g
            style={{ originX: '60px', originY: '68px' }}
            animate={lit ? { scale: [1, 1.15, 0.95, 1], opacity: 1 } : { scale: holding ? 0.6 : 0.3, opacity: holding ? 0.6 : 0.12 }}
            transition={lit ? { duration: 1.6, repeat: Infinity } : { duration: HOLD_MS / 1000 }}
          >
            <circle cx="60" cy="44" r="30" fill="#f2a93b" opacity="0.2" />
            <path d="M60 14 C48 32 49 58 60 66 C71 58 72 32 60 14Z" fill="#fac775" />
            <path d="M60 36 C55 46 55 58 60 62 C65 58 65 46 60 36Z" fill="#fff4d6" />
          </motion.g>
        </svg>
        {lit &&
          Array.from({ length: 12 }).map((_, i) => (
            <motion.span
              key={i}
              aria-hidden
              style={{ position: 'absolute', left: '50%', top: 50, width: 6, height: 6, borderRadius: 3, background: '#fac775' }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: Math.cos((i / 12) * Math.PI * 2) * 90, y: Math.sin((i / 12) * Math.PI * 2) * 70, opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
          ))}
      </div>

      {lit ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="serif" style={{ fontSize: 24, color: 'var(--gold-2)', margin: '4px 0' }}>¡Vela {velaDe(step.vela)} encendida!</p>
          {state.luces[step.vela] && <div className="card"><p className="small muted" style={{ margin: 0 }}>Su luz de esperanza</p><p className="serif" style={{ fontSize: 19, margin: '4px 0 0' }}>{state.luces[step.vela]}</p></div>}
          <button className="btn" onClick={() => dispatch({ type: 'next', from: step.id })}>Seguir</button>
        </motion.div>
      ) : (
        <>
          <p style={{ fontWeight: 600, margin: '4px 0' }}>
            {turns ? (aDone ? `Ahora ${state.names.b}: mantén tu dedo` : `${state.names.a}: mantén tu dedo`) : holding ? 'Encendiendo… ¡no suelten!' : 'Pongan un dedo cada uno y no lo suelten'}
          </p>
          <p className="small muted" style={{ marginTop: 0 }}>Al mismo tiempo, hasta que prenda</p>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8 }}>
            <Finger id="finger-a" name={state.names.a} active={act.a} done={turns && aDone} onDown={() => down('a')} onUp={() => up('a')} />
            <Finger id="finger-b" name={state.names.b} active={act.b} onDown={() => down('b')} onUp={() => up('b')} />
          </div>
          {fails >= 2 && !turns && (
            <button className="link" onClick={() => { setTurns(true); setAct({ a: false, b: false }); }}>¿No prende? Háganlo por turnos</button>
          )}
        </>
      )}
    </div>
  );
}

export function Purpose({ step, state, marks, dispatch }: StepProps) {
  const options = pickPurposes(marks, PURPOSE_POOL, UNIVERSAL_PURPOSES);
  const [sel, setSel] = useState<string>();
  const [own, setOwn] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const choose = () => {
    const text = own !== null ? own.trim() : sel;
    if (!text) return setErr(true);
    dispatch({ type: 'choosePurpose', text });
    dispatch({ type: 'next', from: step.id });
  };
  return (
    <div>
      <Together title="Elijan los dos juntos" sub={step.hint} />
      <h2>{fill(step.prompt, state)}</h2>
      {own === null ? (
        <>
          <OptionList options={options} selected={sel} onSelect={(o) => { setSel(o); setErr(false); }} />
          <button className="btn ghost" onClick={() => setOwn('')}>Escribir el nuestro</button>
        </>
      ) : (
        <>
          <textarea rows={3} maxLength={120} value={own} placeholder="Nuestro propósito es…" onChange={(e) => { setOwn(e.target.value); setErr(false); }} />
          <button className="link" onClick={() => setOwn(null)}>Ver las sugerencias</button>
        </>
      )}
      {err && <p className="error">Elijan o escriban un propósito</p>}
      <button className="btn" onClick={choose}>Elegir este propósito</button>
    </div>
  );
}
