import raw from "../../data/public.json";
import { CITIES } from "./cities";
import type { Permit, Trade } from "./types";

export interface CityStats { city: string; ok: boolean; month: number; fresh: number; newest: string; value: number; withContractor: number; byTrade: Record<Trade, { month: number; fresh: number }>; perDay: Record<string, number> }
export const DATA = raw as unknown as { fetchedAt: string; today: string; windowDays: number; delayDays: number; stats: CityStats[]; rows: Permit[] };
export const statsOf = (city: string): CityStats => DATA.stats.find((s) => s.city === city)!;
export const rowsOf = (city: string, trade?: Trade): Permit[] => DATA.rows.filter((p) => p.city === city && (!trade || p.trades.includes(trade)));
export const TOTAL = { month: DATA.stats.reduce((a, s) => a + s.month, 0), fresh: DATA.stats.reduce((a, s) => a + s.fresh, 0), cities: CITIES.length };

export const usd = (v: number): string => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 10_000 ? `$${Math.round(v / 1000)}k` : `$${Math.round(v).toLocaleString("en-US")}`);
export const num = (v: number): string => v.toLocaleString("en-US");
export const day = (iso: string): string => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const longDay = (iso: string): string => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
