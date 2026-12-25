# Dizayn tizimi (DESIGN_SYSTEM)

Manba: arccjournals.com sahifalaridan 1440 px kenglikda o'lchangan computed style qiymatlari
(2026-12-15). Shrift egasining qaroriga ko'ra **Roboto** (asl saytda MuseoSans — pullik shrift).

## 1. tokens.css (haqiqat manbai)

`--font-roboto` — `next/font` yaratadigan o'zgaruvchi (o'z serverimizdagi Roboto). `--color-danger`
1-bosqichda qo'shildi: majburiy maydon belgisi uchun token kerak edi; qiymati 2-bosqichda o'lchanadi.

```css
:root {
  /* Ranglar */
  --color-page: #faf9f4;          /* sahifa foni */
  --color-surface: #ffffff;       /* header, kartalar, footer */
  --color-text: #282828;          /* asosiy matn */
  --color-text-muted: #6b6b6b;    /* navigatsiya, meta */
  --color-brand: #2f7d3a;         /* yashil harakat havolalari */
  --color-brand-deep: #00392e;    /* hero sarlavhasi */
  --color-brand-dark: #10251b;    /* to'q yashil fon */
  --color-accent: #f5962d;        /* "View all", maqola bo'lim sarlavhalari, asosiy CTA */
  --color-accent-text: #b05a00;   /* urg'u rangi matnda: "View all", maqola bo'lim sarlavhalari (WCAG AA) */
  --color-link: #003bde;          /* matn ichidagi havolalar (taxmin) */
  --color-navy: #002c42;          /* ikkinchi darajali sarlavhalar (taxmin) */
  --color-info-bg: #d3f8fa;       /* och moviy chiplar */
  --color-success-bg: #f4fde9;    /* karta harakat paneli */
  --color-border: #cccccc;
  --color-divider: #d6d6d6;
  --color-control-text: #333333;
  --color-danger: #d0021b;        /* majburiy maydon yulduzchasi (taxmin, 2-bosqichda o'lchanadi) */

  /* Shrift */
  --font-sans: var(--font-roboto, "Roboto"), system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  --text-hero: 42px;      --lh-hero: 46.2px;   /* 700 */
  --text-section: 32px;                         /* 500 */
  --text-article-h: 19.2px;                     /* 500, uppercase, accent */
  --text-base: 16px;      --lh-base: 22.4px;    /* 400 */
  --text-title: 16px;     --lh-title: 22px;     /* 500, karta sarlavhasi */
  --text-action: 14px;                          /* 700 yashil havola; 500 "View all" */
  --text-button: 14px;    --lh-button: 20px;
  --text-meta: 12px;
  --text-tag: 10px;       --lh-tag: 14px;       /* 700, uppercase */

  /* O'lchamlar */
  --header-height: 80px;
  --container-max: 1231px;
  --container-gutter: 10%;        /* 1440 px da kontent 1141 px, x = 142 */
  --shell-max: 1920px;
  --grid-gap: 32px;
  --control-height: 34px;
  --control-padding: 6px 12px;
  --radius-control: 4px;
  --radius-pill: 9999px;

  /* 2-bosqich: header, footer, kartalar (o'lchangan 2026-12-15) */
  --color-pill: #3c5c4a; /* header pill tugmalari matni va chegarasi */
  --color-hover: #012211; /* header havolasi va pill hover */
  --color-hover-accent: #01a452; /* ikonka va footer havolasi hover */
  --color-text-soft: #545454; /* promo karta matni */
  --color-header-divider: #d9d9d9; /* header ikonkalari orasidagi chiziq */
  --color-border-light: #e6e6e6; /* footer akkordeon, mobil menyu */
  --color-surface-muted: #f8f8f8; /* ochilgan akkordeon foni */
  --gradient-cta-orange: linear-gradient(90deg, #e56000, #e56000, #ff9447);
  --gradient-cta-teal: linear-gradient(90deg, #31a49e, #15668c, #31a49e);
  --gradient-ribbon: linear-gradient(90deg, #f2fde8, #cdeeb9 40%, #a9dc9a);
  --shadow-menu:
    0 -24px 38px rgba(40, 40, 40, 0.12), 0 -9px 46px rgba(40, 40, 40, 0.08),
    0 -11px 15px rgba(40, 40, 40, 0.16);
  --shadow-input: inset 0 1px 1px rgba(0, 0, 0, 0.075);

  --text-logo: 18px; /* 700 */
  --text-ribbon: 18.5px; /* asl 600 -> bizda 500, harf oralig'i 1px */
  --text-cta: 17px; /* asl 600 -> bizda 500 */
  --text-footer-link: 13.6px;
  --lh-footer-link: 22px;
  --text-small: 12.8px;
  --lh-small: 20px; /* promo karta matni */
  --text-xs: 11.2px; /* jurnal reytinglari qatori */
  --lh-meta: 17px;
  --tracking-ribbon: 1px;

  --header-padding: 0 40px 0 100px; /* 1025 px dan keng */
  --header-padding-mobile: 0 40px 0 15px;
  --nav-gap: 40px;
  --pill-height: 36px;
  --pill-padding: 7px 30px;
  --cta-height: 52px;
  --cta-padding: 0 14px 0 22px;
  --radius-card: 8px;
  --card-padding: 24px;
  --card-width: 261px;
  --journal-cover-width: 160px;
  --journal-cover-height: 250px;
  --promo-image-height: 120px;
  --ribbon-height: 50px;
  --menu-item-height: 70px;
  --footer-padding-top: 80px;
  --footer-columns: 236fr 236fr 236fr 236fr 288fr; /* 1231 px: logo + 4 ustun */
  --duration-fast: 0.2s; /* hover */
  --duration-panel: 0.3s; /* mobil menyu */
  --ease-accordion: cubic-bezier(0.37, 0.74, 0.15, 1);
  --duration-accordion: 0.48s;

  /* 3-bosqichda o'lchangan (2026-12-15): sahifa shablonlari */
  --color-banner-overlay: rgba(255, 255, 255, 0.85); /* banner sarlavhasi va tasma foni */
  --color-banner-shade: rgba(0, 0, 0, 0.35); /* banner rasmi ustidagi soya */
  --color-quick-link-bg: #f4f4f4; /* jurnal tezkor havolalari */
  --color-quick-link-text: #444444;
  --color-panel: #f0f0f0; /* jurnal tavsifi bloki */

  /* 5-bosqich (2026-12-15): qidiruv natijasida topilgan so'z foni */
  --color-highlight: #fff1a8;
  --gradient-hero: linear-gradient(90deg, #faf9f4 50%, #f0ffe1 100%);
  --text-hero-slide: 33.12px;
  --lh-hero-slide: 36.4px; /* 700, brand-deep */
  --text-banner: 36px; /* sahifa banneri sarlavhasi (asl 24-42 px) */
  --lh-page: 22px; /* statik sahifa matni 14 / 22 */
  --text-toc: 13.3px; /* "Shu sahifada" havolalari */
  --tracking-banner: 4px; /* banner ustidagi tasma */
  --hero-height: 524px;
  --banner-height: 330px;
  --journal-banner-height: 320px;
  --journal-bar-height: 48px;
  --quick-link-padding: 10px 40px;
  --section-padding-y: 48px; /* sahifa asosiy qismi, ustunlar oralig'i 30 / 32 */
  --main-column: 848px;
  --sidebar-width: 261px;
}
```

## 2. Breakpointlar

563, 600, 768, 1024, 1280, 1441, 1921 px. Tailwind uchun: `xs 564`, `sm 601`, `md 769`,
`lg 1025`, `xl 1281`, `2xl 1442`, `3xl 1921`. 1024 px va undan pastda header gamburger menyuga o'tadi.

## 3. Tipografiya shkalasi

| Rol | O'lcham / qalinlik / qator balandligi | Rang |
| --- | --- | --- |
| Hero sarlavha | 42 / 700 / 46.2 | brand-deep |
| Bo'lim sarlavhasi | 32 / 500 | text |
| Maqola bo'lim sarlavhasi (ABSTRACT...) | 19.2 / 500, bosh harflar | accent-text |
| Karta va jurnal sarlavhasi | 16 / 500 / 22 | text |
| Asosiy matn | 16 / 400 / 22.4 | text |
| Navigatsiya havolasi | 16 / 500 / 20 | text-muted |
| Harakat havolasi | 14 / 700 | brand |
| "View all" havolasi | 14 / 500 | accent-text |
| Meta (sana, DOI, ko'rishlar) | 12 | text-muted |
| Maqola turi tegi | 10 / 700 / 14, bosh harflar | text |
| Tugma | 14 / 400 / 20 | control-text |

## 4. Layout

- Header: fixed, 80 px, oq, to'liq kenglik. Chapda logo; o'rtada havolalar; o'ngda konturli
  "Submit Manuscript" pill tugmasi va 3 ta ikonka (qidiruv, aloqa, kirish). Dropdown yo'q.
- Hero: karusel — rasm ~60% kenglik, o'ngda matn paneli, strelkalar va nuqtalar; ostida
  "Journals | Services | Policies" tasmasi.
- Maqola kartalari: 4 ustun x 261 px, oraliq ~32 px. Bosh sahifadagi jurnal kartalari: 2 ustun.
- Footer: oq, 1440 px da ~595 px; 4 ustun (Journals, Policies, Services, Connect) va ijtimoiy
  tarmoqlar qatori. Mobil ko'rinishda ustunlar akkordeonga aylanadi.

## 5. Boshqaruv elementlari

- Oddiy tugma: oq fon, 1 px #ccc chegara, radius 4 px, padding 6px 12px, balandlik 34 px.
- Input: balandlik 34 px, radius 4 px, padding 6px 12px. Label maydon ustida, majburiy maydonda
  qizil yulduzcha.
- CTA pill: to'liq yumaloq; hero'da to'q sariq va teal variantlari.

## 6. 2-bosqichda o'lchangan (2026-12-15)

- **Header:** 80 px, oq, `position: fixed`. 1025 px dan keng: ichki chekka 0 40 0 100 px; havolalar
  16 / 500 / 20, rang text-muted, oraliq 40 px, hover `--color-hover`. Pill: 36 px, 1 px
  `--color-pill` chegara, padding 7 / 30 px. Ikonkalar 16 px, o'ngida 1 px `#d9d9d9` chiziq,
  hover `--color-hover-accent`. 1024 px va pastda: gamburger (24 px) + logo + ikonkalar.
- **Mobil menyu:** butun ekran, oq, chapdan suriladi (0.3 s), har bir band 70 px, matn 16 / 22.
- **Footer:** 1231 px, yuqori chekka 80 px; logo ustuni + 4 ustun (236 / 236 / 236 / 236 / 288).
  Sarlavha 16 / 500, havola 13.6 / 22 text-muted, oraliq 16 px. 1024 px va pastda akkordeon:
  sarlavha qatori 32 px vertikal chekka, ochiq qism foni `#f8f8f8`, ajratuvchi `#e6e6e6`, 0.48 s.
- **Tasma:** 50 px, yashil gradient, havolalar 18.5 px brand, harf oralig'i 1 px.
- **Maqola kartasi:** 261 px, oq, radius 8 px, ichki chekka 24 px; tur tegi, sana (10 px), sarlavha
  16 / 500 / 22, mualliflar 12 / 17 text-muted, DOI, jurnal nomi, ko'rishlar soni.
- **Jurnal kartasi:** muqova 160 x 250, oraliq 20 px; reytinglar 11.2 px; pastda och yashil
  havolalar paneli (14 / 700 brand).
- **Promo karta:** 120 px rasm, sarlavha 16 / 500, matn 12.8 / 20 `#545454`.
- **CTA pill:** 52 px, gradient (to'q sariq yoki teal), matn 17 px oq.

3-bosqichda o'lchandi: hero (524 px, och gradient fon, sarlavha 33 / 700), sahifa banneri (330 px, tasma o'ng pastki burchakda, harf oralig'i 4 px), jurnal sarlavhasi (48 px menyu, 320 px banner, tezkor havolalar #f4f4f4, 10 / 40 px), ustunlar 848 / 261 px, oraliq 32 px, yuqori chekka 48 px, statik matn 14 / 22, "Shu sahifada" 13.3 px.

5-bosqich: qidiruvda topilgan so'z foni `--color-highlight` (#fff1a8). Asl saytda natija ajratilmaydi; bu qo'shimcha, faqat qidiruv natijalarida.

## 7. Asl saytdan farqlar

| Element | Asl sayt | Bizda | Sabab |
| --- | --- | --- | --- |
| Shrift | MuseoSans | Roboto | Litsenziya; egasining qarori |
| Nom va logo | ARCC | `site.ts` dagi vaqtinchalik nom va logo | Boshqa tashkilot brendi |
| Kontent | ARCC jurnallari va maqolalari | O'zimizning namunaviy kontent | Mualliflik huquqi |
| Shrift qalinligi 300 va 600 | MuseoSans 300 / 600 | Roboto 400 / 500 | Egasining qarori: faqat 400 / 500 / 700 |
| Header: Blogs, Events | Bor | Yo'q | Ixtiyoriy modullar hali tasdiqlanmagan |
| Header: til almashtirgich | Yo'q | UZ / EN / RU | Uch tilli sayt |
| Mobil header (375 px) | Ikonkalar oralig'i 20 px, o'ng chekka 40 px | 12 px va 16 px | Sayt nomi uzunroq, sig'ishi uchun |
| Footer: ijtimoiy tarmoqlar | Hujjatda bor, sahifada ko'rinmadi | Yo'q | Akkauntlar yo'q — o'lik havola bo'lmasin |
