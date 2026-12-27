"use client";
import { useState } from "react";
import Link from "next/link";
import LiveDiscovery, { modeLabels } from "./live-discovery";
import { advisorCopy } from "../../../../lib/website-advisor";
import AssistantSettingsPanel from "./assistant-settings";
import { defaultSettings, demoProvider, locales, markets, services, organizations, mergeResults, reviewOpportunity, type Locale, type Settings, type Opportunity, type Review } from "../../../../lib/ai-business-demo";

const copy = {
 en:{heading:"Customer acquisition",description:"Find and review business opportunities before contacting prospects.",demo:"WP-01 · Synthetic sandbox",notice:"Every organization and source below is fictional. Nothing is saved to a server, sent, or transferred to CRM. Reloading resets this session.",dashboard:"Control panel",market:"Market",service:"Service",organization:"Organization type",language:"Target language",all:"All",search:"Run sample search",busy:"Searching sample data…",total:"Opportunities",pending:"Pending review",approved:"Approved (demo)",rejected:"Rejected (demo)",queue:"Opportunity review queue",source:"Synthetic source",date:"Fixture date",score:"Filter match",scoreHelp:"25 points per selected matching filter; not an AI prediction.",empty:"Choose criteria and run a sample search.",none:"No sample records match these criteria.",error:"Sample search failed. Check your criteria and try again.",found:"Sample matches",approve:"Approve",reject:"Reject",reopen:"Return to review",reset:"Reset session",filter:"Review status",provider:"Source provider",sample:"Synthetic fixtures (local only)",disabled:"Live search, CRM transfer and messages are not connected.",markets:["Türkiye","Europe","GCC"],services:["Film production","Co-production","Talent & casting","Academy","Project development","Digital solutions"],orgs:["Studio","Agency","Investor","Education"]},
 tr:{heading:"Müşteri kazanımı",description:"Potansiyel müşterilerle iletişime geçmeden önce iş fırsatlarını bulun ve değerlendirin.",demo:"WP-01 · Sentetik test ortamı",notice:"Tüm kuruluşlar ve kaynaklar kurgusaldır. Sunucuya kayıt, mesaj gönderimi veya CRM aktarımı yoktur. Sayfa yenilendiğinde oturum sıfırlanır.",dashboard:"Kontrol paneli",market:"Pazar",service:"Hizmet",organization:"Kurum türü",language:"Hedef dil",all:"Tümü",search:"Örnek arama başlat",busy:"Örnekler aranıyor…",total:"Fırsatlar",pending:"İnceleme bekliyor",approved:"Onaylı (test)",rejected:"Reddedildi (test)",queue:"Fırsat inceleme listesi",source:"Sentetik kaynak",date:"Örnek tarihi",score:"Filtre uyumu",scoreHelp:"Seçilen her eşleşen filtre 25 puan; yapay zekâ tahmini değildir.",empty:"Kriter seçin ve örnek arama başlatın.",none:"Bu kriterlere uyan örnek yok.",error:"Örnek arama başarısız. Kriterleri kontrol edin.",found:"Örnek eşleşme",approve:"Onayla",reject:"Reddet",reopen:"İncelemeye al",reset:"Oturumu sıfırla",filter:"İnceleme durumu",provider:"Kaynak sağlayıcı",sample:"Sentetik örnekler (yerel)",disabled:"Canlı arama, CRM aktarımı ve mesajlaşma bağlı değil.",markets:["Türkiye","Avrupa","Körfez"],services:["Film yapımı","Ortak yapım","Oyuncu seçimi","Akademi","Proje geliştirme","Dijital çözümler"],orgs:["Stüdyo","Ajans","Yatırımcı","Eğitim"]},
 fa:{heading:"مرکز مشتری‌یابی",description:"فرصت‌های تجاری را پیش از ارتباط با مشتری بالقوه پیدا و بررسی کنید.",demo:"WP-01 · محیط آزمایشی مصنوعی",notice:"همه سازمان‌ها و منابع این صفحه فرضی‌اند. هیچ اطلاعاتی روی سرور ذخیره، ارسال یا به CRM منتقل نمی‌شود. با بارگذاری مجدد، جلسه بازنشانی می‌شود.",dashboard:"داشبورد مدیریت",market:"بازار هدف",service:"خدمت",organization:"نوع سازمان",language:"زبان هدف",all:"همه",search:"اجرای جست‌وجوی آزمایشی",busy:"در حال جست‌وجوی نمونه…",total:"فرصت‌ها",pending:"در انتظار بررسی",approved:"تأییدشده (آزمایشی)",rejected:"ردشده (آزمایشی)",queue:"صف بررسی فرصت‌های تجاری",source:"منبع مصنوعی",date:"تاریخ نمونه",score:"تطابق فیلتر",scoreHelp:"هر فیلتر انتخاب‌شده و منطبق ۲۵ امتیاز؛ پیش‌بینی هوش مصنوعی نیست.",empty:"معیارها را انتخاب و جست‌وجوی نمونه را اجرا کنید.",none:"هیچ نمونه‌ای با این معیارها تطابق ندارد.",error:"جست‌وجوی نمونه انجام نشد. معیارها را بررسی کنید.",found:"نتایج نمونه",approve:"تأیید",reject:"رد",reopen:"بازگشت به بررسی",reset:"بازنشانی جلسه",filter:"وضعیت بررسی",provider:"تأمین‌کننده داده",sample:"نمونه‌های مصنوعی (فقط محلی)",disabled:"جست‌وجوی واقعی، انتقال CRM و ارسال پیام متصل نیستند.",markets:["ترکیه","اروپا","کشورهای خلیج فارس"],services:["تولید فیلم","تولید مشترک","بازیگران و انتخاب بازیگر","آکادمی","توسعه پروژه","راهکارهای دیجیتال"],orgs:["استودیو","آژانس","سرمایه‌گذار","آموزشی"]},
 ar:{heading:"مركز اكتساب العملاء",description:"ابحث عن فرص الأعمال وراجعها قبل التواصل مع العملاء المحتملين.",demo:"WP-01 · بيئة اختبار اصطناعية",notice:"جميع المؤسسات والمصادر هنا افتراضية. لا حفظ على الخادم أو إرسال أو نقل إلى CRM. إعادة التحميل تعيد ضبط الجلسة.",dashboard:"لوحة التحكم",market:"السوق",service:"الخدمة",organization:"نوع المؤسسة",language:"لغة الهدف",all:"الكل",search:"تشغيل بحث تجريبي",busy:"جارٍ البحث في العينات…",total:"الفرص",pending:"قيد المراجعة",approved:"معتمد (تجريبي)",rejected:"مرفوض (تجريبي)",queue:"قائمة مراجعة الفرص",source:"مصدر اصطناعي",date:"تاريخ العينة",score:"مطابقة الفلاتر",scoreHelp:"٢٥ نقطة لكل فلتر محدد ومطابق؛ ليست توقعاً بالذكاء الاصطناعي.",empty:"حدد المعايير وشغّل البحث التجريبي.",none:"لا توجد عينات تطابق هذه المعايير.",error:"فشل البحث التجريبي. تحقق من المعايير.",found:"نتائج تجريبية",approve:"اعتماد",reject:"رفض",reopen:"إعادة للمراجعة",reset:"إعادة ضبط الجلسة",filter:"حالة المراجعة",provider:"مزود المصدر",sample:"عينات اصطناعية (محلية فقط)",disabled:"البحث الحقيقي ونقل CRM وإرسال الرسائل غير متصلة.",markets:["تركيا","أوروبا","دول الخليج"],services:["إنتاج الأفلام","الإنتاج المشترك","اختيار الممثلين","الأكاديمية","تطوير المشاريع","الحلول الرقمية"],orgs:["استوديو","وكالة","مستثمر","تعليم"]}
} as const;
const langNames={en:"English",tr:"Türkçe",fa:"فارسی",ar:"العربية"};
const field="mt-2 w-full min-h-11 rounded-lg border border-neutral-700 bg-neutral-950 px-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400";
const button="min-h-11 rounded-lg border border-neutral-600 px-4 py-2 text-sm font-medium hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 disabled:opacity-50";
export default function BusinessCenter({lang, standaloneDemo = false}:{lang:Locale; standaloneDemo?:boolean}) {
 const [liveMode,setLiveMode]=useState(!standaloneDemo);
 const t=copy[lang]; const [settings,setSettings]=useState<Settings>(defaultSettings);
 const [records,setRecords]=useState<Opportunity[]>([]);
 const [filter,setFilter]=useState<"all"|Review>("all");
 const [busy,setBusy]=useState(false);const [ran,setRan]=useState(false);
 const [matches,setMatches]=useState(0);const [error,setError]=useState(false);
 const labels={market:[t.all,...t.markets],service:[t.all,...t.services],organization:[t.all,...t.orgs],language:[t.all,...locales.map(l=>langNames[l])]};
 const status={pending:t.pending,approved:t.approved,rejected:t.rejected};
 const visible=records.filter(r=>filter==="all"||r.review===filter);
 async function search(){
  if(busy)return;setBusy(true);setError(false);
  try{const rows=await demoProvider.search(settings);setRecords(prev=>mergeResults(prev,rows));setMatches(rows.length);setRan(true);}
  catch{setError(true);}
  finally{setBusy(false);}
 }
 function reset(){setSettings(defaultSettings);setRecords([]);setFilter("all");setRan(false);setMatches(0);setError(false);}
 return <main lang={lang} dir={lang==="fa"||lang==="ar"?"rtl":"ltr"} className="min-h-screen bg-black text-white px-4 py-8 sm:px-8">
  <div className="mx-auto max-w-7xl space-y-6">
   <header className="space-y-4 border-b border-yellow-500/25 pb-6">
    <div className="flex flex-wrap items-center justify-between gap-3">{standaloneDemo ? <span className="text-xs text-yellow-300">{t.demo}</span> : <Link href="/en/dashboard" className="text-sm text-yellow-400 underline underline-offset-4">{t.dashboard}</Link>}<nav aria-label="Language" className="flex flex-wrap gap-2">{locales.map(l=><Link aria-current={lang===l?"page":undefined} key={l} href={"/"+l+(standaloneDemo?"/ai-business-demo":"/dashboard/ai-business")} className={"rounded-md border px-3 py-2 text-xs "+(lang===l?"border-yellow-500 text-yellow-300":"border-neutral-700 text-neutral-300")}>{langNames[l]}</Link>)}</nav></div>
    <p className="text-sm font-semibold tracking-widest text-yellow-400">CINENTO · AI BUSINESS CENTER</p>
    <h1 className="text-3xl font-semibold sm:text-4xl">{t.heading}</h1>
    <p className="text-neutral-300">{t.description}</p>
    {!standaloneDemo&&<a href={`/${lang}#cinento-project-advisor`} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-lg border border-yellow-500/50 px-4 py-2 text-sm font-semibold text-yellow-300">{advisorCopy[lang].title} ↗</a>}
   </header>
   {!standaloneDemo&&<AssistantSettingsPanel lang={lang}/>}
   {!standaloneDemo&&<div className="flex flex-wrap gap-2">{modeLabels[lang].map((label,i)=><button key={i} aria-pressed={liveMode===(i===0)} className={button+(liveMode===(i===0)?" border-yellow-500 text-yellow-300":"")} onClick={()=>setLiveMode(i===0)}>{label}</button>)}</div>}
   {liveMode&&!standaloneDemo?<LiveDiscovery lang={lang}/>:<>
   <aside className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4 text-yellow-100"><p className="font-semibold">{t.demo}</p><p className="mt-2 text-sm leading-6">{t.notice}</p></aside>
   <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-5">
    <div className="flex flex-wrap justify-between items-center gap-3"><h2 className="text-xl font-semibold">{t.provider}</h2><span className="rounded-full border border-neutral-700 px-3 py-1 text-xs text-neutral-300">{t.sample}</span></div>
    <form onSubmit={e=>{e.preventDefault();void search();}} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
     <label className="text-sm">{t.market}<select disabled={busy} className={field} value={settings.market} onChange={e=>setSettings(s=>({...s,market:e.target.value as Settings["market"]}))}>{markets.map((m,i)=><option key={m} value={m}>{labels.market[i]}</option>)}</select></label>
     <label className="text-sm">{t.service}<select disabled={busy} className={field} value={settings.service} onChange={e=>setSettings(s=>({...s,service:e.target.value as Settings["service"]}))}>{services.map((m,i)=><option key={m} value={m}>{labels.service[i]}</option>)}</select></label>
     <label className="text-sm">{t.organization}<select disabled={busy} className={field} value={settings.organization} onChange={e=>setSettings(s=>({...s,organization:e.target.value as Settings["organization"]}))}>{organizations.map((m,i)=><option key={m} value={m}>{labels.organization[i]}</option>)}</select></label>
     <label className="text-sm">{t.language}<select disabled={busy} className={field} value={settings.language} onChange={e=>setSettings(s=>({...s,language:e.target.value as Settings["language"]}))}>{["all",...locales].map((m,i)=><option key={m} value={m}>{labels.language[i]}</option>)}</select></label>
     <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4"><button type="submit" disabled={busy} className="min-h-11 rounded-lg bg-yellow-400 px-5 py-3 text-sm font-bold text-black hover:bg-yellow-300 disabled:opacity-50">{busy?t.busy:t.search}</button><button type="button" disabled={busy} onClick={reset} className={button}>{t.reset}</button></div>
    </form>
    <p role="status" className="text-sm text-neutral-300">{error?t.error:ran?matches? t.found+": "+matches:t.none:t.empty}</p>
   </section>
   <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t.total}>{[[t.total,records.length],[t.pending,records.filter(r=>r.review==="pending").length],[t.approved,records.filter(r=>r.review==="approved").length],[t.rejected,records.filter(r=>r.review==="rejected").length]].map(([label,count])=><div key={label} className="rounded-xl border border-neutral-800 bg-neutral-950 p-4"><p className="text-xs text-neutral-300">{label}</p><p className="mt-2 text-3xl tabular-nums font-semibold text-yellow-300">{count}</p></div>)}</section>
   <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-4">
    <div className="flex flex-wrap justify-between gap-3 items-center"><h2 className="text-xl font-semibold">{t.queue}</h2><label className="text-xs text-neutral-300">{t.filter}<select className={field} value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">{t.all}</option>{(["pending","approved","rejected"] as const).map(s=><option key={s} value={s}>{status[s]}</option>)}</select></label></div>
    <p className="text-xs text-neutral-400">{t.scoreHelp}</p>
    {visible.length===0&&<p className="rounded-lg border border-dashed border-neutral-700 p-6 text-neutral-400">{ran?t.none:t.empty}</p>}
    <div className="grid gap-3 lg:grid-cols-2">{visible.map(r=><article key={r.id} className="rounded-xl border border-neutral-700 bg-black p-4 space-y-3">
      <div className="flex flex-wrap justify-between gap-2"><h3 dir="ltr" className="font-semibold">{r.organizationName}</h3><span className="text-xs rounded-full border border-yellow-500/30 px-2 py-1 text-yellow-200">{status[r.review]}</span></div>
      <p className="text-sm text-neutral-300">{labels.market[markets.indexOf(r.market)]} · {labels.organization[organizations.indexOf(r.organization)]}</p>
      <p className="text-sm text-neutral-300">{r.services.map(s=>labels.service[services.indexOf(s)]).join(" · ")}</p>
      <p className="text-xs text-neutral-400">{t.language}: {r.languages.map(l=>langNames[l]).join(" / ")}</p>
      <p className="text-sm">{t.score}: <bdi>{r.score}/100</bdi>{r.matched.length>0&&" · "+r.matched.map(f=>t[f]).join(" · ")}</p>
      <p className="text-xs text-neutral-400">{t.source}: <bdi>{r.source.reference}</bdi> · {t.date}: <bdi>{r.source.observedAt}</bdi></p>
      <div className="flex flex-wrap gap-2">{r.review==="pending"?<><button className={button+" border-emerald-500/50 text-emerald-300"} onClick={()=>setRecords(prev=>reviewOpportunity(prev,r.id,"approved"))}>{t.approve}</button><button className={button+" text-red-300"} onClick={()=>setRecords(prev=>reviewOpportunity(prev,r.id,"rejected"))}>{t.reject}</button></>:<button className={button} onClick={()=>setRecords(prev=>reviewOpportunity(prev,r.id,"pending"))}>{t.reopen}</button>}</div>
    </article>)}</div>
   </section>
   <p className="text-sm text-neutral-400">{t.disabled}</p>
   </>}
  </div>
 </main>
}
