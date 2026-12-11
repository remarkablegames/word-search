import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef, useState } from 'react';
import type { FoundWord, Position, Puzzle } from 'src/types';
import { getSelectionPath } from 'src/utils';
import { deselect, hover, select } from 'websfx';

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
  const [keyboardMode, setKeyboardMode] = useState(false);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [dragPath, setDragPath] = useState<Position[]>([]);
  const suppressClick = useRef(false);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());

  const selectedKeys = new Set(selected.map(getPositionKey));
  const tapAnchor = selected.length === 1 ? selected[0] : null;
  const dragOrigin = tapAnchor ?? dragStart;
  const isDragging = dragStart !== null;
  const hoverPath =
    !isDragging && tapAnchor !== null && hovered !== null
      ? getSelectionPath(tapAnchor, hovered)
      : null;
  const focusPath =
    !isDragging && tapAnchor !== null && keyboardMode
      ? getSelectionPath(tapAnchor, focused)
      : null;
  const previewPath = isDragging ? dragPath : (hoverPath ?? focusPath);
  const anchorKey = dragOrigin ? getPositionKey(dragOrigin) : null;
  const previewKeys = new Set(
    previewPath && previewPath.length > 1
      ? previewPath.map(getPositionKey)
      : [],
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
    setKeyboardMode(true);

    if (event.key === 'Escape') {
      deselect();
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
    setKeyboardMode(false);
    setDragStart(position);
    setDragPath([]);
  }

  function handlePointerOver(position: Position) {
    setKeyboardMode(false);
    setHovered(position);

    if (!dragStart) {
      return;
    }

    const origin = tapAnchor ?? dragStart;
    const path = getSelectionPath(origin, position);
    setDragPath(path && path.length > 1 ? path : []);
  }

  function handlePointerUp() {
    if (dragStart && dragPath.length > 1) {
      const origin = tapAnchor ?? dragStart;
      const end = dragPath[dragPath.length - 1];
      suppressClick.current = true;
      select();
      onSelectWord(origin, end);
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

    if (selectedKeys.has(getPositionKey(position))) {
      deselect();
    } else {
      select();
    }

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
          const isAnchor = key === anchorKey;
          const isPreview = !isSelected && !isAnchor && previewKeys.has(key);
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
            isSelected || isAnchor
              ? 'bg-indigo-600 text-white shadow-sm'
              : isPreview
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
              className={`flex aspect-square cursor-pointer items-center justify-center rounded-md text-sm leading-none font-bold uppercase transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:rounded-lg sm:text-base md:text-lg dark:focus-visible:ring-offset-slate-800 ${colorClasses}`}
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
              onPointerEnter={() => {
                hover();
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
