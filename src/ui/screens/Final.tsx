import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StepProps } from '../stepProps';
import Corona from '../Corona';
import { cardLines, renderCard } from '../../card/renderCard';

export const escribirUrl = () => `${location.origin}${location.pathname}#escribir`;

export function waLink(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function LetterInvite() {
  const url = escribirUrl();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <motion.div className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 12 }}>
      <p style={{ marginTop: 0 }}>Tarea para casa: antes del 24, cada uno abre este link en su celular, le escribe una carta al otro y se la manda. Se abrirá en Nochebuena.</p>
      <p className="small" style={{ wordBreak: 'break-all', color: 'var(--gold-2)' }}>{url}</p>
      <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href={waLink(`Nuestra carta de Nochebuena 🕯️ Escríbela aquí: ${url}`)} target="_blank" rel="noreferrer">
        Mandármelo por WhatsApp
      </a>
      <button className="btn ghost" onClick={copy}>{copied ? '¡Copiado!' : 'Copiar link'}</button>
    </motion.div>
  );
}

export default function Final({ step, state, dispatch }: StepProps) {
  const [img, setImg] = useState<{ url: string; blob: Blob } | null>(null);
  const [showLetter, setShowLetter] = useState(false);
  const l = cardLines(state);

  useEffect(() => {
    let url = '';
    renderCard(state)
      .then((blob) => {
        if (!blob) return;
        url = URL.createObjectURL(blob);
        setImg({ url, blob });
      })
      .catch(() => {});
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const share = async () => {
    if (!img) return;
    const file = new File([img.blob], 'nuestra-corona.png', { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Encendimos la esperanza' });
    } catch {
      /* user cancelled */
    }
  };
  const canShareFiles = (() => {
    try {
      return !!img && !!navigator.canShare?.({ files: [new File([img.blob], 'x.png', { type: 'image/png' })] });
    } catch {
      return false;
    }
  })();

  return (
    <div className="center">
      <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}>
        <Corona lit={[1, 2, 3, 4]} size="lg" />
      </motion.div>
      <h2 style={{ fontSize: 30 }}>¡Su corona está encendida!</h2>
      <p className="muted" style={{ marginTop: 0 }}>{l.names} · {l.date}</p>

      {img ? (
        <img src={img.url} alt="Tarjeta de su corona" style={{ width: '100%', borderRadius: 18, border: '1px solid var(--line)' }} />
      ) : (
        <div className="card" style={{ textAlign: 'left' }}>
          {l.luces.map((x) => (
            <div key={x.vela} style={{ marginBottom: 10 }}>
              <p className="small" style={{ margin: 0, color: 'var(--gold-2)', fontWeight: 700 }}>{x.vela}</p>
              <p className="serif" style={{ margin: 0, fontSize: 18 }}>{x.text}</p>
            </div>
          ))}
          {l.purpose && (
            <>
              <p className="small" style={{ margin: '8px 0 0', color: 'var(--gold-2)', fontWeight: 700 }}>Nuestro propósito</p>
              <p style={{ margin: 0, fontWeight: 600 }}>{l.purpose}</p>
            </>
          )}
          <p className="serif muted small" style={{ margin: '12px 0 0' }}>{l.verse}</p>
        </div>
      )}
      {canShareFiles && <button className="btn" onClick={share}>Guardar o compartir la tarjeta</button>}
      {img && !canShareFiles && (
        <a className="btn" href={img.url} download="nuestra-corona.png" style={{ textAlign: 'center', textDecoration: 'none' }}>Descargar la tarjeta</a>
      )}
      <p className="small muted">Mantén presionada la imagen para guardarla</p>

      <button className="btn ghost" onClick={() => setShowLetter(true)}>Escribir mi carta de Nochebuena</button>
      {showLetter && <LetterInvite />}
      <button className="btn" onClick={() => dispatch({ type: 'next', from: step.id })}>Terminar</button>
    </div>
  );
}
