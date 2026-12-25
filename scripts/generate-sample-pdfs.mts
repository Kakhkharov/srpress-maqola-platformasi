/**
 * Builds sample PDFs (English text) for articles that have full text in the fixtures.
 * Run: node scripts/generate-sample-pdfs.mts  (Node 24 strips the types).
 */
import { writeFileSync } from "node:fs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { articleTextFixtures } from "../src/server/content/fixtures/article-texts.ts";
import { articleFixtures } from "../src/server/content/fixtures/articles.ts";
import { journalFixtures } from "../src/server/content/fixtures/journals.ts";

const A4 = [595.28, 841.89] as const;
const margin = 56;

for (const text of articleTextFixtures) {
  const article = articleFixtures.find((item) => item.articleNo === text.articleNo)!;
  const journal = journalFixtures.find((item) => item.slug === article.journalSlug)!;
  const doc = await PDFDocument.create();
  doc.setTitle(article.title.en);
  doc.setAuthor(text.authors.map((author) => author.name).join(", "));
  doc.setSubject(journal.title.en);
  doc.setKeywords(text.keywords.en);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([...A4]);
  let y = A4[1] - margin;
  const width = A4[0] - margin * 2;

  const write = (
    value: string,
    size = 10,
    font = regular,
    gap = 4,
    color = rgb(0.16, 0.16, 0.16),
  ) => {
    const words = value.split(" ");
    let line = "";
    const flush = () => {
      if (y < margin) {
        page = doc.addPage([...A4]);
        y = A4[1] - margin;
      }
      page.drawText(line, { x: margin, y, size, font, color });
      y -= size + gap;
      line = "";
    };
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width) {
        flush();
        line = word;
      } else line = next;
    }
    if (line) flush();
  };

  write(`${journal.title.en} - SAMPLE DOCUMENT`, 8, bold, 4, rgb(0.18, 0.49, 0.23));
  write(`DOI: ${article.doi}`, 8);
  y -= 12;
  write(article.title.en, 16, bold, 6);
  y -= 6;
  write(text.authors.map((author) => author.name).join(", "), 10, bold);
  text.affiliations.en.forEach((affiliation, index) => write(`${index + 1} ${affiliation}`, 8));
  y -= 10;
  write("ABSTRACT", 11, bold, 6, rgb(0.71, 0.37, 0.02));
  write(text.abstract.en);
  write(`Keywords: ${text.keywords.en.join(", ")}`, 9);
  for (const section of text.sections) {
    y -= 10;
    write(section.heading.en.toUpperCase(), 11, bold, 6, rgb(0.71, 0.37, 0.02));
    for (const paragraph of section.paragraphs.en) write(paragraph);
  }
  y -= 10;
  write("REFERENCES", 11, bold, 6, rgb(0.71, 0.37, 0.02));
  for (const reference of text.references) write(reference, 9);
  writeFileSync(`public/samples/pdf/${text.articleNo}.pdf`, await doc.save());
  console.log("wrote", text.articleNo);
}
