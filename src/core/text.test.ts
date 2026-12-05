import { joinNames, winnersText } from './text';

describe('text helpers', () => {
  it('joins names', () => {
    expect(joinNames(['Ann'])).toBe('Ann');
    expect(joinNames(['Ann', 'Bob'])).toBe('Ann and Bob');
    expect(joinNames(['Ann', 'Bob', 'Cy'])).toBe('Ann, Bob, and Cy');
  });

  it('names one or more winners', () => {
    expect(winnersText(['Ann'])).toBe('Winner: Ann');
    expect(winnersText(['Ann', 'Bob'])).toBe('Winners: Ann and Bob');
  });
});
