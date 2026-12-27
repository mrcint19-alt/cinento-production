import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {publicIPv4,validKeys,robotsPermit,extractPublicContacts,inspectSource} from "../lib/ai-business-live-contacts.ts";
import {matchContact,prospectCsv} from "../lib/ai-business-contacts.ts";
const sources=JSON.parse(readFileSync(new URL("../lib/ai-business-live-sources.json",import.meta.url),"utf8"));
const s=sources.find(x=>x.key==="focus");
const page=(body,status=200,contentType="text/html")=>({body,status,contentType});
test("reject non-public and special DNS destinations, including IPv6",()=>{
 for(const ip of ["127.0.0.1","169.254.169.254","10.3.2.1","172.16.0.1","192.168.1.1","100.64.0.1","192.0.2.1","198.18.0.1","198.51.100.1","203.0.113.1","224.1.1.1","240.0.0.1","::1","::ffff:127.0.0.1","0.0.0.0"])assert.equal(publicIPv4(ip),false,ip);
 assert.equal(publicIPv4("8.8.8.8"),true);
});
test("allowlisted source keys only; exact matching identity",()=>{
 assert.equal(sources.length,7);
 assert.equal(validKeys(["focus","kaplan"],sources),true);
 for(const x of [[],["focus","focus"],["https://localhost"],["constructor"],[1],null])assert.equal(validKeys(x,sources),false);
 const r={id:"Q1",name:"Focus Film",country:"TR",website:"https://www.focusfilm.net",source:"https://www.wikidata.org/wiki/Q1"};
 assert.equal(matchContact(r,sources)?.key,"focus");
 assert.equal(matchContact({...r,website:"https://focusfilm.net.evil.example"},sources),undefined);
});
test("robots denial wins, conservative wildcards and crawl delay",()=>{
 for(const x of ["User-agent: *\nDisallow: /","User-agent: *\nDisallow: /ilet*","User-agent: *\nDisallow: /iletisim/$","Crawl-delay: 5","<html>blocked</html>","Disallow: /%69letisim"])assert.equal(robotsPermit(x,"/iletisim/"),false,x);
 assert.equal(robotsPermit("User-agent: *\nDisallow: /admin\nDisallow:","/iletisim/"),true);
});
test("extract only domain-matched role email and labelled fixed-line telephone",()=>{
 assert.deepEqual(extractPublicContacts('<script>info@focusfilm.net</script> <p>person@focusfilm.net</p><p>person.info@focusfilm.net</p><a href="mailto:info@other.com">Other</a><p>Telefon: +90 533 578 76 11</p>',s),{email:"",phone:""});
 assert.deepEqual(extractPublicContacts('<p>Telefon: (0212) 269 09 67</p><a href="mailto:info@focusfilm.net">Contact</a>',s),{email:"info@focusfilm.net",phone:"+90 212 269 09 67"});
 assert.deepEqual(extractPublicContacts('<p>Postal reference 0212 269 09 67</p><p>info@focusfilm.net</p>',s),{email:"info@focusfilm.net",phone:""});
});
test("robots restriction prevents page request; redirects not followed; forbidden/meta response excluded",async()=>{
 let paths=[];
 const reader=async u=>{paths.push(u.pathname);return page("Disallow: /",200,"text/plain")};
 assert.equal((await inspectSource(s,reader)).status,"restricted");assert.deepEqual(paths,["/robots.txt"]);
 paths=[];
 const redirect=async u=>{paths.push(u.pathname);return u.pathname==="/robots.txt"?page("",404):page("",302)};
 assert.equal((await inspectSource(s,redirect)).status,"unavailable");assert.deepEqual(paths,["/robots.txt","/iletisim/"]);
 const denied=async u=>u.pathname==="/robots.txt"?page("",404):page('<meta content="noindex" name="robots"><p>info@focusfilm.net</p>');
 assert.equal((await inspectSource(s,denied)).status,"restricted");
});
test("live timestamp and evidence only on real mock page hit",async()=>{
 const reader=async u=>u.pathname==="/robots.txt"?page("",404):page("<p>info@focusfilm.net</p><p>Telefon: +90 212 269 09 67</p>");
 const r=await inspectSource(s,reader);
 assert.equal(r.status,"found");assert.equal(r.email,"info@focusfilm.net");assert.equal(r.source,s.source);assert.ok(Date.parse(r.checked)>0);
 const empty=await inspectSource(s,async u=>u.pathname==="/robots.txt"?page("",404):page("<p>No contact</p>"));assert.equal(empty.status,"no-contact");
 const fail=await inspectSource(s,async()=>{throw Error("NETWORK")});assert.equal(fail.status,"unavailable");
 const invalid=await inspectSource({...s,source:"https://127.0.0.1"},()=>{throw Error("SHOULD NOT FETCH")});assert.equal(invalid.status,"unavailable");
 const csv=prospectCsv([{id:"Q1",name:"Focus Film",country:"TR",website:s.source,source:"https://www.wikidata.org/wiki/Q1",review:"approved",contact:{...s,email:r.email,phone:r.phone,reviewed:r.checked,mode:"live"},liveStatus:r.status,liveChecked:r.checked}]);
 assert.ok(csv.includes("official_page_live_observation"));assert.ok(csv.includes("live_lookup_status"));assert.ok(csv.includes("info@focusfilm.net"));
});
