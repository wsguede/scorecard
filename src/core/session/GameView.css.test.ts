import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/GameView.module.css`, 'utf8');

describe('open game CSS', () => {
  // --danger is for actions that lose data, and red on a green felt is about 1.8 to 1.
  it('marks notices in the text color, not in --danger', () => {
    expect(css).not.toMatch(/var\(--danger\)/);
    expect(css).toMatch(/\.alert,\n\.failed \{[^}]*border-left: 4px solid var\(--on-surface\)/);
  });
});
