import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
test('production shell has no fictional trip promises and awaits authorized dynamic metadata',async()=>{
 const html=await read('index.html');
 const manifest=JSON.parse(await read('manifest.webmanifest'));
 assert.doesNotMatch(manifest.name+manifest.short_name+manifest.description,/시연|데모/);
 assert.match(html,/id="trip-title"/);assert.match(html,/id="trip-dates"/);
 assert.match(html,/보호된|본인 계정/);
 assert.doesNotMatch(html,/2099년|가상의 4일|공개 시연용 합성|PUBLIC SYNTHETIC DEMO/);
 assert.match(html,/local-preview\.mjs\?v=private-v1/);
 assert.match(html,/<main id="main" hidden/);
});
test('private app metadata is assigned as escaped text from authorized data',async()=>{
 const src=await read('app.js');
 assert.match(src,/\$\('trip-title'\)\.textContent\s*=\s*TRIP.title/);
 assert.match(src,/\$\('trip-dates'\)\.textContent/);
});
test('private offline shell caches only code and never a trip document or synthetic data',async()=>{
 const sw=await read('sw.js');
 assert.match(sw,/family-trip-private-shell-v1/);
 assert.match(sw,/private-trip\.mjs\?v=private-v1/);
 assert.doesNotMatch(sw,/data\.mjs|firestore\.googleapis|\.put\(/);
 assert.match(sw,/url.origin!==self.location.origin/);
 assert.match(sw,/family-trip-demo-shell-/);
});
