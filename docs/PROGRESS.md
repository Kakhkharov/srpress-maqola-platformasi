# Jarayon (PROGRESS)

## Umumiy holat

| Bosqich | Holat |
| --- | --- |
| 0. Tadqiqot va reja | Tugadi (2026-12-15) |
| 1. Poydevor | Tugadi, tasdiqlandi (2026-12-15) |
| 2. Umumiy UI | Tugadi (2026-12-15) |
| 3. Ochiq sayt | Tugadi (2026-12-15) |
| 4. Maqola interfeysi | Tugadi (2026-12-15) |
| 5. Qidiruv | Tugadi (2026-12-15) |
| 6. Baza va backend | **Tugadi** (2026-12-15); mahalliy PostgreSQL 19 ga ulandi |
| 7. Autentifikatsiya | **Tugadi** (2026-12-15) |
| 8. Muallif kabineti | **Tugadi** (2026-12-15) |
| 9. Qo'lyozma yuborish | **Tugadi** (2026-12-15) |
| 10. Tahririyat paneli | **Tugadi** (2026-12-15) |
| 11. Taqrizchilar | **Tugadi** (2026-12-15) |
| 12. Taqriz raundlari va qarorlar | **Tugadi** (2026-12-15) |
| 13. Nashr va DOI | **Tugadi** (2026-12-15) |
| 14. Admin panel | **Tugadi** (2026-12-15) |
| 15. Sifat nazorati | **Tugadi** (2026-12-15) |
| 16. Deploy | **Tayyorgarlik tugadi**; internetga chiqarish egasining buyrug'igacha to'xtatilgan (2026-12-15) |

## O'zbekcha panel manzillari — 2026-12-24

- [x] `/uz` da panellar o'zbekcha manzilda: masalan `/uz/admin/jurnallar`, `/uz/tahririyat`, `/uz/kabinet`
  (to'liq jadval: SITE_MAP.md 6a). `/en` va `/ru` o'zgarmadi
- [x] Barcha havolalar, yo'naltirishlar, qidiruv formalari va xatlardagi havolalar yangi manzilni beradi
- [x] Eski manzillar yangisiga avtomatik o'tadi; robots.txt yangi manzillarni ham yopadi
- [x] Til almashtirgich o'sha sahifaning boshqa tildagi manzilini beradi (ID li sahifalarda ham)

## Egasi so'ragan o'zgarishlar — 2026-12-24

- [x] Tahririyat (3-bosqich) yangi kelgan qo'lyozmani taqrizsiz darhol rad eta oladi
  (`SUBMITTED -> REJECTED`); dastlabki tekshiruvda va Qaror (5-bosqich) da rad etish avvaldan bor edi
- [x] Har bir rad etish raqamli qaror sifatida saqlanadi: `AT-M-26-0001-Q1` (qo'lyozma raqami + raund)
- [x] Muallif qaror raqamini kabinetdagi qo'lyozma sahifasida va rad xatida ko'radi
- [x] Qo'lyozma formasida ixtiyoriy maydon "Avvalgi rad qarorining raqami": muallifning o'z rad
  qarorlari taklif qilinadi; boshqa yoki noto'g'ri raqam qabul qilinmaydi
- [x] Yangi jurnal muharriri avvalgi rad qarorini, jurnalini, sanasini va sababini ko'radi
- [x] Migratsiya `20261224070000_previous_decision`: avvalgi qarorlarga ham raqam berildi

## 16-bosqich — deploy tayyorgarligi

Egasi qarori (2026-12-15): hozircha sayt faqat localhostda sinab ko'riladi, deploy buyrug'ini egasi
o'zi beradi. Shu sababli hech narsa internetga chiqarilmadi; faqat kerakli vositalar tayyorlandi.

- [x] Rang kontrasti (egasi rozi): matnlarda to'q urg'u rangi `--color-accent-text: #b05a00`
      (taklif qilingan #b35c00 och fonda 4,48:1 berdi, shuning uchun bir pog'ona to'qroq, 4,6:1).
      Tugma va bezaklarda `#f5962d` qoldi. Bosh sahifa va jurnal sahifasida kontrast xatosi 0
- [x] Zaxira nusxa: `npm run backup` (baza, yuklangan fayllar, qatorlar soni)
- [x] Tiklash: `npm run restore -- <papka> --check` (sinov) va `--into <baza>`. Dev bazasida
      tiklash sinovi muvaffaqiyatli: barcha 9 jadvaldagi qatorlar soni mos keldi
- [x] Monitoring: `/api/health` (sayt va baza holati)
- [x] `npm run start:prod`: migratsiyalar va production rejimi
- [x] Namunaviy sozlamalar `deploy/`: nginx (TLS), systemd, cron (eslatmalar, zaxira, haftalik
      tiklash sinovi), Windows rejalashtiruvchisi uchun skript
- [x] Qo'llanma: `docs/DEPLOYMENT.md`

Qolgan ochiq savol: maqola sahifasidagi bajarilmagan bosqich doirachalari (oq raqam, kulrang fon)
kontrasti 1,45:1.

## 15-bosqich — sifat nazorati

### Bajarildi

- [x] Xavfsizlik sarlavhalari barcha javoblarda: Content-Security-Policy (faqat o'z saytidan
      resurslar, saytni boshqa saytga joylashtirish taqiqlangan), X-Frame-Options, X-Content-Type-Options,
      Referrer-Policy, Permissions-Policy, Cross-Origin-Opener-Policy; HTTPS da HSTS. "X-Powered-By" olib tashlandi
- [x] Paketlar tekshiruvi (`npm audit`): Prisma CLI ichidagi `effect` paketidagi 3 ta xavfli zaiflik
      tuzatilgan versiyaga (3.22.6) o'tkazildi. Natija: 0 zaiflik
- [x] Barcha server amallari va API yo'llarida foydalanuvchi va rol tekshiruvi qayta ko'rildi.
      Aloqa formasiga cheklov qo'shildi: bitta manzildan soatiga 10 ta xabar
- [x] SEO: `robots.txt` (kabinet, tahririyat, admin va API yopiq), `sitemap.xml` (barcha ochiq
      sahifalar 3 tilda, har biri til muqobillari bilan), har bir sahifada canonical havola
      (sarlavhada), hreflang muqobillari
- [x] Kirish imkoniyati (WCAG 2.1 AA): kabinet, yuborish, tahririyat, taqrizchi, nashr va barcha admin
      sahifalari hamda kirish formalari axe bilan tekshirildi. Xato yo'q (rang kontrastidan tashqari, pastda)
- [x] Tezlik (production build, lokal): bosh sahifa LCP 0,69 s, jurnal sahifasi 0,45 s, maqola 0,58 s;
      har sahifada JavaScript taxminan 160 KB (siqilgan)
- [x] 12-bosqichdagi beqaror taqrizchi testi: sababi topilgan (test bazasi), 3 marta ketma-ket o'tdi

### Egasi hal qilishi kerak: rang kontrasti

Urg'u rangi (to'q sariq `#f5962d`) oq yoki och fonda matn sifatida 2,1–2,3:1 kontrastga ega,
WCAG AA esa 4,5:1 talab qiladi. Bu "Barchasini ko'rish" havolalari, maqola turi va ba'zi
sarlavhalarda uchraydi. Shuningdek maqola sahifasidagi bajarilmagan bosqich doirachalari (oq raqam,
kulrang fon) 1,45:1. Taklif: matn uchun urg'u rangining to'qroq varianti (masalan `#b35c00`,
taxminan 4,6:1), tugma va bezaklarda hozirgi rang qoladi. Dizaynni o'zgartirmaslik qoidasi tufayli
egasining roziligisiz o'zgartirilmadi.

## 14-bosqich — admin panel

### Bajarildi

- [x] `/admin` — faqat administratorlar uchun (boshqalarga "sahifa topilmadi"). Kabinet menyusida
      "Boshqaruv" yorlig'i. Yetti bo'lim:
  - **Umumiy holat**: hisoblar, administratorlar, bloklanganlar, qo'lyozmalar, maqolalar, murojaatlar
  - **Foydalanuvchilar va rollar**: ism, e-pochta yoki tashkilot bo'yicha qidirish; har bir
    odamning sahifasi: sayt roli (foydalanuvchi yoki administrator), jurnal rollari berish va olib
    tashlash, hisobni sabab bilan bloklash va blokdan chiqarish, harakatlar tarixi. O'zingizning
    rolingizni o'zgartira yoki o'zingizni bloklay olmaysiz
  - **Jurnallar va sonlar**: nomi, qisqa tavsif (3 tilda), bosh muharrir, ISSN, tartib; yangi
    son qo'shish (jild avtomatik yaratiladi); Online First maqolalarni songa o'tkazish
  - **Sayt matnlari**: ma'lumot sahifalarining sarlavha, qisqa mazmun, bo'lim matnlari va
    ro'yxatlari (3 tilda); aloqa bo'limlarining nomi, tavsifi va e-pochtasi; bosh sahifa
    slaydlarining sarlavha va matni. Saqlangandan keyin sayt darhol yangilanadi
  - **Murojaatlar**: aloqa formasi orqali kelgan xabarlar
  - **SEO va sozlamalar**: sayt tavsifi va kalit so'zlar (3 tilda), Google va Yandex tasdiqlash
    kodlari (meta teglar)
  - **Audit jurnali**: barcha muharrir, taqrizchi va admin harakatlari; harakat turi va odam
    bo'yicha saralash
- [x] Bloklangan hisob barcha qurilmalarda chiqariladi va kirishda "Bu hisob bloklangan" xabarini oladi
- [x] Har bir admin harakati bitta tranzaksiyada audit jurnaliga yoziladi

### Ruxsatlar matritsasi

| Harakat | Muallif | Taqrizchi | Muharrir | Bosh muharrir | Nashr xodimi | Administrator |
| --- | --- | --- | --- | --- | --- | --- |
| Qo'lyozma yuborish, o'z tarixini ko'rish | ha | ha | ha | ha | ha | ha |
| Tahririyat navbati, holat, izoh (o'z jurnali) | — | — | ha | ha | — | ha |
| Boshqa muharrirni biriktirish, taqrizchi arizalari | — | — | — | ha | — | ha |
| Taqriz yozish (taklif qilinganda) | — | ha | — | — | — | — |
| Nashrga tayyorlash va nashr qilish | — | — | — | ha | ha | ha |
| Admin panel (rollar, bloklash, kontent, SEO, audit) | — | — | — | — | — | ha |

Hech kim o'z qo'lyozmasini tahrir qila, taqriz qila yoki nashr qila olmaydi.

### Sinab ko'rish

O'zingizni administrator qiling (`npm run user:role -- <e-pochta> ADMIN`), keyin kabinetda
"Boshqaruv" yorlig'ini oching: http://localhost:3000/uz/admin

## 13-bosqich — nashrga tayyorlash, nashr qilish, DOI

### Bajarildi

- [x] "Nashr" bo'limi `/production`: jurnalning PRODUCTION rolidagi xodimlari, bosh muharrirlar
      va administratorlar uchun. Qabul qilingan va tayyorlanayotgan qo'lyozmalar, yaqinda nashr
      qilinganlar. Hech kim o'z qo'lyozmasini nashr qila olmaydi
- [x] "Nashrga tayyorlashni boshlash": holat "Nashrga tayyorlanmoqda", muallifga xat
- [x] Nashr formasi: uch tilda sarlavha, annotatsiya va kalit so'zlar (qo'lyozmadan
      to'ldirilgan), sahifalar, son tanlash yoki Online First, yakuniy PDF (20 MB gacha, haqiqiy
      PDF ekani tekshiriladi)
- [x] Nashr qilish bitta tranzaksiyada: maqola raqami (jurnal qisqa nomi va keyingi raqam,
      masalan `AT-1002`), DOI (`<prefiks>/at-1002`), mualliflar, affiliatsiyalar, qidiruv
      matni, PDF, qo'lyozma "Nashr qilingan" holatida. Sayt keshi yangilanadi va maqola darhol
      jurnal, qidiruv va maqola sahifasida chiqadi
- [x] PDF `/api/article-files/{id}` orqali ochiq beriladi (ochiq kirish)
- [x] Muallifga "Maqolangiz nashr qilindi" xati DOI va havola bilan
- [x] Crossref deposit XML (5.3.1) yuklab olish: DOI ni Crossref da ro'yxatdan o'tkazish uchun
- [x] Sozlamalar: `DOI_PREFIX` (hozircha namunaviy `10.00000`), `CROSSREF_DEPOSITOR_NAME`,
      `CROSSREF_DEPOSITOR_EMAIL`

### Egasi hal qilishi kerak

- Haqiqiy DOI prefiksi: Crossref a'zoligidan keyin beriladi. `.env.local` da
  `DOI_PREFIX=10.xxxxx` qilib yoziladi. Crossref ga avtomatik yuborish (API) a'zolik va
  login-parol talab qiladi; hozircha XML fayl qo'lda yuklanadi.

### Sinab ko'rish

1. O'zingizga nashr rolini bering: `npm run user:role -- <e-pochta> <jurnal-slug> PRODUCTION`
   (bosh muharrirda bu huquq bor).
2. Qo'lyozmani "Qabul qilingan" holatiga o'tkazing (tahririyat).
3. Kabinetda "Nashr" bo'limini oching, tayyorlashni boshlang, PDF yuklab nashr qiling.

## 12-bosqich — taqriz raundlari, qaror xatlari, eslatmalar

### Bajarildi

- [x] Yangi jadvallar va ustunlar (migratsiya `20261215060000_decisions`): `Submission.round`
      (raund raqami), Decision (har raund qarori va muharrir xati), SubmissionVersion (qayta
      ishlangan versiya va muallifning taqrizchilarga javobi), `ReviewAssignment.remindedAt` va
      `overdueAt` (eslatma yuborilgan vaqt)
- [x] Qaror xati: "Qaror kutilmoqda" holatidan qabul, qayta ishlash yoki rad etishga o'tish
      raundni yopadi. Muallifga xatda muharrir xabari va shu raunddagi taqrizchilarning
      muallifga izohlari boradi: "1-taqrizchi", "2-taqrizchi", ismsiz. Tavsiya va maxfiy izoh
      muallifga ko'rsatilmaydi
- [x] Muallif sahifasida "Qarorlar va taqrizlar" bo'limi: har raund qarori, muharrir xabari,
      taqrizchilar izohlari va muallifning javobi
- [x] Qayta ishlangan versiyani yuborish: "Qayta ishlash so'ralgan" holatida muallif sahifasida
      forma (taqrizchilarga javob, qayta ishlangan qo'lyozma Word fayli, boshqa fayllar).
      Fayllar yangi versiya raqami bilan saqlanadi, qo'lyozma yana "Taqrizda", raund +1.
      Mas'ul muharrirga (yoki taqrizchilarni taklif qilgan muharrirga) xabarnoma
- [x] Yangi raundda taqrizchilarni qayta taklif qilish mumkin; muharrir sahifasida takliflar
      raund bo'yicha va muallif javoblari ko'rinadi. Taqrizchi muallif javobini va yangi
      versiya fayllarini ko'radi. Eski raund taqrizini yopilgan raundga yuborib bo'lmaydi
- [x] Eslatmalar: javobsiz taklif 3 kundan keyin, qabul qilingan taqriz muddatidan 3 kun oldin
      bitta eslatma; muddati o'tganda taqrizchiga xat va muharrirga xabarnoma (bir marta).
      Muharrir sahifasida "Eslatma yuborish" tugmasi
- [x] Eslatmalarni yuboruvchi buyruq: `npm run reviews:remind`

### Eslatmalarni avtomatik ishga tushirish

Buyruqni muntazam, masalan har soatda, Windows Task Scheduler bilan ishga tushirish kerak.
Task Scheduler da yangi vazifa: dastur `npm.cmd`, argumentlar `run reviews:remind`, ishchi
papka loyiha papkasi. Serverga ko'chirilganda (16-bosqich) cron bilan sozlanadi.

### Sinab ko'rish

1. Qo'lyozmani taqrizga yuboring, taqrizchi taqriz yozsin (11-bosqich).
2. Muharrir "Qaror kutilmoqda", keyin "Qayta ishlash so'ralgan" holatini xabar bilan tanlaydi.
3. Muallif sahifasida qaror va taqriz ko'rinadi; qayta ishlangan versiyani yuboring.
4. Muharrir 2-raundda taqrizchini yana taklif qiladi.

## 11-bosqich — taqrizchilar

### Bajarildi

- [x] Yangi jadvallar (migratsiya `20261215050000_reviewers`): ReviewerApplication (taqrizchi
      arizasi, har jurnal uchun bitta) va ReviewAssignment (taklif, muddat, javob va taqrizning
      o'zi: tavsiya, muallifga izoh, muharrirga maxfiy izoh)
- [x] "Taqrizchi bo'lish" sahifasida onlayn ariza: jurnallar, ilmiy daraja, mutaxassislik,
      qisqa CV, xabar, maxfiylik roziligi. Kirmagan odamga "kiring yoki ro'yxatdan o'ting".
      Oldingi arizalar holati shu yerda ko'rinadi
- [x] Arizalar ro'yxati `/editor/reviewers` (bosh muharrir va administrator): tasdiqlash
      foydalanuvchiga jurnal REVIEWER rolini beradi; arizachiga xat boradi (tasdiq yoki rad)
- [x] Muharrir qo'lyozma sahifasida "Taqrizchilar" bo'limi: qo'lyozma "Taqrizda" bo'lganda
      jurnal taqrizchisini muddat bilan taklif qilish (standart 21 kun, ertadan 90 kungacha);
      taqrizchiga xat va xabarnoma. Taklif holati, rad sababi, yuborilgan taqriz ko'rinadi;
      javobsiz yoki qabul qilingan taklifni bekor qilish mumkin
- [x] Taqrizchiga muallif ham, hammuallif ham (e-pochta bo'yicha), muharrirning o'zi ham taklif
      qilinmaydi
- [x] Taqrizchi kabineti `/reviewer` ("Taqrizlarim"): takliflar jadvali; qo'lyozma sahifasida
      faqat sarlavha, annotatsiya, jurnal va raqam. Mualliflar ismi, muassasasi, e-pochtasi
      ko'rsatilmaydi (ikki tomonlama anonim taqriz)
- [x] Taklifni qabul qilish yoki sabab bilan rad etish. Fayllar faqat qabul qilingandan keyin
      ochiladi va neytral nom bilan yuklanadi (`<raqam>-manuscript-v1.docx`), asl fayl nomi
      muallifni oshkor qilmaydi
- [x] Taqriz formasi: tavsiya (qabul, kichik tuzatish, jiddiy qayta ishlash, rad), muallifga
      izoh (kamida 50 belgi), muharrirga maxfiy izoh. Yuborilganda muharrirga xabarnoma
- [x] Har bir ariza qarori, taklif, javob, bekor qilish va taqriz AuditLog ga yoziladi
- [x] Kabinet menyusida "Taqrizlarim" bo'limi (faqat taqrizchilarga); tahririyat navbatida
      bosh muharrir uchun "Taqrizchi arizalari" havolasi

### Sinab ko'rish

1. Ikkinchi hisob bilan `/uz/becomeReviewer` sahifasida ariza yuboring.
2. Bosh muharrir hisobida (10-bosqichdagi buyruq bilan) "Tahririyat", keyin "Taqrizchi
   arizalari" ni oching va arizani tasdiqlang.
3. Qo'lyozmani "Dastlabki tekshiruv", keyin "Taqrizda" holatiga o'tkazing va taqrizchini
   taklif qiling.
4. Taqrizchi hisobida "Taqrizlarim" ni oching, taklifni qabul qiling va taqriz yozing.

### Eslatma

Taqrizlarni muallifga yetkazish, qaror xatlari, qayta ko'rib chiqish raundlari va muddat
eslatmalari 12-bosqichda.

## 10-bosqich — tahririyat paneli

### Bajarildi

- [x] Yangi jadvallar (migratsiya `20261215040000_editorial`): `Submission.handlingEditorId`
      (mas'ul muharrir), SubmissionNote (ichki izohlar), AuditLog (kim, nima, qachon)
- [x] Navbat `/editor`: foydalanuvchi muharrir bo'lgan jurnallarning yuborilgan qo'lyozmalari.
      Bosqichlar (yangi, dastlabki tekshiruv, taqrizda, qaror kutilmoqda, qayta ishlashda,
      qabul qilingan, yopilgan) sonlari bilan; jurnal, "faqat menga biriktirilganlar", qidiruv
      (sarlavha, raqam, muallif familiyasi), tartib, sahifalash
- [x] Qo'lyozma sahifasi `/editor/{id}`: barcha ma'lumotlar, yuborgan muallif va e-pochtasi,
      mualliflar, muharrirga xabar, fayllarni yuklab olish, holatlar tarixi (kim o'zgartirgani bilan)
- [x] Holatni o'zgartirish: faqat ish jarayoni ruxsat bergan keyingi holatlar. Rad etish va
      qayta ishlash so'rovi uchun muallifga xabar majburiy. Muallifga xat (uning tilida) va
      kabinetda xabarnoma boradi
- [x] Mas'ul muharrir: bosh muharrir va administrator jurnalning istalgan muharririni
      biriktiradi; oddiy muharrir biriktirilmagan qo'lyozmani o'ziga oladi yoki qaytaradi.
      Biriktirilgan muharrirga xabarnoma
- [x] Ichki izohlar: faqat jurnal muharrirlari ko'radi, muallif hech qachon ko'rmaydi
- [x] Manfaatlar to'qnashuvi: muharrir o'z qo'lyozmasini navbatda ko'rmaydi, ochib ham,
      qaror ham qabul qila olmaydi, unga mas'ul ham bo'lmaydi
- [x] Har bir holat o'zgarishi va biriktirish AuditLog ga yoziladi
- [x] Kabinet menyusida "Tahririyat" bo'limi (faqat muharrir va administratorlarga)

### Sinab ko'rish

1. Ikkinchi hisob bilan qo'lyozma yuboring.
2. O'zingizga bosh muharrir rolini bering:
   `npm run user:role -- <e-pochtangiz> <jurnal-slug> CHIEF_EDITOR`
   (jurnal slug manzildan olinadi, masalan `/uz/journal/<slug>`).
3. Kabinetda "Tahririyat" bo'limini oching.

### Eslatma

Taqrizchilar va taqriz raundlari 11–12-bosqichlarda. Hozircha muharrir "Taqrizda" va "Qaror
kutilmoqda" holatlarini qo'lda o'tkazadi.

## 9-bosqich — qo'lyozma yuborish

### Bajarildi

- [x] Bitta sahifali forma `/submit-manuscript` (asl saytdagi maydonlar): jurnal, son turi,
      qo'lyozma turi, sarlavha, tadqiqot sohasi, yili, davomiyligi, mamlakat, annotatsiya,
      muharrirga xabar, mualliflar bloklari (qo'shish / olib tashlash, bitta mas'ul muallif),
      fayllar, deklaratsiya belgisi. Birinchi muallif bloki profildan to'ldiriladi
- [x] Qoralama: "Qoralamani saqlash" istalgan vaqtda (faqat jurnal va sarlavha kerak).
      Manzil `?draft=...` bo'ladi, keyin "Qo'lyozmalarim" yoki qo'lyozma sahifasidan
      "Tahrirlashni davom ettirish". Qoralamani tasdiq belgisi bilan o'chirish mumkin
- [x] Yuborish: avval qoralama saqlanadi (fayllar yo'qolmaydi), keyin barcha majburiy maydonlar,
      qo'lyozma fayli va deklaratsiya tekshiriladi. Xato bo'lsa birinchi xato maydonga fokus
      o'tadi. Muvaffaqiyatda raqam beriladi, tasdiq xati yuboriladi, qo'lyozma sahifasiga o'tadi
- [x] Fayllar: faqat MS Word (.doc, .docx), har biri 10 MB gacha, jami 10 ta. Brauzer
      kengaytma va hajmni darhol tekshiradi; server fayl ichidagi imzoni ham tekshiradi
      (nomi o'zgartirilgan PDF qabul qilinmaydi). Yangi qo'lyozma fayli eskisining o'rnini oladi
- [x] Fayl ombori yopiq: `UPLOAD_DIR` (sukut bo'yicha `.data/uploads`), `public/` dan tashqarida.
      Yuklab olish `/api/files/{id}` orqali, faqat muallif, jurnal muharrirlari va administrator.
      Boshqalarga "topilmadi" (404)
- [x] "Tadqiqotingizni yuboring" sahifasida va kabinetda formaga havola

### Eslatma

- Annotatsiya oddiy matn (xatboshilar bo'sh qator bilan). Asl saytdagi rich text muharriri
  qo'shilmadi: tashqi kutubxona kerak bo'ladi va xavfsizlik tekshiruvini murakkablashtiradi.
- Fayllar hozir kompyuterdagi papkada saqlanadi. Serverga chiqarishda (16-bosqich) S3-mos
  omborga o'tkazish mumkin; `src/server/storage` dagi uchta funksiya almashtiriladi xolos.
  `.data/uploads` papkasini baza bilan birga zaxiralash kerak.

## 8-bosqich — muallif kabineti

### Bajarildi

- [x] Yangi jadvallar (migratsiyalar `20261215030000_submissions`, `20261215031000_manuscript_seq`):
      Submission (qo'lyozma), SubmissionAuthor, SubmissionFile, SubmissionEvent (holatlar
      tarixi), Notification (xabarnoma). Qo'lyozma raqami har jurnal uchun alohida, atomar
      hisoblagich bilan beriladi (masalan `ATJ-M-26-0007`)
- [x] Holatlar qoidalari `src/server/services/submission-status.ts`: 11 holat, qaysi holatdan
      qaysiga o'tish mumkinligi va kim o'tkazishi (muallif, muharrir, nashrga tayyorlovchi).
      Har bir o'tish tarixga yoziladi; boshqa odam o'zgartirsa muallifga xabarnoma boradi
- [x] Kabinet `/account`: holat guruhlari bo'yicha sonlar (qoralama, sizdan javob kutilmoqda,
      ko'rib chiqilmoqda, nashr etilgan, yopilgan), oxirgi 5 qo'lyozma, yangi xabarnomalar
- [x] Qo'lyozmalarim `/onlineSubmission/history`: guruh bo'yicha filtr, sahifalash
- [x] Qo'lyozma sahifasi `/onlineSubmission/history/{id}`: holat va uning izohi, raqam, jurnal,
      tur, holatlar tarixi (muharrir izohlari bilan), annotatsiya, mualliflar, fayllar.
      Qaror chiqquncha muallif qo'lyozmani tasdiq belgisi bilan qaytarib olishi mumkin
- [x] Xabarnomalar `/account/notifications`, "hammasini o'qilgan deb belgilash"; o'qilmaganlar
      soni kabinet menyusida
- [x] Profil va parol `/account/profile` ga ko'chdi; kabinet bo'limlari uchun umumiy menyu
- [x] Muallif faqat o'z qo'lyozmalarini ko'radi: barcha so'rovlar muallif bo'yicha filtrlanadi,
      begona qo'lyozma manzili "sahifa topilmadi" ko'rsatadi
- [x] Namunaviy ma'lumot: `npm run demo:submissions -- <email>` (6 ta turli holatdagi qo'lyozma)

### Eslatma

Qo'lyozmani sayt orqali yuborish formasi 9-bosqichda, muharrir harakatlari 10-bosqichda.
Ungacha kabinetni namunaviy ma'lumot bilan ko'rish mumkin.

## 7-bosqich — foydalanuvchilar va kirish

### Bajarildi

- [x] Better Auth 1.7.30 (Prisma adapteri), Nodemailer 10 (SMTP). Sessiyalar bazada, 7 kun
- [x] Yangi jadvallar (migratsiya `20261215020000_accounts`): User (profil maydonlari bilan),
      Session, Account (parol xeshi), Verification (kodlar xeshlangan holda), JournalMembership
      (jurnal bo'yicha rol), RateLimit
- [x] Ro'yxatdan o'tish `/registration`: asl saytdagi maydonlar (e-pochta, parol, tasdiqlash,
      unvon, lavozim, ism, familiya, muassasa, kafedra, manzil, indeks, mamlakat, 2 rozilik).
      Keyin e-pochta 6 xonali kod bilan tasdiqlanadi va foydalanuvchi avtomatik kiradi
- [x] Kirish `/login`: ikki usul — e-pochtaga keladigan bir martalik kod (asl saytdagi "Get OTP")
      yoki parol. Tasdiqlanmagan hisob parol bilan kirsa, kod yuboriladi. Kirgandan keyin
      so'ralgan sahifaga qaytadi (faqat sayt ichidagi manzillar)
- [x] Parolni tiklash `/forgotPassword`: kod + yangi parol; boshqa qurilmalardagi seanslar yopiladi
- [x] Shaxsiy kabinet `/account`: rollar, profilni tahrirlash, parolni o'zgartirish, chiqish
- [x] Rollar: sayt darajasida USER (muallif) va ADMIN; jurnal darajasida bosh muharrir, muharrir,
      taqrizchi, nashrga tayyorlovchi. Qoidalar `src/server/services/permissions.ts` da
- [x] `/admin` — foydalanuvchilar ro'yxati, faqat admin uchun (boshqalarga 404). Rollar hozircha
      buyruq bilan beriladi: `npm run user:role -- <email> ADMIN` yoki
      `npm run user:role -- <email> <jurnal-slug> EDITOR`
- [x] Xavfsizlik: kodlar xeshlangan, 10 daqiqa amal qiladi, 3 ta noto'g'ri urinishdan keyin
      bekor bo'ladi; urinishlar limiti bazada (e-pochta va IP bo'yicha); hisob bor-yo'qligi
      oshkor qilinmaydi (noma'lum manzilga ham "kod yuborildi" deyiladi, mavjud e-pochta bilan
      qayta ro'yxatdan o'tilsa egasiga ogohlantirish xati boradi)
- [x] Xatlar sahifa tilida (uz/en/ru). SMTP sozlanmaguncha xatlar `.data/mail` papkasiga
      yoziladi va `/uz/dev/mail` sahifasida ko'rinadi

### Egasi hal qilishi kerak

1. **Pochta xizmati.** Haqiqiy xat yuborish uchun SMTP ma'lumotlari kerak (masalan, domen
   pochtasi, Gmail ilova paroli, Brevo yoki Resend). `.env.local` ga `SMTP_HOST`, `SMTP_PORT`,
   `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` yoziladi; kod o'zgarmaydi
2. **Birinchi admin.** Ro'yxatdan o'tgach: `npm run user:role -- <sizning e-pochtangiz> ADMIN`
3. **Deploy (16-bosqich) uchun eslatma:** IP bo'yicha limit `X-Forwarded-For` sarlavhasiga
   tayanadi; nginx uni `proxy_set_header X-Forwarded-For $remote_addr` bilan qayta yozishi shart

## 6-bosqich — baza va backend

### Bajarildi

- [x] Prisma 7.10.1 (oxirgi barqaror versiya; 8-versiya hali sinovda), PostgreSQL drayveri `pg`
- [x] Sxema `prisma/schema.prisma`: Journal, Volume, Issue, Article, ArticleAuthor, Affiliation,
      ArticleFile, ArticleSearch, EditorialMember, Reviewer, Department, Page, HeroSlide,
      ContactMessage. Uch tilli matnlar JSON maydonda (`{"uz","en","ru"}`)
- [x] Birinchi migratsiya `prisma/migrations/20261215000000_init`
- [x] Seed: barcha namunaviy kontent bazaga yoziladi (`npm run db:seed`); qayta ishga tushirilsa
      ma'lumot ikkilanmaydi
- [x] Kontent qatlami (`src/server/content`) endi bazadan o'qiydi; sahifalar o'zgarmadi.
      Har bir o'qish keshlanadi (`"use cache"`, teg `content`), sahifalar build vaqtida tayyorlanadi
- [x] Qidiruv bazada: har maqola uchun kichik harfga o'tkazilgan qidiruv matni (`ArticleSearch`),
      moslik og'irliklari 5-bosqichdagidek
- [x] Aloqa formasi xabarlari `ContactMessage` jadvaliga yoziladi (`.data` fayli endi kerak emas)
- [x] Testlar uchun o'rnatishsiz vaqtinchalik PostgreSQL (PGlite): unit va e2e testlar har safar
      toza, seed qilingan bazada ishlaydi
- [x] Ishlab chiqish uchun mahalliy baza: `npm run db:dev` (ma'lumot `.data/pglite` da saqlanadi,
      5433-port). Ulanish manzili `.env.local` da

### Egasi hal qilishi kerak

1. ~~Doimiy baza~~ — hal qilindi: egasi PostgreSQL 19 ni o'rnatdi (2026-12-15). Dev server
   `maqola_platforma` bazasida ishlaydi; parol faqat `.env.local` da (git-ga kirmaydi).

## 5-bosqich — qidiruv va ro'yxatlar

### Bajarildi

- [x] Bitta so'rov funksiyasi `queryArticles`: qidiruv, filtrlar (jurnal, maqola turi, yil, Online First),
      saralash (moslik, eng yangi, ko'p o'qilgan, sarlavha) va sahifalash. 6-bosqichda xuddi shu
      imzo bilan PostgreSQL to'liq matnli qidiruviga almashtiriladi
- [x] Qidiruv uch tildagi sarlavha, annotatsiya, kalit so'zlar, mualliflar, DOI va raqam bo'yicha;
      bir necha so'z yozilsa, hammasi mos kelishi kerak. Moslik og'irligi: raqam / DOI > sarlavha >
      kalit so'z > muallif > annotatsiya
- [x] Natijada topilgan so'zlar sariq fon bilan ajratiladi, annotatsiyadan mos parcha ko'rsatiladi
- [x] Qidiruv formasi filtrlar bilan; JavaScript o'chiq bo'lsa ham ishlaydi (oddiy GET forma)
- [x] Maqolalar va Online First ro'yxatlari (umumiy va jurnal bo'yicha): saralash havolalari,
      "16 tadan 1–9" yozuvi, sahifalash (oldingi / keyingi, raqamlar, "…"). Chegaradan tashqari
      sahifa raqami oxirgi sahifani ko'rsatadi
- [x] Maqola holati: raqam formati tekshiriladi (AT-1001), bosqichlar chizig'i: yuborilgan, qabul
      qilingan, onlayn e'lon qilingan, sonda nashr etilgan, sanalari bilan
- [x] Bo'sh va xato holatlari: 3 belgidan kam, noto'g'ri raqam formati, topilmadi, natija yo'q
      (maslahat bilan)
- [x] Yangi token: `--color-highlight` (topilgan so'z foni)

## 4-bosqich — maqola interfeysi

### Bajarildi

- [x] Asl saytning maqola sahifasi o'lchandi: tur va jild / son / DOI qatori, sarlavha (32 / 500),
      mualliflar (bosh harfli doira), e-pochta, "Muassasalar" ochiladigan bloki, sanalar qatori,
      bo'lim sarlavhalari (19.2 / 500, to'q sariq, katta harf), kalit so'z belgilari (to'q ko'k fon)
- [x] Kontent: 4 ta maqolaga to'liq matn qo'shildi (annotatsiya, kalit so'zlar, muassasalar,
      yuborilgan / qabul qilingan sanalar, Kirish / Usullar / Natijalar / Xulosa, adabiyotlar) uch
      tilda. Qolgan maqolalarda "to'liq matn hali joylanmagan" yozuvi chiqadi
- [x] Maqola sahifasi: jurnal menyusi, sarlavha kartasi, sanalar va APA iqtibos qatori, to'liq matn;
      o'ng ustunda jurnal muqovasi, ko'rishlar soni, PDF, iqtibos, havolani nusxalash,
      "Shu maqolada" mundarijasi va "O'xshash maqolalar" (bir jurnal, umumiy kalit so'zlar)
- [x] Kalit so'z bosilganda shu so'z bo'yicha qidiruv ochiladi
- [x] Iqtibos oynasi: APA 7, MLA 9, BibTeX, RIS; nusxalash, .ris va .bib fayl yuklab olish
      (`src/lib/citation.ts`, 5 ta unit test)
- [x] PDF: namunaviy PDF fayllar `public/samples/pdf/` da (`npm run pdf:samples` qayta yaratadi);
      "PDF ni ko'rish" yangi oynada ochadi, "PDF ni yuklab olish" faylni `AT-0961.pdf` nomi bilan yuklaydi
- [x] Google Scholar uchun `citation_*` meta teglar (sarlavha, mualliflar va ularning muassasalari
      ketma-ket, sana, jurnal, ISSN, jild, son, sahifalar, DOI, PDF manzili, kalit so'zlar),
      Open Graph, canonical va til muqobillari; schema.org `ScholarlyArticle` JSON-LD

### Egasi hal qilishi kerak

1. **Haqiqiy DOI prefiksi.** Hozir `10.00000/sample...` — Crossref a'zoligidan keyin almashtiriladi.
2. **PDF va to'liq matn** 6-bosqichda baza va fayl saqlash orqali yuklanadi; hozirgilar namuna.
3. Avvalgi ochiq savollar (to'q sariq kontrast, bo'lim e-pochtalari) o'z kuchida.

## 3-bosqich — ochiq sayt

### Bajarildi

- [x] Asl saytning sahifa shablonlari o'lchandi: bosh sahifa hero (524 px), sahifa banneri (330 px),
      jurnal sarlavhasi (48 px menyu + 320 px banner + tezkor havolalar), 848 / 261 px ustunlar,
      statik sahifa matni (14 / 22), aloqa formasi. 21 ta yangi token
- [x] Kontent qatlami kengaytirildi: jild, son (oddiy va maxsus), maqola, tahririyat, taqrizchilar,
      bo'limlar, statik sahifalar, hero slaydlari. Hammasi `src/server/content` orqali; matnlar
      o'zimiz yozgan namunalar (2 jurnal, 4 jild, 7 son, 16 maqola, 14 statik sahifa)
- [x] Bosh sahifa: karusel (avtomatik aylanmaydi), tasma, jurnallar + maqola holati + taqrizchi
      kartalari, Online First, maxsus son, maqolalar (tablar), tahririyat
- [x] Jurnallar, joriy sonlar, maxsus sonlar, arxiv, Online First, maqolalar, tahririyat,
      taqrizchilar sahifalari
- [x] Jurnal sahifasi, jild, son, maqola (asosiy ma'lumotlar), jurnal bo'yicha arxiv / maxsus son /
      Online First / tahririyat / ko'p o'qilgan; `current-issue` oxirgi songa yo'naltiradi
- [x] 14 ta statik va siyosat sahifasi ("Shu sahifada" mundarijasi bilan), Xizmatlar va
      Siyosatlar markaziy sahifalari
- [x] Qidiruv (kamida 3 belgi, uch tilda), maqola holati (raqam bo'yicha), aloqa formasi
      (zod tekshiruvi; xabarlar 6-bosqichgacha `.data/contact-messages.jsonl` fayliga yoziladi)
- [x] Kirish va "Taqrizchi bo'lish" sahifalari: hisoblar 7-bosqichda; hozircha aloqa yo'llari
- [x] Barcha header va footer havolalari ishlaydi (e2e testda sayt to'liq aylanib chiqiladi)

### Egasi hal qilishi kerak

1. **To'q sariq matn kontrasti** (2-bosqichdan ochiq savol): #f5962d yoki to'qroq #b45f06.
2. **Namunaviy kontent.** Jurnallar, maqolalar, odamlar, siyosat matnlari va rasmlar — vaqtinchalik.
   Haqiqiy matn va rasmlar 6-bosqichda baza orqali kiritiladi.
3. **Bo'lim e-pochtalari** hozircha `@example.com`. Haqiqiy manzillar kerak.

## 2-bosqich — umumiy UI komponentlari

### Bajarildi

- [x] Asl saytning header, mobil menyu, footer, tasma, maqola / jurnal / promo kartalari
      1440 / 1024 / 768 / 375 px da o'lchandi (computed style; kontent ko'chirilmadi)
- [x] 43 ta yangi token (`tokens.css` va DESIGN_SYSTEM.md 1- va 6-bo'limlari)
- [x] `SiteHeader`: fixed 80 px, havolalar, "Qo'lyozma yuborish" pill, UZ / EN / RU, 3 ikonka;
      "Asosiy kontentga o'tish" havolasi
- [x] `MobileMenu` (1024 px va pastda): dialog, fokus tuzog'i, Escape, fon aylanmasi bloklanadi
- [x] `SiteFooter` + `FooterAccordion`: 1025 px dan keng 4 ustun, pastda akkordeon
- [x] `Ribbon` ("Jurnallar | Xizmatlar | Siyosatlar"), `Button` / `ButtonLink` (default, pill,
      CTA to'q sariq, CTA teal), `TextField` / `SelectField` (majburiy, izoh, xato holatlari)
- [x] `ArticleCard`, `JournalCard`, `PromoCard`, `SectionHeading` ("Barchasini ko'rish")
- [x] Kontent qatlami boshlandi: `src/server/content` (tiplar + namunaviy fixture, 2 jurnal,
      4 maqola — o'zimiz yozgan)
- [x] Navigatsiya bitta faylda: `src/config/navigation.ts`
- [x] Lokallashtirilgan 404 sahifasi; `/[locale]/dev/components` ko'rgazma sahifasi
- [x] Testlar: unit 11, e2e 18 (klaviatura, mobil menyu, akkordeon, axe, 4 kenglikda skrinshot)

### Egasi hal qilishi kerak

1. **To'q sariq matn kontrasti.** `--color-accent` (#f5962d) och fonda 2.14:1 — WCAG AA talabi
   4.5:1. Asl saytdagidek qoldirildi. Variantlar: shunday qoldirish yoki matn uchun to'qroq
   sariq (masalan, #b45f06, 4.6:1) qo'shish.
2. Header va footerdagi havolalar 3-bosqich sahifalariga olib boradi; ular tayyor bo'lguncha
   lokallashtirilgan 404 sahifasi ochiladi.

## 1-bosqich

### Bajarildi

- [x] `CLAUDE.md` va `docs/` ichida 9 ta hujjat (rejalashtirish sessiyasi)
- [x] Node.js v24.14.0, npm 11.9.0, Git 2.43.0 — mavjud
- [x] Git repozitoriy (`main` tarmog'i), `.gitignore`
- [x] Next.js 16.5.1 (App Router, Turbopack, Cache Components) + TypeScript strict + Tailwind CSS 4
      + ESLint, `src/` papkasi. Vaqtinchalik papkada yaratilib, ildizga ko'chirildi;
      `package.json` nomi `maqola-platforma`
- [x] `src/styles/tokens.css` (DESIGN_SYSTEM dan) va Tailwind bilan bog'lash
      (`src/styles/globals.css`). Tailwind'ning standart ranglari, shriftlari, o'lchamlari va
      breakpointlari o'chirilgan — faqat tokenlar ishlatiladi
- [x] Roboto: `next/font/google`, `latin` + `latin-ext` + `cyrillic`, 400 / 500 / 700
- [x] Global uslublar: sahifa foni, asosiy tipografiya, havola va klaviatura fokusi
- [x] 3 til: `uz` (asosiy), `en`, `ru` — next-intl, `src/app/[locale]/`, `messages/*.json`,
      `src/proxy.ts` (Next.js 16 da middleware nomi)
- [x] `src/config/site.ts` — vaqtinchalik nom "Maqola Platforma" va `public/logo.svg`
- [x] Prettier, env validatsiyasi (zod, `src/config/env.ts`, `.env.example`), Vitest (6 test),
      Playwright (7 test)
- [x] `/[locale]/dev/tokens` — ranglar, tipografiya, o'lchamlar, breakpointlar, tugmalar,
      inputlar, havolalar
- [x] install, lint, format, type check, build, unit va e2e testlar — hammasi toza
      (`docs/TESTING_REPORT.md`)
- [x] Dev server: http://localhost:3000/uz/dev/tokens

### Bosqich chegarasidan tashqarida qoldi (ataylab)

Header, footer, sayt sahifalari, baza, autentifikatsiya. `/[locale]` sahifasi faqat vaqtinchalik
"poydevor" ekrani: logo, til almashtirgich va token sahifasiga havola.

## Buyruqlar

| Vazifa | Buyruq |
| --- | --- |
| Dev server | `npm run dev` -> http://localhost:3000 |
| Lint / format | `npm run lint`, `npm run format` |
| Tiplar | `npm run typecheck` |
| Unit testlar | `npm run test` |
| E2E testlar | `npm run test:e2e` (vaqtinchalik baza ochadi, build qiladi va 3100-portda ishga tushiradi) |
| Kabinet uchun namunaviy qo'lyozmalar | `npm run demo:submissions -- <email>` |
| Foydalanuvchiga rol berish | `npm run user:role -- <email> ADMIN` |
| Mahalliy baza | PostgreSQL 19 (Windows xizmati, avtomatik ishlaydi); ulanish `.env.local` da |
| Zaxira baza (PGlite) | `npm run db:dev` (PostgreSQL bo'lmagan kompyuterda; `.env.local` dagi izohdagi manzil) |
| Migratsiya / seed | `npm run db:deploy`, `npm run db:seed` |
| Prisma client | `npm run db:generate` (`npm install` dan keyin avtomatik) |

## Qarorlar jurnali

| Sana | Qaror |
| --- | --- |
| 2026-12-15 | Baza 6-bosqichda qoladi; 3–5-bosqichlar fixture bilan ishlaydi |
| 2026-12-15 | Tillar: uz, en, ru. Shrift: Roboto. Ish usuli: Claude Code, localhost |
| 2026-12-15 | Asl nashriyot nomi va logotipi ishlatilmaydi; vaqtinchalik brend `site.ts` da |
| 2026-12-15 | `/` har doim `/uz` ga yo'naltiradi; brauzer tili hisobga olinmaydi (`localeDetection: false`). Qaytarish oson |
| 2026-12-15 | Yangi token `--color-danger` (majburiy maydon yulduzchasi uchun, qiymati taxminiy) va `--font-sans` endi `next/font` o'zgaruvchisini ishlatadi. DESIGN_SYSTEM.md yangilandi |
| 2026-12-15 | Token sahifasi ichki: `noindex`; production build'da faqat `ENABLE_DEV_PAGES=true` bo'lsa ochiladi (build vaqtida o'qiladi) |
| 2026-12-15 | `@types/node` 24 ga ko'tarildi (o'rnatilgan Node 24 va Vitest 5 talabi) |
| 2026-12-15 | Egasi: "keyingi bosqichlar uchun ruxsat beraman" — har bosqich oxirida hisobot beriladi, keyingisi kutmasdan boshlanadi |
| 2026-12-15 | Blogs va Events headerga qo'shilmadi (ixtiyoriy modullar tasdiqlanmagan) |
| 2026-12-15 | Asl saytdagi 300 / 600 qalinliklar Roboto 400 / 500 bilan almashtirildi (shrift qarori o'zgarmadi) |
| 2026-12-15 | `container-page` tuzatildi: 1-bosqichda gorizontal aylanma paydo bo'lardi |
| 2026-12-15 | Vizual regressiya uchun `@axe-core/playwright` va Playwright skrinshot bazasi qo'shildi |
| 2026-12-15 | 3-bosqich: `cacheComponents` yoqilganida `dynamicParams` ishlatib bo'lmaydi; noma'lum jurnal / maqola 404 sahifasini ko'rsatadi, lekin HTTP holati 200 va `noindex` (Next.js xulqi). 15-bosqichda qayta ko'riladi |
| 2026-12-15 | Aloqa xabarlari 6-bosqichgacha git-ga kirmaydigan `.data/` fayliga yoziladi |
| 2026-12-15 | Issue manzili `/journal/{jurnal}/{jild}/{son}` bitta `[segment]` papkasida (Next bir xil darajada ikki xil nomli dinamik segmentga ruxsat bermaydi) |
| 2026-12-15 | 4-bosqich: namunaviy PDF yaratish uchun `pdf-lib` (devDependency) qo'shildi; ilovaning o'zi uni ishlatmaydi |
| 2026-12-15 | `citation_author` va `citation_author_institution` meta teglari tartibi saqlanishi uchun sahifa ichida `<meta>` sifatida chiqariladi (React ularni `<head>` ga ko'taradi) |
| 2026-12-15 | 5-bosqich: qidiruv va ro'yxat parametrlari URL da (`?q=&journal=&type=&year=&sort=&page=`), shuning uchun har bir natija sahifasini ulashish va orqaga qaytish mumkin |
| 2026-12-15 | Qidiruv natijasida so'zni ajratish asl saytda yo'q; qulaylik uchun qo'shildi (`--color-highlight`) |
| 2026-12-15 | 6-bosqich: uch tilli matnlar alohida ustunlarda emas, JSON maydonda saqlanadi (fixture tiplari bilan bir xil, til qo'shish oson) |
| 2026-12-15 | Prisma 8 hali release candidate; barqaror 7.10.1 tanlandi |
| 2026-12-15 | Qidiruv matni ilovada kichik harfga o'tkaziladi: PostgreSQL ning `lower()` funksiyasi server lokaliga bog'liq va kirill harflarini o'zgartirmasligi mumkin |
| 2026-12-15 | PostgreSQL o'rnatilmaguncha ishlab chiqish va testlar PGlite da (o'rnatishsiz, npm paketi). Ilova kodi oddiy `pg` drayveridan foydalanadi, shuning uchun haqiqiy PostgreSQL ga o'tishda faqat `DATABASE_URL` o'zgaradi |
| 2026-12-15 | Build vaqtida har bir ishchi jarayon o'z ulanishlar hovuzini ochadi; `DATABASE_POOL_MAX` bilan cheklanadi (testlarda 2) |
| 2026-12-15 | Egasi PostgreSQL 19 ni o'rnatdi. Dev server unga ulandi: `prisma migrate deploy` bazani yaratdi, seed yuklandi. Testlar avvalgidek o'z vaqtinchalik PGlite bazasida ishlaydi (haqiqiy bazaga tegmaydi) |
| 2026-12-15 | 7-bosqich: Better Auth (ARCHITECTURE.md dagi tanlov). Kirish formalarida server amallari ishlatiladi, shuning uchun limitlar o'zimizning `RateLimit` jadvalida. Ro'yxatdan o'tishda hisob borligi oshkor qilinmaydi. `/reset-password` alohida sahifa emas: kod va yangi parol `/forgotPassword` ichida |
| 2026-12-15 | 8-bosqich: holatlar tarixi (SubmissionEvent) bir vaqtda muallif uchun vaqt chizig'i va audit yozuvi. Xabarnomalar matni bazada emas, til fayllarida (o'quvchi tilida chiqadi). Profil `/account/profile` ga ko'chdi, `/account` endi kabinet paneli |
| 2026-12-15 | 9-bosqich: fayllar server action orqali yuklanadi (MinIO va presigned URL o'rniga lokal yopiq papka): egasi hozircha faqat localhost da ishlaydi. Yuborishda xato bo'lsa ham qoralama saqlanadi, shuning uchun yuklangan fayllar yo'qolmaydi |
| 2026-12-15 | 10-bosqich: muharrir o'z qo'lyozmasini boshqara olmaydi (manfaatlar to'qnashuvi). Topilmagan va ruxsat berilmagan qo'lyozma bir xil ko'rinadi ("sahifa topilmadi"). Rad etish va qayta ishlash so'rovida muallifga xabar majburiy |
