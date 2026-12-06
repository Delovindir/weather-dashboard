export function SearchHistory({ history }: { history: string[] }) {
  return (
    <section aria-label="Search History">
        <ul>
        {history.map((city) => (
            <li key={city}>{city}</li>
        ))}
        </ul>
    </section>
  );
}