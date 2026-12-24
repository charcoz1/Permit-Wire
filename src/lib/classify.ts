import type { Trade } from "./types.ts";

/** Keyword rules that sort a permit into trades from the city's own wording. A permit can match more than one. */
const RULES: [Trade, RegExp][] = [
  ["solar", /\bsolar\b|photovoltaic|\bpv\b/],
  ["roofing", /\broof|re-?roof|shingle/],
  ["hvac", /\bhvac\b|mechanical|furnace|air.?condition|\ba\/c\b|heat pump|\bduct|boiler|\bcondenser|mini.?split/],
  ["electrical", /electric|wiring|\bpanel\b|service upgrade|ev charg|generator/],
  ["plumbing", /plumb|water heater|sewer|re-?pipe|gas (line|test|piping)|fuel gas|backflow|sprinkler/],
  ["demolition", /demol|\braze\b|wreck/],
  ["pool", /\bpools?\b|\bspa\b|hot tub/],
  ["fence-deck", /\bfenc|\bdecks?\b|patio|pergola|retaining wall|carport/],
  ["windows-siding", /window|\bdoors?\b|siding/],
  ["new-construction", /new (construction|building|single|sfr|sfd|home|house|dwelling|residen|duplex|two.?family|multi|commercial|townho|apartment|structure)|\bnew const|\berect|ground.?up|\badu\b|building (permit )?\(new\)|construct (\w+[ -]){0,4}(dwelling|residence|building|townho|duplex|house\b)|accessory dwelling/],
  ["remodel", /remodel|renovat|alter|addition|interior|kitchen|bath|tenant (improvement|finish|build)|build.?out|\bfinish (the )?basement|rehab|repair|convert/],
];

export function classify(type: string, desc: string, hints: Partial<Record<Trade, boolean>> = {}): Trade[] {
  const text = `${type} ${desc}`.toLowerCase(), words = desc.toLowerCase(), out = new Set<Trade>();
  for (const [trade, re] of RULES) {
    // Cities file almost everything under a type like "Alter/Repair", so "remodel" has to come from the description itself.
    if (trade === "remodel") { if (re.test(words) || (!out.size && re.test(text))) out.add(trade); }
    else if (re.test(text) || hints[trade]) out.add(trade);
  }
  // "Replace roof and repair decking" is a roofing job, not a deck: drop fence-deck when the only match was roof decking.
  if (out.has("roofing") && out.has("fence-deck") && !/\bfenc|patio|pergola|retaining wall|carport|\b(new|build|construct|wood|rear|front|back) deck/.test(text)) out.delete("fence-deck");
  // A plain re-roof or equipment swap that says "repair" is that trade's job, not a remodel.
  if (out.has("remodel") && out.size > 1 && !/remodel|renovat|addition|kitchen|bath|tenant|build.?out|basement|rehab|convert|interior/.test(words)) out.delete("remodel");
  return out.size ? [...out] : ["other"];
}
