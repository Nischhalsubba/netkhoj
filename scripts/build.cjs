const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const {approvedLogos}=require('./logo-assets.cjs');
const assets = ['index.html', 'design.css', 'core.js', 'data.js', 'app.js', '_headers', 'admin.html', 'admin.js', 'admin.css', 'coverage.html', 'coverage.js', 'discovery.js', 'discovery.css', 'saved.js', 'saved-ui.js', 'saved.css', 'connection.html', 'connection.js', 'connection-ui.js', 'connection.css', 'account.html', 'account.css', 'account-ui.js', 'reviews.html', 'reviews-ui.js', 'moderation-ui.js'];
fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output);
for (const name of assets) fs.copyFileSync(path.join(root, name), path.join(output, name));
const carbon = require('@carbon/themes');
const whiteTokens = {...carbon.white};
for(const name of ['buttonTokens','tagTokens','notificationTokens','statusTokens','contentSwitcherTokens']){
 for(const [key,entry] of Object.entries(carbon[name]||{})){
  const value=typeof entry==='string'?entry:entry?.whiteTheme??entry?.white;
  if(typeof value==='string')whiteTokens[key]=value;
 }
}
const tokenEntries = Object.entries(whiteTokens).filter(([,v])=>typeof v==='string').sort(([a],[b])=>a.localeCompare(b));
const themeCSS = ':root{'+tokenEntries.map(([k,v])=>'--cds-'+carbon.formatTokenName(k)+':'+v+';').join('')+'}\ncds-button{display:inline-block;min-width:0;max-width:100%;vertical-align:middle}cds-button::part(button){max-width:100%;min-height:44px;white-space:normal;overflow-wrap:anywhere}cds-button[hidden]{display:none!important}\n';
if(!themeCSS.includes('--cds-text-primary:')||!themeCSS.includes('--cds-button-primary:'))throw Error('Carbon theme missing required tokens: '+Object.keys(whiteTokens).join(', '));
fs.writeFileSync(path.join(output,'carbon-foundations.css'),themeCSS);
const addTheme=file=>{let markup=fs.readFileSync(file,'utf8');if(!markup.includes('src="carbon-components.js"')&&!markup.includes('src="/carbon-components.js"'))markup=markup.replace('</head>','<script src="/carbon-components.js"></script></head>');if(!markup.includes('</head>'))throw Error('Missing head in '+file);fs.writeFileSync(file,markup.replace('</head>','<link rel="stylesheet" href="/carbon-foundations.css"></head>'))};
for(const name of assets.filter(n=>n.endsWith('.html')))addTheme(path.join(output,name));
require('esbuild').buildSync({entryPoints:[path.join(root,'carbon-entry.js')],outfile:path.join(output,'carbon-components.js'),bundle:true,platform:'browser',format:'iife',target:['es2022'],minify:true,legalComments:'inline'});
async function generate(){const {providerPage,directoryPage,slug}=await import('./discovery.mjs');const d=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8'));const rights=JSON.parse(fs.readFileSync(path.join(root,'docs/logo-rights-register.json'),'utf8'));const logos=approvedLogos(root,rights,d.providers);for(const url of Object.values(logos)){const rel=url.slice(1),dest=path.join(output,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,rel),dest)}fs.writeFileSync(path.join(output,'discovery.js'),'globalThis.NetKhojLogoAssets='+JSON.stringify(logos)+';\n'+fs.readFileSync(path.join(root,'discovery.js'),'utf8'));const dir=path.join(output,'providers');fs.mkdirSync(dir);const seen=new Set();for(const p of d.providers){const name=slug(p.name);if(!name||seen.has(name))throw Error('Invalid or duplicate provider slug');seen.add(name);const dest=path.join(dir,name);fs.mkdirSync(dest);fs.writeFileSync(path.join(dest,'index.html'),providerPage(p,d.offers.filter(o=>o.isp===p.name),logos));addTheme(path.join(dest,'index.html'))}fs.writeFileSync(path.join(dir,'index.html'),directoryPage(d.providers,d.offers,logos));addTheme(path.join(dir,'index.html'));console.log(`Built ${assets.length} public assets, ${Object.keys(logos).length} provider images and ${d.providers.length+1} provider pages into dist/`)}generate().catch(e=>{console.error(e);process.exitCode=1});
