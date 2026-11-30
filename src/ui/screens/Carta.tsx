import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Corona from '../Corona';
import { encodeCarta, type Carta } from '../../carta/codec';
import { isUnlocked, timeLeft, unlockDate } from '../../carta/unlock';
import { buildIcs } from '../../carta/ics';
import { waLink } from './Final';

const base = () => `${location.origin}${location.pathname}`;

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className="btn ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
        } catch {
          setOk(false);
        }
      }}
    >
      {ok ? '¡Copiado!' : 'Copiar link'}
    </button>
  );
}

export function CartaWrite() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [text, setText] = useState('');
  const [err, setErr] = useState(false);
  const [link, setLink] = useState<string>();

  const seal = () => {
    if (!from.trim() || !to.trim() || !text.trim()) return setErr(true);
    const enc = encodeCarta({ from: from.trim(), to: to.trim(), text: text.trim(), v: 1, y: new Date().getFullYear() });
    setLink(`${base()}#carta=${enc}`);
  };

  if (link) {
    return (
      <div className="stage center">
        <Corona lit={[1, 2, 3, 4]} />
        <h2>Tu carta está sellada</h2>
        <p className="muted">Mándasela a {to.trim()}. Si la abre antes, verá una cuenta regresiva: se abre el 24 de diciembre a las 7 de la noche.</p>
        <p className="small" style={{ wordBreak: 'break-all', color: 'var(--gold-2)' }}>{link}</p>
        <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} target="_blank" rel="noreferrer"
          href={waLink(`${to.trim()}, te escribí una carta para Nochebuena 🕯️ Se abre el 24 a las 7 de la noche: ${link}`)}>
          Mandar por WhatsApp
        </a>
        <CopyButton text={link} />
        <p className="small muted">Guarda también tú el link, por si acaso.</p>
      </div>
    );
  }

  return (
    <div className="stage">
      <div className="center"><Corona lit={[1, 2, 3, 4]} /></div>
      <h2 className="center">Tu carta de Nochebuena</h2>
      <p className="muted center" style={{ marginTop: 0 }}>Escríbele a tu cónyuge lo que esperas para ustedes. Quedará sellada hasta el 24 de diciembre.</p>
      <div className="card stack">
        <label className="small muted" htmlFor="cf">De</label>
        <input id="cf" type="text" maxLength={30} value={from} onChange={(e) => { setFrom(e.target.value); setErr(false); }} />
        <label className="small muted" htmlFor="ct">Para</label>
        <input id="ct" type="text" maxLength={30} value={to} onChange={(e) => { setTo(e.target.value); setErr(false); }} />
        <label className="small muted" htmlFor="cx">Tu carta</label>
        <textarea id="cx" rows={9} maxLength={2000} value={text} placeholder="Lo que espero para nosotros…" onChange={(e) => { setText(e.target.value); setErr(false); }} />
        <p className="small muted" style={{ textAlign: 'right', margin: 0 }}>{text.length}/2000</p>
        {err && <p className="error">Escribe tu nombre, para quién es y tu carta</p>}
        <button className="btn" onClick={seal}>Sellar mi carta</button>
      </div>
    </div>
  );
}

export function CartaOpen({ carta }: { carta: Carta }) {
  const [now, setNow] = useState(() => new Date());
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const unlocked = isUnlocked(now, carta.y);

  if (!unlocked) {
    const t = timeLeft(now, carta.y);
    const ics = buildIcs(unlockDate(now, carta.y), `Abrir la carta de ${carta.from}`);
    return (
      <div className="stage center">
        <Corona lit={[1, 2, 3, 4]} christ={false} size="lg" />
        <p className="pill" style={{ margin: '8px auto' }}>Para {carta.to}, de {carta.from}</p>
        <h2>Esta carta se abre en Nochebuena</h2>
        <div className="card">
          <p className="timer" style={{ fontSize: 34, margin: 0 }}>{t.days} días, {t.hours} h, {t.minutes} min</p>
          <p className="muted small" style={{ margin: '6px 0 0' }}>24 de diciembre a las 7 de la noche, cuando se encienda la vela de Cristo</p>
        </div>
        <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`} download="carta-nochebuena.ics">
          Agregar recordatorio
        </a>
        <p className="small muted">Guarda este link: es la única copia de la carta.</p>
      </div>
    );
  }

  return (
    <div className="stage center">
      <Corona lit={[1, 2, 3, 4]} christ={opened} size="lg" />
      <p className="pill" style={{ margin: '8px auto' }}>Para {carta.to}, de {carta.from}</p>
      {!opened ? (
        <>
          <h2>¡Feliz Nochebuena!</h2>
          <p className="muted">Enciendan la vela de Cristo y abran la carta.</p>
          <button className="btn" onClick={() => setOpened(true)}>Abrir mi carta</button>
        </>
      ) : (
        <motion.div className="card" style={{ textAlign: 'left' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}>
          <p className="serif" style={{ fontSize: 20, whiteSpace: 'pre-wrap', margin: 0 }}>{carta.text}</p>
          <p className="serif" style={{ textAlign: 'right', color: 'var(--gold-2)', margin: '12px 0 0' }}>— {carta.from}</p>
        </motion.div>
      )}
    </div>
  );
}

export function CartaError() {
  return (
    <div className="stage center" style={{ justifyContent: 'center' }}>
      <Corona lit={[]} />
      <h2>Este link de carta no se pudo abrir</h2>
      <p className="muted">Puede que se haya cortado al copiarlo. Pídele a quien te la mandó que te reenvíe el link completo.</p>
      <a className="btn" href={base()} style={{ textAlign: 'center', textDecoration: 'none' }}>Ir al juego</a>
    </div>
  );
}
