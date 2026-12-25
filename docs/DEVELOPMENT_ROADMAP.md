# Ishlab chiqish yo'l xaritasi (DEVELOPMENT_ROADMAP)

Har bir bosqich sifat tekshiruvi va egasining tasdig'i bilan tugaydi.
Keyingi bosqich faqat `APPROVED - START PHASE N` buyrug'idan keyin boshlanadi.

| Bosqich | Natijalar | Bog'liqlik | Murakkablik | Qabul mezonlari |
| --- | --- | --- | --- | --- |
| 1. Poydevor | Loyiha skeleti, TS strict, tokenlar, Roboto, 3 til, lint, test vositalari, hujjatlar | — | Past | Build, lint, type check, testlar toza; token sahifasi DESIGN_SYSTEM ga mos |
| 2. Umumiy UI | Header, mobil menyu, footer, tasma, tugmalar, inputlar, maqola / jurnal / promo kartalari | 1 | O'rta | Komponent skrinshotlari 1440 / 1024 / 768 / 375 px da asl saytga mos; klaviatura va kontrast |
| 3. Ochiq sayt | Kontent interfeyslari va fixturelar; bosh sahifa, jurnallar, jurnal, joriy sonlar, arxiv, statik sahifalar, aloqa | 2 | O'rta | Barcha header / footer havolalari ishlaydi; konsol xatosiz; komponentlarda qattiq yozilgan kontent yo'q |
| 4. Maqola interfeysi | Maqola sahifasi, mundarija paneli, iqtibos, o'xshash maqolalar, PDF ko'rish, ilmiy meta teglar | 3 | Yuqori | Meta teglar to'g'ri; PDF ochiladi va yuklanadi |
| 5. Qidiruv | Maqola qidiruvi, ro'yxatlar, saralash, pagination, maqola holati | 3, 4 | O'rta | Bo'sh va xato holatlari; tegishlilik sinovlari |
| 6. Baza va backend | Prisma sxemasi, migratsiyalar, servis qatlami, seed, full-text qidiruv | 3–5 | Yuqori | 3–5-bosqich sahifalari bazada o'zgarishsiz ishlaydi |
| 7. Autentifikatsiya | Ro'yxatdan o'tish, OTP va parol, tiklash, profil, rollar | 6 | O'rta | To'liq oqimlar; limitlar; rol tekshiruvlari |
| 8. Muallif kabineti | Panel, tarix, kuzatuv, xabarnomalar | 7 | Past | Muallif faqat o'z yozuvlarini ko'radi |
| 9. Qo'lyozma yuborish | Bitta sahifali forma, mualliflar, fayllar, qoralama, tasdiq xati | 7, 8 | Yuqori | Validatsiya matritsasi; fayl cheklovlari |
| 10. Tahririyat | Navbat, saralash, muharrir biriktirish, holatlar | 9 | Yuqori | Noto'g'ri o'tishlar rad etiladi; audit yozuvlari |
| 11. Taqrizchilar | Ariza, tasdiqlash, panel, takliflar, taqriz formasi | 7, 10 | Yuqori | Taqrizchi muallif shaxsini ko'rmaydi |
| 12. Taqriz jarayoni | Raundlar, qayta ishlash, qaror xatlari, eslatmalar | 10, 11 | Juda yuqori | Qabul va rad gacha to'liq sikl |
| 13. Nashr | Ishlab chiqarish, son yig'ish, Online First, DOI metama'lumotlari | 4, 6, 12 | Yuqori | Qabul qilingan maqola ochiq sahifaga aylanadi |
| 14. Admin panel | Foydalanuvchilar, rollar, jurnallar, CMS, SEO, sozlamalar, audit | 7 | O'rta | Ruxsatlar matritsasi; barcha harakatlar yoziladi |
| 15. Sifat nazorati | Regressiya, accessibility, xavfsizlik, tezlik, SEO | hammasi | O'rta | WCAG 2.1 AA; kritik nuqsonlar yo'q |
| 16. Deploy | Production, TLS, zaxira nusxalar, monitoring | 15 | O'rta | Tiklash sinovi muvaffaqiyatli |

Kritik yo'l: 1 -> 2 -> 3 -> 6 -> 7 -> 9 -> 10 -> 12 -> 13.

Ixtiyoriy modullar (faqat tasdiqlansa): APC to'lovlari, abstrakt yuborish, institutsional obuna,
bloglar, tadbirlar.

## Har bosqich oxiridagi 12 banddan iborat tekshiruv

Vizual aniqlik, layout, tipografiya, navigatsiya, komponentlar tekisligi, responsivlik,
funksional to'g'rilik, konsol xatolari, API xatolari, baza yaxlitligi, xavfsizlik, tezlik.
