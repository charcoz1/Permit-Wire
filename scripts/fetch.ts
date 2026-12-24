/**
 * Pull the last 37 days of building permits for every city from its public open-data portal.
 * Writes two files:
 *   private/permits.json  everything, including today's permits and contractor names (never published)
 *   data/public.json      what the website may show: a week old or more, no contractor names, plus counts
 *   private/new.json      permits not seen on the previous run (what the daily email sends)
 *   data/seen.json        the permit numbers seen so far, so the next run knows what is new
 * Read-only: it only downloads public records.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { CITIES, normalize, type City } from "../src/lib/cities.ts";
import { daysAgo, publicView, toCsv } from "../src/lib/csv.ts";
import { TRADES, type Permit, type Trade } from "../src/lib/types.ts";

const WINDOW_DAYS = 37, PUBLIC_DELAY_DAYS = 7, PUBLIC_ROWS_PER_CITY = 250, PAGE = 5000;
const today = new Date().toISOString().slice(0, 10), since = daysAgo(today, WINDOW_DAYS), tomorrow = daysAgo(today, -1);

async function pull(city: City): Promise<Permit[]> {
  const out = new Map<string, Permit>();
  for (let offset = 0; offset < 60_000; offset += PAGE) {
    const where = `${city.dateField} >= '${since}T00:00:00' AND ${city.dateField} < '${tomorrow}T00:00:00'` + (city.where ? ` AND ${city.where}` : "");
    const url = `https://${city.host}/resource/${city.dataset}.json?` + new URLSearchParams({ $where: where, $order: `${city.dateField} DESC`, $limit: String(PAGE), $offset: String(offset) });
    const res = await fetch(url, { headers: { "User-Agent": "permit-leads/1.0" }, signal: AbortSignal.timeout(90_000) });
    if (!res.ok) throw new Error(`${city.name}: the data portal answered ${res.status}`);
    const rows = (await res.json()) as Record<string, unknown>[];
    for (const r of rows) { const p = normalize(city, r); if (p && !out.has(p.id)) out.set(p.id, p); }
    if (rows.length < PAGE) break;
  }
  return [...out.values()];
}

const all: Permit[] = [], report: string[] = [], failed: string[] = [];
for (const city of CITIES) {
  try { const rows = await pull(city); all.push(...rows); report.push(`${city.name.padEnd(18)} ${String(rows.length).padStart(6)} permits, newest ${rows.reduce((m, p) => (p.date > m ? p.date : m), "")}`); }
  catch (e) { failed.push(city.key); report.push(`${city.name.padEnd(18)} FAILED: ${(e as Error).message}`); }
}
console.log(report.join("\n"));
if (failed.length === CITIES.length) { console.error("Every city failed, so nothing was written."); process.exit(1); }

const weekAgo = daysAgo(today, PUBLIC_DELAY_DAYS), pub = publicView(all, today, PUBLIC_DELAY_DAYS);
const stats = CITIES.map((c) => {
  const mine = all.filter((p) => p.city === c.key), fresh = mine.filter((p) => p.date > weekAgo);
  const byTrade = Object.fromEntries(TRADES.map((t) => [t.key, { month: mine.filter((p) => p.trades.includes(t.key)).length, fresh: fresh.filter((p) => p.trades.includes(t.key)).length }])) as Record<Trade, { month: number; fresh: number }>;
  const perDay: Record<string, number> = {};
  for (const p of mine) perDay[p.date] = (perDay[p.date] ?? 0) + 1;
  return { city: c.key, ok: !failed.includes(c.key), month: mine.length, fresh: fresh.length, newest: mine.reduce((m, p) => (p.date > m ? p.date : m), ""), value: mine.reduce((a, p) => a + (p.value ?? 0), 0), withContractor: mine.filter((p) => p.contractor).length, byTrade, perDay };
});
const rows = CITIES.flatMap((c) => {
  const mine = pub.filter((p) => p.city === c.key).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.value ?? 0) - (a.value ?? 0)));
  // Keep the newest rows, but make sure every trade page has something to show.
  const keep = new Set(mine.slice(0, PUBLIC_ROWS_PER_CITY));
  for (const t of TRADES) mine.filter((p) => p.trades.includes(t.key)).slice(0, 40).forEach((p) => keep.add(p));
  return mine.filter((p) => keep.has(p));
});
mkdirSync("private", { recursive: true }); mkdirSync("data", { recursive: true });
// Cities publish a day or more late, so "new" means "not seen on the previous run", not "issued yesterday".
const seenBefore = new Set<string>(existsSync("data/seen.json") ? (JSON.parse(readFileSync("data/seen.json", "utf8")) as string[]) : []);
const keyOf = (p: Permit) => `${p.city}|${p.id}`, firstRun = seenBefore.size === 0;
const fresh = all.filter((p) => !seenBefore.has(keyOf(p)) && (!firstRun || p.date >= daysAgo(today, 3)));
// A city that failed this run keeps its old entries, so its permits are not all "new" again tomorrow.
const kept = [...seenBefore].filter((k) => failed.includes(k.split("|")[0] ?? ""));
writeFileSync("data/seen.json", JSON.stringify([...new Set([...kept, ...all.map(keyOf)])]));
writeFileSync("private/new.json", JSON.stringify({ today, permits: fresh }));
// Health notes for the owner's report: a city that failed, or whose newest permit is more than 10 days old.
const warnings = [...failed.map((k) => `${k}: the city's data feed did not answer`), ...stats.filter((x) => x.ok && x.newest < daysAgo(today, 10)).map((x) => `${x.city}: newest permit is ${x.newest || "missing"}, the city may have stopped updating`)];
writeFileSync("private/health.json", JSON.stringify({ warnings }));
if (warnings.length) console.log("Warnings:\n- " + warnings.join("\n- "));
console.log(`${fresh.length} permits are new since the last run.`);
writeFileSync("private/permits.json", JSON.stringify({ fetchedAt: new Date().toISOString(), today, permits: all }));
writeFileSync("data/public.json", JSON.stringify({ fetchedAt: new Date().toISOString(), today, windowDays: WINDOW_DAYS, delayDays: PUBLIC_DELAY_DAYS, stats, rows }));
// A real sample of the paid file for the website: one city, a week old or more, so buyers can see the format.
const sampleRows = all.filter((p) => p.city === "austin" && p.date <= weekAgo && p.date > daysAgo(today, PUBLIC_DELAY_DAYS + 3) && p.contractor && p.value).sort((a, b) => (b.value ?? 0) - (a.value ?? 0)).slice(0, 60);
mkdirSync("public", { recursive: true });
writeFileSync("public/sample-austin.csv", toCsv(sampleRows, (k) => CITIES.find((c) => c.key === k)?.name ?? k));
console.log(`\n${all.length} permits in all. Public file: ${rows.length} rows, all dated ${weekAgo} or earlier, no contractor names.`);
