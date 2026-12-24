import type { Metadata } from "next";
import { CITIES } from "@/lib/cities";
import { DATA, longDay, statsOf } from "@/lib/data";
import { site } from "@/site";

export const metadata: Metadata = { title: "Where the data comes from", description: "The public city and county records behind every permit on this site, and how they are sorted.", alternates: { canonical: "/data-sources/" } };

export default function Sources() {
  return (
    <main className="prose mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-ink sm:text-[40px]">Where the data comes from</h1>
      <p>Every permit on {site.name} comes from an official open-data portal run by the city or county that issued it. We do not buy lists and we do not add information from anywhere else. Last updated {longDay(DATA.fetchedAt.slice(0, 10))}.</p>
      <div className="card not-prose mt-5 overflow-x-auto">
        <table className="num w-full min-w-[560px] text-left text-[14.5px]"><thead><tr className="border-b border-line text-[12.5px] uppercase tracking-wide text-faint"><th scope="col" className="px-3 py-2.5 font-semibold">Place</th><th scope="col" className="px-3 py-2.5 font-semibold">Published by</th><th scope="col" className="px-3 py-2.5 font-semibold">Latest record</th></tr></thead>
          <tbody>{CITIES.map((c) => <tr key={c.key} className="border-b border-line last:border-0"><th scope="row" className="px-3 py-2 font-semibold">{c.name}, {c.state}</th><td className="px-3 py-2"><a href={`https://${c.host}/d/${c.dataset}`} rel="noopener">{c.source}</a></td><td className="whitespace-nowrap px-3 py-2">{statsOf(c.key).newest || "feed down"}</td></tr>)}</tbody></table>
      </div>
      <h2>How permits are sorted into trades</h2>
      <p>Cities describe work in their own words. We read each permit&apos;s type and description and match keywords such as &quot;re-roof&quot;, &quot;photovoltaic&quot; or &quot;water heater&quot; to a trade. One permit can fall under several trades. The matching is automatic and will get some permits wrong.</p>
      <h2>What we leave out</h2>
      <ul>
        <li><strong>Property owner names.</strong> Some cities publish them. We do not collect or sell them.</li>
        <li><strong>Phone numbers and email addresses</strong> of anyone on a permit.</li>
        <li><strong>Renewals</strong> of existing permits, where the city marks them.</li>
      </ul>
      <h2>Limits you should know</h2>
      <ul>
        <li>Cities usually publish a permit a day or more after issuing it.</li>
        <li>Declared job values are what the applicant wrote down. Many small permits have none.</li>
        <li>Records can be wrong or corrected later. The official record is always the city&apos;s own.</li>
      </ul>
    </main>
  );
}
