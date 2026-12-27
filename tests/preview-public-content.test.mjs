// CINENTO-WEB-FIX-001 | Public content snapshot parity | 2026-12-28
import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
const {homepage,media,catalog}=JSON.parse(read("app/data/preview-public-content-2026-12-28.json"));
test("published home content keeps all approved sections in four languages",()=>{
 for(const lang of ["en","tr","fa","ar"]){
  const h=homepage[lang];
  assert.equal(h.whatWeDo.items.length,4);assert.equal(h.whyCinento.items.length,6);
  assert.equal(h.services.items.length,3);assert.equal(h.featuredProjects.items.length,3);
  assert.equal(h.hero.slides.length,2);assert.ok(h.featuredProjects.items.every(p=>p.title));
 }
});
test("public catalog and gallery restore the published inventory",()=>{
 assert.equal(media.images.gallery.length,5);assert.equal(catalog.programs.length,13);
 assert.ok(catalog.programs.every(p=>p.published===true));assert.equal(new Set(catalog.programs.map(p=>p.id)).size,13);
 for(const urls of Object.values(media.images))for(const url of urls){
  assert.ok(url.startsWith("/images/")||url.includes("/storage/v1/object/public/site-homepage-media/"));
  assert.ok(!url.includes("?"));
 }
});
test("snapshot responses are guarded by Preview and existing write protections remain",()=>{
 for(const path of ["app/api/content/homepage/route.ts","app/api/admin/images/route.ts","app/api/programs/route.ts"]){
  const source=read(path);
  assert.match(source,/process\.env\.VERCEL_ENV === "preview"/);
  assert.ok(source.includes("published-preview-snapshot"));
 }
 assert.match(read("app/api/programs/route.ts"),/Preview is read-only/);
 assert.match(read("app/api/admin/images/route.ts"),/VERCEL_ENV === "preview" \|\| !sameOrigin/);
 assert.match(read("app/api/content/homepage/route.ts"),/previewContentConfig\(\)/);
});
