import Link from "next/link";
import PermitTable from "@/components/PermitTable";
import { Cta } from "@/components/Shell";
import { CITIES } from "@/lib/cities";
import { DATA, num, statsOf, TOTAL, usd } from "@/lib/data";
import { TRADES } from "@/lib/types";
import { asset, site } from "@/site";

export default function Home() {
  const sample = DATA.rows.filter((p) => (p.value ?? 0) >= 50_000 && !p.trades.includes("other")).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.value ?? 0) - (a.value ?? 0))).slice(0, 120);
  return (
    <main>
      <section className="blueprint">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#ffb38a]">For contractors, subcontractors and suppliers</p>
          <h1 className="mt-3 max-w-3xl text-[36px] font-extrabold leading-[1.06] tracking-tight sm:text-[54px]">Every new building permit in your city, in your inbox each morning.</h1>
          <p className="mt-4 max-w-2xl text-[18px] text-[#d5dfec]">A permit means a job is funded and starting. {site.name} reads the public permit records every day, sorts them by trade, and sends you the new ones as a spreadsheet you can call from.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3"><Link href="/pricing/" className="btn">See pricing</Link><Link href="#cities" className="btn btn-ghost">Browse your city free</Link></div>
          <dl className="num mt-10 grid max-w-3xl grid-cols-3 gap-4">
            <div><dt className="text-[13px] text-[#b6c4d8]">Permits in the last {DATA.windowDays} days</dt><dd className="text-[30px] font-extrabold leading-tight sm:text-[38px]">{num(TOTAL.month)}</dd></div>
            <div><dt className="text-[13px] text-[#b6c4d8]">Issued in the last week</dt><dd className="text-[30px] font-extrabold leading-tight sm:text-[38px]">{num(TOTAL.fresh)}</dd></div>
            <div><dt className="text-[13px] text-[#b6c4d8]">Cities and counties</dt><dd className="text-[30px] font-extrabold leading-tight sm:text-[38px]">{TOTAL.cities}</dd></div>
          </dl>
        </div>
      </section>

      <section id="cities" className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-[26px] font-extrabold tracking-tight">Pick your city</h2>
        <p className="mt-1 text-dim">Counts are real, from each city&apos;s own records. Browse older permits free; the last 7 days go to subscribers.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((c) => { const s = statsOf(c.key); return (
            <Link key={c.key} href={`/${c.key}/`} className="card block p-4 text-ink no-underline hover:border-navy">
              <span className="flex items-baseline justify-between gap-2"><span className="text-[18px] font-bold">{c.name}, {c.state}</span><span className="num text-[13px] text-faint">{s.ok ? `${num(s.month)} permits` : "feed down"}</span></span>
              <span className="num mt-1 block text-[14px] text-dim"><b className="text-accent">{num(s.fresh)} new this week</b>{s.value > 0 ? ` · ${usd(s.value)} in declared work` : ""}</span>
            </Link>); })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-[26px] font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {[["1", "We read the public record", "Every morning we pull the permits each city issued, straight from its open-data portal."], ["2", "We sort them by trade", "Roofing, solar, HVAC, remodels, new builds and more, so you only see work that fits you."], ["3", "You get a spreadsheet", "Address, job description, declared value and the contractor on the permit, ready to sort and call."]].map(([n, h, t]) => (
            <li key={n} className="card p-5"><span className="num grid h-8 w-8 place-items-center rounded-full bg-navy text-[15px] font-bold text-white">{n}</span><h3 className="mt-3 text-[18px] font-bold">{h}</h3><p className="mt-1 text-dim">{t}</p></li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-[26px] font-extrabold tracking-tight">Who uses permit leads</h2>
        <div className="mt-5 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {TRADES.map((t) => <p key={t.key} className="border-b border-line pb-3"><strong>{t.name} permits</strong><span className="block text-[15px] text-dim">Useful for {t.buyers}.</span></p>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-[26px] font-extrabold tracking-tight">Real permits, a week old</h2>
        <p className="mt-1 max-w-2xl text-dim">These are actual records, $50,000 and up, from every city we cover. Subscribers get them the morning they appear, with the contractor&apos;s name. <a href={asset("/sample-austin.csv")} download>Download a sample of the paid file</a>.</p>
        <div className="mt-5"><PermitTable rows={sample} /></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <div><h2 className="text-[24px] font-extrabold tracking-tight">${site.price} a month per city, or ${site.priceAll} for all {CITIES.length}</h2><p className="text-dim">Every trade included. Daily email with a spreadsheet file. Cancel any time.</p></div>
          <Cta />
        </div>
      </section>
    </main>
  );
}
