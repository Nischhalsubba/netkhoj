const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const assets = ['index.html', 'design.css', 'core.js', 'data.js', 'app.js', '_headers', 'admin.html', 'admin.js', 'admin.css', 'coverage.html', 'coverage.js', 'discovery.js', 'discovery.css', 'saved.js', 'saved-ui.js', 'saved.css', 'connection.html', 'connection.js', 'connection-ui.js', 'connection.css', 'account.html', 'account.css', 'account-ui.js', 'reviews.html', 'reviews-ui.js', 'moderation-ui.js'];
fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output);
for (const name of assets) fs.copyFileSync(path.join(root, name), path.join(output, name));
async function generate(){const {providerPage,directoryPage,slug}=await import('./discovery.mjs');const d=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8'));const dir=path.join(output,'providers');fs.mkdirSync(dir);const seen=new Set();for(const p of d.providers){const name=slug(p.name);if(!name||seen.has(name))throw Error('Invalid or duplicate provider slug');seen.add(name);const dest=path.join(dir,name);fs.mkdirSync(dest);fs.writeFileSync(path.join(dest,'index.html'),providerPage(p,d.offers.filter(o=>o.isp===p.name)))}fs.writeFileSync(path.join(dir,'index.html'),directoryPage(d.providers,d.offers));console.log(`Built ${assets.length} public assets and ${d.providers.length+1} provider pages into dist/`)}generate().catch(e=>{console.error(e);process.exitCode=1});
