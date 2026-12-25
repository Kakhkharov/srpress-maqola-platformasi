/** Wraps every occurrence of the terms in <mark> (case-insensitive). */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const usable = terms.filter((term) => term.length > 1);
  if (usable.length === 0) return <>{text}</>;
  const escaped = usable
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "giu"));
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="rounded-control bg-highlight text-inherit">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
