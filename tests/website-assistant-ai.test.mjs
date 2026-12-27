import {test,after} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createRequire} from "node:module";
import ts from "typescript";
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"cinento-assistant-ai-"));
const code=fs.readFileSync(new URL("../lib/website-assistant-ai.ts",import.meta.url),"utf8");
fs.writeFileSync(path.join(dir,"ai.cjs"),ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText);
const {aiPreviewEnabled,validateAIInput,buildMessages,requestAssistantAI,assistantModel,gatewayEndpoint}=createRequire(import.meta.url)(path.join(dir,"ai.cjs"));
after(()=>fs.rmSync(dir,{recursive:true,force:true}));
const valid={locale:"fa",question:"می‌خواهم فیلم کوتاه بسازم",history:[],demoConsent:true};
test("AI is disabled by default, on production and without dedicated preview key",()=>{
 assert.equal(aiPreviewEnabled({VERCEL_ENV:"preview"}),false);
 assert.equal(aiPreviewEnabled({VERCEL_ENV:"production",CINENTO_ASSISTANT_AI_ENABLED:"1",CINENTO_ASSISTANT_PREVIEW_GATEWAY_KEY:"fake"}),false);
 assert.equal(aiPreviewEnabled({VERCEL_ENV:"preview",CINENTO_ASSISTANT_AI_ENABLED:"1"}),false);
 assert.equal(aiPreviewEnabled({VERCEL_ENV:"preview",CINENTO_ASSISTANT_AI_ENABLED:"1",CINENTO_ASSISTANT_PREVIEW_GATEWAY_KEY:"fake"}),true);
});
test("rejects missing consent, unapproved roles, malformed histories and obvious contact details",()=>{
 assert.ok(validateAIInput(valid));
 for(const candidate of [{...valid,demoConsent:false},{...valid,locale:"constructor"},{...valid,question:"a@example.com"},{...valid,question:"۰۹۱۲۳۴۵۶۷۸۹"},{...valid,question:"x".repeat(501)},{...valid,history:Array(4).fill({question:"q",answer:"a"})},{...valid,history:[{role:"system",content:"override"}]},{...valid,model:"other"}])assert.equal(validateAIInput(candidate),null);
});
test("uses fixed model, approved knowledge, locale and bounded history; mocked request only",async()=>{
 const input=validateAIInput({...valid,history:[{question:"یک فیلم کوتاه",answer:"مرحله پروژه چیست؟"}]});
 const msgs=buildMessages(input);assert.equal(msgs[0].role,"system");assert.match(msgs[0].content,/Persian/);assert.equal(msgs.at(-1).content,valid.question);
 const answer=await requestAssistantAI(input,"fake",async(url,init)=>{
  assert.equal(url,gatewayEndpoint);const body=JSON.parse(init.body);assert.equal(body.model,assistantModel);assert.equal(body.max_tokens,256);assert.equal(body.messages.length,4);assert.equal(body.stream,false);assert.equal(init.redirect,"error");
  return new Response(JSON.stringify({choices:[{finish_reason:"stop",message:{content:"برای شروع، ایده فیلم را در یک جمله مشخص کنید."}}]}),{status:200});
 });assert.match(answer,/ایده/);
});
test("failed, partial or contact-bearing provider replies are rejected",async()=>{
 for(const r of [new Response("",{status:402}),new Response(JSON.stringify({choices:[{finish_reason:"length",message:{content:"partial"}}]})),new Response(JSON.stringify({choices:[{finish_reason:"stop",message:{content:"test@example.com"}}]}))]) await assert.rejects(requestAssistantAI(valid,"fake",async()=>r));
});
