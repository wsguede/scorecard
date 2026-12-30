import { fireEvent, screen, within } from '@testing-library/preact';
import { games } from '../registry';
import { renderApp } from '../../test/renderApp';
import { WINNING_SCORE } from './rules';

function openRules() {
  renderApp('/farkle', { games });
  fireEvent.click(screen.getByRole('button', { name: 'Farkle rules' }));
  return within(screen.getByRole('dialog', { name: 'Farkle rules' }));
}

describe('Farkle rules', () => {
  it.each([
    ['Single 1', '100'],
    ['Single 5', '50'],
    ['Three 1s', '1,000'],
    ['Three 2s', '200'],
    ['Three 3s', '300'],
    ['Three 4s', '400'],
    ['Three 5s', '500'],
    ['Three 6s', '600'],
    ['Three pairs', '1,000'],
    ['Straight (1 to 6)', '1,500'],
  ])('shows %s as %s points (Look up a score)', (roll, points) => {
    const row = openRules().getByRole('rowheader', { name: roll }).closest('tr')!;
    expect(within(row).getByRole('cell')).toHaveTextContent(new RegExp(`^${points}$`));
  });

  it('names common house rules (House rules named)', () => {
    const rules = openRules();
    expect(rules.getByRole('heading', { name: 'House rules' })).toBeInTheDocument();
    expect(rules.getByText(/agree on these before you start/i)).toBeInTheDocument();
  });

  it('uses the winning score of the app', () => {
    const score = WINNING_SCORE.toLocaleString('en-US');
    expect(openRules().getAllByText(new RegExp(score)).length).toBeGreaterThan(0);
  });
});
