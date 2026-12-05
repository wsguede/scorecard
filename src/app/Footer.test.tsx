import { render, screen } from '@testing-library/preact';
import { Footer } from './Footer';

describe('Footer', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('shows the release version of a released build (Released build shows its version)', () => {
    vi.stubEnv('VITE_APP_VERSION', 'v2026.12.2');
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Version v2026.12.2');
  });

  it('says development when no version was set (Other builds say development)', () => {
    vi.stubEnv('VITE_APP_VERSION', undefined);
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Development version');
  });

  it('says development when the version is empty', () => {
    vi.stubEnv('VITE_APP_VERSION', '');
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Development version');
  });
});
