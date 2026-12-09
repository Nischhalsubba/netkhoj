'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// Independent public release allowlist. Update intentionally when adding a public asset;
// never derive the expectation from the contents of dist or the builder's copy list.
const fixed=Object.freeze([
  "_headers",
  "account-ui.js",
  "account.css",
  "account.html",
  "admin.css",
  "admin.html",
  "admin.js",
  "app.js",
  "appearance.js",
  "assets/fonts/IBMPlexSans-Bold.woff2",
  "assets/fonts/IBMPlexSans-Medium.woff2",
  "assets/fonts/IBMPlexSans-Regular.woff2",
  "assets/fonts/IBMPlexSans-SemiBold.woff2",
  "assets/fonts/LICENSE.txt",
  "assets/netkhoj-mark.svg",
  "brand.css",
  "carbon-components.js",
  "carbon-foundations.css",
  "community-admin.js",
  "community.html",
  "community.js",
  "connection-ui.js",
  "connection.css",
  "connection.html",
  "connection.js",
  "core.js",
  "coverage.html",
  "coverage.js",
  "data.js",
  "design.css",
  "discovery.css",
  "discovery.js",
  "districts/index.html",
  "evidence-review.html",
  "index.html",
  "insights.css",
  "insights/index.html",
  "moderation-ui.js",
  "offline/catalog.css",
  "offline/catalog.js",
  "offline/icon.svg",
  "offline/index.html",
  "offline/manifest.webmanifest",
  "offline/sw.js",
  "planner.html",
  "planner.js",
  "providers/index.html",
  "research.html",
  "research/catalog-completeness.json",
  "research/district-evidence-2026-12-08.json",
  "research/district-refresh-2026-12-09.json",
  "research/nationwide-roster-audit-2026-12-09.json",
  "research/nta-fixed-broadband-history-2026-12-09.json",
  "research/reconciled-tariffs-2026-12-08.json",
  "research/review-inventory.json",
  "research/unmapped-research-queue.json",
  "reviews-ui.js",
  "reviews.html",
  "saved-ui.js",
  "saved.css",
  "saved.js"
]);
const slug=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
function expectedPublicFiles(providers,districts,logoUrls=[]){
 const providerSlugs=providers.map(p=>slug(p.name)),districtSlugs=districts.map(slug);
 for(const slugs of [providerSlugs,districtSlugs]){assert.ok(slugs.every(Boolean),'Empty route slug');assert.equal(new Set(slugs).size,slugs.length,'Duplicate route slug');}
 assert.ok(logoUrls.every(u=>/^\/assets\/logos\/[a-z0-9-]+\.(png|webp|jpg)$/.test(u)),'Invalid logo path');
 const seo=require('./seo.cjs'),config=require('../seo-release.json');const seoRoutes=[...Object.keys(seo.general),...Object.keys(seo.guides).map(k=>'/'+k+'/'),...providerSlugs.map(s=>'/providers/'+s+'/'),...districtSlugs.map(s=>'/districts/'+s+'/')];
 const files=[...fixed,'robots.txt','llms.txt','research/search-readiness.json',...(config.indexingEnabled?['sitemap.xml']:[]),...Object.keys(seo.guides).map(k=>k+'/index.html'),...seoRoutes.map(seo.ogFile),...providerSlugs.map(s=>'providers/'+s+'/index.html'),...districtSlugs.map(s=>'districts/'+s+'/index.html'),...logoUrls.map(u=>u.slice(1))];
 assert.equal(new Set(files).size,files.length,'Duplicate public path');return files.sort();
}
function verifyPublicFiles(actual,expected){
 assert.equal(new Set(actual).size,actual.length,'Duplicate actual path');
 const want=new Set(expected),have=new Set(actual);
 const missing=expected.filter(x=>!have.has(x)),unexpected=actual.filter(x=>!want.has(x));
 assert.deepEqual({missing,unexpected},{missing:[],unexpected:[]},'Public asset inventory differs from allowlist');
}
function walk(dir,base=dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 const file=path.join(dir,e.name);if(e.isDirectory())return walk(file,base);
 assert.ok(e.isFile()&&!e.isSymbolicLink(),'Unexpected nonregular asset: '+file);
 assert.ok(fs.statSync(file).size>0,'Empty public asset: '+file);
 return [path.relative(base,file).split(path.sep).join('/')];
});}
if(require.main===module){
 const root=path.resolve(__dirname,'..'),load=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const archive=load('data.json'),research=load('research/reconciled-tariffs-2026-12-08.json'),regional=load('research/district-refresh-2026-12-09.json'),roster=load('research/nationwide-roster-audit-2026-12-09.json');
 const providers=[...new Map([...archive.providers,...research.researchProviders,...regional.additionalProviders].map(p=>[p.name,p])).values()];
 assert.equal(roster.districts.length,77,'All 77 districts required');
 const logos=Object.values(require('./logo-assets.cjs').approvedLogos(root,load('docs/logo-rights-register.json'),archive.providers));
 const expected=expectedPublicFiles(providers,roster.districts,logos);
 verifyPublicFiles(walk(path.join(root,'dist')),expected);
 console.log('Exact public release inventory verified: '+expected.length+' files, '+providers.length+' providers, '+roster.districts.length+' districts.');
}
module.exports={expectedPublicFiles,verifyPublicFiles};
