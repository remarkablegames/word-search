import type { Difficulty, Direction } from 'src/types';

export interface DifficultyConfig {
  label: string;
  size: number;
  wordCount: number;
  directions: Direction[];
}

const ACROSS: Direction = { row: 0, col: 1 };
const DOWN: Direction = { row: 1, col: 0 };

const ALL_DIRECTIONS: Direction[] = [
  { row: -1, col: -1 },
  { row: -1, col: 0 },
  { row: -1, col: 1 },
  { row: 0, col: -1 },
  ACROSS,
  { row: 1, col: -1 },
  DOWN,
  { row: 1, col: 1 },
];

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    size: 8,
    wordCount: 6,
    directions: [ACROSS, DOWN],
  },
  normal: {
    label: 'Normal',
    size: 10,
    wordCount: 8,
    directions: ALL_DIRECTIONS,
  },
  hard: {
    label: 'Hard',
    size: 12,
    wordCount: 10,
    directions: ALL_DIRECTIONS,
  },
};
