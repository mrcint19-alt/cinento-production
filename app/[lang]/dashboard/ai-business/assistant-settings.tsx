"use client";
import {useEffect,useState} from "react";
import {assistantSettingsKey,assistantCopy,defaultAssistantSettings,parseAssistantSettings,validateSettings,topics,topicLabel,palette,type AssistantSettings} from "../../../../lib/website-assistant";
import {advisorLocales,languageNames,type AdvisorLocale} from "../../../../lib/website-advisor";
import {AssistantGlyph} from "../../assistant/floating-assistant";
const field="mt-2 block w-full min-h-11 rounded-lg border border-neutral-600 px-3 py-2 text-sm";
const style={backgroundColor:"#171717",color:"#fff",colorScheme:"dark"} as const;
export default function AssistantSettingsPanel({lang}:{lang:AdvisorLocale}){
 const t=assistantCopy[lang];const [s,setS]=useState(defaultAssistantSettings);const [editLang,setEditLang]=useState<AdvisorLocale>(lang);
 const [status,setStatus]=useState("");
 useEffect(()=>{try{setS(parseAssistantSettings(localStorage.getItem(assistantSettingsKey)));}catch{}},[]);
 const colors=palette[s.color];
 function save(value:AssistantSettings){const clean=validateSettings(value);try{localStorage.setItem(assistantSettingsKey,JSON.stringify(clean));setS(clean);setStatus(t.saved);window.dispatchEvent(new Event("cinento-assistant-settings"));}catch{setStatus(t.failed);}}
 return <details className="rounded-xl border border-yellow-500/40 bg-neutral-950 p-4">
 <summary className="cursor-pointer font-semibold text-yellow-300">{t.settings} · WP-03.2</summary>
 <p className="mt-3 text-sm leading-6 text-neutral-300">{t.local}</p>
 <div className="mt-4 grid gap-4 md:grid-cols-2">
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.enabled} onChange={e=>setS(x=>({...x,enabled:e.target.checked}))}/>{t.enabled}</label>
  <label className="text-sm">{t.side}<select style={style} className={field} value={s.side} onChange={e=>setS(x=>({...x,side:e.target.value as AssistantSettings["side"]}))}><option value="left">{t.left}</option><option value="right">{t.right}</option></select></label>
  <label className="text-sm">{t.color}<select style={style} className={field} value={s.color} onChange={e=>setS(x=>({...x,color:e.target.value as AssistantSettings["color"]}))}>{(["gold","blue","light"] as const).map((v,i)=><option key={v} value={v}>{t.colors[i]}</option>)}</select></label>
  <label className="text-sm">{t.icon}<select style={style} className={field} value={s.icon} onChange={e=>setS(x=>({...x,icon:e.target.value as AssistantSettings["icon"]}))}>{(["chat","spark"] as const).map((v,i)=><option key={v} value={v}>{t.icons[i]}</option>)}</select></label>
  <div className="md:col-span-2 flex flex-wrap gap-2">{advisorLocales.map(l=><button type="button" key={l} aria-pressed={editLang===l} onClick={()=>setEditLang(l)} className={"rounded-lg border px-3 py-2 text-sm "+(editLang===l?"border-yellow-400 text-yellow-300":"border-neutral-600")}>{languageNames[l]}</button>)}</div>
  <label className="text-sm">{t.buttonLabel}<input style={style} className={field} maxLength={72} value={s.labels[editLang].button} onChange={e=>setS(x=>({...x,labels:{...x.labels,[editLang]:{...x.labels[editLang],button:e.target.value}}}))}/></label>
  <label className="text-sm">{t.welcomeLabel}<textarea style={style} className={field} rows={3} maxLength={240} value={s.labels[editLang].welcome} onChange={e=>setS(x=>({...x,labels:{...x.labels,[editLang]:{...x.labels[editLang],welcome:e.target.value}}}))}/></label>
  <fieldset className="md:col-span-2 flex flex-wrap gap-3"><legend className="mb-2 text-sm font-semibold">{t.available}</legend>{topics.map(topic=><label key={topic} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.topics.includes(topic)} onChange={e=>setS(x=>({...x,topics:e.target.checked?[...x.topics,topic]:x.topics.filter(v=>v!==topic)}))}/>{topicLabel(lang,topic)}</label>)}</fieldset>
  <div className="md:col-span-2 rounded-lg border border-neutral-700 p-3"><div className="inline-flex max-w-full items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold" style={{background:colors.background,color:colors.foreground}}><AssistantGlyph icon={s.icon}/>{s.labels[editLang].button}</div><p className="mt-2 text-sm text-neutral-300 break-words">{s.labels[editLang].welcome}</p></div>
  <div className="md:col-span-2 flex flex-wrap gap-2"><button type="button" onClick={()=>save(s)} className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black">{t.save}</button><button type="button" onClick={()=>setS(defaultAssistantSettings())} className="rounded-lg border border-neutral-600 px-4 py-2 text-sm">{t.defaults}</button><a href={"/"+lang} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-yellow-500 px-4 py-2 text-sm text-yellow-300">{t.preview} ↗</a></div>
  <p role="status" className="md:col-span-2 text-sm text-neutral-300">{status}</p>
 </div>
 </details>;
}
