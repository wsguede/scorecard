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
    ['Three 1s', '300'],
    ['Three 2s', '200'],
    ['Three 3s', '300'],
    ['Three 4s', '400'],
    ['Three 5s', '500'],
    ['Three 6s', '600'],
    ['Four of a kind', '1,000'],
    ['Five of a kind', '2,000'],
    ['Six of a kind', '3,000'],
    ['Straight', '1,500'],
    ['Three pairs', '1,500'],
    ['Two triplets', '2,500'],
  ])('shows %s as %s points (Look up a score)', (roll, points) => {
    const row = openRules().getByRole('rowheader', { name: roll }).closest('tr')!;
    expect(within(row).getByRole('cell')).toHaveTextContent(new RegExp(`^${points}$`));
  });

  it.each([
    ['Single 1', '⚀'],
    ['Single 5', '⚄'],
    ['Three 1s', '⚀⚀⚀'],
    ['Three 2s', '⚁⚁⚁'],
    ['Three 3s', '⚂⚂⚂'],
    ['Three 4s', '⚃⚃⚃'],
    ['Three 5s', '⚄⚄⚄'],
    ['Three 6s', '⚅⚅⚅'],
    ['Four of a kind', '⚁⚁⚁⚁'],
    ['Five of a kind', '⚁⚁⚁⚁⚁'],
    ['Six of a kind', '⚁⚁⚁⚁⚁⚁'],
    ['Straight', '⚀⚁⚂⚃⚄⚅'],
    ['Three pairs', '⚁⚁⚂⚂⚅⚅'],
    ['Two triplets', '⚂⚂⚂⚅⚅⚅'],
  ])('shows %s as dice (Scoring rolls shown as dice)', (roll, dice) => {
    // The row keeps its spoken name, so the dice themselves are hidden from screen readers.
    const row = openRules().getByRole('rowheader', { name: roll });
    expect(within(row).getByText(dice)).toHaveAttribute('aria-hidden', 'true');
  });

  it('names only the patterns in visible text (Scoring rolls shown as dice)', () => {
    const rules = openRules();
    expect(rules.getByText('Three 3s')).toHaveClass('visually-hidden');
    for (const name of ['Four of a kind', 'Straight', 'Three pairs', 'Two triplets']) {
      expect(rules.getByText(name)).not.toHaveClass('visually-hidden');
    }
  });

  it('asks for 500 points in one turn to get into the game (Getting into the game)', () => {
    const rules = openRules();
    expect(rules.getByRole('heading', { name: 'Getting into the game' })).toBeInTheDocument();
    expect(rules.getByText(/at least 500 points in one turn/i)).toBeInTheDocument();
    expect(rules.getByText(/app does not check this/i)).toBeInTheDocument();
  });

  it('names the optional rules (Optional rules named)', () => {
    const rules = openRules();
    expect(rules.getByRole('heading', { name: 'Optional rules' })).toBeInTheDocument();
    expect(rules.getByText(/agree on these before you start/i)).toBeInTheDocument();
    for (const rule of [
      /5,000 or 7,500/,
      /four of a kind and a pair/i,
      /high stakes/i,
      /partners/i,
    ]) {
      expect(rules.getByText(rule)).toBeInTheDocument();
    }
  });

  it('uses the winning score of the app', () => {
    const score = WINNING_SCORE.toLocaleString('en-US');
    expect(openRules().getAllByText(new RegExp(score)).length).toBeGreaterThan(0);
  });
});
