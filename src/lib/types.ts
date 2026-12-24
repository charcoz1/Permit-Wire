export type Trade = "roofing" | "solar" | "hvac" | "electrical" | "plumbing" | "new-construction" | "remodel" | "demolition" | "pool" | "fence-deck" | "windows-siding" | "other";

/** One building permit, in the same shape for every city. */
export interface Permit {
  id: string;
  city: string;                 // city key, e.g. "austin"
  date: string;                 // issue date, YYYY-MM-DD
  address: string;
  zip: string;
  type: string;                 // the city's own permit type wording
  desc: string;                 // work description, trimmed
  value: number | null;         // declared job value in dollars, when the city gives one
  contractor: string | null;    // contractor named on the permit. Never shown on the public site.
  trades: Trade[];
}

export const TRADES: { key: Trade; name: string; buyers: string }[] = [
  { key: "new-construction", name: "New construction", buyers: "subcontractors, suppliers, dumpster and equipment rental" },
  { key: "remodel", name: "Remodels and additions", buyers: "flooring, cabinets, countertops, painters, suppliers" },
  { key: "roofing", name: "Roofing", buyers: "roofing suppliers, gutter and insulation installers" },
  { key: "solar", name: "Solar", buyers: "electricians, battery and roofing partners" },
  { key: "hvac", name: "HVAC and mechanical", buyers: "equipment distributors, duct and insulation crews" },
  { key: "electrical", name: "Electrical", buyers: "electrical suppliers, EV charger and generator installers" },
  { key: "plumbing", name: "Plumbing", buyers: "plumbing suppliers, restoration and drain services" },
  { key: "demolition", name: "Demolition", buyers: "haulers, excavation, builders looking for lots" },
  { key: "pool", name: "Pools and spas", buyers: "fence, deck, landscaping and pool-service companies" },
  { key: "fence-deck", name: "Fences, decks and patios", buyers: "lumber suppliers, landscapers" },
  { key: "windows-siding", name: "Windows, doors and siding", buyers: "window and siding suppliers, painters" },
];
export const tradeName = (t: Trade): string => TRADES.find((x) => x.key === t)?.name ?? "Other";
