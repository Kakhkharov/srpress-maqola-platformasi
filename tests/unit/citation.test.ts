import { describe, expect, it } from "vitest";
import {
  formatApa,
  formatBibtex,
  formatMla,
  formatRis,
  splitName,
  type CitationData,
} from "@/lib/citation";

const data: CitationData = {
  title: "Effect of drip irrigation on winter wheat yield",
  authors: ["A. Karimov", "S. Tursunova", "B. Aliyev"],
  year: 2026,
  journal: "Journal of Agrarian Research",
  volume: 2,
  issue: 4,
  pages: "301-309",
  doi: "10.00000/sample.AT-0961",
  url: "http://localhost:3000/en/journal/agrar-tadqiqotlar/AT-0961",
  issn: "0000-0002",
  articleNo: "AT-0961",
};

describe("citation formats", () => {
  it("splits names into family and given", () => {
    expect(splitName("Sh. Rasulov")).toEqual({ family: "Rasulov", given: "Sh." });
  });

  it("APA 7", () => {
    expect(formatApa(data)).toBe(
      "Karimov, A., Tursunova, S., & Aliyev, B. (2026). Effect of drip irrigation on winter wheat yield. Journal of Agrarian Research, 2(4), 301–309. https://doi.org/10.00000/sample.AT-0961",
    );
  });

  it("MLA 9 uses et al. for three or more authors", () => {
    expect(formatMla(data)).toBe(
      "Karimov, A., et al. “Effect of drip irrigation on winter wheat yield.” Journal of Agrarian Research, vol. 2, no. 4, 2026, pp. 301–309, https://doi.org/10.00000/sample.AT-0961.",
    );
  });

  it("BibTeX", () => {
    const bib = formatBibtex(data);
    expect(bib.startsWith("@article{AT-0961,")).toBe(true);
    expect(bib).toContain("author = {Karimov, A. and Tursunova, S. and Aliyev, B.}");
    expect(bib).toContain("pages = {301--309}");
  });

  it("RIS without issue for Online First", () => {
    const ris = formatRis({ ...data, volume: undefined, issue: undefined, pages: undefined });
    expect(ris.split("\r\n")).toEqual([
      "TY  - JOUR",
      "TI  - Effect of drip irrigation on winter wheat yield",
      "AU  - Karimov, A.",
      "AU  - Tursunova, S.",
      "AU  - Aliyev, B.",
      "JO  - Journal of Agrarian Research",
      "PY  - 2026",
      "DO  - 10.00000/sample.AT-0961",
      "SN  - 0000-0002",
      "UR  - http://localhost:3000/en/journal/agrar-tadqiqotlar/AT-0961",
      "ER  -",
    ]);
  });
});
