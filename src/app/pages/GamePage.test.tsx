import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { currentUrl, renderApp } from '../../test/renderApp';

const topBar = () => screen.getByRole('banner');
const backLink = () => within(topBar()).getByRole('link', { name: /^Back to / });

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

describe('GamePage top bar', () => {
  it('shows the game name and a back control (Game page bar)', () => {
    renderApp('/counter');
    expect(within(topBar()).getByRole('heading', { level: 1 })).toHaveTextContent('Counter');
    expect(backLink()).toHaveAccessibleName('Back to home');
  });

  it('goes to the home page from a game page (From a game page)', async () => {
    renderApp('/counter');
    fireEvent.click(backLink());
    await waitFor(() => expect(currentUrl()).toBe('/'));
    expect(within(topBar()).getByRole('heading', { level: 1 })).toHaveTextContent('Scorecard');
  });
});
