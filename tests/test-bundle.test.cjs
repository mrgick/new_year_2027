const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const root = path.join(__dirname,'..');
test('production bundle hashes, single script, static assets and saved-game key',()=>{
 const out = path.join(root,'dist');
 const manifest = JSON.parse(fs.readFileSync(path.join(out,'version.json'),'utf8'));
 const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
 assert.equal(manifest.version,pkg.version);
 const html = fs.readFileSync(path.join(out,'index.html'),'utf8');
 assert.deepEqual([...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),[manifest.js]);
 assert.ok(html.includes('href="'+manifest.css+'"'));
 for (const file of [manifest.js,manifest.css]){
   const bytes=fs.readFileSync(path.join(out,file));
   const digest=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);
   assert.ok(file.includes('.'+digest+'.'));
 }
 const js=fs.readFileSync(path.join(out,manifest.js),'utf8');
 assert.ok(js.includes('picnic.jump.2027.v1'));
 assert.ok(!js.includes('.at(-1)'));
 assert.ok(!js.includes('.replaceChildren('));
 assert.ok(!js.includes('??='));
 for (const name of fs.readdirSync(path.join(root,'src','assets'))){
   assert.deepEqual(fs.readFileSync(path.join(out,'assets',name)),fs.readFileSync(path.join(root,'src','assets',name)));
 }
});
