/** WP-02.2: evidence-based prospect review, never a purchase probability. */
export type ProspectAnalysis = {
 id:string; score:number|null; kind:"production"|"studio"|null;
 status:"recorded-dissolution"|"not-confirmed"|"not-eligible";
 website:string|null; roleEmail:string|null; inceptionYear:number|null;
 credit:{source:string;date:string}|null; creditLookup:"available"|"unavailable";
 points:{classification:number;website:number;contact:number;recentCredit:number};
 source:string; observedAt:string;
};
const qid=/^Q[1-9][0-9]{0,11}$/;
const organizationTypes=["Q1762059","Q375336"];
const userAgent="CINENTO-BusinessDiscovery/0.2 (https://cinento.net; on-demand research pilot)";
export function validIds(x:unknown):x is string[]{
 return Array.isArray(x)&&x.length>0&&x.length<=15&&x.every(v=>typeof v==="string"&&qid.test(v))&&new Set(x).size===x.length;
}
type Entry={rank?:string;mainsnak?:{snaktype?:string;datavalue?:{value?:unknown}}};
type Entity={id?:string;missing?:unknown;claims?:Record<string,Entry[]>};
function values(e:Entity,p:string):unknown[]{
 const a=e.claims?.[p];if(!Array.isArray(a))return [];
 const chosen=a.filter(s=>s&&s.rank!=="deprecated"&&s.mainsnak?.snaktype==="value");
 const preferred=chosen.filter(s=>s.rank==="preferred");
 return (preferred.length?preferred:chosen).map(s=>s.mainsnak?.datavalue?.value);
}
function entityId(v:unknown){return v&&typeof v==="object"&&"id" in v&&typeof v.id==="string"?v.id:"";}
function safeWebsite(value:unknown):string|null{
 if(typeof value!=="string"||value.length>1000)return null;
 try{const u=new URL(value);if(!["http:","https:"].includes(u.protocol)||u.username||u.password||!u.hostname.includes(".")||/^[0-9.]+$/.test(u.hostname)||/\.(local|internal|localhost|test|invalid)$/.test(u.hostname))return null;return u.href;}catch{return null;}
}
function roleMailbox(value:unknown,website:string|null):string|null{
 if(typeof value!=="string"||!website)return null;
 const email=value.replace(/^mailto:/i,"").trim().toLowerCase();
 const match=email.match(/^(info|contact|office|business|sales|hello|enquiries|inquiries|booking|bookings|iletisim|bilgi|kurumsal|production|productions)@([a-z0-9.-]+\.[a-z]{2,})$/);
 if(!match)return null;const host=new URL(website).hostname.toLowerCase().replace(/^www\./,"");
 return match[2]===host?email:null;
}
function year(v:unknown):number|null{
 if(!v||typeof v!=="object"||!("time" in v)||typeof v.time!=="string"||!("precision" in v)||typeof v.precision!=="number"||v.precision<9)return null;
 const m=v.time.match(/^\+(\d{4})-/);return m?Number(m[1]):null;
}
export function creditQuery(ids:string[],now:Date){
 if(!validIds(ids))throw Error("INVALID_IDS");
 const start=new Date(now);start.setUTCFullYear(start.getUTCFullYear()-3);
 const lo=start.toISOString(),hi=now.toISOString();
 // One result per organization: a recent credited film and its date.
 return `SELECT ?org (MAX(CONCAT(STR(?date),"|",STR(?film))) AS ?credit) WHERE {
 VALUES ?org { ${ids.map(id=>"wd:"+id).join(" ")} }
 ?film wdt:P272 ?org; wdt:P31 wd:Q11424; wdt:P577 ?date.
 FILTER (?date >= "${lo}"^^xsd:dateTime && ?date <= "${hi}"^^xsd:dateTime)
 } GROUP BY ?org LIMIT 15`;
}
export function parseCredit(payload:unknown,ids:string[],now:Date){
 const bindings=(payload as {results?:{bindings?:unknown}}|null)?.results?.bindings;
 if(!Array.isArray(bindings)||bindings.length>15)throw Error("BAD_CREDIT_RESPONSE");
 const recent=new Map<string,{source:string;date:string}>();
 const start=new Date(now);start.setUTCFullYear(start.getUTCFullYear()-3);
 for(const b of bindings){
  const id=typeof b?.org?.value==="string"?b.org.value.match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9][0-9]*)$/)?.[1]:null;
  const m=typeof b?.credit?.value==="string"?b.credit.value.match(/^(\d{4}-\d{2}-\d{2}T[^|]+)\|https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9][0-9]*)$/):null;
  if(!id||!ids.includes(id)||!m)continue;const time=Date.parse(m[1]);
  if(!Number.isFinite(time)||time<start.getTime()||time>now.getTime())continue;
  recent.set(id,{date:new Date(time).toISOString().slice(0,10),source:"https://www.wikidata.org/wiki/"+m[2]});
 }
 return recent;
}
export function scoreEntities(payload:unknown,ids:string[],credits:Map<string,{source:string;date:string}>|null,now:Date):ProspectAnalysis[]{
 if(!validIds(ids))throw Error("INVALID_IDS");
 const entities=(payload as {entities?:Record<string,Entity>;error?:unknown}|null);
 if(!entities?.entities||entities.error||typeof entities.entities!=="object")throw Error("BAD_ENTITY_RESPONSE");
 return ids.map(id=>{
  const e=entities.entities![id],types=e?.id===id&&!Object.prototype.hasOwnProperty.call(e,"missing")?values(e,"P31").map(entityId):[];
  const eligible=types.some(v=>organizationTypes.includes(v));
  const kind=eligible?(types.includes("Q375336")?"studio":"production"):null;
  const sites=eligible?values(e,"P856").map(safeWebsite).filter((v):v is string=>!!v):[];
  let website=sites[0]??null,roleEmail:string|null=null;
  for(const site of sites){const match=values(e,"P968").map(v=>roleMailbox(v,site)).find(Boolean);if(match){website=site;roleEmail=match;break;}}
  const dissolved=eligible&&Array.isArray(e.claims?.P576)&&e.claims!.P576.some(s=>s?.rank!=="deprecated"&&s?.mainsnak?.snaktype!=="novalue");
  const inceptionYear=eligible?values(e,"P571").map(year).find(v=>v!==null&&v>=1800&&v<=now.getUTCFullYear())??null:null;
  const credit=eligible?credits?.get(id)??null:null;
  const points={classification:eligible?40:0,website:website?20:0,contact:roleEmail?10:0,recentCredit:credit?30:0};
  return {id,kind,status:!eligible?"not-eligible":dissolved?"recorded-dissolution":"not-confirmed",score:!eligible?null:dissolved?0:Object.values(points).reduce((a,b)=>a+b,0),website,roleEmail,inceptionYear,credit,creditLookup:credits?"available":"unavailable",points,source:"https://www.wikidata.org/wiki/"+id,observedAt:now.toISOString()};
 });
}
export class AnalysisError extends Error{readonly code:"busy"|"unavailable";readonly retryAfter:number;constructor(code:"busy"|"unavailable",retryAfter=60){super(code);this.code=code;this.retryAfter=retryAfter;}}
let running=false,nextAllowed=0;
const cache=new Map<string,{until:number;records:ProspectAnalysis[]}>();
async function json(url:URL,limit:number,accept:string){
 const response=await fetch(url,{headers:{Accept:accept,"User-Agent":userAgent},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(18000)});
 if(response.status===429){
  const raw=response.headers.get("retry-after")??"";
  const wait=/^\d+$/.test(raw)?Number(raw):Math.ceil((Date.parse(raw)-Date.now())/1000);
  nextAllowed=Math.max(nextAllowed,Date.now()+1000*(Number.isFinite(wait)?Math.max(60,wait):300));
  throw new AnalysisError("busy",Math.ceil((nextAllowed-Date.now())/1000));
 }
 if(!response.ok||!response.body)throw Error("SOURCE_ERROR");
 const reader=response.body.getReader(),decoder=new TextDecoder();let size=0,body="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error("TOO_LARGE");}body+=decoder.decode(value,{stream:true});}return JSON.parse(body+decoder.decode());}
 finally{reader.releaseLock();}
}
export async function analyze(ids:string[]):Promise<ProspectAnalysis[]>{
 if(!validIds(ids))throw Error("INVALID_IDS");
 const key=[...ids].sort().join("|"),now=Date.now(),old=cache.get(key);
 if(old&&old.until>now)return structuredClone(old.records);
 if(running||now<nextAllowed)throw new AnalysisError("busy",Math.max(1,Math.ceil((nextAllowed-now)/1000)));
 running=true;nextAllowed=now+60_000;
 try{
  const time=new Date(),u=new URL("https://www.wikidata.org/w/api.php");
  u.search=new URLSearchParams({action:"wbgetentities",ids:key,props:"claims",format:"json",maxlag:"5"}).toString();
  const raw=await json(u,1_500_000,"application/json");
  const initial=scoreEntities(raw,ids,null,time);
  const eligible=initial.filter(r=>r.kind&&r.status!=="recorded-dissolution").map(r=>r.id);
  let credits:Map<string,{source:string;date:string}>|null=null;
  if(eligible.length){
   // Optional lookup; no synthetic evidence if the source is slow or throttled.
   const q=new URL("https://query.wikidata.org/sparql");
   q.search=new URLSearchParams({query:creditQuery(eligible,time),format:"json"}).toString();
   try{credits=parseCredit(await json(q,256_000,"application/sparql-results+json"),eligible,time);}catch{/* Partial results explicitly marked unavailable. */}
  }
  const records=scoreEntities(raw,ids,credits,time);
  if(cache.size>=12)cache.delete(cache.keys().next().value!);
  cache.set(key,{until:Date.now()+300_000,records});return structuredClone(records);
 }catch(e){if(e instanceof AnalysisError)throw e;throw new AnalysisError("unavailable");}
 finally{running=false;}
}
