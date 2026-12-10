import { describe, expect, it } from 'vitest';
import { loadSearchHistory } from './searchHistoryService';

describe('searchHistoryService', () => {
  it('should initialize with empty search history when stored history contains invalid JSON', () => {
    // Arrange
    localStorage.setItem('searchHistory', 'invalid JSON');

    // Act
    const history = loadSearchHistory();

    // Assert
    expect(history).toEqual([]);
  });

  it('should initialize with empty search history when stored history is not an array', () => {
    // Arrange
    localStorage.setItem('searchHistory', JSON.stringify({ city: 'Prague' }));

    // Act
    const history = loadSearchHistory();

    // Assert
    expect(history).toEqual([]);
  });

  it('should initialize with empty search history when stored history contains non-string values', () => {
    // Arrange
    localStorage.setItem(
      'searchHistory',
      JSON.stringify(['Prague', 42, 'Berlin']),
    );

    // Act
    const history = loadSearchHistory();

    // Assert
    expect(history).toEqual([]);
  });

  it('should initialize with empty search history when stored history contains unsupported cities', () => {
    // Arrange
    localStorage.setItem(
      'searchHistory',
      JSON.stringify(['Prague', 'Atlantis', 'Berlin']),
    );

    // Act
    const history = loadSearchHistory();

    // Assert
    expect(history).toEqual([]);
  });
});
