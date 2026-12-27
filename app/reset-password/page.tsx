import { notFound } from "next/navigation";
import { recoveryConfig } from "../../lib/site-admin-recovery";
import RecoveryForm from "./recovery-form";
export const dynamic = "force-dynamic";
export const metadata = { title:"CINENTO Preview Password Recovery",robots:{index:false,follow:false} };
export default async function Page({searchParams}:{searchParams:Promise<{stage?:string}>}){
  if(!recoveryConfig())notFound();
  const {stage}=await searchParams;
  return <RecoveryForm complete={stage==="complete"} expired={stage==="expired"}/>;
}
