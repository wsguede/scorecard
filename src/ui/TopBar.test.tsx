import { render, screen, within } from '@testing-library/preact';
import { TopBar } from './TopBar';

describe('TopBar', () => {
  it('shows the title as the page heading and no back control without a target', () => {
    render(<TopBar title="Scorecard" />);
    const bar = screen.getByRole('banner');
    expect(within(bar).getByRole('heading', { level: 1, name: 'Scorecard' })).toBeInTheDocument();
    expect(within(bar).queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows a back link named by its target', () => {
    render(<TopBar title="Farkle" back={{ href: '/', label: 'home' }} />);
    const link = within(screen.getByRole('banner')).getByRole('link', { name: 'Back to home' });
    expect(link).toHaveAttribute('href', '/');
  });
});
