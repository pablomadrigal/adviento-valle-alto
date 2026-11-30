import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Who } from '../../engine/types';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function PersonTimer({ name, label, seconds, question, row }: { name: string; label?: string; seconds: number; question?: string; row?: boolean }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);

  const done = running && left <= 0;
  const clock = done ? (
    <motion.p className="serif" style={{ color: 'var(--ok)', fontSize: 20, margin: '6px 0' }} initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
      ¡Listo{label ? '' : `, ${name}`}!
    </motion.p>
  ) : (
    <div className="timer" style={{ fontSize: 40, margin: '4px 0' }} aria-live="polite">{fmt(left)}</div>
  );
  const start = !running && (
    <button className="btn ghost" style={{ marginTop: 0, minHeight: 44, fontSize: 15 }} aria-label={`Empezar ${label ?? name}`} onClick={() => setRunning(true)}>
      ▶ Empezar
    </button>
  );
  const box = { flex: 1, minWidth: 0, background: 'var(--night-2)', border: `1px solid ${running && !done ? 'var(--gold)' : 'var(--line)'}`, borderRadius: 16, padding: '12px 10px' } as const;

  if (row) {
    return (
      <div style={{ ...box, textAlign: 'left', marginTop: 10 }}>
        <p className="small" style={{ margin: 0, fontWeight: 700, color: 'var(--gold-2)' }}>Pregunta para {name}</p>
        <p style={{ margin: '4px 0 8px', fontSize: 17 }}>{question}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 'none' }}>{clock}</div>
          <div style={{ flex: 1 }}>{start}</div>
        </div>
      </div>
    );
  }
  return (
    <div style={box}>
      <p className="small" style={{ margin: 0, fontWeight: 700 }}>{label ?? name}</p>
      {clock}
      {start}
    </div>
  );
}

/**
 * Talk invitation with countdowns that never advance on their own:
 * - default: one timer per person (either can start), optionally with a personal question each
 * - only: a single timer for the person "en el foco"
 * - shared: a single timer for both, when they answered together
 */
export default function TalkTimer({ text, seconds, names, onDone, extra, only, shared, questions }: {
  text: string;
  seconds: number;
  names: Record<Who, string>;
  onDone: () => void;
  extra?: string;
  only?: Who;
  shared?: boolean;
  questions?: Record<Who, string>;
}) {
  const sub = shared
    ? `${seconds === 60 ? '1 minuto' : `${seconds} segundos`} para platicarlo juntos.`
    : only
      ? `${seconds} segundos para ${names[only]}. ${names[only === 'a' ? 'b' : 'a']}, solo escucha.`
      : `${seconds} segundos cada uno. Escojan quién empieza.`;
  return (
    <div className="card center" style={{ marginTop: 14 }}>
      {extra && <p style={{ color: 'var(--gold-2)', fontWeight: 600, marginTop: 0 }}>{extra}</p>}
      {!questions && <p className="serif" style={{ fontSize: 21, margin: '0 0 4px' }}>{text}</p>}
      <p className="small muted" style={{ margin: '0 0 8px' }}>{sub}</p>
      {shared ? (
        <div style={{ display: 'flex' }}>
          <PersonTimer name={names.a} label="Juntos" seconds={seconds} />
        </div>
      ) : questions ? (
        <div>
          <PersonTimer name={names.a} seconds={seconds} question={questions.a} row />
          <PersonTimer name={names.b} seconds={seconds} question={questions.b} row />
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 10 }}>
          {(!only || only === 'a') && <PersonTimer name={names.a} seconds={seconds} />}
          {(!only || only === 'b') && <PersonTimer name={names.b} seconds={seconds} />}
        </div>
      )}
      <button className="btn" onClick={onDone}>Seguir</button>
    </div>
  );
}
