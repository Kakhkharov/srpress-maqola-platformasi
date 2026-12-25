# Deploy qo'llanmasi (DEPLOYMENT)

Hozir sayt egasining kompyuterida, faqat `localhost` da ishlaydi. Domen va server tanlanganda shu
qo'llanma bo'yicha internetga chiqariladi. Barcha tayyor sozlama fayllari `deploy/` papkasida.

## 1. Kompyuterda production rejimida ishga tushirish

```powershell
npm run build
npm run start:prod
```

`start:prod` avval bazaga yangi migratsiyalarni qo'llaydi, keyin saytni http://localhost:3000 da
ishga tushiradi. Dev serverdan farqi: sahifalar oldindan tayyorlangan, ancha tez ishlaydi.

Taqriz eslatmalari va kunlik zaxira nusxa uchun Windows rejalashtiruvchisiga ikkita vazifa qo'shish
mumkin: `deploy/windows-tasks.ps1` (har kuni 08:00 eslatmalar, 02:30 zaxira).

## 2. Server tanlash (domen olingandan keyin)

Tavsiya: Ubuntu 24.04 LTS VPS, kamida 2 vCPU, 4 GB RAM, 40 GB disk.

Serverda kerak: Node.js 22 LTS, PostgreSQL 17 yoki yangiroq, nginx, certbot.

## 3. O'rnatish qadamlari

1. Foydalanuvchi va papka: `sudo adduser maqola`, kod `/srv/maqola` ga (git clone).
2. Baza: `sudo -u postgres createuser maqola -P` va `createdb -O maqola maqola`.
3. `/srv/maqola/.env.production` faylini yarating (4-bo'lim), keyin `npm ci` va `npm run build`.
4. Xizmat: `deploy/maqola.service` ni `/etc/systemd/system/` ga nusxalang,
   `sudo systemctl enable --now maqola`.
5. nginx: `deploy/nginx.conf` dagi `example.org` ni domen bilan almashtiring va
   `/etc/nginx/sites-enabled/` ga qo'ying. TLS: `sudo certbot --nginx -d <domen>`.
6. Rejali ishlar: `deploy/crontab` (eslatmalar, kunlik zaxira, haftalik tiklash sinovi).
7. Birinchi administrator: saytda ro'yxatdan o'ting, keyin `npm run user:role -- <e-pochta> ADMIN`.

## 4. Production sozlamalari (`.env.production`)

| O'zgaruvchi | Qiymat |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<domen>` (https bo'lsa HSTS va xavfsiz cookie avtomatik yoqiladi) |
| `DATABASE_URL` | serverdagi PostgreSQL manzili |
| `BETTER_AUTH_SECRET` | yangi tasodifiy kalit, kamida 32 belgi (dev kalitini ishlatmang) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE`, `MAIL_FROM` | pochta (domen pochtasi tavsiya etiladi) |
| `UPLOAD_DIR` | yuklangan fayllar papkasi, masalan `/srv/maqola-data/uploads` |
| `DOI_PREFIX` | Crossref bergan prefiks (`10.xxxxx`) |
| `ENABLE_DEV_PAGES` | bo'sh qoldiring (`/dev` sahifalari yopiq) |

Maxfiy qiymatlar faqat serverda saqlanadi, gitga qo'shilmaydi.

## 5. Zaxira nusxa va tiklash

- `npm run backup`: baza (pg_dump), yuklangan fayllar va jadvallardagi qatorlar soni
  `backups/<vaqt>/` ga yoziladi. Oxirgi 14 tasi saqlanadi (`BACKUP_KEEP`). Papka `BACKUP_DIR`
  bilan o'zgartiriladi. Nusxalarni server tashqarisiga ham ko'chiring (boshqa disk yoki bulut).
- `npm run restore -- <papka> --check`: tiklash sinovi. Nusxa vaqtinchalik bazaga tiklanadi,
  qatorlar soni solishtiriladi, keyin vaqtinchalik baza o'chiriladi. Ishlayotgan bazaga tegilmaydi.
- `npm run restore -- <papka> --into <yangi_baza>`: haqiqiy tiklash. Yangi bazaga tiklaydi.
  Keyin `DATABASE_URL` ni shu bazaga o'tkazib, saytni qayta ishga tushirasiz. Skript ishlayotgan
  bazani ustidan yozishdan bosh tortadi.

PostgreSQL vositalari Windowsda `C:\Program Files\PostgreSQL\<versiya>\bin` dan avtomatik
topiladi; boshqa joyda bo'lsa `PG_BIN` ni ko'rsating.

## 6. Monitoring

- `GET /api/health`: sayt va baza ishlasa 200 `{"status":"ok"}`, baza javob bermasa 503.
  UptimeRobot yoki shunga o'xshash xizmatga har 5 daqiqada tekshirish qo'ying.
- Loglar: `journalctl -u maqola -f` (sayt), `logs/*.log` (eslatma, zaxira, tiklash sinovi).
- Audit jurnali admin panelda: `/uz/admin/audit`.

## 7. Yangilash

```bash
cd /srv/maqola && git pull && npm ci && npm run build && sudo systemctl restart maqola
```

Migratsiyalar `start:prod` da avtomatik qo'llanadi. Yangilashdan oldin `npm run backup`.
