"use client";
import { useMemo, useState } from "react";
import { TRADES, tradeName, type Permit, type Trade } from "@/lib/types";

const usd = (v: number | null): string => (v == null ? "—" : `$${v.toLocaleString("en-US")}`);
const day = (iso: string): string => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** The public list: permits at least a week old, with no contractor names. Filters run in the browser. */
export default function PermitTable({ rows, lockTrade }: { rows: Permit[]; lockTrade?: Trade }) {
  const [trade, setTrade] = useState<Trade | "all">(lockTrade ?? "all"), [min, setMin] = useState(0), [q, setQ] = useState(""), [shown, setShown] = useState(40);
  const list = useMemo(() => { const needle = q.trim().toLowerCase(); return rows.filter((p) => (trade === "all" || p.trades.includes(trade)) && (p.value ?? 0) >= min && (!needle || `${p.address} ${p.zip} ${p.desc} ${p.type}`.toLowerCase().includes(needle))); }, [rows, trade, min, q]);
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_200px_200px]">
        <label className="block text-[14px] font-semibold">Search address, ZIP or work<input className="input mt-1 font-normal" type="search" value={q} onChange={(e) => { setQ(e.target.value); setShown(40); }} placeholder="e.g. 78704 or kitchen" /></label>
        {!lockTrade && <label className="block text-[14px] font-semibold">Trade<select className="input mt-1 font-normal" value={trade} onChange={(e) => { setTrade(e.target.value as Trade | "all"); setShown(40); }}><option value="all">All trades</option>{TRADES.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}</select></label>}
        <label className="block text-[14px] font-semibold">Job value at least<select className="input mt-1 font-normal" value={min} onChange={(e) => { setMin(Number(e.target.value)); setShown(40); }}>{[0, 5000, 25000, 100000, 500000].map((v) => <option key={v} value={v}>{v ? `$${v.toLocaleString("en-US")}` : "Any value"}</option>)}</select></label>
      </div>
      <p className="mt-3 text-[14px] text-dim" aria-live="polite">{list.length.toLocaleString("en-US")} {list.length === 1 ? "permit matches" : "permits match"}.</p>
      <div className="card mt-2 overflow-x-auto">
        <table className="num w-full min-w-[720px] text-left text-[14.5px]">
          <thead><tr className="border-b border-line text-[12.5px] uppercase tracking-wide text-faint"><th scope="col" className="px-3 py-2.5 font-semibold">Issued</th><th scope="col" className="px-3 py-2.5 font-semibold">Address</th><th scope="col" className="px-3 py-2.5 font-semibold">Work</th><th scope="col" className="px-3 py-2.5 text-right font-semibold">Declared value</th></tr></thead>
          <tbody>
            {list.slice(0, shown).map((p) => (
              <tr key={p.id} className="border-b border-line align-top last:border-0">
                <td className="whitespace-nowrap px-3 py-2.5 text-dim">{day(p.date)}</td>
                <td className="px-3 py-2.5 font-semibold">{p.address}{p.zip && <span className="block text-[13px] font-normal text-faint">{p.zip}</span>}</td>
                <td className="px-3 py-2.5"><span className="flex flex-wrap gap-1">{p.trades.map((t) => <span key={t} className="tag">{tradeName(t)}</span>)}</span><span className="mt-1 block text-dim">{p.desc || p.type}</span></td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold">{usd(p.value)}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={4} className="px-3 py-8 text-center text-dim">Nothing matches. Try a wider search.</td></tr>}
          </tbody>
        </table>
      </div>
      {list.length > shown && <button type="button" className="btn btn-ghost mt-3" onClick={() => setShown((n) => n + 60)}>Show more ({(list.length - shown).toLocaleString("en-US")} left)</button>}
    </div>
  );
}
