import { describe, expect, it } from "vitest";
import { checkPdf, crossrefXml, makeDoi, nextArticleNo, splitKeywords } from "@/lib/publishing";

const pdfHead = new TextEncoder().encode("%PDF-1.7");

describe("publishing helpers", () => {
  it("numbers articles after the highest number of the journal", () => {
    expect(nextArticleNo("AT", ["AT-1001", "AT-0961", "BE-2002"])).toBe("AT-1002");
    expect(nextArticleNo("NEW", [])).toBe("NEW-0001");
  });

  it("builds a DOI from the prefix and the article number", () => {
    expect(makeDoi("10.12345", "AT-1002")).toBe("10.12345/at-1002");
  });

  it("accepts only real PDFs within the size limit", () => {
    expect(checkPdf("final.pdf", 1000, pdfHead)).toBeNull();
    expect(checkPdf("final.docx", 1000, pdfHead)).toBe("pdfType");
    expect(checkPdf("final.pdf", 0, pdfHead)).toBe("pdfEmpty");
    expect(checkPdf("final.pdf", 21 * 1024 * 1024, pdfHead)).toBe("pdfSize");
    expect(checkPdf("final.pdf", 1000, new Uint8Array([0x50, 0x4b, 3, 4, 0]))).toBe("pdfContent");
  });

  it("splits keywords and drops duplicates", () => {
    expect(splitKeywords("soil, water; soil\n irrigation ,")).toEqual([
      "soil",
      "water",
      "irrigation",
    ]);
  });

  it("writes an escaped Crossref deposit", () => {
    const xml = crossrefXml({
      batchId: "AT-1002-1",
      timestamp: new Date("2026-12-15T10:00:00Z"),
      depositor: { name: "Site", email: "office@example.com" },
      registrant: "Site",
      journal: {
        title: "Soil & Water",
        shortName: "AT",
        onlineIssn: "1234-567X",
        printIssn: "n/a",
      },
      issue: { volume: 3, number: 2, year: 2026 },
      article: {
        title: "Salinity <and> yield",
        authors: [
          { firstName: "Ali", lastName: "Karimov", first: true },
          { firstName: "Dilnoza", lastName: "Usmonova", first: false },
        ],
        published: new Date("2026-12-15T00:00:00Z"),
        pages: "12-20",
        doi: "10.12345/at-1002",
        url: "http://localhost:3000/en/journal/x/AT-1002",
      },
    });
    expect(xml).toContain("<full_title>Soil &amp; Water</full_title>");
    expect(xml).toContain("<title>Salinity &lt;and&gt; yield</title>");
    expect(xml).toContain('<issn media_type="electronic">1234-567X</issn>');
    expect(xml).not.toContain('media_type="print"');
    expect(xml).toContain('<person_name sequence="first" contributor_role="author">');
    expect(xml).toContain("<first_page>12</first_page><last_page>20</last_page>");
    expect(xml).toContain("<timestamp>20261215100000</timestamp>");
    expect(xml).toContain("<doi>10.12345/at-1002</doi>");
  });
});
