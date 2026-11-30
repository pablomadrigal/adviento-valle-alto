import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../../src/App';
import { loadState } from '../../src/engine/persist';

afterEach(() => vi.useRealTimers());

const tick = (ms = 50) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const btn = (name: string | RegExp) => screen.queryByRole('button', { name });

async function startGame() {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Ana' } });
  fireEvent.change(screen.getByLabelText('Tu cónyuge'), { target: { value: 'Beto' } });
  fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));
  for (let i = 0; i < 4; i++) await tick(1000);
}

/** Plays whatever screen is showing, choosing the first option everywhere. */
async function playOne(): Promise<boolean> {
  if (screen.queryByText('Esperen al guía para el cierre')) return false;
  const finger = screen.queryByTestId('finger-a');
  if (finger) {
    fireEvent.pointerDown(finger);
    fireEvent.pointerDown(screen.getByTestId('finger-b'));
    await tick(1600);
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
  } else if (btn('Guardar nuestra luz')) {
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Esperamos paz' } });
    fireEvent.click(btn('Guardar nuestra luz')!);
  } else if (btn('Elegir este propósito')) {
    fireEvent.click(screen.getAllByRole('button', { pressed: false })[0]);
    fireEvent.click(btn('Elegir este propósito')!);
  } else if (btn('Confirmar')) {
    const opts = screen.queryAllByRole('button', { pressed: false });
    if (opts.length && !screen.queryByRole('slider') && !btn(/^Subir/)) fireEvent.click(opts[0]);
    fireEvent.click(btn('Confirmar')!);
  } else {
    const next = btn('Empezar') ?? btn(/^Soy /) ?? btn('Voltear la carta') ?? btn('Amén') ?? btn('Seguir') ?? btn('Terminar');
    if (!next) throw new Error(`Stuck on: ${document.body.textContent?.slice(0, 200)}`);
    fireEvent.click(next);
  }
  await tick(400);
  return true;
}

describe('full game', () => {
  it('plays all four velas to the end', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await startGame();
    for (let i = 0; i < 200 && (await playOne()); i++);
    const s = loadState()!;
    expect(s.litCandles).toEqual([1, 2, 3, 4]);
    expect(s.finished).toBe(true);
    expect(Object.keys(s.luces)).toHaveLength(4);
    expect(s.purpose).toBeTruthy();
  }, 30000);

  it('skipping to the end from vela 1 still reaches the final screen', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await startGame();
    fireEvent.click(screen.getByRole('button', { name: /Ir al final/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, ir al final' }));
    await tick(400);
    for (let i = 0; i < 40 && (await playOne()); i++);
    expect(screen.getByText('Esperen al guía para el cierre')).toBeInTheDocument();
    expect(loadState()!.skippedToEnd).toBe(true);
  }, 30000);
});
