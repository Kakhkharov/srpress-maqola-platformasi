/**
 * Sends the review reminders that are due (see src/server/reviews/reminders.ts).
 *
 *   npm run reviews:remind
 *
 * Run it regularly, for example hourly from Windows Task Scheduler.
 */
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

const { sendReviewReminders } = await import("../src/server/reviews/reminders");
const counts = await sendReviewReminders();
console.log(
  `Reminders: ${counts.reviewReminder} to answer, ${counts.reviewDueSoon} due soon, ${counts.reviewOverdue} overdue`,
);
process.exit(0);
