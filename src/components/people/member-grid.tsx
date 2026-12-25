import type { EditorialMemberView } from "@/server/content";
import { MemberCard } from "./member-card";

export function MemberGrid({
  members,
  columns = 4,
}: {
  members: EditorialMemberView[];
  columns?: 3 | 4;
}) {
  return (
    <ul
      className={`grid grid-cols-1 gap-8 sm:grid-cols-2 ${columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
    >
      {members.map((member) => (
        <li key={`${member.journalSlug}-${member.name}`}>
          <MemberCard member={member} />
        </li>
      ))}
    </ul>
  );
}
