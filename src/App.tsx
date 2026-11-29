import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from './ui/useGame';
import { STEPS, VELAS } from './content/velas';
import Start from './ui/screens/Start';
import VelaIntro from './ui/screens/VelaIntro';
import Handoff from './ui/screens/Handoff';
import Corona from './ui/Corona';
import StepRenderer from './ui/StepRenderer';
import { clearState } from './engine/persist';

function Game() {
  const { state, step, marks, dispatch } = useGame();
  const [introSeen, setIntroSeen] = useState<number[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!state.started) return <Start onStart={(a, b) => dispatch({ type: 'start', a, b })} />;

  const finishedScreen = <div className="stage center"><h2>Esperen al guía para el cierre</h2></div>;
  const vela = step ? VELAS[step.vela - 1] : undefined;
  const firstOfVela = step && STEPS.findIndex((s) => s.vela === step.vela) === state.stepIndex;
  const showIntro = !!(vela && firstOfVela && !introSeen.includes(vela.n) && !state.handoffPending);
  const glow = 1 + Math.min(state.points, 1600) / 3200;

  let body;
  if (!step) body = finishedScreen;
  else if (state.handoffPending) body = <Handoff name={state.names[state.turn === 'b' ? 'b' : 'a']} onReady={() => dispatch({ type: 'confirmHandoff' })} />;
  else if (showIntro) body = <VelaIntro vela={vela!} onGo={() => setIntroSeen([...introSeen, vela!.n])} />;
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
          <button className="link" onClick={() => dispatch({ type: 'skipToEnd' })}>¿Se acabó el tiempo? Ir al final</button>
        )}
      </div>
    </>
  );
}

export default function App() {
  return (
    <main className="app">
      <Game />
    </main>
  );
}
