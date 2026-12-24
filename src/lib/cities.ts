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
  { key: "orlando", name: "Orlando", state: "FL", host: "data.cityoforlando.net", dataset: "ryhf-m453", dateField: "issue_permit_date", source: "City of Orlando permit applications",
    map: (r) => ({ id: s(r.permit_number), address: s(r.permit_address), zip: "", type: join(r.application_type, s(r.worktype) ? `(${s(r.worktype)})` : ""), desc: s(r.project_name), value: money(r.estimated_cost), contractor: who(r.contractor_name) }) },
  { key: "cambridge", name: "Cambridge", state: "MA", host: "data.cambridgema.gov", dataset: "3wsm-e5jx", dateField: "issue_date", source: "City of Cambridge Inspectional Services, permit finder",
    map: (r) => ({ id: `${s(r.permit_type)} ${s(r.id)}`.trim(), address: s(r.full_address).replace(/, Cambridge, MA.*$/i, ""), zip: (s(r.full_address).match(/\b\d{5}\b(?!.*\b\d{5}\b)/) ?? [""])[0], type: s(r.permit_type), desc: "", value: null, contractor: null }) },
  { key: "norfolk", name: "Norfolk", state: "VA", host: "data.norfolk.gov", dataset: "fahm-yuh4", dateField: "issue_date", source: "City of Norfolk permits",
    map: (r) => ({ id: s(r.permit_number), address: s(r.address), zip: "", type: join(r.use_class, r.type), desc: s(r.work_type), value: money(r.project_cost), contractor: null }) },
  { key: "pierce-county", name: "Pierce County", state: "WA", host: "internal.open.piercecountywa.gov", dataset: "nhnt-v7ka", dateField: "issueddate", where: "applicationdept = '*BUILDING*'", source: "Pierce County Planning and Public Works permits",
    map: (r) => ({ id: s(r.applicationnumber), address: s(r.siteaddress), zip: "", type: s(r.applicationtype), desc: s(r.workdescription), value: null, contractor: null }) },
  { key: "collin-county", name: "Collin County", state: "TX", host: "data.texas.gov", dataset: "82ee-gbj5", dateField: "permitissueddate", source: "Collin Central Appraisal District building permits (McKinney, Plano, Frisco, Allen and nearby)",
    map: (r) => ({ id: `${s(r.permitnum)}-${s(r.permitid)}`, address: s(r.situsconcatshort) + (s(r.situscity) ? `, ${s(r.situscity)}` : ""), zip: s(r.situszip), type: join(r.proprescom, r.permittypedescr), desc: s(r.permittypedescr), value: money(r.permitvalue), contractor: who(r.permitbuildername) }) },
  { key: "college-station", name: "College Station", state: "TX", host: "data.cstx.gov", dataset: "hrbn-znt6", dateField: "issued_date", source: "City of College Station permits",
    map: (r) => ({ id: s(r.permit_number), address: s(r.address_1), zip: s(r.zip), type: join(r.permit_type, s(r.permit_subtype) ? `· ${s(r.permit_subtype)}` : ""), desc: s(r.permit_description), value: money(r.valuation), contractor: null }) },
  { key: "everett", name: "Everett", state: "WA", host: "data.everettwa.gov", dataset: "3w3u-656c", dateField: "issueddate", source: "City of Everett permits",
    map: (r) => ({ id: s(r.permitno), address: s(r.siteaddress).replace(/, EVERETT, WA.*$/i, ""), zip: (s(r.siteaddress).match(/\b\d{5}$/) ?? [""])[0], type: join(r.permittype, s(r.permitsubtype) ? `· ${s(r.permitsubtype)}` : ""), desc: s(r.permitdesc), value: money(r.jobvalue), contractor: /^OWNER/i.test(s(r.contractorname)) ? null : who(r.contractorname) }) },
  { key: "somerville", name: "Somerville", state: "MA", host: "data.somervillema.gov", dataset: "nneb-s3f7", dateField: "issue_date", where: "application_category = 'Permitting'", source: "City of Somerville applications for permits and licenses",
    map: (r) => ({ id: s(r.application_number), address: s(r.application_address).replace(/,? SOMERVILLE MASSACHUSETTS.*$/i, ""), zip: "", type: join(r.application_type, s(r.application_subtype) ? `(${s(r.application_subtype)})` : ""), desc: s(r.project_description_or_business_name), value: money(r.estimated_construction_cost), contractor: who(r.contractor_company) ?? who(r.applicant_company_name) }) },
  { key: "roseville", name: "Roseville", state: "CA", host: "data.roseville.ca.us", dataset: "jksn-wr6f", dateField: "issued_date", source: "City of Roseville building permit report",
    map: (r) => ({ id: s(r.permit_number), address: s(r.address), zip: "", type: join(r.permit_type, s(r.permit_subtype) ? `· ${s(r.permit_subtype)}` : ""), desc: s(r.description_of_work), value: money(r.calculated_job_value), contractor: null }) },
  { key: "seattle", name: "Seattle", state: "WA", host: "cos-data.seattle.gov", dataset: "76t5-zqzr", dateField: "issueddate", source: "Seattle Department of Construction and Inspections building permits",
    map: (r) => ({ id: s(r.permitnum), address: s(r.originaladdress1), zip: s(r.originalzip), type: join(r.permitclass, r.permittypemapped, s(r.permittypedesc) ? `(${s(r.permittypedesc)})` : ""), desc: s(r.description), value: money(r.estprojectcost), contractor: null }) },
  { key: "san-diego-county", name: "San Diego County", state: "CA", host: "internal-sandiegocounty.data.socrata.com", dataset: "red2-qccu", dateField: "issued_date", source: "County of San Diego Planning and Development Services (unincorporated areas)",
    map: (r) => ({ id: s(r.record_id), address: s(r.street_address) + (s(r.city) ? `, ${s(r.city)}` : ""), zip: s(r.zip_code), type: s(r.record_category), desc: join(s(r.primary_scope_code).replace(/^\d+\s*-\s*/, ""), s(r.use).replace(/^Cross street:[^\n]*\s*/i, "").replace(/^Description( of work)?:?\s*/i, "")), value: money(r.valuation), contractor: who(r.contractor_name) }) },
  { key: "marin-county", name: "Marin County", state: "CA", host: "data.marincounty.gov", dataset: "mkbn-caye", dateField: "issued_date", source: "County of Marin building permits",
    map: (r) => ({ id: s(r.permit_number), address: s(r.address).replace(/, CA \d{5}.*$/i, ""), zip: s(r.zipcode), type: join(r.type_permit, r.permit_category), desc: s(r.construction).replace(/;\s*$/, ""), value: money(r.construction_value), contractor: who(r.contractor) }) },
  { key: "corona", name: "Corona", state: "CA", host: "corstat.coronaca.gov", dataset: "2agx-camz", dateField: "issued", source: "City of Corona building permits",
    map: (r) => ({ id: s(r.permit_no), address: s(r.site_addr), zip: s(r.site_zip), type: join(r.permittype, s(r.permitsubtype) ? `· ${s(r.permitsubtype)}` : ""), desc: join(r.description, r.notes), value: money(r.jobvalue), contractor: null }) },
];
export const cityByKey = (key: string): City | undefined => CITIES.find((c) => c.key === key);

/** Turn one raw row from a city's data portal into our common shape. Returns null when it has no id, date or address. */
export function normalize(city: City, r: Row): Permit | null {
  const date = s(r[city.dateField]).slice(0, 10), m = city.map(r);
  if (!m.id || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !m.address) return null;
  const { hints, ...rest } = m;
  return { ...rest, desc: rest.desc.slice(0, 240), city: city.key, date, trades: classify(rest.type, rest.desc, hints) };
}
