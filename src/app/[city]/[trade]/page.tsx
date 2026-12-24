import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PermitTable from "@/components/PermitTable";
import { Cta } from "@/components/Shell";
import { CITIES, cityByKey } from "@/lib/cities";
import { DATA, num, rowsOf, statsOf } from "@/lib/data";
import { TRADES, type Trade } from "@/lib/types";
import { site } from "@/site";

export const dynamicParams = false;
export const generateStaticParams = () => CITIES.flatMap((c) => TRADES.map((t) => ({ city: c.key, trade: t.key })));
type P = { params: Promise<{ city: string; trade: string }> };
const find = async (params: P["params"]) => { const { city, trade } = await params; return { c: cityByKey(city), t: TRADES.find((x) => x.key === trade) }; };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { c, t } = await find(params);
  if (!c || !t) return {};
  const n = statsOf(c.key).byTrade[t.key];
  return { title: `${t.name} permits in ${c.name}: ${num(n.month)} in the last ${DATA.windowDays} days`, description: `New ${t.name.toLowerCase()} permits issued in ${c.name}, ${c.state}. ${num(n.fresh)} in the last week. Leads for ${t.buyers}.`, alternates: { canonical: `/${c.key}/${t.key}/` }, robots: n.month ? undefined : { index: false } };
}

export default async function TradePage({ params }: P) {
  const { c, t } = await find(params);
  if (!c || !t) notFound();
  const s = statsOf(c.key), n = s.byTrade[t.key], rows = rowsOf(c.key, t.key as Trade);
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8">
      <p className="text-[14px] text-dim"><Link href="/">All cities</Link> / <Link href={`/${c.key}/`}>{c.name}</Link> / {t.name}</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight sm:text-[40px]">{t.name} permits in {c.name}</h1>
      <p className="num mt-2 max-w-2xl text-[17px] text-dim">{n.month ? <><strong className="text-ink">{num(n.month)}</strong> issued in the last {DATA.windowDays} days, <strong className="text-accent">{num(n.fresh)}</strong> of them in the last week.</> : <>None issued in the last {DATA.windowDays} days.</>} Useful for {t.buyers}.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/${c.key}/`} className="chip">All trades</Link>
        {TRADES.filter((x) => s.byTrade[x.key]?.month).map((x) => <Link key={x.key} href={`/${c.key}/${x.key}/`} className="chip" aria-current={x.key === t.key ? "page" : undefined}>{x.name}</Link>)}
      </div>
      {n.fresh > 0 && (
        <section className="card mt-6 flex flex-wrap items-center justify-between gap-4 border-accent bg-accent-soft p-5">
          <p className="max-w-xl"><strong className="num">{num(n.fresh)} {t.name.toLowerCase()} permits from the last 7 days are not shown here.</strong><span className="block text-dim">Subscribers get them each morning as a spreadsheet.</span></p>
          <Cta label={`Get ${c.name} for $${site.price} a month`} note={false} />
        </section>
      )}
      <section className="mt-8">
        <h2 className="text-[22px] font-extrabold tracking-tight">Permits a week old or more</h2>
        <p className="mt-1 text-[15px] text-dim">Source: {c.source}. Trades are assigned from the wording on the permit, so a few will be mis-sorted.</p>
        <div className="mt-4"><PermitTable rows={rows} lockTrade={t.key} /></div>
      </section>
    </main>
  );
}
