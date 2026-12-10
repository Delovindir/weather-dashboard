import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import {searchForCity} from './test/helpers/searchForCity.tsx';
import App from './App';
import userEvent from '@testing-library/user-event';

function setup() {
  const { unmount } = render(<App />);
  const user = userEvent.setup();

  return { user, unmount };
}

describe('App', () => {
  it('should display the Weather Dashboard heading', () => {
    render(<App />);
    
    expect(screen.getByRole('heading', { name: /weather dashboard/i })).toBeInTheDocument();
  });

  it('should render the city search input and button', () => {
    render(<App />);
    
    expect(screen.getByRole('textbox', { name: /city/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('should display weather information after searching for a city', async () => {
    const { user } = setup();
    
    await searchForCity(user, 'Prague');

    expect(screen.getByRole('heading', { name: /prague/i })).toBeInTheDocument();
    expect(screen.getByText('18°C')).toBeInTheDocument();
  });

  it('should display an error message when a city is not found', async () => {
    const { user } = setup();
    
    await searchForCity(user, 'Atlantis');

    expect(screen.getByText(/couldn't find weather information/i)).toBeInTheDocument();
  });

  it('should clear previous weather when searching for an unknown city', async () => {
    const { user } = setup();
    
    // Act: Search for Prague
    await searchForCity(user, 'Prague');

    // Assert: Prague's weather is displayed
    expect(screen.getByRole('heading', { name: /prague/i })).toBeInTheDocument();
    expect(screen.getByText('18°C')).toBeInTheDocument();

    // Act: Search for Atlantis
    await searchForCity(user, 'Atlantis');

    // Assert: Error is displayed and Prague's weather is gone
      expect(screen.getByText(/couldn't find weather information/i)).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: /prague/i })).not.toBeInTheDocument();
  });

  it('should clear error when searching for a known city', async () => {
    const { user } = setup();

    // Act: Search for Atlantis
    await searchForCity(user, 'Atlantis');

    // Assert: Atlantis's error is displayed
    expect(screen.getByText(/couldn't find weather information/i)).toBeInTheDocument();

    // Act: Search for Berlin
    await searchForCity(user, 'Berlin');

    // Assert: Berlin's weather is displayed and error is cleared
      expect(screen.queryByText(/couldn't find weather information/i)).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /berlin/i })).toBeInTheDocument();
  });

  it('should add a successfully searched city to the search history', async () => {
    const { user } = setup();

    // Act: Search for Prague
    await searchForCity(user, 'Prague');

    const history = screen.getByRole('region', { name: /search history/i,});

    // Assert: Prague appears in the search history
    expect(within(history).getByText('Prague')).toBeInTheDocument();
  });

  it('should display the most recently searched city first', async () => {
    const { user } = setup();

    // Act: Search for Prague, then Berlin
    await searchForCity(user, 'Prague');
    await searchForCity(user, 'Berlin');

    const history = screen.getByRole('region', { name: /search history/i });

    // Assert: Berlin appears before Prague in the history
    const historyItems = within(history).getAllByRole('listitem');
    expect(historyItems).toHaveLength(2);
    expect(historyItems[0]).toHaveTextContent('Berlin');
    expect(historyItems[1]).toHaveTextContent('Prague');
  });

  it('should move an already searched city to the top without duplicating it', async () => {
   const { user } = setup();

    // Act: Search for Prague, Berlin, then Prague again
    await searchForCity(user, 'Prague');
    await searchForCity(user, 'Berlin');
    await searchForCity(user, 'Prague');

    const history = screen.getByRole('region', { name: /search history/i });

    // Assert: Prague appears first without duplicate entries
    const historyItems = within(history).getAllByRole('listitem');
    expect(historyItems).toHaveLength(2);
    expect(historyItems[0]).toHaveTextContent('Prague');
    expect(historyItems[1]).toHaveTextContent('Berlin');
  });

  it('should not add an unsuccessful search to the search history', async () => {
    const { user } = setup();

    // Act: Search for Prague, then Atlantis
    await searchForCity(user, 'Prague');
    await searchForCity(user, 'Atlantis');

    const history = screen.getByRole('region', { name: /search history/i });

    // Assert: Only Prague remains in the search history
    const historyItems = within(history).getAllByRole('listitem');
    expect(historyItems).toHaveLength(1);
    expect(historyItems[0]).toHaveTextContent('Prague');
    expect(within(history).queryByText('Atlantis')).not.toBeInTheDocument();
  });

  it('should display weather for a city selected from the search history', async () => {
    // Arrange
    const { user } = setup();

    // Act: Search for Prague
    await searchForCity(user, 'Prague');
    // Act: Search for Berlin
    await searchForCity(user, 'Berlin');

    // Assert: Berlin's weather is displayed
    const berlinHeading  = screen.getByRole('heading', { name: /berlin/i });
    expect(berlinHeading ).toBeInTheDocument();

    // Act: Click Prague in the search history
    const history = screen.getByRole('region', { name: /search history/i });
    const pragueItem = within(history).getByRole('button', { name: 'Prague' });
    await user.click(pragueItem);

    // Assert: Prague's weather is displayed
    const pragueHeading = screen.getByRole('heading', { name: /prague/i });
    expect(pragueHeading).toBeInTheDocument();
  });

  it('should move a selected history city to the top of the search history', async () => {
    // Arrange
    const { user } = setup();

    // Act: Search for Prague, then Berlin
    await searchForCity(user, 'Prague');
    await searchForCity(user, 'Berlin');

    const history = screen.getByRole('region', { name: /search history/i });

    // Assert: Berlin is first, Prague is second
    const historyBeforeClick = within(history).getAllByRole('listitem');
    expect(historyBeforeClick[0]).toHaveTextContent('Berlin');
    expect(historyBeforeClick[1]).toHaveTextContent('Prague');

    // Act: Click Prague in the search history
    
    const pragueItem = within(history).getByRole('button', { name: 'Prague' });
    await user.click(pragueItem);

    // Assert: Prague is first, Berlin is second,
    // and there are no duplicate entries
    const historyItems = within(history).getAllByRole('listitem');
    expect(historyItems).toHaveLength(2);
    expect(historyItems[0]).toHaveTextContent('Prague');
    expect(historyItems[1]).toHaveTextContent('Berlin');
  });

  it('should restore search history when the application is remounted', async () => {
    // Arrange
    const { user, unmount } = setup();
    
    // Act
    await searchForCity(user, 'Prague');
    await searchForCity(user, 'Berlin');
    unmount();
    render(<App />) // Remount the application

    // Assert
    const history = screen.getByRole('region', { name: /search history/i });
    const historyItems = within(history).getAllByRole('listitem');
    expect(historyItems).toHaveLength(2);
    expect(historyItems[0]).toHaveTextContent('Berlin');
    expect(historyItems[1]).toHaveTextContent('Prague');
  });

  it('should initialize with empty search history when stored history contains invalid JSON', () => {
    // Arrange
    localStorage.setItem('searchHistory', 'invalid JSON');

    // Act
    render(<App />);

    // Assert
    const history = screen.getByRole('region', { name: /search history/i });
    const historyItems = within(history).queryAllByRole('listitem');
    expect(historyItems).toHaveLength(0);
  });

  it('should initialize with empty search history when stored history is not an array', () => {
    // Arrange
    localStorage.setItem('searchHistory', JSON.stringify({ city: 'Prague' }));

    // Act
    render(<App />);

    // Assert
    const history = screen.getByRole('region', { name: /search history/i });
    const historyItems = within(history).queryAllByRole('listitem');
    expect(historyItems).toHaveLength(0);
  });

  it('should initialize with empty search history when stored history contains non-string values', () => {
    // Arrange
    localStorage.setItem('searchHistory', JSON.stringify(['Prague', 42, 'Berlin']));

    // Act
    render(<App />);

    // Assert
    const history = screen.getByRole('region', { name: /search history/i });
    const historyItems = within(history).queryAllByRole('listitem');
    expect(historyItems).toHaveLength(0);
  });

  it('should initialize with empty search history when stored history contains unsupported cities', () => {
    // Arrange
    localStorage.setItem('searchHistory', JSON.stringify(['Prague', 'Atlantis', 'Berlin']));

    // Act
    render(<App />);

    // Assert
    const history = screen.getByRole('region', { name: /search history/i });
    const historyItems = within(history).queryAllByRole('listitem');
    expect(historyItems).toHaveLength(0);
  });
});