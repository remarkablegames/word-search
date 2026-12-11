import { DIFFICULTIES, DIFFICULTY_CONFIG } from 'src/config';
import { WORDS } from 'src/data';
import type { Difficulty, Puzzle } from 'src/types';

import { createPuzzle } from './createPuzzle';

function createSeededRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function hasWord(puzzle: Puzzle, word: string): boolean {
  const { directions } = DIFFICULTY_CONFIG[puzzle.difficulty];

  for (let row = 0; row < puzzle.size; row += 1) {
    for (let col = 0; col < puzzle.size; col += 1) {
      for (const direction of directions) {
        const letters = Array.from({ length: word.length }, (_, index) => {
          const nextRow = row + direction.row * index;
          const nextCol = col + direction.col * index;

          if (
            nextRow < 0 ||
            nextRow >= puzzle.size ||
            nextCol < 0 ||
            nextCol >= puzzle.size
          ) {
            return null;
          }

          return puzzle.grid[nextRow][nextCol];
        });

        if (letters.length > 0 && letters.every((letter) => letter !== null)) {
          const candidate = letters.join('');

          if (candidate === word) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

describe('createPuzzle', () => {
  it.each(DIFFICULTIES)(
    'creates a filled %s puzzle with the expected dimensions',
    (difficulty) => {
      const puzzle = createPuzzle(difficulty);
      const config = DIFFICULTY_CONFIG[difficulty];

      expect(puzzle.difficulty).toBe(difficulty);
      expect(puzzle.size).toBe(config.size);
      expect(puzzle.words).toHaveLength(config.wordCount);
      expect(new Set(puzzle.words).size).toBe(config.wordCount);
      expect(puzzle.grid).toHaveLength(config.size);

      for (const row of puzzle.grid) {
        expect(row).toHaveLength(config.size);

        for (const letter of row) {
          expect(letter).toMatch(/^[A-Z]$/);
        }
      }

      for (const word of puzzle.words) {
        expect(WORDS).toContain(word);
        expect(word.length).toBeLessThanOrEqual(config.size);
        expect(hasWord(puzzle, word)).toBe(true);
      }
    },
  );

  it('is deterministic when given the same random source', () => {
    const first = createPuzzle('normal', {
      random: createSeededRandom(42),
    });
    const second = createPuzzle('normal', {
      random: createSeededRandom(42),
    });

    expect(second).toEqual(first);
  });

  it('uses different word sources when the random source changes', () => {
    const first = createPuzzle('hard', { random: createSeededRandom(1) });
    const second = createPuzzle('hard', { random: createSeededRandom(2) });

    expect(second.words).not.toEqual(first.words);
  });

  it('sorts the words alphabetically', () => {
    const puzzle = createPuzzle('normal', { random: createSeededRandom(7) });

    expect(puzzle.words).toEqual(
      [...puzzle.words].sort((first, second) => {
        return first.localeCompare(second);
      }),
    );
  });

  it('accepts a fixed word list', () => {
    const puzzle = createPuzzle('easy', {
      random: createSeededRandom(3),
      words: ['CAT', 'DOG', 'MAP'],
    });

    expect(puzzle.words).toEqual(['CAT', 'DOG', 'MAP']);

    for (const word of puzzle.words) {
      expect(hasWord(puzzle, word)).toBe(true);
    }
  });

  it('throws when the words cannot be placed', () => {
    expect(() => {
      createPuzzle('easy', { words: ['TOOLONGWORD'] });
    }).toThrow('Unable to generate the easy puzzle.');
  });
});

describe('word pool', () => {
  it('contains only unique uppercase words between three and eight letters', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);

    for (const word of WORDS) {
      expect(word).toMatch(/^[A-Z]{3,8}$/);
    }
  });

  it('has enough words for every difficulty', () => {
    const difficulties: Difficulty[] = ['easy', 'normal', 'hard'];

    for (const difficulty of difficulties) {
      const config = DIFFICULTY_CONFIG[difficulty];
      const candidates = WORDS.filter((word) => {
        return word.length <= config.size;
      });

      expect(candidates.length).toBeGreaterThanOrEqual(config.wordCount);
    }
  });
});
