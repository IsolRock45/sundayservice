# Sunday Service — Landings CMS

A simple CMS for product landing pages. Built with **Next.js 14**, **TypeScript**,
**Tailwind CSS**, **Prisma**, **NextAuth** and **Zustand**.

## Features

- **Admin** (`/admin`)
  - CRUD for landings: title, description, photo, price, color variants (image swaps with
    color), size variants. Localized in EN/RU/DE.
  - Promo codes: create, link to a landing or all landings, enable/disable, delete.
  - Site settings: brand name, header tagline, hero title/subtitle, footer text — each
    localized.
  - Image upload (saved under `public/uploads`).

- **Public storefront**
  - Home page with all landings as a catalog.
  - Landing detail page with color picker (image swaps), size picker, "Add to cart" and
    "Order now" buttons.
  - Multilingual: RU / EN / DE via `next-intl`. Locale is detected from country (RU/BY/KZ
    → RU, DE/AT/CH → DE, otherwise EN) and can be changed from the header.
  - Currency by IP: RU/BY/KZ → RUB, US/CA/MX → USD, otherwise EUR. User can override.

- **Cart & checkout**
  - Cart on Zustand, persisted in `localStorage`.
  - Volume discount: from 3 items 20%, +5% per next 3, capped at 35%.
  - Promo codes (validated on the server) stack on top.
  - Checkout: shipping form → mock payment page (no real gateway) → order created.

- **Users**
  - Email + password registration via NextAuth credentials provider.
  - Personal cabinet with profile (name, phone, address) and order history.
  - Guest checkout supported.

## Quickstart

```bash
cp .env.example .env
npm install
npm run db:push     # creates SQLite db from prisma/schema.prisma
npm run db:seed     # seed admin user, landings and promos
npm run dev
```

Default admin (created by the seed):

- Email: `admin@example.com`
- Password: `admin12345`

Override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` env vars.

## Switching to Postgres / MySQL

Edit `prisma/schema.prisma` `datasource db { provider = "postgresql" }`, set `DATABASE_URL`
in `.env`, then run `npm run db:push && npm run db:seed`.

## Project layout

- `prisma/schema.prisma` — data model.
- `src/app/[locale]/...` — public storefront (home, landing, cart, checkout, account, auth).
- `src/app/admin/...` — admin section.
- `src/app/api/...` — REST endpoints (auth, register, profile, promo check, orders, admin
  CRUD, image upload).
- `src/store/cart.ts` — Zustand cart with `computeTotals()` (volume + promo discount).
- `src/lib/discount.ts` — volume discount logic.
- `src/i18n/` — locales config and currency helpers.
- `src/messages/{en,ru,de}.json` — UI translations.

## Scripts

- `npm run dev` — start the dev server.
- `npm run build` — production build (runs `prisma generate` first).
- `npm run start` — start production server.
- `npm run lint` — ESLint.
- `npm run typecheck` — `tsc --noEmit`.
- `npm run db:push` — sync the schema to the database (no migrations).
- `npm run db:seed` — run `prisma/seed.ts`.
