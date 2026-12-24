import type { Metadata } from "next";
import { Cta } from "@/components/Shell";
import { CITIES } from "@/lib/cities";
import { DATA, num, statsOf } from "@/lib/data";
import { asset, site } from "@/site";

export const metadata: Metadata = { title: "Pricing", description: "One city or every city: a daily spreadsheet of new building permits, every trade included.", alternates: { canonical: "/pricing/" } };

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
      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight sm:text-[42px]">Simple pricing. Every trade included.</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-[15px] font-bold uppercase tracking-wide text-dim">One city</h2>
          <p className="num mt-2 text-[48px] font-extrabold leading-none tracking-tight">{"$"}{site.price}<span className="text-[17px] font-semibold text-dim"> a month</span></p>
          <p className="mt-2 text-[15px] text-dim">For a contractor or crew working one market.</p>
          <ul className="mt-4 grid gap-2 text-[15.5px]">
            {["A spreadsheet of new permits every morning", "All 11 trades, or only the one you pick", "Contractor on the permit, where the city publishes it", "No contract. Cancel any time."].map((x) => <li key={x} className="grid grid-cols-[20px_1fr] gap-2"><span className="font-bold text-good" aria-hidden="true">✓</span>{x}</li>)}
          </ul>
          <div className="mt-6"><Cta note={false} /></div>
        </div>
        <div className="card border-navy p-6">
          <h2 className="text-[15px] font-bold uppercase tracking-wide text-accent">Every city</h2>
          <p className="num mt-2 text-[48px] font-extrabold leading-none tracking-tight">{"$"}{site.priceAll}<span className="text-[17px] font-semibold text-dim"> a month</span></p>
          <p className="mt-2 text-[15px] text-dim">For suppliers, lenders and companies that work several markets.</p>
          <ul className="mt-4 grid gap-2 text-[15.5px]">
            {[`All ${CITIES.length} cities and counties in one file`, "New places included as we add them", "Everything in the one-city plan", "No contract. Cancel any time."].map((x) => <li key={x} className="grid grid-cols-[20px_1fr] gap-2"><span className="font-bold text-good" aria-hidden="true">✓</span>{x}</li>)}
          </ul>
          <div className="mt-6"><Cta note={false} url={site.checkoutUrlAll} label={"Start for $" + site.priceAll + " a month"} /></div>
        </div>
      </div>
      <div className="card mt-4 p-6">
        <h2 className="text-[16px] font-bold">What a month looks like</h2>
        <table className="num mt-2 w-full text-[14.5px]"><thead><tr className="border-b border-line text-left text-[12.5px] uppercase tracking-wide text-faint"><th scope="col" className="py-2 font-semibold">City</th><th scope="col" className="py-2 text-right font-semibold">Permits, last {DATA.windowDays} days</th></tr></thead>
          <tbody>{CITIES.map((c) => <tr key={c.key} className="border-b border-line last:border-0"><th scope="row" className="py-1.5 text-left font-medium">{c.name}, {c.state}</th><td className="py-1.5 text-right">{num(statsOf(c.key).month)}</td></tr>)}</tbody></table>
        <p className="mt-3 text-[14px] text-dim"><a href={asset("/sample-austin.csv")} download>Download a real sample file</a> (Austin, a week old) to see the columns before you pay.</p>
      </div>
      <section className="prose mt-10 max-w-2xl"><h2>Questions</h2>{FAQS.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) }} />
    </main>
  );
}
