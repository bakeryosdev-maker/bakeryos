import { describe, it, expect } from 'vitest';
import { groupBy, sortBy, unique, chunk, shuffle } from './array';

describe('groupBy', () => {
  it('groups items by a key', () => {
    const items = [
      { type: 'a', val: 1 },
      { type: 'b', val: 2 },
      { type: 'a', val: 3 },
    ];
    const result = groupBy(items, 'type');
    expect(result).toEqual({
      a: [{ type: 'a', val: 1 }, { type: 'a', val: 3 }],
      b: [{ type: 'b', val: 2 }],
    });
  });

  it('returns empty object for empty array', () => {
    expect(groupBy([], 'id' as never)).toEqual({});
  });
});

describe('sortBy', () => {
  const items = [{ n: 3 }, { n: 1 }, { n: 2 }];

  it('sorts ascending by default', () => {
    expect(sortBy(items, 'n')).toEqual([{ n: 1 }, { n: 2 }, { n: 3 }]);
  });

  it('sorts descending', () => {
    expect(sortBy(items, 'n', 'desc')).toEqual([{ n: 3 }, { n: 2 }, { n: 1 }]);
  });

  it('does not mutate original', () => {
    const copy = [...items];
    sortBy(items, 'n');
    expect(items).toEqual(copy);
  });
});

describe('unique', () => {
  it('removes duplicates', () => {
    expect(unique([1, 2, 2, 3, 1, 3])).toEqual([1, 2, 3]);
  });

  it('returns empty array for empty input', () => {
    expect(unique([])).toEqual([]);
  });
});

describe('chunk', () => {
  it('splits array into chunks', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('returns whole array if size >= length', () => {
    expect(chunk([1, 2], 5)).toEqual([[1, 2]]);
  });

  it('returns empty for empty array', () => {
    expect(chunk([], 3)).toEqual([]);
  });
});

describe('shuffle', () => {
  it('returns array of same length', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffle(arr)).toHaveLength(5);
  });

  it('contains same elements', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffle(arr).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not mutate original', () => {
    const arr = [1, 2, 3];
    const copy = [...arr];
    shuffle(arr);
    expect(arr).toEqual(copy);
  });
});
