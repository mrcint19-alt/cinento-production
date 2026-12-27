"use client";
import { useState,type FormEvent } from "react";
export default function Form({complete,expired}:{complete:boolean;expired:boolean}){
  const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [confirmation,setConfirmation]=useState("");
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState(expired?"لینک منقضی یا نامعتبر است؛ بازیابی جدید درخواست کنید.":"");const [done,setDone]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy)return;setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/auth/recovery",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(complete?{action:"complete",password,confirmation}:{action:"request",email})});
      const result=await response.json();setMessage(result.message||"عملیات انجام نشد.");
      if(response.ok&&result.success){setDone(true);setPassword("");setConfirmation("");}
    }catch{setMessage("اتصال برقرار نشد؛ بعدا دوباره امتحان کنید.");}
    finally{setBusy(false);}
  }
  const field="w-full rounded-lg border border-neutral-600 bg-neutral-900 px-4 py-3 mt-2 text-white";
  return <main dir="rtl" lang="fa" className="min-h-screen flex items-center justify-center bg-black text-white px-5 py-12">
    <section className="w-full max-w-md rounded-2xl border border-neutral-700 bg-neutral-950 p-7 space-y-5">
      <p className="text-sm tracking-widest text-yellow-400" dir="ltr">CINENTO · PREVIEW</p>
      <h1 className="text-2xl font-bold text-yellow-400">{complete?"تعیین رمز جدید":"بازیابی رمز مدیر آزمایشی"}</h1>
      <p className="text-sm text-neutral-300">این صفحه فقط برای حساب مدیر آزمایشی است؛ رمز سایت اصلی تغییر نمی‌کند.</p>
      {done?<div role="status" className="rounded border border-green-500/40 p-4 text-green-200">{complete?"رمز جدید ثبت شد. از لینک ورود استفاده کنید.":"اگر ایمیل بازیابی رسید، تازه‌ترین لینک را در همین مرورگر باز کنید."}</div>:<form onSubmit={submit} className="space-y-4">
        {complete?<><label className="block">رمز جدید (حداقل ۱۲ کاراکتر)<input className={field} dir="ltr" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <label className="block">تکرار رمز جدید<input className={field} dir="ltr" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label></>:<label className="block">ایمیل مدیر آزمایشی<input type="email" autoComplete="email" dir="ltr" className={field} required maxLength={320} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
        <button disabled={busy} className="w-full rounded-lg bg-yellow-500 py-3 font-semibold text-black disabled:opacity-50">{busy?"لطفاً صبر کنید…":complete?"ثبت رمز جدید":"ارسال ایمیل بازیابی"}</button>
      </form>}
      {message&&!done&&<p role="status" className="text-sm text-yellow-200">{message}</p>}
      <a href="/login" className="block text-yellow-400 underline">بازگشت به ورود مدیر</a>
      {complete&&!done&&<a href="/reset-password" className="block text-neutral-300 underline">درخواست لینک جدید</a>}
    </section>
  </main>;
}
