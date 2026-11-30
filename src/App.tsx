import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from './ui/useGame';
import { STEPS, VELAS } from './content/velas';
import Start from './ui/screens/Start';
import VelaIntro from './ui/screens/VelaIntro';
import Handoff from './ui/screens/Handoff';
import Corona from './ui/Corona';
import StepRenderer from './ui/StepRenderer';
import { clearState } from './engine/persist';
import WaitGuide from './ui/screens/WaitGuide';
import { CartaWrite, CartaOpen, CartaError } from './ui/screens/Carta';
import { decodeCarta } from './carta/codec';
import ErrorBoundary from './ui/ErrorBoundary';

function Game() {
  const { state, step, marks, dispatch } = useGame();
  const [introSeen, setIntroSeen] = useState<number[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);

  if (!state.started) return <Start onStart={(a, b) => dispatch({ type: 'start', a, b })} />;

  const vela = step ? VELAS[step.vela - 1] : undefined;
  const firstOfVela = step && STEPS.findIndex((s) => s.vela === step.vela) === state.stepIndex;
  const showIntro = !!(vela && firstOfVela && !introSeen.includes(vela.n));
  const glow = 1 + Math.min(state.points, 1600) / 3200;

  let body;
  if (!step) body = <WaitGuide onBack={() => dispatch({ type: 'reopenFinal' })} />;
  else if (showIntro) body = <VelaIntro vela={vela!} onGo={() => setIntroSeen([...introSeen, vela!.n])} />;
  else if (state.handoffPending) {
    const who = state.turn === 'b' ? 'b' : 'a';
    body = <Handoff name={state.names[who]} other={state.names[who === 'a' ? 'b' : 'a']} onReady={() => dispatch({ type: 'confirmHandoff' })} />;
  }
  else body = <StepRenderer step={step} state={state} marks={marks} dispatch={dispatch} />;

  return (
    <>
      <div className="topbar">
        <Corona lit={state.litCandles} glow={glow} size="sm" />
        {(step?.vela === 3 || (state.points > 0 && !step)) && (
          <div className="points">{state.points}<small>PUNTOS</small></div>
        )}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${state.stepIndex}-${state.handoffPending}-${showIntro}`} className="stage" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          {body}
        </motion.div>
      </AnimatePresence>
      <div className="footer">
        {confirmReset ? (
          <span className="small muted">
            ¿Seguro?{' '}
            <button className="link" onClick={() => { clearState(); setIntroSeen([]); setConfirmReset(false); dispatch({ type: 'reset' }); }}>Sí, borrar todo</button>
            <button className="link" onClick={() => setConfirmReset(false)}>No</button>
          </span>
        ) : (
          <button className="link" onClick={() => setConfirmReset(true)}>Empezar de nuevo</button>
        )}
        {step && !state.skippedToEnd && !(step.vela === 4 && STEPS.findIndex((s) => s.kind === 'purpose') <= state.stepIndex) && (
          confirmSkip ? (
            <span className="small muted">
              ¿Saltar a su propósito y tarjeta?{' '}
              <button className="link" onClick={() => { setConfirmSkip(false); dispatch({ type: 'skipToEnd' }); }}>Sí, ir al final</button>
              <button className="link" onClick={() => setConfirmSkip(false)}>No</button>
            </span>
          ) : (
            <button className="link" onClick={() => setConfirmSkip(true)}>¿Se acabó el tiempo? Ir al final</button>
          )
        )}
      </div>
    </>
  );
}

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

function Route({ hash }: { hash: string }) {
  if (hash === '#escribir') return <CartaWrite />;
  if (hash.startsWith('#carta=')) {
    const c = decodeCarta(hash.slice('#carta='.length));
    return c ? <CartaOpen carta={c} /> : <CartaError />;
  }
  return <Game />;
}

export default function App() {
  const hash = useHash();
  return (
    <main className="app">
      <ErrorBoundary>
        <Route hash={hash} />
      </ErrorBoundary>
    </main>
  );
}
