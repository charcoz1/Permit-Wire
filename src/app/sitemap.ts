import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { statsOf } from "@/lib/data";
import { TRADES } from "@/lib/types";
import { site } from "@/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pricing/", "/data-sources/", ...CITIES.flatMap((c) => [`/${c.key}/`, ...TRADES.filter((t) => statsOf(c.key).byTrade[t.key]?.month).map((t) => `/${c.key}/${t.key}/`)])];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "daily", priority: p === "/" ? 1 : p.split("/").length === 3 ? 0.8 : 0.6 }));
}
