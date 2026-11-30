import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function RevealCard({ name, children, delay = 0 }: { name: string; children: ReactNode; delay?: number }) {
  return (
    <motion.div
      className="card"
      style={{ flex: 1, minWidth: 0 }}
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ delay, duration: 0.45, ease: 'easeOut' }}
    >
      <p className="small muted" style={{ margin: 0 }}>{name}</p>
      <div style={{ fontWeight: 700, fontSize: 18, marginTop: 4 }}>{children}</div>
    </motion.div>
  );
}

/** Two picks side by side, with a celebration when they match. */
export default function Reveal({ title, names, a, b }: { title: string; names: { a: string; b: string }; a: string; b: string }) {
  return (
    <div>
      <h2>{title}</h2>
      <div style={{ display: 'flex', gap: 10 }}>
        <RevealCard name={names.a}>{a}</RevealCard>
        <RevealCard name={names.b} delay={0.25}>{b}</RevealCard>
      </div>
      {a === b && (
        <motion.p className="center serif" style={{ color: 'var(--gold-2)', fontSize: 22, margin: '12px 0 0' }} initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ delay: 0.6 }}>
          ¡Coincidieron!
        </motion.p>
      )}
    </div>
  );
}
