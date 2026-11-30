import { motion } from 'framer-motion';

export default function OptionList({ options, selected, onSelect }: { options: string[]; selected?: string; onSelect: (o: string) => void }) {
  return (
    <div>
      {options.map((o, i) => (
        <motion.button
          key={o}
          className="option"
          aria-pressed={selected === o}
          onClick={() => onSelect(o)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="letter" aria-hidden>{String.fromCharCode(65 + i)}</span>
          {o}
        </motion.button>
      ))}
    </div>
  );
}
