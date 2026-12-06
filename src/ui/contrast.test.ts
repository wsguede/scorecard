import { contrastRatio, isDark, MIN_CONTRAST, themeContrastIssues } from './contrast';

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('is 1 for equal colors', () => {
    expect(contrastRatio('#145244', '#145244')).toBeCloseTo(1, 5);
  });

  it('does not depend on the order of the two colors', () => {
    expect(contrastRatio('#ffffff', '#145244')).toBeCloseTo(
      contrastRatio('#145244', '#ffffff'),
      10,
    );
  });

  it('matches a known value: #777777 on white is about 4.48', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it('rejects a color that is not #rrggbb', () => {
    expect(() => contrastRatio('red', '#ffffff')).toThrow(/#rrggbb/);
  });
});

describe('themeContrastIssues', () => {
  it('fails a theme with light gray text on a white surface (Low contrast is caught)', () => {
    const issues = themeContrastIssues({
      surface: '#ffffff',
      onSurface: '#cccccc',
      accent: '#000000',
      onAccent: '#ffffff',
    });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/surface/);
  });

  it('passes a readable theme', () => {
    expect(
      themeContrastIssues({
        surface: '#ffffff',
        onSurface: '#000000',
        accent: '#000000',
        onAccent: '#ffffff',
      }),
    ).toEqual([]);
    expect(MIN_CONTRAST).toBe(4.5);
  });
});

describe('isDark', () => {
  it('tells dark backgrounds from light ones', () => {
    expect(isDark('#14532d')).toBe(true);
    expect(isDark('#f6f7f9')).toBe(false);
  });
});
