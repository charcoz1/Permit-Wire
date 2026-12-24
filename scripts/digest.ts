/**
 * The paid product: each subscriber's fresh permits as a spreadsheet file, emailed every morning.
 *   npm run digest            permits that are new since the previous fetch
 *   npm run digest -- 7       the last 7 days (useful for a new subscriber's first email)
 * Subscribers live in private/subscribers.json, which is never committed:
 *   [{ "email": "pat@acmeroofing.com", "cities": ["austin"], "trades": ["roofing"], "minValue": 5000 }]
 * Without RESEND_API_KEY and DIGEST_FROM set, nothing is sent: files are written to private/out/ and listed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { CITIES } from "../src/lib/cities.ts";
import { daysAgo, pick, toCsv, type Subscriber } from "../src/lib/csv.ts";
import type { Permit } from "../src/lib/types.ts";

// With a number: the last N days. Without: only permits that were new on the latest fetch.
const days = Number(process.argv[2]) > 0 ? Math.min(37, Number(process.argv[2])) : 0;
const { today, permits } = JSON.parse(readFileSync(days ? "private/permits.json" : "private/new.json", "utf8")) as { today: string; permits: Permit[] };
const since = daysAgo(today, days || 37), cityName = (k: string) => CITIES.find((c) => c.key === k)?.name ?? k;
// On the nightly server run the list comes from the SUBSCRIBERS_JSON secret, since the file is never committed.
const subs: Subscriber[] = process.env.SUBSCRIBERS_JSON ? JSON.parse(process.env.SUBSCRIBERS_JSON) : existsSync("private/subscribers.json") ? JSON.parse(readFileSync("private/subscribers.json", "utf8")) : [];
const key = process.env.RESEND_API_KEY, from = process.env.DIGEST_FROM;
mkdirSync("private/out", { recursive: true });

for (const c of CITIES) {
  const rows = pick(permits, { email: "", cities: [c.key], trades: "all" }, since);
  writeFileSync(`private/out/${c.key}-${today}.csv`, toCsv(rows, cityName));
  console.log(`${c.name.padEnd(18)} ${String(rows.length).padStart(5)} ${days ? `permits in the last ${days} days` : "new permits"}`);
}
if (!subs.length) console.log("\nNo subscribers yet (private/subscribers.json is missing or empty). City files are in private/out/.");
for (const sub of subs) {
  const rows = pick(permits, sub, since), csv = toCsv(rows, cityName), where = sub.cities.map(cityName).join(", ");
  if (!rows.length) { console.log(`${sub.email}: nothing new, no email`); continue; }
  if (!key || !from) { console.log(`${sub.email}: ${rows.length} permits ready (not sent: email is not set up)`); continue; }
  const top = rows.slice(0, 8).map((p) => `${p.date}  ${p.address}  ${p.value ? "$" + p.value.toLocaleString("en-US") : ""}  ${p.desc.slice(0, 70)}`).join("\n");
  const res = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: sub.email, subject: `${rows.length} new permits in ${where}`, text: `${rows.length} new building permits${days ? ` from the last ${days} days` : ""}. The full list is attached as a spreadsheet file.\n\nBiggest first:\n${top}\n\nReply to this email to change your cities or trades, or to cancel.`,
      attachments: [{ filename: `permits-${today}.csv`, content: Buffer.from(csv).toString("base64") }] }) });
  console.log(`${sub.email}: ${rows.length} permits, ${res.ok ? "sent" : `SEND FAILED (${res.status})`}`);
}
