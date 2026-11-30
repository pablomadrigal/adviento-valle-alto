import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderAt, click } from './helpers';

describe('Spotlight', () => {
  it('Ana answers about herself, Beto guesses, and only Ana gets the talk timer', async () => {
    await renderAt('v1-peso');
    expect(await screen.findByText(/En el foco: Ana/)).toBeInTheDocument();
    await click('En la salud');
    await click('Confirmar');
    await click(/Soy Beto/);
    expect(await screen.findByText('¿Dónde crees que más te necesitó Ana este año?')).toBeInTheDocument();
    await click('En la salud');
    await click('Confirmar');
    expect(await screen.findByText('¡Beto le atinó!')).toBeInTheDocument();
    expect(screen.getByText('30 segundos para Ana. Beto, solo escucha.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Empezar Ana' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Empezar Beto' })).not.toBeInTheDocument();
  });

  it('shows the miss and what the guesser said', async () => {
    await renderAt('v1-peso');
    await click('En la salud');
    await click('Confirmar');
    await click(/Soy Beto/);
    await click('Con la familia');
    await click('Confirmar');
    expect(await screen.findByText('Beto no le atinó')).toBeInTheDocument();
    expect(screen.getByText('Beto dijo: Con la familia')).toBeInTheDocument();
  });
});

describe('Together banner', () => {
  it('joint answers show a big "los dos juntos" banner', async () => {
    await renderAt('v1-dios');
    expect(await screen.findByTestId('together')).toHaveTextContent('Contesten los dos juntos');
  });

  it('the luz and the purpose also show it', async () => {
    await renderAt('v1-luz');
    expect(await screen.findByTestId('together')).toBeInTheDocument();
  });
});
