import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { currentUrl, renderApp } from '../../test/renderApp';

describe('Home', () => {
  it('lists every registered game with a link to its page', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Counter' })).toHaveAttribute('href', '/counter');
    expect(screen.getByRole('link', { name: 'Tally' })).toHaveAttribute('href', '/tally');
  });

  it('opens the game page with its setup (Start from the home page)', async () => {
    renderApp('/');
    fireEvent.click(screen.getByRole('link', { name: 'Counter' }));
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });
});
