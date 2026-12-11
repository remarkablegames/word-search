import type { Position } from 'src/types';

export function getSelectionPath(
  start: Position,
  end: Position,
): Position[] | null {
  const rowDelta = end.row - start.row;
  const colDelta = end.col - start.col;
  const isStraight =
    rowDelta === 0 ||
    colDelta === 0 ||
    Math.abs(rowDelta) === Math.abs(colDelta);

  if (!isStraight) {
    return null;
  }

  const steps = Math.max(Math.abs(rowDelta), Math.abs(colDelta));
  const rowStep = Math.sign(rowDelta);
  const colStep = Math.sign(colDelta);

  return Array.from({ length: steps + 1 }, (_, index) => ({
    row: start.row + rowStep * index,
    col: start.col + colStep * index,
  }));
}

export function readSelection(
  grid: readonly (readonly string[])[],
  path: readonly Position[],
): string {
  return path.map(({ row, col }) => grid[row][col]).join('');
}
