export type Difficulty = 'easy' | 'normal' | 'hard';

export interface Position {
  row: number;
  col: number;
}

export interface Direction {
  row: number;
  col: number;
}

export interface Puzzle {
  difficulty: Difficulty;
  size: number;
  grid: string[][];
  words: string[];
}

export interface FoundWord {
  word: string;
  cells: Position[];
}

export type GameStatus = 'playing' | 'won';

export interface GameState {
  puzzle: Puzzle;
  puzzleId: number;
  selected: Position[];
  anchor: Position | null;
  foundWords: FoundWord[];
  status: GameStatus;
  message: string;
  startedAt: number;
  completedAt: number | null;
}
