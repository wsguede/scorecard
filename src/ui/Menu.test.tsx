import { fireEvent, render, screen } from '@testing-library/preact';
import { Menu } from './Menu';

function renderMenu() {
  const onPick = vi.fn();
  render(
    <div>
      <p>Outside</p>
      <Menu label="Game menu">
        <button type="button" onClick={onPick}>
          Pick
        </button>
      </Menu>
    </div>,
  );
  return { onPick };
}

const toggle = () => fireEvent.click(screen.getByText('Game menu'));
const item = () => screen.queryByRole('button', { name: 'Pick' });

describe('Menu', () => {
  it('shows its items only while open', () => {
    renderMenu();
    expect(item()).not.toBeInTheDocument();
    toggle();
    expect(item()).toBeInTheDocument();
    toggle();
    expect(item()).not.toBeInTheDocument();
  });

  it('closes on Escape', () => {
    renderMenu();
    toggle();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(item()).not.toBeInTheDocument();
  });

  it('closes on a tap outside', () => {
    renderMenu();
    toggle();
    fireEvent.pointerDown(screen.getByText('Outside'));
    expect(item()).not.toBeInTheDocument();
  });

  it('runs the item and closes', () => {
    const { onPick } = renderMenu();
    toggle();
    fireEvent.click(item()!);
    expect(onPick).toHaveBeenCalledOnce();
    expect(item()).not.toBeInTheDocument();
  });

  // Otherwise focus drops to <body>, for example after a cancelled Delete prompt.
  it('returns focus to the menu toggle after an item is chosen', () => {
    renderMenu();
    toggle();
    fireEvent.click(item()!);
    expect(screen.getByText('Game menu').closest('summary')).toHaveFocus();
  });

  it('returns focus to the menu toggle on Escape', () => {
    renderMenu();
    toggle();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByText('Game menu').closest('summary')).toHaveFocus();
  });
});
