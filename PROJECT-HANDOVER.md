# Pharma Parichay: project handover

**Pharma Parichay** (फ़ार्मा परिचय, pharmaparichay.com) gives every Indian medical store its own website. That website shows the store's:

- drug licence
- registered pharmacist
- timings and contact details
- this week's medicine stock and prices
- a QR poster for the counter

Patients can search stores and compare medicine prices. Store owners register themselves in a few simple steps, and an admin team verifies licences.

This document sums up the work and the decisions taken so far (11 Dec 2026), so the team can carry on.

> Note: `README.md`, `AGENTS.md`, `CONTRIBUTING.md` and the `.agents/` folder come from the starter template this project was built on (`ai-website-cloner-template`). Their "clone a website pixel-perfect" instructions **do not apply** here. Pharma Parichay is our own brand with our own design and original text. Read this file instead.

---

## 1. Key decisions

| Decision | What was chosen |
|---|---|
| Business model | Inspired by aushadhidarpan.in (store disclosure websites). It is our **own brand**: nothing is copied from their branding, text or design. |
| Scope | The full system together: public website, store mini-websites, owner login and dashboard, stock upload, admin panel and database. |
| Name | **Pharma Parichay**. Hindi tagline: "बनाइए अपने Medical Store का Online परिचय". |
| Look and feel | Pharmacy-related, modern and very simple for store owners. Colours follow the logo: **navy blue** (Pharma) and **green** (Parichay), with a sky-blue striped awning, a green cross and a capsule. |
| Login | E-mail OTP only (no passwords). |
| Store onboarding | A 7-step setup. The owner can stop and come back later, because each step is saved separately. |
| Store photo | Optional, but the app keeps reminding the owner. One shop-front photo goes in the **hero (text left, photo right)**, and up to **4 more photos** go in an "Inside our store" gallery. |
| Language | The site text is English with Hindi where useful. A full Hindi toggle is still pending. |

## 2. Tech stack

- **Next.js 16.4** (App Router, Turbopack) with React 19 and TypeScript (strict).
  - This version changes some well-known Next.js APIs: `params` and `searchParams` are Promises, `cookies()` is async, and middleware is now called `proxy`.
  - The docs for this exact version are in `node_modules/next/dist/docs/`.
- **Tailwind CSS v4**. The design tokens are in `src/app/globals.css`.
- **Database:** built-in Node SQLite (`node:sqlite`). It is a single file, `data/pharma-parichay.db`, and needs no separate database server.
- **Uploads** are stored in `data/uploads/<storeId>/`.
- **Libraries:**
  - `sharp`: resizes photos and strips their metadata
  - `qrcode`: QR codes
  - `read-excel-file`: Excel stock files
  - `lucide-react`: icons
- **Node 24** is required (see `.nvmrc`), because `node:sqlite` needs a recent Node.

## 3. Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Other commands:

- `npm run check`: lint, typecheck and production build in one go
- `npm run build`, then `npm start`: run the production build

### Settings (`.env.local`; a template is in `.env.example`)

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000      # used in store links and QR codes
ADMIN_EMAILS=admin@example.test                 # comma-separated; these e-mails get /admin
```

Restart the dev server after you change `.env.local`.

### Logging in during development

E-mail sending is **not connected yet**. The OTP is shown on the login screen and also printed in the server console.

### Accounts in the included database

| E-mail | What it is |
|---|---|
| `admin@example.test` | Admin panel (`/admin`) |
| `owner@example.test` | Owner of "Test Kalyan Medical Store" |
| `owner2@example.test` | Owner of "Test Arogya Pharmacy" (`/s/arogyapharmacy`). Has the full new setup: licences, photos, gallery, logo and theme. |
| The project owner's own e-mail | Owner of the "investco" store |

The 14 stores marked "Sample" are made-up demo data. Their licence numbers start with `SAMPLE-`.

To start with a fresh database, stop the server and delete the `data/` folder. On the next start the app creates the tables again and adds the 14 sample stores.

## 4. Pages

### Public

| Path | Page |
|---|---|
| `/` | Home |
| `/stores` | Find a store (filters for state, district, type, verified, fresh stock, 24-hour) |
| `/search` | Compare medicine prices |
| `/for-store-owners` | What store owners get |
| `/help/store-setup` | Store setup guide (printable) |
| `/plans` | Plans |
| `/partner` | Partner application form |
| `/about` | About |
| `/terms`, `/privacy` | Placeholders. **A lawyer must write these before launch.** |

### Store mini-website

| Path | What it is |
|---|---|
| `/s/<slug>` | The store website. Sections: hero (logo, name, Open-now status, Call / WhatsApp / Directions / Emergency, shop photo, pharmacist card), summary cards, gallery, stock table, licences, pharmacist, timings, QR code and a complaint form. |
| `/s/<slug>/poster` | QR poster for the counter (`?size=a5` for A5). Print it, or save it as PDF. |
| `/s/<slug>/qr.svg` | The QR code alone, as an SVG download |

### Store owner

| Path | What it is |
|---|---|
| `/login` | E-mail OTP login. New and existing owners use the same screen. |
| `/dashboard/setup` | Opens the first step that is not done yet. |
| `/dashboard/setup/[step]` | One setup step (see the list below). |
| `/dashboard` | Compliance score, weekly stock upload, publishing history, complaints, QR code and links to edit store details |

The 7 setup steps:

1. `business`: owner name and mobile, store name, firm name, type, GSTIN, accepting the terms
2. `licence`: any number of licences (Form 20, 21, 20B, 21B, 20F, 20G, 20A, 21A), each with a copy of the licence
3. `pharmacist`: details, photo (required) and certificate (optional)
4. `location`: address, contact, WhatsApp and emergency numbers, map pin ("Use my current location"), and timings for each day or 24×7
5. `branding`: store photo, gallery, logo, brand colour, and whether to show the selling price
6. `website`: website address, with a live check that it is free and suggestions if it is taken
7. `publish`: summary, list of anything missing, declaration, publish

### Admin

| Path | What it is |
|---|---|
| `/admin` | Overview and district compliance |
| `/admin/stores` | Store list with filters (to verify, stock overdue, licence expiring, setup not finished), the uploaded documents, and "Mark verified" |
| `/admin/complaints` | Complaints |
| `/admin/partners` | Partner applications |

There is only one admin level: everyone listed in `ADMIN_EMAILS` has full rights. There is no separate "super admin" role yet.

## 5. Important behaviour

- **Draft vs live:** a store stays a draft until it is published. While it is a draft, only the owner (and admins) can see a preview of its page. Everyone else gets "not found", and the store does not appear in search or the store list.
- **Private and public files:**
  - Licence copies and the pharmacist certificate are **private**. Only the owner and admins can open them.
  - The logo, pharmacist photo, store photo and gallery photos are public, but only once the store is live.
  - Files are served through `/files/...`.
- **Upload checks and photo handling:**
  - Each upload's real file type is checked, not just its name.
  - Photos are shrunk in the browser before upload, so they upload quickly on slow phones.
  - On the server, `sharp` turns each photo the right way up, resizes it, saves it as WebP, and **removes hidden metadata such as the GPS location**.
- **Stock upload** accepts Excel (`.xlsx`) or CSV files of up to 8 MB.
  - Common column names are recognised automatically.
  - If they are not, the owner picks the columns once, and the choice is remembered.
  - Expired batches and "Total" rows are left out.
  - Negative stock becomes 0, and a price above MRP is lowered to MRP.
  - Expiry formats understood: 03/27, 03-2027, 2027-03, 31/03/2027, Mar-27, MAR 2027, and Excel dates.
- **Licence verification:** when an owner changes a licence, the "Licence verified" badge is removed until an admin checks it again.
- **Upload size limit:** server actions accept up to 25 MB (`next.config.ts`).

## 6. Code map

```
src/lib/db.ts            database setup, tables, migrations (adds new columns to existing databases)
src/lib/seed.ts          the 14 sample stores
src/lib/stores.ts        store queries (public queries only return live stores)
src/lib/setup.ts         setup steps, licence forms, theme colours, timings, open-now, publish checklist
src/lib/auth.ts          OTP, sessions (httpOnly cookie), admin check
src/lib/uploads.ts       saving, reading and deleting uploads (server only)
src/lib/files.ts         file URL helpers (safe to use anywhere)
src/lib/stock-file.ts    Excel/CSV stock parsing and cleaning
src/lib/admin.ts         admin panel queries
src/lib/brand.ts         brand name, prices, site URL helpers
src/app/actions.ts       login, stock upload, complaints, partner form, admin actions
src/app/setup-actions.ts the 7 setup steps
src/components/pp/       all Pharma Parichay components (logo, header, store hero, setup steps…)
```

## 7. Not built yet

- Real OTP e-mail sending (currently the OTP is only shown on screen and in the console)
- Payments (Razorpay) for the yearly plan: ₹499 + 18% GST, after a 90-day free trial
- Separate subdomains for stores (for example `guptamedical.pharmaparichay.com`)
- Hindi language toggle
- Filling forms automatically by reading licence documents
- A sync agent that sends stock straight from billing software
- Editing stock row by row (a grid) instead of re-uploading the file
- Legal text for the Terms and Privacy pages
- A separate super-admin role

## 8. Known issues

- District names are saved exactly as typed, so "Lucknow" and "lucknow" show up as two districts in the store filter.
- The "Open now" badge is worked out when the page loads (Indian time). If pages are cached later, it can go out of date.
- `npm install` reports a few vulnerabilities from the starter template's dependencies. They have not been checked yet.
- Not tested yet: uploading an `.xlsx` stock file (only CSV was tested), and the "Use my current location" map pin (the test browser does not grant location access).

## 9. How this was built (summary of the chat)

1. The starter template was installed.
2. Scope was agreed: own brand, same business model, and the whole system built together.
3. The name **Pharma Parichay** was chosen, and the theme was rebuilt around the owner's logo (navy and green).
4. **Phase 1–2:** public site, store pages, OTP login, owner dashboard, stock upload, complaints, partner form and the SQLite database.
5. **Phase 3:** admin panel (store verification, complaints, partner applications, district compliance).
6. **Onboarding v2:** after studying a competitor's registration help page, the resumable 7-step setup was built with:
   - multiple licences with private copies
   - pharmacist photo
   - timings for each day
   - logo and theme colour
   - website address check
   - publish checklist
   - compliance score
   - A5 poster and QR download
   - smarter stock import
   - the Store Setup Guide page
7. **Store photo:** shop-front photo in the hero, a gallery of up to 4 photos, photo processing (resizing and metadata removal), and a raised upload size limit.

Every phase was tested in the browser and passed lint, typecheck and a production build.
