// deno-lint-ignore-file no-explicit-any
// Waschtl's Schmankerl: gleicht die Seiten von waschtls-schmankerl.de mit der App ab.
// Liest die Sitemap, holt Titel und Beschreibung jeder Nicht-Rezept-Seite und legt sie in shared_docs (col "seiten") ab.
// Rezepte: Die Website ist die einzige Quelle. Jede Rezeptseite gibt ihre Daten als JSON (<script id="ws-app-data">) aus;
// sie werden ins App-Format umgewandelt und in shared_docs (col "rezepte") geschrieben. App-eigene Felder (Bildmotiv, Farbe,
// Brotzeit, Einfrieren …) bleiben erhalten. Rezepte, die es auf der Website nicht mehr gibt, werden nur gemeldet, nicht gelöscht.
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

// ── Umwandlung Website-Rezept -> App-Format ──
const FR: Record<string, number>={"¼":0.25,"½":0.5,"¾":0.75,"⅓":1/3,"⅔":2/3,"⅛":0.125};
const UNITS=["kg","g","mg","ml","l","cl","EL","TL","Msp.","Msp","Prise","Prisen","Pck.","Päckchen","Pkg.","Dose","Dosen","Glas","Gläser","Becher","Bund","Stück","Stk.","Scheibe","Scheiben","Zehe","Zehen","Tasse","Tassen","Handvoll","Spritzer","Schuss","Tropfen","cm"];
const GF_RE=/mehl|mix (it|b|c|pane)|hafer|brühe|fond|sauce|soße|tamari|sojasoße|paniermehl|panko|semmelbrösel|backpulver|hefe|schoko|kuvertüre|nudel|pasta|spaghetti|brot|toast|brösel|wurst|salami|schinken|würstchen|cornflakes|müsli|granola|streusel|kekse|stärke|grieß|bulgur|couscous|\bmalz|senf|ketchup|gewürzmischung|garam|curry|bouillon|tortilla|wraps|bagel|brezel|knödel|gnocchi|mayonnaise|sprinkles|streudeko|nutella|zuckerrübensirup|proteinpulver|glutenfrei|\bgf\b|etikett/i;
function num(s: string): number | null {s=s.replace(",",".");let v=0,m;if((m=s.match(/^(\d+(?:\.\d+)?)?\s*([¼½¾⅓⅔⅛])?$/))){if(m[1])v+=parseFloat(m[1]);if(m[2])v+=FR[m[2]];return v||null}return null}
function parseIng(str: string, head?: string): any[] {let s=String(str).trim().replace(/\s+/g," ");let gf=0,opt=false;const om=s.match(/^(\()?\s*optional:?\s*(.*)$/i);if(om){s=om[2];if(om[1])s=s.replace(/\)\s*$/,"");opt=true}
  const mm=s.match(/^(?:ca\.\s*)?((?:\d+(?:[.,]\d+)?)?\s*[¼½¾⅓⅔⅛]?)(?:\s*[–-]\s*(?:\d+(?:[.,]\d+)?|[¼½¾⅓⅔⅛]))?\s*(.*)$/);
  let a=null,u="",n=s;if(mm&&mm[1].trim()){a=num(mm[1].trim());n=mm[2];const rng=s.match(/^(?:ca\.\s*)?[\d.,¼½¾⅓⅔⅛\s]+[–-]\s*[\d.,¼½¾⅓⅔⅛]+/);
    const uu=UNITS.find((x: string)=>n===x||n.startsWith(x+" "));if(uu){u=uu.replace(/^Stk\.$/,"Stück");n=n.slice(uu.length).trim()}
    if(rng){n=n+" ("+rng[0].replace(/^ca\.\s*/,"").trim()+(u?" "+u:"")+")"}}
  if(/^→/.test(n)&&head)n=head.replace(/\s*\(.*$/,"")+" "+n;
  n=n.replace(/^,\s*/,"").replace(/^→\s*/,"").trim()||s;n=n.charAt(0).toUpperCase()===n.charAt(0)&&/^[A-ZÄÖÜ][a-zäöüß]+\s/.test(n)&&/^(Frische|Frisches|Frischer|Gehackte|Geriebener|Geriebene|Weiche|Kalte|Warme|Weiße|Rote|Grüne)\b/.test(n)?n.charAt(0).toLowerCase()+n.slice(1):n;
  const base=n.split(/\(| oder /)[0];if(GF_RE.test(base)||/\bGF\b|glutenfrei|etikett/i.test(n))gf=1;
  if(opt&&!/optional/i.test(n))n+=" (optional)";
  return gf?[a,u,n,1]:[a,u,n]}
function groups(zutaten: string[]): any[] {const g: any[]=[];let cur: any=null,raw: string[]=[];const fin=()=>{if(!cur)return;if(raw.length>1&&raw.every((t: string)=>/^[\d.,¼½¾\s]+[a-zA-Z.]*\s*→/.test(t))){const h=cur[0].replace(/\s*\(.*$/,"");const inner=(cur[0].match(/\(([^)]*)\)/)||[])[1];const first=parseIng(raw[0].split("→")[0].trim()+" "+(inner?inner.split(",")[0]:h),cur[0]);first[2]=(inner?inner.split(",")[0].trim():h)+" ("+raw.map((t: string)=>t.replace(/\s+/g," ").trim()).join("; ")+")";cur[1]=[first]}};
for(const z of zutaten||[]){const t=String(z).trim();if(!t)continue;if(/^—/.test(t)){fin();cur=[t.replace(/^—\s*/,""),[]];raw=[];g.push(cur);continue}if(!cur){cur=["Zutaten",[]];raw=[];g.push(cur)}cur[1].push(parseIng(t,cur[0]));raw.push(t)}fin();return g.filter((x: any)=>x[1].length)}
const short=(n: string)=>String(n).split(/[,(]/)[0].replace(/\b(glutenfreie[rsn]?|zertifiziert|GF-?)\s*/gi,"").trim();
function toApp(o: any, old: any): any {const g=groups(o.zutaten);const fl=[...new Set(g.flatMap((x: any)=>x[1]).filter((x: any)=>x[3]).map((x: any)=>short(x[2])).filter(Boolean))];
  const c: string[]=[];if(fl.length)c.push("Mit Ähren-Symbol kaufen oder Etikett prüfen: "+fl.join(", ")+".");if(o.infoBox)c.push(o.infoBox);
  const r=Object.assign({},old||{},{id:"ws-"+o.slug,t:String(o.title).replace(/\s*\((glutenfrei|gf)\)\s*$/i,""),min:parseInt(o.minuten)||((old||{}).min)||30,base:parseFloat(o.portionen)||4,unit:o.einheit||"Portionen",inc:o.portionenSchritt||1,
    lead:o.tagline||((old||{}).lead)||"",raw:{minuten:parseInt(o.minuten)||0,portionen:parseFloat(o.portionen)||0,einheit:o.einheit||"Portionen",tagline:o.tagline||"",zutaten:(o.zutaten||[]).map(String),zubereitung:(o.zubereitung||[]).map(String),tipps:(o.tipps||[]).map(String),infoBox:o.infoBox||""},g,s:(o.zubereitung||[]).map(String),p:(o.tipps||[]).map(String),c,src:"https://waschtls-schmankerl.de/rezepte/"+o.slug,srcn:"Waschtls Schmankerl",site:1});
  if(o.heroImage)r.img="https://www.waschtls-schmankerl.de"+o.heroImage;
  if(!old){r.cat=o.kat||"";r.tags=[];r.freeze=false;r.box="nein";r.tint="#f3e6c8"}
  return r}


async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const x = q.shift()!; try { await fn(x); } catch { /* weiter */ } } })); }

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const force = new URL(req.url).searchParams.get("force") === "1" && req.headers.get("x-cron") === "1";
  const { data: st } = await admin.from("shared_docs").select("data").eq("col", "seiten_meta").eq("id", "stand").maybeSingle();
  if (!force && st?.data?.at && Date.now() - Date.parse(st.data.at) < 6 * 3600e3) return json({ ok: true, skipped: true });
  const sm = await fetch(SITE + "/sitemap.xml", { headers: { "User-Agent": UA } });
  if (!sm.ok) return json({ ok: false, error: "Sitemap " + sm.status }, 502);
  const paths = [...(await sm.text()).matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]).filter((p) => /^\/[a-z0-9\-\/]*$/.test(p));
  const recipeSlugs = paths.filter((p) => /^\/rezepte\/[a-z0-9-]+$/.test(p) && !/^\/rezepte\/(alle|nach-zutaten|feste-geburtstage|kleinkind)$/.test(p)).map((p) => "ws-" + p.split("/")[2]);
  const pages = paths.filter((p) => !/^\/rezepte\/[a-z0-9-]+$/.test(p) || /^\/rezepte\/(alle|nach-zutaten|feste-geburtstage|kleinkind)$/.test(p));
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
      // Volltext für die Suche in der App: Hauptinhalt ohne Skripte, Navigation und Fußzeile
      const body = (h.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? main).replace(/<(script|style|nav|footer|header|svg)[\s\S]*?<\/\1>/gi, " ");
      const x = strip(body).slice(0, 20000);
      rows.push({ col: "seiten", id: p, data: { path: p, t: title.slice(0, 140), d: desc ? dec(desc).slice(0, 300) : null, x }, updated_at: new Date().toISOString() });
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
  // Rezepte von der Website übernehmen
  const { data: have } = await admin.from("shared_docs").select("id,data").eq("col", "rezepte");
  const oldById = new Map((have ?? []).map((r: any) => [r.id, r.data]));
  const recRows: { col: string; id: string; data: Record<string, unknown>; updated_at: string }[] = [];
  const recErr: string[] = [];
  await pool(recipeSlugs, 6, async (id) => {
    const slug = id.slice(3);
    const r = await fetch(SITE + "/rezepte/" + slug, { headers: { "User-Agent": UA } });
    if (!r.ok) { recErr.push(slug + ": HTTP " + r.status); return; }
    const m = (await r.text()).match(/<script type="application\/json" id="ws-app-data">([\s\S]*?)<\/script>/);
    if (!m) { recErr.push(slug + ": keine Rezeptdaten"); return; }
    const o = JSON.parse(m[1]); o.slug = slug;
    const app = toApp(o, oldById.get(id));
    if (!app.g.length || !app.s.length) { recErr.push(slug + ": leer"); return; }
    recRows.push({ col: "rezepte", id, data: app, updated_at: new Date().toISOString() });
  });
  if (recRows.length) { const { error } = await admin.from("shared_docs").upsert(recRows); if (error) recErr.push("Speichern: " + error.message); }
  const known = new Set([...(have ?? []).map((r: any) => r.id), ...recRows.map((r) => r.id)]);
  const nurApp = [...oldById.keys()].filter((k) => !recipeSlugs.includes(k as string));
  let cb: Awaited<ReturnType<typeof cookbook>> = null, cbErr: string | null = null;
  try { cb = await cookbook(); } catch (e) { cbErr = String((e as Error).message ?? e); }
  if (cb && cb.list.length) await admin.from("shared_docs").upsert({ col: "seiten_meta", id: "kochbuch", data: { at: new Date().toISOString(), ...cb }, updated_at: new Date().toISOString() });
  const slugs = new Set([...recipeSlugs, ...((cb?.list ?? []) as any[]).map((x) => "ws-" + x.slug)]);
  const fehlend = [...slugs].filter((s) => !known.has(s));
  const report = { at: new Date().toISOString(), seiten: rows.length, rezepte_uebernommen: recRows.length, rezepte_neu: recRows.filter((r) => !oldById.has(r.id)).map((r) => r.id), rezepte_fehler: recErr, rezepte_nur_in_app: nurApp, rezepte_website: slugs.size, rezepte_fehlend: fehlend, kochbuch: cb ? cb.list.length : 0, kochbuch_fehler: cbErr };
  await admin.from("shared_docs").upsert({ col: "seiten_meta", id: "stand", data: report, updated_at: report.at });
  return json({ ok: true, ...report });
});
