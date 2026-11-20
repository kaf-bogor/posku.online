import { describe, expect, it } from 'vitest';

import { POSKU_SUGGESTION_POOL, mixSuggestions } from './chatSuggestions';

const categoryOf = (q: string) =>
  Object.entries(POSKU_SUGGESTION_POOL).find(([, qs]) => qs.includes(q))?.[0];

describe('mixSuggestions', () => {
  it('has 40 unique questions in the pool', () => {
    const all = Object.values(POSKU_SUGGESTION_POOL).flat();
    expect(all).toHaveLength(40);
    expect(new Set(all).size).toBe(40);
  });

  it('every group of 3 mixes different categories', () => {
    for (let run = 0; run < 20; run += 1) {
      const list = mixSuggestions(POSKU_SUGGESTION_POOL);
      expect(list).toHaveLength(40);
      for (let i = 0; i + 3 <= 15; i += 3) {
        const cats = new Set(list.slice(i, i + 3).map(categoryOf));
        expect(cats.size).toBe(3);
      }
    }
  });

  it('puts dynamic questions first and skips duplicates', () => {
    const list = mixSuggestions(POSKU_SUGGESTION_POOL, [
      'Kapan KBO dan apa kegiatannya?',
      'Apa itu POSKU dan apa tujuannya?',
    ]);
    expect(list[0]).toBe('Kapan KBO dan apa kegiatannya?');
    expect(
      list.filter((q) => q === 'Apa itu POSKU dan apa tujuannya?')
    ).toHaveLength(1);
  });

  it('is deterministic when randomize is false', () => {
    expect(mixSuggestions(POSKU_SUGGESTION_POOL, [], false)).toEqual(
      mixSuggestions(POSKU_SUGGESTION_POOL, [], false)
    );
  });
});
