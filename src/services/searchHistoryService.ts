import { getWeatherByCity } from './weatherService';

const SEARCH_HISTORY_KEY = 'searchHistory';

export function loadSearchHistory(): string[] {
  try {
    const savedHistory = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (savedHistory) {
      const parsedHistory: unknown = JSON.parse(savedHistory);
      if (
        Array.isArray(parsedHistory) &&
        parsedHistory.every(
          (item) =>
            typeof item === 'string' && getWeatherByCity(item) !== undefined,
        )
      ) {
        return parsedHistory;
      }
    }
  } catch {
    return [];
  }
  return [];
}

export function saveSearchHistory(history: string[]): void {
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
}
