export function SearchHistory({ history }: { history: string[] }) {
  return (
    <section aria-label="Search History">
        <ul>
        {history.map((city, index) => (
            <li key={index}>{city}</li>
        ))}
        </ul>
    </section>
  );
}