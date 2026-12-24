import Link from "next/link";
import { CITIES } from "@/lib/cities";
import { DATA, longDay } from "@/lib/data";
import { site } from "@/site";

export function Header() {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-ink no-underline">
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#10294a" /><path d="M7 19V9h8l6 5v5H7Z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="20.5" cy="8" r="3.2" fill="#d9480f" /></svg>
          <span className="text-[18px] font-extrabold tracking-tight">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
          <Link href="/#cities" className="text-dim no-underline hover:text-ink">Cities</Link>
          <Link href="/pricing/" className="text-dim no-underline hover:text-ink">Pricing</Link>
          <Link href="/data-sources/" className="text-dim no-underline hover:text-ink">Where the data comes from</Link>
        </nav>
        <Link href="/pricing/" className="btn ml-auto !min-h-[40px] !px-4 !py-2 text-[14.5px]">Get the daily list</Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-[14px] text-dim">
        <p className="flex flex-wrap gap-x-4 gap-y-1">{CITIES.map((c) => <Link key={c.key} href={`/${c.key}/`} className="text-dim">{c.name} permits</Link>)}</p>
        <p>Permit records are public information published by each city or county. {site.name} is not affiliated with any government agency. Records can contain errors or be updated after they are issued; check the official record before acting on one. Data last updated {longDay(DATA.fetchedAt.slice(0, 10))}.</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1"><span>© {new Date().getFullYear()} {site.name}</span><Link href="/data-sources/" className="text-dim">Data sources</Link><Link href="/privacy/" className="text-dim">Privacy</Link><Link href="/terms/" className="text-dim">Terms</Link></p>
      </div>
    </footer>
  );
}

/** The buy button. Until a checkout link is set in src/site.ts it says plainly that sign-ups are not open yet. */
export function Cta({ label = `Start for $${site.price} a month`, note = true, url = site.checkoutUrl }: { label?: string; note?: boolean; url?: string }) {
  if (url) return <span className="inline-flex flex-wrap items-center gap-3"><a className="btn" href={url}>{label}</a>{note && <span className="text-[14px] text-dim">Per city. Cancel any time.</span>}</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <span className="rounded-lg border border-line bg-accent-soft px-4 py-2.5 text-[15px] font-semibold text-ink">Sign-ups are not open yet.</span>
      {site.contactEmail && <a href={`mailto:${site.contactEmail}?subject=${encodeURIComponent("Daily permit list")}`}>Email us to be first in line</a>}
    </span>
  );
}

/** Permits per day as small bars. Real counts from the city's records. */
export function DayBars({ perDay, today, days = 30 }: { perDay: Record<string, number>; today: string; days?: number }) {
  const list = Array.from({ length: days }, (_, i) => { const d = new Date(Date.parse(`${today}T00:00:00Z`) - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10); return { d, n: perDay[d] ?? 0 }; });
  const max = Math.max(1, ...list.map((x) => x.n)), W = 600, H = 90, bw = W / days;
  const peak = list.reduce((a, x) => (x.n > a.n ? x : a), list[0]!);
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={`Permits issued per day over the last ${days} days. The busiest day had ${peak.n}.`}>
      {list.map((x, i) => <rect key={x.d} x={i * bw + 1.5} y={H - (x.n / max) * (H - 4)} width={bw - 3} height={Math.max(1, (x.n / max) * (H - 4))} rx="2" fill={x.d === peak.d ? "#d9480f" : "#10294a"} opacity={x.n ? 1 : 0.2}><title>{`${x.d}: ${x.n} permits`}</title></rect>)}
      <text x="0" y={H + 14} fontSize="11" fill="#7b8494">{list[0]!.d.slice(5)}</text><text x={W} y={H + 14} fontSize="11" fill="#7b8494" textAnchor="end">{list[days - 1]!.d.slice(5)}</text>
      <text x={W / 2} y={H + 14} fontSize="11" fill="#7b8494" textAnchor="middle">busiest day: {peak.n}</text>
    </svg>
  );
}
