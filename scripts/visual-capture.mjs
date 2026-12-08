import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist'),out=path.resolve('qa-renders');
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(url.pathname.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});return res.end('{"error":"Offline visual preview"}')}let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(file!==root&&!file.startsWith(root+path.sep))throw Error('outside build');if((await stat(file)).isDirectory())file=path.join(file,'index.html');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file))}catch{res.writeHead(404);res.end('Not found')}});
await mkdir(out,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});const base='http://127.0.0.1:'+server.address().port;
page.on('pageerror',e=>console.log('VISUAL_PAGE_ERROR',e.message));
async function capture(label,route,width,height,interact){await page.setViewportSize({width,height});await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>Promise.all([...document.querySelectorAll('cds-modal,cds-combo-box,cds-grid')].map(e=>e.updateComplete)));if(interact)await interact();await page.screenshot({path:path.join(out,label+'.png'),animations:'disabled'});const data=(await page.screenshot({type:'jpeg',quality:35,scale:'css',animations:'disabled'})).toString('base64'),chunks=data.match(/.{1,6000}/g)||[];chunks.forEach((chunk,i)=>console.log('NETKHOJ_VISUAL_'+label+'_'+i+'_'+chunks.length+':'+chunk+':END_CHUNK'));console.log('VISUAL_METRICS',label,JSON.stringify(await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,heading:document.querySelector('h1')?.textContent,tiles:document.querySelectorAll('cds-tile').length,carbonGrid:!!customElements.get('cds-grid'),font:getComputedStyle(document.body).fontFamily}))));}
try{for(const [label,route,w,h,interaction] of [['DESKTOP','/',1440,900],['TABLET','/',768,1024],['MOBILE','/',390,844],['LOCATION','/',1440,900,async()=>{await page.locator('cds-combo-box#region').getByRole('combobox').fill('Biratnagar');await page.locator('cds-combo-box#region').locator('[part=menu-body]').waitFor({state:'visible'})}],['EXPANDED','/',1440,1000,async()=>{const trigger=page.locator('cds-button[data-plans="Broadlink"]');const card=page.locator('[data-provider-group="Alisha Link"]');const before=await card.evaluate(e=>e.getBoundingClientRect().height);await trigger.click();await page.locator('#packageRows .package-option').first().waitFor();assert.equal(await page.locator('#packageRows .package-option').count(),8);assert.equal(await card.evaluate(e=>e.getBoundingClientRect().height),before);console.log('PACKAGE_OVERLAY_FIXTURE','8 plans; neighbor card height unchanged')}],['EXPANDED_TABLET','/',768,1024,async()=>{await page.locator('cds-button[data-plans="Broadlink"]').click();await page.locator('#packageRows .package-option').first().waitFor();assert.equal(await page.locator('#packageRows .package-option').count(),8)}],['EXPANDED_MOBILE','/',390,844,async()=>{await page.locator('cds-button[data-plans="Broadlink"]').click();await page.locator('#packageRows .package-option').first().waitFor()}],['REGIONAL','/?region=Itahari#plans',1280,900,async()=>{await page.locator('#coverageScope').waitFor();console.log('REGIONAL_SCOPE',await page.locator('#coverageSummary').textContent());await page.locator('#otherProvidersLink').click();await page.locator('#otherProvidersRows .unpriced-row').first().waitFor()}],['COMPARE','/?selected=o001,o003,o027#compare',1440,900,async()=>{await page.locator('#comparison cds-table').waitFor()}],['COMPARE_MOBILE','/?selected=o001,o003,o027#compare',390,844,async()=>{await page.locator('#comparison cds-table').waitFor()}],['OWNERSHIP','/#calculator',1280,900,async()=>{await page.locator('#calc').waitFor();console.log('OWNERSHIP_FIXTURE',await page.locator('#calc').textContent())}],['CONNECTION_COST','/#connectionCost',390,844,async()=>{await page.locator('cds-select#feeTerm select').selectOption('12');for(const [id,value] of [['quotedSubscription','12000'],['installFee','1000'],['equipmentFee','0'],['depositFee','500']])await page.locator('cds-number-input#'+id+' input').fill(value);await page.locator('cds-checkbox#feesConfirmed label').click();console.log('CONNECTION_COST_FIXTURE',await page.locator('#feeResult').textContent());await page.locator('#feeResult').scrollIntoViewIfNeeded()}],['PROVIDER','/providers/vianet/',390,844],['COVERAGE','/coverage.html',1280,900],['DIRECTORY','/providers/',1280,900],['RESEARCH','/research.html',1280,900],['RESEARCH_MOBILE','/research.html',390,844],['ACCOUNT','/account.html',1280,900],['ADMIN','/admin.html',1280,900]]){try{await capture(label,route,w,h,interaction)}catch(e){console.log('VISUAL_CAPTURE_ERROR',label,e.message)}}}finally{
 // Mock only localhost API responses. Never write to the real service.
 try{
 const sent=[];const respond=(r,data,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
 await page.route(base+'/api/account/**',r=>{const action=new URL(r.request().url()).pathname.split('/').pop();if(action==='profile')return respond(r,{revision:1,comparisons:[]});if(action==='review'&&r.request().method()==='POST'){sent.push(r.request().postDataJSON());return respond(r,{})}return respond(r,{},403)});
 await capture('ACCOUNT_AUTH','/account.html',1280,900,async()=>{await page.getByText('Account loaded.',{exact:true}).waitFor()});
 await page.locator('#reviewForm cds-select[name=rating] select').selectOption('4');
 await page.locator('#reviewForm cds-textarea[name=comment] textarea').fill('Fixture experience for isolated visual QA only.');
 await page.locator('#reviewForm [data-submit-form]').click();
 assert.equal(sent.length,0);
 await page.locator('#reviewForm cds-checkbox[name=confirmed] label').click();
 await page.locator('#reviewForm [data-submit-form]').click();
 await page.getByText('Review submitted for moderation.',{exact:false}).waitFor();
 assert.equal(sent.length,1);assert.equal(sent[0].confirmed,true);assert.equal(sent[0].rating,4);assert.equal(sent[0].comment,'Fixture experience for isolated visual QA only.');
 assert.equal(await page.locator('#reviewForm cds-checkbox[name=confirmed] input').isChecked(),false);
 console.log('AUTH_FIXTURE_ACCOUNT_PASS: required consent, payload, reset');
 }catch(e){console.log('AUTH_FIXTURE_ACCOUNT_FAIL',e.message)}
 try{
 const requests=[];const respond=(r,data,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
 await page.route(base+'/api/admin/**',r=>{const a=new URL(r.request().url()).pathname.split('/').pop();if(a==='session')return respond(r,{email:'qa@example.test'});if(a==='offers')return respond(r,{offers:[{seed_key:'fixture',provider:'Fixture ISP',speed:100,variant:'Internet only',months:12,amount:12000,source:'https://example.test/evidence',eligibility:'new',basis:'subscription',status:'archived'}],nextOffset:null});if(r.request().method()==='POST')requests.push({a,body:r.request().postDataJSON()});return respond(r,{},403)});
 await capture('ADMIN_AUTH','/admin.html',1280,900,async()=>{await page.getByRole('button',{name:'Review',exact:true}).waitFor()});
 await page.getByRole('button',{name:'Review',exact:true}).click();
 const review=page.locator('#review');
 assert.equal(await review.locator('cds-number-input[name=amount]').evaluate(e=>String(e.value)),'12000');
 assert.equal(await review.locator('cds-text-input[name=source]').evaluate(e=>e.value),'https://example.test/evidence');
 await review.locator('[data-submit-form]').click();assert.equal(requests.length,0);
 await page.locator('#validateChecklist').click();await page.getByText('Review incomplete — acknowledge every criterion.').waitFor();
 await page.locator('cds-checkbox[data-review-check] label').first().click();assert.equal(await page.locator('cds-checkbox[data-review-check] input').first().isChecked(),true);
 await page.locator('#resetChecklist').click();assert.equal(await page.locator('cds-checkbox[data-review-check] input').first().isChecked(),false);
 await page.locator('#cancel').click();assert.equal(await page.locator('#reviewSection').isHidden(),true);
 console.log('AUTH_FIXTURE_ADMIN_PASS: prefill, blocked incomplete publish, acknowledgment and cancellation');
 }catch(e){console.log('AUTH_FIXTURE_ADMIN_FAIL',e.message)}
 await browser.close();await new Promise(resolve=>server.close(resolve))
}
// Read-only deployment verification; compare actual public response bytes to this build.
try{const live='https://netkhoj.hinischalsubba.workers.dev';const hash=b=>createHash('sha256').update(b).digest('hex');for(const asset of ['index.html','design.css','app.js','carbon-components.js','admin.html','admin.css']){const r=await fetch(live+'/'+(asset==='index.html'?'':asset)+'?verify='+hash(await readFile(path.join(root,asset))).slice(0,12),{signal:AbortSignal.timeout(12000),headers:{'Cache-Control':'no-cache'}});const remote=Buffer.from(await r.arrayBuffer());const local=await readFile(path.join(root,asset));console.log('LIVE_COMPARE',asset,JSON.stringify({status:r.status,contentType:r.headers.get('content-type'),matches:r.ok&&hash(remote)===hash(local),remoteHash:hash(remote),localHash:hash(local)}))}}catch(e){console.log('LIVE_COMPARE_ERROR',e.message)}


// Confirm real access boundary only. No credentials, mutation, or production POST requests.
for(const endpoint of ['/api/account/profile','/api/admin/session']){try{const response=await fetch('https://netkhoj.hinischalsubba.workers.dev'+endpoint,{redirect:'manual',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json','Cache-Control':'no-cache'}});console.log('LIVE_READONLY_ACCESS',endpoint,JSON.stringify({status:response.status,contentType:response.headers.get('content-type')}))}catch(e){console.log('LIVE_READONLY_ACCESS_ERROR',endpoint,e.message)}}
