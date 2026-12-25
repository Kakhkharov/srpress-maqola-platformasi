/**
 * Writes the sample fixtures into a database. Shared by `npm run db:seed` (prisma/seed.ts) and
 * the test database (scripts/test-db.ts). Idempotent: upserts by natural keys.
 */
import type { Prisma, PrismaClient } from "../src/generated/prisma/client";
import {
  toDbArticleType,
  toDbEditorialRole,
  toDbIssueType,
} from "../src/server/content/db-mapping";
import { articleTextFixtures } from "../src/server/content/fixtures/article-texts";
import { articleFixtures } from "../src/server/content/fixtures/articles";
import { heroSlideFixtures } from "../src/server/content/fixtures/home";
import {
  issueFixtures,
  journalFixtures,
  volumeFixtures,
} from "../src/server/content/fixtures/journals";
import { pageFixtures } from "../src/server/content/fixtures/pages";
import {
  departmentFixtures,
  editorialFixtures,
  reviewerFixtures,
} from "../src/server/content/fixtures/people";
import { buildSearchText } from "../src/server/content/search-text";
import type { ArticleAuthor } from "../src/server/content/types";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const json = (value: unknown) => value as Prisma.InputJsonValue;

export async function seedDatabase(db: PrismaClient) {
  const journalIds = new Map<string, string>();
  for (const [index, journal] of journalFixtures.entries()) {
    const data = {
      shortName: journal.shortName,
      title: journal.title,
      shortDescription: journal.shortDescription,
      description: journal.description,
      aimsAndScope: journal.aimsAndScope,
      subjects: journal.subjects,
      frequency: journal.frequency,
      indexing: journal.indexing,
      coverSrc: journal.cover.src,
      coverWidth: journal.cover.width,
      coverHeight: journal.cover.height,
      banner: journal.banner,
      isOpenAccess: journal.isOpenAccess,
      chiefEditorName: journal.chiefEditor.name,
      chiefEditorAffiliation: journal.chiefEditor.affiliation,
      ratings: json(journal.ratings),
      printIssn: journal.printIssn,
      onlineIssn: journal.onlineIssn,
      sortOrder: index,
    };
    const row = await db.journal.upsert({
      where: { slug: journal.slug },
      create: { slug: journal.slug, ...data },
      update: data,
    });
    journalIds.set(journal.slug, row.id);
  }

  const volumeIds = new Map<string, string>();
  for (const volume of volumeFixtures) {
    const journalId = journalIds.get(volume.journalSlug)!;
    const row = await db.volume.upsert({
      where: { journalId_number: { journalId, number: volume.number } },
      create: { journalId, number: volume.number, year: volume.year },
      update: { year: volume.year },
    });
    volumeIds.set(`${volume.journalSlug}/${volume.number}`, row.id);
  }

  const issueIds = new Map<string, string>();
  for (const issue of issueFixtures) {
    const volumeId = volumeIds.get(`${issue.journalSlug}/${issue.volume}`)!;
    const data = {
      type: toDbIssueType(issue.type),
      label: issue.label,
      publishedAt: day(issue.publishedAt),
    };
    const row = await db.issue.upsert({
      where: { volumeId_number: { volumeId, number: issue.number } },
      create: { volumeId, number: issue.number, ...data },
      update: data,
    });
    issueIds.set(`${issue.journalSlug}/${issue.volume}/${issue.number}`, row.id);
  }

  for (const article of articleFixtures) {
    const text = articleTextFixtures.find((item) => item.articleNo === article.articleNo);
    const data = {
      journalId: journalIds.get(article.journalSlug)!,
      issueId: article.issue
        ? issueIds.get(`${article.journalSlug}/${article.issue.volume}/${article.issue.number}`)!
        : null,
      type: toDbArticleType(article.type),
      status: article.issue ? ("PUBLISHED" as const) : ("ONLINE_FIRST" as const),
      title: article.title,
      abstract: text?.abstract,
      keywords: text?.keywords,
      body: text ? json(text.sections) : undefined,
      references: text?.references ?? [],
      doi: article.doi,
      pages: article.pages ?? null,
      submittedAt: text ? day(text.submittedAt) : null,
      acceptedAt: text ? day(text.acceptedAt) : null,
      onlineAt: day(article.onlineAt),
      views: article.views,
    };
    const row = await db.article.upsert({
      where: { articleNo: article.articleNo },
      create: { articleNo: article.articleNo, ...data },
      update: data,
    });

    // Authors, affiliations and files are replaced as a whole.
    await db.articleAuthor.deleteMany({ where: { articleId: row.id } });
    await db.affiliation.deleteMany({ where: { articleId: row.id } });
    await db.articleFile.deleteMany({ where: { articleId: row.id } });
    const affiliationIds: string[] = [];
    if (text) {
      for (const [index] of text.affiliations.en.entries()) {
        const affiliation = await db.affiliation.create({
          data: {
            articleId: row.id,
            order: index + 1,
            text: {
              uz: text.affiliations.uz[index]!,
              en: text.affiliations.en[index]!,
              ru: text.affiliations.ru[index]!,
            },
          },
        });
        affiliationIds.push(affiliation.id);
      }
    }
    const authors: ArticleAuthor[] =
      text?.authors ?? article.authors.map((name) => ({ name, affiliations: [] }));
    for (const [index, author] of authors.entries()) {
      await db.articleAuthor.create({
        data: {
          articleId: row.id,
          order: index + 1,
          name: author.name,
          email: author.email ?? null,
          isCorresponding: Boolean(author.corresponding),
          affiliations: {
            connect: author.affiliations.map((n) => ({ id: affiliationIds[n - 1]! })),
          },
        },
      });
    }
    const search = buildSearchText({
      articleNo: article.articleNo,
      doi: article.doi,
      title: article.title,
      keywords: text?.keywords,
      authors: authors.map((author) => author.name),
      abstract: text?.abstract,
    });
    await db.articleSearch.upsert({
      where: { articleId: row.id },
      create: { articleId: row.id, ...search },
      update: search,
    });
    if (text?.pdf) {
      await db.articleFile.create({
        data: { articleId: row.id, kind: "PDF", storageKey: text.pdf },
      });
    }
  }

  await db.editorialMember.deleteMany();
  await db.editorialMember.createMany({
    data: editorialFixtures.map((member, index) => ({
      journalId: journalIds.get(member.journalSlug)!,
      name: member.name,
      role: toDbEditorialRole(member.role),
      position: member.position,
      affiliation: member.affiliation,
      sortOrder: index,
    })),
  });

  await db.reviewer.deleteMany();
  await db.reviewer.createMany({
    data: reviewerFixtures.map((reviewer, index) => ({
      name: reviewer.name,
      affiliation: reviewer.affiliation,
      country: reviewer.country,
      sortOrder: index,
    })),
  });

  for (const [index, department] of departmentFixtures.entries()) {
    const data = {
      name: department.name,
      description: department.description,
      email: department.email,
      sortOrder: index,
    };
    await db.department.upsert({
      where: { key: department.id },
      create: { key: department.id, ...data },
      update: data,
    });
  }

  for (const page of pageFixtures) {
    const data = {
      title: page.title,
      summary: page.summary,
      banner: page.banner,
      sections: json(page.sections),
    };
    await db.page.upsert({
      where: { slug: page.slug },
      create: { slug: page.slug, ...data },
      update: data,
    });
  }

  for (const [index, slide] of heroSlideFixtures.entries()) {
    const data = {
      title: slide.title,
      text: slide.text,
      image: slide.image,
      primaryLabel: slide.primary.label,
      primaryHref: slide.primary.href,
      secondaryLabel: slide.secondary?.label,
      secondaryHref: slide.secondary?.href ?? null,
      sortOrder: index,
    };
    await db.heroSlide.upsert({
      where: { key: slide.id },
      create: { key: slide.id, ...data },
      update: data,
    });
  }

  const counts = await Promise.all([
    db.journal.count(),
    db.issue.count(),
    db.article.count(),
    db.page.count(),
  ]);
  return `Seeded: ${counts[0]} journals, ${counts[1]} issues, ${counts[2]} articles, ${counts[3]} pages`;
}
