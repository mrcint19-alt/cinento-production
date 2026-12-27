/** WP-02.3: curated public company contact evidence, session-only CSV staging. */
export type ContactRecord = {
 key:string; country:string; names:string[]; hosts:string[];
 email:string; phone:string; source:string; reviewed:string; mode?:"live";
};
type Candidate = {id:string;name:string;country:string;website:string;source:string};
type ExportCandidate = Candidate & {review:string;score?:number|null;blocked?:boolean;contact?:ContactRecord;proposal?:string;liveStatus?:string;liveChecked?:string};
function norm(value:string){return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]/g,"");}
export function matchContact<T extends Pick<ContactRecord,"key"|"country"|"names"|"hosts">>(row:Candidate,registry:T[]):T|undefined{
 let host:string;
 try{const u=new URL(row.website);if(!["http:","https:"].includes(u.protocol)||u.username||u.password)return;host=u.hostname.toLowerCase().replace(/^www\./,"");}catch{return;}
 return registry.find(r=>row.country===r.country&&r.hosts.includes(host)&&r.names.some(n=>norm(n)===norm(row.name)));
}
export function eligibleExport(rows:ExportCandidate[]){
 const seen=new Set<string>();
 return rows.filter(r=>{if(r.review!=="approved"||r.blocked||seen.has(r.id))return false;seen.add(r.id);return true;});
}
function csvCell(value:unknown){
 let s=String(value??"");
 // Prevent spreadsheet formula evaluation, including whitespace/control prefixes.
 if(/^[\s\u0000-\u001f]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
export function prospectCsv(rows:ExportCandidate[]){
 const cols=["wikidata_id","organization","country","reported_website","wikidata_source","evidence_priority","review_status","contact_status","public_email","public_phone","contact_source","contact_review_date","suggested_cooperation","live_lookup_status","live_lookup_time"];
 const values=eligibleExport(rows).map(r=>[r.id,r.name,r.country,r.website,r.source,r.score??"","approved_for_review",r.contact?.mode==="live"?"official_page_live_observation":r.contact?"official_source_reviewed":"needs_manual_review",r.contact?.email,r.contact?.phone,r.contact?.source,r.contact?.reviewed,r.proposal,r.liveStatus,r.liveChecked]);
 return "\uFEFF"+[cols,...values].map(line=>line.map(csvCell).join(",")).join("\r\n")+"\r\n";
}
