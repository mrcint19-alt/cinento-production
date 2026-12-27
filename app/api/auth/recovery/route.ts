import { NextRequest, NextResponse } from "next/server";
import { boundedJson, sameOrigin } from "../../../../lib/site-admin-auth";
import { recoveryAuth, recoveryResponse } from "../../../../lib/site-admin-recovery";

export async function POST(request: NextRequest) {
  const reply=(status:number,message:string)=>recoveryResponse(NextResponse.json({success:status===200,message},{status}));
  if (!sameOrigin(request)) return reply(403,"Request origin is not allowed.");
  const auth=recoveryAuth(request);
  if (!auth) return reply(404,"Preview recovery is not available.");
  let body:Record<string,unknown>;
  try { const parsed=await boundedJson(request); if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw Error(); body=parsed as Record<string,unknown>; }
  catch{return reply(400,"Invalid request.");}
  if(body.action==="request"){
    if(typeof body.email!=="string"||body.email.trim().toLowerCase()!==auth.config.email) return reply(400,"Use the authorized preview administrator email.");
    auth.clear();
    try {
      const {error}=await auth.client.auth.resetPasswordForEmail(auth.config.email,{redirectTo:auth.config.origin+"/api/auth/recovery/callback"});
      if(error){auth.clear();return auth.finish(reply(error.status===429?429:503,"Recovery email could not be sent. Please wait before trying again."));}
      return auth.finish(reply(200,"Recovery email requested. Open the newest email in this same browser."));
    }catch{auth.clear();return auth.finish(reply(503,"Recovery is temporarily unavailable."));}
  }
  if(body.action==="complete"){
    const password=body.password;
    if(typeof password!=="string"||password.length<12||password.length>128||password!==body.confirmation) return reply(400,"Use matching passwords of at least 12 characters.");
    try {
      // Only a valid recovery session in the dedicated cookie namespace can set a password.
      const {data,error}=await auth.client.auth.getUser();
      if(error||!data.user||!auth.allowed(data.user)){auth.clear();return auth.finish(reply(401,"Recovery session expired. Request a new email."));}
      const {error:updateError}=await auth.client.auth.updateUser({password});
      if(updateError) return auth.finish(reply(400,"Password not accepted. Choose a different strong password or request a new email."));
      try{await auth.client.auth.signOut({scope:"local"});}catch{}
      auth.clear();
      return auth.finish(reply(200,"Password changed. Sign in with your new password."));
    }catch{auth.clear();return auth.finish(reply(503,"Recovery is temporarily unavailable."));}
  }
  return reply(400,"Invalid action.");
}
