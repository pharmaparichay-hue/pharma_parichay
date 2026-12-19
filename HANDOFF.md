# Pharma Parichay — Handoff for the next Claude

You are taking over this project. Read this fully before touching code.

## What this is

Pharma Parichay is a Next.js SaaS giving **Indian medical stores their own compliance website**:
drug licence details, registered pharmacist, weekly stock & prices upload, and a print-ready
counter QR poster at `/s/<slug>/poster`. Public side: store directory (`/stores`), medicine
price search (`/search`), store pages. Owner side: OTP login → 7-step setup wizard →
dashboard with weekly stock upload. Admin side: full **super-admin panel** at `/admin`.

## Stack (do not confuse with an older version of the app)

- Next.js **16** App Router + Turbopack, React 19, TypeScript strict, Tailwind v4
- **MongoDB Atlas — native driver v7, NO Mongoose.** DB name hardcoded `pharma-parichay`.
- **Cloudinary** for ALL images/documents (store photos, logos, licences, certs) via
  `cloudinary` v2 SDK + `sharp` resize. No local file storage remains.
- **CRITICAL — numeric surrogate ids**: every document (`stores`, `licences`, `users`,
  `complaints`, `stock_publications`, `stock_items`, `partner_applications`, ...) gets an
  **integer `_id`** from a `counters` collection via `nextId(colName)` in
  `src/lib/mongodb.ts`. The whole app assumes numeric ids (`Number(form.get("id"))`,
  `id: number` types). Do NOT switch to ObjectIds. Collections are accessed through
  `Collection<any>` casts (helper `col(db, name)` in stores.ts / admin.ts / actions files).
- All data-layer functions are **async** (Mongo); every consumer page must `await`.
- All lib data functions go through `getDbAndEnsureSeed()` (`src/lib/db.ts`) which seeds
  14 realistic demo stores once on first run (`src/lib/seed.ts` — no "SAMPLE" prefixes,
  `is_sample: 0`).
- i18n: Hindi/English. Cookie `pp_lang`, server `getLang()` (`src/app/get-lang.ts`),
  client `LanguageProvider` + floating `LangToggle` (bottom-right, shows target-language
  label). Setup wizard fully translated.
- Auth: email **OTP** (dev: code printed to server console), hashed-OTP storage, sessions
  with hashed tokens. `role: "admin"` if email is in `ADMIN_EMAILS` env (currently
  `admin@example.test`).

## Run it

```powershell
npm install
npm run dev -- --port 3001
```

`.env.local` already contains **live credentials** (MongoDB Atlas URI, Cloudinary
cloud `vabp0fcv`). Never commit `.env.local`. `NEXT_PUBLIC_SITE_URL=http://localhost:3001`.

Verification commands: `npm run typecheck`, `npm run lint`, `npm run build`.
All three are clean as of handoff.

## Layout map (what matters)

- `src/lib/mongodb.ts` — client, `nextId`, `parseId`. **Read first.**
- `src/lib/db.ts` — `getDbAndEnsureSeed`, seeding cache
- `src/lib/stores.ts` — store domain (types, listStores, searchMedicine, licences,
  complaints, partner apps, `isFresh` is Z-aware)
- `src/lib/admin.ts` — admin queries (overview, districtCompliance, adminStores, ...)
- `src/lib/superadmin.ts` — **super-admin queries**: `superStats`, `superUsers`,
  `superActivity`, `systemHealth`, `manageStores`
- `src/lib/auth.ts` — OTP/sessions/users
- `src/lib/uploads.ts` — Cloudinary `saveUpload` (returns secure_url), legacy
  `readUpload` (disk, only for pre-migration files), `deleteUpload`
- `src/app/actions.ts` — owner/public server actions (login, stock publish, complaints,
  partner, admin verify/status)
- `src/app/setup-actions.ts` — 7-step wizard actions
- `src/app/superadmin-actions.ts` — super-admin actions: invite/promote/demote/delete
  users, cascade-delete store, publish/unpublish, reseed demo data
- `src/app/files/[store]/[name]/route.ts` — legacy local-file serving only; Cloudinary
  URLs are used directly by pages
- `src/components/pp/confirm-button.tsx` — **React 19 gotcha**: event handlers cannot be
  passed as props of server components. Destructive server-action forms must use this
  client `ConfirmButton` (it owns `onSubmit` confirm). Do not put `onSubmit` on
  server-component `<form action={...}>` again.
- `eslint.config.mjs` — `no-explicit-any` is intentionally **relaxed for the Mongo data
  layer files** (list at top of the file). That is a deliberate decision, not a bug.

## Super-admin panel (recent work)

`/admin` = overview (DB health strip, KPIs, 14-day "stores going live" chart, attention
list) · `/admin/users` (invite/promote/demote/delete, delete blocked when user owns
stores) · `/admin/stores` (verify badge + publish/unpublish + cascade delete) ·
`/admin/complaints` · `/admin/partners` · `/admin/activity` (rolling feed) ·
`/admin/system` (DB latency, collection counts, **reset demo data** button).

## Known state & gotchas

1. **Atlas IP allow-list**: the cluster previously blocked this machine's TLS
   (SSL alert 80, "tlsv1 alert internal error") until the public IP was allowed. If
   data routes suddenly 500, first test:
   `node -e '...'` ping with the `MONGODB_URI` (see repo history / ask the owner for the
   current public IP to add in Atlas → Network Access).
2. A **test admin session** was seeded directly in Mongo: user `_id 90001`
   (`admin@example.test`) + session token `test-admin-token` (cookie `pp_session`).
   It expires after 1h; delete the session doc if unwanted.
3. Legacy files under old store 17 were migrated to Cloudinary folder `pharma/legacy/17`
   (one run named them `*.webp.webp` — harmless orphans; no DB record points at them).
   The local `data/` directory is obsolete — don't expect it to exist.
4. `reseedDemoAction` wipes seed-owned data (`owner_id: null` stores + stock/licences/
   complaints/partners + counters) and re-seeds; real owner accounts survive.
5. Pricing (₹499/yr) is display-only — **no payment integration exists**.
6. `searchMedicine` joins the latest publication per store via `distinct("store_id")`;
   district filter is case-insensitive with anchored regex.
7. Dev server runs on port 3001 in this workspace; `data/pharma-parichay.db` (SQLite)
   is fully gone — do not reintroduce SQLite.

## Good next tasks (not done)

- Payments / subscription billing (plans page is static copy)
- Wildcard subdomain hosting for store URLs (currently path-based `/s/<slug>`)
- Email delivery for OTP (currently console-log only)
- Admin email management UI (currently `ADMIN_EMAILS` env-driven)
- Production deployment (Vercel) — set real `NEXT_PUBLIC_SITE_URL` + Atlas allow-list
