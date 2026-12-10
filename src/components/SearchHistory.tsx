type SearchHistoryProps = {
  history: readonly string[];
  onSearch: (cityName: string) => void;
};

export function SearchHistory({ history, onSearch }: SearchHistoryProps) {
  return (
    <section aria-label="Search History">
      <ul>
        {history.map((city) => (
          <li key={city}>
            <button type="button" onClick={() => onSearch(city)}>
              {city}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
