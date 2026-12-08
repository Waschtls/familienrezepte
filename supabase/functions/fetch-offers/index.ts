// Waschtl's Schmankerl: holt Angebote und Preise und legt sie in shared_docs (col "angebote") ab.
// Aldi Süd: PrijsProfeet-API (Nutzung mit Quellenangabe "Angebote über PrijsProfeet" erlaubt).
// dm: offizieller dm-MCP-Dienst, glutenfreie Produkte mit Preisverlauf.
// Läuft täglich per pg_cron; zusätzliche Aufrufe werden ignoriert, wenn der letzte Abruf jünger als 6 Stunden ist.
import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const UA = "WaschtlsSchmankerl/1.0 (private Familien-App)";
const DM_TERMS = ["Schär glutenfrei", "glutenfrei Brot", "glutenfrei Nudeln", "glutenfrei Mehl", "glutenfrei Kekse", "glutenfrei Müsli", "glutenfrei Haferflocken", "glutenfrei Pizza", "glutenfrei Snack", "glutenfrei Kuchen"];
const GF = /glutenfrei|gluten-free|ohne gluten/i;

type Offer = Record<string, unknown>;

async function aldi(): Promise<Offer[]> {
  const out: Offer[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://www.prijsprofeet.de/api/v1/products/retailer/aldi_sued?page_size=100&page=${page}`, { headers: { "User-Agent": UA } });
    if (!r.ok) throw new Error("PrijsProfeet " + r.status);
    const j = await r.json();
    const ps = j.products ?? [];
    for (const p of ps) {
      if (p.promotion_status && !["active", "upcoming"].includes(p.promotion_status)) continue;
      out.push({
        id: String(p.product_id), chain: "aldi", name: p.name, brand: p.brand ?? null, qty: p.quantity ?? null,
        price: p.price, orig: p.original_price ?? null, unit_price: p.unit_price ?? null, unit: p.unit ?? null,
        from: p.valid_from ?? null, until: p.valid_until ?? null, until_est: !!p.valid_until_estimated,
        status: p.promotion_status ?? null, img: p.image_url ?? null, url: p.product_url ?? null,
        cat: p.unified_category ?? null, gf: GF.test(p.name ?? "") || (p.dietary_tags ?? []).some((t: string) => /gluten/i.test(t)),
      });
    }
    if (ps.length < 100 || out.length >= (j.total ?? 0)) break;
  }
  return out;
}

// --- dm MCP (Streamable HTTP, Antwort als SSE oder JSON) ---
async function mcp(session: string | null, body: unknown) {
  const h: Record<string, string> = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "User-Agent": UA };
  if (session) h["Mcp-Session-Id"] = session;
  const r = await fetch("https://mcp.dm.de/mcp", { method: "POST", headers: h, body: JSON.stringify(body) });
  const sid = r.headers.get("mcp-session-id");
  const t = await r.text();
  const line = t.split(/\r?\n/).find((l) => l.startsWith("data:"));
  const data = line ? JSON.parse(line.slice(5)) : (t ? JSON.parse(t) : null);
  return { sid, data, status: r.status };
}
function parseRow(line: string): string[] {
  const out: string[] = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out;
}
function parseToon(text: string) {
  // Format: products[n]{feld1,feld2,...}:\n  wert,wert,...
  const m = text.match(/products\[\d+\]\{([^}]*)\}:\s*\n([\s\S]*)/);
  if (!m) return [];
  const keys = m[1].split(",");
  return m[2].split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const v = parseRow(l); const o: Record<string, string> = {}; keys.forEach((k, i) => o[k] = v[i] ?? ""); return o;
  });
}
async function dm(): Promise<Offer[]> {
  const init = await mcp(null, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "waschtls-schmankerl", version: "1.0" } } });
  const sid = init.sid; if (!sid) throw new Error("dm: keine Session");
  await mcp(sid, { jsonrpc: "2.0", method: "notifications/initialized" }).catch(() => null);
  const seen = new Map<string, Offer>();
  let id = 2;
  for (const q of DM_TERMS) {
    const r = await mcp(sid, { jsonrpc: "2.0", id: id++, method: "tools/call", params: { name: "searchProducts", arguments: { query: q } } });
    const txt = r.data?.result?.content?.[0]?.text; if (!txt) continue;
    let inner: any; try { inner = JSON.parse(txt); } catch { continue; }
    const res = typeof inner.result === "string" ? inner.result : Array.isArray(inner.result) ? inner.result.join("\n") : "";
    const raw = (() => { try { const a = JSON.parse(res); return Array.isArray(a) ? a.join("\n") : res; } catch { return res; } })();
    for (const p of parseToon(raw)) {
      if (p.glutenFree !== "true" || !p.dan) continue;
      const price = Number(String(p.price).replace(/[^\d,]/g, "").replace(",", "."));
      if (!price) continue;
      seen.set("dm_" + p.dan, {
        id: "dm_" + p.dan, chain: "dm", gtin: /^\d{8,14}$/.test(p.gtin) ? p.gtin : null, name: p.title, brand: p.brand || null, qty: null, price,
        cat: p.category || null, url: /^https:\/\//.test(p.appLink) ? p.appLink : null, img: null, gf: true,
        sellout: p.sellout === "true", from: null, until: null, status: "regular",
      });
    }
  }
  return [...seen.values()];
}

// Produktbilder für dm-Artikel: dm liefert keine Bilder, daher über die Barcode-Datenbank Open Food Facts (Lizenz CC BY-SA).
// Je Lauf höchstens 40 neue Abfragen; bereits geprüfte Barcodes werden 14 Tage nicht erneut abgefragt.
async function offImage(gtin: string): Promise<string | null> {
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${gtin}.json?fields=image_front_small_url,image_front_url`, { headers: { "User-Agent": UA + " (kontakt: waschtls-schmankerl.de)" }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const j = await r.json();
    const u = j?.product?.image_front_small_url || j?.product?.image_front_url || null;
    return typeof u === "string" && /^https:\/\/images\.openfoodfacts\.org\//.test(u) ? u : null;
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const force = new URL(req.url).searchParams.get("force") === "1" && req.headers.get("x-cron") === "1";
  const { data: meta } = await admin.from("shared_docs").select("data").eq("col", "angebote_meta").eq("id", "stand").maybeSingle();
  const last = meta?.data?.at ? Date.parse(meta.data.at) : 0;
  if (!force && Date.now() - last < 6 * 3600 * 1000) return json({ ok: true, skipped: true, at: meta?.data?.at });

  const report: Record<string, unknown> = { at: new Date().toISOString() };
  const { data: old } = await admin.from("shared_docs").select("id,data").eq("col", "angebote");
  const prev = new Map((old ?? []).map((r: any) => [r.id, r.data]));
  const rows: { col: string; id: string; data: Offer }[] = [];
  const keep = new Set<string>();
  let lookups = 0, found = 0;
  const need: Offer[] = [];

  for (const [name, fn] of [["aldi", aldi], ["dm", dm]] as const) {
    try {
      const list = await fn();
      report[name] = list.length;
      for (const o of list) {
        const p = prev.get(o.id as string) as any;
        if (name === "dm") {
          // Preisverlauf: alter Preis merken, Senkung markieren
          const before = p?.price ?? null;
          o.prev = before && before !== o.price ? before : (p?.prev ?? null);
          o.drop = !!(o.prev && (o.price as number) < (o.prev as number));
          o.changed = before && before !== o.price ? report.at : (p?.changed ?? null);
          // Bild aus vorherigem Lauf übernehmen oder (begrenzt) neu nachschlagen
          o.img = p?.img ?? null; o.img_chk = p?.img_chk ?? null;
          const stale = !o.img_chk || Date.now() - Date.parse(o.img_chk as string) > 14 * 864e5;
          if (!o.img && o.gtin && stale && need.length < 40) need.push(o);
        }
        o.seen = report.at;
        rows.push({ col: "angebote", id: o.id as string, data: o }); keep.add(o.id as string);
      }
      // Bilder parallel in Zehnergruppen holen (je max. 8 s), damit der Lauf kurz bleibt
      for (let i = 0; i < need.length; i += 10) {
        const part = need.slice(i, i + 10);
        const imgs = await Promise.all(part.map((o) => offImage(o.gtin as string)));
        part.forEach((o, k) => { lookups++; o.img = imgs[k]; o.img_chk = report.at; if (imgs[k]) found++; });
      }
      need.length = 0;
    } catch (e) {
      report[name + "_fehler"] = String((e as Error).message ?? e);
      for (const [id, d] of prev) if ((d as any)?.chain === name) keep.add(id); // bei Fehler alte Daten behalten
    }
  }
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await admin.from("shared_docs").upsert(rows.slice(i, i + 200).map((r) => ({ ...r, updated_at: new Date().toISOString() })));
    if (error) return json({ ok: false, error: error.message }, 500);
  }
  const gone = [...prev.keys()].filter((id) => !keep.has(id));
  if (gone.length) await admin.from("shared_docs").delete().eq("col", "angebote").in("id", gone);
  report.bilder_abfragen = lookups; report.bilder_gefunden = found;
  await admin.from("shared_docs").upsert({ col: "angebote_meta", id: "stand", data: report, updated_at: new Date().toISOString() });
  return json({ ok: true, ...report, removed: gone.length });
});
