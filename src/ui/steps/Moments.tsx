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

const HOLD_MS = 800;

function Finger({ id, name, active, done, onDown, onUp }: { id: string; name: string; active: boolean; done?: boolean; onDown: () => void; onUp: () => void }) {
  return (
    <motion.div
      data-testid={id}
      onPointerDown={(e) => {
        onDown();
        try {
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        } catch {
          /* capture is a nicety; the hold still works without it */
        }
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onContextMenu={(e) => e.preventDefault()}
      animate={{ scale: active ? 1.1 : 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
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

/** Big candle whose flame grows from the wick (bottom-centre) and flickers once lit. */
function BigCandle({ color, lit, holding }: { color: string; lit: boolean; holding: boolean }) {
  return (
    <svg viewBox="0 0 120 170" width="120" aria-hidden style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="flameGlow">
          <stop offset="0%" stopColor="#fac775" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f2a93b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="45" y="70" width="30" height="96" rx="5" fill={color} />
      <rect x="58.5" y="62" width="3" height="9" rx="1.5" fill="#3a2a1a" />
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        initial={false}
        animate={lit ? { scale: [1.35, 1], opacity: 1 } : holding ? { scale: 0.55, opacity: 0.85 } : { scale: 0, opacity: 0 }}
        transition={lit ? { duration: 0.45, ease: 'easeOut' } : { duration: holding ? HOLD_MS / 1000 : 0.2, ease: 'easeOut' }}
      >
        <motion.g
          style={{ originX: 0.5, originY: 1 }}
          animate={lit ? { scaleY: [1, 1.08, 0.96, 1.04, 1], scaleX: [1, 0.97, 1.02, 0.98, 1] } : {}}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="60" cy="40" rx="34" ry="34" fill="url(#flameGlow)" />
          <path d="M60 10 C49 28 49 50 60 62 C71 50 71 28 60 10Z" fill="#fac775" />
          <path d="M60 32 C55 42 55 54 60 60 C65 54 65 42 60 32Z" fill="#fff4d6" />
        </motion.g>
      </motion.g>
    </svg>
  );
}

export function Ignite({ step, state, dispatch }: StepProps) {
  const lit = state.litCandles.includes(step.vela);
  const [act, setAct] = useState({ a: false, b: false });
  const actRef = useRef({ a: false, b: false });
  const [fails, setFails] = useState(0);
  const [turns, setTurns] = useState(false);
  const [aDone, setADone] = useState(false);
  const aDoneRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const color = VELAS[step.vela - 1].color === 'pink' ? '#ed93b1' : '#7f77dd';

  useEffect(() => () => clearTimeout(timer.current), []);

  const fire = () => dispatch({ type: 'ignite', vela: step.vela });
  const setBoth = (next: { a: boolean; b: boolean }) => {
    actRef.current = next;
    setAct(next);
  };

  const down = (w: 'a' | 'b') => {
    if (lit) return;
    const next = { ...actRef.current, [w]: true };
    setBoth(next);
    clearTimeout(timer.current);
    if (!turns && next.a && next.b) timer.current = setTimeout(fire, HOLD_MS);
    if (turns && w === 'a' && !aDoneRef.current) timer.current = setTimeout(() => { aDoneRef.current = true; setADone(true); }, HOLD_MS);
    if (turns && w === 'b' && aDoneRef.current) timer.current = setTimeout(fire, HOLD_MS);
  };
  const up = (w: 'a' | 'b') => {
    if (lit || !actRef.current[w]) return;
    const next = { ...actRef.current, [w]: false };
    setBoth(next);
    clearTimeout(timer.current);
    if (!turns && !next.a && !next.b) setFails((f) => f + 1);
  };

  const holding = !turns ? act.a && act.b : (act.a && !aDone) || (act.b && aDone);

  return (
    <div className="center">
      <h2>{fill(step.prompt, state)}</h2>
      <div style={{ position: 'relative', height: 175, display: 'grid', placeItems: 'center' }}>
        <BigCandle color={color} lit={lit} holding={holding} />
        {lit &&
          Array.from({ length: 12 }).map((_, i) => (
            <motion.span
              key={i}
              aria-hidden
              style={{ position: 'absolute', left: 'calc(50% - 3px)', top: 40, width: 6, height: 6, borderRadius: 3, background: '#fac775' }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: Math.cos((i / 12) * Math.PI * 2) * 85, y: Math.sin((i / 12) * Math.PI * 2) * 60, opacity: 0, scale: 0.4 }}
              transition={{ duration: 1, ease: 'easeOut' }}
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
          <div style={{ height: 8, borderRadius: 4, background: 'var(--card-2)', margin: '0 40px 10px', overflow: 'hidden' }}>
            {holding && (
              <motion.div
                data-testid="ignite-progress"
                style={{ height: '100%', background: 'var(--gold)', borderRadius: 4 }}
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: HOLD_MS / 1000, ease: 'linear' }}
              />
            )}
          </div>
          <p style={{ fontWeight: 600, margin: '4px 0' }}>
            {turns ? (aDone ? `Ahora ${state.names.b}: mantén tu dedo` : `${state.names.a}: mantén tu dedo`) : holding ? '¡Encendiendo… no suelten!' : 'Pongan un dedo cada uno al mismo tiempo'}
          </p>
          <p className="small muted" style={{ marginTop: 0 }}>Manténganlo un momento hasta que prenda</p>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8 }}>
            <Finger id="finger-a" name={state.names.a} active={act.a} done={turns && aDone} onDown={() => down('a')} onUp={() => up('a')} />
            <Finger id="finger-b" name={state.names.b} active={act.b} onDown={() => down('b')} onUp={() => up('b')} />
          </div>
          {fails >= 2 && !turns && (
            <button className="link" onClick={() => { setTurns(true); setBoth({ a: false, b: false }); }}>¿No prende? Háganlo por turnos</button>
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
