import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef, useState } from 'react';
import type { FoundWord, Position, Puzzle } from 'src/types';
import { getSelectionPath } from 'src/utils';

interface PuzzleGridProps {
  puzzle: Puzzle;
  selected: Position[];
  foundWords: FoundWord[];
  onSelectCell: (position: Position) => void;
  onSelectWord: (start: Position, end: Position) => void;
  onClearSelection: () => void;
}

const KEY_MOVES = new Map<string, Position>([
  ['ArrowDown', { row: 1, col: 0 }],
  ['ArrowLeft', { row: 0, col: -1 }],
  ['ArrowRight', { row: 0, col: 1 }],
  ['ArrowUp', { row: -1, col: 0 }],
]);

function getPositionKey({ row, col }: Position): string {
  return `${String(row)}:${String(col)}`;
}

function clamp(value: number, size: number): number {
  return Math.min(Math.max(value, 0), size - 1);
}

export function PuzzleGrid({
  puzzle,
  selected,
  foundWords,
  onSelectCell,
  onSelectWord,
  onClearSelection,
}: PuzzleGridProps) {
  const [focused, setFocused] = useState<Position>({ row: 0, col: 0 });
  const [hovered, setHovered] = useState<Position | null>(null);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [dragPath, setDragPath] = useState<Position[]>([]);
  const suppressClick = useRef(false);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());

  const selectedKeys = new Set(selected.map(getPositionKey));
  const dragKeys = new Set(
    dragPath.length > 1 ? dragPath.map(getPositionKey) : [],
  );
  const tapAnchor = selected.length === 1 ? selected[0] : null;
  const hoverPath =
    dragStart === null && tapAnchor !== null && hovered !== null
      ? getSelectionPath(tapAnchor, hovered)
      : null;
  const hoverKeys = new Set(
    hoverPath && hoverPath.length > 1 ? hoverPath.map(getPositionKey) : [],
  );
  const foundKeys = new Set(
    foundWords.flatMap(({ cells }) => cells.map(getPositionKey)),
  );

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    position: Position,
  ) {
    suppressClick.current = false;
    setHovered(null);

    if (event.key === 'Escape') {
      onClearSelection();
      return;
    }

    const move = KEY_MOVES.get(event.key);

    if (!move) {
      return;
    }

    event.preventDefault();

    const next = {
      row: clamp(position.row + move.row, puzzle.size),
      col: clamp(position.col + move.col, puzzle.size),
    };

    cellRefs.current.get(getPositionKey(next))?.focus();
  }

  function handlePointerDown(
    event: PointerEvent<HTMLButtonElement>,
    position: Position,
  ) {
    if (event.button !== 0) {
      return;
    }

    suppressClick.current = false;
    setDragStart(position);
    setDragPath([]);
  }

  function handlePointerOver(position: Position) {
    setHovered(position);

    if (!dragStart) {
      return;
    }

    const path = getSelectionPath(dragStart, position);
    setDragPath(path && path.length > 1 ? path : []);
  }

  function handlePointerUp() {
    if (dragStart && dragPath.length > 1) {
      const end = dragPath[dragPath.length - 1];
      suppressClick.current = true;
      onSelectWord(dragStart, end);
    }

    setDragStart(null);
    setDragPath([]);
  }

  function handlePointerLeave() {
    setHovered(null);
    setDragStart(null);
    setDragPath([]);
  }

  function handleClick(position: Position) {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }

    setHovered(null);
    onSelectCell(position);
  }

  return (
    <div
      aria-describedby="puzzle-instructions"
      aria-label="Word search puzzle"
      className="grid touch-manipulation gap-0.5 select-none sm:gap-1.5"
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerUp}
      role="group"
      style={{
        gridTemplateColumns: `repeat(${String(puzzle.size)}, minmax(0, 1fr))`,
      }}
    >
      {puzzle.grid.map((row, rowIndex) => {
        return row.map((letter, colIndex) => {
          const position = { row: rowIndex, col: colIndex };
          const key = getPositionKey(position);
          const isFocused =
            focused.row === position.row && focused.col === position.col;
          const isSelected = selectedKeys.has(key);
          const isDragPreview = dragKeys.has(key);
          const isHoverPreview = !isSelected && hoverKeys.has(key);
          const isFound = foundKeys.has(key);
          const labels = [
            `Row ${String(position.row + 1)}, column ${String(
              position.col + 1,
            )}: ${letter}`,
          ];

          if (isFound) {
            labels.push('found');
          }

          if (isSelected) {
            labels.push('selected');
          }

          const colorClasses =
            isSelected || isDragPreview
              ? 'bg-indigo-600 text-white shadow-sm'
              : isHoverPreview
                ? 'bg-indigo-200 text-indigo-950 ring-2 ring-indigo-400 ring-inset dark:bg-indigo-400/30 dark:text-indigo-50 dark:ring-indigo-400'
                : isFound
                  ? 'bg-amber-300 text-amber-950 dark:bg-amber-400 dark:text-amber-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600';

          return (
            <button
              key={key}
              ref={(node) => {
                if (node) {
                  cellRefs.current.set(key, node);
                } else {
                  cellRefs.current.delete(key);
                }
              }}
              aria-label={labels.join(', ')}
              aria-pressed={isSelected}
              className={`flex aspect-square items-center justify-center rounded-md text-sm leading-none font-bold uppercase transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:rounded-lg sm:text-base md:text-lg dark:focus-visible:ring-offset-slate-800 ${colorClasses}`}
              onClick={() => {
                handleClick(position);
              }}
              onFocus={() => {
                setFocused(position);
              }}
              onKeyDown={(event) => {
                handleKeyDown(event, position);
              }}
              onPointerDown={(event) => {
                handlePointerDown(event, position);
              }}
              onPointerOver={() => {
                handlePointerOver(position);
              }}
              tabIndex={isFocused ? 0 : -1}
              type="button"
            >
              {letter}
            </button>
          );
        });
      })}
    </div>
  );
}
