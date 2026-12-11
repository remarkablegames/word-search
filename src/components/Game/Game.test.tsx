import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Puzzle } from 'src/types';
import { createPuzzle } from 'src/utils';

import { Game } from '.';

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

let now = 0;

beforeEach(() => {
  now = 0;
  mockCreatePuzzle.mockReset();
  mockCreatePuzzle.mockImplementation((difficulty) => {
    return { ...puzzle, difficulty };
  });
  vi.spyOn(Date, 'now').mockImplementation(() => now);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderGame() {
  render(<Game />);
}

function getCell(label: string) {
  return screen.getByRole('button', { name: label });
}

async function selectCells(start: string, end: string) {
  const user = userEvent.setup();

  await user.click(getCell(start));
  await user.click(getCell(end));
}

describe('Game component', () => {
  it('renders the board, word list, and controls', () => {
    renderGame();

    expect(
      screen.getByRole('heading', { level: 1, name: /word search/i }),
    ).toBeVisible();
    expect(
      screen.getByText('Find every hidden word in the grid.'),
    ).toBeVisible();

    const grid = screen.getByRole('group', { name: 'Word search puzzle' });
    expect(within(grid).getAllByRole('button')).toHaveLength(25);

    expect(
      screen.getByRole('heading', { name: 'Words to find' }),
    ).toBeVisible();
    expect(screen.getByText('CAT')).toBeVisible();
    expect(screen.getByText('DOG')).toBeVisible();
    expect(screen.getByText('MAP')).toBeVisible();
    expect(screen.getByText('0 of 3 found')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Words found' }),
    ).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('button', { name: 'Easy' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Normal' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Hard' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(
      screen.queryByRole('heading', { name: 'Puzzle complete!' }),
    ).not.toBeInTheDocument();
    expect(mockCreatePuzzle).toHaveBeenCalledWith('normal');
  });

  it('finds a word by tapping its first and last letter', async () => {
    renderGame();

    await selectCells('Row 1, column 1: C', 'Row 1, column 3: T');

    expect(screen.getByText('Found CAT!')).toBeInTheDocument();
    expect(screen.getByText('CAT')).toHaveClass('line-through');
    expect(screen.getByText('1 of 3 found')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Words found' }),
    ).toHaveAttribute('aria-valuenow', '1');
    expect(
      screen.getByRole('progressbar', { name: 'Words found' }),
    ).toHaveAttribute('aria-valuetext', '1 of 3 words found');
  });

  it('previews a hover chain before the last letter is clicked', async () => {
    renderGame();
    const user = userEvent.setup();

    await user.click(getCell('Row 1, column 1: C'));
    fireEvent.pointerOver(getCell('Row 1, column 3: T'));

    expect(getCell('Row 1, column 2: A')).toHaveClass('bg-indigo-200');
    expect(getCell('Row 1, column 3: T')).toHaveClass('bg-indigo-200');

    await user.click(getCell('Row 1, column 3: T'));

    expect(screen.getByText('Found CAT!')).toBeInTheDocument();
    expect(screen.getByText('CAT')).toHaveClass('line-through');
  });

  it('finds a word by dragging across it', () => {
    renderGame();

    const start = getCell('Row 1, column 1: C');
    const end = getCell('Row 1, column 3: T');

    fireEvent.pointerDown(start, { button: 0 });
    fireEvent.pointerOver(end);
    fireEvent.pointerUp(end);

    expect(screen.getByText('Found CAT!')).toBeInTheDocument();
    expect(screen.getByText('CAT')).toHaveClass('line-through');
  });

  it('announces an invalid selection without progressing', async () => {
    renderGame();

    await selectCells('Row 1, column 1: C', 'Row 4, column 2: Z');

    expect(
      screen.getByText('Words must run in a straight line.'),
    ).toBeInTheDocument();
    expect(screen.getByText('0 of 3 found')).toBeVisible();
  });

  it('completes the puzzle, shows the time, and starts a new game', async () => {
    renderGame();

    await selectCells('Row 1, column 1: C', 'Row 1, column 3: T');
    await selectCells('Row 3, column 2: D', 'Row 3, column 4: G');

    now = 65_000;

    await selectCells('Row 3, column 1: M', 'Row 5, column 1: P');

    expect(
      screen.getByRole('heading', { name: 'Puzzle complete!' }),
    ).toBeVisible();
    expect(screen.getByText('You found all 3 words in 1:05.')).toBeVisible();
    expect(screen.getByText('You found all 3 words!')).toBeInTheDocument();
    expect(screen.getByText('3 of 3 found')).toBeVisible();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Play again' }));

    expect(
      screen.queryByRole('heading', { name: 'Puzzle complete!' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('0 of 3 found')).toBeVisible();
    expect(screen.getByText('CAT')).not.toHaveClass('line-through');
    expect(mockCreatePuzzle).toHaveBeenCalledTimes(2);
    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('normal');
  });

  it('starts a fresh puzzle with the current difficulty', async () => {
    renderGame();
    await selectCells('Row 1, column 1: C', 'Row 1, column 3: T');

    const user = userEvent.setup();
    now = 5000;
    await user.click(screen.getByRole('button', { name: 'New puzzle' }));

    expect(screen.getByText('0 of 3 found')).toBeVisible();
    expect(screen.getByText('CAT')).not.toHaveClass('line-through');
    expect(mockCreatePuzzle).toHaveBeenCalledTimes(2);
    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('normal');
  });

  it('changes difficulty and ignores the active difficulty', async () => {
    renderGame();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Hard' }));

    expect(mockCreatePuzzle).toHaveBeenCalledTimes(2);
    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('hard');
    expect(screen.getByRole('button', { name: 'Hard' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Hard' }));
    expect(mockCreatePuzzle).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Easy' }));

    expect(mockCreatePuzzle).toHaveBeenCalledTimes(3);
    expect(mockCreatePuzzle).toHaveBeenLastCalledWith('easy');
    expect(screen.getByRole('button', { name: 'Easy' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
