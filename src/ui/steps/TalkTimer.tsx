import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A talk invitation with a gentle countdown. It never advances on its own. */
export default function TalkTimer({ text, seconds, onDone, extra }: { text: string; seconds: number; onDone: () => void; extra?: string }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <div className="card center" style={{ marginTop: 14 }}>
      {extra && <p style={{ color: 'var(--gold-2)', fontWeight: 600, marginTop: 0 }}>{extra}</p>}
      <p className="serif" style={{ fontSize: 21, margin: '0 0 10px' }}>{text}</p>
      {left > 0 ? (
        <div className="timer" aria-live="polite">{fmt(left)}</div>
      ) : (
        <motion.div className="timer" initial={{ scale: 0.6 }} animate={{ scale: 1 }}>¡Tiempo!</motion.div>
      )}
      <button className="btn" onClick={onDone}>Seguir</button>
    </div>
  );
}
