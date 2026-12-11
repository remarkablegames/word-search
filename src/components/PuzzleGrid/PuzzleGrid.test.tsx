import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FoundWord, Position, Puzzle } from 'src/types';

import { PuzzleGrid } from '.';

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

interface RenderGridOptions {
  foundWords?: FoundWord[];
  selected?: Position[];
  onSelectCell?: (position: Position) => void;
  onSelectWord?: (start: Position, end: Position) => void;
  onClearSelection?: () => void;
}

function renderGrid(options: RenderGridOptions = {}) {
  const {
    foundWords = [],
    selected = [],
    onSelectCell = vi.fn(),
    onSelectWord = vi.fn(),
    onClearSelection = vi.fn(),
  } = options;

  const view = render(
    <PuzzleGrid
      foundWords={foundWords}
      onClearSelection={onClearSelection}
      onSelectCell={onSelectCell}
      onSelectWord={onSelectWord}
      puzzle={puzzle}
      selected={selected}
    />,
  );

  return { ...view, onSelectCell, onSelectWord, onClearSelection };
}

function getCell(label: string) {
  return screen.getByRole('button', { name: label });
}

describe('PuzzleGrid component', () => {
  it('renders a button for every cell', () => {
    renderGrid();

    expect(
      screen.getByRole('group', { name: 'Word search puzzle' }),
    ).toBeVisible();
    expect(screen.getAllByRole('button')).toHaveLength(25);
    expect(getCell('Row 1, column 1: C')).toBeVisible();
    expect(getCell('Row 5, column 5: J')).toBeVisible();
  });

  it('selects a cell when it is clicked', async () => {
    const user = userEvent.setup();
    const { onSelectCell } = renderGrid();

    await user.click(getCell('Row 3, column 1: M'));

    expect(onSelectCell).toHaveBeenCalledWith({ row: 2, col: 0 });
  });

  it('clears the selection when the active cell is clicked again', () => {
    const { onSelectCell } = renderGrid({ selected: [{ row: 0, col: 0 }] });

    fireEvent.click(getCell('Row 1, column 1: C, selected'));

    expect(onSelectCell).toHaveBeenCalledWith({ row: 0, col: 0 });
  });

  it('marks selected and found cells for assistive technology', () => {
    renderGrid({
      selected: [{ row: 1, col: 1 }],
      foundWords: [
        {
          word: 'DOG',
          cells: [
            { row: 2, col: 1 },
            { row: 2, col: 2 },
            { row: 2, col: 3 },
          ],
        },
      ],
    });

    expect(getCell('Row 2, column 2: U, selected')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(getCell('Row 3, column 2: D, found')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(getCell('Row 3, column 3: O, found')).toBeVisible();
  });

  it('can mark a cell as both found and selected', () => {
    renderGrid({
      selected: [{ row: 0, col: 0 }],
      foundWords: [
        {
          word: 'CAT',
          cells: [
            { row: 0, col: 0 },
            { row: 0, col: 1 },
            { row: 0, col: 2 },
          ],
        },
      ],
    });

    expect(getCell('Row 1, column 1: C, found, selected')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('moves focus with the arrow keys and wraps at the edges', async () => {
    const user = userEvent.setup();
    const { onClearSelection, onSelectCell } = renderGrid();

    await user.tab();
    expect(getCell('Row 1, column 1: C')).toHaveFocus();
    expect(getCell('Row 1, column 1: C')).toHaveAttribute('tabindex', '0');
    expect(getCell('Row 1, column 2: A')).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{ArrowRight}');
    expect(getCell('Row 1, column 2: A')).toHaveFocus();
    expect(getCell('Row 1, column 2: A')).toHaveAttribute('tabindex', '0');

    await user.keyboard('{ArrowDown}{ArrowLeft}');
    expect(getCell('Row 2, column 1: S')).toHaveFocus();

    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowLeft}');
    expect(getCell('Row 1, column 1: C')).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClearSelection).toHaveBeenCalledTimes(1);

    await user.keyboard('{Enter}');
    expect(onSelectCell).toHaveBeenCalledWith({ row: 0, col: 0 });
  });

  it('selects a cell with the space key', async () => {
    const user = userEvent.setup();
    const { onSelectCell } = renderGrid();

    await user.tab();
    await user.keyboard(' ');

    expect(onSelectCell).toHaveBeenCalledWith({ row: 0, col: 0 });
  });

  it('previews and completes a word by dragging', () => {
    const { onSelectCell, onSelectWord } = renderGrid();
    const c = getCell('Row 1, column 1: C');
    const a = getCell('Row 1, column 2: A');
    const t = getCell('Row 1, column 3: T');

    fireEvent.pointerDown(c, { button: 0 });
    fireEvent.pointerOver(a);

    expect(c).toHaveClass('bg-indigo-600');
    expect(a).toHaveClass('bg-indigo-200');
    expect(c).toHaveAttribute('aria-pressed', 'false');
    expect(a).toHaveAttribute('aria-pressed', 'false');

    fireEvent.pointerOver(t);
    fireEvent.pointerUp(t);

    expect(onSelectWord).toHaveBeenCalledWith(
      { row: 0, col: 0 },
      { row: 0, col: 2 },
    );
    expect(onSelectCell).not.toHaveBeenCalled();

    fireEvent.click(t);
    expect(onSelectCell).not.toHaveBeenCalled();

    fireEvent.pointerDown(c, { button: 0 });
    fireEvent.pointerUp(c);
    fireEvent.click(c);
    expect(onSelectCell).toHaveBeenCalledWith({ row: 0, col: 0 });
  });

  it('previews a horizontal hover chain from the selected letter', () => {
    renderGrid({ selected: [{ row: 0, col: 0 }] });

    const c = getCell('Row 1, column 1: C, selected');
    const a = getCell('Row 1, column 2: A');
    const t = getCell('Row 1, column 3: T');

    fireEvent.pointerOver(a);

    expect(c).toHaveClass('bg-indigo-600');
    expect(a).toHaveClass('bg-indigo-200');
    expect(a).toHaveAttribute('aria-pressed', 'false');
    expect(t).not.toHaveClass('bg-indigo-200');

    fireEvent.pointerOver(t);

    expect(a).toHaveClass('bg-indigo-200');
    expect(t).toHaveClass('bg-indigo-200');
    expect(t).toHaveAttribute('aria-pressed', 'false');

    fireEvent.pointerOver(c);

    expect(a).not.toHaveClass('bg-indigo-200');
    expect(t).not.toHaveClass('bg-indigo-200');

    fireEvent.pointerOver(t);
    fireEvent.pointerOver(getCell('Row 4, column 2: Z'));

    expect(t).not.toHaveClass('bg-indigo-200');

    fireEvent.pointerLeave(
      screen.getByRole('group', { name: 'Word search puzzle' }),
    );

    expect(a).not.toHaveClass('bg-indigo-200');
    expect(t).not.toHaveClass('bg-indigo-200');
  });

  it('previews vertical and diagonal hover chains', () => {
    const { unmount } = renderGrid({ selected: [{ row: 0, col: 0 }] });

    fireEvent.pointerOver(getCell('Row 2, column 1: S'));

    expect(getCell('Row 2, column 1: S')).toHaveClass('bg-indigo-200');

    fireEvent.pointerOver(getCell('Row 4, column 4: L'));

    expect(getCell('Row 2, column 2: U')).toHaveClass('bg-indigo-200');
    expect(getCell('Row 3, column 3: O')).toHaveClass('bg-indigo-200');
    expect(getCell('Row 4, column 4: L')).toHaveClass('bg-indigo-200');

    unmount();
  });

  it('previews a keyboard chain from the selected letter', async () => {
    const user = userEvent.setup();
    const { onSelectCell } = renderGrid({ selected: [{ row: 0, col: 0 }] });

    await user.tab();

    expect(getCell('Row 1, column 1: C, selected')).toHaveFocus();

    await user.keyboard('{ArrowRight}');

    expect(getCell('Row 1, column 2: A')).toHaveFocus();
    expect(getCell('Row 1, column 2: A')).toHaveClass('bg-indigo-200');
    expect(getCell('Row 1, column 1: C, selected')).toHaveClass(
      'bg-indigo-600',
    );

    await user.keyboard('{ArrowRight}');

    expect(getCell('Row 1, column 2: A')).toHaveClass('bg-indigo-200');
    expect(getCell('Row 1, column 3: T')).toHaveClass('bg-indigo-200');

    await user.keyboard('{ArrowDown}');

    expect(getCell('Row 1, column 2: A')).not.toHaveClass('bg-indigo-200');
    expect(getCell('Row 1, column 3: T')).not.toHaveClass('bg-indigo-200');
    expect(getCell('Row 2, column 3: V')).toHaveFocus();

    await user.keyboard('{Enter}');

    expect(onSelectCell).toHaveBeenCalledWith({ row: 1, col: 2 });
  });

  it('drags from the selected letter when one is active', () => {
    const { onSelectCell, onSelectWord } = renderGrid({
      selected: [{ row: 0, col: 0 }],
    });

    fireEvent.pointerDown(getCell('Row 1, column 3: T'), { button: 0 });
    fireEvent.pointerOver(getCell('Row 2, column 2: U'));

    expect(getCell('Row 1, column 1: C, selected')).toHaveClass(
      'bg-indigo-600',
    );
    expect(getCell('Row 1, column 3: T')).not.toHaveClass('bg-indigo-600');
    expect(getCell('Row 2, column 2: U')).toHaveClass('bg-indigo-200');

    fireEvent.pointerOver(getCell('Row 3, column 3: O'));
    fireEvent.pointerUp(getCell('Row 3, column 3: O'));

    expect(onSelectWord).toHaveBeenCalledWith(
      { row: 0, col: 0 },
      { row: 2, col: 2 },
    );
    expect(onSelectCell).not.toHaveBeenCalled();
  });

  it('ignores a drag that does not form a straight line', () => {
    const { onSelectWord } = renderGrid();

    fireEvent.pointerDown(getCell('Row 1, column 1: C'), { button: 0 });
    fireEvent.pointerOver(getCell('Row 4, column 2: Z'));
    fireEvent.pointerUp(getCell('Row 4, column 2: Z'));

    expect(onSelectWord).not.toHaveBeenCalled();
  });

  it('ignores drags that start and end on the same cell', () => {
    const { onSelectWord } = renderGrid();
    const c = getCell('Row 1, column 1: C');

    fireEvent.pointerDown(c, { button: 0 });
    fireEvent.pointerOver(c);
    fireEvent.pointerUp(c);

    expect(onSelectWord).not.toHaveBeenCalled();
  });

  it('ignores drags with a button other than the primary one', () => {
    const { onSelectWord } = renderGrid();

    fireEvent.pointerDown(getCell('Row 1, column 1: C'), { button: 2 });
    fireEvent.pointerOver(getCell('Row 1, column 3: T'));
    fireEvent.pointerUp(getCell('Row 1, column 3: T'));

    expect(onSelectWord).not.toHaveBeenCalled();
  });

  it('cancels a drag when the pointer leaves the grid', () => {
    const { onSelectWord } = renderGrid();

    fireEvent.pointerDown(getCell('Row 1, column 1: C'), { button: 0 });
    fireEvent.pointerOver(getCell('Row 1, column 3: T'));
    fireEvent.pointerLeave(
      screen.getByRole('group', { name: 'Word search puzzle' }),
    );
    fireEvent.pointerUp(getCell('Row 1, column 3: T'));

    expect(onSelectWord).not.toHaveBeenCalled();
  });

  it('ignores pointer movement when no drag is active', () => {
    renderGrid();

    fireEvent.pointerOver(getCell('Row 1, column 2: A'));

    expect(getCell('Row 1, column 2: A')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
