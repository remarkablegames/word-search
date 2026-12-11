import { formatTime } from 'src/utils';
import { hover, reaction } from 'websfx';

interface WinPanelProps {
  wordCount: number;
  elapsedMs: number;
  onPlayAgain: () => void;
}

export function WinPanel({ wordCount, elapsedMs, onPlayAgain }: WinPanelProps) {
  return (
    <section
      aria-labelledby="win-title"
      className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-50"
    >
      <p aria-hidden="true" className="text-2xl">
        🎉
      </p>
      <h2 className="mt-1 text-lg font-bold" id="win-title">
        Puzzle complete!
      </h2>
      <p className="mt-1 text-sm">
        You found all {wordCount} words in {formatTime(elapsedMs)}.
      </p>
      <button
        className="mt-3 w-full cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-slate-800"
        onClick={() => {
          reaction();
          onPlayAgain();
        }}
        onPointerEnter={() => {
          hover();
        }}
        type="button"
      >
        Play again
      </button>
    </section>
  );
}
