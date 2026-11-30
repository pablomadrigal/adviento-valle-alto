import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { Who } from '../../engine/types';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function PersonTimer({ name, seconds }: { name: string; seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);

  const done = running && left <= 0;
  return (
    <div style={{ flex: 1, minWidth: 0, background: 'var(--night-2)', border: `1px solid ${running && !done ? 'var(--gold)' : 'var(--line)'}`, borderRadius: 16, padding: '12px 8px' }}>
      <p className="small" style={{ margin: 0, fontWeight: 700 }}>{name}</p>
      {done ? (
        <motion.p className="serif" style={{ color: 'var(--ok)', fontSize: 20, margin: '10px 0' }} initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
          ¡Listo, {name}!
        </motion.p>
      ) : (
        <div className="timer" style={{ fontSize: 40, margin: '6px 0' }} aria-live="polite">{fmt(left)}</div>
      )}
      {!running && (
        <button className="btn ghost" style={{ marginTop: 0, minHeight: 44, fontSize: 15 }} aria-label={`Empezar ${name}`} onClick={() => setRunning(true)}>
          ▶ Empezar
        </button>
      )}
    </div>
  );
}

/**
 * A talk invitation with one countdown per person. Either can start first,
 * and it never advances on its own.
 */
export default function TalkTimer({ text, seconds, names, onDone, extra, only }: { text: string; seconds: number; names: Record<Who, string>; onDone: () => void; extra?: string; only?: Who }) {
  return (
    <div className="card center" style={{ marginTop: 14 }}>
      {extra && <p style={{ color: 'var(--gold-2)', fontWeight: 600, marginTop: 0 }}>{extra}</p>}
      <p className="serif" style={{ fontSize: 21, margin: '0 0 4px' }}>{text}</p>
      <p className="small muted" style={{ margin: '0 0 12px' }}>
        {only ? `${seconds} segundos para ${names[only]}. ${names[only === 'a' ? 'b' : 'a']}, solo escucha.` : `${seconds} segundos cada uno. Escojan quién empieza.`}
      </p>
      <div style={{ display: 'flex', gap: 10 }}>
        {(!only || only === 'a') && <PersonTimer name={names.a} seconds={seconds} />}
        {(!only || only === 'b') && <PersonTimer name={names.b} seconds={seconds} />}
      </div>
      <button className="btn" onClick={onDone}>Seguir</button>
    </div>
  );
}
