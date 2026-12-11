import { useReducer } from 'react';
import type { Difficulty, GameState, Position, Puzzle } from 'src/types';
import { createPuzzle, getSelectionPath, readSelection } from 'src/utils';

type GameAction =
  | { type: 'selectCell'; position: Position; at: number }
  | { type: 'selectWord'; start: Position; end: Position; at: number }
  | { type: 'clearSelection' }
  | { type: 'newPuzzle'; puzzle: Puzzle; at: number };

function isSamePosition(first: Position, second: Position): boolean {
  return first.row === second.row && first.col === second.col;
}

function reverseWord(word: string): string {
  let reversed = '';

  for (const letter of word) {
    reversed = letter + reversed;
  }

  return reversed;
}

function resolveSelection(
  state: GameState,
  path: Position[],
  at: number,
): GameState {
  const selection = readSelection(state.puzzle.grid, path);
  const reversed = reverseWord(selection);
  const word = state.puzzle.words.find((candidate) => {
    return candidate === selection || candidate === reversed;
  });

  if (!word) {
    return {
      ...state,
      anchor: null,
      selected: [],
      message: 'No word found. Try again.',
    };
  }

  const alreadyFound = state.foundWords.some((found) => found.word === word);

  if (alreadyFound) {
    return {
      ...state,
      anchor: null,
      selected: [],
      message: `${word} is already found.`,
    };
  }

  const foundWords = [...state.foundWords, { word, cells: path }];

  if (foundWords.length === state.puzzle.words.length) {
    return {
      ...state,
      anchor: null,
      selected: [],
      foundWords,
      status: 'won',
      completedAt: at,
      message: `You found all ${String(state.puzzle.words.length)} words!`,
    };
  }

  return {
    ...state,
    anchor: null,
    selected: [],
    foundWords,
    message: `Found ${word}!`,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'selectCell': {
      if (state.status === 'won') {
        return state;
      }

      if (state.anchor === null) {
        return {
          ...state,
          anchor: action.position,
          selected: [action.position],
          message: '',
        };
      }

      if (isSamePosition(state.anchor, action.position)) {
        return {
          ...state,
          anchor: null,
          selected: [],
          message: '',
        };
      }

      const path = getSelectionPath(state.anchor, action.position);

      if (!path) {
        return {
          ...state,
          anchor: action.position,
          selected: [action.position],
          message: 'Words must run in a straight line.',
        };
      }

      return resolveSelection(state, path, action.at);
    }

    case 'selectWord': {
      if (state.status === 'won') {
        return state;
      }

      const path = getSelectionPath(action.start, action.end);

      if (!path || path.length < 2) {
        return state;
      }

      return resolveSelection(state, path, action.at);
    }

    case 'clearSelection':
      return {
        ...state,
        anchor: null,
        selected: [],
        message: '',
      };

    case 'newPuzzle':
      return {
        puzzle: action.puzzle,
        puzzleId: state.puzzleId + 1,
        selected: [],
        anchor: null,
        foundWords: [],
        status: 'playing',
        message: '',
        startedAt: action.at,
        completedAt: null,
      };
  }
}

function createInitialState(): GameState {
  return {
    puzzle: createPuzzle('normal'),
    puzzleId: 0,
    selected: [],
    anchor: null,
    foundWords: [],
    status: 'playing',
    message: '',
    startedAt: Date.now(),
    completedAt: null,
  };
}

export function useWordSearchGame() {
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    createInitialState,
  );

  function selectCell(position: Position) {
    dispatch({ type: 'selectCell', position, at: Date.now() });
  }

  function selectWord(start: Position, end: Position) {
    dispatch({ type: 'selectWord', start, end, at: Date.now() });
  }

  function clearSelection() {
    dispatch({ type: 'clearSelection' });
  }

  function setDifficulty(difficulty: Difficulty) {
    dispatch({
      type: 'newPuzzle',
      puzzle: createPuzzle(difficulty),
      at: Date.now(),
    });
  }

  function newPuzzle() {
    setDifficulty(state.puzzle.difficulty);
  }

  const elapsedMs =
    state.completedAt === null ? 0 : state.completedAt - state.startedAt;

  return {
    ...state,
    elapsedMs,
    selectCell,
    selectWord,
    clearSelection,
    setDifficulty,
    newPuzzle,
  };
}
