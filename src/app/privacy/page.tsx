import type { Metadata } from "next";
import { site } from "@/site";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <main className="prose mx-auto max-w-2xl px-4 pt-10">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-ink">Privacy</h1>
      <h2>Visitors</h2>
      <p>You can browse this site without an account. It does not use advertising or tracking cookies. The company that hosts the site may keep standard server logs, such as IP address and pages requested.</p>
      <h2>Subscribers</h2>
      <p>If you subscribe, we keep your email address, the cities and trades you chose, and your payment status. Card details are handled by our payment processor and never reach us. We use your email only to send your permit list and messages about your subscription.</p>
      <h2>Permit records</h2>
      <p>The permits shown and sent by {site.name} are public records published by city and county governments. We do not collect property owners&apos; names, phone numbers or email addresses. If a record about your property is wrong, the issuing city is the place to correct it.</p>
      {site.contactEmail && <><h2>Contact</h2><p><a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p></>}
    </main>
  );
}
