import { CITIES } from "./cities.ts";
import type { Subscriber } from "./csv.ts";
import { TRADES, type Trade } from "./types.ts";

/** The parts of a Stripe Checkout Session we read. The buyer picks city and trade in dropdowns on the payment page. */
export interface Session { subscription?: string | null; customer_details?: { email?: string | null } | null; custom_fields?: { key: string; dropdown?: { value?: string | null } | null }[] | null }
export interface PaidSubscriber extends Subscriber { id: string }

/**
 * Turn Stripe's records into the list of people to email. Someone is on the list only while their subscription is active,
 * so paying adds them and cancelling removes them with nobody touching anything.
 * A session with an unknown city is returned in `problems` instead of being guessed at.
 */
export function subscribersFrom(sessions: Session[], activeIds: Set<string>): { subs: PaidSubscriber[]; problems: string[] } {
  const subs: PaidSubscriber[] = [], problems: string[] = [], seen = new Set<string>();
  for (const s of sessions) {
    const id = s.subscription ?? "", email = s.customer_details?.email ?? "";
    if (!id || !activeIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    const field = (k: string) => s.custom_fields?.find((f) => f.key === k)?.dropdown?.value ?? "";
    const city = field("city").replace(/_/g, "-"), trade = field("trade").replace(/_/g, "-");
    if (!email) { problems.push(`${id}: no email on the payment`); continue; }
    if (!CITIES.some((c) => c.key === city)) { problems.push(`${id}: unknown city "${city}"`); continue; }
    subs.push({ id, email, cities: [city], trades: TRADES.some((t) => t.key === trade) ? [trade as Trade] : "all" });
  }
  return { subs, problems };
}

/** Read active subscribers from Stripe with a read-only key. */
export async function loadFromStripe(key: string): Promise<{ subs: PaidSubscriber[]; problems: string[] }> {
  const all = async <T extends { id: string }>(path: string): Promise<T[]> => {
    const out: T[] = [];
    for (let after = "", page = 0; page < 50; page++) {
      const res = await fetch(`https://api.stripe.com/v1/${path}&limit=100${after ? `&starting_after=${after}` : ""}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`Stripe answered ${res.status} for ${path.split("?")[0]}`);
      const body = (await res.json()) as { data: T[]; has_more: boolean };
      out.push(...body.data);
      if (!body.has_more || !body.data.length) break;
      after = body.data[body.data.length - 1]!.id;
    }
    return out;
  };
  const active = new Set<string>();
  for (const status of ["active", "trialing"]) for (const s of await all<{ id: string }>(`subscriptions?status=${status}`)) active.add(s.id);
  return subscribersFrom(await all<Session & { id: string }>("checkout/sessions?status=complete"), active);
}
