# Sayt xaritasi (SITE_MAP)

Manba: arccjournals.com ning ochiq Next.js build manifesti — 94 ta marshrut shabloni (2026-12-15).

Holat belgilari: **T** = tekshirildi (ochib ko'rildi), **R** = faqat ro'yxatda bor (ochilmagan),
**H** = himoyalangan (login kerak, kirilmagan), **L** = bizning loyiha (asl saytda ko'rinmaydi).

Bizda barcha manzillar til prefiksi bilan: `/uz/...`, `/en/...`, `/ru/...`.

## 1. Ierarxiya

Nashriyot -> Jurnal -> Jild (yiliga bitta) -> Son (oddiy yoki maxsus) -> Maqola.
"Online First" maqolalar songa biriktirilguncha to'g'ridan-to'g'ri jurnalga tegishli.

## 2. Ochiq sahifalar

| Sahifa | Manzil | Ota sahifa | Vazifa | Holat |
| --- | --- | --- | --- | --- |
| Bosh sahifa | `/` | — | Hero, jurnallar, maqola holati, Online First, maxsus sonlar, maqolalar | T |
| Barcha jurnallar | `/journals` | Bosh | Jurnallar ro'yxati | T |
| Jurnal | `/journal/{jurnal}` | Jurnallar | ISSN, reytinglar, bosh muharrir, joriy son, tahririyat | T |
| Jild | `/journal/{jurnal}/{jild}` | Jurnal | Jilddagi sonlar | R |
| Son | `/journal/{jurnal}/{jild}/{son}` | Jild | Sondagi maqolalar | T |
| Maqola | `/journal/{jurnal}/{maqolaNo}` | Son | To'liq matn, mualliflar, sanalar, iqtibos | T |
| Abstrakt | `/abstract/{jurnal}/{id}` | Abstraktlar | Konferensiya abstrakti | R |
| Joriy sonlar | `/currentIssues` | Bosh | Har jurnalning joriy soni | R |
| Arxiv | `/archive` | Bosh | Jurnal bo'yicha oxirgi 8 jild | T |
| Jurnal arxivi | `/singleArchive/{jurnal}` | Arxiv | Barcha jild va sonlar | R |
| Online First | `/onlineFirstArticles[/{jurnal}]` | Bosh | Songa kirmagan maqolalar | R |
| Maxsus sonlar | `/special-issue[/{jurnal}]` | Bosh | Maxsus sonlar | R |
| Maqolalar | `/articles` | Bosh | Ko'p ko'rilgan / yangi | R |
| Qidiruv | `/search-article` | Header | Bitta maydon, kamida 3 belgi | T |
| Maqola holati | `/ArticleStatus` | Bosh | Raqam bo'yicha holat, loginsiz | R |
| Tahririyat | `/editorialBoard[/{jurnal}]` | Footer | A'zolar | R |
| Taqrizchilar | `/ourReviewers` | Footer | Ro'yxat | R |

Jurnalga oid: `/aims-and-scope/{jurnal}`, `/subjectsCovered/{jurnal}`, `/open-access/{jurnal}`,
`/copyright/{jurnal}` — R.

## 3. Siyosat va statik sahifalar (R)

`/aboutUs`, `/author-guidelines`, `/publication-ethics`, `/apc`, `/peer-review-process-article`,
`/role-of-editor`, `/role-of-reviewers`, `/role-of-author`, `/for-readers`, `/open-access`,
`/copyright`, `/product-and-services`, `/support-and-policies`, `/privacy-policy`,
`/terms-conditions`, `/refund-return-policy`, `/contactUs`.

## 4. Yuborish va akkauntlar

| Sahifa | Manzil | Holat |
| --- | --- | --- |
| Yuborish turini tanlash | `/submit-your-research` | T |
| Yuborish haqida | `/onlineSubmission` | T |
| Qo'lyozma formasi | `/submit-manuscript` | T (maydonlar o'qildi, yuborilmadi) |
| Kirish (email + OTP) | `/login` | T |
| Ro'yxatdan o'tish | `/registration` | T |
| Parolni tiklash | `/forgotPassword`, `/reset-password` | R |
| Taqrizchi bo'lish | `/becomeReviewer` | T |
| Yuborishlar tarixi, hisob-fakturalar | `/onlineSubmission/history`, `/invoices` | H |
| Profil, parol | `/user/profile`, `/user/password` | H |
| Taqrizchi kabineti | `/reviewer/*` | H |
| To'lovlar | `/onlinePayment`, `/payment/*` | H |

## 5. Qo'shimcha (R, ixtiyoriy)

Bloglar, tadbirlar, guvohnomalar, obuna, reklama, abstrakt yuborish.

## 6. Bizning loyihada qo'shiladi (L)

Tahririyat paneli (`/editor/*`) va administrator paneli (`/admin/*`) — asl saytda ochiq
marshrutlar orasida yo'q.

## 6a. O'zbekcha panel manzillari (2026-12-24)

Egasi qarori: `/uz` da shaxsiy panellar o'zbekcha manzilda ochiladi; `/en` va `/ru` da manzillar
o'zgarmaydi. Jadval: `src/i18n/paths.ts`. Eski inglizcha manzil `/uz` ostida yangisiga 308 bilan
o'tadi (avvalgi xatlardagi havolalar ishlaydi). Til almashtirgich sahifaning o'z manzilini beradi.

| Sahifa | /en, /ru | /uz |
| --- | --- | --- |
| Kirish | /login | /kirish |
| Ro'yxatdan o'tish | /registration | /royxatdan-otish |
| Parolni tiklash | /forgotPassword | /parolni-tiklash |
| Kabinet | /account | /kabinet |
| Profil | /account/profile | /kabinet/profil |
| Xabarnomalar | /account/notifications | /kabinet/xabarnomalar |
| Qo'lyozma yuborish | /submit-manuscript | /qolyozma-yuborish |
| Qo'lyozmalarim | /onlineSubmission/history[/{id}] | /qolyozmalarim[/{id}] |
| Taqrizchi bo'lish | /becomeReviewer | /taqrizchi-bolish |
| Tahririyat | /editor[/{id}] | /tahririyat[/{id}] |
| Taqrizchi arizalari | /editor/reviewers | /tahririyat/taqrizchilar |
| Taqriz | /reviewer[/{id}] | /taqriz[/{id}] |
| Nashr | /production[/{id}] | /nashr[/{id}] |
| Admin | /admin | /admin |
| Foydalanuvchilar | /admin/users[/{id}] | /admin/foydalanuvchilar[/{id}] |
| Jurnallar | /admin/journals[/{slug}] | /admin/jurnallar[/{slug}] |
| Sayt matnlari | /admin/content[/{slug}] | /admin/sayt-matnlari[/{slug}] |
| Xabarlar | /admin/messages | /admin/xabarlar |
| Sozlamalar | /admin/settings | /admin/sozlamalar |
| Audit jurnali | /admin/audit | /admin/audit-jurnali |

## 7. Navigatsiya

- Header: About us, All Journals, Blogs, Events, Submit Manuscript, qidiruv, aloqa, kirish.
- Ikkinchi darajali tasma: Journals | Services | Policies.
- Jurnal ichki menyusi: About Journal, Current Issue, Special Issue, Editorial Board,
  Online First Articles, Archive.
- Breadcrumb yo'q.
