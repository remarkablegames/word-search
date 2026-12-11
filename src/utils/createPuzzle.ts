import { DIFFICULTY_CONFIG } from 'src/config';
import { WORDS } from 'src/data';
import type { Difficulty, Direction, Position, Puzzle } from 'src/types';

const GENERATION_ATTEMPTS = 20;
const EMPTY_CELL = '';
const FILL_LETTERS =
  'EEEEEEEEEEEETTTTTTTTTAAAAAAAAAOOOOOOOOIIIIIIIINNNNNNNSSSSSSHHHHHHRRRRRRDDDDLLLLUUUCCCMMMWWWFFFGGGYYPPBBVKJXQZ';

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function pickWords(
  count: number,
  size: number,
  random: () => number,
): string[] {
  const candidates = WORDS.filter((word) => word.length <= size);
  return shuffle(candidates, random).slice(0, count);
}

function createGrid(size: number): string[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => EMPTY_CELL),
  );
}

function getCandidateStarts(
  size: number,
  wordLength: number,
  direction: Direction,
): Position[] {
  const starts: Position[] = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const endRow = row + direction.row * (wordLength - 1);
      const endCol = col + direction.col * (wordLength - 1);

      if (endRow >= 0 && endRow < size && endCol >= 0 && endCol < size) {
        starts.push({ row, col });
      }
    }
  }

  return starts;
}

function tryPlaceWord(
  grid: string[][],
  word: string,
  size: number,
  directions: readonly Direction[],
  random: () => number,
): boolean {
  const placements = directions.flatMap((direction) =>
    getCandidateStarts(size, word.length, direction).map((start) => ({
      direction,
      start,
    })),
  );

  for (const { direction, start } of shuffle(placements, random)) {
    const fits = Array.from({ length: word.length }, (_, index) => {
      const row = start.row + direction.row * index;
      const col = start.col + direction.col * index;
      const cell = grid[row][col];
      return cell === EMPTY_CELL || cell === word[index];
    }).every(Boolean);

    if (fits) {
      for (let index = 0; index < word.length; index += 1) {
        const row = start.row + direction.row * index;
        const col = start.col + direction.col * index;
        grid[row][col] = word[index];
      }

      return true;
    }
  }

  return false;
}

function fillGrid(grid: string[][], random: () => number): void {
  for (const [rowIndex, row] of grid.entries()) {
    for (const [colIndex, cell] of row.entries()) {
      if (cell === EMPTY_CELL) {
        const letter = FILL_LETTERS[Math.floor(random() * FILL_LETTERS.length)];
        grid[rowIndex][colIndex] = letter;
      }
    }
  }
}

function placeWords(
  words: readonly string[],
  size: number,
  directions: readonly Direction[],
  random: () => number,
): string[][] | null {
  const grid = createGrid(size);
  const sortedWords = [...words].sort((first, second) => {
    return second.length - first.length;
  });

  for (const word of sortedWords) {
    if (!tryPlaceWord(grid, word, size, directions, random)) {
      return null;
    }
  }

  fillGrid(grid, random);

  return grid;
}

export interface CreatePuzzleOptions {
  random?: () => number;
  words?: readonly string[];
}

export function createPuzzle(
  difficulty: Difficulty,
  options: CreatePuzzleOptions = {},
): Puzzle {
  const { random = Math.random, words: fixedWords } = options;
  const config = DIFFICULTY_CONFIG[difficulty];
  const words =
    fixedWords === undefined
      ? pickWords(config.wordCount, config.size, random)
      : [...fixedWords];

  for (let attempt = 0; attempt < GENERATION_ATTEMPTS; attempt += 1) {
    const grid = placeWords(words, config.size, config.directions, random);

    if (grid) {
      return {
        difficulty,
        size: config.size,
        grid,
        words: [...words].sort((first, second) => {
          return first.localeCompare(second);
        }),
      };
    }
  }

  throw new Error(`Unable to generate the ${difficulty} puzzle.`);
}
