/** WP-02.1 — read-only, on-demand public organizational discovery. */
export type DiscoveryMarket = "TR" | "EU" | "GCC";
export type DiscoveryCandidate = {
  id: string; name: string; country: string; kind: "production" | "studio";
  website: string; source: string; observedAt: string;
};
const countries: Record<DiscoveryMarket,string[]> = {
  TR:["TR"],
  EU:"AL AD AT BE BA BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA VA".split(" "),
  GCC:["AE","BH","KW","OM","QA","SA"],
};
export function validMarket(value: unknown): value is DiscoveryMarket {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(countries,value);
}
export function discoveryQuery(market: DiscoveryMarket) {
  if (!validMarket(market)) throw new Error("INVALID_MARKET");
  return `SELECT DISTINCT ?org ?orgLabel ?countryCode ?kind ?website WHERE {
    VALUES ?kind { wd:Q1762059 wd:Q375336 }
    VALUES ?countryCode { ${countries[market].map(c=>JSON.stringify(c)).join(" ")} }
    ?org wdt:P31 ?kind; wdt:P17 ?country; wdt:P856 ?website.
    ?country wdt:P297 ?countryCode.
    FILTER NOT EXISTS { ?org wdt:P576 ?dissolved }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en,tr,ar,fa". }
  } ORDER BY ?org LIMIT 40`;
}
type Binding = Record<string,{value?:unknown}|undefined>;
export function parseCandidates(payload: unknown,market: DiscoveryMarket,observedAt: string): DiscoveryCandidate[] {
  if (!validMarket(market)) throw new Error("INVALID_MARKET");
  const rows = (payload as {results?:{bindings?:unknown}} | null)?.results?.bindings;
  if (!Array.isArray(rows) || rows.length > 40) throw new Error("INVALID_PROVIDER_RESPONSE");
  const out = new Map<string,DiscoveryCandidate>();
  for (const raw of rows) {
    if (!raw || typeof raw !== "object") continue;
    const b = raw as Binding;
    const val = (key:string) => typeof b[key]?.value === "string" ? b[key]!.value as string : "";
    const id = val("org").match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9][0-9]*)$/)?.[1];
    const kind = val("kind").match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q1762059|Q375336)$/)?.[1];
    const country = val("countryCode"), name = val("orgLabel").trim();
    if (!id || !kind || !countries[market].includes(country) || !name || name===id || name.length>200 || out.has(id)) continue;
    let website:URL;
    try { website=new URL(val("website")); } catch { continue; }
    if (!["http:","https:"].includes(website.protocol) || website.username || website.password || website.href.length>1000 || !website.hostname.includes(".")) continue;
    out.set(id,{id,name,country,kind:kind==="Q375336"?"studio":"production",website:website.href,source:"https://www.wikidata.org/wiki/"+id,observedAt});
    if (out.size>=15) break;
  }
  return [...out.values()];
}
export class DiscoveryError extends Error {
  readonly code:"busy"|"unavailable"; readonly retryAfter:number;
  constructor(code:"busy"|"unavailable",retryAfter=30){super(code);this.code=code;this.retryAfter=retryAfter;}
}
const cache = new Map<DiscoveryMarket,{expires:number;rows:DiscoveryCandidate[]}>();
let active=false, nextRequest=0;
async function limitedJson(response:Response) {
  const reader=response.body?.getReader();
  if (!reader) throw new Error("NO_RESPONSE");
  const decoder=new TextDecoder();
  let size=0, body="";
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>256_000){await reader.cancel();throw new Error("RESPONSE_TOO_LARGE");}
      body+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(body+decoder.decode());
  } finally {reader.releaseLock();}
}
export async function discover(market:DiscoveryMarket):Promise<DiscoveryCandidate[]> {
  if (!validMarket(market)) throw new Error("INVALID_MARKET");
  const now=Date.now(), existing=cache.get(market);
  if(existing && existing.expires>now) return existing.rows.map(row=>({...row}));
  if(active || now<nextRequest) throw new DiscoveryError("busy",Math.max(1,Math.ceil((nextRequest-now)/1000)));
  active=true; nextRequest=now+60_000;
  try {
    const url=new URL("https://query.wikidata.org/sparql");
    url.searchParams.set("query",discoveryQuery(market));url.searchParams.set("format","json");
    const result=await fetch(url,{headers:{"Accept":"application/sparql-results+json","User-Agent":"CINENTO-BusinessDiscovery/0.2 (https://cinento.net; on-demand research pilot)"},signal:AbortSignal.timeout(18000),cache:"no-store",redirect:"error"});
    if(result.status===429) {
      const raw=result.headers.get("retry-after")??"";
      const wait=/^\d+$/.test(raw)?Number(raw):Math.ceil((Date.parse(raw)-Date.now())/1000);
      nextRequest=Math.max(nextRequest,Date.now()+1000*(Number.isFinite(wait)?Math.max(60,wait):300));
      throw new DiscoveryError("busy",Math.ceil((nextRequest-Date.now())/1000));
    }
    if(!result.ok) throw new Error("PROVIDER_HTTP");
    const rows=parseCandidates(await limitedJson(result),market,new Date().toISOString());
    cache.set(market,{expires:Date.now()+300_000,rows});
    return rows.map(row=>({...row}));
  } catch(e) {if(e instanceof DiscoveryError)throw e;throw new DiscoveryError("unavailable",60);}
  finally {active=false;}
}
