# Pizza Bot

Telegram mini app orqali pizza buyurtma qilish uchun bot.

## Tuzilishi

- `src/` — bot va server (Express + Telegraf)
- `miniapp/` — Telegram mini app (React + Vite)
- `admin/` — admin panel (React + Vite)
- `prisma/` — ma'lumotlar bazasi sxemasi (PostgreSQL)

## O'rnatish

1. `.env.example` faylidan nusxa olib, `.env` deb nomlang va qiymatlarni to'ldiring.
2. Hammasini o'rnatish va tayyorlash:

   ```
   npm run setup
   ```

3. Ishga tushirish:

   ```
   npm start
   ```

## Deploy

- **Backend (bot + API)** — Render. Sozlamalar `render.yaml` faylida.
  Render'da bot webhook rejimida ishlaydi; kompyuterda (`start.bat`) avvalgidek polling rejimida.
- **Frontend** — Vercel'da ikkita loyiha:
  - `miniapp` (Root Directory: `miniapp`)
  - `admin` (Root Directory: `admin`)

  Ikkalasiga ham `VITE_API_URL` = Render manzili beriladi.
