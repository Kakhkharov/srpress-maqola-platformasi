# Ma'lumotlar bazasi sxemasi (DATABASE_SCHEMA)

Holat: **nashr modeli yaratildi** (6-bosqich, `prisma/schema.prisma`). Foydalanuvchilar va
yuborish jadvallari keyingi bosqichlarda qo'shiladi.

## Nashr modeli (6-bosqich)

| Jadval | Asosiy maydonlar | Bog'lanish |
| --- | --- | --- |
| Journal | slug, title (uz/en/ru), printIssn, onlineIssn, frequency, description, indexing, ratings | — |
| Volume | number, year | Journal 1—N |
| Issue | number, label, type (regular / special), publishedAt | Volume 1—N |
| Article | articleNo, type, title, abstract, bodyHtml, doi, pages, submittedAt, acceptedAt, onlineAt, views, status | Journal N—1, Issue N—1 (bo'sh bo'lishi mumkin = Online First) |
| ArticleAuthor | order, name, email, isCorresponding | Article 1—N |
| Affiliation | text | ArticleAuthor N—N |
| ArticleFile | kind (pdf / supplementary), storageKey | Article 1—N |
| EditorialMember | name, role, affiliation, country, photo | Journal 1—N |
| Page | slug, locale, title, bodyHtml, seo | (ixtiyoriy) Journal |
| ContactMessage | name, email, message | — |

## Foydalanuvchilar (7-bosqich)

User, Session, VerificationToken, Role, JournalMembership (user + journal + role).

## Yuborish va taqriz (9–13-bosqichlar)

| Jadval | Vazifa |
| --- | --- |
| Submission | Qo'lyozma: jurnal, son turi, tur, sarlavha, annotatsiya, soha, yil, davomiylik, mamlakat, status |
| SubmissionAuthor | Mualliflar ro'yxati |
| SubmissionFile | manuscript / other / table / figure; versiya raqami; `storageKey` yopiq ombordagi joy (`UPLOAD_DIR`), asl nom faqat bazada |
| SubmissionVersion | Qayta ishlangan versiya: raund raqami va muallifning taqrizchilarga javobi (fayllar SubmissionFile da `version = round`) |
| ReviewerApplication | Taqrizchi arizasi (foydalanuvchi + jurnal): daraja, mutaxassislik, CV, holat (PENDING / APPROVED / REJECTED), kim va qachon hal qildi. Tasdiq JournalMembership REVIEWER qo'shadi |
| ReviewAssignment | Taklif (qo'lyozma + taqrizchi + raund): holat (INVITED / ACCEPTED / DECLINED / SUBMITTED / CANCELLED), muddat, rad sababi va taqrizning o'zi: tavsiya, muallifga izoh, maxfiy izoh |
| Decision | Raund qarori (ACCEPTED / REVISION_REQUESTED / REJECTED) va muharrir xati; bir raundda bitta. `Submission.round` joriy raund. `number` = qo'lyozma raqami + `-Q{raund}` (masalan AT-M-26-0001-Q1), muallifga ko'rsatiladi. Har bir rad etish (taqrizdan oldin ham) qaror sifatida yoziladi |
| Submission.previousDecisionId | Ixtiyoriy: muallif shu platformadagi avvalgi rad qarorining raqamini ko'rsatgan bo'lsa (faqat o'zining REJECTED qarori qabul qilinadi). Muharrir uni va sababini ko'radi |
| Notification, EmailTemplate | Xabarnomalar |
| SubmissionNote | Muharrirlarning ichki izohlari (muallif ko'rmaydi) |
| AuditLog | Har bir holat o'zgarishi, muharrir biriktirish, taqriz, nashr va admin harakati (`admin.*`) |

## Admin panel (14-bosqich)

| Jadval / maydon | Vazifasi |
| --- | --- |
| User.blockedAt, User.blockedReason | Administrator bloklagan hisob: sessiyalari o'chiriladi, yangi sessiya yaratilmaydi |
| SiteSetting (key, value Json) | Admin panelda o'zgartiriladigan sozlamalar. Hozir `seo`: tavsif va kalit so'zlar (3 tilda), Google va Yandex tasdiqlash kodlari |

## Qo'lyozma holatlari

`SUBMITTED -> SCREENING -> IN_REVIEW -> DECISION -> ACCEPTED -> PRODUCTION -> PUBLISHED`

Qo'shimcha o'tishlar: `SUBMITTED -> REJECTED` (tahririyat taqrizsiz rad etadi), `SCREENING -> REJECTED`, `DECISION -> REVISION_REQUESTED -> IN_REVIEW`,
`DECISION -> REJECTED`. O'tishlar bitta servisda tekshiriladi va AuditLog ga yoziladi.

## Qoidalar

- Ko'p tilli matnlar JSON maydonda: `{ "uz": "…", "en": "…", "ru": "…" }` (6-bosqichda hal qilindi).
- Qidiruv: `ArticleSearch` jadvali (maqola uchun kichik harfli matn, uch tilda), ilova yangilaydi.
- Qo'shimcha jadvallar: `ArticleSearch`, `Reviewer`, `Department`, `HeroSlide`.
- Barcha jadvallarda `id`, `createdAt`, `updatedAt`. Slug va articleNo unikal.
- O'chirish: nashr etilgan maqolalar o'chirilmaydi, faqat `status` o'zgaradi.
