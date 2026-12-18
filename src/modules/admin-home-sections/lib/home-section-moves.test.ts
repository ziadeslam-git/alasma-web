import { describe, expect, it } from 'vitest';

import { moveSection, moveSectionTo, toggleSection } from './home-section-moves';

const LIST = [
  { isVisible: true, key: 'a' },
  { isVisible: false, key: 'b' },
  { isVisible: true, key: 'c' },
];
const keys = (list: { key: string }[]) => list.map((item) => item.key);

describe('home section moves', () => {
  it('moves one step and stays put at the ends', () => {
    expect(keys(moveSection(LIST, 'b', -1))).toEqual(['b', 'a', 'c']);
    expect(keys(moveSection(LIST, 'b', 1))).toEqual(['a', 'c', 'b']);
    expect(keys(moveSection(LIST, 'a', -1))).toEqual(['a', 'b', 'c']);
    expect(keys(moveSection(LIST, 'c', 1))).toEqual(['a', 'b', 'c']);
    expect(keys(moveSection(LIST, 'missing', 1))).toEqual(['a', 'b', 'c']);
  });

  it('drops a section where another one is', () => {
    expect(keys(moveSectionTo(LIST, 'a', 'c'))).toEqual(['b', 'c', 'a']);
    expect(keys(moveSectionTo(LIST, 'c', 'a'))).toEqual(['c', 'a', 'b']);
    expect(keys(moveSectionTo(LIST, 'a', 'a'))).toEqual(['a', 'b', 'c']);
  });

  it('flips only the visibility of the chosen section', () => {
    expect(toggleSection(LIST, 'b')).toEqual([
      { isVisible: true, key: 'a' },
      { isVisible: true, key: 'b' },
      { isVisible: true, key: 'c' },
    ]);
  });
});
