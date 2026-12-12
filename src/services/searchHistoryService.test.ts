import { describe, expect, it, vi } from 'vitest';
import { loadSearchHistory, saveSearchHistory } from './searchHistoryService';

describe('searchHistoryService', () => {
  describe('loadSearchHistory', () => {
    // Loading and validation tests
    it('should return the stored search history in the original order', () => {
      // Arrange
      const expectedHistory = ['Berlin', 'Prague', 'Amsterdam'];
      localStorage.setItem('searchHistory', JSON.stringify(expectedHistory));

      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual(expectedHistory);
    });

    it('should return an empty array when stored history contains invalid JSON', () => {
      // Arrange
      localStorage.setItem('searchHistory', 'invalid JSON');

      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual([]);
    });

    it('should return an empty array when stored history is not an array', () => {
      // Arrange
      localStorage.setItem('searchHistory', JSON.stringify({ city: 'Prague' }));

      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual([]);
    });

    it('should return an empty array when stored history contains non-string values', () => {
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

    it('should return an empty array when stored history contains unsupported cities', () => {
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

    it('should return an empty array when no search history is stored', () => {
      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual([]);
    });

    it('should return an empty array when localStorage fails to read the search history', () => {
      // Arrange
      const getItemSpy = vi
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation(() => {
          throw new Error('localStorage failure');
        });

      try {
        // Act & Assert
        expect(loadSearchHistory()).toEqual([]);
      } finally {
        getItemSpy.mockRestore();
      }
    });

    it('should return an empty array when stored history contains duplicate cities', () => {
      // Arrange
      localStorage.setItem(
        'searchHistory',
        JSON.stringify(['Prague', 'Berlin', 'Prague']),
      );

      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual([]);
    });

    it('should return an empty array when stored history contains noncanonical city names', () => {
      // Arrange
      localStorage.setItem(
        'searchHistory',
        JSON.stringify(['Prague', 'berlin', 'Amsterdam']),
      );

      // Act
      const history = loadSearchHistory();

      // Assert
      expect(history).toEqual([]);
    });
  });

  describe('saveSearchHistory', () => {
    it('should save the search history to localStorage', () => {
      // Arrange
      const history = ['Berlin', 'Prague', 'Amsterdam'];

      // Act
      saveSearchHistory(history);
      // Assert
      expect(localStorage.getItem('searchHistory')).toBe(
        JSON.stringify(history),
      );
    });

    it('should not throw when localStorage fails to save the search history', () => {
      // Arrange
      const history = ['Berlin', 'Prague', 'Amsterdam'];
      const setItemSpy = vi
        .spyOn(Storage.prototype, 'setItem')
        .mockImplementation(() => {
          throw new Error('localStorage failure');
        });

      try {
        // Act & Assert
        expect(() => saveSearchHistory(history)).not.toThrow();
      } finally {
        // Restore the original implementation
        setItemSpy.mockRestore();
      }
    });
  });
});
