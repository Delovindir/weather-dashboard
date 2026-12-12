export const MAX_HISTORY_LENGTH = 5;

export function updateSearchHistory(
  history: readonly string[],
  cityName: string,
): string[] {
  const filteredHistory = history.filter((city) => city !== cityName);

  return [cityName, ...filteredHistory].slice(0, MAX_HISTORY_LENGTH);
}
