import { describe, expect, it } from "vitest";
import { checkWordFile, cleanFileName, MAX_FILE_BYTES } from "@/lib/submission-files";
import {
  draftSchema,
  readSubmissionForm,
  submissionErrors,
  submitSchema,
} from "@/lib/submission-schema";

const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]);
const ole = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

describe("manuscript files", () => {
  it("accepts Word documents whose content matches the extension", () => {
    expect(checkWordFile("paper.docx", 100, zip)).toMatchObject({ ok: true });
    expect(checkWordFile("PAPER.DOC", 100, ole)).toMatchObject({
      ok: true,
      mimeType: "application/msword",
    });
  });

  it("refuses other types, renamed files, empty and oversized files", () => {
    expect(checkWordFile("paper.pdf", 100, zip)).toEqual({ ok: false, problem: "fileType" });
    expect(checkWordFile("paper.docx", 100, ole)).toEqual({ ok: false, problem: "fileContent" });
    expect(checkWordFile("paper.docx", 0, zip)).toEqual({ ok: false, problem: "fileEmpty" });
    expect(checkWordFile("paper.docx", MAX_FILE_BYTES + 1, zip)).toEqual({
      ok: false,
      problem: "fileSize",
    });
  });

  it("keeps only a safe base name", () => {
    expect(cleanFileName("C:\\Users\\me\\paper.docx")).toBe("paper.docx");
    expect(cleanFileName('../../evil"\u0000.docx')).toBe("evil.docx");
    expect(cleanFileName("")).toBe("file");
  });
});

function formData(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

const complete = {
  journal: "agri",
  title: "Deficit irrigation of winter wheat",
  researchArea: "Irrigation",
  researchYear: "2025",
  country: "Uzbekistan",
  abstract: "x".repeat(120),
  "authors.0.firstName": "Ali",
  "authors.0.lastName": "Valiyev",
  "authors.0.email": "ALI@example.org",
  "authors.0.institution": "Institute",
  "authors.0.country": "Uzbekistan",
  corresponding: "0",
  declaration: "on",
};

describe("manuscript form", () => {
  it("reads author blocks and normalises values", () => {
    const input = readSubmissionForm(formData(complete));
    const values = submitSchema.parse(input);
    expect(values.authors).toEqual([
      {
        firstName: "Ali",
        lastName: "Valiyev",
        email: "ali@example.org",
        institution: "Institute",
        country: "Uzbekistan",
      },
    ]);
    expect(values.declaration).toBe(true);
    expect(values.issueType).toBe("REGULAR");
  });

  it("a draft needs only the journal and a title", () => {
    expect(
      draftSchema.safeParse(readSubmissionForm(formData({ journal: "agri", title: "T" }))).success,
    ).toBe(true);
    const missing = draftSchema.safeParse(readSubmissionForm(formData({})));
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(submissionErrors(missing.error)).toMatchObject({
        journal: "required",
        title: "required",
      });
    }
  });

  it("the previous rejection number is optional and normalised", () => {
    const none = draftSchema.parse(readSubmissionForm(formData({ journal: "agri", title: "T" })));
    expect(none.previousDecision).toBe("");
    const quoted = draftSchema.parse(
      readSubmissionForm(
        formData({ journal: "agri", title: "T", previousDecision: " at-m-26-0001 -q1 " }),
      ),
    );
    expect(quoted.previousDecision).toBe("AT-M-26-0001-Q1");
  });

  it("submitting reports every missing or wrong field by its path", () => {
    const result = submitSchema.safeParse(
      readSubmissionForm(
        formData({
          ...complete,
          title: "Short",
          researchYear: "25",
          abstract: "too short",
          "authors.1.email": "ali@example.org",
          declaration: "",
        }),
      ),
    );
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(submissionErrors(result.error)).toMatchObject({
      title: "titleShort",
      researchYear: "year",
      abstract: "abstractShort",
      "authors.1.firstName": "required",
      "authors.1.email": "duplicateEmail",
      declaration: "declaration",
    });
  });
});
