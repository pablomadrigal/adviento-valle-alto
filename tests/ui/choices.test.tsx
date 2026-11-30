import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { renderAt, click } from './helpers';
import TalkTimer from '../../src/ui/steps/TalkTimer';

afterEach(() => vi.useRealTimers());

describe('SecretChoice', () => {
  // v1-esperanza: Beto starts (secret steps alternate), then Ana
  it('hides a pick during the other turn, then reveals both with the talk prompt', async () => {
    await renderAt('v1-esperanza');
    await click('Cómo me cuidaste');
    await click('Confirmar');
    await click(/Soy Ana/);
    await screen.findByText(/Turno de Ana/);
    expect(screen.queryByRole('button', { name: 'Cómo me cuidaste', pressed: true })).not.toBeInTheDocument();
    await click('Cómo perdonaste');
    await click('Confirmar');
    expect(await screen.findByText('Cómo me cuidaste')).toBeInTheDocument();
    expect(screen.getByText('Cómo perdonaste')).toBeInTheDocument();
    expect(screen.getByText('Dile cuándo lo viste.')).toBeInTheDocument();
    await click('Seguir');
    expect(await screen.findByText('Volteen la carta')).toBeInTheDocument();
  });

  it('celebrates when both picked the same', async () => {
    await renderAt('v1-esperanza');
    await click('Cómo me cuidaste');
    await click('Confirmar');
    await click(/Soy Ana/);
    await screen.findByText(/Turno de Ana/);
    await click('Cómo me cuidaste');
    await click('Confirmar');
    expect(await screen.findByText('¡Coincidieron!')).toBeInTheDocument();
  });

  it('Confirmar without a pick shows an error', async () => {
    await renderAt('v1-esperanza');
    await click('Confirmar');
    expect(await screen.findByText('Elige una opción primero')).toBeInTheDocument();
  });
});

describe('JointChoice', () => {
  it('stores one joint answer and shows the talk prompt', async () => {
    await renderAt('v1-dios');
    await click('En una alegría');
    await click('Confirmar');
    expect(await screen.findByText('Pongan nombre a ese momento o a esa persona.')).toBeInTheDocument();
  });
});

describe('SelfGuess', () => {
  it('each answers and guesses; reveal marks hits and points update', async () => {
    await renderAt('v3-mejor');
    await click('Un viaje');
    await click('Confirmar');
    expect(await screen.findByText('¿Cuál fue el mejor momento del año para Beto?')).toBeInTheDocument();
    await click('Un logro');
    await click('Confirmar');
    await click(/Soy Beto/);
    await screen.findByText(/Turno de Beto/);
    await click('Un logro');
    await click('Confirmar');
    await screen.findByText('¿Cuál fue el mejor momento del año para Ana?');
    await click('Un día normal juntos');
    await click('Confirmar');
    expect(await screen.findByText('Ana le atinó')).toBeInTheDocument();
    expect(screen.getByText('Beto no le atinó')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });
});

describe('SecretSlider', () => {
  it('labels the range and shows the gap prompt when far apart', async () => {
    await renderAt('v1-clima');
    const slider = await screen.findByRole('slider');
    fireEvent.change(slider, { target: { value: '10' } });
    expect(screen.getByText('Tormenta fuerte')).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '95' } });
    expect(screen.getByText('Puro sol')).toBeInTheDocument();
    await click('Confirmar');
    await click(/Soy Beto/);
    await screen.findByText(/Turno de Beto/);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '20' } });
    await click('Confirmar');
    expect(await screen.findByText(/Sus puntos quedaron lejos/)).toBeInTheDocument();
  });
});

describe('RankOrder', () => {
  it('reorders with buttons and reveals each top 3', async () => {
    await renderAt('v4-necesidad');
    await click('Subir Fe');
    await click('Subir Fe');
    await click('Confirmar');
    await click(/Soy Beto/);
    await screen.findByText(/Turno de Beto/);
    await click('Confirmar');
    const tops = await screen.findAllByTestId('top3');
    expect(tops[0]).toHaveTextContent(/1\.\s*Fe/);
    expect(tops[1]).toHaveTextContent(/1\.\s*Tiempo juntos/);
  });
});

describe('TalkTimer', () => {
  it('has one 30-second timer per person, either can start, and Seguir is always there', () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<TalkTimer text="Cuéntale" seconds={30} names={{ a: 'Ana', b: 'Beto' }} onDone={done} />);
    expect(screen.getByText('30 segundos cada uno. Escojan quién empieza.')).toBeInTheDocument();
    expect(screen.getAllByText('0:30')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Empezar Beto' }));
    for (let i = 0; i < 30; i++) act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('¡Listo, Beto!')).toBeInTheDocument();
    expect(screen.getByText('0:30')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Empezar Ana' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('0:29')).toBeInTheDocument();
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    expect(done).toHaveBeenCalledOnce();
  });
});
