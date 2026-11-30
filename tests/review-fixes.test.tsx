import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { renderAt, click } from './ui/helpers';
import { loadState, saveState, STORAGE_KEY } from '../src/engine/persist';
import { reduce, initialState } from '../src/engine/flow';
import { STEPS } from '../src/content/velas';
import { layoutCard, wrapText } from '../src/card/renderCard';
import ErrorBoundary from '../src/ui/ErrorBoundary';
import App from '../src/App';

afterEach(() => vi.useRealTimers());

describe('review #1: single-finger devices get the turns fallback', () => {
  it('shows the fallback after two single-finger attempts', async () => {
    await renderAt('v1-ignite');
    const a = await screen.findByTestId('finger-a');
    vi.useFakeTimers();
    for (let i = 0; i < 2; i++) {
      fireEvent.pointerDown(a);
      act(() => vi.advanceTimersByTime(1600));
      fireEvent.pointerUp(a);
    }
    expect(screen.getByRole('button', { name: /Háganlo por turnos/ })).toBeInTheDocument();
  });
});

describe('review #2: a double tap never skips a step', () => {
  it('next from a step that is no longer current is ignored', () => {
    let s = reduce(initialState(), { type: 'start', a: 'A', b: 'B' }, STEPS);
    const first = STEPS[0].id;
    s = reduce(s, { type: 'next', from: first }, STEPS);
    s = reduce(s, { type: 'next', from: first }, STEPS);
    expect(s.stepIndex).toBe(1);
  });

  it('double-tapping "Guardar nuestra luz" lands on the ignite step', async () => {
    await renderAt('v1-luz');
    fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'Esperamos paz' } });
    const save = screen.getByRole('button', { name: 'Guardar nuestra luz' });
    fireEvent.click(save);
    fireEvent.click(save);
    expect(await screen.findByText('Enciendan juntos la vela de la esperanza')).toBeInTheDocument();
    expect(STEPS[loadState()!.stepIndex].id).toBe('v1-ignite');
  });
});

describe('review #3: bad saved state never crashes', () => {
  it('fills missing fields and clamps stepIndex', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stepIndex: 999, started: true, names: { a: 'A', b: 'B' } }));
    const s = loadState()!;
    expect(s.answers).toEqual({});
    expect(s.litCandles).toEqual([]);
    expect(s.luces).toEqual({});
    expect(s.stepIndex).toBeLessThanOrEqual(STEPS.length);
  });

  it('renders the game from a partial saved state', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stepIndex: 2, started: true, names: { a: 'Ana', b: 'Beto' } }));
    render(<App />);
    expect(screen.getByText('¿Dónde estuvo Dios en nuestro año?')).toBeInTheDocument();
  });

  it('an error boundary offers to start over and clears the game', () => {
    saveState({ ...initialState(), started: true });
    const Boom = () => {
      throw new Error('boom');
    };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Boom /></ErrorBoundary>);
    fireEvent.click(screen.getByRole('button', { name: 'Empezar de nuevo' }));
    expect(loadState()).toBeNull();
  });
});

describe('review #4: final card layout fits', () => {
  const measure = (s: string, size: number) => s.length * size * 0.5;
  const luz = 'Aunque este año fue difícil, esperamos estar más unidos y en paz';

  it('four long luces, a long purpose and points never overlap the verse or leave the canvas', () => {
    const l = layoutCard(
      { names: 'Ana y Beto', luces: ['Esperanza', 'Paz', 'Alegría', 'Amor'].map((v) => ({ vela: v, text: luz })), purpose: 'x '.repeat(60), points: 400, verse: 'v', date: 'd' },
      measure,
    );
    const bottom = Math.max(...l.items.map((i) => i.y));
    expect(bottom).toBeLessThan(l.verseY - 40);
    expect(l.verseY).toBeLessThanOrEqual(1920 - 80);
  });

  it('wrapText adds an ellipsis when it has to cut', () => {
    const lines = wrapText('uno dos tres cuatro cinco', 8, (s) => s.length, 2);
    expect(lines).toEqual(['uno dos', 'tres…']);
  });
});

describe('review #5: the card is not lost after Terminar', () => {
  it('the wait screen can go back to the card', async () => {
    await renderAt('v4-final');
    await click('Terminar');
    await click('Ver nuestra tarjeta');
    expect(await screen.findByText('¡Su corona está encendida!')).toBeInTheDocument();
  });
});

describe('review #6: finger circles resist iOS selection and callouts', () => {
  it('blocks context menu and text selection on the circles', async () => {
    await renderAt('v1-ignite');
    const a = await screen.findByTestId('finger-a');
    expect(fireEvent.contextMenu(a)).toBe(false);
    expect(a.style.getPropertyValue('-webkit-user-select') || a.style.userSelect).toBe('none');
  });
});

describe('review #7: skip to end asks first', () => {
  it('needs a confirmation', async () => {
    await renderAt('v1-peso');
    await click(/Ir al final/);
    expect(screen.queryByText('Su propósito para esta Navidad')).not.toBeInTheDocument();
    await click('Sí, ir al final');
    expect(await screen.findByText('Su propósito para esta Navidad')).toBeInTheDocument();
  });
});

describe('review #8: ranking list lets the page scroll', () => {
  it('only the drag handles block touch scrolling', async () => {
    await renderAt('v4-necesidad');
    const handles = await screen.findAllByLabelText(/^Arrastrar /);
    expect(handles).toHaveLength(6);
    const item = handles[0].closest('li')!;
    expect(item.style.touchAction).not.toBe('none');
  });
});
