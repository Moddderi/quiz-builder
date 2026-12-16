export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function questionCountLabel(count: number) {
  return count === 1 ? "1 question" : `${count} questions`;
}
