import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { renderAt, click } from './helpers';
import { loadState } from '../../src/engine/persist';

afterEach(() => vi.useRealTimers());

describe('FlipChallenge', () => {
  it('shows the variant for what robbed their peace, with a skippable timer', async () => {
    await renderAt('v2-perdon', { answers: { 'v2-ladron': { a: 'Las pantallas', b: 'Las pantallas' } } });
    await click('Voltear la carta');
    expect(await screen.findByText(/el celular me ganó tu atención/)).toBeInTheDocument();
    await click('Empezar cronómetro (60 s)');
    expect(screen.getByText('1:00')).toBeInTheDocument();
    await click('Seguir');
    expect(await screen.findByText('Su luz de esperanza')).toBeInTheDocument();
  });

  it('shows the default variant otherwise', async () => {
    await renderAt('v2-perdon');
    await click('Voltear la carta');
    expect(await screen.findByText(/"Perdóname por…"/)).toBeInTheDocument();
  });
});

describe('Silence', () => {
  it('shows the vela verse and Amén advances', async () => {
    await renderAt('v4-oracion');
    expect(await screen.findByText(/Hoy les ha nacido un Salvador/)).toBeInTheDocument();
    await click('Amén');
    expect(await screen.findByText('Su propósito para esta Navidad')).toBeInTheDocument();
  });
});

describe('Luz', () => {
  it('requires text, caps at 120 chars, and saves the luz', async () => {
    await renderAt('v1-luz');
    await click('Guardar nuestra luz');
    expect(screen.getByText('Escriban su luz antes de encender')).toBeInTheDocument();
    const box = screen.getByRole('textbox');
    expect(box).toHaveAttribute('maxLength', '120');
    fireEvent.change(box, { target: { value: 'Aunque fue duro, esperamos paz' } });
    await click('Guardar nuestra luz');
    await screen.findByText('Enciendan juntos la vela de la esperanza');
    expect(loadState()?.luces[1]).toBe('Aunque fue duro, esperamos paz');
  });
});

describe('Ignite', () => {
  const circles = async () => [await screen.findByTestId('finger-a'), screen.getByTestId('finger-b')];

  it('lights quickly (800 ms) when both fingers stay', async () => {
    await renderAt('v1-ignite');
    const [a, b] = await circles();
    vi.useFakeTimers();
    fireEvent.pointerDown(a);
    fireEvent.pointerDown(b);
    act(() => vi.advanceTimersByTime(850));
    expect(loadState()?.litCandles).toEqual([1]);
    expect(screen.getByText('¡Vela de la esperanza encendida!')).toBeInTheDocument();
  });

  it('two fingers landing in the same instant both count', async () => {
    await renderAt('v1-ignite');
    const [a, b] = await circles();
    vi.useFakeTimers();
    act(() => {
      a.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      b.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    act(() => vi.advanceTimersByTime(850));
    expect(loadState()?.litCandles).toEqual([1]);
  });

  it('shows a progress bar while both hold', async () => {
    await renderAt('v1-ignite');
    const [a, b] = await circles();
    fireEvent.pointerDown(a);
    fireEvent.pointerDown(b);
    expect(screen.getByTestId('ignite-progress')).toBeInTheDocument();
  });

  it('does not light if one finger lifts early, and offers the fallback after 2 tries', async () => {
    await renderAt('v1-ignite');
    const [a, b] = await circles();
    vi.useFakeTimers();
    for (let i = 0; i < 2; i++) {
      fireEvent.pointerDown(a);
      fireEvent.pointerDown(b);
      act(() => vi.advanceTimersByTime(500));
      fireEvent.pointerUp(b);
      fireEvent.pointerUp(a);
    }
    act(() => vi.advanceTimersByTime(1000));
    expect(loadState()?.litCandles ?? []).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: /Háganlo por turnos/ }));
    fireEvent.pointerDown(screen.getByTestId('finger-a'));
    act(() => vi.advanceTimersByTime(850));
    fireEvent.pointerUp(screen.getByTestId('finger-a'));
    fireEvent.pointerDown(screen.getByTestId('finger-b'));
    act(() => vi.advanceTimersByTime(850));
    expect(loadState()?.litCandles).toEqual([1]);
  });
});

describe('Purpose', () => {
  it('offers 3 personalized purposes plus writing their own', async () => {
    await renderAt('v4-proposito', { answers: { 'v1-dios': { joint: 'Honestamente, lo sentimos lejos' } } });
    expect(await screen.findByRole('button', { name: /Confesarnos juntos antes de Navidad/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(3);
    await click('Escribir el nuestro');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ir a ver a mi abuela' } });
    await click('Elegir este propósito');
    await screen.findByText('Su luz de esperanza');
    expect(loadState()?.purpose).toBe('Ir a ver a mi abuela');
  });
});
