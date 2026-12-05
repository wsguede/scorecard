import { render, screen } from '@testing-library/preact';
import { renderApp } from '../test/renderApp';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('shows the home page at /', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Scorecard' })).toBeInTheDocument();
  });

  it('shows a not-found page with a link home for an unknown path', () => {
    window.history.replaceState(null, '', '/no/such/page');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('shows the not-found page for an unknown game (Unknown game address)', () => {
    renderApp('/no-such-game');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('shows the game page for a registered game', () => {
    renderApp('/counter');
    expect(screen.getByRole('heading', { level: 1, name: 'Counter' })).toBeInTheDocument();
  });
});
