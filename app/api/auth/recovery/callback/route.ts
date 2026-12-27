import { NextRequest, NextResponse } from "next/server";
import { recoveryAuth, recoveryResponse } from "../../../../../lib/site-admin-recovery";

export async function GET(request:NextRequest){
  const auth=recoveryAuth(request);
  if(!auth) return recoveryResponse(NextResponse.json({error:"Preview recovery unavailable."},{status:404}));
  const back=(stage:string)=>NextResponse.redirect(new URL("/reset-password?stage="+stage,auth.config.origin),303);
  const code=request.nextUrl.searchParams.get("code");
  if(!code||code.length>1024||request.nextUrl.searchParams.has("error")){auth.clear();return auth.finish(back("expired"));}
  try{
    const {data,error}=await auth.client.auth.exchangeCodeForSession(code);
    if(error||!data.session||!("redirectType" in data)||data.redirectType!=="PASSWORD_RECOVERY"||!data.user||!auth.allowed(data.user)){
      auth.clear();return auth.finish(back("expired"));
    }
    const verified=await auth.client.auth.getUser();
    if(verified.error||!verified.data.user||!auth.allowed(verified.data.user)){auth.clear();return auth.finish(back("expired"));}
    return auth.finish(back("complete"));
  }catch{auth.clear();return auth.finish(back("expired"));}
}
