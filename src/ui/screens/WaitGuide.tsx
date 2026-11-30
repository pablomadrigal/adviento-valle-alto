import { motion } from 'framer-motion';
import Corona from '../Corona';

export default function WaitGuide({ onBack }: { onBack: () => void }) {
  return (
    <div className="stage center" style={{ justifyContent: 'center' }}>
      <motion.div animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 4, repeat: Infinity }}>
        <Corona lit={[1, 2, 3, 4]} size="lg" />
      </motion.div>
      <h2>Esperen al guía para el cierre</h2>
      <p className="muted">Mientras tanto, tómense de la mano y den gracias por este rato juntos.</p>
      <button className="btn ghost" onClick={onBack}>Ver nuestra tarjeta</button>
    </div>
  );
}
