import { motion } from 'framer-motion';

const CANDLES = [
  { n: 1, x: 38, h: 46, fill: '#7f77dd' },
  { n: 2, x: 88, h: 40, fill: '#7f77dd' },
  { n: 3, x: 158, h: 40, fill: '#ed93b1' },
  { n: 4, x: 208, h: 46, fill: '#7f77dd' },
];

function Flame({ cx, top, big = 1 }: { cx: number; top: number; big?: number }) {
  return (
    <motion.g
      style={{ originX: `${cx}px`, originY: `${top}px` }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [big, big * 1.12, big * 0.96, big], opacity: 1 }}
      transition={{ scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.4 } }}
    >
      <circle cx={cx} cy={top - 8} r={13 * big} fill="#f2a93b" opacity={0.18} />
      <path d={`M${cx} ${top - 22} C${cx - 7} ${top - 12} ${cx - 6} ${top - 3} ${cx} ${top - 1} C${cx + 6} ${top - 3} ${cx + 7} ${top - 12} ${cx} ${top - 22}Z`} fill="#fac775" />
      <path d={`M${cx} ${top - 13} C${cx - 3} ${top - 8} ${cx - 3} ${top - 3} ${cx} ${top - 2} C${cx + 3} ${top - 3} ${cx + 3} ${top - 8} ${cx} ${top - 13}Z`} fill="#fff4d6" />
    </motion.g>
  );
}

export default function Corona({ lit, christ = false, glow = 1, size = 'md' }: { lit: number[]; christ?: boolean; glow?: number; size?: 'sm' | 'md' | 'lg' }) {
  const width = size === 'sm' ? 150 : size === 'lg' ? 280 : 210;
  return (
    <svg viewBox="0 0 260 120" width={width} role="img" aria-label={`Corona de Adviento: ${lit.length} de 4 velas encendidas`}>
      <ellipse cx="130" cy="100" rx="104" ry="15" fill="none" stroke="#14705a" strokeWidth="12" />
      <ellipse cx="130" cy="100" rx="104" ry="15" fill="none" stroke="#1d9e75" strokeWidth="7" />
      <ellipse cx="130" cy="100" rx="104" ry="15" fill="none" stroke="#5dcaa5" strokeWidth="2" strokeDasharray="2 9" />
      <g data-testid="candle-0" data-lit={String(christ)}>
        <rect x="122" y="52" width="16" height="48" rx="3" fill="#f4f1ea" />
        {christ && <Flame cx={130} top={52} big={1.1} />}
      </g>
      {CANDLES.map((c) => {
        const on = lit.includes(c.n);
        const top = 100 - c.h;
        return (
          <g key={c.n} data-testid={`candle-${c.n}`} data-lit={String(on)}>
            <rect x={c.x} y={top} width="14" height={c.h} rx="3" fill={c.fill} opacity={on ? 1 : 0.55} />
            {on && <Flame cx={c.x + 7} top={top} big={c.n === 3 ? glow : 1} />}
          </g>
        );
      })}
      <ellipse cx="130" cy="104" rx="88" ry="6" fill="#0b3d30" opacity="0.6" />
    </svg>
  );
}
