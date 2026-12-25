# Arxitektura (ARCHITECTURE)

Bitta Next.js ilovasi + tiplangan server qatlami + PostgreSQL + S3-mos fayl ombori.
Alohida NestJS backend kerak emas: mijoz bitta, ikki xizmat esa ekspluatatsiyani ikki barobar qiladi.

| Yo'nalish | Tanlov | Sabab |
| --- | --- | --- |
| Framework | Next.js (App Router), React, TypeScript strict | Asl sayt ham Next.js; SEO uchun server rendering |
| Uslub | Tailwind CSS + CSS o'zgaruvchilaridagi tokenlar | Barcha qiymatlar bitta faylda |
| Tillar | next-intl; `uz` (asosiy), `en`, `ru`; `/[locale]/...` | Egasining qarori |
| Shrift | Roboto (`next/font`, latin + cyrillic) | Bepul, kirill yozuvini qo'llaydi |
| Kontent (3–5-bosqich) | Tiplangan interfeyslar + fixture fayllar | Komponentlarda qattiq yozilgan ma'lumot bo'lmasligi uchun |
| Ma'lumotlar bazasi (6-bosqich) | PostgreSQL + Prisma ORM | Relyatsion model, migratsiyalar, to'liq matnli qidiruv |
| Autentifikatsiya (7-bosqich) | Better Auth: email OTP + parol, sessiyalar bazada | Asl saytdagi OTP kirishga mos |
| Ruxsatlar | Rol + jurnal doirasidagi huquqlar, servis qatlamida tekshiriladi | author, reviewer, editor, chief editor, production, admin |
| Validatsiya | Zod (mijoz va serverda umumiy), React Hook Form | Qoidalar bitta joyda |
| Fayllar | S3-mos ombor (lokalda MinIO), presigned yuklash, sukut bo'yicha yopiq | Qo'lyozmalar ochiq bo'lmasligi shart |
| PDF | PDF.js | Sahifa ichida ko'rish va yuklab olish |
| Email | SMTP (Nodemailer) + React Email shablonlari | Provayderga bog'lanmaslik |
| Qidiruv | PostgreSQL full-text + pg_trgm | Qo'shimcha servis kerak emas |
| Fon vazifalari | pg-boss (PostgreSQL ustida) | Redis bu hajmda o'zini oqlamaydi |
| Testlar | Vitest, Playwright (skrinshot taqqoslash) | Funksional va vizual regressiya |
| Deploy (16-bosqich) | Hozircha faqat localhost; keyin Docker Compose + VPS | Domen hali yo'q |

## Qatlamlar

```
src/app/[locale]/...      marshrutlar va sahifalar (UI)
src/components/...        qayta ishlatiladigan komponentlar
src/server/content/...    kontent interfeyslari (fixture -> keyin Prisma)
src/server/services/...   biznes qoidalar (holat mashinasi, ruxsatlar)
src/server/db, auth, storage, jobs
```

Sahifalar faqat `src/server/content` interfeyslarini chaqiradi; ma'lumot manbai almashtirilganda
sahifalar o'zgarmaydi.

## Xavfsizlik asoslari

OTP kodlari xeshlangan, muddatli va cheklangan; CSRF himoyasi; fayl turi / hajmi tekshiruvi;
qisqa muddatli imzolangan yuklab olish havolalari; har bir so'rovda jurnal bo'yicha ruxsat
tekshiruvi; double-blind rejimida taqrizchiga muallif ma'lumoti ko'rsatilmaydi; audit jurnali.

## Brend

Sayt nomi va logotipi faqat `src/config/site.ts` da. Hozir vaqtinchalik nom va logo; asl
nashriyot nomi va logotipi ishlatilmaydi.
