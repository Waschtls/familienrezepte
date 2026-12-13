// Gemeinsame Einkaufslisten per Link. Der geheime Token in der URL ist der Zugangsschluessel (Fähigkeits-Link):
// wer ihn kennt, darf die Liste lesen und aendern. Die Tabelle shared_lists ist per RLS fuer alle Clients gesperrt,
// nur diese Funktion (Service Role) greift zu. Aenderungen sind Einzel-Operationen (kein Ueberschreiben der ganzen Liste),
// damit gleichzeitiges Bearbeiten nichts verliert; Schreiben mit Versionspruefung und Wiederholung.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX_ITEMS = 400, MAX_OPS = 120, MAX_LISTS_PER_USER = 25, MAX_BODY = 90000;

const txt = (v: unknown, max: number) => String(v ?? "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const okId = (v: unknown) => typeof v === "string" && /^[a-z0-9]{1,24}$/.test(v);
const okToken = (v: unknown) => typeof v === "string" && /^[A-Za-z0-9_-]{20,40}$/.test(v);
const okStore = (v: unknown) => typeof v === "string" && /^[a-z]{2,12}$/.test(v);
const PRS = ["dringend", "angebot", "passt"];
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
// Gleiches Format wie die Einkaufsliste der App: n Name, a Menge, s Laden, r Rezept, gf Ähre prüfen,
// p Wichtigkeit, d Beschreibung, w wer es besorgt (Vorname, frei), done erledigt, t angelegt, dt abgehakt.
type Item = { id: string; n: string; a: string; s: string | null; r: string | null; gf: boolean; p: string; d: string; w: string; done: boolean; t: number; dt: number };

export function cleanItem(x: any, id: string, now = Date.now()): Item {
  return { id, n: txt(x?.n, 120), a: txt(x?.a, 60), s: okStore(x?.s) ? x.s : null, r: x?.r ? txt(x.r, 80) : null, gf: !!x?.gf, p: PRS.includes(x?.p) ? x.p : "", d: typeof x?.d === "string" ? txt(x.d, 200) : "", w: typeof x?.w === "string" ? txt(x.w, 30) : "", done: !!x?.done, t: num(x?.t, now), dt: num(x?.dt, 0) };
}
// Aeltere Eintraege hatten d als "erledigt" (boolean): auf das neue Format heben.
export function fixItem(x: any): Item {
  const old = typeof x?.d === "boolean";
  return cleanItem({ ...x, d: old ? "" : x?.d, done: old ? x.d : x?.done }, String(x?.id || ""), num(x?.t, Date.now()));
}

export function applyOps(items: any[], ops: any[], name: string, people: string[] = []): { items: Item[]; name: string; people: string[] } {
  let list: Item[] = items.map(fixItem);
  people = people.map((x) => txt(x, 30)).filter(Boolean);
  for (const op of ops.slice(0, MAX_OPS)) {
    if (!op || typeof op !== "object") continue;
    if (op.o === "add") {
      const f = op.f && typeof op.f === "object" ? op.f : { n: op.n, a: op.a };
      const it = cleanItem(f, op.id);
      if (!it.n || !okId(op.id) || list.length >= MAX_ITEMS || list.some((x) => x.id === op.id)) continue;
      list.push(it);
    } else if (op.o === "upd") {
      const f = op.f && typeof op.f === "object" ? op.f : {};
      list = list.map((x) => {
        if (x.id !== op.id) return x;
        const y = { ...x };
        if ("n" in f) { const n = txt(f.n, 120); if (n) y.n = n; }
        if ("a" in f) y.a = txt(f.a, 60);
        if ("d" in f && typeof f.d === "string") y.d = txt(f.d, 200);
        if ("w" in f) y.w = typeof f.w === "string" ? txt(f.w, 30) : "";
        if ("p" in f) y.p = PRS.includes(f.p) ? f.p : "";
        if ("s" in f && okStore(f.s)) y.s = f.s;
        if ("r" in f) y.r = f.r ? txt(f.r, 80) : null;
        if ("gf" in f) y.gf = !!f.gf;
        if ("done" in f) y.done = !!f.done;
        if ("dt" in f) y.dt = num(f.dt, 0);
        return y;
      });
    } else if (op.o === "done") {
      list = list.map((x) => x.id === op.id ? { ...x, done: !!op.d, dt: op.d ? Date.now() : 0 } : x);
    } else if (op.o === "del") {
      list = list.filter((x) => x.id !== op.id);
    } else if (op.o === "edit") {
      const n = txt(op.n, 120);
      if (n) list = list.map((x) => x.id === op.id ? { ...x, n, a: txt(op.a, 60) } : x);
    } else if (op.o === "clear") {
      list = list.filter((x) => !x.done);
    } else if (op.o === "people") {
      const a = txt(op.add, 30), d = txt(op.del, 30);
      if (a && !people.includes(a) && people.length < 30) people = [...people, a];
      if (d) people = people.filter((x) => x !== d);
    } else if (op.o === "rename") {
      const n = txt(op.name, 50);
      if (n) name = n;
    }
  }
  return { items: list, name, people };
}

const token16 = () => { const b = crypto.getRandomValues(new Uint8Array(18)); let s = ""; for (const c of b) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const out = (r: any) => ({ token: r.token, name: r.name, items: (r.items || []).map(fixItem), people: (Array.isArray(r.people) ? r.people : []).map((x: unknown) => txt(x, 30)).filter(Boolean), v: r.v });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return J({ error: "nur_post" }, 405);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return J({ error: "zu_gross" }, 413);
  let b: any; try { b = JSON.parse(raw); } catch { return J({ error: "ungueltig" }, 400); }
  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = createClient(url, key, { auth: { persistSession: false } });

  const userId = async (): Promise<string | null> => {
    const a = req.headers.get("authorization") || ""; const jwt = a.replace(/^Bearer\s+/i, "");
    if (!jwt) return null;
    const { data, error } = await db.auth.getUser(jwt);
    return error || !data?.user ? null : data.user.id;
  };

  try {
    if (b.act === "create") {
      const uid = await userId();
      if (!uid) return J({ error: "anmeldung_noetig" }, 401);
      const { count } = await db.from("shared_lists").select("id", { count: "exact", head: true }).eq("created_by", uid);
      if ((count || 0) >= MAX_LISTS_PER_USER) return J({ error: "zu_viele_listen" }, 429);
      const name = txt(b.name, 50) || "Neue Liste";
      const seed = (Array.isArray(b.items) ? b.items : []).slice(0, MAX_ITEMS).map((x: any, i: number) => cleanItem({ ...x, done: false, dt: 0 }, ("s" + i.toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 24), Date.now() + i)).filter((x: Item) => x.n);
      const { data, error } = await db.from("shared_lists").insert({ token: token16(), name, items: seed, created_by: uid }).select().single();
      if (error) throw error;
      return J(out(data));
    }
    if (!okToken(b.token)) return J({ error: "ungueltiger_link" }, 400);
    if (b.act === "get") {
      const { data } = await db.from("shared_lists").select().eq("token", b.token).maybeSingle();
      if (!data) return J({ error: "nicht_gefunden" }, 404);
      return J(out(data));
    }
    if (b.act === "ops") {
      const ops = Array.isArray(b.ops) ? b.ops : [];
      for (let i = 0; i < 5; i++) {
        const { data } = await db.from("shared_lists").select().eq("token", b.token).maybeSingle();
        if (!data) return J({ error: "nicht_gefunden" }, 404);
        const r = applyOps(data.items as Item[], ops, data.name, Array.isArray(data.people) ? data.people : []);
        const { data: up } = await db.from("shared_lists").update({ items: r.items, name: r.name, people: r.people, v: data.v + 1, updated_at: new Date().toISOString() }).eq("token", b.token).eq("v", data.v).select().maybeSingle();
        if (up) return J(out(up));
      }
      return J({ error: "konflikt" }, 409);
    }
    if (b.act === "del") {
      const uid = await userId();
      if (!uid) return J({ error: "anmeldung_noetig" }, 401);
      const { data } = await db.from("shared_lists").delete().eq("token", b.token).eq("created_by", uid).select("id");
      return J({ ok: !!(data && data.length) });
    }
    return J({ error: "unbekannt" }, 400);
  } catch (e) {
    console.error(String((e as Error)?.message || e));
    return J({ error: "serverfehler" }, 500);
  }
});
