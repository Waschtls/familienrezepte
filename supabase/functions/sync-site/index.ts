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

// Kochbuch-Daten der Website (Kategorie, Ernährung, Alter, Beliebtheit) aus dem Skript der Rezeptseite lesen.
// Das Skript enthält ein JS-Array "{slug:\"…\",kat:…}"; es wird hier ohne eval in JSON umgewandelt.
function jsToJson(src: string): string {
  let out = "", inStr = false, esc = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) { out += c; if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === "!" && (src[i + 1] === "0" || src[i + 1] === "1")) { out += src[i + 1] === "0" ? "true" : "false"; i++; continue; }
    const m = /^[A-Za-z_$][\w$]*(?=:)/.exec(src.slice(i, i + 40));
    if (m && /[{,]/.test(out.trimEnd().slice(-1))) { out += '"' + m[0] + '"'; i += m[0].length - 1; continue; }
    out += c;
  }
  return out;
}
async function cookbook(): Promise<{ list: unknown[]; kats: unknown[]; diets: unknown[] } | null> {
  const r = await fetch(SITE + "/rezepte", { headers: { "User-Agent": UA } });
  if (!r.ok) return null;
  const srcs = [...(await r.text()).matchAll(/src="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((m) => m[1]);
  for (const s of srcs) {
    const t = await (await fetch(SITE + s, { headers: { "User-Agent": UA } })).text();
    const a = t.indexOf("[{slug:");
    if (a < 0 || !t.includes("beliebtheit:")) continue;
    const b = t.indexOf("}],", a);
    const list = JSON.parse(jsToJson(t.slice(a, b + 2)));
    const grab = (marker: string) => { const i = t.indexOf(marker, b); if (i < 0) return []; const j = t.indexOf("}]", i); try { return JSON.parse(jsToJson(t.slice(i, j + 2))); } catch { return []; } };
    return { list, kats: grab('[{id:"alle",label:'), diets: grab('[{id:"alle",label:"Alle",desc:') };
  }
  return null;
}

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
  let cb: Awaited<ReturnType<typeof cookbook>> = null, cbErr: string | null = null;
  try { cb = await cookbook(); } catch (e) { cbErr = String((e as Error).message ?? e); }
  if (cb && cb.list.length) await admin.from("shared_docs").upsert({ col: "seiten_meta", id: "kochbuch", data: { at: new Date().toISOString(), ...cb }, updated_at: new Date().toISOString() });
  const slugs = new Set([...recipeSlugs, ...((cb?.list ?? []) as any[]).map((x) => "ws-" + x.slug)]);
  const fehlend = [...slugs].filter((s) => !known.has(s));
  const report = { at: new Date().toISOString(), seiten: rows.length, rezepte_website: slugs.size, rezepte_fehlend: fehlend, kochbuch: cb ? cb.list.length : 0, kochbuch_fehler: cbErr };
  await admin.from("shared_docs").upsert({ col: "seiten_meta", id: "stand", data: report, updated_at: report.at });
  return json({ ok: true, ...report });
});
