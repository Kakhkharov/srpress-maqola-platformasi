# Loyiha rejasi (PROJECT_PLAN)

## Maqsad

To'liq ishlaydigan, barqaror va kengaytiriladigan ilmiy jurnal nashr platformasi. Axborot
arxitekturasi, sahifa tuzilishi va ish jarayonlari arccjournals.com namunasiga iloji boricha
yaqin; brend, kontent va shrift — o'zimizniki.

## Ustuvorliklar

Aniqlik, funksionallik, arxitektura sifati, xavfsizlik va qo'llab-quvvatlash qulayligi
ishlab chiqish tezligidan muhimroq.

## Egasining qarorlari (2026-12-15)

| Mavzu | Qaror |
| --- | --- |
| Ish usuli | Egasining kompyuterida Claude Code; hozircha faqat localhost |
| Tillar | O'zbek (asosiy), ingliz, rus |
| Shrift | Roboto |
| Baza | 6-bosqichda |
| Namoyish | Har bosqich oxirida localhost manzili beriladi |
| Hisobotlar | O'zbek tilida |

## Ochiq savollar

1. Platformaning yakuniy nomi va logotipi (hozir vaqtinchalik).
2. Ishga tushishda nechta jurnal va qaysi sohalarda?
3. Kirish: OTP va parol birga, yoki bittasi?
4. Ixtiyoriy modullar: APC to'lovlari, abstrakt yuborish, obuna, bloglar, tadbirlar.
5. Yuborish formasi: asl saytdagidek, yoki kalit so'zlar va moliyalashtirish qo'shilsinmi?
6. Loginsiz yuborishga ruxsat berilsinmi?
7. Taqriz modeli: hamma jurnalda double-blind, yoki jurnal bo'yicha sozlanadimi?
8. DOI uchun Crossref a'zoligi bormi?
9. 3–5-bosqichlar uchun namunaviy jurnal va maqolalarni kim beradi?

## Tavsiya etilgan skill'lar (hali o'rnatilmagan)

| Skill | Manba | Vazifa |
| --- | --- | --- |
| webapp-testing | github.com/anthropics/skills | Playwright bilan lokal ilovani sinash |
| skill-creator | github.com/anthropics/skills | Loyiha skill'larini yozish |
| vercel-react-best-practices | github.com/vercel-labs/agent-skills | React / Next.js tezlik qoidalari |
| vercel-composition-patterns | github.com/vercel-labs/agent-skills | Komponent API dizayni |

O'rnatishdan oldin har birining `SKILL.md` fayli o'qiladi va egasidan ruxsat so'raladi.
Loyihaning o'z skill'lari: `reference-fidelity`, `journal-domain`, `db-conventions`.

## Xavflar

- Asl nashriyot brendi va kontentidan foydalanish mumkin emas — o'z brendimiz bilan chiqamiz.
- Tahririyat va admin panelining namunasi yo'q — umumiy amaliyot va egasining javoblari asosida.
- OTP ishlashi email yetkazilishiga bog'liq.
- Fixture tuzilishi keyingi baza sxemasiga mos bo'lishi shart (6-bosqich xavfi).

## Hujjatlar

SITE_MAP, WEBSITE_ANALYSIS, DESIGN_SYSTEM, ARCHITECTURE, DATABASE_SCHEMA, DEVELOPMENT_ROADMAP,
PROGRESS, TESTING_REPORT — shu papkada; loyiha o'zgargan sari yangilanadi.
