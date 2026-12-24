import type { Metadata } from "next";
import { Cta } from "@/components/Shell";
import { CITIES } from "@/lib/cities";
import { DATA, num, statsOf } from "@/lib/data";
import { asset, site } from "@/site";

export const metadata: Metadata = { title: "Pricing", description: `$${site.price} a month per city for a daily spreadsheet of new building permits, every trade included.`, alternates: { canonical: "/pricing/" } };

const FAQS = [
  ["What exactly do I get?", "One email each morning with a spreadsheet file attached. Each row is a permit that is new since the day before: issue date, address, ZIP, trade, the city's permit type, the work description, the declared job value, the contractor named on the permit when the city publishes one, and the permit number."],
  ["How fresh is it?", "We check every city once a day. Most cities publish permits one or two days after they are issued, and some take longer, especially around weekends and holidays. You get each permit the morning after the city publishes it."],
  ["Does it include the property owner's name or phone number?", "No. The file has the job address and, where the city publishes it, the contractor's business name. We do not sell homeowner names, phone numbers or email addresses."],
  ["Can I choose just my trade?", "Yes. Tell us your trades and a minimum job value and we filter your file. Every trade is included in the price."],
  ["Is this legal to use?", "Building permits are public records. How you contact people is up to you, and you are responsible for following the rules that apply, such as do-not-call lists and local solicitation rules."],
  ["How do I cancel?", "Reply to any email or use the link in your receipt. There is no contract."],
] as const;

export default function Pricing() {
  return (
    <main className="mx-auto max-w-4xl px-4 pt-10">
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight sm:text-[42px]">One price. Every permit. Every trade.</h1>
      <div className="card mt-6 grid gap-6 p-6 md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="num text-[52px] font-extrabold leading-none tracking-tight">${site.price}<span className="text-[18px] font-semibold text-dim"> a month, per city</span></p>
          <ul className="mt-4 grid gap-2 text-[15.5px]">
            {["A spreadsheet of new permits every morning", "All 11 trades, or only the ones you pick", "Filter by minimum job value", "Contractor on the permit, where the city publishes it", "No contract. Cancel any time."].map((x) => <li key={x} className="grid grid-cols-[20px_1fr] gap-2"><span className="font-bold text-good" aria-hidden="true">✓</span>{x}</li>)}
          </ul>
          <div className="mt-6"><Cta /></div>
        </div>
        <div>
          <h2 className="text-[16px] font-bold">What a month looks like</h2>
          <table className="num mt-2 w-full text-[14.5px]"><thead><tr className="border-b border-line text-left text-[12.5px] uppercase tracking-wide text-faint"><th scope="col" className="py-2 font-semibold">City</th><th scope="col" className="py-2 text-right font-semibold">Permits, last {DATA.windowDays} days</th></tr></thead>
            <tbody>{CITIES.map((c) => <tr key={c.key} className="border-b border-line last:border-0"><th scope="row" className="py-1.5 text-left font-medium">{c.name}, {c.state}</th><td className="py-1.5 text-right">{num(statsOf(c.key).month)}</td></tr>)}</tbody></table>
          <p className="mt-3 text-[14px] text-dim"><a href={asset("/sample-austin.csv")} download>Download a real sample file</a> (Austin, a week old) to see the columns before you pay.</p>
        </div>
      </div>
      <section className="prose mt-10 max-w-2xl"><h2>Questions</h2>{FAQS.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) }} />
    </main>
  );
}
