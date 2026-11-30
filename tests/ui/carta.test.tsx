import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { encodeCarta } from '../../src/carta/codec';

afterEach(() => {
  vi.useRealTimers();
  window.location.hash = '';
});

const open = (hash: string) => {
  window.location.hash = hash;
  render(<App />);
};

describe('CartaWrite', () => {
  it('requires all fields and then produces a sealed link with WhatsApp and copy', async () => {
    open('#escribir');
    fireEvent.click(screen.getByRole('button', { name: 'Sellar mi carta' }));
    expect(screen.getByText('Escribe tu nombre, para quién es y tu carta')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('De'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Para'), { target: { value: 'Beto' } });
    fireEvent.change(screen.getByLabelText('Tu carta'), { target: { value: 'Te amo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sellar mi carta' }));
    expect(await screen.findByText(/#carta=/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mandar por WhatsApp' })).toHaveAttribute('href', expect.stringContaining('https://wa.me/?text='));
    expect(screen.getByRole('button', { name: 'Copiar link' })).toBeInTheDocument();
  });
});

describe('CartaOpen', () => {
  const enc = encodeCarta({ from: 'Ana', to: 'Beto', text: 'Te amo, Beto', v: 1, y: 2026 });

  it('before 24 Dec 19:00 shows a countdown, the unlit candle and the reminder', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 6, 12, 0));
    open(`#carta=${enc}`);
    expect(screen.getByText('Para Beto, de Ana')).toBeInTheDocument();
    expect(screen.getByText(/18 días/)).toBeInTheDocument();
    expect(screen.getByTestId('candle-0').dataset.lit).toBe('false');
    expect(screen.getByRole('link', { name: 'Agregar recordatorio' })).toHaveAttribute('href', expect.stringContaining('data:text/calendar'));
    expect(screen.queryByText('Te amo, Beto')).not.toBeInTheDocument();
  });

  it('after unlock lights the Christ candle and shows the letter', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 24, 20, 0));
    open(`#carta=${enc}`);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir mi carta' }));
    expect(await screen.findByText('Te amo, Beto')).toBeInTheDocument();
    expect(screen.getByTestId('candle-0').dataset.lit).toBe('true');
  });

  it('a damaged link shows a friendly error', () => {
    open('#carta=basura');
    expect(screen.getByText('Este link de carta no se pudo abrir')).toBeInTheDocument();
  });
});
