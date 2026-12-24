# Permit Wire

A small online business: fresh building-permit leads for contractors and suppliers.

Every city issues building permits and publishes them as public records. A permit means a job is funded and about to start, which is exactly when roofers, subcontractors, suppliers and dumpster companies want to hear about it. This project reads those records every day, sorts them by trade, and does two things with them:

- **A free website** (this repo builds it): one page per city and per city-and-trade, showing real permits that are at least a week old, with no contractor names. This is what people find in search.
- **A paid daily email**: the permits that are new since yesterday, as a spreadsheet file, including the contractor named on the permit. $39 a month per city (set in `src/site.ts`).

## What is real today

- Data comes live from 23 official open-data portals, listed in `src/lib/cities.ts` (New York City, Austin, Los Angeles, Chicago, Orlando, Seattle and 17 more). About 38,000 permits in the last 37 days.
- `npm run fetch` pulls them. `npm run build` builds the site into `out/`. `npm run digest` writes each subscriber's file.
- **It has no customers and earns nothing yet.** It is online, but takes no payments and sends no email until the steps below are done.

## Commands

| Command | What it does |
| --- | --- |
| `npm run fetch` | Download the last 37 days of permits. Writes `data/public.json` (site), `private/permits.json` and `private/new.json` (paid data, never committed) |
| `npm run build` | Build the static site into `out/` |
| `npm run digest` | Write and, if email is set up, send each subscriber's new permits |
| `npm run digest -- 7` | Same, but the last 7 days (a new subscriber's first email) |
| `npm test` | Tests for the trade sorting, city mapping, public/private split and spreadsheet output |

## How it runs itself

Once set up, one scheduled job (`.github/workflows/nightly.yml`) does everything each morning with nobody involved:

1. Pulls new permits from every city.
2. Reads Stripe for who is paying right now. Paying adds someone; cancelling removes them.
3. Emails each subscriber their new permits. A new subscriber's first email covers the last 7 days.
4. Rebuilds and publishes the website.
5. Emails the owner only if something needs attention (a city feed down or stale, an email that failed, a payment with a city it doesn't recognise), plus a short summary every Monday.

The job first ran successfully on GitHub on 2026-12-23 and the site is live at https://charcoz1.github.io/Permit-Wire/. The Stripe and email steps have never run against real accounts.

## One-time setup (owner, about an hour)

1. **GitHub:** done. Repo `charcoz1/Permit-Wire`, Pages on.
2. **Domain:** buy one and set `url` in `src/site.ts`.
3. **Stripe:** create a $39/month product and a Payment Link for it. On the link add two dropdown fields:
   - key `city`, with one option per city, values are the city keys in `src/lib/cities.ts` with underscores instead of hyphens (`new_york`, `austin`, `los_angeles`, `collin_county` and so on)
   - key `trade`, values: `all roofing solar hvac electrical plumbing new_construction remodel demolition pool fence_deck windows_siding`
   Paste the link into `checkoutUrl` in `src/site.ts`. Create a restricted key with read access to Checkout Sessions and Subscriptions and save it as repo secret `STRIPE_KEY`. Turn on the customer portal and save its link as repo variable `STRIPE_PORTAL_URL`.
4. **Email:** create a Resend account, verify the domain, add secrets `RESEND_API_KEY`, `DIGEST_FROM` (for example `Permit Wire <leads@yourdomain.com>`) and `OWNER_EMAIL`.
5. **Lawyer:** have one read `/terms/` before charging anyone.

## What is not automated

- **Finding customers.** The site is built to be found in search, but nothing here advertises it or contacts anyone.
- **Replies from customers** and refunds.
- **A city changing its data format.** The owner's report will say the feed is down or stale; the mapping in `src/lib/cities.ts` then needs a fix.

## Rules this project keeps

- Property owner names, phone numbers and emails are never collected, even where a city publishes them.
- The public site never shows permits newer than 7 days or the contractor's name. `tests/permits.test.ts` checks this.
- Every number on the site is computed from the fetched records. Nothing is made up.

## Adding a city

Add one entry to `CITIES` in `src/lib/cities.ts` (portal host, dataset id, date field and a field mapping). Any Socrata open-data portal works the same way. Checked and skipped for stale or thin data: Dallas, Kansas City, Honolulu, Sonoma County, Prince George's County.
