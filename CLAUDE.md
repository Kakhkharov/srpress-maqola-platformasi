# Maqola platforma — instructions for Claude Code

Academic journal publishing platform. Layout, information architecture and workflows are modelled on
https://arccjournals.com/ (reference only). Read `docs/` before doing anything.

## Hard rules

1. **Phase gates.** Work on ONE phase at a time. A phase starts only when the owner writes
   `APPROVED - START PHASE N`. `STOP` = stop and report. `REVISE THE PLAN` = planning mode.
   Phases 1–2 are approved (2026-12-15). The owner also pre-approved the following phases
   ("keyingi bosqichlar uchun ruxsat beraman", 2026-12-15): finish a phase, report, then continue.
2. **Reports in Uzbek.** Every report to the owner, plus `docs/PROGRESS.md` and
   `docs/TESTING_REPORT.md`, is written in Uzbek (Latin script). Code, identifiers and commit
   messages stay in English.
3. **No reference branding or content.** Do not use the name "ARCC", the reference logo, its
   journal titles, article texts, cover images or the MuseoSans font. The site name and logo come
   from `src/config/site.ts` (placeholder name: "Maqola Platforma", placeholder SVG logo). The owner
   will supply the final name and logo later.
4. **No hardcoded content in components.** Phases 3–5 read content through a typed data-access layer
   (`src/server/content/*`) backed by fixture files. Phase 6 replaces fixtures with PostgreSQL.
5. **Design tokens only.** Colours, sizes, spacing and breakpoints come from `src/styles/tokens.css`
   (source of truth: `docs/DESIGN_SYSTEM.md`). No ad-hoc values. Do not redesign.
6. **Never** bypass authentication on the reference, submit its forms, or scrape its content.
7. Every visible interactive element must work. No placeholder links or dead buttons.
8. End each phase with the 12-point quality review, update PROGRESS and TESTING_REPORT, then stop.

## Owner decisions (2026-12-15)

| Topic | Decision |
| --- | --- |
| Run mode | Claude Code on the owner's Windows PC; localhost only for now, no domain |
| Languages | Uzbek, English, Russian (`uz` default, `en`, `ru`) — locale-prefixed routes, next-intl |
| Font | Roboto (free), self-hosted via `next/font`; must include Cyrillic subset |
| Database | Phase 6 (PostgreSQL + Prisma). Not in Phase 1 |
| Demo | At the end of each phase, start the dev server and give the owner the localhost URL |
| Skills | Not yet installed; propose before installing (see docs/PROJECT_PLAN.md) |

## Phase 1 — status

Done from the planning session: this file and the nine documents in `docs/`.

Remaining for Claude Code (in this order):

1. Check prerequisites: `node -v` (>= 20.9), `git --version`. Report if missing.
2. `git init`, add `.gitignore`.
3. Scaffold Next.js (App Router) + TypeScript strict + Tailwind CSS + ESLint, `src/` directory.
   Pitfall: the folder name contains a space and capitals, and the folder is not empty, so
   `create-next-app .` will likely refuse. Scaffold into a temp subfolder with a valid name
   (e.g. `maqola-platforma`), move its contents to the project root, set
   `"name": "maqola-platforma"` in package.json. Use the latest patched stable Next.js.
4. Create `src/styles/tokens.css` from `docs/DESIGN_SYSTEM.md` and wire it into Tailwind.
5. Roboto via `next/font/google` with `latin`, `latin-ext`, `cyrillic` subsets; weights 400, 500, 700.
6. Global styles: page background, base typography, link and focus styles.
7. i18n: next-intl, `src/app/[locale]/`, message files `messages/uz.json`, `en.json`, `ru.json`.
8. `src/config/site.ts` with the placeholder name and logo.
9. Prettier, env validation (zod), Vitest and Playwright with one passing sample test each.
10. Private page `/[locale]/dev/tokens` rendering every token (colours, type scale, buttons, inputs).
11. Run: install, lint, type check, build, unit test, e2e test. Fix until all pass.
12. Start the dev server, give the owner the URL of the token page.
13. Update `docs/PROGRESS.md` and `docs/TESTING_REPORT.md` (Uzbek), then STOP and wait for
    `APPROVED - START PHASE 2`.

Phase 1 excludes: header, footer, any site page, database, authentication.

## Target layout

```
docs/  reference/  messages/  public/  tests/{unit,e2e}
src/app/[locale]/   src/components/{ui,layout,article,journal,forms}
src/config/   src/server/   src/styles/{tokens.css,globals.css}   src/i18n/
```
