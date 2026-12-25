# Asl sayt tahlili (WEBSITE_ANALYSIS)

Tekshirilgan sana: 2026-12-15. 94 marshrutdan 12 tasi ochib ko'rildi; hech narsa yuborilmadi,
akkaunt ochilmadi, himoyalangan sahifalarga kirilmadi.

## 1. Asl sayt texnologiyasi

Next.js (Pages Router), Bootstrap CSS, jQuery, Font Awesome, Ant Design select, Stripe.js,
Google Tag Manager. ~20 ta qo'lda yozilgan CSS fayl.

## 2. Sahifa shablonlari

| Shablon | Qayerda |
| --- | --- |
| Portal bosh sahifasi | `/` |
| Banner + statik matn + promo kartalar | Siyosatlar, about, xizmatlar |
| Jurnal bosh sahifasi | `/journal/{jurnal}` |
| Maqola kartalari to'ri + "View all (n)" | Son, Online First, maxsus son, maqolalar |
| Maqola to'liq matni + o'ng panel | Maqola, abstrakt |
| Arxiv ro'yxati | `/archive` |
| Forma sahifasi | Ro'yxatdan o'tish, taqrizchi, yuborish, kirish |
| Shaxslar to'ri | Tahririyat, taqrizchilar |

## 3. Bosh sahifa bo'limlari (tartib bilan)

Hero karusel; jurnal kartalari (muqova, tavsif, bosh muharrir, NAAS / SJR / Impact Factor,
Current Issue / Special Issue / Archive havolalari); maqola holati vidjeti; "Become a Reviewer";
Online First Articles; Online Abstracts; Special Issue (jurnal tablari bilan); Articles
(Most viewed / Most recent); tahririyat; indekslash ro'yxati; dunyo xaritasi; email obuna; footer.

## 4. Jurnal sahifasi

Print / Online ISSN, NAAS reytingi, SJR; tugmalar: Submit Article, Current Issue, Special Issue,
Archive, Most Viewed Articles; tavsif; bosh muharrir; davriylik; indekslash; 5 ta info karta
(Aim and Scope, Subject Covered, APC, Author Guidelines, Publication Ethics); bo'limlar:
Current Issue, Special Issue, Editorial Board, Online First Articles.

## 5. Maqola sahifasi

Maqola turi; jild / son / betlar / DOI; sarlavha; mualliflar (bosh harfli avatar, affiliatsiya
raqami, mas'ul muallif belgisi); email; affiliatsiyalar; Submitted / Accepted / First Online
sanalari; "Cite article"; HTML to'liq matn: ABSTRACT, KEYWORDS, INTRODUCTION, MATERIALS AND
METHODS, RESULTS AND DISCUSSION, CONCLUSION, ACKNOWLEDGEMENT, CONFLICT OF INTEREST, REFERENCES;
o'ng panel: "In this Article" (mundarija) va "Similar Articles".

Asl saytda `citation_*` meta teglari yo'q — bizda qo'shiladi (Google Scholar uchun), JSON-LD bilan.
PDF tugmasi bu tekshiruvda qayd etilmadi.

## 6. Formalar (maydonlar)

**Ro'yxatdan o'tish:** email, parol, parolni tasdiqlash, unvon, lavozim, ism, familiya, muassasa,
kafedra, manzil, pochta indeksi, mamlakat, 2 ta rozilik belgisi.

**Kirish:** email -> "Get OTP" (bir martalik kod). Alohida Member/Author va Institutional formalari.

**Qo'lyozma yuborish (bitta sahifali forma):** jurnal, son turi, sarlavha, qo'lyozma turi,
tadqiqot sohasi, tadqiqot yili, tadqiqot davomiyligi, annotatsiya (rich text), muharrirga xabar,
qo'lyozma fayli (majburiy), boshqa / jadval / rasm fayllari (faqat MS Word), mamlakat, mualliflar
soni va har bir muallif bloki, deklaratsiya belgisi, Submit.
Kalit so'zlar, moliyalashtirish va tuzilgan deklaratsiyalar maydonlari yo'q.

**Taqrizchi bo'lish:** unvon, ism, email, qo'shimcha email, lavozim, telefon, kafedra, mamlakat,
qiziqish sohasi, muassasa sayti, muassasa, manzil, rasm, CV, muharrirga xabar, jurnallar (belgilash).

## 7. Tekshirilmagan

Login ortidagi hamma narsa; tahririyat va admin paneli; qidiruv natijalari; ro'yxat
sahifalaridagi pagination; dropdown qiymatlari; muallif bloki maydonlari; validatsiya xabarlari;
1024 px dan past layoutlar; hover / focus holatlari.
