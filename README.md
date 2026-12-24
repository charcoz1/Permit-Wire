# Permit Wire

A small online business: fresh building-permit leads for contractors and suppliers.

Every city issues building permits and publishes them as public records. A permit means a job is funded and about to start, which is exactly when roofers, subcontractors, suppliers and dumpster companies want to hear about it. This project reads those records every day, sorts them by trade, and does two things with them:

- **A free website** (this repo builds it): one page per city and per city-and-trade, showing real permits that are at least a week old, with no contractor names. This is what people find in search.
- **A paid daily email**: the permits that are new since yesterday, as a spreadsheet file, including the contractor named on the permit. $39 a month per city (set in `src/site.ts`).

## What is real today

- Data comes live from 10 official open-data portals (New York City, Austin, Los Angeles, Chicago, New Orleans, San Francisco, Cincinnati, Baton Rouge, Montgomery County MD, Mesa). About 28,000 permits in the last 37 days.
- `npm run fetch` pulls them. `npm run build` builds the site into `out/`. `npm run digest` writes each subscriber's file.
- **It has no customers and earns nothing yet.** It is not online, takes no payments and sends no email until the steps below are done.

## Commands

| Command | What it does |
| --- | --- |
| `npm run fetch` | Download the last 37 days of permits. Writes `data/public.json` (site), `private/permits.json` and `private/new.json` (paid data, never committed) |
| `npm run build` | Build the static site into `out/` |
| `npm run digest` | Write and, if email is set up, send each subscriber's new permits |
| `npm run digest -- 7` | Same, but the last 7 days (a new subscriber's first email) |
| `npm test` | Tests for the trade sorting, city mapping, public/private split and spreadsheet output |

## Steps only the owner can do

1. **Put it online.** Create an empty GitHub repo, push this folder, and turn on Pages (Settings → Pages → Source: GitHub Actions). `.github/workflows/nightly.yml` then refreshes the data and site every morning. That workflow has not been run yet; watch the first run.
2. **Buy a domain** and set it in `src/site.ts` (`url`).
3. **Take payments.** Create a Stripe Payment Link for a $39/month subscription and paste it into `checkoutUrl` in `src/site.ts`. Until then the site says "Sign-ups are not open yet."
4. **Send email.** Create a Resend account, verify the domain, and add repo secrets `RESEND_API_KEY` and `DIGEST_FROM` (for example `Permit Wire <leads@yourdomain.com>`).
5. **Add subscribers.** When Stripe tells you someone paid, add them to the `SUBSCRIBERS_JSON` secret:
   `[{"email":"pat@acmeroofing.com","cities":["austin"],"trades":["roofing"],"minValue":5000}]`
   (`"trades":"all"` sends everything). Remove them when they cancel. This step is manual for now.
6. **Get a lawyer to read `/terms/`** before charging anyone.

## Rules this project keeps

- Property owner names, phone numbers and emails are never collected, even where a city publishes them.
- The public site never shows permits newer than 7 days or the contractor's name. `tests/permits.test.ts` checks this.
- Every number on the site is computed from the fetched records. Nothing is made up.

## Adding a city

Add one entry to `CITIES` in `src/lib/cities.ts` (portal host, dataset id, date field and a field mapping). Any Socrata open-data portal works the same way. Checked and skipped for stale data: Dallas, Kansas City, Honolulu.
