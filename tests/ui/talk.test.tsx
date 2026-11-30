import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { personalTalk } from '../../src/ui/talk';
import { ALL_STEPS as STEPS } from '../../src/content/velas';
import TalkTimer from '../../src/ui/steps/TalkTimer';
import { renderAt, click } from './helpers';

const step = (id: string) => STEPS.find((s) => s.id === id)!;
const names = { a: 'Ana', b: 'Pablo' };

afterEach(() => vi.useRealTimers());

describe('personalTalk', () => {
  it('asks each one about the difference when they answered differently', () => {
    const t = personalTalk(step('v2-ladron'), { a: 'El dinero', b: 'El cansancio' }, names);
    expect(t.same).toBe(false);
    expect(t.a).toBe('Ana, ¿por qué crees que a Pablo le robó más la paz «el cansancio» y a ti «el dinero»?');
    expect(t.b).toBe('Pablo, ¿por qué crees que a Ana le robó más la paz «el dinero» y a ti «el cansancio»?');
  });

  it('gives one shared prompt when they answered the same', () => {
    const t = personalTalk(step('v2-ladron'), { a: 'El dinero', b: 'El dinero' }, names);
    expect(t.same).toBe(true);
    expect(t.header).toContain('A los dos les robó la paz «el dinero»');
  });

  it('uses slider labels and the top of a ranking', () => {
    expect(personalTalk(step('v1-clima'), { a: 10, b: 95 }, names).a).toContain('«tormenta fuerte»');
    expect(personalTalk(step('v4-necesidad'), { a: ['Fe', 'Paz'], b: ['Paz', 'Fe'] }, names).b).toContain('«paz»');
  });

  it('every step answered by both has personalized prompts', () => {
    for (const s of STEPS.filter((x) => ['secretChoice', 'selfGuess', 'secretSlider', 'rankOrder'].includes(x.kind))) {
      expect(s.talkPair, s.id).toBeTruthy();
    }
  });
});

describe('TalkTimer shared', () => {
  it('shows a single 1-minute timer for joint answers', () => {
    vi.useFakeTimers();
    render(<TalkTimer text="Platíquenlo" seconds={60} names={names} shared onDone={() => {}} />);
    expect(screen.getByText('1 minuto para platicarlo juntos.')).toBeInTheDocument();
    expect(screen.getAllByText('1:00')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Empezar Juntos' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('0:59')).toBeInTheDocument();
  });
});

describe('personalized talk in the game', () => {
  it('after different answers each person sees their own question', async () => {
    await renderAt('v2-ladron');
    await click('El dinero');
    await click('Confirmar');
    await click(/^Soy /);
    await click('El cansancio');
    await click('Confirmar');
    expect(await screen.findByText('Beto, ¿por qué crees que a Ana le robó más la paz «el cansancio» y a ti «el dinero»?')).toBeInTheDocument();
    expect(screen.getByText('Ana, ¿por qué crees que a Beto le robó más la paz «el dinero» y a ti «el cansancio»?')).toBeInTheDocument();
    expect(screen.getByText('Pregunta para Ana')).toBeInTheDocument();
  });

  it('joint choices get one shared 1-minute timer', async () => {
    await renderAt('v1-dios');
    await click('En una alegría');
    await click('Confirmar');
    expect(await screen.findByText('1 minuto para platicarlo juntos.')).toBeInTheDocument();
  });
});
