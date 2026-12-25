import { getTranslations } from "next-intl/server";
import type { EditorialMemberView } from "@/server/content";

/** Initials of a name, for the avatar circle. */
function initials(name: string): string {
  return name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/**
 * Editorial board card (reference "/editorialBoard"): journal name, role, initials avatar,
 * name 16 / 500, position and affiliation 12 px.
 */
export async function MemberCard({ member }: { member: EditorialMemberView }) {
  const t = await getTranslations("People");
  return (
    <article className="flex h-full flex-col items-center rounded-card bg-surface p-(--card-padding) text-center">
      <p className="text-tag text-text-muted">{member.journalTitle}</p>
      <p className="mt-1 text-meta text-text-muted">{t(member.role)}</p>
      <span
        aria-hidden="true"
        className="my-5 flex size-16 items-center justify-center rounded-pill bg-success-bg text-title font-medium text-brand"
      >
        {initials(member.name)}
      </span>
      <h3 className="text-title font-medium text-text">{member.name}</h3>
      <p className="mt-2 text-tag text-text-muted">{member.position}</p>
      <p className="mt-1 text-tag text-text-muted">{member.affiliation}</p>
    </article>
  );
}

export { initials };
