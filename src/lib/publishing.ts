/**
 * Publishing helpers (Phase 13): article numbers, DOIs, the final PDF check and the Crossref
 * deposit XML. Pure functions, shared by the production service and the unit tests.
 */
export const MAX_PDF_MB = 20;
export const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

/** Next article number of a journal: "AT" and ["AT-1001", "AT-0961"] -> "AT-1002". */
export function nextArticleNo(shortName: string, existing: string[]): string {
  const prefix = `${shortName}-`;
  const numbers = existing
    .filter((value) => value.startsWith(prefix))
    .map((value) => Number(value.slice(prefix.length)))
    .filter(Number.isInteger);
  const next = numbers.length ? Math.max(...numbers) + 1 : 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}

/** "10.12345" and "AT-1002" -> "10.12345/at-1002". */
export function makeDoi(prefix: string, articleNo: string): string {
  return `${prefix}/${articleNo.toLowerCase()}`;
}

export type PdfProblem = "pdfType" | "pdfSize" | "pdfEmpty" | "pdfContent";

/** A PDF by name, size and its "%PDF-" signature. */
export function checkPdf(name: string, size: number, head: Uint8Array): PdfProblem | null {
  if (!name.toLowerCase().endsWith(".pdf")) return "pdfType";
  if (size === 0) return "pdfEmpty";
  if (size > MAX_PDF_BYTES) return "pdfSize";
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d];
  return signature.every((byte, index) => head[index] === byte) ? null : "pdfContent";
}

/** Splits "a, b; c" into keywords. */
export function splitKeywords(value: string): string[] {
  return [
    ...new Set(
      value
        .split(/[,;\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ].slice(0, 12);
}

const xml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface CrossrefInput {
  batchId: string;
  timestamp: Date;
  depositor: { name: string; email: string };
  registrant: string;
  journal: { title: string; shortName: string; onlineIssn?: string; printIssn?: string };
  issue?: { volume: number; number: number; year: number } | null;
  article: {
    title: string;
    authors: { firstName: string; lastName: string; first: boolean }[];
    published: Date;
    pages?: string | null;
    doi: string;
    url: string;
  };
}

/** A Crossref 5.3.1 deposit for one journal article. */
export function crossrefXml(input: CrossrefInput): string {
  const { article, journal } = input;
  const date = (value: Date) =>
    `<month>${value.getUTCMonth() + 1}</month><day>${value.getUTCDate()}</day><year>${value.getUTCFullYear()}</year>`;
  const issn = (value: string | undefined, type: string) =>
    value && /^\d{4}-\d{3}[\dX]$/.test(value)
      ? `<issn media_type="${type}">${xml(value)}</issn>`
      : "";
  const [first, last] = (article.pages ?? "").split(/[-–]/).map((part) => part.trim());
  const timestamp = input.timestamp.toISOString().replace(/[-:T]/g, "").slice(0, 14);
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<doi_batch version="5.3.1" xmlns="http://www.crossref.org/schema/5.3.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.crossref.org/schema/5.3.1 http://www.crossref.org/schemas/crossref5.3.1.xsd">`,
    `<head><doi_batch_id>${xml(input.batchId)}</doi_batch_id><timestamp>${timestamp}</timestamp>`,
    `<depositor><depositor_name>${xml(input.depositor.name)}</depositor_name><email_address>${xml(input.depositor.email)}</email_address></depositor>`,
    `<registrant>${xml(input.registrant)}</registrant></head>`,
    `<body><journal>`,
    `<journal_metadata language="en"><full_title>${xml(journal.title)}</full_title><abbrev_title>${xml(journal.shortName)}</abbrev_title>${issn(journal.onlineIssn, "electronic")}${issn(journal.printIssn, "print")}</journal_metadata>`,
    input.issue
      ? `<journal_issue><publication_date media_type="online"><year>${input.issue.year}</year></publication_date><journal_volume><volume>${input.issue.volume}</volume></journal_volume><issue>${input.issue.number}</issue></journal_issue>`
      : "",
    `<journal_article publication_type="full_text">`,
    `<titles><title>${xml(article.title)}</title></titles>`,
    `<contributors>${article.authors
      .map(
        (author) =>
          `<person_name sequence="${author.first ? "first" : "additional"}" contributor_role="author"><given_name>${xml(author.firstName)}</given_name><surname>${xml(author.lastName)}</surname></person_name>`,
      )
      .join("")}</contributors>`,
    `<publication_date media_type="online">${date(article.published)}</publication_date>`,
    first
      ? `<pages><first_page>${xml(first)}</first_page>${last ? `<last_page>${xml(last)}</last_page>` : ""}</pages>`
      : "",
    `<doi_data><doi>${xml(article.doi)}</doi><resource>${xml(article.url)}</resource></doi_data>`,
    `</journal_article></journal></body></doi_batch>`,
  ]
    .filter(Boolean)
    .join("\n");
}
