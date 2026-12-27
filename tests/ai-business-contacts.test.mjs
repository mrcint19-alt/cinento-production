import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {matchContact,eligibleExport,prospectCsv} from "../lib/ai-business-contacts.ts";
const registry=JSON.parse(readFileSync(new URL("../lib/ai-business-contact-registry.json",import.meta.url),"utf8"));
const row={id:"Q1",name:"Avşar Film",country:"TR",website:"https://www.avsarfilm.com.tr/",source:"https://www.wikidata.org/wiki/Q1",review:"approved"};
test("contact match requires company name, exact host and country",()=>{
 assert.equal(matchContact(row,registry)?.key,"avsar");
 assert.equal(matchContact({...row,name:"Avsar Film"},registry)?.key,"avsar");
 for(const changes of [{country:"GB"},{name:"Other Film"},{website:"https://avsarfilm.com.tr.evil.example"},{website:"https://avsarfilm.com.tr@evil.example"},{website:"https://other.example"}])assert.equal(matchContact({...row,...changes},registry),undefined);
});
test("registry uses public role mailboxes and HTTPS official contact sources",()=>{
 assert.equal(registry.length,3);
 for(const r of registry){assert.ok(r.email.startsWith("info@"));assert.ok(r.source.startsWith("https://"));assert.ok(r.hosts.includes(new URL(r.source).hostname.replace(/^www\./,"")));assert.match(r.reviewed,/^\d{4}-\d{2}-\d{2}$/);}
});
test("export only approved, deduplicated and not known ineligible",()=>{
 assert.equal(eligibleExport([row,row,{...row,id:"Q2",review:"pending"},{...row,id:"Q3",review:"rejected"},{...row,id:"Q4",blocked:true}]).length,1);
});
test("CSV has BOM, explicit missing evidence and formula protection",()=>{
 const csv=prospectCsv([{...row,contact:matchContact(row,registry),score:90,proposal:'Film "partnership"'},{...row,id:"Q2",name:" =1+1"}]);
 assert.equal(csv.charCodeAt(0),0xfeff);assert.ok(csv.includes("official_source_reviewed"));assert.ok(csv.includes("needs_manual_review"));assert.ok(csv.includes('"\' =1+1"'));assert.ok(csv.includes('"\'+90 212 249 85 87"'));assert.ok(csv.includes('Film ""partnership""'));
});
