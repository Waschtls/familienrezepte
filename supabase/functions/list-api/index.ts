// Gemeinsame Einkaufslisten per Link. Der geheime Token in der URL ist der Zugangsschluessel (Fähigkeits-Link):
// wer ihn kennt, darf die Liste lesen und aendern. Die Tabelle shared_lists ist per RLS fuer alle Clients gesperrt,
// nur diese Funktion (Service Role) greift zu. Aenderungen sind Einzel-Operationen (kein Ueberschreiben der ganzen Liste),
// damit gleichzeitiges Bearbeiten nichts verliert; Schreiben mit Versionspruefung und Wiederholung.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX_ITEMS = 300, MAX_OPS = 40, MAX_LISTS_PER_USER = 25, MAX_BODY = 30000;

const txt = (v: unknown, max: number) => String(v ?? "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const okId = (v: unknown) => typeof v === "string" && /^[a-z0-9]{1,24}$/.test(v);
const okToken = (v: unknown) => typeof v === "string" && /^[A-Za-z0-9_-]{20,40}$/.test(v);
type Item = { id: string; n: string; a: string; d: boolean; t: number };

export function applyOps(items: Item[], ops: any[], name: string): { items: Item[]; name: string } {
  let list = items.slice();
  for (const op of ops.slice(0, MAX_OPS)) {
    if (!op || typeof op !== "object") continue;
    if (op.o === "add") {
      const n = txt(op.n, 60);
      if (!n || !okId(op.id) || list.length >= MAX_ITEMS || list.some((x) => x.id === op.id)) continue;
      list.push({ id: op.id, n, a: txt(op.a, 20), d: false, t: Date.now() });
    } else if (op.o === "done") {
      list = list.map((x) => x.id === op.id ? { ...x, d: !!op.d } : x);
    } else if (op.o === "del") {
      list = list.filter((x) => x.id !== op.id);
    } else if (op.o === "edit") {
      const n = txt(op.n, 60);
      if (n) list = list.map((x) => x.id === op.id ? { ...x, n, a: txt(op.a, 20) } : x);
    } else if (op.o === "clear") {
      list = list.filter((x) => !x.d);
    } else if (op.o === "rename") {
      const n = txt(op.name, 50);
      if (n) name = n;
    }
  }
  return { items: list, name };
}
const token16 = () => { const b = crypto.getRandomValues(new Uint8Array(18)); let s = ""; for (const c of b) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const out = (r: any) => ({ token: r.token, name: r.name, items: r.items, v: r.v });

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
      const seed = (Array.isArray(b.items) ? b.items : []).slice(0, MAX_ITEMS).map((x: any, i: number) => ({ id: ("s" + i.toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 24), n: txt(x?.n, 60), a: txt(x?.a, 20), d: false, t: Date.now() + i })).filter((x: Item) => x.n);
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
        const r = applyOps(data.items as Item[], ops, data.name);
        const { data: up } = await db.from("shared_lists").update({ items: r.items, name: r.name, v: data.v + 1, updated_at: new Date().toISOString() }).eq("token", b.token).eq("v", data.v).select().maybeSingle();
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
