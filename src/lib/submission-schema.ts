import { z } from "zod";

/**
 * Validation of the manuscript form. A draft needs only a journal and a title; submitting needs
 * every required field (the reference form's fields), at least one complete author block and
 * exactly one corresponding author. Error messages are keys in SubmitForm.errors.
 */
export const issueTypes = ["REGULAR", "SPECIAL"] as const;
export const articleTypes = ["RESEARCH", "REVIEW", "SHORT_COMMUNICATION"] as const;

export const MAX_AUTHORS = 20;
export const TITLE_MIN = 10;
export const TITLE_MAX = 300;
export const ABSTRACT_MIN = 100;
export const ABSTRACT_MAX = 5000;
export const FIRST_RESEARCH_YEAR = 1950;

const text = (max: number) => z.string().trim().max(max, "tooLong").default("");

const authorFields = z.object({
  firstName: text(100),
  lastName: text(100),
  email: text(320).transform((value) => value.toLowerCase()),
  institution: text(300),
  country: text(100),
});

export type AuthorInput = z.input<typeof authorFields>;

const formFields = z.object({
  /** Journal slug. */
  journal: z.string().trim().min(1, "required"),
  issueType: z.enum(issueTypes, "required").default("REGULAR"),
  articleType: z.enum(articleTypes, "required").default("RESEARCH"),
  title: z.string().trim().min(1, "required").max(TITLE_MAX, "tooLong"),
  researchArea: text(200),
  researchYear: text(4),
  researchDuration: text(100),
  abstract: text(ABSTRACT_MAX),
  messageToEditor: text(2000),
  /** Optional: number of an earlier rejection on this platform (Decision.number). */
  previousDecision: text(40).transform((value) => value.toUpperCase().replace(/\s+/g, "")),
  country: text(100),
  authors: z.array(authorFields).max(MAX_AUTHORS, "tooManyAuthors").default([]),
  /** Index of the corresponding author in `authors`. */
  corresponding: z.coerce.number().int().min(0).default(0),
  declaration: z.boolean().default(false),
});

export type SubmissionInput = z.input<typeof formFields>;
export type SubmissionValues = z.output<typeof formFields>;

/** Rules that apply only when the manuscript is submitted. */
function checkComplete(values: SubmissionValues, ctx: z.RefinementCtx) {
  const issue = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  if (values.title.length < TITLE_MIN) issue(["title"], "titleShort");
  if (!values.researchArea) issue(["researchArea"], "required");
  const year = Number(values.researchYear);
  if (!values.researchYear) issue(["researchYear"], "required");
  else if (
    !/^\d{4}$/.test(values.researchYear) ||
    year < FIRST_RESEARCH_YEAR ||
    year > new Date().getFullYear() + 1
  ) {
    issue(["researchYear"], "year");
  }
  if (!values.abstract) issue(["abstract"], "required");
  else if (values.abstract.length < ABSTRACT_MIN) issue(["abstract"], "abstractShort");
  if (!values.country) issue(["country"], "required");
  if (values.authors.length === 0) issue(["authors"], "noAuthors");
  const seen = new Set<string>();
  values.authors.forEach((author, index) => {
    for (const key of ["firstName", "lastName", "email", "institution", "country"] as const) {
      if (!author[key]) issue(["authors", index, key], "required");
    }
    if (author.email) {
      if (!z.email().safeParse(author.email).success) issue(["authors", index, "email"], "email");
      else if (seen.has(author.email)) issue(["authors", index, "email"], "duplicateEmail");
      seen.add(author.email);
    }
  });
  if (values.authors.length > 0 && values.corresponding >= values.authors.length) {
    issue(["corresponding"], "corresponding");
  }
  if (!values.declaration) issue(["declaration"], "declaration");
}

export const draftSchema = formFields;
export const submitSchema = formFields.superRefine(checkComplete);

/** Field errors keyed by dotted path, e.g. "title" or "authors.1.email". */
export function submissionErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "form";
    errors[key] ??= issue.message;
  }
  return errors;
}

/** Reads the form's flat FormData (authors.0.firstName …) into the schema input. */
export function readSubmissionForm(formData: FormData): SubmissionInput {
  const get = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : undefined;
  };
  const authors: AuthorInput[] = [];
  for (const [key, value] of formData.entries()) {
    const match = /^authors\.(\d+)\.(firstName|lastName|email|institution|country)$/.exec(key);
    if (!match || typeof value !== "string") continue;
    const index = Number(match[1]);
    if (index >= MAX_AUTHORS + 1) continue;
    (authors[index] ??= {})[match[2] as keyof AuthorInput] = value;
  }
  return {
    journal: get("journal") ?? "",
    issueType: (get("issueType") || undefined) as SubmissionInput["issueType"],
    articleType: (get("articleType") || undefined) as SubmissionInput["articleType"],
    title: get("title") ?? "",
    researchArea: get("researchArea"),
    researchYear: get("researchYear"),
    researchDuration: get("researchDuration"),
    abstract: get("abstract"),
    messageToEditor: get("messageToEditor"),
    previousDecision: get("previousDecision"),
    country: get("country"),
    authors: authors.filter(Boolean),
    corresponding: get("corresponding") ?? 0,
    declaration: get("declaration") === "on",
  };
}
