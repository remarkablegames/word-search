import { render, screen } from '@testing-library/react';

import { WordList } from '.';

describe('WordList component', () => {
  it('renders every word with an accessible heading', () => {
    render(<WordList foundWords={[]} words={['CAT', 'DOG', 'MAP']} />);

    expect(
      screen.getByRole('heading', { name: 'Words to find' }),
    ).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('CAT')).toBeVisible();
    expect(screen.getByText('DOG')).toBeVisible();
    expect(screen.getByText('MAP')).toBeVisible();
    expect(screen.queryByText('✓')).not.toBeInTheDocument();
  });

  it('strikes through found words and shows a checkmark', () => {
    render(
      <WordList
        foundWords={[
          {
            word: 'DOG',
            cells: [
              { row: 2, col: 1 },
              { row: 2, col: 2 },
              { row: 2, col: 3 },
            ],
          },
        ]}
        words={['CAT', 'DOG', 'MAP']}
      />,
    );

    expect(screen.getByText('DOG')).toHaveClass('line-through');
    expect(screen.getByText('CAT')).not.toHaveClass('line-through');
    expect(screen.getByText('✓')).toBeVisible();
    expect(screen.getByText('DOG').closest('li')).toHaveTextContent(
      /DOG\s+found/,
    );
  });
});
