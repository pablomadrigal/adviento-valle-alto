import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderAt, click } from './helpers';

describe('Final', () => {
  it('shows the lit wreath, their luces, save hint and the letter invite', async () => {
    await renderAt('v4-final', { litCandles: [1, 2, 3, 4], luces: { 1: 'Esperamos paz' }, purpose: 'Rezar juntos', points: 200 });
    expect(await screen.findByText('¡Su corona está encendida!')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^candle-[1-4]$/).filter((c) => c.dataset.lit === 'true').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText('Esperamos paz')).toBeInTheDocument();
    expect(screen.getByText('Rezar juntos')).toBeInTheDocument();
    expect(screen.getByText('Mantén presionada la imagen para guardarla')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escribir mi carta de Nochebuena' })).toBeInTheDocument();
    await click('Terminar');
    expect(await screen.findByText('Esperen al guía para el cierre')).toBeInTheDocument();
  });

  it('still renders after skipping to the end with no answers', async () => {
    await renderAt('v4-final');
    expect(await screen.findByText('¡Su corona está encendida!')).toBeInTheDocument();
  });

  it('the letter invite shows the link to write it at home', async () => {
    await renderAt('v4-final');
    await click('Escribir mi carta de Nochebuena');
    expect(await screen.findByText(/#escribir/)).toBeInTheDocument();
  });
});
