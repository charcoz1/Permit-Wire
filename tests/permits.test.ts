import assert from "node:assert/strict";
import { test } from "node:test";
import { cityByKey, CITIES, normalize } from "../src/lib/cities.ts";
import { classify } from "../src/lib/classify.ts";
import { daysAgo, pick, publicView, toCsv } from "../src/lib/csv.ts";
import { subscribersFrom } from "../src/lib/stripe.ts";
import type { Permit } from "../src/lib/types.ts";

test("classify sorts real permit wording into trades", () => {
  assert.deepEqual(classify("Electrical Permit", "New in ground pool"), ["electrical", "pool"]);
  assert.deepEqual(classify("RENOVATION/ALTERATION", "STANDARD PLAN: REPLACEMENT OF THREE WINDOWS AND ONE DOOR"), ["windows-siding"]);
  assert.deepEqual(classify("demolitions", "to demolish 1 story detached garage."), ["demolition"]);
  assert.deepEqual(classify("Mechanical Fuel Gas", "install new 40 gallon electric water heater."), ["hvac", "electrical", "plumbing"]);
  assert.deepEqual(classify("Bldg-Alter/Repair", "1 bathroom(s).Bathroom remodel for residential"), ["remodel"]);
  assert.deepEqual(classify("Bldg-Alter/Repair", "Re-roof with Class A or B roof covering material. Replace conduit."), ["roofing"]);   // the type's "alter/repair" alone is not a remodel
  assert.deepEqual(classify("Bldg-Alter/Repair", "Repair fire damage"), ["remodel"]);
  assert.deepEqual(classify("Mechanical", "Replace furnace and repair ductwork"), ["hvac"]);
  assert.deepEqual(classify("Building", "Tear off and re-roof, replace damaged decking"), ["roofing"]);            // roof decking is not a deck job
  assert.deepEqual(classify("Building", "Re-roof and build new deck at rear"), ["roofing", "fence-deck"]);
  assert.deepEqual(classify("Residential Building", "New single family residence, 2 story"), ["new-construction"]);
  assert.deepEqual(classify("Electrical", "Install rooftop PV system 7.2kW", {}), ["solar", "roofing", "electrical"]);
  assert.deepEqual(classify("Bldg-Addition", "Room addition with rooftop panels", { solar: true }), ["solar", "roofing", "remodel"]);
  assert.deepEqual(classify("Single Family/Duplex Building (New)", "Construct northeast one-family dwelling"), ["new-construction"]);
  assert.deepEqual(classify("Residential Electrical Permit (New)", "Add circuits"), ["electrical"]);                 // "(New)" on a trade permit is not a new building
  assert.deepEqual(classify("Sign", "Annual facilities"), ["other"]);
});

test("normalize maps each city's fields into one shape and drops unusable rows", () => {
  const austin = normalize(cityByKey("austin")!, { permit_number: "2026-153527 EP", issue_date: "2026-12-22T00:00:00.000", original_address1: "9803 RIBELIN RANCH CT", original_zip: "78750", permit_class_mapped: "Residential", permit_type_desc: "Electrical Permit", work_class: "New", description: "New in ground pool", total_job_valuation: "45000", contractor_company_name: "D.A.S Electric" })!;
  assert.deepEqual(austin, { id: "2026-153527 EP", address: "9803 RIBELIN RANCH CT", zip: "78750", type: "Residential Electrical Permit (New)", desc: "New in ground pool", value: 45000, contractor: "D.A.S Electric", city: "austin", date: "2026-12-22", trades: ["electrical", "pool"] });
  const chi = normalize(cityByKey("chicago")!, { permit_: "101089301", issue_date: "2026-12-22T00:00:00.000", street_number: "5617", street_direction: "S", street_name: "DORCHESTER AVE", permit_type: "PERMIT - RENOVATION/ALTERATION", work_description: "REPLACE WINDOWS", reported_cost: "20000", contact_1_type: "OWNER OCCUPIED", contact_1_name: "A PRIVATE PERSON", contact_3_type: "CONTRACTOR-GENERAL CONTRACTOR", contact_3_name: "ARETE RENOVATORS INC." })!;
  assert.equal(chi.contractor, "ARETE RENOVATORS INC.");                                   // the owner's name is never picked up
  assert.equal(chi.address, "5617 S DORCHESTER AVE"); assert.equal(chi.type, "RENOVATION/ALTERATION");
  const cin = normalize(cityByKey("cincinnati")!, { permitnum: "2026P11113", issueddate: "2026-12-21T00:00:00.000", originaladdress1: "626 VINE ST", companyname: '"DLM ENTERPRISES INC"', permittypemapped: "HVAC", description: "HVAC", estprojectcostdec: "3800" })!;
  assert.equal(cin.contractor, "DLM ENTERPRISES INC"); assert.deepEqual(cin.trades, ["hvac"]);
  assert.equal(normalize(cityByKey("baton-rouge")!, { permitnumber: "1", issueddate: "2026-12-22T00:00:00.000", streetaddress: "778 JENNIFER JEAN DR", contractorname: "N/A", projectvalue: "0" })!.contractor, null);
  assert.equal(normalize(cityByKey("new-orleans")!, { numstring: "2", issuedate: "2026-12-22T00:00:00.000", address: "1 CANAL ST", contractors: "Homeowner's Affidavit" })!.contractor, null);
  assert.equal(normalize(cityByKey("austin")!, { permit_number: "x", issue_date: "12/31/25", original_address1: "1 MAIN" }), null);      // unreadable date
  assert.equal(normalize(cityByKey("austin")!, { permit_number: "x", issue_date: "2026-12-22T00:00:00.000" }), null);                  // no address
  assert.equal(new Set(CITIES.map((c) => c.key)).size, CITIES.length);
});

const P = (over: Partial<Permit>): Permit => ({ id: "1", city: "austin", date: "2026-12-20", address: "1 MAIN ST", zip: "78701", type: "Building", desc: "Re-roof", value: 12000, contractor: "ACME ROOFING", trades: ["roofing"], ...over });

test("the public site never gets fresh permits or contractor names", () => {
  const all = [P({ id: "new", date: "2026-12-22" }), P({ id: "edge", date: "2026-12-16" }), P({ id: "old", date: "2026-12-01" })];
  const pub = publicView(all, "2026-12-23", 7);
  assert.deepEqual(pub.map((p) => p.id), ["edge", "old"]);
  assert.ok(pub.every((p) => p.contractor === null));
  assert.equal(publicView([P({ date: "2026-12-01", desc: "Re-roof. GC: ACME ROOFING, licensed" })], "2026-12-23", 7)[0]!.desc, "Re-roof. GC: [contractor], licensed");
  assert.equal(all[1]!.contractor, "ACME ROOFING");                                        // the full data is left untouched
  assert.equal(daysAgo("2026-03-01", 1), "2026-02-28");
});

test("a subscriber gets only their cities, trades and job sizes, newest and biggest first", () => {
  const all = [P({ id: "a" }), P({ id: "b", city: "chicago" }), P({ id: "c", trades: ["solar"], value: 30000 }), P({ id: "d", value: 800 }), P({ id: "e", date: "2026-12-10" }), P({ id: "f", date: "2026-12-21", value: null })];
  assert.deepEqual(pick(all, { email: "x@y.z", cities: ["austin"], trades: ["roofing"] }, "2026-12-15").map((p) => p.id), ["f", "a", "d"]);
  assert.deepEqual(pick(all, { email: "x@y.z", cities: ["austin"], trades: "all", minValue: 5000 }, "2026-12-15").map((p) => p.id), ["c", "a"]);
  assert.deepEqual(pick(all, { email: "x@y.z", cities: ["chicago", "austin"], trades: ["solar"] }, "2026-12-01").map((p) => p.id), ["c"]);
});

test("csv is safe to open in a spreadsheet", () => {
  const csv = toCsv([P({ desc: 'Replace "old" roof, add vents', contractor: "=HYPERLINK(\"http://x\")", zip: "" })], () => "Austin");
  const lines = csv.split("\r\n");
  assert.equal(lines[0], "Issued,City,Address,ZIP,Trades,Permit type,Description,Declared value,Contractor on permit,Permit number");
  assert.equal(lines[1], '2026-12-20,Austin,1 MAIN ST,,Roofing,Building,"Replace ""old"" roof, add vents",12000,"\'=HYPERLINK(""http://x"")",1');
});

test("only people with an active Stripe subscription get emails", () => {
  const f = (city: string, trade: string) => [{ key: "city", dropdown: { value: city } }, { key: "trade", dropdown: { value: trade } }];
  const sessions = [
    { subscription: "sub_1", customer_details: { email: "a@x.com" }, custom_fields: f("austin", "roofing") },
    { subscription: "sub_2", customer_details: { email: "b@x.com" }, custom_fields: f("newyork", "windowssiding") },   // Stripe option values hold only letters and digits
    { subscription: "sub_3", customer_details: { email: "gone@x.com" }, custom_fields: f("austin", "all") },      // cancelled
    { subscription: "sub_4", customer_details: { email: "c@x.com" }, custom_fields: f("atlantis", "all") },
    { subscription: "sub_1", customer_details: { email: "a@x.com" }, custom_fields: f("austin", "roofing") },     // listed twice
    { subscription: null, customer_details: { email: "oneoff@x.com" }, custom_fields: [] },
    { subscription: "sub_5", customer_details: { email: "big@x.com" }, custom_fields: [{ key: "trade", dropdown: { value: "all" } }] },   // every-city plan
  ];
  const { subs, problems } = subscribersFrom(sessions, new Set(["sub_1", "sub_2", "sub_4", "sub_5"]));
  assert.deepEqual(subs, [{ id: "sub_1", email: "a@x.com", cities: ["austin"], trades: ["roofing"] }, { id: "sub_2", email: "b@x.com", cities: ["new-york"], trades: ["windows-siding"] }, { id: "sub_5", email: "big@x.com", cities: CITIES.map((c) => c.key), trades: "all" }]);
  assert.deepEqual(problems, ['sub_4: unknown city "atlantis"']);
});
