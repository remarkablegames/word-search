import { act, renderHook } from '@testing-library/react';
import type { Position, Puzzle } from 'src/types';
import { createPuzzle } from 'src/utils';

import { useWordSearchGame } from './useWordSearchGame';

vi.mock('src/utils/createPuzzle', () => ({
  createPuzzle: vi.fn(),
}));

const mockCreatePuzzle = vi.mocked(createPuzzle);

const puzzle: Puzzle = {
  difficulty: 'normal',
  size: 5,
  grid: [
    ['C', 'A', 'T', 'Q', 'R'],
    ['S', 'U', 'V', 'W', 'X'],
    ['M', 'D', 'O', 'G', 'Y'],
    ['A', 'Z', 'P', 'L', 'B'],
    ['P', 'H', 'K', 'N', 'J'],
  ],
  words: ['CAT', 'DOG', 'MAP'],
};

let now = 1000;

function tap(
  selectCell: (position: Position) => void,
  row: number,
  col: number,
) {
  act(() => {
    selectCell({ row, col });
  });
}

beforeEach(() => {
  now = 1000;
  mockCreatePuzzle.mockReset();
  mockCreatePuzzle.mockReturnValue(puzzle);
  vi.spyOn(Date, 'now').mockImplementation(() => now);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useWordSearchGame', () => {
  it('starts a normal game with no words found', () => {
    const { result } = renderHook(() => useWordSearchGame());

    expect(mockCreatePuzzle).toHaveBeenCalledWith('normal');
    expect(result.current.puzzle).toBe(puzzle);
    expect(result.current.puzzleId).toBe(0);
    expect(result.current.selected).toEqual([]);
    expect(result.current.anchor).toBeNull();
    expect(result.current.foundWords).toEqual([]);
    expect(result.current.status).toBe('playing');
    expect(result.current.message).toBe('');
    expect(result.current.startedAt).toBe(1000);
    expect(result.current.completedAt).toBeNull();
    expect(result.current.elapsedMs).toBe(0);
  });

  it('selects a cell and deselects it when tapped again', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);

    expect(result.current.anchor).toEqual({ row: 0, col: 0 });
    expect(result.current.selected).toEqual([{ row: 0, col: 0 }]);

    tap(result.current.selectCell, 0, 0);

    expect(result.current.anchor).toBeNull();
    expect(result.current.selected).toEqual([]);
  });

  it('finds a word from its first and last letter', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 0, 2);

    expect(result.current.foundWords).toEqual([
      {
        word: 'CAT',
        cells: [
          { row: 0, col: 0 },
          { row: 0, col: 1 },
          { row: 0, col: 2 },
        ],
      },
    ]);
    expect(result.current.selected).toEqual([]);
    expect(result.current.anchor).toBeNull();
    expect(result.current.message).toBe('Found CAT!');
  });

  it('finds a word selected backwards', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 2);
    tap(result.current.selectCell, 0, 0);

    expect(result.current.foundWords).toHaveLength(1);
    expect(result.current.foundWords[0].word).toBe('CAT');
  });

  it('rejects a selection that is not in a straight line', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 3, 1);

    expect(result.current.foundWords).toEqual([]);
    expect(result.current.anchor).toEqual({ row: 3, col: 1 });
    expect(result.current.selected).toEqual([{ row: 3, col: 1 }]);
    expect(result.current.message).toBe('Words must run in a straight line.');
  });

  it('rejects a straight selection that is not a word', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 3);
    tap(result.current.selectCell, 0, 4);

    expect(result.current.foundWords).toEqual([]);
    expect(result.current.selected).toEqual([]);
    expect(result.current.anchor).toBeNull();
    expect(result.current.message).toBe('No word found. Try again.');
  });

  it('reports a word that has already been found', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 0, 2);
    tap(result.current.selectCell, 0, 2);
    tap(result.current.selectCell, 0, 0);

    expect(result.current.foundWords).toHaveLength(1);
    expect(result.current.message).toBe('CAT is already found.');
  });

  it('clears the selection', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);

    act(() => {
      result.current.clearSelection();
    });

    expect(result.current.anchor).toBeNull();
    expect(result.current.selected).toEqual([]);
    expect(result.current.message).toBe('');
  });

  it('finds a word completed by dragging backwards', () => {
    const { result } = renderHook(() => useWordSearchGame());

    act(() => {
      result.current.selectWord({ row: 2, col: 3 }, { row: 2, col: 1 });
    });

    expect(result.current.foundWords[0].word).toBe('DOG');
    expect(result.current.message).toBe('Found DOG!');
  });

  it('ignores drags that are too short or not straight', () => {
    const { result } = renderHook(() => useWordSearchGame());

    act(() => {
      result.current.selectWord({ row: 0, col: 0 }, { row: 0, col: 0 });
      result.current.selectWord({ row: 0, col: 0 }, { row: 3, col: 1 });
    });

    expect(result.current.foundWords).toEqual([]);
    expect(result.current.message).toBe('');
  });

  it('rejects a straight drag that is not a word', () => {
    const { result } = renderHook(() => useWordSearchGame());

    act(() => {
      result.current.selectWord({ row: 0, col: 3 }, { row: 0, col: 4 });
    });

    expect(result.current.foundWords).toEqual([]);
    expect(result.current.message).toBe('No word found. Try again.');
  });

  it('wins after finding every word and records the completion time', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 0, 2);

    tap(result.current.selectCell, 2, 1);
    tap(result.current.selectCell, 2, 3);

    now = 61_000;

    tap(result.current.selectCell, 2, 0);
    tap(result.current.selectCell, 4, 0);

    expect(result.current.foundWords).toHaveLength(3);
    expect(result.current.status).toBe('won');
    expect(result.current.completedAt).toBe(61_000);
    expect(result.current.elapsedMs).toBe(60_000);
    expect(result.current.message).toBe('You found all 3 words!');
  });

  it('ignores further selections after winning', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 0, 2);
    tap(result.current.selectCell, 2, 1);
    tap(result.current.selectCell, 2, 3);
    tap(result.current.selectCell, 2, 0);
    tap(result.current.selectCell, 4, 0);

    const stateAfterWin = result.current;

    tap(result.current.selectCell, 0, 0);
    act(() => {
      result.current.selectWord({ row: 0, col: 0 }, { row: 0, col: 2 });
    });

    expect(result.current.status).toBe('won');
    expect(result.current.foundWords).toEqual(stateAfterWin.foundWords);
    expect(result.current.message).toBe(stateAfterWin.message);
  });

  it('starts a new puzzle at the same difficulty', () => {
    const { result } = renderHook(() => useWordSearchGame());

    tap(result.current.selectCell, 0, 0);
    tap(result.current.selectCell, 0, 2);

    now = 5000;

    act(() => {
      result.current.newPuzzle();
    });

    expect(mockCreatePuzzle).toHaveBeenCalledTimes(2);
    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('normal');
    expect(result.current.puzzleId).toBe(1);
    expect(result.current.foundWords).toEqual([]);
    expect(result.current.status).toBe('playing');
    expect(result.current.startedAt).toBe(5000);
    expect(result.current.completedAt).toBeNull();
    expect(result.current.elapsedMs).toBe(0);
    expect(result.current.message).toBe('');
  });

  it('starts a new puzzle at a different difficulty', () => {
    const { result } = renderHook(() => useWordSearchGame());

    mockCreatePuzzle.mockImplementation((difficulty) => {
      return { ...puzzle, difficulty };
    });

    act(() => {
      result.current.setDifficulty('hard');
    });

    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('hard');
    expect(result.current.puzzle.difficulty).toBe('hard');
    expect(result.current.puzzleId).toBe(1);
    expect(result.current.foundWords).toEqual([]);
  });
});
