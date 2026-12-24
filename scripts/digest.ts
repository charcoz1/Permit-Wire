/**
 * The paid product: each subscriber's fresh permits as a spreadsheet file, emailed every morning.
 *   npm run digest            permits that are new since the previous fetch
 *   npm run digest -- 7       the last 7 days, to everyone
 *
 * Who gets it, in order of preference:
 *   STRIPE_KEY set            everyone with an active subscription in Stripe (pay = added, cancel = removed, automatic)
 *   SUBSCRIBERS_JSON set      a hand-kept list
 *   private/subscribers.json  the same, for testing on your own machine
 * A subscriber's first email covers the last 7 days so they start with a full list.
 * Without RESEND_API_KEY and DIGEST_FROM nothing is sent: files are written to private/out/ and listed.
 * With OWNER_EMAIL set, the owner gets a short report whenever something needs attention, and every Monday.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { CITIES } from "../src/lib/cities.ts";
import { daysAgo, pick, toCsv, type Subscriber } from "../src/lib/csv.ts";
import { loadFromStripe } from "../src/lib/stripe.ts";
import type { Permit } from "../src/lib/types.ts";

const days = Number(process.argv[2]) > 0 ? Math.min(37, Number(process.argv[2])) : 0;
const read = <T,>(f: string, fallback: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : fallback);
const full = read<{ today: string; permits: Permit[] }>("private/permits.json", { today: new Date().toISOString().slice(0, 10), permits: [] });
const fresh = read<{ today: string; permits: Permit[] }>("private/new.json", { today: full.today, permits: [] });
const health = read<{ warnings: string[] }>("private/health.json", { warnings: [] });
const today = full.today, cityName = (k: string) => CITIES.find((c) => c.key === k)?.name ?? k;
const env = process.env, key = env.RESEND_API_KEY, from = env.DIGEST_FROM, portal = env.STRIPE_PORTAL_URL;
const problems: string[] = [...health.warnings];

let subs: (Subscriber & { id?: string })[] = [];
try {
  if (env.STRIPE_KEY) { const r = await loadFromStripe(env.STRIPE_KEY); subs = r.subs; problems.push(...r.problems); }
  else if (env.SUBSCRIBERS_JSON) subs = JSON.parse(env.SUBSCRIBERS_JSON);
  else subs = read("private/subscribers.json", []);
} catch (e) { problems.push(`Could not load subscribers, so no lead emails went out: ${(e as Error).message}`); }

async function send(to: string, subject: string, text: string, csv?: string): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, ...(csv ? { attachments: [{ filename: `permits-${today}.csv`, content: Buffer.from(csv).toString("base64") }] } : {}) }) });
  return res.ok;
}

mkdirSync("private/out", { recursive: true });
for (const c of CITIES) writeFileSync(`private/out/${c.key}-${today}.csv`, toCsv(pick(fresh.permits, { email: "", cities: [c.key], trades: "all" }, daysAgo(today, 37)), cityName));

const welcomed = new Set(read<string[]>("data/welcomed.json", []));
let sent = 0, failed = 0, quiet = 0;
for (const sub of subs) {
  const isNew = Boolean(sub.id) && !welcomed.has(sub.id!), span = days || (isNew ? 7 : 0);
  const rows = span ? pick(full.permits, sub, daysAgo(today, span)) : pick(fresh.permits, sub, daysAgo(today, 37));
  const who = sub.id ?? sub.email;
  if (!rows.length && !isNew) { quiet++; continue; }
  if (!key || !from) { console.log(`${who}: ${rows.length} permits ready (not sent: email is not set up)`); continue; }
  const top = rows.slice(0, 8).map((p) => `${p.date}  ${p.address}  ${p.value ? "$" + p.value.toLocaleString("en-US") : ""}  ${p.desc.slice(0, 70)}`).join("\n");
  const body = `${isNew ? "Welcome. Your first list covers the last 7 days; after this you get only what is new each morning.\n\n" : ""}${rows.length} building permits${span ? ` from the last ${span} days` : " new since yesterday"} in ${sub.cities.map(cityName).join(", ")}. The full list is attached as a spreadsheet file.\n\n${top ? `Biggest first:\n${top}\n\n` : ""}Permits are public records and can contain errors.${portal ? ` Manage or cancel your subscription: ${portal}` : " Reply to this email to cancel."}`;
  if (await send(sub.email, `${rows.length} new permits in ${sub.cities.map(cityName).join(", ")}`, body, toCsv(rows, cityName))) { sent++; if (sub.id) welcomed.add(sub.id); }
  else { failed++; problems.push(`Email to subscriber ${who} failed`); }
}
writeFileSync("data/welcomed.json", JSON.stringify([...welcomed]));
console.log(`${subs.length} subscribers: ${sent} emailed, ${quiet} had nothing new, ${failed} failed. ${fresh.permits.length} new permits today.`);
if (problems.length) console.log("Needs attention:\n- " + problems.join("\n- "));

// The owner's report: only when something is wrong, plus a Monday summary.
const monday = new Date(`${today}T12:00:00Z`).getUTCDay() === 1;
if (env.OWNER_EMAIL && key && from && (problems.length || monday)) {
  const text = `Subscribers: ${subs.length}\nLead emails sent today: ${sent}\nNew permits found today: ${fresh.permits.length}\n\n${problems.length ? "Needs attention:\n- " + problems.join("\n- ") : "Nothing needs attention."}`;
  await send(env.OWNER_EMAIL, problems.length ? `Permit Wire: ${problems.length} thing${problems.length === 1 ? "" : "s"} to look at` : `Permit Wire weekly: ${subs.length} subscribers`, text);
}
if (failed) process.exitCode = 1;
