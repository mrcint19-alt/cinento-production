import { NextRequest, NextResponse } from "next/server";
import { previewAuth, privateResponse, sameOrigin, boundedJson } from "../../../../lib/site-admin-auth";
import { inspectContacts, validKeys, ContactBusy } from "../../../../lib/ai-business-live-contacts";
import sources from "../../../../lib/ai-business-live-sources.json";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 55;
export async function POST(request:NextRequest) {
 const response=(body:unknown,status:number,headers?:Record<string,string>)=>privateResponse(NextResponse.json(body,{status,headers}));
 if(process.env.VERCEL_ENV!=="preview")return response({error:"unavailable"},404);
 if(!sameOrigin(request))return response({error:"forbidden"},403);
 const auth=previewAuth(request);if(!auth)return response({error:"unavailable"},503);
 try{const {data,error}=await auth.client.auth.getUser();if(error||!data.user||!auth.allowed(data.user.id)){auth.clear();return auth.finish(response({error:"forbidden"},401));}}
 catch{return auth.finish(response({error:"unavailable"},503));}
 let input:unknown;try{input=await boundedJson(request);}catch{return auth.finish(response({error:"invalid"},400));}
 if(!input||typeof input!=="object"||Object.keys(input).length!==1||!("keys" in input)||!validKeys(input.keys,sources))return auth.finish(response({error:"invalid"},400));
 try{return auth.finish(response({provider:"official-pages",records:await inspectContacts(input.keys,sources)},200));}
 catch(e){if(e instanceof ContactBusy)return auth.finish(response({error:"busy"},429,{"Retry-After":"60"}));return auth.finish(response({error:"unavailable"},502));}
}
