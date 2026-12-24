import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PermitTable from "@/components/PermitTable";
import { Cta, DayBars } from "@/components/Shell";
import { CITIES, cityByKey } from "@/lib/cities";
import { DATA, longDay, num, rowsOf, statsOf, usd } from "@/lib/data";
import { TRADES } from "@/lib/types";
import { site } from "@/site";

export const dynamicParams = false;
export const generateStaticParams = () => CITIES.map((c) => ({ city: c.key }));

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const c = cityByKey((await params).city);
  if (!c) return {};
  const s = statsOf(c.key);
  return { title: `${c.name} building permits: ${num(s.month)} issued in the last ${DATA.windowDays} days`, description: `New building permits in ${c.name}, ${c.state}, sorted by trade: roofing, solar, HVAC, remodels and new construction. ${num(s.fresh)} issued in the last week.`, alternates: { canonical: `/${c.key}/` } };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const c = cityByKey((await params).city);
  if (!c) notFound();
  const s = statsOf(c.key), rows = rowsOf(c.key);
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8">
      <p className="text-[14px] text-dim"><Link href="/">All cities</Link> / {c.name}</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight sm:text-[40px]">{c.name} building permits</h1>
      <p className="mt-2 max-w-2xl text-[17px] text-dim">New permits issued in {c.name}, {c.state}, read from the public record and sorted by trade. Latest record: {s.newest ? longDay(s.newest) : "not available"}.</p>
      {!s.ok && <p className="card mt-4 border-accent p-4"><strong>The city&apos;s data feed did not answer on the last update.</strong> The figures below may be out of date.</p>}
      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <dl className="num card grid grid-cols-2 gap-4 p-5">
          <div><dt className="text-[13px] text-dim">Last {DATA.windowDays} days</dt><dd className="text-[30px] font-extrabold leading-tight">{num(s.month)}</dd></div>
          <div><dt className="text-[13px] text-dim">Last 7 days</dt><dd className="text-[30px] font-extrabold leading-tight text-accent">{num(s.fresh)}</dd></div>
          <div><dt className="text-[13px] text-dim">Declared job value</dt><dd className="text-[24px] font-extrabold leading-tight">{s.value ? usd(s.value) : "not published"}</dd></div>
          <div><dt className="text-[13px] text-dim">Name a contractor</dt><dd className="text-[24px] font-extrabold leading-tight">{s.withContractor ? `${Math.round((s.withContractor / Math.max(1, s.month)) * 100)}%` : "not published"}</dd></div>
        </dl>
        <figure className="card p-5"><figcaption className="text-[15px] font-bold">Permits issued per day</figcaption><div className="mt-2"><DayBars perDay={s.perDay} today={DATA.today} /></div></figure>
      </div>

      <section className="mt-8" aria-labelledby="by-trade">
        <h2 id="by-trade" className="text-[22px] font-extrabold tracking-tight">By trade</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TRADES.filter((t) => s.byTrade[t.key]?.month).sort((a, b) => s.byTrade[b.key].month - s.byTrade[a.key].month).map((t) => <Link key={t.key} href={`/${c.key}/${t.key}/`} className="chip">{t.name}<b className="num text-faint">{num(s.byTrade[t.key].month)}</b></Link>)}
        </div>
      </section>

      <section className="card mt-8 flex flex-wrap items-center justify-between gap-4 border-accent bg-accent-soft p-5">
        <p className="max-w-xl"><strong className="num">{num(s.fresh)} permits from the last 7 days are not shown here.</strong><span className="block text-dim">Subscribers get them each morning as a spreadsheet{s.withContractor ? ", with the contractor named on the permit" : ""}.</span></p>
        <Cta label={`Get ${c.name} for $${site.price} a month`} note={false} />
      </section>

      <section className="mt-8" aria-labelledby="list">
        <h2 id="list" className="text-[22px] font-extrabold tracking-tight">Permits a week old or more</h2>
        <p className="mt-1 text-[15px] text-dim">A free look at the kind of work being permitted. Source: {c.source}.</p>
        <div className="mt-4"><PermitTable rows={rows} /></div>
      </section>
    </main>
  );
}
