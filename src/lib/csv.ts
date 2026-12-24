import { tradeName } from "./types.ts";
import type { Permit, Trade } from "./types.ts";

/** One CSV cell. A leading apostrophe stops a spreadsheet from running text that starts like a formula. */
const cell = (v: unknown): string => { let t = v == null ? "" : String(v); if (/^[=+\-@]/.test(t)) t = `'${t}`; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function toCsv(rows: Permit[], cityName: (key: string) => string): string {
  const head = ["Issued", "City", "Address", "ZIP", "Trades", "Permit type", "Description", "Declared value", "Contractor on permit", "Permit number"];
  return [head, ...rows.map((p) => [p.date, cityName(p.city), p.address, p.zip, p.trades.map(tradeName).join("; "), p.type, p.desc, p.value ?? "", p.contractor ?? "", p.id])].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export interface Subscriber { email: string; cities: string[]; trades: Trade[] | "all"; minValue?: number }
/** The permits one subscriber should get: their cities, their trades, at or above their minimum job value. */
export function pick(all: Permit[], sub: Subscriber, since: string): Permit[] {
  return all.filter((p) => p.date >= since && sub.cities.includes(p.city) && (sub.trades === "all" || p.trades.some((t) => (sub.trades as Trade[]).includes(t))) && (!sub.minValue || (p.value ?? 0) >= sub.minValue))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.value ?? 0) - (a.value ?? 0)));
}

export const daysAgo = (today: string, n: number): string => new Date(Date.parse(`${today}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
/** What the public website may show: nothing newer than `delayDays`, and never the contractor's name. */
export function publicView(all: Permit[], today: string, delayDays: number): Permit[] {
  const cutoff = daysAgo(today, delayDays);
  // Some cities repeat the contractor's name inside the description, so it is cut out of there too.
  return all.filter((p) => p.date <= cutoff).map((p) => ({ ...p, contractor: null, desc: p.contractor && p.contractor.length > 3 ? p.desc.split(p.contractor).join("[contractor]") : p.desc }));
}
