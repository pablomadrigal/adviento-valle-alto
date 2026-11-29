import { motion } from 'framer-motion';

export default function Handoff({ name, onReady }: { name: string; onReady: () => void }) {
  return (
    <motion.div className="stage center" style={{ justifyContent: 'center' }} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="card">
        <motion.div style={{ fontSize: 44 }} animate={{ rotate: [0, -12, 12, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1 }} aria-hidden>
          🙈
        </motion.div>
        <h2>Pásale el celular a {name}</h2>
        <p className="muted">¡Sin espiar, eh!</p>
        <button className="btn" onClick={onReady}>Soy {name}, ¡listo!</button>
      </div>
    </motion.div>
  );
}
