import { NextRequest, NextResponse } from "next/server";
import { previewAuth, privateResponse, sameOrigin, boundedJson } from "../../../../lib/site-admin-auth";
import { discover, validMarket, DiscoveryError } from "../../../../lib/ai-business-discovery";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 40;
export async function POST(request:NextRequest) {
  const response=(body:unknown,status:number,headers?:Record<string,string>) =>
    privateResponse(NextResponse.json(body,{status,headers}));
  if(process.env.VERCEL_ENV!=="preview") return response({error:"unavailable"},404);
  if(!sameOrigin(request)) return response({error:"forbidden"},403);
  const auth=previewAuth(request);
  if(!auth) return response({error:"unavailable"},503);
  try {
    const {data,error}=await auth.client.auth.getUser();
    if(error || !data.user || !auth.allowed(data.user.id)) {
      auth.clear();return auth.finish(response({error:"forbidden"},401));
    }
  } catch { return auth.finish(response({error:"unavailable"},503)); }
  let input:unknown;
  try {input=await boundedJson(request);} catch {return auth.finish(response({error:"invalid"},400));}
  if(!input || typeof input!=="object" || Object.keys(input).length!==1 || !("market" in input) || !validMarket(input.market)) return auth.finish(response({error:"invalid"},400));
  try {
    const rows=await discover(input.market);
    return auth.finish(response({provider:"wikidata",records:rows},200));
  } catch(e) {
    if(e instanceof DiscoveryError) return auth.finish(response({error:e.code},e.code==="busy"?429:502,{"Retry-After":String(e.retryAfter)}));
    return auth.finish(response({error:"unavailable"},502));
  }
}
