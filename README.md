# Nathan Reserve

Seat-map reservation system for a small private-dining business. Guests pick
**specific labeled seats** (like cinema seats) for a date + time slot; staff
manage tables, open dates, slots, and reservations from an admin dashboard.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL (Railway/Neon/Supabase/Vercel Postgres)
- Auth.js (NextAuth v5) credentials login, bcrypt-hashed passwords
- Deployable to Vercel

## How booking works

- **Tables & seats** — each table has labeled seats (Table 1 → A1–A10,
  Table 2 → B1–B10 by default; fully configurable in the admin).
- **Open dates & slots** — admins open calendar dates and add time slots to
  them, choosing which tables are available per slot.
- **Booking** — guests pick a date → slot → select free seats on a visual seat
  map → enter name + contact → get a confirmation page with a booking code.
- **Concurrency** — a reservation and its seat claims are inserted in a single
  DB transaction; a `UNIQUE (slotId, seatId)` constraint on `ReservationSeat`
  makes double-booking impossible. If two guests race for the same seat, the
  loser's transaction rolls back and they're asked to re-pick from a refreshed
  map.
- **Timezone** — all business time is **Asia/Manila**. Timestamps are stored in
  UTC and formatted for Manila on render; browser-local time is never used for
  slot logic.

## Local development

```bash
npm install

# 1. Point DATABASE_URL in .env at your Postgres (e.g. Railway):
#    DATABASE_URL="postgresql://...railway.app:.../railway"
#    Also set AUTH_SECRET (openssl rand -base64 32).

# 2. Create the schema
npx prisma migrate deploy   # applies prisma/migrations/0_init

# 3. Seed the first admin user + default tables
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=yourpassword npm run db:seed

# 4. Run
npm run dev
```

- Public booking page: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin (redirects to `/login`)

Seeding defaults to `admin@example.com` / `admin123` if `ADMIN_EMAIL` /
`ADMIN_PASSWORD` are not set — fine locally, never in production. Re-running
the seed never overwrites an existing user's password.

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Set environment variables in the Vercel project:
   - `DATABASE_URL` — your hosted Postgres connection string
   - `AUTH_SECRET` — `openssl rand -base64 32`
   - `AUTH_TRUST_HOST` — `true`
3. Deploy. `postinstall` runs `prisma generate` automatically.
4. Run migrations + seed against the production DB (from your machine, with
   `DATABASE_URL` pointed at production):
   ```bash
   npx prisma migrate deploy
   ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed
   ```

## Data model

| Model             | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `User`            | Admin logins (email, bcrypt hash, role)                        |
| `Table` / `Seat`  | Physical tables and their labeled seats                        |
| `OpenDate`        | A Manila calendar date open for booking (`YYYY-MM-DD`)         |
| `Slot`            | A time on an open date (`HH:mm` Manila + UTC `startsAt`)       |
| `SlotTable`       | Which tables (and thus seats) are available for a slot         |
| `Reservation`     | Guest booking: name, contact, status, seat-label snapshot      |
| `ReservationSeat` | Seat claim — `UNIQUE (slotId, seatId)` prevents double-booking |

Cancelling a reservation (admin → Reservations → Cancel) marks it `cancelled`
and deletes its `ReservationSeat` rows, freeing the seats; the seat-label
snapshot keeps the record readable afterwards.

## Scripts

| Command              | What it does                            |
| -------------------- | --------------------------------------- |
| `npm run dev`        | Dev server                              |
| `npm run build`      | `prisma generate` + production build    |
| `npm run db:migrate` | Create/apply migrations in development  |
| `npm run db:deploy`  | Apply committed migrations (production) |
| `npm run db:seed`    | Seed first admin user + default tables  |
