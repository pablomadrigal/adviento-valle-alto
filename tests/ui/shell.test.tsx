import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import App from '../../src/App';
import { saveState, loadState } from '../../src/engine/persist';
import { initialState } from '../../src/engine/flow';

const startGame = () => {
  vi.useFakeTimers();
  render(<App />);
  fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Ana' } });
  fireEvent.change(screen.getByLabelText('Tu cónyuge'), { target: { value: 'Beto' } });
  fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));
  for (let i = 0; i < 4; i++) act(() => vi.advanceTimersByTime(1000));
};

afterEach(() => vi.useRealTimers());

describe('shell', () => {
  it('asks for both names before starting', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));
    expect(screen.getByText('Escriban sus dos nombres')).toBeInTheDocument();
    expect(screen.queryByText('¿Listos?')).not.toBeInTheDocument();
  });

  it('after the countdown shows the wreath with nothing lit and the first vela intro', () => {
    startGame();
    expect(screen.getAllByTestId(/^candle-/)).toHaveLength(5);
    expect(screen.getAllByTestId(/^candle-/).filter((c) => c.dataset.lit === 'true')).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'Esperanza' })).toBeInTheDocument();
    expect(screen.getByText(/Rm 15,13/)).toBeInTheDocument();
  });

  it('the first person also gets a pass-the-phone screen after the vela intro', async () => {
    startGame();
    fireEvent.click(screen.getByRole('button', { name: 'Empezar' }));
    vi.useRealTimers();
    expect(await screen.findByText('Pásale el celular a Ana')).toBeInTheDocument();
    expect(screen.getByText(/Beto, ¡sin espiar/)).toBeInTheDocument();
  });

  it('shows the handoff screen and hides the step while handoff is pending', async () => {
    saveState({ ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' }, stepIndex: 1, turn: 'b', handoffPending: true, answers: { 'v1-peso': { a: 'En la salud' } } });
    render(<App />);
    expect(screen.getByText('Pásale el celular a Beto')).toBeInTheDocument();
    expect(screen.queryByText('En la salud')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Soy Beto/ }));
    await waitFor(() => expect(screen.queryByText('Pásale el celular a Beto')).not.toBeInTheDocument());
  });

  it('always offers the skip-to-end link and it jumps to the purpose step', async () => {
    saveState({ ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' }, stepIndex: 1, turn: 'a' });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Ir al final/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, ir al final' }));
    expect(await screen.findByText('Su propósito para esta Navidad')).toBeInTheDocument();
  });

  it('resumes a persisted game on the same step', () => {
    saveState({ ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' }, stepIndex: 1, turn: 'a' });
    render(<App />);
    expect(screen.getByText('Donde más te necesité este año fue…')).toBeInTheDocument();
  });

  it('restart asks inline for confirmation, then clears the game', async () => {
    saveState({ ...initialState(), started: true, names: { a: 'Ana', b: 'Beto' }, stepIndex: 1, turn: 'a' });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Empezar de nuevo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, borrar todo' }));
    expect(await screen.findByLabelText('Tu nombre')).toBeInTheDocument();
    expect(loadState()?.started ?? false).toBe(false);
  });
});
