import { motion } from 'framer-motion';
import type { Vela } from '../../content/velas';

export default function VelaIntro({ vela, onGo }: { vela: Vela; onGo: () => void }) {
  return (
    <motion.div className="stage center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <p><span className="pill">Vela {vela.n} de 4</span></p>
      <h2 style={{ fontSize: 40, margin: '4px 0 0', color: vela.color === 'pink' ? 'var(--pink)' : 'var(--text)' }}>{vela.name}</h2>
      <p style={{ color: 'var(--gold-2)', fontWeight: 600, margin: '2px 0 16px' }}>{vela.theme}</p>
      <div className="card">
        <p className="serif" style={{ fontSize: 20, margin: 0, color: '#dcd8ff' }}>“{vela.verse.text}”</p>
        <p className="small muted" style={{ margin: '8px 0 0' }}>{vela.verse.ref}</p>
      </div>
      <button className="btn" onClick={onGo}>Empezar</button>
    </motion.div>
  );
}
