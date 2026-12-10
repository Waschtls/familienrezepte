// Schreibt eine in der App freigegebene Rezept-Anpassung nach app/data/anpassungen.json der Website.
// Der Entwurf wird hier mit dem JWT der angemeldeten Person aus der Datenbank gelesen (RLS = nur Haushaltsmitglieder),
// nie aus dem Request-Body. Das GitHub-Token liegt als Secret GITHUB_TOKEN (fein begrenzt: nur dieses Repo, Contents: Read and write).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const REPO = "Waschtls/waschtls-schmankerl";
const FILE = "app/data/anpassungen.json";
const HOUSEHOLD = Deno.env.get("ALLOWED_HOUSEHOLD") || "e7c4157f-c18e-4d72-b007-a1861aeffd14";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const txt = (v: unknown, max: number) => String(v ?? "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const list = (v: unknown, n: number, max: number) => (Array.isArray(v) ? v : []).map((x) => txt(x, max)).filter(Boolean).slice(0, n);
export function cleanDraft(d: any) {
  if (!d || typeof d !== "object") throw new Error("entwurf_leer");
  const portionen = Number(d.portionen), minuten = Math.round(Number(d.minuten));
  const o = {
    minuten: isFinite(minuten) && minuten > 0 && minuten <= 1000 ? minuten : 0,
    portionen: isFinite(portionen) && portionen > 0 && portionen <= 200 ? portionen : 0,
    einheit: txt(d.einheit, 20),
    tagline: txt(d.tagline, 400),
    zutaten: list(d.zutaten, 60, 160),
    zubereitung: list(d.zubereitung, 30, 600),
    tipps: list(d.tipps, 12, 500),
    infoBox: txt(d.infoBox, 800),
  };
  if (!o.zutaten.length || !o.zubereitung.length) throw new Error("zutaten_oder_schritte_leer");
  if (!o.minuten || !o.portionen || !o.einheit) throw new Error("angaben_unvollstaendig");
  return o;
}
const b64 = (s: string) => { const u = new TextEncoder().encode(s); let r = ""; for (const c of u) r += String.fromCharCode(c); return btoa(r); };
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
export function mergeFile(current: string, slug: string, clean: unknown) {
  let obj: Record<string, unknown> = {};
  try { const p = JSON.parse(current); if (p && typeof p === "object" && !Array.isArray(p)) obj = p; } catch { /* leer */ }
  obj[slug] = clean;
  const sorted: Record<string, unknown> = {};
  for (const k of Object.keys(obj).sort()) sorted[k] = obj[k];
  return JSON.stringify(sorted, null, 2) + "\n";
}

const gh = (path: string, token: string, init: RequestInit = {}) => fetch("https://api.github.com/repos/" + REPO + path, { ...init, headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "waschtls-app", ...(init.headers || {}) } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return J({ error: "methode" }, 405);
  const auth = req.headers.get("Authorization") || "";
  if (!auth) return J({ error: "nicht_angemeldet" }, 401);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await sb.auth.getUser();
  if (!u || !u.user) return J({ error: "nicht_angemeldet" }, 401);
  let body: any = {};
  try { body = await req.json(); } catch { /* leer */ }
  const id = String(body.id || "");
  if (!/^ws-[a-z0-9-]{1,80}$/.test(id)) return J({ error: "ungueltige_id" }, 400);
  const slug = id.slice(3);

  const { data: row, error: re } = await sb.from("docs").select("data").eq("household_id", HOUSEHOLD).eq("col", "edits").eq("id", id).maybeSingle();
  if (re || !row) return J({ error: "kein_entwurf" }, 404);
  const e = row.data || {};
  if (e.st !== "freigabe") return J({ error: "nicht_zur_freigabe_vorgelegt" }, 409);
  let clean;
  try { clean = cleanDraft(e.draft); } catch (x) { return J({ error: String((x as Error).message) }, 422); }

  const token = Deno.env.get("GITHUB_TOKEN");
  if (!token) return J({ error: "kein_token" }, 503);

  const page = await gh("/contents/app/rezepte/" + slug, token);
  if (!page.ok) return J({ error: page.status === 404 ? "seite_fehlt" : "github_" + page.status }, 502);

  for (let versuch = 0; versuch < 2; versuch++) {
    const f = await gh("/contents/" + FILE + "?ref=main", token);
    if (!f.ok) return J({ error: "github_lesen_" + f.status }, 502);
    const fj = await f.json();
    const neu = mergeFile(unb64(fj.content || ""), slug, clean);
    const put = await gh("/contents/" + FILE, token, { method: "PUT", body: JSON.stringify({ message: "Rezept " + slug + " angepasst (Freigabe in der App)", content: b64(neu), sha: fj.sha, branch: "main" }) });
    if (put.status === 409 || put.status === 422) continue; // jemand war schneller: neu lesen
    if (!put.ok) return J({ error: "github_schreiben_" + put.status }, 502);
    const pj = await put.json();
    await sb.from("docs").update({ data: { ...e, st: "online", pub: Date.now() }, updated_at: new Date().toISOString() }).eq("household_id", HOUSEHOLD).eq("col", "edits").eq("id", id);
    return J({ ok: true, commit: pj.commit && pj.commit.html_url });
  }
  return J({ error: "konflikt" }, 409);
});
