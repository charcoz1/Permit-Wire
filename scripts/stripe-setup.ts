/**
 * One-time: create the subscription product, its monthly price and the payment page in Stripe.
 * The payment page asks the buyer for their city and trade, which is how the daily email knows what to send.
 *
 *   1. Put your Stripe secret key, alone on one line, in private/stripe-key.txt (that folder is never committed).
 *   2. npm run stripe-setup
 *   3. Delete private/stripe-key.txt.
 *
 * It prints the payment link and nothing secret. A key starting sk_test_ makes a test-mode link that takes no real money.
 */
import { existsSync, readFileSync } from "node:fs";
import { CITIES } from "../src/lib/cities.ts";
import { plain } from "../src/lib/stripe.ts";
import { TRADES } from "../src/lib/types.ts";
import { site } from "../src/site.ts";

if (!existsSync("private/stripe-key.txt")) { console.error("Put your Stripe secret key in private/stripe-key.txt first."); process.exit(1); }
const key = readFileSync("private/stripe-key.txt", "utf8").trim();
if (!/^(sk|rk)_(test|live)_\w+$/.test(key)) { console.error("private/stripe-key.txt does not look like a Stripe secret key (it should start with sk_test_ or sk_live_)."); process.exit(1); }

async function post(path: string, form: Record<string, string>): Promise<{ id: string; url?: string }> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(form) });
  const body = (await res.json()) as { id: string; url?: string; error?: { message: string } };
  if (!res.ok) throw new Error(`Stripe refused ${path}: ${body.error?.message ?? res.status}`);
  return body;
}
/** The form fields for one dropdown question on the payment page. */
export function dropdown(i: number, key: string, label: string, options: { label: string; value: string }[]): Record<string, string> {
  const f: Record<string, string> = { [`custom_fields[${i}][key]`]: key, [`custom_fields[${i}][label][type]`]: "custom", [`custom_fields[${i}][label][custom]`]: label, [`custom_fields[${i}][type]`]: "dropdown" };
  options.forEach((o, n) => { f[`custom_fields[${i}][dropdown][options][${n}][label]`] = o.label; f[`custom_fields[${i}][dropdown][options][${n}][value]`] = o.value; });
  return f;
}

const product = await post("products", { name: `${site.name} daily permit list`, description: "New building permits for one city, emailed every morning as a spreadsheet." });
const price = await post("prices", { product: product.id, currency: "usd", unit_amount: String(site.price * 100), "recurring[interval]": "month" });
const link = await post("payment_links", {
  "line_items[0][price]": price.id, "line_items[0][quantity]": "1",
  ...dropdown(0, "city", "Which city?", CITIES.map((c) => ({ label: `${c.name}, ${c.state}`, value: plain(c.key) }))),
  ...dropdown(1, "trade", "Which trade?", [{ label: "All trades", value: "all" }, ...TRADES.map((t) => ({ label: t.name, value: plain(t.key) }))]),
});
const tradeOptions = [{ label: "All trades", value: "all" }, ...TRADES.map((t) => ({ label: t.name, value: plain(t.key) }))];
const priceAll = await post("prices", { product: product.id, currency: "usd", unit_amount: String(site.priceAll * 100), "recurring[interval]": "month", nickname: "Every city" });
const linkAll = await post("payment_links", { "line_items[0][price]": priceAll.id, "line_items[0][quantity]": "1", ...dropdown(0, "trade", "Which trade?", tradeOptions) });
const mode = key.includes("_test_") ? "TEST MODE (no real money). " : "";
console.log(mode + "Payment links created:");
console.log("  one city, " + site.price + " dollars a month:    " + link.url);
console.log("  every city, " + site.priceAll + " dollars a month: " + linkAll.url);
console.log("Give these links to Claude, or paste them into checkoutUrl and checkoutUrlAll in src/site.ts. Then delete private/stripe-key.txt.");
