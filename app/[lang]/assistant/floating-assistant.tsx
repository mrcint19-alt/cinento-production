"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {assistantCopy,assistantSettingsKey,defaultAssistantSettings,parseAssistantSettings,palette,publicLocale,topicLabel,topicReply,stageReply,answerQuestion,type AssistantSettings,type Topic,type Reply} from "../../../lib/website-assistant";
import type {AdvisorLocale} from "../../../lib/website-advisor";

const fieldStyle={backgroundColor:"#171717",color:"#fff",colorScheme:"dark"} as const;
const outline="rounded-xl border border-neutral-600 px-3 py-2 text-sm text-white hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300";
type Turn={question:string;reply:Reply};
const maxTurns=12;
export function AssistantGlyph({icon}:{icon:AssistantSettings["icon"]}){
 return icon==="spark"?<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/></svg>:<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11.5h8"/></svg>;
}
export default function FloatingAssistant(){
 const path=usePathname();const lang=publicLocale(path??"");
 const [settings,setSettings]=useState<AssistantSettings|null>(null);
 useEffect(()=>{
  function load(){try{setSettings(parseAssistantSettings(window.localStorage.getItem(assistantSettingsKey)));}catch{setSettings(defaultAssistantSettings());}}
  load();window.addEventListener("storage",load);window.addEventListener("cinento-assistant-settings",load);
  return()=>{window.removeEventListener("storage",load);window.removeEventListener("cinento-assistant-settings",load);};
 },[]);
 if(!lang||!settings?.enabled)return null;
 return <AssistantPanel key={lang} lang={lang} settings={settings}/>;
}
function AssistantPanel({lang,settings}:{lang:AdvisorLocale;settings:AssistantSettings}){
 const t=assistantCopy[lang],labels=settings.labels[lang],colors=palette[settings.color],rtl=lang==="fa"||lang==="ar";
 const [open,setOpen]=useState(false);
 const [input,setInput]=useState("");
 const [turns,setTurns]=useState<Turn[]>([]);
 const [context,setContext]=useState<Topic|null>(null);
 const inputRef=useRef<HTMLInputElement>(null),trigger=useRef<HTMLButtonElement>(null),log=useRef<HTMLDivElement>(null);
 const last=turns.at(-1)?.reply;
 useEffect(()=>{if(open)inputRef.current?.focus();},[open]);
 useEffect(()=>{if(open&&log.current)log.current.scrollTop=log.current.scrollHeight;},[open,turns]);
 function close(){setOpen(false);trigger.current?.focus();}
 function add(question:string,reply:Reply){if(turns.length>=maxTurns)return;setTurns(prev=>[...prev,{question,reply}]);setContext(reply.topic);setInput("");}
 function send(){const q=input.trim().slice(0,500);if(q)add(q,answerQuestion(lang,q,context,settings.topics));}
 function reset(){setTurns([]);setContext(null);setInput("");inputRef.current?.focus();}
 const full=turns.length>=maxTurns;
 const href=(a:Reply["action"])=>a==="platforms"?"/"+lang+"/platforms":"/"+lang+(a==="advisor"?"#cinento-project-advisor":"#contact");
 const actionText=(a:Reply["action"])=>a==="platforms"?t.platformLink:a==="advisor"?t.advisorLink:t.contactLink;
 return <div lang={lang} dir={rtl?"rtl":"ltr"} style={{position:"fixed",bottom:"max(16px, env(safe-area-inset-bottom))",[settings.side]:"16px",zIndex:45,width:"max-content",maxWidth:"calc(100vw - 32px)",fontFamily:"inherit",display:"flex",flexDirection:"column",gap:"12px",maxHeight:"max(0px, calc(100dvh - 84px - max(16px, env(safe-area-inset-bottom))))"}} onKeyDown={e=>{if(e.key==="Escape"&&open){e.stopPropagation();close();}}}>
  {open&&<section id="cinento-assistant-panel" aria-label={t.title} className="overflow-hidden rounded-2xl border border-neutral-600 shadow-2xl" style={{width:"min(390px, calc(100vw - 32px))",height:"min(580px, max(0px, calc(100dvh - 168px)))",minHeight:0,flexShrink:1,background:"#171717",color:"#fff",display:"flex",flexDirection:"column"}}>
   <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-neutral-700 p-3" style={{background:"#202020"}}>
    <span className="font-semibold text-sm" style={{color:colors.background}}>{t.title}</span>
    <div className="flex items-center gap-1"><button type="button" onClick={reset} className={outline+" text-xs"}>{t.reset}</button><button type="button" onClick={close} aria-label={t.close} className={outline}>×</button></div>
   </header>
   <p className="shrink-0 max-h-24 overflow-y-auto border-b border-neutral-700 px-3 py-2 text-xs leading-5" style={{color:"#d4d4d4"}}>{t.notice}</p>
   <div ref={log} role="log" aria-live="polite" className="flex-1 overflow-y-auto space-y-3 p-3" style={{minHeight:0,overscrollBehavior:"contain"}}>
    <p className="rounded-xl bg-neutral-800 p-3 text-sm leading-6 break-words">{labels.welcome}</p>
    {turns.map((turn,i)=><div key={i} className="space-y-2"><p className="ms-7 rounded-xl p-3 text-sm break-words whitespace-pre-wrap" style={{background:colors.background,color:colors.foreground}}>{turn.question}</p><div className="me-4 rounded-xl bg-neutral-800 p-3 text-sm leading-6 break-words"><p>{turn.reply.text}</p>{turn.reply.action&&<a onClick={close} href={href(turn.reply.action)} className="mt-2 inline-block underline underline-offset-4" style={{color:colors.background}}>{actionText(turn.reply.action)}</a>}</div></div>)}
    {!full&&<div className="flex flex-wrap gap-2">{last?.askStage&&context?t.stages.map((s,i)=><button type="button" key={i} onClick={()=>add(s,stageReply(lang,context,i,settings.topics))} className={outline}>{s}</button>):settings.topics.map(topic=><button type="button" key={topic} onClick={()=>add(topicLabel(lang,topic),topicReply(lang,topic,settings.topics))} className={outline}>{topicLabel(lang,topic)}</button>)}</div>}
    {full&&<p className="text-sm text-neutral-300">{t.max}</p>}
   </div>
   <form onSubmit={e=>{e.preventDefault();send();}} className="flex shrink-0 gap-2 border-t border-neutral-700 p-3">
    <input ref={inputRef} aria-label={t.prompt} placeholder={t.prompt} autoComplete="off" disabled={full} value={input} maxLength={500} onChange={e=>setInput(e.target.value)} style={fieldStyle} className="min-w-0 flex-1 rounded-xl border border-neutral-600 px-3 py-2 text-sm"/>
    <button disabled={full||!input.trim()} type="submit" style={{background:colors.background,color:colors.foreground}} className="min-h-11 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50">{t.send}</button>
   </form>
  </section>}
  <button ref={trigger} type="button" aria-expanded={open} aria-controls={open?"cinento-assistant-panel":undefined} onClick={()=>open?close():setOpen(true)} className="flex shrink-0 max-w-full min-h-12 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" style={{background:colors.background,color:colors.foreground,marginInlineStart:settings.side==="right"&&!rtl||settings.side==="left"&&rtl?"auto":undefined}}><AssistantGlyph icon={settings.icon}/><span className="min-w-0 break-words">{labels.button}</span></button>
 </div>;
}
