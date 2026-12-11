import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WinPanel } from '.';

describe('WinPanel component', () => {
  it('shows the completion message and calls the replay handler', async () => {
    const user = userEvent.setup();
    const onPlayAgain = vi.fn();

    render(
      <WinPanel elapsedMs={125_000} onPlayAgain={onPlayAgain} wordCount={8} />,
    );

    expect(
      screen.getByRole('heading', { name: 'Puzzle complete!' }),
    ).toBeVisible();
    expect(screen.getByText('You found all 8 words in 2:05.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Play again' }));

    expect(onPlayAgain).toHaveBeenCalledTimes(1);
  });
});
