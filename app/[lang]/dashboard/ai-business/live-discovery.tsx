"use client";
import {useState} from "react";
import type {DiscoveryCandidate,DiscoveryMarket} from "../../../../lib/ai-business-discovery";
import ProspectEvidence, {analysisCopy} from "./prospect-analysis";
import type {ProspectAnalysis} from "../../../../lib/ai-business-analysis";
import sources from "../../../../lib/ai-business-live-sources.json";
import type {LiveResult} from "../../../../lib/ai-business-live-contacts";
import type {ContactRecord} from "../../../../lib/ai-business-contacts";
import {lookupCopy} from "./contact-lookup-copy";
import registry from "../../../../lib/ai-business-contact-registry.json";
import {matchContact,eligibleExport,prospectCsv} from "../../../../lib/ai-business-contacts";
import ProspectContacts,{contactCopy,proposalFor} from "./prospect-contacts";
import type {Locale,Review} from "../../../../lib/ai-business-demo";
export const modeLabels={
 en:["Real discovery","Sample sandbox"],
 tr:["Gerçek kuruluş arama","Örnek test"],
 fa:["مشتری‌یابی واقعی","نمونه آزمایشی"],
 ar:["البحث عن مؤسسات حقيقية","بيئة تجريبية"]
} as const;
const c={
 en:{market:"Market",markets:["Türkiye","Europe (selected countries)","GCC"],search:"Find film companies",busy:"Searching Wikidata…",notice:"Public Wikidata discovery · up to 15 organizations per search. These are potential business partners, not confirmed customers. Websites are reported by Wikidata and have not been independently verified. No personal contacts, CRM transfer, messages or server-side review storage.",scope:"Pilot: film production companies and studios only. Other services and contact-language filters are not yet supported.",source:"Wikidata record",website:"Reported website",observed:"Retrieved",production:"Film production company",studio:"Film studio",reason:"Relevant to film production by recorded organization type; purchase intent unknown.",empty:"Choose a market and start a search.",none:"No eligible records returned for this search.",error:"Source unavailable. No sample records substituted.",rate:"Please wait before another request.",auth:"Your session may have expired. Return to the control panel to sign in.",found:"Records returned",pending:"Pending",approved:"Approved for review",rejected:"Rejected",approve:"Approve for review",reject:"Reject",reopen:"Reopen",queue:"Discovery results",reset:"Clear session"},
 tr:{market:"Pazar",markets:["Türkiye","Avrupa (seçili ülkeler)","Körfez"],search:"Film şirketlerini bul",busy:"Wikidata aranıyor…",notice:"Herkese açık Wikidata · arama başına en fazla 15 kurum. Bunlar potansiyel iş ortaklarıdır, kesinleşmiş müşteri değildir. Siteler Wikidata'da kayıtlıdır, bağımsız doğrulanmamıştır. Kişisel iletişim bilgisi, CRM aktarımı, mesaj veya sunucuda inceleme kaydı yoktur.",scope:"Pilot: yalnız film yapım şirketleri ve stüdyolar. Diğer hizmetler ve iletişim dili filtreleri henüz desteklenmiyor.",source:"Wikidata kaydı",website:"Kayıtlı web sitesi",observed:"Erişim",production:"Film yapım şirketi",studio:"Film stüdyosu",reason:"Kayıtlı kurum türü film yapımıyla ilgili; satın alma niyeti bilinmiyor.",empty:"Pazar seçin ve aramayı başlatın.",none:"Bu aramada uygun kayıt bulunamadı.",error:"Kaynağa erişilemedi. Örnek veri kullanılmadı.",rate:"Yeni istekten önce bekleyin.",auth:"Oturum süresi dolmuş olabilir. Kontrol panelinden giriş yapın.",found:"Dönen kayıt",pending:"Bekliyor",approved:"İnceleme için onaylı",rejected:"Reddedildi",approve:"İnceleme için onayla",reject:"Reddet",reopen:"Yeniden aç",queue:"Arama sonuçları",reset:"Oturumu temizle"},
 fa:{market:"بازار هدف",markets:["ترکیه","اروپا (کشورهای منتخب)","کشورهای خلیج فارس"],search:"یافتن شرکت‌های سینمایی",busy:"در حال جست‌وجو در Wikidata…",notice:"منبع عمومی Wikidata · حداکثر ۱۵ سازمان در هر جست‌وجو. این‌ها همکاران تجاری احتمالی‌اند، نه مشتریان قطعی. وب‌سایت‌ها طبق داده منبع هستند و مستقلاً بررسی نشده‌اند. اطلاعات تماس شخصی، انتقال CRM، ارسال پیام و ذخیره بررسی در سرور غیرفعال است.",scope:"مرحله آزمایشی: فقط شرکت‌های تولید فیلم و استودیو. سایر خدمات و فیلتر زبان تماس هنوز پشتیبانی نمی‌شوند.",source:"سند Wikidata",website:"وب‌سایت ثبت‌شده در منبع",observed:"زمان دریافت",production:"شرکت تولید فیلم",studio:"استودیوی فیلم",reason:"نوع سازمان ثبت‌شده با تولید فیلم مرتبط است؛ قصد خرید نامشخص است.",empty:"بازار را انتخاب و جست‌وجو را آغاز کنید.",none:"در این جست‌وجو نتیجه واجد شرایط دریافت نشد.",error:"منبع در دسترس نیست. داده نمونه جایگزین نشده است.",rate:"پیش از درخواست مجدد کمی صبر کنید.",auth:"احتمالاً نشست شما منقضی شده است. از داشبورد مجدداً وارد شوید.",found:"تعداد نتایج دریافتی",pending:"در انتظار بررسی",approved:"تأیید برای بررسی",rejected:"ردشده",approve:"تأیید برای بررسی",reject:"رد",reopen:"بازگشت به بررسی",queue:"نتایج مشتری‌یابی",reset:"پاک‌کردن جلسه"},
 ar:{market:"السوق",markets:["تركيا","أوروبا (بلدان مختارة)","دول الخليج"],search:"البحث عن شركات الأفلام",busy:"جارٍ البحث في Wikidata…",notice:"مصدر Wikidata العام · حتى ١٥ مؤسسة في كل بحث. شركاء محتملون وليسوا عملاء مؤكدين. المواقع مسجلة في المصدر ولم يتم التحقق منها مستقلاً. لا معلومات اتصال شخصية أو نقل CRM أو رسائل أو تخزين المراجعة على الخادم.",scope:"مرحلة تجريبية: شركات إنتاج الأفلام والاستوديوهات فقط. الخدمات الأخرى ولغة التواصل غير مدعومة بعد.",source:"سجل Wikidata",website:"الموقع المسجل",observed:"وقت الاسترجاع",production:"شركة إنتاج أفلام",studio:"استوديو أفلام",reason:"نوع المؤسسة المسجل مرتبط بإنتاج الأفلام؛ نية الشراء غير معروفة.",empty:"اختر السوق وابدأ البحث.",none:"لم تُسترجع سجلات مؤهلة.",error:"المصدر غير متاح. لم تُستبدل النتائج بعينات.",rate:"انتظر قبل طلب آخر.",auth:"ربما انتهت جلستك. عد إلى لوحة التحكم لتسجيل الدخول.",found:"السجلات المسترجعة",pending:"قيد المراجعة",approved:"معتمد للمراجعة",rejected:"مرفوض",approve:"اعتماد للمراجعة",reject:"رفض",reopen:"إعادة فتح",queue:"نتائج البحث",reset:"مسح الجلسة"}
} as const;
const markets=["TR","EU","GCC"] as const;
const btn="min-h-11 rounded-lg border border-neutral-600 px-4 py-2 text-sm hover:bg-neutral-800 disabled:opacity-50";
type Row=DiscoveryCandidate & {review:Review};
export default function LiveDiscovery({lang}:{lang:Locale}){
 const t=c[lang]; const a=analysisCopy[lang]; const [market,setMarket]=useState<DiscoveryMarket>("TR");
 const [rows,setRows]=useState<Row[]>([]); const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState(t.empty as string);
 const [lastMarket,setLastMarket]=useState<DiscoveryMarket|null>(null);
 const [analyses,setAnalyses]=useState<Record<string,ProspectAnalysis>>({});
 const [analysisBusy,setAnalysisBusy]=useState(false);
 const [analysisMessage,setAnalysisMessage]=useState("");
 const contactText=contactCopy[lang], lookup=lookupCopy[lang];
 const [live,setLive]=useState<Record<string,LiveResult>>({});
 const [contactBusy,setContactBusy]=useState(false);
 const [contactMessage,setContactMessage]=useState("");
 const eligible=(r:Row)=>r.review!=="rejected"&&analyses[r.id]?.status!=="recorded-dissolution"&&analyses[r.id]?.status!=="not-eligible";
 const keys=[...new Set(rows.filter(eligible).map(r=>matchContact(r,sources)?.key).filter((k):k is string=>!!k))];
 function resolveContact(r:Row):ContactRecord|undefined{
  const source=matchContact(r,sources),result=source&&live[source.key];
  if(source&&result?.status==="found")return {...source,email:result.email,phone:result.phone,reviewed:result.checked,mode:"live"};
  return matchContact(r,registry);
 }
 async function runContacts(){
  if(!keys.length||busy||analysisBusy||contactBusy)return;
  setContactBusy(true);setContactMessage(lookup.checking);
  try{
   const res=await fetch("/api/ai-business/contacts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({keys}),cache:"no-store"});
   if(!res.ok){setContactMessage(res.status===429?t.rate:res.status===401?t.auth:lookup.error);return;}
   const data=await res.json() as {provider:string;records:LiveResult[]};
   if(data.provider!=="official-pages"||!Array.isArray(data.records)||data.records.length!==keys.length||new Set(data.records.map(r=>r.key)).size!==keys.length||data.records.some(r=>!keys.includes(r.key)||sources.find(s=>s.key===r.key)?.source!==r.source||!["found","no-contact","restricted","unavailable"].includes(r.status)))throw Error("INVALID");
   setLive(Object.fromEntries(data.records.map(r=>[r.key,r])));
   setContactMessage(lookup.completed+" · "+lookup.found+": "+data.records.filter(r=>r.status==="found").length+"/"+data.records.length);
  }catch{setContactMessage(lookup.error);}finally{setContactBusy(false);}
 }
 const contactRows=rows.map(r=>{const contact=resolveContact(r);const analysis=analyses[r.id],observation=live[matchContact(r,sources)?.key??""];return {...r,contact,liveStatus:observation?.status,liveChecked:observation?.checked,proposal:proposalFor(lang,contact),score:analysis?.score,blocked:analysis?.status==="recorded-dissolution"||analysis?.status==="not-eligible"};});
 const exportCount=eligibleExport(contactRows).length;
 function exportCsv(){
  if(!exportCount||busy||analysisBusy||contactBusy)return;
  const url=URL.createObjectURL(new Blob([prospectCsv(contactRows)],{type:"text/csv;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="cinento-prospect-review.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const orderedRows=[...rows].sort((x,y)=>(analyses[y.id]?.score??-1)-(analyses[x.id]?.score??-1));
 async function runAnalysis(){
  if(analysisBusy||busy||contactBusy||!rows.length)return;
  setAnalysisBusy(true);setAnalysisMessage(a.busy);setAnalyses({});
  try{
   const ids=rows.map(r=>r.id);
   const res=await fetch("/api/ai-business/analysis",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids}),cache:"no-store"});
   if(!res.ok){setAnalysisMessage(res.status===429?t.rate:res.status===401?t.auth:a.error);return;}
   const data=await res.json() as {provider:string;records:ProspectAnalysis[]};
   if(data.provider!=="wikidata"||!Array.isArray(data.records)||data.records.length!==ids.length||new Set(data.records.map(r=>r.id)).size!==ids.length||data.records.some(r=>!ids.includes(r.id)))throw Error("INVALID");
   setAnalyses(Object.fromEntries(data.records.map(r=>[r.id,r])));
   setAnalysisMessage(a.done+(data.records.some(r=>r.creditLookup==="unavailable")?" · "+a.partial:""));
  }catch{setAnalysisMessage(a.error);}finally{setAnalysisBusy(false);}
 }
 async function search(){
  if(busy||analysisBusy||contactBusy)return;setBusy(true);setMessage(t.busy);
  try{
   const res=await fetch("/api/ai-business/discovery",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({market}),cache:"no-store"});
   if(!res.ok){setMessage(res.status===429?t.rate:res.status===401?t.auth:t.error);return;}
   const data=await res.json() as {provider:string;records:DiscoveryCandidate[]};
   if(data.provider!=="wikidata"||!Array.isArray(data.records)||data.records.length>15)throw new Error("INVALID");
   setRows(prev=>{const old=new Map(prev.map(r=>[r.id,r]));return data.records.map(r=>({...r,review:old.get(r.id)?.review??"pending"}));});
   setLastMarket(market);setLive({});setContactMessage("");setAnalyses({});setAnalysisMessage("");
   setMessage((data.records.length?t.found+": "+data.records.length:t.none));
  }catch{setMessage(t.error);}finally{setBusy(false);}
 }
 function review(id:string,state:Review){setRows(prev=>prev.map(r=>r.id===id?{...r,review:state}:r));}
 return <>
  <aside className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4 text-yellow-100 space-y-2"><p className="font-semibold">WP-02.1–WP-02.4 · Wikidata</p><p className="text-sm">{t.notice}</p><p className="text-sm">{t.scope}</p><p className="text-sm">{lookup.description}</p></aside>
  <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-4">
   <form onSubmit={e=>{e.preventDefault();void search();}} className="flex flex-wrap gap-3 items-end">
    <label className="text-sm flex-1 min-w-48">{t.market}<select value={market} disabled={busy||analysisBusy||contactBusy} onChange={e=>setMarket(e.target.value as DiscoveryMarket)} className="mt-2 block w-full min-h-11 rounded-lg border border-neutral-700 bg-neutral-950 px-3 text-white">{markets.map((m,i)=><option key={m} value={m}>{t.markets[i]}</option>)}</select></label>
    <button disabled={busy||analysisBusy||contactBusy} className="min-h-11 rounded-lg bg-yellow-400 px-5 py-3 text-sm font-bold text-black disabled:opacity-50">{busy?t.busy:t.search}</button>
    <button type="button" className={btn} disabled={busy||analysisBusy||contactBusy} onClick={()=>{setRows([]);setLive({});setContactMessage("");setLastMarket(null);setMessage(t.empty);setAnalyses({});setAnalysisMessage("");}}>{t.reset}</button>
   </form>
   <p role="status" className="text-sm text-neutral-300">{message}</p>
  </section>
  <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-4">
   <h2 className="text-xl font-semibold">{t.queue}{lastMarket&&" · "+t.markets[markets.indexOf(lastMarket)]}</h2>
   {rows.length>0&&<div className="space-y-2"><button type="button" className={btn+" border-yellow-500/60 text-yellow-300"} disabled={busy||analysisBusy||contactBusy} onClick={()=>void runAnalysis()}>{analysisBusy?a.busy:a.analyze}</button><p role="status" className="text-sm text-neutral-300">{analysisMessage}</p>{Object.keys(analyses).length>0&&<p className="text-xs text-neutral-400">{a.sort}</p>}</div>}
   {rows.length>0&&<div className="space-y-2 border-t border-neutral-800 pt-3"><button type="button" className={btn+" border-yellow-500/60 text-yellow-300"} disabled={!keys.length||busy||analysisBusy||contactBusy} onClick={()=>void runContacts()}>{contactBusy?lookup.checking:lookup.button}</button><p className="text-sm text-neutral-300">{lookup.eligible}: {keys.length}</p><p role="status" className="text-sm text-neutral-300">{contactMessage}</p></div>}
   {rows.length>0&&<div className="flex flex-wrap items-center gap-3 border-t border-neutral-800 pt-3"><button type="button" className={btn+" border-yellow-500/60 text-yellow-300"} disabled={!exportCount||busy||analysisBusy||contactBusy} onClick={exportCsv}>{contactText.export}</button><p className="text-sm text-neutral-300">{contactText.selected}: {exportCount}</p></div>}
   <div className="grid gap-3 lg:grid-cols-2">{orderedRows.map(r=><article key={r.id} className="rounded-xl border border-neutral-700 bg-black p-4 space-y-3">
    <div className="flex flex-wrap justify-between gap-2"><h3 dir="auto" className="font-semibold">{r.name}</h3><span className="text-xs text-yellow-300">{t[r.review]}</span></div>
    <p className="text-sm text-neutral-300">{r.country} · {t[r.kind]}</p><p className="text-sm">{t.reason}</p>
    <div className="flex flex-wrap gap-4 text-sm"><a className="underline text-yellow-400" href={r.source} target="_blank" rel="noopener noreferrer">{t.source}</a><a className="underline text-yellow-400" href={r.website} target="_blank" rel="noopener noreferrer">{t.website}</a></div>
    <p className="text-xs text-neutral-400">{t.observed}: <bdi>{r.observedAt}</bdi></p>
    {analyses[r.id]&&<ProspectEvidence lang={lang} value={analyses[r.id]}/>}
    {(!analyses[r.id]||analyses[r.id].status==="not-confirmed")&&<ProspectContacts lang={lang} record={resolveContact(r)} prior={matchContact(r,registry)} live={live[matchContact(r,sources)?.key??""]} eligible={!!matchContact(r,sources)}/>}
    <div className="flex gap-2">{r.review==="pending"?<><button className={btn+" text-emerald-300"} onClick={()=>review(r.id,"approved")}>{t.approve}</button><button className={btn+" text-red-300"} onClick={()=>review(r.id,"rejected")}>{t.reject}</button></>:<button className={btn} onClick={()=>review(r.id,"pending")}>{t.reopen}</button>}</div>
   </article>)}</div>
  </section>
 </>;
}
