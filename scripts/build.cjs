const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const assets = ['index.html', 'design.css', 'core.js', 'data.js', 'app.js', '_headers', 'admin.html', 'admin.js', 'admin.css'];
fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output);
for (const name of assets) fs.copyFileSync(path.join(root, name), path.join(output, name));
console.log(`Built ${assets.length} public assets into dist/`);
