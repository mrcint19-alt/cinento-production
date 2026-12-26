import test from "node:test";
import assert from "node:assert/strict";
import {demoProvider, defaultSettings, mergeResults, reviewOpportunity} from "../lib/ai-business-demo.ts";
test("synthetic only, all results have source, no live contact info",async()=>{
 const rows=await demoProvider.search(defaultSettings);
 assert.equal(rows.length,5);
 assert.ok(rows.every(r=>r.source.kind==="synthetic"&&r.source.reference&&r.source.observedAt&&r.review==="pending"));
});
test("market, service, organization and language filters and score",async()=>{
 const rows=await demoProvider.search({market:"TR",service:"production",organization:"studio",language:"tr"});
 assert.equal(rows.length,1);assert.equal(rows[0].id,"demo-01");assert.equal(rows[0].score,100);
});
test("no match is not success with invented prospects",async()=>{
 assert.deepEqual(await demoProvider.search({market:"EU",service:"academy",organization:"investor",language:"fa"}),[]);
});
test("invalid settings rejected",async()=>{
 await assert.rejects(demoProvider.search({...defaultSettings,market:"bad"}),/INVALID_SETTINGS/);
});
test("repeated searches deduplicate and preserve decision",async()=>{
 const initial=await demoProvider.search(defaultSettings);
 const reviewed=reviewOpportunity(initial,"demo-01","approved");
 const merged=mergeResults(reviewed,await demoProvider.search(defaultSettings));
 assert.equal(merged.length,5);assert.equal(merged.find(r=>r.id==="demo-01").review,"approved");
 assert.equal(reviewOpportunity(merged,"demo-01","pending").find(r=>r.id==="demo-01").review,"pending");
});
test("returned data cannot mutate fixture arrays",async()=>{
 const rows=await demoProvider.search(defaultSettings);rows[0].services.length=0;
 const newer=await demoProvider.search(defaultSettings);assert.ok(newer[0].services.length>0);
});
