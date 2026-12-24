import type { Metadata } from "next";
import { site } from "@/site";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms/" } };

export default function Terms() {
  return (
    <main className="prose mx-auto max-w-2xl px-4 pt-10">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-ink">Terms</h1>
      <p><strong>This is a plain-language summary and should be reviewed by a lawyer before the service takes payments.</strong></p>
      <h2>The service</h2>
      <p>{site.name} collects public building permit records, sorts them, and delivers them by email. Subscriptions are billed monthly per city and can be cancelled at any time; cancelling stops future charges.</p>
      <h2>Accuracy</h2>
      <p>Records come from government sources as published. They can be late, incomplete or wrong, and trade sorting is automatic. The service is provided as is, without a guarantee that any record is correct or that any lead will become work.</p>
      <h2>Your use of the data</h2>
      <p>You are responsible for how you contact people and businesses, including following do-not-call rules, anti-spam law and local solicitation rules. You may not resell the files.</p>
      <h2>No government affiliation</h2>
      <p>{site.name} is not affiliated with, or endorsed by, any city, county or agency.</p>
    </main>
  );
}
