/**
 * Citation formats for an article: APA 7, MLA 9, BibTeX and RIS. Pure functions, no locale
 * (citations are written in the article's own metadata).
 */
export interface CitationData {
  title: string;
  /** Names as "A. Karimov" (initials first, family name last). */
  authors: string[];
  year: number;
  journal: string;
  volume?: number;
  issue?: number;
  pages?: string;
  doi: string;
  url: string;
  issn?: string;
  articleNo: string;
}

export type CitationFormat = "apa" | "mla" | "bibtex" | "ris";

export function splitName(name: string): { family: string; given: string } {
  const parts = name.trim().split(/\s+/);
  const family = parts.pop() ?? "";
  return { family, given: parts.join(" ") };
}

const doiUrl = (doi: string) => `https://doi.org/${doi}`;
const dashPages = (pages?: string) => pages?.replace("-", "–");

export function formatApa(data: CitationData): string {
  const names = data.authors.map((author) => {
    const { family, given } = splitName(author);
    return given ? `${family}, ${given}` : family;
  });
  const authors =
    names.length <= 1
      ? (names[0] ?? "")
      : `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
  const volume = data.volume ? `, ${data.volume}${data.issue ? `(${data.issue})` : ""}` : "";
  const pages = data.pages ? `, ${dashPages(data.pages)}` : "";
  return `${authors} (${data.year}). ${data.title}. ${data.journal}${volume}${pages}. ${doiUrl(data.doi)}`;
}

export function formatMla(data: CitationData): string {
  const [first, ...rest] = data.authors;
  const lead = first ? splitName(first) : { family: "", given: "" };
  const leadName = lead.given ? `${lead.family}, ${lead.given}` : lead.family;
  const authors =
    rest.length === 0
      ? leadName
      : rest.length === 1
        ? `${leadName}, and ${rest[0]}`
        : `${leadName}, et al`;
  const parts = [
    data.volume ? `vol. ${data.volume}` : null,
    data.issue ? `no. ${data.issue}` : null,
    String(data.year),
    data.pages ? `pp. ${dashPages(data.pages)}` : null,
    doiUrl(data.doi),
  ].filter(Boolean);
  return `${authors}. “${data.title}.” ${data.journal}, ${parts.join(", ")}.`;
}

/** BibTeX special characters escaped; key is the article number. */
export function formatBibtex(data: CitationData): string {
  const escape = (value: string) => value.replace(/([{}&%$#_])/g, "\\$1");
  const fields: [string, string | number | undefined][] = [
    ["title", escape(data.title)],
    [
      "author",
      data.authors
        .map((author) => {
          const { family, given } = splitName(author);
          return given ? `${family}, ${given}` : family;
        })
        .join(" and "),
    ],
    ["journal", escape(data.journal)],
    ["year", data.year],
    ["volume", data.volume],
    ["number", data.issue],
    ["pages", data.pages?.replace("-", "--")],
    ["doi", data.doi],
    ["issn", data.issn],
    ["url", data.url],
  ];
  const body = fields
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => `  ${key} = {${value}}`)
    .join(",\n");
  return `@article{${data.articleNo.replace(/[^A-Za-z0-9-]/g, "")},\n${body}\n}`;
}

export function formatRis(data: CitationData): string {
  const [start, end] = data.pages?.split("-") ?? [];
  const lines: [string, string | number | undefined][] = [
    ["TY", "JOUR"],
    ["TI", data.title],
    ...data.authors.map((author): [string, string] => {
      const { family, given } = splitName(author);
      return ["AU", given ? `${family}, ${given}` : family];
    }),
    ["JO", data.journal],
    ["PY", data.year],
    ["VL", data.volume],
    ["IS", data.issue],
    ["SP", start],
    ["EP", end],
    ["DO", data.doi],
    ["SN", data.issn],
    ["UR", data.url],
    ["ER", ""],
  ];
  return lines
    .filter(([key, value]) => key === "ER" || (value !== undefined && value !== ""))
    .map(([key, value]) => `${key}  - ${value}`.trimEnd())
    .join("\r\n");
}

export function formatCitation(format: CitationFormat, data: CitationData): string {
  switch (format) {
    case "apa":
      return formatApa(data);
    case "mla":
      return formatMla(data);
    case "bibtex":
      return formatBibtex(data);
    case "ris":
      return formatRis(data);
  }
}
