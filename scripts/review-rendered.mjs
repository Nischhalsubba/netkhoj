import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readdir,readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist'),out=path.resolve('visual-review-output');
const widthArg=Number(process.env.NETKHOJ_QA_WIDTH||0),themeArg=process.env.NETKHOJ_QA_THEME||'',languageArg=process.env.NETKHOJ_QA_LANGUAGE||'';
const widths=widthArg?[widthArg]:[320,768,1440],themes=themeArg?[themeArg]:['light','dark'],languages=languageArg?[languageArg]:['en','ne'];
if(widths.some(w=>![320,768,1440].includes(w))||themes.some(t=>!['light','dark'].includes(t))||languages.some(l=>!['en','ne'].includes(l)))throw Error('Invalid rendered QA matrix');
async function routes(dir=root){const all=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())all.push(...await routes(p));else if(e.name.endsWith('.html')){const rel=path.relative(root,p).split(path.sep).join('/');all.push('/'+(rel==='index.html'?'':rel.replace(/\/index\.html$/,'/')))}}return all.sort()}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);if(pathname.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});res.end('{}');return}let file=path.resolve(root,'.'+pathname);if(file!==root&&!file.startsWith(root+path.sep))throw Error('Outside public build');if((await stat(file)).isDirectory())file=path.join(file,'index.html');const data=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('Local preview only')}}); 
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
const origin='http://127.0.0.1:'+server.address().port,results=[];
let browser;
try{
 await mkdir(out,{recursive:true});browser=await chromium.launch({headless:true});const paths=await routes();
 const axe=await readFile(require.resolve('axe-core/axe.min.js'),'utf8');
 for(const theme of themes)for(const width of widths)for(const language of languages){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,serviceWorkers:'block',reducedMotion:'reduce'});
  await context.addInitScript(({theme,language})=>{localStorage.setItem('netkhoj.public-theme.v1',theme);localStorage.setItem('netkhoj.nav-language.v1',language);window.__netkhojLab={lcp:null,cls:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__netkhojLab.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}try{let windowStart=0,last=0,sum=0;new PerformanceObserver(list=>{for(const e of list.getEntries()){if(e.hadRecentInput)continue;if(!windowStart||e.startTime-last>1000||e.startTime-windowStart>5000){windowStart=e.startTime;sum=0}sum+=e.value;last=e.startTime;window.__netkhojLab.cls=Math.max(window.__netkhojLab.cls,sum)}}).observe({type:'layout-shift',buffered:true})}catch{}},{theme,language});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin?route.continue():route.abort()});
  for(const [i,route] of paths.entries()){
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e.message).slice(0,500)));
   const row={route,width,theme,language,errors};
   try{const response=await page.goto(origin+route,{waitUntil:'load',timeout:15000});row.httpStatus=response?.status();await page.evaluate(()=>document.fonts.ready);row.performance=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return n?{domContentLoadedMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,transferBytes:n.transferSize}:null});await page.evaluate(()=>Promise.all([...document.querySelectorAll('cds-header,cds-content-switcher,cds-table,cds-combo-box,cds-select,cds-button')].map(e=>e.updateComplete)));await page.addScriptTag({content:axe});const audit=await page.evaluate(async()=>{const a=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target).slice(0,20),details:v.nodes.slice(0,5).map(n=>({target:n.target,failureSummary:n.failureSummary}))}))});row.axe=audit;row.themeApplied=await page.evaluate(()=>document.documentElement.dataset.netkhojTheme||getComputedStyle(document.documentElement).colorScheme);row.localizedCount=await page.locator('main [lang=ne],cds-header [lang=ne][data-nk-i18n-text]').count();row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);row.headingCount=await page.locator('h1').count();row.imageFailures=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')));row.screenshot=theme+'-'+language+'-'+width+'-'+i+'.jpg';await page.screenshot({path:path.join(out,row.screenshot),type:'jpeg',quality:55,fullPage:false,animations:'disabled'});row.performance={...row.performance,...await page.evaluate(()=>({...window.__netkhojLab,resourceCount:performance.getEntriesByType('resource').length,resourceTransferBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),inp:null}))};}catch(e){row.reviewError=String(e.message).slice(0,500)}finally{await page.close();results.push(row)}
  }
  await context.close();
 }
 await writeFile(path.join(out,'report.json'),JSON.stringify({scope:'Local built static routes only. APIs intentionally unavailable; no live configuration or assistive technology certification.',results},null,2));
 const issues=results.filter(r=>r.reviewError||r.httpStatus!==200||r.headingCount!==1||r.overflow||r.errors.length||r.axe?.length||r.imageFailures?.length||r.themeApplied!==r.theme||(r.language==='ne'&&!r.localizedCount));
 const summary={routes:paths.length,observations:results.length,expected:paths.length*widths.length*themes.length*languages.length,issues:issues.length,output:out};
 const percentile=(xs,p)=>{const values=xs.filter(Number.isFinite).sort((a,b)=>a-b);return values.length?values[Math.max(0,Math.ceil(values.length*p)-1)]:null};console.log('NETKHOJ_LAB_METRICS '+JSON.stringify({scope:'Lab route samples, not real-user Core Web Vitals',observations:results.length,lcpP75Ms:percentile(results.map(r=>r.performance?.lcp),.75),clsP75:percentile(results.map(r=>r.performance?.cls),.75),resourceBytesP75:percentile(results.map(r=>r.performance?.resourceTransferBytes),.75),inp:null}));console.log('NETKHOJ_RENDERED_QA '+JSON.stringify(summary));
 for(const r of issues)console.log('NETKHOJ_QA_FINDING '+JSON.stringify({route:r.route,width:r.width,theme:r.theme,language:r.language,overflow:r.overflow,headingCount:r.headingCount,axe:r.axe,errors:r.errors,reviewError:r.reviewError,imageFailures:r.imageFailures,themeApplied:r.themeApplied,localizedCount:r.localizedCount}));
 if(results.length!==summary.expected||issues.length)process.exitCode=1;
}finally{await browser?.close();server.close()}
