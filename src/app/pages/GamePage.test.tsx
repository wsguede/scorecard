import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { currentUrl, renderApp } from '../../test/renderApp';

describe('GamePage setup', () => {
  it('shows the new-game setup at /<game>', () => {
    renderApp('/counter');
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('saves the game on start and opens it (Game saved on start)', async () => {
    const { store } = renderApp('/counter');
    const [a, b] = screen.getAllByRole('textbox', { name: /^Player \d+$/ });
    fireEvent.input(a!, { target: { value: 'Ann' } });
    fireEvent.input(b!, { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    const [saved] = store.list();
    expect(saved).toMatchObject({ game: 'counter', players: ['Ann', 'Bob'] });
    await waitFor(() => expect(currentUrl()).toBe(`/counter?id=${saved!.id}`));
  });
});
