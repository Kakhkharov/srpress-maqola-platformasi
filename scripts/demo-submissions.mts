/**
 * Fills the author dashboard with sample manuscripts in different statuses, so it can be
 * looked at before manuscript submission (Phase 9) and the editorial office (Phase 10) exist.
 *
 *   npm run demo:submissions -- <email>
 *
 * Running it again replaces the earlier samples of that user (titles starting with "Sample:").
 */
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type SubmissionStatus } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error("Usage: npm run demo:submissions -- <email>");
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

interface Sample {
  title: string;
  path: SubmissionStatus[];
  note?: string;
}

const samples: Sample[] = [
  { title: "Sample: Remote estimation of soil moisture in cotton fields", path: [] },
  { title: "Sample: Drip irrigation and water productivity of winter wheat", path: ["SUBMITTED"] },
  {
    title: "Sample: Salinity tolerance of local barley varieties",
    path: ["SUBMITTED", "SCREENING", "IN_REVIEW"],
  },
  {
    title: "Sample: Pollinator diversity in apricot orchards",
    path: ["SUBMITTED", "SCREENING", "IN_REVIEW", "DECISION", "REVISION_REQUESTED"],
    note: "Please add the statistical analysis of the 2025 season and shorten the introduction.",
  },
  {
    title: "Sample: Nitrogen use efficiency in maize under conservation tillage",
    path: ["SUBMITTED", "SCREENING", "IN_REVIEW", "DECISION", "ACCEPTED"],
  },
  {
    title: "Sample: Grain storage losses in smallholder farms",
    path: ["SUBMITTED", "SCREENING", "REJECTED"],
    note: "The topic is outside the scope of the journal.",
  },
];

try {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) throw new Error(`No user with email ${email}. Register on the site first.`);
  const journal = await db.journal.findFirst({ orderBy: { sortOrder: "asc" } });
  if (!journal) throw new Error("No journals. Run npm run db:seed first.");

  await db.submission.deleteMany({
    where: { authorId: user.id, title: { startsWith: "Sample:" } },
  });

  const start = Date.now() - samples.length * 6 * 86_400_000;
  for (const [index, sample] of samples.entries()) {
    let time = start + index * 6 * 86_400_000;
    const at = () => new Date((time += 86_400_000));
    const submission = await db.submission.create({
      data: {
        authorId: user.id,
        journalId: journal.id,
        title: sample.title,
        abstract:
          "Sample abstract. This manuscript was created by the demo command to show the author dashboard.",
        researchArea: "Agronomy",
        country: user.country,
        createdAt: new Date(time),
        authors: {
          create: [
            {
              order: 1,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              institution: user.institution,
              country: user.country,
              isCorresponding: true,
            },
            {
              order: 2,
              firstName: "Sample",
              lastName: "Co-author",
              email: "co-author@example.com",
              institution: "Sample Research Institute",
              country: user.country,
            },
          ],
        },
        files: {
          create: {
            kind: "MANUSCRIPT",
            fileName: "manuscript.docx",
            mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            size: 245_760,
            storageKey: `demo/${index}/manuscript.docx`,
          },
        },
      },
    });

    let from: SubmissionStatus = "DRAFT";
    let manuscriptNo: string | null = null;
    for (const to of sample.path) {
      const when = at();
      const byAuthor = to === "SUBMITTED";
      if (to === "SUBMITTED") {
        const { manuscriptSeq } = await db.journal.update({
          where: { id: journal.id },
          data: { manuscriptSeq: { increment: 1 } },
          select: { manuscriptSeq: true },
        });
        manuscriptNo = `${journal.shortName}-M-${String(when.getFullYear() % 100).padStart(2, "0")}-${String(manuscriptSeq).padStart(4, "0")}`;
      }
      const note = to === sample.path.at(-1) ? sample.note : undefined;
      await db.submission.update({
        where: { id: submission.id },
        data: {
          status: to,
          updatedAt: when,
          ...(to === "SUBMITTED" ? { manuscriptNo, submittedAt: when } : {}),
        },
      });
      await db.submissionEvent.create({
        data: {
          submissionId: submission.id,
          fromStatus: from,
          toStatus: to,
          actorId: byAuthor ? user.id : null,
          note: note ?? null,
          createdAt: when,
        },
      });
      await db.notification.create({
        data: {
          userId: user.id,
          type: "status-changed",
          submissionId: submission.id,
          data: { manuscriptNo, title: sample.title, toStatus: to, ...(note ? { note } : {}) },
          readAt: byAuthor ? when : null,
          createdAt: when,
        },
      });
      from = to;
    }
  }
  console.log(`${user.email}: ${samples.length} sample manuscripts in ${journal.shortName}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
