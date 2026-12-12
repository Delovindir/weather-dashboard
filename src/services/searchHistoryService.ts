import { getWeatherByCity } from './weatherService';
import { MAX_HISTORY_LENGTH } from '../utils/searchHistory';

const SEARCH_HISTORY_KEY = 'searchHistory';

export function loadSearchHistory(): string[] {
  try {
    const savedHistory = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!savedHistory) {
      return [];
    }
    const parsedHistory: unknown = JSON.parse(savedHistory);

    if (!Array.isArray(parsedHistory)) {
      return [];
    }

    if (parsedHistory.length > MAX_HISTORY_LENGTH) {
      return [];
    }

    if (
      !parsedHistory.every(
        (item) =>
          typeof item === 'string' && getWeatherByCity(item)?.cityName === item,
      )
    ) {
      return [];
    }

    if (new Set(parsedHistory).size !== parsedHistory.length) {
      return [];
    }

    return parsedHistory;
  } catch {
    return [];
  }
}

export function saveSearchHistory(history: readonly string[]): void {
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Ignore localStorage errors
  }
}
