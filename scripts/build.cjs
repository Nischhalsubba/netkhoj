const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const {approvedLogos}=require('./logo-assets.cjs');
const assets = ['index.html', 'design.css', 'core.js', 'data.js', 'app.js', '_headers', 'admin.html', 'admin.js', 'admin.css', 'coverage.html', 'coverage.js', 'discovery.js', 'discovery.css', 'saved.js', 'saved-ui.js', 'saved.css', 'connection.html', 'connection.js', 'connection-ui.js', 'connection.css', 'account.html', 'account.css', 'account-ui.js', 'reviews.html', 'reviews-ui.js', 'moderation-ui.js','research.html'];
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
// Layer-relative aliases normally supplied by Carbon's layer mixin. This application uses layer 01 at its root.
for(const key of Object.keys(whiteTokens)){if(/01$/.test(key)){const alias=key.slice(0,-2);if(!(alias in whiteTokens))whiteTokens[alias]=whiteTokens[key];}}
const tokenEntries = Object.entries(whiteTokens).filter(([,v])=>typeof v==='string').sort(([a],[b])=>a.localeCompare(b));
let themeCSS = ':root{'+tokenEntries.map(([k,v])=>'--cds-'+carbon.formatTokenName(k)+':'+v+';').join('')+'}\ncds-button{display:inline-block;min-width:0;max-width:100%;vertical-align:middle}cds-button::part(button){max-width:100%;min-height:44px;white-space:normal;overflow-wrap:anywhere}cds-button[hidden]{display:none!important}\n';
if(!themeCSS.includes('--cds-text-primary:')||!themeCSS.includes('--cds-button-primary:'))throw Error('Carbon theme missing required tokens: '+Object.keys(whiteTokens).join(', '));
// Copy only the pinned, official local Plex Sans assets used by the application.
const plexRoot=path.join(root,'node_modules','@ibm','plex-sans'),fontDir=path.join(output,'assets','fonts');
fs.mkdirSync(fontDir,{recursive:true});
for(const [weight,name] of [[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold']]){
 const filename='IBMPlexSans-'+name+'.woff2';
 fs.copyFileSync(path.join(plexRoot,'fonts','complete','woff2',filename),path.join(fontDir,filename));
 themeCSS+='@font-face{font-family:"IBM Plex Sans";font-weight:'+weight+';font-style:normal;font-display:swap;src:url("/assets/fonts/'+filename+'") format("woff2")}\n';
}
fs.copyFileSync(path.join(plexRoot,'LICENSE.txt'),path.join(fontDir,'LICENSE.txt'));
const spacing=Object.fromEntries(Array.from({length:13},(_,i)=>{const key='spacing'+String(i+1).padStart(2,'0');return [key,carbon[key]]}));
if(Object.values(spacing).some(v=>typeof v!=='string'))throw Error('Missing Carbon spacing exports');
themeCSS+=':root{'+Object.entries(spacing).map(([k,v])=>'--cds-'+carbon.formatTokenName(k)+':'+v+';').join('')+'font-family:"IBM Plex Sans",sans-serif;--ink:var(--cds-text-primary);--muted:var(--cds-text-secondary);--accent:var(--cds-button-primary);--action:var(--cds-link-primary);--border:var(--cds-border-subtle-01);--control-border:var(--cds-border-strong-01);--radius:0px;}body{font-family:"IBM Plex Sans",sans-serif}body input,body select,body textarea,body button{font-family:inherit}\n';
// Use Carbon's official g100 theme throughout the shell, not inverted ad hoc colors.
const shellTokens={...carbon.g100};
for(const name of ['buttonTokens','tagTokens','notificationTokens','statusTokens','contentSwitcherTokens'])for(const [key,entry] of Object.entries(carbon[name]||{})){const value=typeof entry==='string'?entry:entry?.g100Theme??entry?.g100;if(typeof value==='string')shellTokens[key]=value;}
for(const key of Object.keys(shellTokens)){if(/01$/.test(key)){const alias=key.slice(0,-2);if(!(alias in shellTokens))shellTokens[alias]=shellTokens[key];}}
themeCSS+='.carbon-shell{'+Object.entries(shellTokens).filter(([,v])=>typeof v==='string').sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>'--cds-'+carbon.formatTokenName(k)+':'+v+';').join('')+'background:var(--cds-background);color:var(--cds-text-primary)}\n';
fs.writeFileSync(path.join(output,'carbon-foundations.css'),themeCSS);
const addTheme=file=>{let markup=fs.readFileSync(file,'utf8');if(!markup.includes('id="shellSideNav"'))markup=markup.replace(/<header\b[\s\S]*?<\/header>/,old=>"<header class=\"site-header\"><cds-header class=\"carbon-shell\" aria-label=\"NetKhoj\"><cds-header-menu-button id=\"shellMenu\" button-label-active=\"Close navigation menu\" button-label-inactive=\"Open navigation menu\"></cds-header-menu-button><cds-header-name href=\"/\">NetKhoj</cds-header-name><cds-header-nav menu-bar-label=\"Main navigation\"><cds-header-nav-item href=\"/#plans\">Plans</cds-header-nav-item><cds-header-nav-item href=\"/providers/\">ISP directory</cds-header-nav-item><cds-header-nav-item href=\"/coverage.html\">Coverage</cds-header-nav-item><cds-header-nav-item href=\"/#saved\">Saved comparisons</cds-header-nav-item></cds-header-nav>SESSION_SLOT<cds-side-nav id=\"shellSideNav\" aria-label=\"All NetKhoj tools\" collapse-mode=\"responsive\" is-not-persistent><cds-side-nav-items><cds-side-nav-link href=\"/#plans\">Plans</cds-side-nav-link><cds-side-nav-link href=\"/providers/\">ISP directory</cds-side-nav-link><cds-side-nav-link href=\"/coverage.html\">Coverage</cds-side-nav-link><cds-side-nav-link href=\"/#shortlist\">Shortlist</cds-side-nav-link><cds-side-nav-link href=\"/#compare\">Compare plans</cds-side-nav-link><cds-side-nav-link href=\"/#saved\">Saved comparisons</cds-side-nav-link><cds-side-nav-link href=\"/#calculator\">Cost calculator</cds-side-nav-link><cds-side-nav-link href=\"/#connectionCost\">Connection fees</cds-side-nav-link><cds-side-nav-link href=\"/connection.html\">Connection test</cds-side-nav-link><cds-side-nav-link href=\"/account.html\">Account</cds-side-nav-link><cds-side-nav-link href=\"/reviews.html\">Reviews</cds-side-nav-link><cds-side-nav-link href=\"/admin.html\">Administration</cds-side-nav-link></cds-side-nav-items></cds-side-nav></cds-header></header>".replace('SESSION_SLOT',old.match(/<span id="session">[\s\S]*?<\/span>/)?.[0]||''));if(!markup.includes('src="carbon-components.js"')&&!markup.includes('src="/carbon-components.js"'))markup=markup.replace('</head>','<script src="/carbon-components.js"></script></head>');if(!markup.includes('</head>'))throw Error('Missing head in '+file);fs.writeFileSync(file,markup.replace('</head>','<link rel="stylesheet" href="/carbon-foundations.css"></head>'))};
for(const name of assets.filter(n=>n.endsWith('.html')))addTheme(path.join(output,name));
require('esbuild').buildSync({entryPoints:[path.join(root,'carbon-entry.js')],outfile:path.join(output,'carbon-components.js'),bundle:true,platform:'browser',format:'iife',target:['es2022'],minify:true,legalComments:'inline'});
async function generate(){const {providerPage,directoryPage,slug}=await import('./discovery.mjs');const d=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8'));const rights=JSON.parse(fs.readFileSync(path.join(root,'docs/logo-rights-register.json'),'utf8'));const logos=approvedLogos(root,rights,d.providers);for(const url of Object.values(logos)){const rel=url.slice(1),dest=path.join(output,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,rel),dest)}fs.writeFileSync(path.join(output,'discovery.js'),'globalThis.NetKhojLogoAssets='+JSON.stringify(logos)+';\n'+'globalThis.NetKhojGeography='+JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'research/geography.json'),'utf8')))+';\n'+fs.readFileSync(path.join(root,'discovery.js'),'utf8'));const dir=path.join(output,'providers');fs.mkdirSync(dir);const seen=new Set();for(const p of d.providers){const name=slug(p.name);if(!name||seen.has(name))throw Error('Invalid or duplicate provider slug');seen.add(name);const dest=path.join(dir,name);fs.mkdirSync(dest);fs.writeFileSync(path.join(dest,'index.html'),providerPage(p,d.offers.filter(o=>o.isp===p.name),logos));addTheme(path.join(dest,'index.html'))}fs.writeFileSync(path.join(dir,'index.html'),directoryPage(d.providers,d.offers,logos,JSON.parse(fs.readFileSync(path.join(root,'docs/licence-reconciliation.json'),'utf8'))));addTheme(path.join(dir,'index.html'));console.log(`Built ${assets.length} public assets, ${Object.keys(logos).length} provider images and ${d.providers.length+1} provider pages into dist/`)}generate().catch(e=>{console.error(e);process.exitCode=1});
