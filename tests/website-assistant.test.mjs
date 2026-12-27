import {test,after} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createRequire} from "node:module";
import ts from "typescript";
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"cinento-assistant-"));
for(const name of ["website-advisor","website-assistant"]){
 const code=fs.readFileSync(new URL("../lib/"+name+".ts",import.meta.url),"utf8");
 fs.writeFileSync(path.join(dir,name+".js"),ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText);
}
const require=createRequire(import.meta.url);
const {topics,publicLocale,assistantCopy,defaultAssistantSettings,validateSettings,parseAssistantSettings,answerQuestion,topicReply,stageReply}=require(path.join(dir,"website-assistant.js"));
after(()=>fs.rmSync(dir,{recursive:true,force:true}));
test("only existing public localized routes expose widget",()=>{
 for(const p of ["/en","/fa/","/tr/about","/ar/platforms","/en/platforms/ai-studio-web"])assert.ok(publicLocale(p));
 for(const p of ["/en/dashboard","/fa/dashboard/ai-business","/en/admin/images","/tr/login","/fa/ai-business-demo","/reset-password","/api/programs","/en/platforms/../../admin"])assert.equal(publicLocale(p),null);
});
test("settings validation is bounded and preserves valid per-language text",()=>{
 const d=defaultAssistantSettings();
 const x=validateSettings({enabled:false,side:"right",color:"blue",icon:"spark",labels:{fa:{button:"  سلام  ",welcome:"x".repeat(300)}},topics:["story","bad","story"]});
 assert.equal(x.enabled,false);assert.equal(x.side,"right");assert.equal(x.color,"blue");assert.equal(x.icon,"spark");
 assert.equal(x.labels.fa.button,"سلام");assert.equal(x.labels.fa.welcome.length,240);
 assert.deepEqual(x.labels.en,d.labels.en);assert.deepEqual(x.topics,["story"]);
 assert.deepEqual(parseAssistantSettings("{broken"),d);
 assert.deepEqual(validateSettings({color:"url(unsafe)",side:"bad",icon:"bad"}),d);
});
test("free text in all four languages routes to grounded services",()=>{
 for(const [l,q,t] of [["fa","می خواهم فیلم مشترک بسازم","production"],["tr","Senaryo geliştirmek istiyorum","story"],["en","I need pitch materials","pitch"],["ar","أريد تطوير السيناريو","story"]]){
  const r=answerQuestion(l,q,null,topics);assert.equal(r.topic,t);assert.equal(r.askStage,true);assert.equal(r.action,"advisor");
 }
});
test("stage followup is contextual; pricing, contact, ambiguity and unknown fail safe",()=>{
 const result=answerQuestion("fa","در حال توسعه","production",topics);assert.equal(result.action,"advisor");assert.equal(result.topic,null);
 assert.equal(answerQuestion("fa","هزینه تولید چقدر است؟",null,topics).action,"contact");
 assert.equal(answerQuestion("tr","iletişim",null,topics).action,"contact");
 assert.equal(answerQuestion("en","screenplay and investment",null,topics).text,assistantCopy.en.multiple);
 assert.equal(answerQuestion("en","tell me a secret",null,topics).text,assistantCopy.en.unknown);
 assert.equal(answerQuestion("en","screenplay",null,["production"]).text,assistantCopy.en.unknown);
 assert.equal(topicReply("fa","talent",topics).action,"contact");
 assert.equal(topicReply("en","platforms",topics).action,"platforms");
 assert.equal(stageReply("en","production",99,topics).text,assistantCopy.en.unknown);
});
