import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { renderAt, click } from './helpers';
import TalkTimer from '../../src/ui/steps/TalkTimer';

afterEach(() => vi.useRealTimers());

describe('SecretChoice', () => {
  // v2-ladron: Beto starts (secret steps alternate), then Ana
  it('hides a pick during the other turn, then reveals both with the talk prompt', async () => {
    await renderAt('v2-ladron');
    await click('El dinero');
    await click('Confirmar');
    await click(/Soy Ana/);
    await screen.findByText(/Turno de Ana/);
    expect(screen.queryByRole('button', { name: 'El dinero', pressed: true })).not.toBeInTheDocument();
    await click('Las prisas');
    await click('Confirmar');
    expect(await screen.findByText('El dinero')).toBeInTheDocument();
    expect(screen.getByText('Las prisas')).toBeInTheDocument();
    expect(screen.getAllByText(/le robó más la paz/)).toHaveLength(2);
    await click('Seguir');
    expect(await screen.findByText('El reto del perdón')).toBeInTheDocument();
  });

  it('celebrates when both picked the same', async () => {
    await renderAt('v2-ladron');
    await click('El dinero');
    await click('Confirmar');
    await click(/Soy Ana/);
    await screen.findByText(/Turno de Ana/);
    await click('El dinero');
    await click('Confirmar');
    expect(await screen.findByText('¡Coincidieron!')).toBeInTheDocument();
  });

  it('Confirmar without a pick shows an error', async () => {
    await renderAt('v2-ladron');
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
  it('each answers what they admire and guesses; reveal marks hits and points update', async () => {
    await renderAt('v3-admiro');
    expect(await screen.findByText('Lo que más admiro de Beto es su…')).toBeInTheDocument();
    await click('Paciencia');
    await click('Confirmar');
    expect(await screen.findByText('¿Qué crees que Beto admira más de ti?')).toBeInTheDocument();
    await click('Fe');
    await click('Confirmar');
    await click(/Soy Beto/);
    await screen.findByText(/Turno de Beto/);
    await click('Fe');
    await click('Confirmar');
    await screen.findByText('¿Qué crees que Ana admira más de ti?');
    await click('Humor');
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
