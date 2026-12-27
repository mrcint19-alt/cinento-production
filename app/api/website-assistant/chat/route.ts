import {NextRequest,NextResponse} from "next/server";
import {previewAuth,privateResponse,sameOrigin,boundedJson} from "../../../../lib/site-admin-auth";
import {aiPreviewEnabled,validateAIInput,requestAssistantAI,assistantModel} from "../../../../lib/website-assistant-ai";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export const maxDuration=35;
// Best effort per warm instance; not a global rate or spend cap.
const recent=new Map<string,number>();
export async function POST(request:NextRequest){
 const respond=(body:unknown,status:number)=>privateResponse(NextResponse.json(body,{status}));
 if(!aiPreviewEnabled(process.env))return respond({error:"disabled"},404);
 if(!sameOrigin(request))return respond({error:"forbidden"},403);
 const auth=previewAuth(request);if(!auth)return respond({error:"unavailable"},503);
 let id:string;
 try{const {data,error}=await auth.client.auth.getUser();if(error||!data.user||!auth.allowed(data.user.id)){auth.clear();return auth.finish(respond({error:"forbidden"},401));}id=data.user.id;}
 catch{return auth.finish(respond({error:"unavailable"},503));}
 let raw:unknown;try{raw=await boundedJson(request);}catch{return auth.finish(respond({error:"invalid"},400));}
 const input=validateAIInput(raw);if(!input)return auth.finish(respond({error:"invalid"},400));
 const now=Date.now();for(const [user,time] of recent)if(now-time>60000)recent.delete(user);
 if(recent.has(id))return auth.finish(respond({error:"busy"},429));
 recent.set(id,now);
 try{return auth.finish(respond({source:"ai",model:assistantModel,text:await requestAssistantAI(input,process.env.CINENTO_ASSISTANT_PREVIEW_GATEWAY_KEY!.trim())},200));}
 catch{return auth.finish(respond({error:"unavailable"},502));}
}
