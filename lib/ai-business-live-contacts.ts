/** WP-02.4: bounded opt-in reads of reviewed corporate sources. Node runtime only. */
import {Resolver} from "node:dns/promises";
import {request} from "node:https";
import {checkServerIdentity} from "node:tls";
import {isIP} from "node:net";
export type LiveSource={key:string;country:string;names:string[];hosts:string[];source:string};
export type LiveResult={key:string;status:"found"|"no-contact"|"restricted"|"unavailable";source:string;checked:string;email:string;phone:string};
const userAgent="CINENTO-BusinessDiscovery/0.4 (+https://cinento.net; on-demand company contact research)";
const limit=384_000;
export function publicIPv4(ip:string){
 if(isIP(ip)!==4)return false;
 const [a,b,c]=ip.split(".").map(Number);
 return !(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===88&&c===99)||a===100&&b>=64&&b<=127||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113);
}
export function validKeys(value:unknown,sources:LiveSource[]):value is string[]{
 return Array.isArray(value)&&value.length>0&&value.length<=sources.length&&new Set(value).size===value.length&&value.every(k=>typeof k==="string"&&sources.some(s=>s.key===k));
}
function sourceURL(s:LiveSource){
 const u=new URL(s.source);
 if(u.protocol!=="https:"||u.port||u.username||u.password||u.search||u.hash||!s.hosts.includes(u.hostname.replace(/^www\./,""))||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(u.hostname))throw Error("SOURCE");
 return u;
}
// Conservative robots handling: any applicable or ambiguous prohibition wins.
// No attempt to bypass restrictions or interpret Allow as permission over Disallow.
export function robotsPermit(body:string,path:string){
 if(/<\s*(html|!doctype|head|body)\b/i.test(body))return false;
 for(const raw of body.split(/\r?\n/)){
  const line=raw.split("#")[0].trim();
  const sep=line.indexOf(":");if(sep<0)continue;
  const key=line.slice(0,sep).trim().toLowerCase(),v=line.slice(sep+1).trim();
  if(key==="crawl-delay"&&v&&Number(v)!==0)return false;
  if(key==="disallow"&&v){
   if(v.includes("%")||!v.startsWith("/"))return false;
   // Wildcard/end-marker rules use a conservative prefix, never untrusted regex.
   const prefix=v.split(/[*$]/)[0];
   if(path.startsWith(prefix)||path.toLowerCase().startsWith(prefix.toLowerCase()))return false;
  }
 }
 return true;
}
type Page={status:number;body:string;contentType:string;robotsTag?:string};
type Reader=(url:URL,signal:AbortSignal)=>Promise<Page>;
async function readPinned(url:URL,signal:AbortSignal):Promise<Page>{
 if(signal.aborted)throw Error("TIMEOUT");
 const resolver=new Resolver({timeout:1800,tries:1});
 const cancel=()=>resolver.cancel();signal.addEventListener("abort",cancel,{once:true});
 let ips:string[];
 try{ips=await resolver.resolve4(url.hostname);}finally{signal.removeEventListener("abort",cancel);}
 if(signal.aborted||!ips.length||ips.some(ip=>!publicIPv4(ip)))throw Error("DNS");
 const ip=ips[0],host=url.hostname;
 return new Promise((resolve,reject)=>{
  const req=request({protocol:"https:",hostname:ip,port:443,servername:host,path:url.pathname,method:"GET",family:4,agent:false,signal,checkServerIdentity:(_,cert)=>checkServerIdentity(host,cert),rejectUnauthorized:true,headers:{"Host":host,"User-Agent":userAgent,"Accept":"text/html,text/plain;q=0.9","Accept-Encoding":"identity"}},res=>{
   const status=res.statusCode??0,contentType=String(res.headers["content-type"]??"").toLowerCase(),robotsTag=String(res.headers["x-robots-tag"]??"");
   if(status!==200){res.destroy();resolve({status,body:"",contentType});return;}
   if(res.headers["content-encoding"]&&res.headers["content-encoding"]!=="identity"){res.destroy();reject(Error("ENCODING"));return;}
   if(!/^(text\/html|text\/plain|application\/xhtml\+xml)(?:;|$)/.test(contentType)||Number(res.headers["content-length"])>limit){res.destroy();reject(Error("CONTENT"));return;}
   const chunks:Buffer[]=[];let size=0;
   res.on("data",(chunk:Buffer)=>{size+=chunk.length;if(size>limit){res.destroy(Error("LIMIT"));return;}chunks.push(chunk);});
   res.on("end",()=>resolve({status,contentType,body:Buffer.concat(chunks).toString("utf8"),robotsTag}));
   res.on("error",reject);res.on("aborted",()=>reject(Error("ABORT")));
  });
  req.on("error",reject);req.end();
 });
}
function simpleEntities(text:string){return text.replace(/&(?:#64|#x40|commat);/gi,"@").replace(/&(?:nbsp|#160|#xa0);/gi," ").replace(/&amp;/gi,"&");}
export function extractPublicContacts(html:string,s:LiveSource){
 const clean=simpleEntities(html.slice(0,limit).replace(/<!--[\s\S]*?-->/g," ").replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi," "));
 const visible=clean.replace(/<[^>]*>/g," ").replace(/\s+/g," ");
 const mailLinks=[...clean.matchAll(/\bhref\s*=\s*["']mailto:([^"'?<>\s]+)(?:\?[^"']*)?["']/gi)].map(m=>m[1]);
 const raw=[...mailLinks,...visible.split(/[\s,;:<>()"\[\]]+/).filter(x=>x.length<=254&&x.includes("@")).map(x=>x.replace(/[.!?]+$/,""))];
 const domain=new URL(s.source).hostname.replace(/^www\./,"");
 const role=/^(info|contact|office|business|sales|hello|enquiries|inquiries|booking|bookings|iletisim|bilgi|kurumsal|production|productions)@([a-z0-9.-]+\.[a-z]{2,})$/;
 const email=raw.map(x=>x.toLowerCase()).find(v=>role.exec(v)?.[2]===domain)??"";
 // Only clearly labelled Turkish geographic office phones; no personal/mobile numbers.
 const phoneRx=/^(?:\+90|0090|\(?0)\s*\(?([234][0-9]{2})\)?[ .-]*([0-9]{3})[ .-]*([0-9]{2})[ .-]*([0-9]{2})(?![0-9])/;
 const labeled=[...visible.matchAll(/(?:\btelefon(?:\s*[-/]\s*faks)?|\bphone|\btel(?:\s*[-/]\s*fax)?)[\s.:]{0,12}((?:\+90|0090|\(?0)[0-9 ()+.-]{9,26})/gi)].map(m=>m[1]);
 const found=labeled.map(t=>t.match(phoneRx)).find(Boolean);
 return {email,phone:found?"+90 "+found.slice(1).join(" "):""};
}
export async function inspectSource(s:LiveSource,reader:Reader=readPinned):Promise<LiveResult>{
 const checked=new Date().toISOString();
 const base={key:s.key,source:s.source,checked,email:"",phone:""};
 try{
  const u=sourceURL(s),signal=AbortSignal.timeout(14000);
  const robots=await reader(new URL("/robots.txt",u),signal);
  if(robots.status===200){if(!robots.contentType.startsWith("text/plain")||!robotsPermit(robots.body,u.pathname))return {...base,status:"restricted"};}
  else if(robots.status!==404&&robots.status!==410)return {...base,status:"restricted"};
  const page=await reader(u,signal);
  if(page.status!==200||!(/^(text\/html|application\/xhtml\+xml)/.test(page.contentType)))return {...base,status:"unavailable"};
  // Respect page-level noindex/nofollow/noarchive directives conservatively.
  if(/\b(noindex|nofollow|noarchive|none)\b/i.test(page.robotsTag??"")||[...page.body.matchAll(/<meta\b[^>]{0,1000}>/gi)].some(m=>/\bname\s*=\s*["'](?:robots|cinento-businessdiscovery)["']/i.test(m[0])&&/\b(noindex|nofollow|noarchive|none)\b/i.test(m[0])))return {...base,status:"restricted"};
  const contacts=extractPublicContacts(page.body,s);
  return {...base,...contacts,status:contacts.email||contacts.phone?"found":"no-contact"};
 }catch{return {...base,status:"unavailable"};}
}
let running=false,nextAllowed=0;
const cache=new Map<string,{until:number;result:LiveResult}>();
export class ContactBusy extends Error{constructor(){super("busy");}}
export async function inspectContacts(keys:string[],sources:LiveSource[]){
 if(!validKeys(keys,sources))throw Error("INVALID");
 const now=Date.now(),missing=keys.filter(k=>(cache.get(k)?.until??0)<=now);
 if(!missing.length)return keys.map(k=>cache.get(k)!.result);
 if(running||now<nextAllowed)throw new ContactBusy();
 running=true;nextAllowed=now+60000;
 try{
  // At most seven independently approved hosts, two GETs per host; no crawling.
  const results=await Promise.all(missing.map(k=>inspectSource(sources.find(s=>s.key===k)!)));
  for(const result of results)cache.set(result.key,{until:Date.now()+300000,result});
  return keys.map(k=>cache.get(k)!.result);
 }finally{running=false;}
}
