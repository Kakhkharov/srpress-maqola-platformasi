import "server-only";
import { headers } from "next/headers";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { routes } from "@/config/navigation";
import { getDb } from "@/server/db";
import type { JournalRole, SiteRole, Viewer } from "@/server/services/permissions";
import { getAuth } from "./index";

export interface SessionUser extends Viewer {
  email: string;
  name: string;
  title: string | null;
  position: string | null;
  firstName: string;
  lastName: string;
  institution: string;
  department: string | null;
  address: string | null;
  postalCode: string | null;
  country: string;
  memberships: { journalId: string; journalSlug: string; role: JournalRole }[];
}

/** The signed-in user with roles, or null. Reads the session cookie (request-time only). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await getDb().user.findUnique({
    where: { id: session.user.id },
    include: { memberships: { include: { journal: { select: { slug: true } } } } },
  });
  // A blocked account counts as signed out (its sessions are also deleted when it is blocked).
  if (!user || user.blockedAt) return null;
  return {
    id: user.id,
    role: user.role as SiteRole,
    email: user.email,
    name: user.name,
    title: user.title,
    position: user.position,
    firstName: user.firstName,
    lastName: user.lastName,
    institution: user.institution,
    department: user.department,
    address: user.address,
    postalCode: user.postalCode,
    country: user.country,
    memberships: user.memberships.map((membership) => ({
      journalId: membership.journalId,
      journalSlug: membership.journal.slug,
      role: membership.role,
    })),
  };
}

/** Sends signed-out visitors to the login page, then back to `next`. */
export async function requireUser(locale: Locale, next: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect({ href: { pathname: routes.login, query: { next } }, locale });
  }
  return user!;
}
