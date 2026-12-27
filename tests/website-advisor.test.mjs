import {test} from "node:test";
import assert from "node:assert/strict";
import {advisorLocales,advisorCopy,purposes,stages,markets,advisorEnabled,buildAdvisorBrief} from "../lib/website-advisor.ts";
test("advisor strictly preview only; optional explicit local development",()=>{
 assert.equal(advisorEnabled("preview","production",undefined),true);
 for(const env of ["production","development",""])assert.equal(advisorEnabled(env,"production","1"),false);
 assert.equal(advisorEnabled(undefined,"development","1"),true);
 assert.equal(advisorEnabled("production","development","1"),false);
 assert.equal(advisorEnabled(undefined,"production","1"),false);
});
test("all four languages and all choices produce localized complete deterministic briefs",()=>{
 for(const l of advisorLocales)for(const purpose of purposes)for(const stage of stages)for(const market of markets)for(const language of advisorLocales){
  const input={purpose,stage,market,language};
  const r=buildAdvisorBrief(l,input);
  assert.ok(r?.draft.includes(advisorCopy[l].purpose+":"));
  assert.ok(r.draft.includes(advisorCopy[l].stageLabels[stages.indexOf(stage)]));
  assert.ok(r.draft.includes(advisorCopy[l].marketLabels[markets.indexOf(market)]));
  assert.deepEqual(r,buildAdvisorBrief(l,input));
  assert.equal(r.manualReview,["talent","other"].includes(purpose));
 }
});
test("reject unknown fields instead of pretending to advise",()=>{
 const input={purpose:"story",stage:"idea",market:"europe",language:"en"};
 for(const field of Object.keys(input))assert.equal(buildAdvisorBrief("en",{...input,[field]:"bad"}),null);
 assert.equal(buildAdvisorBrief("bad",input),null);
});
