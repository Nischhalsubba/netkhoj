import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {handleConnection} from '../../server/connection.mjs';

test('enabled diagnostic performs only the consented bounded transfers through the real handler',async()=>{
 const calls=[],root=path.resolve('dist');
 const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
 const assets=new Set(['/connection.html','/connection.js','/connection-ui.js','/connection.css','/discovery.css','/carbon-components.js','/carbon-foundations.css','/assets/fonts/IBMPlexSans-Regular.woff2','/assets/fonts/IBMPlexSans-Medium.woff2','/assets/fonts/IBMPlexSans-SemiBold.woff2','/assets/fonts/IBMPlexSans-Bold.woff2']);
 let base, browser;
 const server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,base);
   if(u.pathname.startsWith('/api/connection/')){
    calls.push({method:req.method,path:u.pathname});
    const init={method:req.method,headers:req.headers};
    if(req.method==='POST'){init.body=Readable.toWeb(req);init.duplex='half'}
    const response=await handleConnection(new Request(u,init),{NETKHOJ_CONNECTION_TEST:'enabled'});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));return;
   }
   if(!assets.has(u.pathname)){res.writeHead(404);res.end();return}
   const file=path.join(root,u.pathname.slice(1));
   res.writeHead(200,{'Content-Type':mime[path.extname(file)]});res.end(await readFile(file));
  }catch{if(!res.headersSent)res.writeHead(500);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 base='http://127.0.0.1:'+server.address().port;
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:320,height:800}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/connection.html');
  assert.equal(await page.locator('cds-button#startTest button').isDisabled(),true);
  assert.equal(calls.length,0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  await page.locator('cds-checkbox#consent label').click();assert.equal(await page.locator('cds-checkbox#consent input').isChecked(),true);
  await page.locator('#startTest').click();
  await page.getByText('Test complete. These short-transfer estimates are not an ISP speed guarantee.',{exact:true}).waitFor({timeout:50000});
  assert.deepEqual(calls,[{method:'GET',path:'/api/connection/ping'},{method:'GET',path:'/api/connection/ping'},{method:'GET',path:'/api/connection/ping'},{method:'GET',path:'/api/connection/download'},{method:'POST',path:'/api/connection/upload'}]);
  for(const [id,unit] of [['latency','ms'],['download','Mbps'],['upload','Mbps']]){
   const value=await page.locator('#'+id).textContent();
   assert.match(value,new RegExp('^\\d[\\d,.]* '+unit+'$'));
  }
  assert.equal(await page.locator('cds-button#stopTest button').isDisabled(),true);
  await page.locator('cds-checkbox#consent label').click();assert.equal(await page.locator('cds-checkbox#consent input').isChecked(),false);
  assert.equal(await page.locator('cds-button#startTest button').isDisabled(),true);
  assert.deepEqual(errors,[]);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
});
