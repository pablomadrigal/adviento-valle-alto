import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderAt, click } from './helpers';

describe('Spotlight', () => {
  it('Ana answers about herself, Beto guesses, and only Ana gets the talk timer', async () => {
    await renderAt('v3-risa');
    expect(await screen.findByText(/En el foco: Ana/)).toBeInTheDocument();
    await click('Una ocurrencia tuya');
    await click('Confirmar');
    await click(/Soy Beto/);
    expect(await screen.findByText('¿Qué crees que hizo reír más a Ana este año?')).toBeInTheDocument();
    await click('Una ocurrencia tuya');
    await click('Confirmar');
    expect(await screen.findByText('¡Beto le atinó!')).toBeInTheDocument();
    expect(screen.getByText('30 segundos para Ana. Beto, solo escucha.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Empezar Ana' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Empezar Beto' })).not.toBeInTheDocument();
  });

  it('shows the miss and what the guesser said', async () => {
    await renderAt('v3-risa');
    await click('Una ocurrencia tuya');
    await click('Confirmar');
    await click(/Soy Beto/);
    await click('Un video o un meme');
    await click('Confirmar');
    expect(await screen.findByText('Beto no le atinó')).toBeInTheDocument();
    expect(screen.getByText('Beto dijo: Un video o un meme')).toBeInTheDocument();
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
