import { render, screen } from '@testing-library/react';
import { describe, it, vi, expect } from 'vitest';
import { SearchHistory } from './SearchHistory';
import userEvent from '@testing-library/user-event';

describe('SearchHistory', () => {
  it('should not render any city buttons when the history is empty', () => {
    // Arrange
    render(<SearchHistory history={[]} onSearch={vi.fn()} />);

    // Assert
    const buttons = screen.queryAllByRole('button');
    expect(buttons).toHaveLength(0);
  });

  it('should render a button for each city in the provided order', () => {
    // Arrange
    const history = ['Prague', 'Berlin', 'Amsterdam'];
    render(<SearchHistory history={history} onSearch={vi.fn()} />);

    // Assert
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(history.length);
    history.forEach((city, index) => {
      expect(buttons[index]).toHaveAccessibleName(city);
    });
  });

  it('should call onSearch with the selected city name', async () => {
    // Arrange
    const history = ['Prague', 'Berlin', 'Amsterdam'];
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchHistory history={history} onSearch={onSearch} />);

    // Act: Click Berlin
    const berlinButton = screen.getByRole('button', { name: 'Berlin' });
    await user.click(berlinButton);

    // Assert
    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('Berlin');
  });
});
