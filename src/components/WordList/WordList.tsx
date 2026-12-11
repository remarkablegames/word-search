import { useId } from 'react';
import type { FoundWord } from 'src/types';

interface WordListProps {
  words: readonly string[];
  foundWords: readonly FoundWord[];
}

export function WordList({ words, foundWords }: WordListProps) {
  const found = new Set(foundWords.map(({ word }) => word));
  const id = useId();

  return (
    <section aria-labelledby={id}>
      <h2
        className="mb-2 text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        id={id}
      >
        Words to find
      </h2>

      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {words.map((word) => {
          const isFound = found.has(word);

          return (
            <li
              key={word}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-bold tracking-wide uppercase ${
                isFound
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100'
              }`}
            >
              <span
                className={
                  isFound ? 'line-through decoration-2 opacity-70' : undefined
                }
              >
                {word}
              </span>
              {isFound && <span className="sr-only"> found</span>}
              {isFound && (
                <span
                  aria-hidden="true"
                  className="ml-2 text-amber-600 dark:text-amber-300"
                >
                  ✓
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
