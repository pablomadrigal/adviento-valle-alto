import { motion } from 'framer-motion';

/** Big, unmistakable banner for moments the couple answers together. */
export default function Together({ title = 'Contesten los dos juntos', sub }: { title?: string; sub?: string }) {
  return (
    <motion.div
      data-testid="together"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(242,169,59,0.14)', border: '1px solid var(--gold)', borderRadius: 18, padding: '12px 16px', margin: '4px 0 10px' }}
    >
      <span style={{ fontSize: 34, lineHeight: 1 }} aria-hidden>👫</span>
      <div style={{ textAlign: 'left' }}>
        <p className="serif" style={{ margin: 0, fontSize: 22, color: 'var(--gold-2)', lineHeight: 1.2 }}>{title}</p>
        {sub && <p className="small muted" style={{ margin: '2px 0 0' }}>{sub}</p>}
      </div>
    </motion.div>
  );
}
