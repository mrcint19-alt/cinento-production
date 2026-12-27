"use client";
import {useState} from "react";
import {advisorCopy, advisorLocales, languageNames, purposes, stages, markets, buildAdvisorBrief, type AdvisorInput, type AdvisorLocale} from "../../../lib/website-advisor";

// Override the existing global white input background only inside this preview widget.
const fieldColors = {backgroundColor:"#171717",color:"#ffffff",colorScheme:"dark"} as const;
const field="mt-2 block min-h-11 w-full rounded-xl border border-neutral-600 bg-neutral-950 px-3 py-2 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]";
export default function ProjectAdvisor({lang}:{lang:AdvisorLocale}) {
 const t=advisorCopy[lang];
 const [purpose,setPurpose]=useState("");
 const [stage,setStage]=useState("");
 const [market,setMarket]=useState("");
 const [language,setLanguage]=useState<AdvisorLocale>(lang);
 const [result,setResult]=useState<ReturnType<typeof buildAdvisorBrief>>(null);
 const [status,setStatus]=useState("");
 function invalidate(){setResult(null);setStatus("");}
 function reset(){setPurpose("");setStage("");setMarket("");setLanguage(lang);invalidate();}
 function generate(){
  setStatus("");
  setResult(buildAdvisorBrief(lang,{purpose:purpose as AdvisorInput["purpose"],stage:stage as AdvisorInput["stage"],market:market as AdvisorInput["market"],language}));
 }
 async function copyDraft(){
  if(!result)return;
  try{await navigator.clipboard.writeText(result.draft);setStatus(t.copied);}
  catch{setStatus(t.copyFailed);}
 }
 return <details id="cinento-project-advisor" lang={lang} dir={lang==="ar"||lang==="fa"?"rtl":"ltr"} className="group mb-8 scroll-mt-24 rounded-xl border border-[var(--site-accent)]/40 bg-neutral-950 p-4 sm:p-5">
  <summary className="cursor-pointer break-words font-semibold text-[var(--site-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]">{t.title}</summary>
  <div className="mt-4 space-y-4">
   <p className="text-sm leading-6 text-neutral-300">{t.notice}</p>
   <div className="grid gap-4 sm:grid-cols-2">
    <label className="text-sm">{t.purpose}<select style={fieldColors} className={field} value={purpose} onChange={e=>{setPurpose(e.target.value);invalidate();}}><option value="">{t.choose}</option>{purposes.map((v,i)=><option key={v} value={v}>{t.purposeLabels[i]}</option>)}</select></label>
    <label className="text-sm">{t.stage}<select style={fieldColors} className={field} value={stage} onChange={e=>{setStage(e.target.value);invalidate();}}><option value="">{t.choose}</option>{stages.map((v,i)=><option key={v} value={v}>{t.stageLabels[i]}</option>)}</select></label>
    <label className="text-sm">{t.market}<select style={fieldColors} className={field} value={market} onChange={e=>{setMarket(e.target.value);invalidate();}}><option value="">{t.choose}</option>{markets.map((v,i)=><option key={v} value={v}>{t.marketLabels[i]}</option>)}</select></label>
    <label className="text-sm">{t.language}<select style={fieldColors} className={field} value={language} onChange={e=>{setLanguage(e.target.value as AdvisorLocale);invalidate();}}>{advisorLocales.map(v=><option key={v} value={v}>{languageNames[v]}</option>)}</select></label>
   </div>
   <div className="flex flex-wrap gap-2">
    <button type="button" disabled={!purpose||!stage||!market} onClick={generate} className="min-h-11 rounded-xl bg-[var(--site-accent)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">{t.generate}</button>
    <button type="button" onClick={reset} className="min-h-11 rounded-xl border border-neutral-600 px-4 py-2 text-sm text-white">{t.reset}</button>
   </div>
   {result&&<section className="space-y-3 rounded-xl border border-neutral-700 p-4" aria-live="polite">
    <h3 className="text-sm font-semibold text-[var(--site-accent)]">{t.recommendation}</h3>
    <p className="font-semibold">{result.service}</p><p className="text-sm text-neutral-300">{result.recommendation} {result.preparation}</p>
    <label className="block text-sm">{t.draft}<textarea readOnly value={result.draft} rows={9} style={{...fieldColors,lineHeight:1.7}} className={field+" resize-y"}/></label>
    <button type="button" onClick={copyDraft} className="min-h-11 rounded-xl border border-[var(--site-accent)]/50 px-4 py-2 text-sm text-[var(--site-accent)]">{t.copy}</button>
    <p role="status" className="text-sm text-neutral-300">{status}</p>
    <p className="text-sm leading-6 text-neutral-300">{t.next}</p>
   </section>}
  </div>
 </details>;
}
