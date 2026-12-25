/** Helpers for reading `searchParams` values safely (they can be arrays or missing). */
export type RawParams = Record<string, string | string[] | undefined>;

export function firstParam(params: RawParams, key: string): string {
  const value = params[key];
  return ((Array.isArray(value) ? value[0] : value) ?? "").trim();
}

export function pageParam(params: RawParams): number {
  const page = Number.parseInt(firstParam(params, "page"), 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function enumParam<T extends string>(
  params: RawParams,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const value = firstParam(params, key);
  return (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

/** Builds "?a=1&b=2", leaving out empty values and page 1. */
export function buildQuery(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === "" || (key === "page" && value === 1)) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Page numbers with first / last, neighbours and ellipses: 1 … 4 5 [6] 7 8 … 20. */
export function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  const pages = new Set(
    [1, pageCount, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pageCount),
  );
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((n, index) => {
    const previous = sorted[index - 1];
    if (previous === undefined || n - previous === 1) return [n];
    return n - previous === 2 ? [n - 1, n] : ["gap" as const, n];
  });
}
