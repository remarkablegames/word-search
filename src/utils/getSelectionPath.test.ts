import type { Position } from 'src/types';

import { getSelectionPath, readSelection } from './getSelectionPath';

describe('getSelectionPath', () => {
  it('builds a path across a row', () => {
    expect(getSelectionPath({ row: 2, col: 1 }, { row: 2, col: 4 })).toEqual([
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 2, col: 4 },
    ]);

    expect(getSelectionPath({ row: 2, col: 4 }, { row: 2, col: 1 })).toEqual([
      { row: 2, col: 4 },
      { row: 2, col: 3 },
      { row: 2, col: 2 },
      { row: 2, col: 1 },
    ]);
  });

  it('builds a path down a column', () => {
    expect(getSelectionPath({ row: 1, col: 3 }, { row: 4, col: 3 })).toEqual([
      { row: 1, col: 3 },
      { row: 2, col: 3 },
      { row: 3, col: 3 },
      { row: 4, col: 3 },
    ]);

    expect(getSelectionPath({ row: 4, col: 3 }, { row: 1, col: 3 })).toEqual([
      { row: 4, col: 3 },
      { row: 3, col: 3 },
      { row: 2, col: 3 },
      { row: 1, col: 3 },
    ]);
  });

  it('builds paths along both diagonals', () => {
    expect(getSelectionPath({ row: 0, col: 0 }, { row: 2, col: 2 })).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
    ]);

    expect(getSelectionPath({ row: 2, col: 2 }, { row: 0, col: 0 })).toEqual([
      { row: 2, col: 2 },
      { row: 1, col: 1 },
      { row: 0, col: 0 },
    ]);

    expect(getSelectionPath({ row: 0, col: 2 }, { row: 2, col: 0 })).toEqual([
      { row: 0, col: 2 },
      { row: 1, col: 1 },
      { row: 2, col: 0 },
    ]);

    expect(getSelectionPath({ row: 2, col: 0 }, { row: 0, col: 2 })).toEqual([
      { row: 2, col: 0 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
    ]);
  });

  it('returns a single cell for the same start and end', () => {
    expect(getSelectionPath({ row: 3, col: 3 }, { row: 3, col: 3 })).toEqual([
      { row: 3, col: 3 },
    ]);
  });

  it('rejects positions that are not in a straight line', () => {
    expect(getSelectionPath({ row: 0, col: 0 }, { row: 1, col: 2 })).toBeNull();
    expect(getSelectionPath({ row: 3, col: 1 }, { row: 0, col: 2 })).toBeNull();
  });
});

describe('readSelection', () => {
  const grid = [
    ['C', 'A', 'T'],
    ['D', 'O', 'G'],
    ['M', 'A', 'P'],
  ];

  it('reads the letters along a path', () => {
    const path: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ];

    expect(readSelection(grid, path)).toBe('CAT');
  });

  it('reads a single cell', () => {
    expect(readSelection(grid, [{ row: 2, col: 1 }])).toBe('A');
  });
});
