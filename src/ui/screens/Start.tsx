import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Corona from '../Corona';

export default function Start({ onStart }: { onStart: (a: string, b: string) => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState(false);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (count === null) return;
    if (count === 0) {
      onStart(a, b);
      return;
    }
    const t = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(t);
  }, [count, a, b, onStart]);

  if (count !== null) {
    return (
      <div className="stage center" style={{ justifyContent: 'center' }}>
        <p className="serif" style={{ fontSize: 22 }}>¿Listos?</p>
        <AnimatePresence mode="wait">
          <motion.div key={count} className="big-count" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.6, opacity: 0 }}>
            {Math.max(count, 1)}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  const submit = () => {
    if (!a.trim() || !b.trim()) return setError(true);
    setCount(3);
  };

  return (
    <div className="stage center">
      <div style={{ marginTop: 18 }}><Corona lit={[]} size="lg" /></div>
      <h1>Encendamos<br /><span style={{ color: 'var(--gold-2)' }}>la esperanza</span></h1>
      <p className="muted">Una corona de Adviento para mirar su año juntos y encender, vela por vela, la esperanza de la Navidad.</p>
      <div className="card stack" style={{ textAlign: 'left', marginTop: 14 }}>
        <p className="pill">Un solo celular, pásenselo entre los dos</p>
        <label className="small muted" htmlFor="na">Tu nombre</label>
        <input id="na" type="text" value={a} maxLength={20} placeholder="Primer nombre" onChange={(e) => { setA(e.target.value); setError(false); }} />
        <label className="small muted" htmlFor="nb">Tu cónyuge</label>
        <input id="nb" type="text" value={b} maxLength={20} placeholder="Primer nombre" onChange={(e) => { setB(e.target.value); setError(false); }} />
        {error && <p className="error">Escriban sus dos nombres</p>}
        <button className="btn" onClick={submit}>Empezar</button>
      </div>
    </div>
  );
}
