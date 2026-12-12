import { useEffect } from 'react';
import { PuzzleGrid } from 'src/components/PuzzleGrid';
import { WinPanel } from 'src/components/WinPanel';
import { WordList } from 'src/components/WordList';
import { DIFFICULTIES, DIFFICULTY_CONFIG } from 'src/config';
import { useWordSearchGame } from 'src/hooks';
import {
  cancel,
  deselect,
  hover,
  notification,
  reaction,
  success,
} from 'websfx';

export function Game() {
  const game = useWordSearchGame();
  const totalWords = game.puzzle.words.length;
  const foundCount = game.foundWords.length;
  const progress = (foundCount / totalWords) * 100;

  useEffect(() => {
    if (game.status === 'won') {
      success();
    }
  }, [game.status]);

  useEffect(() => {
    if (game.foundWords.length > 0) {
      notification();
    }
  }, [game.foundWords.length]);

  useEffect(() => {
    if (
      game.message === 'No word found. Try again.' ||
      game.message === 'Words must run in a straight line.' ||
      game.message.endsWith('is already found.')
    ) {
      cancel();
    }
  }, [game.anchor, game.message]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6 sm:py-10">
      <header className="mb-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          <span aria-hidden="true">🔎 </span>Word Search
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
          Find every hidden word in the grid.
        </p>
      </header>

      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xl sm:p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span
              className="hidden text-sm font-medium text-slate-500 sm:inline dark:text-slate-400"
              id="difficulty-label"
            >
              Difficulty
            </span>
            <div
              aria-labelledby="difficulty-label"
              className="flex gap-1 rounded-full bg-slate-100 p-1 dark:bg-slate-700"
              role="group"
            >
              {DIFFICULTIES.map((difficulty) => {
                const isActive = game.puzzle.difficulty === difficulty;

                return (
                  <button
                    key={difficulty}
                    aria-pressed={isActive}
                    className={`cursor-pointer rounded-full px-2.5 py-1.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none sm:px-3 ${
                      isActive
                        ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                    onClick={() => {
                      if (isActive) {
                        deselect();
                        return;
                      }

                      reaction();
                      game.setDifficulty(difficulty);
                    }}
                    onPointerEnter={() => {
                      hover();
                    }}
                    type="button"
                  >
                    {DIFFICULTY_CONFIG[difficulty].label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            aria-label="New puzzle"
            className="cursor-pointer rounded-full border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:px-4 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 dark:focus-visible:ring-offset-slate-800"
            onClick={() => {
              reaction();
              game.newPuzzle();
            }}
            onPointerEnter={() => {
              hover();
            }}
            type="button"
          >
            New puzzle
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
          <div>
            <PuzzleGrid
              key={game.puzzleId}
              foundWords={game.foundWords}
              onClearSelection={game.clearSelection}
              onSelectCell={game.selectCell}
              onSelectWord={game.selectWord}
              puzzle={game.puzzle}
              selected={game.selected}
            />
            <p
              className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400"
              id="puzzle-instructions"
            >
              Select the first and last letter of a word. Words can run across,
              down, or diagonally.
            </p>
          </div>

          <aside className="flex flex-col gap-4">
            <div className="order-2 lg:order-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Progress
                </h2>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {foundCount} of {totalWords} found
                </p>
              </div>
              <div
                aria-label="Words found"
                aria-valuemax={totalWords}
                aria-valuemin={0}
                aria-valuenow={foundCount}
                aria-valuetext={`${String(foundCount)} of ${String(totalWords)} words found`}
                className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                role="progressbar"
              >
                <div
                  className="h-full rounded-full bg-amber-500 transition-[width] duration-300"
                  style={{ width: `${String(progress)}%` }}
                />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <WordList
                foundWords={game.foundWords}
                words={game.puzzle.words}
              />
            </div>

            {game.status === 'won' && (
              <div className="order-3">
                <WinPanel
                  elapsedMs={game.elapsedMs}
                  onPlayAgain={game.newPuzzle}
                  wordCount={totalWords}
                />
              </div>
            )}
          </aside>
        </div>
      </div>

      <p aria-atomic="true" aria-live="polite" className="sr-only">
        {game.message}
      </p>
    </main>
  );
}
