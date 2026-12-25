# Sinov hisoboti (TESTING_REPORT)

## O'zbekcha panel manzillari — 2026-12-24

| Tekshiruv | Natija |
| --- | --- |
| Lint, format, tiplar | O'tdi |
| Unit testlar | 70/70 (yangi: manzillar jadvali, ikkala yo'nalishda) |
| E2E testlar | To'liq: 97/97. Yangi test: inglizcha manzildan til almashtirgich orqali o'zbekchaga va qaytib (ID li sahifa), kabinet menyusi, eski manzillar yangisiga o'tishi, kirish sahifasiga yo'naltirish |

## Egasi so'ragan o'zgarishlar — 2026-12-24

| Tekshiruv | Natija |
| --- | --- |
| Lint, format, tiplar | O'tdi |
| Unit testlar | 67/67 (taqrizsiz rad etish o'tishi, qaror raqami, formadagi yangi maydon) |
| E2E testlar | editorial, submit, decisions: 11/11. Yangi test: yangi qo'lyozma taqrizsiz rad etiladi, xatda va kabinetda qaror raqami chiqadi, noto'g'ri raqam rad etiladi, to'g'ri raqam bilan boshqa jurnalga yuboriladi va u jurnal muharriri avvalgi rad qarorini ko'radi |
| Baza | Migratsiya mahalliy PostgreSQL ga qo'llandi |

## 16-bosqich (tayyorgarlik) — 2026-12-15

| Tekshiruv | Natija |
| --- | --- |
| Lint, format, tiplar | O'tdi |
| Unit testlar | 65/65 |
| E2E testlar | 95 ta: to'liq ishga tushirishda admin "Sayt matnlari" sahifasidagi havolalar faqat rang bilan ajralib turardi (link-in-text-block); havolalar tagiga chiziq qo'shildi va tegishli testlar qayta o'tdi (12/12) |
| Tiklash sinovi | `npm run restore -- backups/2026-12-15T13-01-21 --check`: 9 jadval mos |
| Health | `/api/health` 200 `{"status":"ok","database":"ok"}` |
| Rang kontrasti | Bosh sahifa 0, jurnal 0, maqola 2 (bosqich doirachalari) |

## 15-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 65/65 | |
| E2E testlar | `npm run test:e2e` | O'tdi, 94/94 | Yangi `quality.spec.ts` (5 test) |
| Taqrizchi testlari 3 marta | `--repeat-each=3` | O'tdi, 12/12 | 12-bosqichdagi beqarorlik takrorlanmadi |
| Paketlar | `npm audit` | 0 zaiflik | Oldin 3 (high), `effect` override bilan tuzatildi |

Sifat testlari: 18 ta kirgan foydalanuvchi sahifasi va 4 ta ochiq forma uchun WCAG 2.1 A/AA
(axe), barcha sahifa, API va fayl javoblarida xavfsizlik sarlavhalari, canonical va hreflang,
robots.txt va sitemap.xml mazmuni, rang kontrasti va tezlik hisoboti (`.data/quality-report.json`).

| Sahifa | TTFB | LCP | JS (siqilgan) | Kontrast xatolari |
| --- | --- | --- | --- | --- |
| Bosh sahifa | 22 ms | 688 ms | 159 KB | 7 |
| Jurnal sahifasi | 55 ms | 448 ms | 158 KB | 5 |
| Maqola sahifasi | 181 ms | 576 ms | 160 KB | 11 |

Kontrast xatolari urg'u rangi va bosqich doirachalariga tegishli (PROGRESS.md, "Egasi hal qilishi kerak").

### 12 banddan iborat sifat tekshiruvi (15-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | O'zgarish yo'q (faqat sarlavhalar va xizmat fayllari) |
| 2 | Layout | O'zgarish yo'q |
| 3 | Tipografiya | O'zgarish yo'q |
| 4 | Navigatsiya | Barcha havolalar testi (site.spec) o'tdi |
| 5 | Komponentlar tekisligi | O'zgarish yo'q |
| 6 | Responsivlik | Mavjud testlar o'tdi |
| 7 | Funksional to'g'rilik | 94/94 e2e |
| 8 | Konsol xatolari | CSP bilan ham konsol xatosi yo'q (havolalar testi tekshiradi) |
| 9 | API xatolari | Ruxsatsiz so'rovlarga 404 |
| 10 | Baza yaxlitligi | O'zgarish yo'q |
| 11 | Xavfsizlik | Sarlavhalar, 0 zaiflik, aloqa formasi cheklovi, ruxsatlar qayta ko'rildi |
| 12 | Tezlik | LCP < 0,7 s lokal; Core Web Vitals "yaxshi" chegarasi 2,5 s |

## 14-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 65/65 | |
| E2E testlar | `npm run test:e2e` | 88/89, tuzatilgandan keyin o'tdi | Yangi `admin.spec.ts` (4 test). Bitta testda tekshiruv eski "Saqlandi" xabarini ko'rib oldinga o'tib ketardi; test saqlangan rolni kutadigan qilindi va 2 marta ketma-ket o'tdi |

Admin testlari: oddiy foydalanuvchiga admin bo'limlari "topilmadi"; qidirish, jurnal rolini
berish va olish (takroriy rol rad etiladi), o'z hisobini o'zgartirish taqiqlangan; bloklash
odamni chiqaradi va kirishda "bloklangan" xabari, blokdan chiqarish; administrator qilish; audit
jurnalida harakat va odam bo'yicha saralash; jurnal ISSN tekshiruvi, yangi son, takroriy son rad
etiladi, Online First maqola songa o'tadi va maqola sahifasida son ko'rinadi; sahifa sarlavhasi,
bo'lim e-pochtasi va SEO tavsifi, Google tasdiqlash kodi ochiq saytda chiqadi.

Topilgan xato: bir sahifadagi bir nechta formada maydon id lari bir xil edi (masalan ikkita
"role"), shuning uchun yorliq noto'g'ri maydonga bog'lanardi. Har bir formaga o'z prefiksi berildi.

### 12 banddan iborat sifat tekshiruvi (14-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, jadvallar va maydonlar; yangi rang yo'q |
| 2 | Layout | Chapda bo'limlar menyusi, kichik ekranda yuqorida |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Kabinetda "Boshqaruv" yorlig'i, 7 bo'lim, joriy bo'lim belgilangan |
| 5 | Komponentlar tekisligi | Maydon, tugma va jadvallar avvalgilardek |
| 6 | Responsivlik | Til maydonlari kichik ekranda bir ustun |
| 7 | Funksional to'g'rilik | Barcha bo'limlar e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Har bir xato maydon ostida yoki forma ostida tushunarli xabar bilan |
| 10 | Baza yaxlitligi | Har bir o'zgarish va audit yozuvi bitta tranzaksiyada |
| 11 | Xavfsizlik | Har bir servis funksiyasi administratorni o'zi tekshiradi; boshqalarga 404; o'zini bloklash yoki rolini olish mumkin emas; bloklanganga sessiya berilmaydi |
| 12 | Tezlik | Kontent o'zgarganda faqat "content" yoki "settings" keshi yangilanadi |

## 13-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 65/65 | Yangi: maqola raqami, DOI, PDF tekshiruvi, kalit so'zlar, Crossref XML (5 test) |
| E2E testlar | `npm run test:e2e` | O'tdi, 85/85 | Yangi `production.spec.ts` (2 test) |

Nashr testlari: rolsiz foydalanuvchi uchun "Nashr" yo'q va sahifa "topilmadi"; qo'lyozma
"Qabul qilingan"gacha o'tkaziladi; nashr xodimi navbatda topadi, tayyorlashni boshlaydi,
muallifga xat; PDF siz va Word fayl bilan nashr rad etiladi; uch tilli ma'lumot va PDF bilan
nashr; maqola raqami va DOI; Crossref XML (DOI, sahifalar), begona odamga 404; muallifga xat
DOI bilan; maqola sahifasi ingliz va o'zbek sarlavhasi bilan ochiladi, PDF 200
`application/pdf`; muallif sahifasida maqola havolasi.

Beqaror testlar sababi topildi: test bazasi (PGlite) barcha ulanishlarga bitta sessiyadan
xizmat qiladi, shuning uchun parallel so'rovlarning tranzaksiyalari aralashib ketardi (12-bosqichda
ko'rilgan tasodifiy "topilmadi" sahifalari). Endi e2e serverida bitta ulanish
(`DATABASE_POOL_MAX=1`). Nashr testlari yangi maqolalar qo'shgani uchun alohida loyiha sifatida
eng oxirida ishlaydi. Shundan keyin to'liq ishga tushirish 85/85. Haqiqiy PostgreSQL da bu muammo
yo'q.

### 12 banddan iborat sifat tekshiruvi (13-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, jadval, maydonlar; yangi rang yo'q |
| 2 | Layout | Til bo'yicha bloklar ajratilgan, son va sahifalar 2 ustun |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Kabinet menyusida "Nashr"; nashrdan keyin maqolaga va Crossref XML ga havola |
| 5 | Komponentlar tekisligi | Maydonlar va tugmalar avvalgilardek |
| 6 | Responsivlik | Kichik ekranda bir ustun |
| 7 | Funksional to'g'rilik | Navbat, boshlash, nashr, DOI, PDF, Crossref e2e da |
| 8 | Konsol xatolari | Yo'q (havolalar testi yangi maqola sahifasini ham ochadi) |
| 9 | API xatolari | Noto'g'ri fayl, bo'sh maydon, boshqa jurnal soni tushunarli xabar bilan rad etiladi |
| 10 | Baza yaxlitligi | Maqola, mualliflar, fayl, qidiruv va holat bitta tranzaksiyada; xatoda PDF o'chiriladi; maqola raqami va DOI unique |
| 11 | Xavfsizlik | Faqat jurnal nashr xodimi yoki bosh muharriri; o'z qo'lyozmasi emas; PDF imzosi tekshiriladi |
| 12 | Tezlik | Nashrdan keyin faqat "content" keshi yangilanadi; PDF brauzerda 1 kun keshlanadi |

## 12-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Egasining bazasiga va test bazasiga |
| Unit testlar | `npm run test` | O'tdi, 60/60 | Yangi: eslatma qoidalari (3 test) |
| E2E testlar | `npm run test:e2e` | O'tdi, 83/83 | Yangi `decisions.spec.ts` (1 katta test) |
| Eslatma buyrug'i | `npm run reviews:remind` | O'tdi | Egasining bazasida: 0 ta eslatma (kutilgandek) |

Raund testi: 1-raundda taqriz; "Qayta ishlash so'ralgan" qarori; muallifga xatda muharrir
xabari, "Reviewer 1" va taqriz matni, taqrizchi e-pochtasi yo'q; muallif sahifasida qaror va
taqriz; bo'sh qayta yuborish rad etiladi (fayl va javob majburiy); qayta ishlangan versiya
yuboriladi, 2-raund, "version 2" fayl; muharrirga xabarnoma, muallif javobi ko'rinadi;
taqrizchi 2-raundga qayta taklif qilinadi va javobni ko'radi; eslatma tugmasi faqat joriy
raundda; qo'lda eslatma xati; buyruq javobsiz taklifga bitta eslatma yuboradi, qayta ishga
tushganda yubormaydi; muddat o'tganda taqrizchiga xat va muharrirga xabarnoma.

Beqarorlik: to'liq parallel ishga tushirishda test bazasi (PGlite, bitta ulanish) sekinlashadi.
Shu sababli kutish vaqti 10 soniyaga oshirildi, havolalarni tekshiruvchi test esa bekor qilingan
sahifa yuklanishini bir marta qayta urinadi. Boshqa testlar qo'shgan taqrizchilar ro'yxatni
o'zgartirgani uchun taqrizchi testlari endi taqrizchini id bo'yicha tanlaydi. Bir marta
taqrizchi sahifasi "topilmadi" ko'rsatdi (faqat to'liq yuklamada, alohida 10 marta
ishga tushirilganda takrorlanmadi); keyingi to'liq ishga tushirish 83/83. Kuzatib boriladi
(15-bosqich, QA).

### 12 banddan iborat sifat tekshiruvi (12-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, holat belgisi, panel fonlari; yangi rang yo'q |
| 2 | Layout | Raundlar chap chiziq bilan ajratilgan, avvalgi tarix uslubida |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Xabarnomalar muharrirni qo'lyozma sahifasiga olib boradi |
| 5 | Komponentlar tekisligi | Fayl maydonlari yuborish formasidagi bilan bir xil komponent |
| 6 | Responsivlik | Bir ustunli formalar |
| 7 | Funksional to'g'rilik | Qaror, qayta yuborish, 2-raund, eslatmalar e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Noto'g'ri holatda qayta yuborish, fayl yoki javobsiz yuborish tushunarli xabar bilan rad etiladi |
| 10 | Baza yaxlitligi | Holat, raund, versiya, fayllar va xabarnomalar bitta tranzaksiyada; xatoda yozilgan fayllar o'chiriladi; bir raundda bitta qaror (unique) |
| 11 | Xavfsizlik | Muallif taqrizchi ismini, tavsiyani va maxfiy izohni ko'rmaydi; faqat o'z qo'lyozmasini qayta yuboradi |
| 12 | Tezlik | Eslatma buyrug'i faqat ochiq takliflarni o'qiydi |

## 11-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Egasining bazasiga va test bazasiga |
| Unit testlar | `npm run test` | O'tdi, 57/57 | Yangi: taqriz muddati, ariza va taqriz qoidalari (5 test) |
| E2E testlar | `npm run test:e2e` | O'tdi, 82/82 | Yangi `reviewers.spec.ts` (4 test) |

Taqrizchi testlari: kirmagan odamga kirish taklifi; rolsiz foydalanuvchi uchun taqrizchi va
arizalar sahifalari "topilmadi"; ariza (jurnalsiz rad etiladi, keyin yuboriladi, "ko'rib
chiqilmoqda"); bosh muharrir tasdiqlaydi, arizachiga xat; "Taqrizda" holatigacha taklif
yopiq; muallif taqrizchilar ro'yxatida yo'q; taklif va xat; taqrizchi sahifasida muallif
e-pochtasi yo'q, fayllar qabul qilinmaguncha yopiq; qabuldan keyin fayl neytral nom bilan
yuklanadi; bo'sh taqriz rad etiladi, to'liq taqriz yuboriladi; muharrir tavsiya va maxfiy
izohni ko'radi, xabarnoma oladi; begona odam sahifa va faylga kira olmaydi. Ikkinchi test:
taqrizchi sabab bilan rad etadi, muharrir sababni ko'radi va ikkinchi taklifni bekor qiladi.
axe (3 sahifa).

Topilgan va tuzatilgan xatolar:
- Oxirgi bo'sh taqrizchi taklif qilingach yoki ariza tasdiqlangach, taklif qabul qilingach,
  taqriz yuborilgach forma yo'qolib, natija xabari ko'rinmay qolardi. Endi sahifa natija bilan
  qayta ochiladi (`?done=...`).
- Taqriz muddati sifatida bugungi sana qabul qilinardi; endi kamida ertangi kun.
- Tahririyat sahifasida muharrir tanlash ro'yxatidan muallifni chiqaruvchi filtr yo'qolgan edi
  (10-bosqich, lint ogohlantirishi orqali topildi); qaytarildi.

### 12 banddan iborat sifat tekshiruvi (11-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, jadval, pill tugmalar; yangi rang yo'q |
| 2 | Layout | Taklif formasi 3 ustun, kichik ekranda 1 ustun |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | "Taqrizlarim" va "Taqrizchi arizalari" havolalari; xabarnomalar taklif va taqrizga olib boradi |
| 5 | Komponentlar tekisligi | Maydonlar, belgilash katakchalari, tugmalar avvalgilardek |
| 6 | Responsivlik | Jadval gorizontal aylanadi |
| 7 | Funksional to'g'rilik | Ariza, tasdiq, taklif, qabul / rad, bekor qilish, taqriz e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Noto'g'ri muddat, takroriy taklif, taqrizda bo'lmagan qo'lyozma tushunarli xabar bilan rad etiladi |
| 10 | Baza yaxlitligi | Bir raundda bir taqrizchiga bitta taklif (unique); tasdiq va rol bir tranzaksiyada; xatlar tranzaksiyadan keyin |
| 11 | Xavfsizlik | Taqrizchi muallifni ko'rmaydi; fayl faqat qabul qilgan taqrizchiga, neytral nom bilan; begona taklif 404 |
| 12 | Tezlik | Indekslar `reviewerId, status` va `journalId, status` |

## 10-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Egasining bazasiga va test bazasiga |
| Unit testlar | `npm run test` | O'tdi, 52/52 | Yangi: tahririyat qarorlari qoidalari |
| E2E testlar | `npm run test:e2e` | O'tdi, 78/78 | Noldan: build va toza baza. Yangi `editorial.spec.ts` (4 test) |

Tahririyat testlari: rolsiz foydalanuvchi bo'limni ko'rmaydi va sahifa "topilmadi";
bosh muharrir navbatda qidiradi, "Yangi" bosqichi, qo'lyozmani ochadi, o'zini biriktiradi,
ichki izoh qo'shadi; holatlar ketma-ketligi, xabarsiz rad etish rad qilinadi, muallifga xatlar
(mavzu va muharrir xabari); muallif xabarni ko'radi, ichki izohni ko'rmaydi; AuditLog da 6 ta
yozuv. Oddiy muharrir qo'lyozmani o'ziga oladi, boshqalarni biriktira olmaydi; boshqa jurnal
muharriri va o'z qo'lyozmasi uchun "topilmadi". 3 tilda axe.

Topilgan va tuzatilgan xato: oxirgi tahririyat harakatidan keyin (masalan qayta ishlash so'rovi)
forma o'rniga "harakat yo'q" matni chiqib, natija xabari ko'rinmay qolardi. Endi xabar qoladi.

### 12 banddan iborat sifat tekshiruvi (10-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Kabinet kartalari, jadval, pill filtrlari; yangi rang yo'q |
| 2 | Layout | Filtrlar 1 / 2 / 4 ustun, jadval gorizontal aylanadi |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Kabinet menyusida "Tahririyat"; bosqich havolalari filtrlarni saqlaydi; filtr formasi JS siz ishlaydi (GET) |
| 5 | Komponentlar tekisligi | Holat belgisi, maydonlar, tugmalar avvalgi bosqichlardagidek |
| 6 | Responsivlik | Kichik ekranda filtrlar bitta ustun |
| 7 | Funksional to'g'rilik | Navbat, biriktirish, izoh, holatlar e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Noto'g'ri o'tish, xabarsiz rad etish, ruxsatsiz biriktirish tushunarli xabar bilan rad etiladi |
| 10 | Baza yaxlitligi | Holat, tarix, xabarnoma va audit bitta tranzaksiyada; muharrir o'chirilsa biriktirish bo'shaydi |
| 11 | Xavfsizlik | Har amal serverda jurnal roli bo'yicha tekshiriladi; manfaatlar to'qnashuvi; begona qo'lyozma 404 |
| 12 | Tezlik | Navbat indekslar bo'yicha (`journalId, status`, `handlingEditorId`), 20 tadan sahifalash |

## 9-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 50/50 | Yangi: fayl tekshiruvi, forma qoidalari (6 test) |
| E2E testlar | `npm run test:e2e` | O'tdi, 74/74 | Noldan: build va toza baza. Yangi `submit.spec.ts` (5 test) |

Yuborish testlari: kabinetdan formaga o'tish; birinchi muallif profildan to'ldirilgan; ikkinchi
muallif qo'shish; qo'lyozma va jadval fayli bilan qoralama saqlash; qayta yuklanganda qiymatlar
joyida; deklaratsiyasiz yuborish rad etiladi, qoralama saqlanib qoladi; yuborish, raqam, tasdiq
xati; muallif faylni yuklab oladi, boshqa foydalanuvchi va kirmagan odam 404 oladi; yuborilgan
qo'lyozmani qoralama sifatida ochib bo'lmaydi. Bo'sh forma, noto'g'ri kengaytma (brauzerda),
nomi o'zgartirilgan PDF (serverda), faylsiz yuborish. Qoralamani o'chirish (tasdiqsiz rad etiladi).
Kirmagan foydalanuvchi kirish sahifasiga qaytish manzili bilan yuboriladi. 3 tilda axe (xatolar
ko'rsatilgan holatda ham).

Topilgan va tuzatilgan xato: bo'sh fayl maydonlari serverga nomsiz bo'sh qism sifatida keladi va
"noto'g'ri fayl turi" deb rad etilardi. Endi e'tiborga olinmaydi.

### 12 banddan iborat sifat tekshiruvi (9-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, maydonlar va tugmalar; yangi rang yoki o'lcham yo'q |
| 2 | Layout | Bo'limlar kartalarda, maydonlar 1 / 2 ustun |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Kabinet menyusi, "Tadqiqotingizni yuboring" va kabinetdan havola; qoralama manzilda saqlanadi |
| 5 | Komponentlar tekisligi | Ro'yxatdan o'tish formasidagi maydon, xato va belgi uslublari |
| 6 | Responsivlik | Mobil ekranda bitta ustun, muallif bloklari torayadi |
| 7 | Funksional to'g'rilik | Qoralama, tahrir, yuborish, o'chirish, yuklab olish e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Har xato maydon yonida va forma ostida; birinchi xatoga fokus |
| 10 | Baza yaxlitligi | Saqlash bitta tranzaksiyada; baza xatosida yozilgan fayllar o'chiriladi; o'chirilgan fayllar ombordan ham o'chadi |
| 11 | Xavfsizlik | Fayl turi imzo bo'yicha; fayl nomi tozalanadi; ombor yopiq; yuklab olishda ruxsat tekshiruvi; begona qoralama 404 |
| 12 | Tezlik | Fayllar tranzaksiyadan tashqarida yoziladi; so'rov hajmi 42 MB bilan cheklangan |

## 8-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Egasining bazasiga va test bazasiga |
| Unit testlar | `npm run test` | O'tdi, 44/44 | Yangi: holatlar qoidalari (6 test) |
| E2E testlar | `npm run test:e2e` | O'tdi, 69/69 | Noldan: build va toza baza. Yangi `dashboard.spec.ts` (5 test) |

Kabinet testlari: yangi muallif uchun bo'sh kabinet; namunaviy qo'lyozmalar bilan guruhlar soni,
"sizdan javob kutilmoqda" ogohlantirishi, o'qilmaganlar soni (12); filtr; qo'lyozma sahifasi,
muharrir izohi va holatlar tarixi; qaytarib olish (tasdiq belgisisiz rad etiladi); xabarnomalarni
o'qilgan deb belgilash; boshqa muallif begona qo'lyozmani ko'ra olmaydi (404) va ro'yxati bo'sh;
kirmagan foydalanuvchi kirish sahifasiga qaytish manzili bilan yuboriladi; 3 sahifada axe.

Topilgan va tuzatilgan xatolar:
- Bir vaqtda yuborilgan ikki qo'lyozmaga bir xil raqam berilishi mumkin edi (sanab hisoblash).
  Endi har jurnalda atomar hisoblagich (`Journal.manuscriptSeq`)
- `Submission.status` til kaliti ikki marta yozilgani uchun holat nomlari ko'rinmay qolgan edi
- 1-bosqichdagi "Kirill yozuvi Roboto bilan" testi og'ir yuklamada beqaror edi: endi shriftni
  tekshirishdan oldin aniq yuklaydi (8 parallel ishchida 3 marta takrorlab tekshirildi)

### 12 banddan iborat sifat tekshiruvi (8-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Mavjud kartalar, jadval va pill uslublari; yangi rang yo'q, faqat tokenlar |
| 2 | Layout | Asosiy ustun + yon panel; jadvallar kichik ekranda gorizontal aylanadi |
| 3 | Tipografiya | Mavjud o'lchamlar |
| 4 | Navigatsiya | Kabinet menyusi (joriy bo'lim `aria-current`), filtr havolalari JS siz ishlaydi |
| 5 | Komponentlar tekisligi | Holat belgisi bitta komponent, 5 ohang |
| 6 | Responsivlik | Guruh kartalari 2 / 3 / 5 ustun |
| 7 | Funksional to'g'rilik | Holat o'tishlari unit testda, oqimlar e2e da |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Noto'g'ri holat o'tishi va ruxsatsiz amal tushunarli xabar bilan rad etiladi |
| 10 | Baza yaxlitligi | Qo'lyozma o'chirilsa mualliflar, fayllar, tarix, xabarnomalar ham o'chadi; muallifli foydalanuvchini o'chirish taqiqlangan; raqam unikal va atomar |
| 11 | Xavfsizlik | Har so'rov muallif bo'yicha filtrlanadi; begona qo'lyozma mavjudligi oshkor qilinmaydi; o'tishlar serverda tekshiriladi |
| 12 | Tezlik | Ro'yxatlar indeks bo'yicha (`authorId, status`), sahifalash 10 tadan |

## 7-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Egasining PostgreSQL 19 bazasiga va test bazasiga qo'llandi |
| Unit testlar | `npm run test` | O'tdi, 38/38 | Yangi: rol qoidalari, forma validatsiyasi, xavfsiz qaytish manzili. `env.test.ts` 6-bosqichdan beri eskirgan edi (yangi sozlama qo'shilganda yangilanmagan), endi tuzatildi |
| E2E testlar | `npm run test:e2e` | 63/64, keyin alohida 21/21 | Kirish tizimining 15 testi o'tdi. Bitta yiqilgan test 1-bosqichdagi "Roboto shrifti yuklandi" tekshiruvi: og'ir yuklamada shrift kech yuklanadi, alohida 3 marta takrorlanganda o'tdi (beqaror test, 15-bosqichda mustahkamlanadi) |

Kirish tizimi testlari: ro'yxatdan o'tish va e-pochtani tasdiqlash; chiqish va parol bilan kirish;
kod bilan kirish (noto'g'ri kod xatosi bilan); noma'lum manzil oshkor qilinmasligi; noto'g'ri parol
va tasdiqlanmagan hisob; validatsiya xatolari; mavjud e-pochta bilan qayta ro'yxatdan o'tish;
parolni tiklash; profil va parolni o'zgartirish; himoyalangan sahifalar va admin roli; kirgandan
keyin so'ralgan sahifaga qaytish; kod so'rovlari limiti; xat tili; 3 sahifada accessibility (axe).

### 12 banddan iborat sifat tekshiruvi (7-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Formalar mavjud tokenlar va forma komponentlari bilan; skrinshotlar `docs/screenshots/phase7-*` |
| 2 | Layout | Asosiy ustun + yon panel, 1440 va 375 px da tekshirildi |
| 3 | Tipografiya | Mavjud o'lchamlar (`text-article-h`, `text-page`, `text-meta`) |
| 4 | Navigatsiya | Header dagi kirish ikonkasi `/login` ga, kirgan foydalanuvchi `/account` ga o'tadi; sayt aylanma testi 0 buzilgan havola |
| 5 | Komponentlar tekisligi | Barcha formalar bitta maydon komponentidan |
| 6 | Responsivlik | Formalar mobilda bir ustun; aylanma testlari o'tdi |
| 7 | Funksional to'g'rilik | Barcha oqimlar e2e testda haqiqiy xat (kod) bilan |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Har bir xato foydalanuvchiga uch tilda tushunarli xabar bilan |
| 10 | Baza yaxlitligi | Foydalanuvchi o'chirilsa sessiya, parol va rollar ham o'chadi; e-pochta unikal; rol juftligi unikal |
| 11 | Xavfsizlik | Parol va kodlar xeshlangan; kod 10 daqiqa, 3 urinish; limitlar; hisob mavjudligi oshkor qilinmaydi; httpOnly cookie; qaytish manzili faqat sayt ichida; CSRF — Next server amallari va Better Auth origin tekshiruvi |
| 12 | Tezlik | Ochiq sahifalar avvalgidek oldindan tayyorlanadi; sessiya faqat kirish sahifalarida o'qiladi |

## 6-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Sxema | `prisma validate` | O'tdi | |
| Migratsiya | `prisma migrate deploy` | O'tdi | Toza bazaga qo'llandi |
| Seed | `npm run db:seed` | O'tdi | 2 jurnal, 7 son, 16 maqola, 14 sahifa; ikkinchi marta ishga tushirilganda ham sonlar o'zgarmadi |
| Build | `next build` | O'tdi | Sahifalar bazadan o'qib oldindan tayyorlanadi |
| Unit testlar | `npm run test` | O'tdi, 28/28 | Kontent testlari endi haqiqiy SQL so'rovlari bilan, vaqtinchalik bazada |
| E2E testlar | `npm run test:e2e` | O'tdi, 49/49 | 1–5-bosqichlarning barcha testlari o'zgarishsiz bazada o'tdi |
| Dev server | `npm run db:dev` + `npm run dev` | O'tdi | Asosiy sahifalar 200 |

Qabul mezoni ("3–5-bosqich sahifalari bazada o'zgarishsiz ishlaydi") bajarildi: e2e testlar
o'zgartirilmagan holda o'tdi.

Ma'lum ogohlantirish: dev serverda Next.js "params Suspense dan tashqarida o'qildi" degan
maslahat chiqaradi (jurnal, maqola va statik sahifalarda). Bu xato emas, sahifalar ishlaydi;
15-bosqichda (tezlik) ko'rib chiqiladi.

### 12 banddan iborat sifat tekshiruvi (6-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | O'zgarmadi (sahifalar bir xil) |
| 2 | Layout | O'zgarmadi |
| 3 | Tipografiya | O'zgarmadi |
| 4 | Navigatsiya | Sayt aylanib chiqildi: 0 ta buzilgan havola |
| 5 | Komponentlar tekisligi | O'zgarmadi |
| 6 | Responsivlik | Aylanma testlari o'tdi |
| 7 | Funksional to'g'rilik | Unit va e2e testlar bazada |
| 8 | Konsol xatolari | Brauzerda yo'q; dev serverda yuqoridagi maslahat |
| 9 | API xatolari | Baza xatosida aloqa formasi foydalanuvchiga xabar beradi |
| 10 | Baza yaxlitligi | Tashqi kalitlar; nashr etilgan maqola va jurnallarni o'chirish taqiqlangan (`onDelete: Restrict`); unikal slug, articleNo, DOI |
| 11 | Xavfsizlik | So'rovlar Prisma orqali (SQL injection yo'q); ulanish manzili faqat `.env.local` da, git-ga kirmaydi |
| 12 | Tezlik | O'qishlar keshlanadi; qidiruv indekslari va katta hajm sinovi 15-bosqichda |

## 5-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Build | `next build` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 28/28 | + moslik tartibi, barcha so'zlar sharti, annotatsiyadan topish, filtr / saralash / sahifalash, holat bosqichlari, URL parametrlarini o'qish |
| E2E testlar | `npm run test:e2e` | O'tdi, 49/49 | Production build ustida |
| Qidiruv | e2e | O'tdi | Natija, so'z ajratilishi, 3 belgidan kam, natija yo'q holati |
| Filtr va saralash | e2e | O'tdi | Forma orqali jurnal va saralash; natijalar faqat tanlangan jurnaldan |
| Ro'yxat va sahifalash | e2e | O'tdi | 1–9 / 10–16, keyingi sahifa, "Ko'p o'qilgan" bo'yicha tartib, chegaradan tashqari sahifa |
| Maqola holati | e2e | O'tdi | 4 bosqich, "Hali emas", noto'g'ri format, topilmadi |
| Accessibility (axe) | e2e | O'tdi | + qidiruv, ro'yxatning 2-sahifasi, holat sahifasi |
| Gorizontal aylanma | e2e | O'tdi | + qidiruv va maqolalar sahifasi, 4 kenglikda |

Skrinshotlar: `docs/screenshots/phase5-*.png`.

### 12 banddan iborat sifat tekshiruvi (5-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Banner, ustunlar va kartalar oldingi bosqich shablonida |
| 2 | Layout | Filtrlar 4 / 2 / 1 ustunda |
| 3 | Tipografiya | Faqat tokenlar |
| 4 | Navigatsiya | Saralash va sahifa havolalari filtrlarni saqlaydi |
| 5 | Komponentlar tekisligi | Sahifa tugmalari 40 × 40 px |
| 6 | Responsivlik | 1440 / 1024 / 768 / 375 px |
| 7 | Funksional to'g'rilik | Unit va e2e testlar |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Noto'g'ri URL parametrlari e'tiborsiz qoldiriladi (ruxsat etilgan qiymatlar ro'yxati) |
| 10 | Baza yaxlitligi | `queryArticles` imzosi 6-bosqich SQL so'roviga mos |
| 11 | Xavfsizlik | Qidiruv so'zi regexda ekranlanadi; React matnni HTML sifatida chiqarmaydi |
| 12 | Tezlik | 16 ta maqolada sezilmaydi; katta hajm uchun 6-bosqichda indeks |

## 4-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Build | `next build` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 24/24 | + iqtibos formatlari (APA, MLA, BibTeX, RIS) |
| E2E testlar | `npm run test:e2e` | O'tdi, 42/42 | Production build ustida |
| Meta teglar | e2e | O'tdi | `citation_title`, `citation_doi`, jild, sahifa, PDF manzili; muallif va muassasa ketma-ketligi; JSON-LD `ScholarlyArticle` |
| PDF ochiladi va yuklanadi | e2e | O'tdi | HTTP 200, `application/pdf`, fayl `%PDF-` bilan boshlanadi; yangi oyna ochiladi; yuklab olingan fayl nomi `AT-0961.pdf` |
| Iqtibos oynasi | e2e | O'tdi | Format almashadi, nusxalash, RIS yuklab olish, Escape yopadi |
| Mundarija va o'xshash maqolalar | e2e | O'tdi | Havola bo'limga olib boradi; o'xshash maqola ochiladi |
| Accessibility (axe) | e2e | O'tdi | Maqola sahifasida kontrastdan tashqari 0 ta buzilish |
| Gorizontal aylanma | e2e | O'tdi | Maqola sahifasi 4 kenglikda |
| Barcha havolalar | e2e | O'tdi | Saytni aylanib chiqish yangi havolalar bilan ham 0 ta xato |

Skrinshotlar: `docs/screenshots/phase4-article-{1440,375}.png`.

### 12 banddan iborat sifat tekshiruvi (4-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Maqola shabloni asl sayt o'lchamlari bo'yicha |
| 2 | Layout | Asosiy ustun + 261 px o'ng ustun; mobilda o'ng ustun matndan keyin |
| 3 | Tipografiya | Faqat tokenlar |
| 4 | Navigatsiya | Jurnal menyusi, mundarija havolalari, o'xshash maqolalar, kalit so'z qidiruvi |
| 5 | Komponentlar tekisligi | Tugmalar bir xil balandlikda (40 px) |
| 6 | Responsivlik | 1440 / 1024 / 768 / 375 px |
| 7 | Funksional to'g'rilik | Iqtibos, nusxalash, PDF ko'rish va yuklash testlangan |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Yangi server so'rovi yo'q |
| 10 | Baza yaxlitligi | Yangi fixture tiplari DATABASE_SCHEMA dagi Article, ArticleAuthor, Affiliation, ArticleFile ga mos |
| 11 | Xavfsizlik | JSON-LD `<` belgisi ekranlanadi; e-pochtalar `example.com` |
| 12 | Tezlik | Maqola sahifalari oldindan render qilinadi; PDF statik fayl |

## 3-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Build | `next build` | O'tdi | Barcha jurnal, son, maqola va statik sahifalar oldindan render qilinadi |
| Unit testlar | `npm run test` | O'tdi, 19/19 | + kontent qatlami (joriy son, saralash, qidiruv, holat, siyosat sahifalari) |
| E2E testlar | `npm run test:e2e` | O'tdi, 37/37 | Production build ustida |
| Barcha havolalar | e2e | O'tdi | `/uz` dan boshlab saytdagi har bir ichki havola ochildi: 0 ta buzilgan, 0 ta konsol xatosi |
| 3 til | e2e | O'tdi | Bosh, jurnallar, jurnal, qo'llanma sahifalari uz / en / ru |
| Karusel va tablar | e2e | O'tdi | Tugmalar, nuqtalar, strelka tugmalari |
| Qidiruv, maqola holati, aloqa formasi | e2e | O'tdi | Xato holatlari va muvaffaqiyatli yuborish |
| Accessibility (axe) | e2e | O'tdi | 5 sahifada kontrastdan tashqari 0 ta buzilish |
| Gorizontal aylanma | e2e | O'tdi | 6 sahifa x 4 kenglik |
| Noma'lum manzil | e2e | Qisman | 404 sahifasi chiqadi; dinamik yo'llarda HTTP 200 + `noindex` (Next.js `cacheComponents` xulqi) |

Skrinshotlar: `docs/screenshots/phase3-*.png`.

### 12 banddan iborat sifat tekshiruvi (3-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Shablonlar asl sayt o'lchamlari bo'yicha; rasmlar vaqtinchalik illyustratsiya |
| 2 | Layout | 848 + 261 px ustunlar, banner 330 px, hero 524 px |
| 3 | Tipografiya | Faqat tokenlar; 400 / 500 / 700 |
| 4 | Navigatsiya | Header, footer, tasma, jurnal menyusi — hammasi ishlaydi |
| 5 | Komponentlar tekisligi | Kartalar to'rda bir xil balandlikda |
| 6 | Responsivlik | 1440 / 1024 / 768 / 375 px, aylanma yo'q |
| 7 | Funksional to'g'rilik | Qidiruv, holat, forma, yo'naltirish testlangan |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Server action xatoda foydalanuvchiga xabar beradi |
| 10 | Baza yaxlitligi | Baza yo'q; fixture tiplari DATABASE_SCHEMA ga mos |
| 11 | Xavfsizlik | Forma serverda zod bilan tekshiriladi, honeypot maydoni; e-pochtalar `example.com` |
| 12 | Tezlik | Sahifalar statik yoki qisman prerender; rasmlar `next/image` |

## 2-bosqich — 2026-12-15

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| Lint / format | `npm run lint`, `npm run format:check` | O'tdi | |
| Tiplar | `npm run typecheck` | O'tdi | |
| Unit testlar | `npm run test` | O'tdi, 11/11 | + 3 tilda kalitlar bir xil, navigatsiya yo'llari |
| E2E testlar | `npm run test:e2e` | O'tdi, 18/18 | Production build ustida |
| Header (desktop) | e2e | O'tdi | 80 px, fixed; havolalar, pill, ikonkalar |
| Klaviatura | e2e | O'tdi | Birinchi Tab — "Asosiy kontentga o'tish"; mobil menyuda fokus ichkarida qoladi, Escape yopadi va fokus gamburgerga qaytadi |
| Footer akkordeon (375 px) | e2e | O'tdi | `aria-expanded`, ochiladi va yopiladi |
| Accessibility (axe, WCAG 2.1 A/AA) | e2e | O'tdi | Kontrastdan tashqari 0 ta buzilish |
| Rang kontrasti | axe | **Ogohlantirish** | 9 ta element: `--color-accent` #f5962d matni, 2.14:1 (asl sayt rangi). PROGRESS dagi savolga qarang |
| Skrinshotlar 1440 / 1024 / 768 / 375 | e2e (`toHaveScreenshot`) | O'tdi | Baza: `tests/e2e/layout.spec.ts-snapshots/` |
| Gorizontal aylanma yo'q | e2e | O'tdi | 4 kenglikda ham 320 px da |
| Konsol xatolari | skript | O'tdi | 4 kenglikda 0 ta |

Asl sayt bilan solishtirish (qo'lda, skrinshotlar bo'yicha): header balandligi, havola o'lchami,
pill, ikonkalar, mobil menyu, footer ustunlari va akkordeon o'lchamlari mos. Farqlar
DESIGN_SYSTEM.md 7-bo'limida.

Skrinshotlar: `docs/screenshots/phase2-*.png`.

### 12 banddan iborat sifat tekshiruvi (2-bosqich)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | O'lchangan qiymatlar tokenlarda; 4 kenglikda skrinshot bazasi |
| 2 | Layout | Header / footer o'lchamlari asl saytga mos |
| 3 | Tipografiya | 300 / 600 qalinliklar 400 / 500 ga almashtirildi (qaror jurnalida) |
| 4 | Navigatsiya | Bitta konfiguratsiya fayli; havolalar 3-bosqichda sahifalarga ulanadi |
| 5 | Komponentlar tekisligi | Kartalar to'rda bir xil balandlikda |
| 6 | Responsivlik | 1440 / 1024 / 768 / 375 / 320 px |
| 7 | Funksional to'g'rilik | Barcha testlar o'tdi |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | API yo'q |
| 10 | Baza yaxlitligi | Baza yo'q; fixture tiplari DATABASE_SCHEMA ga mos |
| 11 | Xavfsizlik | Dev sahifalari `noindex` va production'da yopiq |
| 12 | Tezlik | Statik prerender; rasmlar `next/image` |


## 1-bosqich — 2026-12-15

Muhit: Windows 10, Node.js v24.14.0, npm 11.9.0, Git 2.43.0. Next.js 16.5.1, React 19.3.1,
Tailwind CSS 4.3.3, next-intl 4.17.3, Vitest 5.1.2, Playwright 1.66.0 (Chromium).

| Tekshiruv | Buyruq | Natija | Izoh |
| --- | --- | --- | --- |
| O'rnatish | `npm install` | O'tdi | 0 ta zaiflik |
| Lint | `npm run lint` | O'tdi | Xato va ogohlantirish yo'q |
| Formatlash | `npm run format:check` | O'tdi | Prettier + Tailwind plagini |
| Tiplar | `npm run typecheck` | O'tdi | TS strict, `next typegen` + `tsc --noEmit` |
| Build | `npm run build` | O'tdi | `/uz`, `/en`, `/ru` va token sahifalari statik |
| Unit testlar | `npm run test` | O'tdi, 6/6 | tokens.css = DESIGN_SYSTEM.md; token ro'yxati to'liq; env validatsiyasi |
| E2E testlar | `npm run test:e2e` | O'tdi, 7/7 | Production build (`next start`) ustida, 1440 px |
| Token sahifasi DESIGN_SYSTEM ga mos | unit + e2e + skrinshot | O'tdi | Qiymatlar brauzerda hisoblangan holda; fon `#faf9f4`, matn `#282828`, hero 42 px / 700 |
| Uch tilda ochiladi (`/uz`, `/en`, `/ru`) | e2e | O'tdi | `html lang` to'g'ri; `/` har doim `/uz` ga yo'naltiradi |
| Kirill harflari Roboto bilan chiqadi | e2e + skrinshot | O'tdi | Roboto `cyrillic` subseti yuklanadi, `document.fonts.check` ijobiy |
| Konsolda xato yo'q | e2e + skrinshot skripti | O'tdi | Bosh sahifa va token sahifasida 0 ta xato (1440 va 375 px) |
| Tugmalar va til almashtirgich ishlaydi | e2e | O'tdi | Tugma bosilganda holat yangilanadi; til almashtirganda yo'l saqlanadi |

Skrinshotlar: `docs/screenshots/phase1-tokens-1440.png`, `docs/screenshots/phase1-tokens-375.png`.

## 12 banddan iborat sifat tekshiruvi (1-bosqich doirasida)

| # | Band | Natija |
| --- | --- | --- |
| 1 | Vizual aniqlik | Token qiymatlari DESIGN_SYSTEM bilan bir xil (unit test bilan qulflangan) |
| 2 | Layout | Konteyner 1231 px, 10% chekka; 1440 va 375 px da buzilish yo'q |
| 3 | Tipografiya | 11 ta rol jadvaldagi o'lcham / qalinlik bilan; lotin va kirill namunasi |
| 4 | Navigatsiya | Bosh sahifa ↔ token sahifasi, til almashtirgich; o'lik havola yo'q |
| 5 | Komponentlar tekisligi | Tugma va input 34 px, radius 4 px, padding 6 / 12 px |
| 6 | Responsivlik | 375 px da ustunlar bittaga tushadi; batafsil moslash 2-bosqichda |
| 7 | Funksional to'g'rilik | Barcha testlar o'tdi |
| 8 | Konsol xatolari | Yo'q |
| 9 | API xatolari | Bu bosqichda API yo'q |
| 10 | Baza yaxlitligi | Bu bosqichda baza yo'q (6-bosqich) |
| 11 | Xavfsizlik | `.env*` gitga kirmaydi; token sahifasi `noindex`, production'da faqat `ENABLE_DEV_PAGES=true` bilan |
| 12 | Tezlik | Sahifalar statik prerender; shrift o'z serverimizdan (`next/font`) |

## Ma'lum cheklovlar

- Hover / focus / xato holatlari hali o'lchanmagan (DESIGN_SYSTEM 6-bo'lim) — 2-bosqichda.
- Ba'zi rang qiymatlari token sahifasida qisqa shaklda ko'rinadi (`#fff`, `#ccc`, `#333`) —
  build CSS ni siqadi, qiymat bir xil.
- Vitest 5 hujjatlari Node 24.15+ ni tavsiya qiladi; o'rnatilgan v24.14.0 da hammasi ishladi,
  lekin Node ni 24 qatorining oxirgi versiyasiga yangilash tavsiya etiladi.
