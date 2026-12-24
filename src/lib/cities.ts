import { classify } from "./classify.ts";
import type { Permit } from "./types.ts";

type Row = Record<string, unknown>;
export interface City {
  key: string; name: string; state: string;
  host: string; dataset: string; dateField: string;
  /** Extra filter in the data portal's query language, to leave out renewals and the like. */
  where?: string;
  /** Where the data comes from, shown on the site. */
  source: string;
  map: (r: Row) => Omit<Permit, "city" | "date" | "trades"> & { hints?: Parameters<typeof classify>[2] };
}

const s = (v: unknown): string => (v == null ? "" : String(v).replace(/^"+|"+$/g, "").replace(/\s+/g, " ").trim());
const money = (v: unknown): number | null => { const n = Number(String(v ?? "").replace(/[$,]/g, "")); return Number.isFinite(n) && n > 0 ? Math.round(n) : null; };
const who = (v: unknown): string | null => { const t = s(v); return !t || /^(n\/?a|null|none|owner|self|tbd|unknown)$|home.?owner|owner.?builder/i.test(t) ? null : t; };
const join = (...parts: unknown[]): string => parts.map(s).filter(Boolean).join(" ");

export const CITIES: City[] = [
  { key: "new-york", name: "New York City", state: "NY", host: "data.cityofnewyork.us", dataset: "rbx6-tga4", dateField: "issued_date", where: "filing_reason = 'Initial Permit'", source: "NYC Department of Buildings, DOB NOW approved permits",
    map: (r) => ({ id: s(r.work_permit), address: join(r.house_no, r.street_name) + (s(r.borough) ? `, ${s(r.borough)}` : ""), zip: s(r.zip_code), type: s(r.work_type), desc: s(r.job_description), value: money(r.estimated_job_costs), contractor: who(r.applicant_business_name) }) },
  { key: "austin", name: "Austin", state: "TX", host: "data.austintexas.gov", dataset: "3syk-w9eu", dateField: "issue_date", source: "City of Austin, issued construction permits",
    map: (r) => ({ id: s(r.permit_number), address: s(r.original_address1), zip: s(r.original_zip), type: join(r.permit_class_mapped, r.permit_type_desc, s(r.work_class) ? `(${s(r.work_class)})` : ""), desc: s(r.description), value: money(r.total_job_valuation), contractor: who(r.contractor_company_name) }) },
  { key: "los-angeles", name: "Los Angeles", state: "CA", host: "data.lacity.org", dataset: "pi9x-tg5x", dateField: "issue_date", source: "City of Los Angeles Department of Building and Safety",
    map: (r) => ({ id: s(r.permit_nbr), address: s(r.primary_address), zip: s(r.zip_code), type: join(r.permit_type, s(r.permit_sub_type) ? `· ${s(r.permit_sub_type)}` : ""), desc: s(r.work_desc), value: money(r.valuation), contractor: null, hints: { solar: s(r.solar) === "Y" } }) },
  { key: "chicago", name: "Chicago", state: "IL", host: "data.cityofchicago.org", dataset: "ydr8-5enu", dateField: "issue_date", source: "City of Chicago Department of Buildings",
    map: (r) => { let contractor: string | null = null; for (let i = 1; i <= 15 && !contractor; i++) if (/^CONTRACTOR/i.test(s(r[`contact_${i}_type`]))) contractor = who(r[`contact_${i}_name`]);
      return { id: s(r.permit_), address: join(r.street_number, r.street_direction, r.street_name), zip: "", type: s(r.permit_type).replace(/^PERMIT\s*[-\u2013]\s*/, ""), desc: s(r.work_description), value: money(r.reported_cost), contractor }; } },
  { key: "new-orleans", name: "New Orleans", state: "LA", host: "data.nola.gov", dataset: "rcm3-fn58", dateField: "issuedate", source: "City of New Orleans Department of Safety and Permits",
    map: (r) => ({ id: s(r.numstring), address: s(r.address), zip: "", type: s(r.type), desc: s(r.description), value: money(r.constrval), contractor: who(r.contractors) }) },
  { key: "san-francisco", name: "San Francisco", state: "CA", host: "data.sfgov.org", dataset: "i98e-djp9", dateField: "issued_date", source: "San Francisco Department of Building Inspection",
    map: (r) => ({ id: s(r.permit_number), address: join(r.street_number, r.street_name, r.street_suffix), zip: s(r.zipcode), type: s(r.permit_type_definition), desc: s(r.description), value: money(r.revised_cost) ?? money(r.estimated_cost), contractor: null }) },
  { key: "cincinnati", name: "Cincinnati", state: "OH", host: "data.cincinnati-oh.gov", dataset: "uhjb-xac9", dateField: "issueddate", source: "City of Cincinnati building permits",
    map: (r) => ({ id: s(r.permitnum), address: s(r.originaladdress1), zip: s(r.originalzip), type: join(r.permittypemapped, s(r.workclassmapped) ? `(${s(r.workclassmapped)})` : ""), desc: s(r.description), value: money(r.estprojectcostdec), contractor: who(r.companyname) }) },
  { key: "baton-rouge", name: "Baton Rouge", state: "LA", host: "data.brla.gov", dataset: "7fq7-8j7r", dateField: "issueddate", source: "City of Baton Rouge and East Baton Rouge Parish permits",
    map: (r) => ({ id: s(r.permitnumber), address: s(r.streetaddress), zip: s(r.zip), type: s(r.permittype), desc: s(r.projectdescription), value: money(r.projectvalue), contractor: who(r.contractorname) }) },
  { key: "montgomery-county", name: "Montgomery County", state: "MD", host: "data.montgomerycountymd.gov", dataset: "m88u-pqki", dateField: "issueddate", source: "Montgomery County Department of Permitting Services",
    map: (r) => ({ id: s(r.permitno), address: join(r.stno, r.stname, r.suffix) + (s(r.city) ? `, ${s(r.city)}` : ""), zip: s(r.zip), type: join(r.applicationtype, s(r.worktype) ? `(${s(r.worktype)})` : ""), desc: join(r.description, r.usecode), value: money(r.declaredvaluation), contractor: null }) },
  { key: "mesa", name: "Mesa", state: "AZ", host: "data.mesaaz.gov", dataset: "dzpk-hxfb", dateField: "issued_date", source: "City of Mesa building permits",
    map: (r) => ({ id: s(r.permit_number), address: s(r.property_address), zip: "", type: s(r.record_type) || s(r.permit_type), desc: s(r.description_of_work), value: money(r.icc_value), contractor: who(r.contractor_name) }) },
];
export const cityByKey = (key: string): City | undefined => CITIES.find((c) => c.key === key);

/** Turn one raw row from a city's data portal into our common shape. Returns null when it has no id, date or address. */
export function normalize(city: City, r: Row): Permit | null {
  const date = s(r[city.dateField]).slice(0, 10), m = city.map(r);
  if (!m.id || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !m.address) return null;
  const { hints, ...rest } = m;
  return { ...rest, desc: rest.desc.slice(0, 240), city: city.key, date, trades: classify(rest.type, rest.desc, hints) };
}
