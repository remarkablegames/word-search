import { render, screen } from '@testing-library/react';
import type { Puzzle } from 'src/types';
import { createPuzzle } from 'src/utils';

import { App } from '.';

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

describe('App component', () => {
  it('renders the word search game', () => {
    mockCreatePuzzle.mockReturnValue(puzzle);

    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /word search/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('group', { name: 'Word search puzzle' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Words to find' }),
    ).toBeVisible();
  });
});
