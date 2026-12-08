// Waschtl's Schmankerl: gleicht die Seiten von waschtls-schmankerl.de mit der App ab.
// Liest die Sitemap, holt Titel und Beschreibung jeder Nicht-Rezept-Seite und legt sie in shared_docs (col "seiten") ab.
// Meldet außerdem Rezepte der Website, die noch nicht im App-Grundstock sind (shared_docs col "seiten_meta", id "stand").
import { createClient } from "npm:@supabase/supabase-js@2.119.0";
const SITE = "https://www.waschtls-schmankerl.de";
const UA = "WaschtlsSchmankerl-App/1.0 (Abgleich eigener Website)";
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
const dec = (t: string) => t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const meta = (h: string, k: string) =>
  h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]+content=["']([^"']*)["']`, "i"))?.[1] ??
  h.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${k}["']`, "i"))?.[1] ?? null;

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const force = new URL(req.url).searchParams.get("force") === "1" && req.headers.get("x-cron") === "1";
  const { data: st } = await admin.from("shared_docs").select("data").eq("col", "seiten_meta").eq("id", "stand").maybeSingle();
  if (!force && st?.data?.at && Date.now() - Date.parse(st.data.at) < 6 * 3600e3) return json({ ok: true, skipped: true });
  const sm = await fetch(SITE + "/sitemap.xml", { headers: { "User-Agent": UA } });
  if (!sm.ok) return json({ ok: false, error: "Sitemap " + sm.status }, 502);
  const paths = [...(await sm.text()).matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]).filter((p) => /^\/[a-z0-9\-\/]*$/.test(p));
  const recipeSlugs = paths.filter((p) => /^\/rezepte\/[a-z0-9-]+$/.test(p) && !/^\/rezepte\/(alle|nach-zutaten|feste-geburtstage)$/.test(p)).map((p) => "ws-" + p.split("/")[2]);
  const pages = paths.filter((p) => !/^\/rezepte\/[a-z0-9-]+$/.test(p) || /^\/rezepte\/(alle|nach-zutaten|feste-geburtstage)$/.test(p));
  const rows: { col: string; id: string; data: Record<string, unknown>; updated_at: string }[] = [];
  const strip = (x: string) => dec(x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  for (const p of pages) {
    try {
      const r = await fetch(SITE + p, { headers: { "User-Agent": UA } });
      if (!r.ok) continue;
      const h = await r.text();
      // Titel: zuerst die H1, dann <title> ohne Markenanhang, dann og:title.
      const h1 = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
      const tt = h.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
      const main = h.split(/<h1[^>]*>/i)[1] ?? "";
      const p1 = main.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      let title = h1 ? strip(h1) : dec(tt ?? meta(h, "og:title") ?? p);
      title = title.replace(/(\s*\|\s*Waschtls? Schmankerl)+\s*$/i, "").trim() || p;
      const desc = p1 && strip(p1).length > 20 ? strip(p1) : (meta(h, "description") ?? meta(h, "og:description"));
      rows.push({ col: "seiten", id: p, data: { path: p, t: title.slice(0, 140), d: desc ? dec(desc).slice(0, 300) : null }, updated_at: new Date().toISOString() });
    } catch { /* einzelne Seite überspringen */ }
  }
  if (rows.length) {
    const { error } = await admin.from("shared_docs").upsert(rows);
    if (error) return json({ ok: false, error: error.message }, 500);
    const keep = new Set(rows.map((r) => r.id));
    const { data: old } = await admin.from("shared_docs").select("id").eq("col", "seiten");
    const gone = (old ?? []).map((r: any) => r.id).filter((id: string) => !keep.has(id));
    if (gone.length) await admin.from("shared_docs").delete().eq("col", "seiten").in("id", gone);
  }
  const { data: have } = await admin.from("shared_docs").select("id").eq("col", "rezepte");
  const known = new Set((have ?? []).map((r: any) => r.id));
  const fehlend = recipeSlugs.filter((s) => !known.has(s));
  const report = { at: new Date().toISOString(), seiten: rows.length, rezepte_website: recipeSlugs.length, rezepte_fehlend: fehlend };
  await admin.from("shared_docs").upsert({ col: "seiten_meta", id: "stand", data: report, updated_at: report.at });
  return json({ ok: true, ...report });
});
